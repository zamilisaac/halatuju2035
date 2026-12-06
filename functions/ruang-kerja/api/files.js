/* PRISMA · storan fail bukti (Cloudflare R2)
   ---------------------------------------------------------------------
   PUT /api/files?init=<ID sub-inisiatif>&name=<nama fail>   (badan = kandungan fail)
       → { key, name, size, type }
   GET /api/files?key=<key>  → muat turun fail

   - Token Microsoft disahkan seperti /api/state (kod dikongsi).
   - Pemerhati tidak boleh membaca bukti; Menteri/Pemerhati tidak boleh memuat naik.
   - Muat naik: PM/APM hanya program sendiri; Pegawai Negeri hanya program di negerinya;
     Pentadbir & Sekretariat semua. Muat turun: semua peranan kecuali Pemerhati.
   - Had 10 MB satu fail; jenis dibenarkan: PDF, Word, Excel, PowerPoint,
     CSV/teks, PNG/JPEG/WebP.
   - Binding R2 mesti bernama FILES (Pages › Settings › Bindings). Tanpa
     binding, API memulangkan 503 dan aplikasi merekod nama fail sahaja.
   --------------------------------------------------------------------- */
import { json, verifyToken, access, ownInitsOf } from './state.js';

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  csv: 'text/csv', txt: 'text/plain'
};
const INIT_RE = /^[A-Z0-9][A-Z0-9-]{1,29}$/i;
const safeName = n => String(n || 'fail').normalize('NFKD').replace(/[^\w.\- ]+/g, '').replace(/\s+/g, '_').slice(-120) || 'fail';

async function guard({ request, env }, write) {
  if (!env.FILES) return { res: json({ error: 'not_configured', message: 'Storan fail (R2) belum disambung.' }, 503) };
  let claims;
  try { claims = await verifyToken(request, env); } catch (e) { return { res: json({ error: 'auth_unavailable' }, 503) }; }
  if (!claims) return { res: json({ error: 'unauthorized' }, 401) };
  const acc = access(claims);
  if (!acc.read || acc.viewerOnly) return { res: json({ error: 'forbidden', message: 'Peranan anda tidak boleh melihat bukti.' }, 403) };
  if (write && !acc.write) return { res: json({ error: 'read_only', message: 'Peranan anda hanya boleh membaca.' }, 403) };
  return { claims, acc };
}

// adakah program ini dalam skop TULIS pengguna? (membaca bukti: semua peranan kecuali Pemerhati)
async function inScope(env, acc, initId) {
  if (!acc.scoped) return true;
  const id = String(initId).toUpperCase();
  if (acc.inits.includes(id)) return true;
  if (!acc.states.length || !env.DB) return false;
  const row = await env.DB.prepare('SELECT data FROM prisma_state WHERE id = 1').first();
  return !!row && ownInitsOf(acc, JSON.parse(row.data)).has(id);
}

export async function onRequestPut(context) {
  const g = await guard(context, true); if (g.res) return g.res;
  const { request, env } = context, url = new URL(request.url);
  const init = url.searchParams.get('init') || '', name = safeName(url.searchParams.get('name'));
  if (!INIT_RE.test(init)) return json({ error: 'bad_request', message: 'ID sub-inisiatif tidak sah.' }, 400);
  const ext = (name.split('.').pop() || '').toLowerCase(), type = TYPES[ext];
  if (!type) return json({ error: 'bad_type', message: 'Jenis fail tidak dibenarkan. Gunakan PDF, Word, Excel, PowerPoint, CSV atau gambar.' }, 415);
  if (!(await inScope(env, g.acc, init))) return json({ error: 'out_of_scope', message: 'Sub-inisiatif ini di luar skop anda.' }, 403);
  const len = +request.headers.get('Content-Length') || 0;
  if (len > MAX_BYTES) return json({ error: 'too_large', message: 'Fail melebihi 10 MB.' }, 413);
  const body = await request.arrayBuffer();
  if (!body.byteLength) return json({ error: 'empty', message: 'Fail kosong.' }, 400);
  if (body.byteLength > MAX_BYTES) return json({ error: 'too_large', message: 'Fail melebihi 10 MB.' }, 413);
  const key = `bukti/${init.toUpperCase()}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${name}`;
  const by = g.claims.preferred_username || g.claims.email || g.claims.oid;
  await env.FILES.put(key, body, { httpMetadata: { contentType: type }, customMetadata: { by, init: init.toUpperCase(), name } });
  if (env.DB) await env.DB.prepare('INSERT INTO prisma_audit (ts, email, roles, action, version, bytes) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), by, g.acc.label, 'upload ' + key, null, body.byteLength).run().catch(() => {});
  return json({ key, name, size: body.byteLength, type });
}

export async function onRequestGet(context) {
  const g = await guard(context, false); if (g.res) return g.res;
  const { request, env } = context, key = new URL(request.url).searchParams.get('key') || '';
  const m = /^bukti\/([A-Z0-9-]{2,30})\/[\w.\- ]+$/i.exec(key);
  if (!m) return json({ error: 'bad_request' }, 400);
  // membaca bukti: semua peranan PRISMA kecuali Pemerhati (model 3 Dis 2026 – semua melihat semua)
  const obj = await env.FILES.get(key);
  if (!obj) return json({ error: 'not_found', message: 'Fail tidak dijumpai.' }, 404);
  const name = (obj.customMetadata && obj.customMetadata.name) || key.split('/').pop();
  return new Response(obj.body, { headers: {
    'Content-Type': (obj.httpMetadata && obj.httpMetadata.contentType) || 'application/octet-stream',
    'Content-Disposition': `attachment; filename="${safeName(name)}"`,
    'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'
  } });
}

export async function onRequest() {
  return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, PUT' });
}
