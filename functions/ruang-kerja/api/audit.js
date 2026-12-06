/* PRISMA · log audit pelayan untuk tindakan baca (cth. muat turun Excel)
   ---------------------------------------------------------------------
   POST /api/audit   { action: 'export', detail: '...' }  → { ok: true }
   - Token Microsoft disahkan seperti /api/state (kod dikongsi).
   - Semua peranan PRISMA boleh merekod (termasuk peranan baca sahaja),
     kerana muat turun data mesti dijejak walaupun pengguna tidak boleh menyimpan.
   - Hanya tindakan dalam senarai ALLOWED diterima; butiran dipotong 300 aksara.
   --------------------------------------------------------------------- */
import { json, verifyToken, access } from './state.js';

const ALLOWED = new Set(['export']);

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  let claims;
  try { claims = await verifyToken(request, env); } catch (e) { return json({ error: 'auth_unavailable' }, 503); }
  if (!claims) return json({ error: 'unauthorized' }, 401);
  const acc = access(claims);
  if (!acc.read) return json({ error: 'forbidden' }, 403);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const action = String(b && b.action || '');
  if (!ALLOWED.has(action)) return json({ error: 'bad_request' }, 400);
  const detail = String(b.detail || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, 300);
  const by = claims.preferred_username || claims.email || claims.oid;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS prisma_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts TEXT NOT NULL, email TEXT, roles TEXT, action TEXT NOT NULL, version INTEGER, bytes INTEGER)`).run();
  await env.DB.prepare('INSERT INTO prisma_audit (ts, email, roles, action, version, bytes) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), by, acc.label, (action + ' ' + detail).trim(), null, null).run();
  return json({ ok: true });
}

export async function onRequest() { return json({ error: 'method_not_allowed' }, 405); }
