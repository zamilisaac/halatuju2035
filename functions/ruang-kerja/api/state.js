/* PRISMA · API data (Cloudflare Pages Function + D1)
   ---------------------------------------------------------------------
   GET  /api/state  → { version, data, updatedAt, updatedBy }
   PUT  /api/state  ← { version, data }  (version = versi yang dibaca)

   - Setiap permintaan MESTI membawa token ID Microsoft Entra ID
     (Authorization: Bearer <id_token>). Token disahkan di sini: tandatangan
     (kunci awam Microsoft), aud = aplikasi PRISMA, iss/tid = tenant MPC, tamat tempoh.
   - Peranan dibaca daripada token (App roles). Pemerhati/Menteri: baca sahaja.
   - Kawalan versi: PUT ditolak (409) jika pengguna lain telah menyimpan
     dahulu, supaya data tidak ditulis ganti tanpa disedari.
   - Jadual D1 dicipta secara automatik pada permintaan pertama.
   - Binding D1 mesti bernama DB (Pages › Settings › Bindings). Tanpa
     binding, API memulangkan 503 dan aplikasi terus guna storan pelayar.
   --------------------------------------------------------------------- */

// Bukan rahsia: sama seperti js/config.js › AUTH. Boleh ditindih melalui
// pemboleh ubah persekitaran AZURE_TENANT_ID / AZURE_CLIENT_ID.
const DEFAULT_TENANT = '704bb254-aa81-4863-9455-39c9fbc01cac';
const DEFAULT_CLIENT = '22cef5d3-c589-4fac-94a5-f9b5a6e911a3';
const MAX_BYTES = 1_800_000;
// Mesti sama dengan js/config.js › AUTH.defaultRole ('' = sekat akaun tanpa peranan)
const DEFAULT_ROLE = 'Viewer';   // had satu baris D1 ≈ 2MB

export const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
});

/* ---------- pengesahan token Entra ID ---------- */
const b64uBytes = s => {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const b64uJson = s => JSON.parse(new TextDecoder().decode(b64uBytes(s)));

let JWKS = { tenant: null, keys: [], at: 0 };
async function signingKey(tenant, kid) {
  const load = async () => {
    const r = await fetch(`https://login.microsoftonline.com/${tenant}/discovery/v2.0/keys`);
    if (!r.ok) throw new Error('jwks ' + r.status);
    JWKS = { tenant, keys: (await r.json()).keys || [], at: Date.now() };
  };
  if (JWKS.tenant !== tenant || Date.now() - JWKS.at > 6 * 3600e3) await load();
  let k = JWKS.keys.find(x => x.kid === kid);
  if (!k && Date.now() - JWKS.at > 60e3) { await load(); k = JWKS.keys.find(x => x.kid === kid); }   // kunci baru diputar
  if (!k) throw new Error('kid tidak dikenali');
  return crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
}

import { db as dbHalatuju, penggunaSesi } from '../../api/_lib.js';
// salinan halatuju: sesi halatuju diterima; peranan halatuju → App role
const PETA_PERANAN = { SEK: 'Admin', PGR: 'Director', TKP: 'KP', KP: 'KP' };
export async function verifyToken(request, env) {
  const H = await dbHalatuju(env);
  if (H) {
    const p = await penggunaSesi(H, request);
    if (p) return { roles: [PETA_PERANAN[p.peranan] || 'Viewer'], email: p.emel, preferred_username: p.emel, name: p.nama, oid: p.id, tid: 'halatuju' };
  }
  return verifyMicrosoft(request, env);
}
async function verifyMicrosoft(request, env) {
  const tenant = env.AZURE_TENANT_ID || DEFAULT_TENANT, client = env.AZURE_CLIENT_ID || DEFAULT_CLIENT;
  const m = /^Bearer\s+(.+)$/i.exec(request.headers.get('Authorization') || '');
  if (!m) return null;
  const parts = m[1].split('.');
  if (parts.length !== 3) return null;
  let head, claims;
  try { head = b64uJson(parts[0]); claims = b64uJson(parts[1]); } catch (e) { return null; }
  if (head.alg !== 'RS256' || !head.kid) return null;
  const key = await signingKey(tenant, head.kid);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== client) return null;
  if (claims.tid !== tenant || claims.iss !== `https://login.microsoftonline.com/${tenant}/v2.0`) return null;
  if (!(claims.exp > now - 60) || (claims.nbf && claims.nbf > now + 60)) return null;
  return claims;
}

/* ---------- peranan (sama seperti js/auth.js; awalan PRISMA. pilihan) ---------- */
/* ---------- sekatan sektor untuk Pemilik Sektor / Pemilik Sub-Inisiatif ----------
   Bandingkan data lama dengan data baharu. Setiap rekod yang ditambah, diubah
   atau dipadam mesti milik sektor pengguna. Bahagian global (tetapan, pengguna,
   agensi, penilaian) tidak boleh diubah, kecuali rekod pengguna sendiri. */
const FREE = new Set(['notifications', 'audit', 'lastAutomation', 'currentUser']);   // log & notifikasi automatik
const SCOPED = ['initiatives', 'kpis', 'submissions', 'issues', 'accelerators', 'reviews', 'proposals'];
const IGNORE = { submissions: ['flags', 'confidence'] };   // dikira semula oleh setiap pelayar
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const strip = (coll, r) => { if (!r || !IGNORE[coll]) return r; const c = { ...r }; IGNORE[coll].forEach(k => delete c[k]); return c; };

// ownInits: jika diberi (Pemilik Sub-Inisiatif), rekod mesti milik sub-inisiatif ini, bukan sekadar sektor yang sama
function sectorCheck(oldS, newS, allowed, selfUserId, ownInits = null) {
  const byId = (st, coll, id) => ((st && st[coll]) || []).find(x => x && x.id === id);
  const secOf = r => {
    if (!r) return null;
    if (r.sectorId) return r.sectorId;
    const iid = r.initiativeId || r.initId;
    if (iid) { const i = byId(newS, 'initiatives', iid) || byId(oldS, 'initiatives', iid); if (i) return i.sectorId; }
    if (r.kpiId) { const k = byId(newS, 'kpis', r.kpiId) || byId(oldS, 'kpis', r.kpiId); if (k) return k.sectorId; }
    return null;
  };
  const bad = [];
  const keys = new Set([...Object.keys(oldS || {}), ...Object.keys(newS || {})]);
  for (const key of keys) {
    if (FREE.has(key)) continue;
    const a = (oldS || {})[key], b = (newS || {})[key];
    if (key === 'users') {
      const other = l => (l || []).filter(u => u && u.id !== selfUserId);
      if (!same(other(a), other(b))) bad.push('senarai pengguna');
      continue;
    }
    if (key === 'sectors') {
      const ids = new Set([...(a || []), ...(b || [])].map(x => x && x.id));
      ids.forEach(id => { if (!same(byId(oldS, 'sectors', id), byId(newS, 'sectors', id)) && (ownInits || !allowed.has(id))) bad.push('sektor ' + id); });   // PM/APM & Pegawai Negeri tidak mengubah rekod sektor
      continue;
    }
    if (SCOPED.includes(key) && (Array.isArray(a) || Array.isArray(b))) {
      const ids = new Set([...(a || []), ...(b || [])].map(x => x && x.id));
      ids.forEach(id => {
        const o = byId(oldS, key, id), n = byId(newS, key, id);
        if (same(strip(key, o), strip(key, n))) return;
        const secs = [secOf(o), secOf(n)].filter((x, i, l) => x !== null || l.every(y => y === null));
        if (!secs.length || secs.some(x => !x || !allowed.has(x))) { bad.push(`${key} ${id}`); return; }
        if (ownInits && key !== 'proposals') {
          const initOf = r => { if (!r) return null; if (key === 'initiatives') return r.id; const iid = r.initiativeId || r.initId; if (iid) return iid; if (r.kpiId) { const k = byId(newS, 'kpis', r.kpiId) || byId(oldS, 'kpis', r.kpiId); return k ? k.initiativeId : null; } return null; };
          // rekod baharu/dipadam hanya ada satu sisi; abaikan sisi yang tiada
          const ins = [o && initOf(o), n && initOf(n)].filter((x, i) => [o, n][i]);
          if (!ins.length || ins.some(x => !x || !ownInits.has(x))) bad.push(`${key} ${id}`);
        }
      });
      continue;
    }
    if (!same(a, b)) bad.push(key);   // bahagian global: tetapan, agensi, penilaian, dll.
  }
  return bad;
}

/* Model peranan 3 Dis 2026 (sama seperti js/auth.js):
   Admin, Secretariat → tulis semua · Pegawai Negeri (PM/APM digabung): State.<NEG> → program di negeri itu,
   Office.<PEJABAT> → semua negeri pejabat itu; PM.<ID> / InitiativeOwner.<ID> → program yang dipimpin; kedua-dua boleh digabung (tiada pengesahan)
   KP (alias DG/KSU/Minister), Director[.<BHG>] → baca sahaja · Viewer, SectorOwner.<ID> (dibuang) → Pemerhati */
// Pejabat MPC → negeri (sama seperti js/config.js › PEJABAT)
export const PEJABAT = { HQ: ['KUL', 'SGR', 'NSN'], SRO: ['JHR', 'MLK'], NRO: ['PLS', 'KDH', 'PNG', 'PRK'], SWK: ['SWK'], TRG: ['TRG'], KTN: ['KTN'], PHG: ['PHG'], SBH: ['SBH'] };
export function access(claims) {
  const roles = (Array.isArray(claims.roles) ? claims.roles : []).map(r => String(r).replace(/^PRISMA\./, ''));
  const kind = r => r.split('.')[0], arg = r => r.split('.').slice(1).join('.').toUpperCase();
  const known = ['Admin', 'Secretariat', 'KP', 'DG', 'KSU', 'Minister', 'Director', 'Viewer', 'SectorOwner', 'InitiativeOwner', 'PM', 'State', 'Office'];
  const mine = roles.filter(r => known.includes(kind(r)) && (!['SectorOwner', 'InitiativeOwner', 'PM', 'State', 'Office'].includes(kind(r)) || /^[A-Z0-9-]+$/.test(arg(r))));
  if (!mine.length && DEFAULT_ROLE === 'Viewer') mine.push('Viewer');   // semua akaun tenant MPC: baca sahaja
  const W_ALL = ['Admin', 'Secretariat'], W_SCOPED = ['InitiativeOwner', 'PM', 'State', 'Office'];
  const writers = mine.filter(r => W_ALL.includes(kind(r)) || W_SCOPED.includes(kind(r)));
  const write = writers.length > 0;
  const scoped = write && writers.every(r => W_SCOPED.includes(kind(r)));
  const inits = writers.filter(r => ['InitiativeOwner', 'PM'].includes(kind(r))).map(arg);
  const states = [...new Set(writers.filter(r => kind(r) === 'State').map(arg).concat(writers.filter(r => kind(r) === 'Office').flatMap(r => PEJABAT[arg(r)] || [])))];
  const viewerOnly = mine.length > 0 && mine.every(r => ['Viewer', 'SectorOwner'].includes(kind(r)));
  return { read: mine.length > 0, write, scoped, sectors: [], inits, states, viewerOnly, label: mine.join(',') };
}
// program yang boleh diubah oleh pengguna berskop: program sendiri + program di negeri PIC
export const statesOf = i => Array.isArray(i.states) ? i.states : String(i.states || '').split(/[;|, ]+/).filter(Boolean);
export function ownInitsOf(acc, st) {
  const own = new Set(acc.inits);
  (st && st.initiatives || []).forEach(i => { if (i && acc.states.length && statesOf(i).some(x => acc.states.includes(String(x).toUpperCase()))) own.add(String(i.id).toUpperCase()); });
  return own;
}

/* ---------- data untuk Pemerhati: buang bahagian dalaman sebelum dihantar ----------
   Pemerhati tidak boleh menyimpan, jadi data yang ditapis tidak akan ditulis semula. */
export function forViewer(d) {
  const x = { ...d };
  x.notifications = [];                       // nama, e-mel, eskalasi dalaman
  x.audit = [];                               // rekod aktiviti
  x.reviews = [];                             // mesyuarat semakan prestasi & keputusan
  x.submissions = (d.submissions || []).filter(s => s && ['Approved', 'Published'].includes(s.status));   // hanya angka yang diterbitkan
  x.users = (d.users || []).map(u => ({ id: u.id, name: u.name, role: u.role, sectorId: u.sectorId, initiativeId: u.initiativeId }));
  x.proposals = (d.proposals || []).map(({ scores, ...p }) => p);   // markah belum diputuskan
  x.initiatives = (d.initiatives || []).map(({ riskOverride, ownerEmail, ...i }) => i);
  x.sectors = (d.sectors || []).map(({ ownerEmail, ...s }) => s);
  x.agencies = (d.agencies || []).map(({ email, ...a }) => a);
  if (x.settings) { const { aiEndpoint, notifyEndpoint, ...rest } = x.settings; x.settings = rest; }
  x.viewerCopy = true;
  return x;
}

/* ---------- D1 ---------- */
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS prisma_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      version INTEGER NOT NULL,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS prisma_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts TEXT NOT NULL, email TEXT, roles TEXT, action TEXT NOT NULL, version INTEGER, bytes INTEGER)`)
  ]);
  schemaReady = true;
}

async function guard(context) {
  const { request, env } = context;
  if (!env.DB) return { res: json({ error: 'not_configured', message: 'Pangkalan data D1 belum disambung (binding DB).' }, 503) };
  let claims;
  try { claims = await verifyToken(request, env); } catch (e) { return { res: json({ error: 'auth_unavailable', message: String(e.message || e) }, 503) }; }
  if (!claims) return { res: json({ error: 'unauthorized' }, 401) };
  const acc = access(claims);
  if (!acc.read) return { res: json({ error: 'forbidden', message: 'Tiada peranan PRISMA.' }, 403) };
  await ensureSchema(env.DB);
  return { claims, acc, email: claims.preferred_username || claims.email || claims.oid };
}

export async function onRequestGet(context) {
  const g = await guard(context); if (g.res) return g.res;
  const row = await context.env.DB.prepare('SELECT version, data, updated_at, updated_by FROM prisma_state WHERE id = 1').first();
  if (!row) return json({ version: 0, data: null, canWrite: g.acc.write });
  const data = JSON.parse(row.data);
  return json({ version: row.version, data: g.acc.viewerOnly ? forViewer(data) : data, updatedAt: row.updated_at, updatedBy: g.acc.viewerOnly ? undefined : row.updated_by, canWrite: g.acc.write });
}

export async function onRequestPut(context) {
  const g = await guard(context); if (g.res) return g.res;
  if (!g.acc.write) return json({ error: 'read_only', message: 'Peranan anda hanya boleh membaca.' }, 403);
  const db = context.env.DB;
  const text = await context.request.text();
  if (text.length > MAX_BYTES) return json({ error: 'too_large' }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const base = Number(body.version);
  if (!Number.isInteger(base) || base < 0 || !body.data || typeof body.data !== 'object') return json({ error: 'bad_request' }, 400);
  delete body.data.currentUser;   // pengguna semasa adalah per pelayar, bukan data bersama
  if (g.acc.scoped && base > 0) {
    const cur = await db.prepare('SELECT version, data FROM prisma_state WHERE id = 1').first();
    if (cur && cur.version === base) {
      const oldS = JSON.parse(cur.data);
      // PM/APM & Pegawai Negeri: hanya program sendiri / program di negeri sendiri
      const ownInits = ownInitsOf(g.acc, oldS), allowed = new Set();
      (oldS.initiatives || []).forEach(i => { if (i && ownInits.has(String(i.id).toUpperCase())) allowed.add(i.sectorId); });
      const bad = sectorCheck(oldS, body.data, allowed, 'aad-' + g.claims.oid, ownInits);
      if (bad.length) return json({ error: 'out_of_scope', message: 'Perubahan di luar skop anda tidak dibenarkan: ' + bad.slice(0, 5).join(', ') + (bad.length > 5 ? ' …' : '') }, 403);
    }
  }
  if (g.acc.scoped && base === 0) return json({ error: 'out_of_scope', message: 'Data permulaan hanya boleh disimpan oleh Pentadbir.' }, 403);
  const data = JSON.stringify(body.data), now = new Date().toISOString();

  const res = base === 0
    ? await db.prepare('INSERT INTO prisma_state (id, version, data, updated_at, updated_by) VALUES (1, 1, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(data, now, g.email).run()
    : await db.prepare('UPDATE prisma_state SET version = version + 1, data = ?, updated_at = ?, updated_by = ? WHERE id = 1 AND version = ?').bind(data, now, g.email, base).run();

  if (!res.meta || res.meta.changes !== 1) {
    const cur = await db.prepare('SELECT version, updated_at, updated_by FROM prisma_state WHERE id = 1').first();
    return json({ error: 'conflict', version: cur ? cur.version : 0, updatedAt: cur && cur.updated_at, updatedBy: cur && cur.updated_by }, 409);
  }
  const version = base + 1;
  await db.prepare('INSERT INTO prisma_audit (ts, email, roles, action, version, bytes) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(now, g.email, g.acc.label, base === 0 ? 'seed' : 'save', version, data.length).run();
  return json({ version, updatedAt: now });
}

export async function onRequest() {
  return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, PUT' });
}
