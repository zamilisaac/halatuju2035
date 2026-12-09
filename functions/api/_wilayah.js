/* Halatuju 2035 · ringkasan daripada sistem pejabat wilayah (contoh sistem NRO)
   ---------------------------------------------------------------------
   POST /api/wilayah/terima   dipanggil oleh sistem wilayah (bukan pelayar). Tiada sesi:
        pengepala X-Wilayah (NRO|SRO|HQ), X-Wilayah-Masa (saat Unix), X-Wilayah-Tandatangan
        = HMAC-SHA256(WILAYAH_KEY_<kod>, masa + "." + badan) dalam hex.
        Ditolak jika: kunci wilayah belum ditetapkan, tandatangan salah, masa lebih 10 minit,
        atau nombor siri tidak lebih baharu daripada yang telah diterima (ulangan dikembalikan ok).
   GET  /api/wilayah          pengguna log masuk: ringkasan terkini setiap wilayah.

   Hanya inisiatif bagi negeri di bawah pejabat itu disimpan (NRO: PLS, KDH, PNG, PRK).
   Rahsia: WILAYAH_KEY_NRO (dan WILAYAH_KEY_SRO / WILAYAH_KEY_HQ bila pejabat lain bersambung).
   --------------------------------------------------------------------- */
import { json, catat } from './_lib.js';

// mesti sama dengan CONFIG.PEJABAT ruang kerja
export const PEJABAT = { HQ: ['KUL', 'SGR', 'NSN'], SRO: ['JHR', 'MLK'], NRO: ['PLS', 'KDH', 'PNG', 'PRK'] };
const salah = (msg, s = 400) => json({ ralat: msg, error: msg }, s);
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hmac(kunci, mesej) {
  const k = await crypto.subtle.importKey('raw', enc.encode(kunci), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(mesej)));
}
const samaMasa = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

const jadual = D => D.prepare(`CREATE TABLE IF NOT EXISTS wilayah_ringkasan (wilayah TEXT PRIMARY KEY, siri INTEGER NOT NULL, tarikh TEXT, diterima INTEGER NOT NULL, demo INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL)`).run();

const s = (v, n = 300) => v == null ? '' : String(v).slice(0, n);
const nOrNull = v => (typeof v === 'number' && isFinite(v) ? v : null);
const int = v => (Number.isFinite(+v) ? Math.max(0, Math.round(+v)) : 0);
// salin medan yang dikenali sahaja (data luar tidak dipercayai)
const bersih = x => ({
  id: s(x.id, 40), nama: s(x.nama, 300), negeri: s(x.negeri, 3), agenda: s(x.agenda, 20), teras: s(x.teras, 5), peneraju: s(x.peneraju, 80),
  kpi: x.kpi && typeof x.kpi === 'object' ? { nama: s(x.kpi.nama, 200), unit: s(x.kpi.unit, 40), arah: x.kpi.arah === 'turun' ? 'turun' : 'naik' } : null,
  capaian: nOrNull(x.capaian), sasaran: nOrNull(x.sasaran), peratus: nOrNull(x.peratus), jangkaan: nOrNull(x.jangkaan),
  status: s(x.status, 60), ton: ['ok', 'warn', 'bad', 'none'].includes(x.ton) ? x.ton : 'none', lewat: int(x.lewat), lewatHari: int(x.lewatHari), kemasKini: s(x.kemasKini, 30) || null,
  milestone: { jumlah: int(x.milestone?.jumlah), selesai: int(x.milestone?.selesai), lewat: int(x.milestone?.lewat) },
  program: { jumlah: int(x.program?.jumlah), aktif: int(x.program?.aktif), firma: int(x.program?.firma) },
});

export async function terima(request, env, D) {
  const wil = String(request.headers.get('X-Wilayah') || '').toUpperCase();
  if (!PEJABAT[wil]) return salah('Wilayah tidak dikenali.', 400);
  const kunci = env['WILAYAH_KEY_' + wil];
  if (!kunci) return salah(`Sambungan ${wil} belum diaktifkan (WILAYAH_KEY_${wil}).`, 503);
  const masa = String(request.headers.get('X-Wilayah-Masa') || ''), sig = String(request.headers.get('X-Wilayah-Tandatangan') || '').toLowerCase();
  if (!/^\d{9,11}$/.test(masa) || Math.abs(Date.now() / 1000 - +masa) > 600) return salah('Masa permintaan tidak sah atau tamat.', 401);
  const badan = await request.text();
  if (badan.length > 2e6) return salah('Data terlalu besar.', 413);
  if (!samaMasa(await hmac(kunci, masa + '.' + badan), sig)) return salah('Tandatangan tidak sah.', 401);
  let b; try { b = JSON.parse(badan); } catch { return salah('JSON tidak sah.'); }
  if (String(b.wilayah || '').toUpperCase() !== wil || !Array.isArray(b.items) || !Number.isFinite(+b.siri)) return salah('Format ringkasan tidak sah.');
  await jadual(D);
  const lama = await D.prepare('SELECT siri FROM wilayah_ringkasan WHERE wilayah = ?').bind(wil).first();
  if (lama && +b.siri <= lama.siri) return json({ ok: true, ulangan: true, diterima: 0 });
  const negeri = new Set(PEJABAT[wil]);
  const items = b.items.slice(0, 1000).map(bersih).filter(x => x.id && negeri.has(x.negeri));
  const data = JSON.stringify({ tarikh: s(b.tarikh, 10), dihantar: s(b.dihantar, 30), items });
  await D.prepare(`INSERT INTO wilayah_ringkasan (wilayah, siri, tarikh, diterima, demo, data) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(wilayah) DO UPDATE SET siri = excluded.siri, tarikh = excluded.tarikh, diterima = excluded.diterima, demo = excluded.demo, data = excluded.data`)
    .bind(wil, +b.siri, s(b.tarikh, 10), Date.now(), b.demo ? 1 : 0, data).run();
  await catat(D, 'sistem ' + wil, `Terima ringkasan wilayah (${items.length} inisiatif${b.demo ? ', demo' : ''})`, wil);
  return json({ ok: true, diterima: items.length });
}

export async function senarai(D) {
  await jadual(D);
  const r = await D.prepare('SELECT wilayah, tarikh, diterima, demo, data FROM wilayah_ringkasan').all();
  return json({ wilayah: r.results.map(x => ({ wilayah: x.wilayah, negeri: PEJABAT[x.wilayah] || [], tarikh: x.tarikh, diterima: x.diterima, demo: !!x.demo, ...JSON.parse(x.data) })) }, 200, { 'Cache-Control': 'no-store' });
}
