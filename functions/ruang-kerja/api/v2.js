/* PRISMA · C2.2 – API simpanan per rekod (jadual p_*)
   ---------------------------------------------------------------------
   GET  /api/v2              → { seq, mode, data, versions }   data penuh dalam skop pengguna
   GET  /api/v2?since=<seq>  → { seq, changes:[{coll,id,op,version,data}] }   perubahan orang lain sahaja
   POST /api/v2  ← { changes:[{ op:'put'|'del', coll, id, base, prev?, data? }] }
        → 200 { seq, results:[{coll,id,version,merged}] }
        → 409 { conflicts:[{coll,id,fields,current,version}] }   (tiada apa disimpan)
        → 403 { error:'out_of_scope', denied:[...] }              (tiada apa disimpan)

   Prinsip:
   - SEMUA ATAU TIADA: satu POST = satu transaksi D1.
   - VERSI PER REKOD: konflik hanya jika REKOD YANG SAMA berubah sejak dibaca (base ≠ versi semasa).
   - GABUNG AUTOMATIK: jika rekod berubah tetapi medan yang diubah oleh kedua-dua pihak berbeza,
     perubahan digabung. Konflik hanya jika MEDAN YANG SAMA diubah kepada nilai berbeza.
   - SKOP DI PELAYAN: setiap rekod disemak – Pegawai Negeri hanya program di negerinya / program dipimpin;
     data rujukan (tetapan, agensi, sektor, pengguna lain) hanya Pentadbir & Sekretariat.
   - AUDIT OLEH PELAYAN: setiap perubahan ditulis ke p_audit (sebelum/selepas medan) dan p_changes.
   - MOD: hanya aktif selepas pertukaran (p_meta info:mode = 'live', C2.6). Sebelum itu POST ditolak (423)
     supaya jadual baharu tidak berbeza daripada data lama semasa mod bayangan.
   --------------------------------------------------------------------- */
import { json, verifyToken, access, forViewer, ownInitsOf, statesOf } from './state.js';
import { TABLES, ensureSchema, readShadow } from './db.js';

const tname = c => 'p_' + c;
const GLOBAL = new Set(['sectors', 'agencies', 'reviews', 'accelerators', 'evaluations', '_meta']);   // data rujukan: Pentadbir & Sekretariat
const FREE = new Set(['notifications', '_meta:lastAutomation']);                                     // dijana automasi oleh mana-mana penulis
const WRITABLE = new Set(Object.keys(TABLES).filter(c => !TABLES[c].derived).concat(['_meta']));   // audit: tambah sahaja (lihat allowed)
const MAX_CHANGES = 500;

async function ensureV2(db) {
  await ensureSchema(db);
  await db.batch([db.prepare(`CREATE TABLE IF NOT EXISTS p_changes (seq INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, actor TEXT, coll TEXT NOT NULL, id TEXT NOT NULL, op TEXT NOT NULL, version INTEGER)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS ix_changes_coll ON p_changes (coll, id)`)]);
}
const metaGet = async (db, k) => { const r = await db.prepare('SELECT value FROM p_meta WHERE key = ?').bind(k).first(); return r ? JSON.parse(r.value) : null; };
const lastSeq = async db => ((await db.prepare('SELECT max(seq) s FROM p_changes').first()) || {}).s || 0;

async function guard({ request, env }) {
  if (!env.DB) return { res: json({ error: 'not_configured' }, 503) };
  let claims;
  try { claims = await verifyToken(request, env); } catch (e) { return { res: json({ error: 'auth_unavailable' }, 503) }; }
  if (!claims) return { res: json({ error: 'unauthorized' }, 401) };
  const acc = access(claims);
  if (!acc.read) return { res: json({ error: 'forbidden' }, 403) };
  await ensureV2(env.DB);
  const roles = acc.label.split(','), kind = r => r.split('.')[0];
  acc.full = roles.some(r => ['Admin', 'Secretariat'].includes(kind(r)));   // tulis semua termasuk data rujukan
  acc.admin = roles.includes('Admin');
  return { claims, acc, email: claims.preferred_username || claims.email || claims.oid, selfId: 'aad-' + claims.oid };
}

/* ---------- baca ---------- */
async function versionsOf(db) {
  const v = {};
  for (const c of Object.keys(TABLES)) {
    if (TABLES[c].derived || c === 'audit') continue;
    const r = await db.prepare(`SELECT id, version FROM ${tname(c)} WHERE deleted_at IS NULL`).all();
    v[c] = Object.fromEntries((r.results || []).map(x => [x.id, x.version]));
  }
  const m = await db.prepare("SELECT key FROM p_meta WHERE key LIKE 'state:%'").all();
  v._meta = Object.fromEntries((m.results || []).map(x => [x.key.slice(6), 1]));
  return v;
}
export async function onRequestGet(context) {
  const g = await guard(context); if (g.res) return g.res;
  const db = context.env.DB, url = new URL(context.request.url), since = url.searchParams.get('since');
  const mode = (await metaGet(db, 'info:mode')) || 'shadow';
  if (since != null) {
    // perubahan selepas seq: rekod terkini bagi setiap (coll,id) yang berubah
    const rows = (await db.prepare('SELECT coll, id, max(seq) seq, op FROM p_changes WHERE seq > ? GROUP BY coll, id ORDER BY seq').bind(+since || 0).all()).results || [];
    const changes = [];
    for (const r of rows) {
      if (r.coll === '_meta') { changes.push({ coll: '_meta', id: r.id, op: 'put', data: await metaGet(db, 'state:' + r.id) }); continue; }
      const cur = await db.prepare(`SELECT data, version, deleted_at FROM ${tname(r.coll)} WHERE id = ?`).bind(r.id).first();
      if (!cur || cur.deleted_at) changes.push({ coll: r.coll, id: r.id, op: 'del' });
      else changes.push({ coll: r.coll, id: r.id, op: 'put', version: cur.version, data: await withActuals(db, r.coll, r.id, JSON.parse(cur.data)) });
    }
    let out = changes;
    if (g.acc.viewerOnly) out = changes.filter(c => !['notifications', 'users', 'reviews', 'audit'].includes(c.coll));
    return json({ seq: await lastSeq(db), mode, changes: out });
  }
  const sh = await readShadow(db);
  const data = g.acc.viewerOnly ? forViewer(sh.state) : sh.state;
  if (!g.acc.admin) data.audit = [];   // log audit: Pentadbir sahaja
  return json({ seq: await lastSeq(db), mode, data, versions: g.acc.viewerOnly ? {} : await versionsOf(db), canWrite: g.acc.write });
}
async function withActuals(db, coll, id, rec) {
  if (coll !== 'kpis' || !rec || !rec.__hasActuals) return rec;
  const vs = (await db.prepare('SELECT ord, data FROM p_kpi_values WHERE kpi_id = ? ORDER BY ord').bind(id).all()).results || [];
  const { __hasActuals, ...rest } = rec; return { ...rest, actuals: vs.map(v => { const { __kpi, ...a } = JSON.parse(v.data); return a; }) };
}

/* ---------- skop ---------- */
// program yang dimiliki oleh rekod (untuk semakan skop Pegawai Negeri)
async function programOf(db, coll, rec) {
  if (!rec) return null;
  if (coll === 'initiatives') return String(rec.id).toUpperCase();
  if (rec.initiativeId || rec.initId) return String(rec.initiativeId || rec.initId).toUpperCase();
  if (rec.kpiId) { const k = await db.prepare('SELECT program_id FROM p_kpis WHERE id = ?').bind(rec.kpiId).first(); return k && k.program_id ? String(k.program_id).toUpperCase() : null; }
  return null;
}
async function ownSet(db, acc) {
  const r = (await db.prepare('SELECT id, data FROM p_initiatives WHERE deleted_at IS NULL').all()).results || [];
  return ownInitsOf(acc, { initiatives: r.map(x => JSON.parse(x.data)) });
}
async function allowed(db, g, ch, cur, own) {
  const { acc } = g, coll = ch.coll;
  if (!acc.write) return 'peranan baca sahaja';
  if (coll === '_meta') return acc.full || FREE.has('_meta:' + ch.id) ? null : 'tetapan sistem';
  if (coll === 'audit') return ch.op === 'put' && ch.base == null && !cur ? null : 'log audit tidak boleh diubah';   // tambah sahaja
  if (FREE.has(coll)) return null;
  if (coll === 'users') return acc.admin || ch.id === g.selfId ? null : 'rekod pengguna lain';
  if (acc.full) return null;
  if (GLOBAL.has(coll)) return 'data rujukan';
  if (coll === 'proposals') return null;   // cadangan program baharu: semua penulis
  // Pegawai Negeri / PM: rekod lama DAN baharu mesti milik program dalam skop
  for (const rec of [cur, ch.op === 'put' ? ch.data : null]) {
    if (!rec) continue;
    // rekod program: pemilikan dinilai daripada rekod itu sendiri (negeri dalam data BAHARU juga mesti dalam skop)
    if (coll === 'initiatives') { if (!ownInitsOf(acc, { initiatives: [rec] }).has(String(rec.id).toUpperCase())) return 'di luar skop (' + rec.id + ')'; continue; }
    const pid = await programOf(db, coll, rec);
    if (!pid || !own.has(pid)) return 'di luar skop' + (pid ? ' (' + pid + ')' : '');
  }
  return null;
}

/* ---------- gabung medan ---------- */
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// medan yang diubah klien = beza prev→data; konflik jika medan sama juga diubah orang lain (prev→current) ke nilai berbeza
function merge(prev, data, current) {
  const keys = new Set([...Object.keys(prev || {}), ...Object.keys(data || {})]);
  const out = { ...current }, clash = [];
  for (const k of keys) {
    if (eq((prev || {})[k], (data || {})[k])) continue;   // klien tidak ubah medan ini
    if (!eq((prev || {})[k], current[k]) && !eq(current[k], data[k])) { clash.push(k); continue; }
    if (data[k] === undefined) delete out[k]; else out[k] = data[k];
  }
  return { out, clash };
}

/* ---------- tulis ---------- */
export async function onRequestPost(context) {
  const g = await guard(context); if (g.res) return g.res;
  const db = context.env.DB;
  if (((await metaGet(db, 'info:mode')) || 'shadow') !== 'live') return json({ error: 'not_live', message: 'Pangkalan data baharu belum diaktifkan (mod bayangan).' }, 423);
  if (!g.acc.write) return json({ error: 'read_only', message: 'Peranan anda hanya boleh membaca.' }, 403);
  let body; try { body = await context.request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const changes = Array.isArray(body && body.changes) ? body.changes : null;
  if (!changes || !changes.length || changes.length > MAX_CHANGES) return json({ error: 'bad_request', message: `Antara 1 dan ${MAX_CHANGES} perubahan.` }, 400);
  for (const c of changes) if (!c || !WRITABLE.has(c.coll) || !['put', 'del'].includes(c.op) || c.id == null || String(c.id).length > 200 || (c.op === 'put' && (typeof c.data !== 'object' || !c.data)))
    return json({ error: 'bad_request', message: 'Perubahan tidak sah: ' + JSON.stringify(c).slice(0, 120) }, 400);

  const own = g.acc.full ? null : await ownSet(db, g.acc);
  const now = new Date().toISOString(), conflicts = [], denied = [], plan = [];
  for (const ch of changes) {
    const id = String(ch.id);
    if (ch.coll === '_meta') {
      const why = await allowed(db, g, ch, null, own); if (why) { denied.push({ coll: ch.coll, id, why }); continue; }
      plan.push({ ch, id, meta: true }); continue;
    }
    const row = await db.prepare(`SELECT data, version, deleted_at FROM ${tname(ch.coll)} WHERE id = ?`).bind(id).first();
    const live = row && !row.deleted_at ? row : null;
    const cur = live ? await withActuals(db, ch.coll, id, JSON.parse(live.data)) : null;
    const why = await allowed(db, g, ch, cur, own); if (why) { denied.push({ coll: ch.coll, id, why }); continue; }
    let data = ch.data, merged = false;
    if (ch.base == null) {   // rekod baharu
      if (live && !(ch.op === 'put' && eq(cur, data))) { conflicts.push({ coll: ch.coll, id, fields: ['(rekod sudah wujud)'], current: cur, version: live.version }); continue; }
    } else if (!live) {
      if (ch.op === 'put') { conflicts.push({ coll: ch.coll, id, fields: ['(rekod telah dipadam)'], current: null, version: null }); continue; }
      continue;   // padam rekod yang sudah dipadam: tiada apa-apa
    } else if (+ch.base !== live.version) {
      if (ch.op === 'del') { conflicts.push({ coll: ch.coll, id, fields: ['(rekod diubah orang lain)'], current: cur, version: live.version }); continue; }
      const m = merge(ch.prev, data, cur);
      if (m.clash.length) { conflicts.push({ coll: ch.coll, id, fields: m.clash, current: cur, version: live.version }); continue; }
      data = m.out; merged = true;
    }
    plan.push({ ch, id, live, cur, data, merged, rawVer: row ? row.version : 0 });
  }
  if (denied.length) return json({ error: 'out_of_scope', message: 'Perubahan di luar skop anda tidak dibenarkan.', denied }, 403);
  if (conflicts.length) return json({ error: 'conflict', message: 'Rekod yang sama telah diubah oleh pengguna lain.', conflicts }, 409);

  // laksana – satu transaksi. Pengawal versi dahulu: jika rekod berubah oleh permintaan lain
  // antara semakan di atas dan transaksi ini, SQLite membatalkan semuanya (ralat integer overflow sengaja).
  const st = [], results = [];
  for (const p of plan) if (!p.meta) st.push(db.prepare(`SELECT CASE WHEN coalesce((SELECT version FROM ${tname(p.ch.coll)} WHERE id = ?), 0) != ? THEN abs(-9223372036854775808) END`).bind(p.id, p.rawVer));
  const audit = (coll, id, op, before, after) => {
    const fields = [...new Set([...Object.keys(before || {}), ...Object.keys(after || {})])].filter(k => !eq((before || {})[k], (after || {})[k]));
    const diff = Object.fromEntries(fields.slice(0, 40).map(k => [k, [before ? before[k] : undefined, after ? after[k] : undefined]]));
    const rec = { ts: now, user: g.email, role: g.acc.label, action: `${op} ${coll}`, detail: id, diff, server: true };
    st.push(db.prepare(`INSERT INTO p_audit (id, ord, data, version, updated_at, updated_by, ts, actor, action) VALUES (?, (SELECT coalesce(max(ord), -1) + 1 FROM p_audit), ?, 1, ?, ?, ?, ?, ?)`)
      .bind(`a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, JSON.stringify(rec), now, g.email, now, g.email, rec.action));
  };
  for (const p of plan) {
    const { ch, id } = p;
    if (p.meta) {
      st.push(db.prepare('INSERT OR REPLACE INTO p_meta (key, value) VALUES (?, ?)').bind('state:' + id, JSON.stringify(ch.op === 'del' ? null : ch.data.value)));
      st.push(db.prepare('INSERT INTO p_changes (ts, actor, coll, id, op, version) VALUES (?, ?, ?, ?, ?, NULL)').bind(now, g.email, '_meta', id, ch.op));
      if (id !== 'lastAutomation') audit('_meta', id, ch.op, null, { value: ch.op === 'del' ? null : ch.data.value });
      results.push({ coll: '_meta', id }); continue;
    }
    const coll = ch.coll, T = tname(coll), cols = Object.keys(TABLES[coll].cols), ver = p.live ? p.live.version + 1 : 1;
    if (ch.op === 'del') {
      st.push(db.prepare(`UPDATE ${T} SET deleted_at = ?, version = ?, updated_at = ?, updated_by = ? WHERE id = ?`).bind(now, ver, now, g.email, id));
      if (coll === 'kpis') st.push(db.prepare('DELETE FROM p_kpi_values WHERE kpi_id = ?').bind(id));
    } else {
      let rec = { ...p.data };
      if (coll === 'audit') rec = { ...rec, by: g.email, server_ts: now };   // log daripada pelayar: dicop dengan identiti token
      if (coll === 'kpis' && Array.isArray(rec.actuals)) {   // nilai KPI ke jadual sendiri
        st.push(db.prepare('DELETE FROM p_kpi_values WHERE kpi_id = ?').bind(id));
        rec.actuals.forEach((a, j) => st.push(db.prepare('INSERT INTO p_kpi_values (id, ord, data, version, updated_at, updated_by, kpi_id, period) VALUES (?, ?, ?, 1, ?, ?, ?, ?)')
          .bind(`${id}#${j}`, j, JSON.stringify({ ...a, __kpi: id }), now, g.email, id, a && a.period != null ? String(a.period) : null)));
        const { actuals, ...rest } = rec; rec = { ...rest, __hasActuals: true };
      }
      const vals = cols.map(k => { const v = TABLES[coll].cols[k](rec); return v == null ? null : String(v); });
      if (p.live || (await db.prepare(`SELECT 1 FROM ${T} WHERE id = ?`).bind(id).first()))
        st.push(db.prepare(`UPDATE ${T} SET data = ?, version = ?, updated_at = ?, updated_by = ?, deleted_at = NULL${cols.map(k => `, ${k} = ?`).join('')} WHERE id = ?`).bind(JSON.stringify(rec), ver, now, g.email, ...vals, id));
      else st.push(db.prepare(`INSERT INTO ${T} (id, ord, data, version, updated_at, updated_by${cols.map(k => ', ' + k).join('')}) VALUES (?, (SELECT coalesce(max(ord), -1) + 1 FROM ${T}), ?, ?, ?, ?${cols.map(() => ', ?').join('')})`)
        .bind(id, JSON.stringify(rec), ver, now, g.email, ...vals));
    }
    st.push(db.prepare('INSERT INTO p_changes (ts, actor, coll, id, op, version) VALUES (?, ?, ?, ?, ?, ?)').bind(now, g.email, coll, id, ch.op, ver));
    if (coll !== 'notifications' && coll !== 'audit') audit(coll, id, ch.op, p.cur, ch.op === 'del' ? null : p.data);
    results.push({ coll, id, version: ver, merged: p.merged });
  }
  try { await db.batch(st); }   // semua atau tiada
  catch (e) { if (/overflow/i.test(String(e && e.message))) return json({ error: 'conflict', message: 'Rekod berubah semasa menyimpan – sila cuba lagi.', retry: true, conflicts: [] }, 409); throw e; }
  return json({ seq: await lastSeq(db), results });
}
export async function onRequest() { return json({ error: 'method_not_allowed' }, 405); }
