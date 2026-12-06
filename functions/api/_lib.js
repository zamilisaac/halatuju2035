/* PRISMA 2035 · fungsi kongsi API (tiada laluan di sini: tiada onRequest)
   Binding D1 mesti bernama DB (Pages › Settings › Bindings). Tanpa DB,
   API memulangkan 503 dan laman beralih ke mod demo dalam pelayar. */

export const PERANAN = { SEK: 'Sekretariat', PGR: 'Pengarah', TKP: 'Timbalan Ketua Pengarah', KP: 'Ketua Pengarah' };
export const COOKIE = '__Host-prisma2035';
const SESI_SAAT = 8 * 3600;          // sesi tamat selepas 8 jam
const HAD_GAGAL = 5, KUNCI_MS = 15 * 60e3;   // 5 cubaan salah → dikunci 15 minit
const LELARAN = 100000;              // had PBKDF2 Cloudflare Workers

export const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
});

/* ---------- jadual (dicipta automatik) ---------- */
let sedia = false;
// nama binding D1: DB, atau db-halatuju2035 (seperti ditetapkan di Cloudflare)
export const ikatan = env => env.DB || env['db-halatuju2035'] || null;
export async function db(env) {
  const B = ikatan(env); if (!B) return null; env = { DB: B };
  if (!sedia) {
    await env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS pengguna (id TEXT PRIMARY KEY, emel TEXT UNIQUE NOT NULL, nama TEXT NOT NULL, peranan TEXT NOT NULL,
        bahagian TEXT, kod_hash TEXT, kod_garam TEXT, status TEXT NOT NULL DEFAULT 'aktif', dijemput_oleh TEXT, dicipta INTEGER NOT NULL,
        log_masuk_akhir INTEGER, gagal INTEGER NOT NULL DEFAULT 0, kunci_hingga INTEGER NOT NULL DEFAULT 0)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS sesi (token_hash TEXT PRIMARY KEY, pengguna_id TEXT NOT NULL, tamat INTEGER NOT NULL, kaedah TEXT)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY AUTOINCREMENT, masa INTEGER NOT NULL, pelaku TEXT, tindakan TEXT NOT NULL, sasaran TEXT)`)
    ]);
    sedia = true;
  }
  return env.DB;
}
export const catat = (D, pelaku, tindakan, sasaran = '') =>
  D.prepare('INSERT INTO log (masa, pelaku, tindakan, sasaran) VALUES (?, ?, ?, ?)').bind(Date.now(), pelaku, tindakan, sasaran).run();

/* ---------- kod akses ---------- */
const ABJAD = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // tiada O/0/I/1
export function janaKod() {
  const b = crypto.getRandomValues(new Uint8Array(12));
  const s = [...b].map(x => ABJAD[x % ABJAD.length]).join('');
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}
export const kemasKod = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
export async function hashKod(kod, garam) {
  garam = garam || hex(crypto.getRandomValues(new Uint8Array(16)));
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(kemasKod(kod)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(garam), iterations: LELARAN }, k, 256);
  return { hash: hex(bits), garam };
}
export const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const samaMasa = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
export const emelSah = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(e || '');

/* ---------- sesi (kuki HttpOnly) ---------- */
export async function bukaSesi(D, pengguna, kaedah) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const tamat = Date.now() + SESI_SAAT * 1000;
  await D.batch([
    D.prepare('DELETE FROM sesi WHERE tamat < ?').bind(Date.now()),
    D.prepare('INSERT INTO sesi (token_hash, pengguna_id, tamat, kaedah) VALUES (?, ?, ?, ?)').bind(await sha256(token), pengguna.id, tamat, kaedah),
    D.prepare('UPDATE pengguna SET log_masuk_akhir = ?, gagal = 0, kunci_hingga = 0 WHERE id = ?').bind(Date.now(), pengguna.id)
  ]);
  await catat(D, pengguna.emel, 'Log masuk (' + kaedah + ')');
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESI_SAAT}`;
}
export const tutupKuki = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
const tokenKuki = req => { const m = new RegExp('(?:^|;\\s*)' + COOKIE.replace(/[-]/g, '\\-') + '=([a-f0-9]{64})').exec(req.headers.get('Cookie') || ''); return m && m[1]; };
export async function penggunaSesi(D, req) {
  const t = tokenKuki(req); if (!t) return null;
  const r = await D.prepare(`SELECT p.*, s.kaedah, s.token_hash FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.token_hash = ? AND s.tamat > ? AND p.status = 'aktif'`)
    .bind(await sha256(t), Date.now()).first();
  return r || null;
}
export const awam = p => p && ({ id: p.id, emel: p.emel, nama: p.nama, peranan: p.peranan, perananNama: PERANAN[p.peranan], bahagian: p.bahagian || '',
  status: p.status, dicipta: p.dicipta, logMasukAkhir: p.log_masuk_akhir || null, dijemputOleh: p.dijemput_oleh || '', kaedah: p.kaedah || undefined });

/* ---------- had cubaan ---------- */
export async function semakKunci(D, p) { return p && p.kunci_hingga > Date.now(); }
export async function gagal(D, p) {
  if (!p) return;
  const n = (p.gagal || 0) + 1;
  await D.prepare('UPDATE pengguna SET gagal = ?, kunci_hingga = ? WHERE id = ?').bind(n >= HAD_GAGAL ? 0 : n, n >= HAD_GAGAL ? Date.now() + KUNCI_MS : 0, p.id).run();
  if (n >= HAD_GAGAL) await catat(D, p.emel, 'Akaun dikunci 15 minit (kod salah ' + HAD_GAGAL + ' kali)');
}

/* ---------- token Microsoft Entra ID (sama seperti PRISMA functions/api/state.js) ---------- */
const b64uBytes = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), o = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i); return o; };
const b64uJson = s => JSON.parse(new TextDecoder().decode(b64uBytes(s)));
let JWKS = { tenant: null, keys: [], at: 0 };
async function kunciTandatangan(tenant, kid) {
  const load = async () => { const r = await fetch(`https://login.microsoftonline.com/${tenant}/discovery/v2.0/keys`); if (!r.ok) throw new Error('jwks ' + r.status); JWKS = { tenant, keys: (await r.json()).keys || [], at: Date.now() }; };
  if (JWKS.tenant !== tenant || Date.now() - JWKS.at > 6 * 3600e3) await load();
  let k = JWKS.keys.find(x => x.kid === kid);
  if (!k && Date.now() - JWKS.at > 60e3) { await load(); k = JWKS.keys.find(x => x.kid === kid); }
  if (!k) throw new Error('kid tidak dikenali');
  return crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
}
export async function sahkanTokenMicrosoft(req, env) {
  const tenant = env.AZURE_TENANT_ID, client = env.AZURE_CLIENT_ID;
  if (!tenant || !client) return null;
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get('Authorization') || ''); if (!m) return null;
  const parts = m[1].split('.'); if (parts.length !== 3) return null;
  let head, cl; try { head = b64uJson(parts[0]); cl = b64uJson(parts[1]); } catch (e) { return null; }
  if (head.alg !== 'RS256' || !head.kid) return null;
  const key = await kunciTandatangan(tenant, head.kid);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (cl.aud !== client || cl.tid !== tenant || cl.iss !== `https://login.microsoftonline.com/${tenant}/v2.0`) return null;
  if (!(cl.exp > now - 60) || (cl.nbf && cl.nbf > now + 60)) return null;
  return cl;
}
// App roles Entra (awalan PRISMA2035. pilihan) → peranan portal; tertinggi dahulu
const PANGKAT = ['SEK', 'KP', 'TKP', 'PGR'];
export function perananToken(roles) {
  const ada = (Array.isArray(roles) ? roles : []).map(r => String(r).replace(/^(HALATUJU2035|PRISMA2035)\./i, '').toUpperCase())
    .map(r => ({ SEKRETARIAT: 'SEK', SECRETARIAT: 'SEK', PENGARAH: 'PGR', DIRECTOR: 'PGR', TKP: 'TKP', KP: 'KP', DG: 'KP' }[r] || (PERANAN[r] ? r : null))).filter(Boolean);
  return PANGKAT.find(p => ada.includes(p)) || null;
}
