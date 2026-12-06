/* Ruang kerja (salinan PRISMA) · pengawal
   1. Sambungkan pangkalan data halatuju sebagai env.DB untuk API PRISMA.
   2. Fail aplikasi hanya dihantar kepada pengguna yang sudah log masuk;
      yang lain dihala ke /log-masuk. */
import { db, penggunaSesi, ikatan } from '../api/_lib.js';
export async function onRequest(ctx) {
  const { request, env, next } = ctx;
  const B = ikatan(env); if (B && !env.DB) env.DB = B;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/ruang-kerja/api/')) return next();   // API mengesahkan sendiri
  const D = await db(env);
  const p = D && await penggunaSesi(D, request);
  if (!p) return Response.redirect(url.origin + '/log-masuk', 302);
  const res = await next();
  const r = new Response(res.body, res); r.headers.set('Cache-Control', 'no-store'); return r;
}
