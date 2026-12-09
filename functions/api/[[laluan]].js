/* PRISMA 2035 · API log masuk dan pengguna (Cloudflare Pages Function + D1)
   ---------------------------------------------------------------------
   GET  /api/status                     → { db, microsoft }
   POST /api/auth/demo       {kod,peranan} → log masuk dengan kod demo (DEMO_KOD) sebagai peranan dipilih
   POST /api/auth/kod        {emel,kod} → log masuk dengan kod akses
   POST /api/auth/microsoft  (Bearer)   → log masuk dengan token ID Microsoft
   GET  /api/auth/saya                  → pengguna semasa
   POST /api/auth/keluar                → tamatkan sesi
   GET  /api/pengguna                   → senarai (Sekretariat)
   POST /api/pengguna        {nama,emel,peranan,bahagian} → jemput; pulangkan kod sekali sahaja
   POST /api/pengguna/:id/kod           → kod baharu (kod lama tidak sah lagi)
   POST /api/pengguna/:id/status {status: aktif|nyahaktif}
   POST /api/pengguna/:id/peranan {peranan}
   GET  /api/log                        → 100 aktiviti terkini (Sekretariat)
   POST /api/wilayah/terima             → ringkasan daripada sistem wilayah (HMAC, lihat _wilayah.js)
   GET  /api/wilayah                    → ringkasan wilayah terkini (log masuk)

   Sekretariat pertama: tetapkan SEKRETARIAT_AWAL_EMEL dan rahsia
   SEKRETARIAT_AWAL_KOD dalam Cloudflare (berkuat kuasa hanya jika belum
   ada Sekretariat aktif). Microsoft: AZURE_TENANT_ID dan AZURE_CLIENT_ID.
   --------------------------------------------------------------------- */
import { terima as terimaWilayah, senarai as senaraiWilayah } from './_wilayah.js';
import { PERANAN, json, db, catat, janaKod, kemasKod, hashKod, samaMasa, emelSah, bukaSesi, tutupKuki, penggunaSesi, awam, semakKunci, gagal, sahkanTokenMicrosoft, perananToken, ikatan } from './_lib.js';

const salah = (msg, s = 400) => json({ ralat: msg }, s);
const TIADA_DB = () => json({ ralat: 'Pangkalan data belum disambung', mod: 'demo' }, 503);

export async function onRequest({ request, env, params }) {
  const laluan = [].concat(params.laluan || []), kaedah = request.method, url = new URL(request.url);
  // halang permintaan rentas laman bagi tindakan yang mengubah data
  if (kaedah !== 'GET') {
    const asal = request.headers.get('Origin');
    if (asal && asal !== url.origin) return salah('Asal permintaan tidak dibenarkan', 403);
    if (!/application\/json/.test(request.headers.get('Content-Type') || '') && laluan[1] !== 'keluar') return salah('Jenis kandungan mesti JSON', 415);
  }
  try {
    if (laluan[0] === 'status') return json({ demo: !!env.DEMO_KOD, db: !!ikatan(env), microsoft: !!(env.AZURE_TENANT_ID && env.AZURE_CLIENT_ID) });
    const D = await db(env); if (!D) return TIADA_DB();
    if (laluan[0] === 'wilayah' && laluan[1] === 'terima' && kaedah === 'POST') return terimaWilayah(request, env, D);
    const body = kaedah === 'POST' ? await request.json().catch(() => ({})) : {};

    /* ----- log masuk ----- */
    if (laluan[0] === 'auth') {
      if (laluan[1] === 'demo' && kaedah === 'POST') {
        if (!env.DEMO_KOD) return salah('Kod demo belum ditetapkan di Cloudflare (DEMO_KOD).', 503);
        const ip = request.headers.get('CF-Connecting-IP') || 'tiada', kini = Date.now();
        await D.prepare('CREATE TABLE IF NOT EXISTS cubaan (ip TEXT NOT NULL, masa INTEGER NOT NULL)').run();
        const n = (await D.prepare('SELECT COUNT(*) n FROM cubaan WHERE ip = ? AND masa > ?').bind(ip, kini - 15 * 60e3).first()).n;
        if (n >= 10) return salah('Terlalu banyak cubaan. Cuba lagi selepas 15 minit.', 429);
        const peranan = String(body.peranan || '');
        if (!PERANAN[peranan]) return salah('Pilih peranan.');
        if (!samaMasa(kemasKod(body.kod), kemasKod(env.DEMO_KOD))) {
          await D.batch([D.prepare('INSERT INTO cubaan (ip, masa) VALUES (?, ?)').bind(ip, kini), D.prepare('DELETE FROM cubaan WHERE masa < ?').bind(kini - 3600e3)]);
          return salah('Kod demo tidak sah.', 401);
        }
        // satu akaun demo bagi setiap peranan (dicipta sekali)
        const emel = 'demo-' + peranan.toLowerCase() + '@demo.halatuju2035';
        let p = await D.prepare('SELECT * FROM pengguna WHERE emel = ?').bind(emel).first();
        if (!p) {
          await D.prepare(`INSERT INTO pengguna (id, emel, nama, peranan, bahagian, dijemput_oleh, dicipta) VALUES (?, ?, ?, ?, '', 'kod demo', ?)`).bind(crypto.randomUUID(), emel, PERANAN[peranan] + ' (demo)', peranan, kini).run();
          p = await D.prepare('SELECT * FROM pengguna WHERE emel = ?').bind(emel).first();
        }
        if (p.status !== 'aktif') return salah('Akses demo bagi peranan ini telah dinyahaktifkan oleh Sekretariat.', 403);
        if (p.peranan !== peranan) await D.prepare('UPDATE pengguna SET peranan = ? WHERE id = ?').bind(peranan, p.id).run();
        return json({ pengguna: awam({ ...p, peranan, kaedah: 'demo' }) }, 200, { 'Set-Cookie': await bukaSesi(D, { ...p, peranan }, 'demo') });
      }
      if (laluan[1] === 'kod' && kaedah === 'POST') {
        const emel = String(body.emel || '').trim().toLowerCase(), kod = kemasKod(body.kod);
        if (!emelSah(emel) || kod.length < 8) return salah('Masukkan e-mel dan kod akses yang lengkap.');
        let p = await D.prepare('SELECT * FROM pengguna WHERE emel = ?').bind(emel).first();
        if (p && await semakKunci(D, p)) return salah('Terlalu banyak cubaan. Cuba lagi selepas 15 minit.', 429);
        // Sekretariat pertama daripada tetapan Cloudflare (hanya jika tiada Sekretariat aktif)
        if (!p && env.SEKRETARIAT_AWAL_EMEL && env.SEKRETARIAT_AWAL_KOD && emel === env.SEKRETARIAT_AWAL_EMEL.toLowerCase()) {
          const ada = await D.prepare(`SELECT COUNT(*) n FROM pengguna WHERE peranan = 'SEK' AND status = 'aktif'`).first();
          if (!ada.n && samaMasa(kod, kemasKod(env.SEKRETARIAT_AWAL_KOD))) {
            const h = await hashKod(kod);
            p = { id: crypto.randomUUID(), emel, nama: 'Sekretariat', peranan: 'SEK' };
            await D.prepare(`INSERT INTO pengguna (id, emel, nama, peranan, kod_hash, kod_garam, dijemput_oleh, dicipta) VALUES (?, ?, ?, 'SEK', ?, ?, 'tetapan awal', ?)`).bind(p.id, emel, p.nama, h.hash, h.garam, Date.now()).run();
            await catat(D, emel, 'Akaun Sekretariat pertama dicipta');
            p = await D.prepare('SELECT * FROM pengguna WHERE id = ?').bind(p.id).first();
          }
        }
        if (!p || p.status !== 'aktif' || !p.kod_hash) { await hashKod(kod); return salah('E-mel atau kod akses tidak sah.', 401); }   // masa respons serupa
        const h = await hashKod(kod, p.kod_garam);
        if (!samaMasa(h.hash, p.kod_hash)) { await gagal(D, p); return salah('E-mel atau kod akses tidak sah.', 401); }
        return json({ pengguna: awam({ ...p, kaedah: 'kod' }) }, 200, { 'Set-Cookie': await bukaSesi(D, p, 'kod') });
      }
      if (laluan[1] === 'microsoft' && kaedah === 'POST') {
        const cl = await sahkanTokenMicrosoft(request, env);
        if (!cl) return salah('Token Microsoft tidak sah atau log masuk Microsoft belum dikonfigurasi.', 401);
        const emel = String(cl.email || cl.preferred_username || '').toLowerCase();
        let p = await D.prepare('SELECT * FROM pengguna WHERE emel = ?').bind(emel).first();
        const dariToken = perananToken(cl.roles);
        if (!p && dariToken) {   // tiada jemputan tetapi ada App role di Entra
          await D.prepare(`INSERT INTO pengguna (id, emel, nama, peranan, dijemput_oleh, dicipta) VALUES (?, ?, ?, ?, 'Microsoft Entra', ?)`).bind(crypto.randomUUID(), emel, cl.name || emel, dariToken, Date.now()).run();
          p = await D.prepare('SELECT * FROM pengguna WHERE emel = ?').bind(emel).first();
        }
        if (!p || p.status !== 'aktif') return json({ ralat: 'Akses belum diberikan', emel, perananDiterima: cl.roles || [] }, 403);
        return json({ pengguna: awam({ ...p, kaedah: 'microsoft' }) }, 200, { 'Set-Cookie': await bukaSesi(D, p, 'microsoft') });
      }
      const saya = await penggunaSesi(D, request);
      if (laluan[1] === 'saya') return saya ? json({ pengguna: awam(saya) }) : salah('Belum log masuk', 401);
      if (laluan[1] === 'keluar' && kaedah === 'POST') {
        if (saya) { await D.prepare('DELETE FROM sesi WHERE token_hash = ?').bind(saya.token_hash).run(); await catat(D, saya.emel, 'Log keluar'); }
        return json({ ok: true }, 200, { 'Set-Cookie': tutupKuki() });
      }
      return salah('Tidak dijumpai', 404);
    }

    /* ----- pengurusan pengguna: Sekretariat sahaja ----- */
    const saya = await penggunaSesi(D, request);
    if (!saya) return salah('Belum log masuk', 401);
    if (laluan[0] === 'wilayah' && !laluan[1] && kaedah === 'GET') return senaraiWilayah(D);
    if (saya.peranan !== 'SEK') return salah('Hanya Sekretariat boleh mengurus pengguna.', 403);

    if (laluan[0] === 'log' && kaedah === 'GET') {
      const r = await D.prepare('SELECT masa, pelaku, tindakan, sasaran FROM log ORDER BY id DESC LIMIT 100').all();
      return json({ log: r.results });
    }
    if (laluan[0] === 'pengguna') {
      if (!laluan[1] && kaedah === 'GET') {
        const r = await D.prepare('SELECT * FROM pengguna ORDER BY status, peranan, nama').all();
        return json({ pengguna: r.results.map(awam) });
      }
      if (!laluan[1] && kaedah === 'POST') {
        const emel = String(body.emel || '').trim().toLowerCase(), nama = String(body.nama || '').trim().slice(0, 120), peranan = String(body.peranan || '');
        if (!nama || !emelSah(emel)) return salah('Isi nama dan e-mel yang sah.');
        if (!PERANAN[peranan]) return salah('Pilih peranan.');
        if (await D.prepare('SELECT 1 FROM pengguna WHERE emel = ?').bind(emel).first()) return salah('E-mel ini sudah didaftarkan.', 409);
        const kod = janaKod(), h = await hashKod(kod), id = crypto.randomUUID();
        await D.prepare('INSERT INTO pengguna (id, emel, nama, peranan, bahagian, kod_hash, kod_garam, dijemput_oleh, dicipta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(id, emel, nama, peranan, String(body.bahagian || '').slice(0, 80), h.hash, h.garam, saya.emel, Date.now()).run();
        await catat(D, saya.emel, 'Jemput pengguna (' + PERANAN[peranan] + ')', emel);
        return json({ pengguna: awam(await D.prepare('SELECT * FROM pengguna WHERE id = ?').bind(id).first()), kod }, 201);
      }
      const p = laluan[1] && await D.prepare('SELECT * FROM pengguna WHERE id = ?').bind(laluan[1]).first();
      if (!p) return salah('Pengguna tidak dijumpai', 404);
      const sekLain = async () => (await D.prepare(`SELECT COUNT(*) n FROM pengguna WHERE peranan = 'SEK' AND status = 'aktif' AND id != ?`).bind(p.id).first()).n;
      if (laluan[2] === 'kod' && kaedah === 'POST') {
        const kod = janaKod(), h = await hashKod(kod);
        await D.batch([D.prepare('UPDATE pengguna SET kod_hash = ?, kod_garam = ?, gagal = 0, kunci_hingga = 0 WHERE id = ?').bind(h.hash, h.garam, p.id), D.prepare('DELETE FROM sesi WHERE pengguna_id = ?').bind(p.id)]);
        await catat(D, saya.emel, 'Jana kod akses baharu', p.emel);
        return json({ kod });
      }
      if (laluan[2] === 'status' && kaedah === 'POST') {
        const st = body.status === 'aktif' ? 'aktif' : 'nyahaktif';
        if (st === 'nyahaktif' && p.peranan === 'SEK' && !(await sekLain())) return salah('Sekurang-kurangnya seorang Sekretariat aktif diperlukan.', 409);
        await D.batch([D.prepare('UPDATE pengguna SET status = ? WHERE id = ?').bind(st, p.id)].concat(st === 'nyahaktif' ? [D.prepare('DELETE FROM sesi WHERE pengguna_id = ?').bind(p.id)] : []));
        await catat(D, saya.emel, st === 'aktif' ? 'Aktifkan pengguna' : 'Nyahaktifkan pengguna', p.emel);
        return json({ pengguna: awam({ ...p, status: st }) });
      }
      if (laluan[2] === 'peranan' && kaedah === 'POST') {
        if (!PERANAN[body.peranan]) return salah('Peranan tidak sah.');
        if (p.peranan === 'SEK' && body.peranan !== 'SEK' && !(await sekLain())) return salah('Sekurang-kurangnya seorang Sekretariat aktif diperlukan.', 409);
        await D.prepare('UPDATE pengguna SET peranan = ? WHERE id = ?').bind(body.peranan, p.id).run();
        await catat(D, saya.emel, 'Tukar peranan kepada ' + PERANAN[body.peranan], p.emel);
        return json({ pengguna: awam({ ...p, peranan: body.peranan }) });
      }
    }
    return salah('Tidak dijumpai', 404);
  } catch (e) {
    console.error(e);
    return salah('Ralat pelayan. Cuba lagi.', 500);
  }
}
