/* PRISMA · C2.1 – pangkalan data berjadual (mod bayangan)
   ---------------------------------------------------------------------
   GET  /api/db                       → status: jadual lama vs baharu, bilangan, checksum
   POST /api/db  { action: 'shadow' } → salin data lama (prisma_state) ke jadual baharu, kemudian semak

   - Pentadbir sahaja (peranan Entra Admin).
   - MOD BAYANGAN: laman masih membaca & menyimpan melalui /api/state (satu baris JSON).
     Jadual baharu (awalan p_) hanya diisi dan disemak; tiada pengguna melihat perbezaan.
   - Pemindahan TANPA KEHILANGAN: setiap rekod disimpan penuh dalam lajur `data` (JSON),
     dengan lajur indeks tambahan untuk carian & semakan keselamatan (C2.2).
     Susunan asal disimpan dalam lajur `ord`. Data boleh dibina semula 100% daripada jadual
     (rebuild) dan dibandingkan dengan data asal melalui checksum SHA-256.
   - Boleh dijalankan berulang kali: setiap larian mengosongkan jadual bayangan dan mengisi semula.
   - Baris prisma_state TIDAK diubah atau dipadam (pelan undur).
   - SQL standard (SQLite) – boleh dipindahkan ke PostgreSQL jika hosting bertukar.
   --------------------------------------------------------------------- */
import { json, verifyToken, access } from './state.js';

/* ---------- skema ----------
   Setiap koleksi tatasusunan dalam data lama → satu jadual p_<nama>.
   Lajur sepunya: id, ord (susunan asal), data (JSON penuh), version, updated_at, updated_by, deleted_at.
   Lajur indeks: dipetik daripada rekod untuk carian, skop & laporan. */
export const TABLES = {
  sectors:       { cols: {} },
  agencies:      { cols: { type: r => r.type, state: r => r.state } },
  initiatives:   { cols: { sector_id: r => r.sectorId, bahagian: r => r.bahagian, agenda: r => r.agenda, states: r => statesStr(r.states) } },
  activities:    { cols: { program_id: r => r.initiativeId } },
  kpis:          { cols: { program_id: r => r.initiativeId, activity_id: r => r.activityId, sector_id: r => r.sectorId }, omit: ['actuals'] },
  kpi_values:    { cols: { kpi_id: r => r.__kpi, period: r => r.period }, derived: true },
  submissions:   { cols: { kpi_id: r => r.kpiId, period: r => r.period, status: r => r.status } },
  issues:        { cols: { program_id: r => r.initiativeId, status: r => r.status } },
  proposals:     { cols: { sector_id: r => r.sectorId } },
  reviews:       { cols: {} },
  accelerators:  { cols: {} },
  evaluations:   { cols: {} },
  notifications: { cols: { recipient: r => r.toEmail || r.to, ref: r => r.ref } },
  users:         { cols: { email: r => r.email, role: r => r.role } },
  audit:         { cols: { ts: r => r.ts, actor: r => r.user, action: r => r.action } }
};
const statesStr = v => (Array.isArray(v) ? v : String(v || '').split(/[;|, ]+/)).filter(Boolean).join(';');
const tname = c => 'p_' + c;
const colsOf = c => Object.keys(TABLES[c].cols);

export async function ensureSchema(db) {
  const st = [
    db.prepare(`CREATE TABLE IF NOT EXISTS p_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS p_other (coll TEXT NOT NULL, id TEXT NOT NULL, ord INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (coll, id))`)
  ];
  for (const c of Object.keys(TABLES)) {
    const extra = colsOf(c).map(k => `, ${k} TEXT`).join('');
    st.push(db.prepare(`CREATE TABLE IF NOT EXISTS ${tname(c)} (id TEXT PRIMARY KEY, ord INTEGER NOT NULL, data TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT, updated_by TEXT, deleted_at TEXT${extra})`));
    for (const k of colsOf(c)) st.push(db.prepare(`CREATE INDEX IF NOT EXISTS ix_${c}_${k} ON ${tname(c)} (${k})`));
  }
  await db.batch(st);
}

/* ---------- data lama → baris jadual ---------- */
export function toRows(state) {
  const s = { ...(state || {}) }; delete s.currentUser;
  const rows = Object.fromEntries(Object.keys(TABLES).map(c => [c, []])), other = [], meta = {}, dup = {};
  const put = (c, list, rec, ord) => {
    const seen = put.seen[c] = put.seen[c] || new Set();
    let id = rec && rec.id != null && rec.id !== '' ? String(rec.id) : `_n${ord}`;
    if (seen.has(id)) { dup[c] = (dup[c] || 0) + 1; id = `${id}~${ord}`; }   // ID pendua: disimpan juga, tidak dibuang
    seen.add(id); list.push({ id, ord, rec });
  };
  put.seen = {};
  for (const [k, v] of Object.entries(s)) {
    if (TABLES[k] && !TABLES[k].derived && Array.isArray(v)) {
      v.forEach((r, i) => {
        if (k === 'kpis' && r && Array.isArray(r.actuals)) {
          r.actuals.forEach((a, j) => rows.kpi_values.push({ id: `${r.id}#${j}`, ord: j, rec: { ...a, __kpi: r.id } }));
          const { actuals, ...rest } = r; put(k, rows[k], { ...rest, __hasActuals: true }, i);
        } else put(k, rows[k], r, i);
      });
    } else if (Array.isArray(v)) v.forEach((r, i) => { const id = r && r.id != null ? String(r.id) : `_n${i}`; other.push({ coll: k, id: other.some(o => o.coll === k && o.id === id) ? `${id}~${i}` : id, ord: i, rec: r }); });
    else meta[k] = v;   // tetapan, bendera demo, lastAutomation, dll.
  }
  return { rows, other, meta, dup };
}

/* ---------- baris jadual → data (untuk semakan tanpa kehilangan) ---------- */
export function fromRows({ rows, other, meta }) {
  const s = { ...meta };
  for (const c of Object.keys(TABLES)) {
    if (TABLES[c].derived) continue;
    if (!(meta.__colls || {})[c]) continue;   // koleksi yang tiada dalam data asal tidak dicipta
    s[c] = (rows[c] || []).slice().sort((a, b) => a.ord - b.ord).map(x => x.rec);
  }
  if (s.kpis) {
    const vals = {}; (rows.kpi_values || []).forEach(v => { const { __kpi, ...a } = v.rec; (vals[__kpi] = vals[__kpi] || []).push({ ord: v.ord, a }); });
    s.kpis = s.kpis.map(k => { if (!k || !k.__hasActuals) return k; const { __hasActuals, ...rest } = k; return { ...rest, actuals: (vals[k.id] || []).sort((x, y) => x.ord - y.ord).map(x => x.a) }; });
  }
  const og = {}; (other || []).forEach(o => { (og[o.coll] = og[o.coll] || []).push(o); });
  for (const [k, l] of Object.entries(og)) s[k] = l.sort((a, b) => a.ord - b.ord).map(o => o.rec);
  delete s.__colls;
  return s;
}

/* ---------- checksum kanonik (kunci disusun) ---------- */
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
  : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
  : JSON.stringify(v === undefined ? null : v);
export async function checksum(obj) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canon(obj)));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// bilangan rekod setiap koleksi (untuk laporan)
export function counts(state) {
  const out = {}; for (const [k, v] of Object.entries(state || {})) if (Array.isArray(v)) out[k] = v.length;
  out.kpi_values = (state.kpis || []).reduce((n, k) => n + ((k && k.actuals) || []).length, 0);
  return out;
}

/* ---------- tulis jadual bayangan ---------- */
export async function writeShadow(db, state, meta = {}) {
  await ensureSchema(db);
  const t = toRows(state), now = new Date().toISOString();
  // senarai koleksi asal (termasuk yang kosong) supaya bina semula tepat
  t.meta.__colls = Object.fromEntries(Object.keys(TABLES).filter(c => Array.isArray((state || {})[c])).map(c => [c, 1]));
  const st = [db.prepare('DELETE FROM p_other'), db.prepare("DELETE FROM p_meta WHERE key LIKE 'state:%'")];
  for (const c of Object.keys(TABLES)) st.push(db.prepare(`DELETE FROM ${tname(c)}`));
  for (const c of Object.keys(TABLES)) {
    const cols = colsOf(c), q = `INSERT INTO ${tname(c)} (id, ord, data, version, updated_at, updated_by${cols.map(k => ', ' + k).join('')}) VALUES (?, ?, ?, 1, ?, ?${cols.map(() => ', ?').join('')})`;
    for (const r of t.rows[c]) st.push(db.prepare(q).bind(r.id, r.ord, JSON.stringify(r.rec), now, 'pemindahan', ...cols.map(k => { const v = TABLES[c].cols[k](r.rec || {}); return v == null ? null : String(v); })));
  }
  for (const o of t.other) st.push(db.prepare('INSERT INTO p_other (coll, id, ord, data) VALUES (?, ?, ?, ?)').bind(o.coll, o.id, o.ord, JSON.stringify(o.rec)));
  for (const [k, v] of Object.entries(t.meta)) st.push(db.prepare('INSERT INTO p_meta (key, value) VALUES (?, ?)').bind('state:' + k, JSON.stringify(v === undefined ? null : v)));
  for (const [k, v] of Object.entries({ migrated_at: now, ...meta })) st.push(db.prepare('INSERT OR REPLACE INTO p_meta (key, value) VALUES (?, ?)').bind('info:' + k, JSON.stringify(v)));
  // D1: batch dijalankan sebagai satu transaksi; dipecah jika terlalu besar
  const CH = 500;
  for (let i = 0; i < st.length; i += CH) await db.batch(st.slice(i, i + CH));
  return { duplicates: t.dup, statements: st.length };
}

/* ---------- baca semula jadual bayangan ---------- */
export async function readShadow(db) {
  await ensureSchema(db);
  const rows = {};
  for (const c of Object.keys(TABLES)) {
    const r = await db.prepare(`SELECT id, ord, data FROM ${tname(c)} WHERE deleted_at IS NULL`).all();
    rows[c] = (r.results || []).map(x => ({ id: x.id, ord: x.ord, rec: JSON.parse(x.data) }));
  }
  const ot = await db.prepare('SELECT coll, id, ord, data FROM p_other').all();
  const other = (ot.results || []).map(x => ({ coll: x.coll, id: x.id, ord: x.ord, rec: JSON.parse(x.data) }));
  const mt = await db.prepare('SELECT key, value FROM p_meta').all(), meta = {}, info = {};
  for (const x of mt.results || []) { if (x.key.startsWith('state:')) meta[x.key.slice(6)] = JSON.parse(x.value); else if (x.key.startsWith('info:')) info[x.key.slice(5)] = JSON.parse(x.value); }
  return { state: fromRows({ rows, other, meta }), info, tableCounts: Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.length])) };
}

/* ---------- laporan semakan: lama vs baharu ---------- */
export async function report(db) {
  const row = await db.prepare('SELECT version, data, updated_at FROM prisma_state WHERE id = 1').first().catch(() => null);
  const old = row ? JSON.parse(row.data) : null;
  if (old) delete old.currentUser;
  const sh = await readShadow(db);
  const hasShadow = !!sh.info.migrated_at;
  const csOld = old ? await checksum(old) : null, csNew = hasShadow ? await checksum(sh.state) : null;
  const cOld = old ? counts(old) : {}, cNew = hasShadow ? counts(sh.state) : {};
  const colls = [...new Set([...Object.keys(cOld), ...Object.keys(cNew)])].sort();
  return {
    mode: sh.info.mode === 'live' ? 'live' : 'bayangan',   // bayangan: laman masih guna prisma_state
    old: old ? { version: row.version, updatedAt: row.updated_at, bytes: row.data.length, limit: 1900000, checksum: csOld } : null,
    shadow: hasShadow ? { migratedAt: sh.info.migrated_at, fromVersion: sh.info.from_version, by: sh.info.by, checksum: csNew, tables: sh.tableCounts, duplicates: sh.info.duplicates || {} } : null,
    collections: colls.map(c => ({ name: c, old: cOld[c] ?? 0, shadow: cNew[c] ?? 0, same: (cOld[c] ?? 0) === (cNew[c] ?? 0) })),
    identical: !!(old && hasShadow && csOld === csNew),
    stale: !!(old && hasShadow && sh.info.from_version !== row.version)   // data lama berubah selepas pemindahan
  };
}

/* ---------- endpoint (Pentadbir sahaja) ---------- */
async function guard({ request, env }) {
  if (!env.DB) return { res: json({ error: 'not_configured' }, 503) };
  let claims;
  try { claims = await verifyToken(request, env); } catch (e) { return { res: json({ error: 'auth_unavailable' }, 503) }; }
  if (!claims) return { res: json({ error: 'unauthorized' }, 401) };
  const acc = access(claims);
  if (!acc.label.split(',').includes('Admin')) return { res: json({ error: 'forbidden', message: 'Pentadbir sahaja.' }, 403) };
  return { claims, acc };
}
export async function onRequestGet(context) {
  const g = await guard(context); if (g.res) return g.res;
  return json(await report(context.env.DB));
}
export async function onRequestPost(context) {
  const g = await guard(context); if (g.res) return g.res;
  let b; try { b = await context.request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  if (!b || b.action !== 'shadow') return json({ error: 'bad_request' }, 400);
  const db = context.env.DB, row = await db.prepare('SELECT version, data FROM prisma_state WHERE id = 1').first();
  if (!row) return json({ error: 'no_data', message: 'Tiada data lama untuk dipindahkan.' }, 404);
  const by = g.claims.preferred_username || g.claims.email || g.claims.oid;
  const w = await writeShadow(db, JSON.parse(row.data), { from_version: row.version, by, duplicates: {} });
  await db.prepare('INSERT OR REPLACE INTO p_meta (key, value) VALUES (?, ?)').bind('info:duplicates', JSON.stringify(w.duplicates)).run();
  await db.prepare('INSERT INTO prisma_audit (ts, email, roles, action, version, bytes) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), by, g.acc.label, 'pemindahan bayangan C2', row.version, row.data.length).run().catch(() => {});
  return json(await report(db));
}
export async function onRequest() { return json({ error: 'method_not_allowed' }, 405); }
