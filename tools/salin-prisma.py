#!/usr/bin/env python3
"""Salin aplikasi PRISMA ke /ruang-kerja/ dan sesuaikan untuk halatuju.
Guna: python3 tools/salin-prisma.py ../SPPE-PRISMA
1. Salin index.html, css, js, img, data dan functions/api PRISMA
2. Ganti log masuk Microsoft dengan sesi halatuju (tools/tampalan/auth-sesi.js)
3. API menerima sesi halatuju (verifyToken)
4. Buang halaman awam lama PRISMA (landing.js)
5. Jenama: tiada perkataan PRISMA pada skrin; menu memaparkan HALATUJU 2035
Repo PRISMA tidak diubah."""
import os, re, shutil, subprocess, sys
P = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '../SPPE-PRISMA')
H = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
RK, FN = os.path.join(H, 'ruang-kerja'), os.path.join(H, 'functions', 'ruang-kerja', 'api')
shutil.rmtree(RK, ignore_errors=True); shutil.rmtree(FN, ignore_errors=True)
os.makedirs(RK); os.makedirs(FN)
shutil.copy(os.path.join(P, 'index.html'), RK)
for d in ('css', 'js', 'img', 'data'): shutil.copytree(os.path.join(P, d), os.path.join(RK, d))
for f in os.listdir(os.path.join(P, 'functions', 'api')):
    if f.endswith('.js'): shutil.copy(os.path.join(P, 'functions', 'api', f), FN)
# 2. log masuk
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'auth-sesi.js'), os.path.join(RK, 'js', 'auth.js'))
# 2b. penanda peranan dan Utama ikut peranan
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'peranan.js'), os.path.join(RK, 'js', 'peranan.js'))
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'peranan.css'), os.path.join(RK, 'css', 'peranan.css'))
ix0 = os.path.join(RK, 'index.html'); s0 = open(ix0).read()
s0 = re.sub(r'(<link rel="stylesheet" href="css/premium\.css[^"]*">)', r'\1\n  <link rel="stylesheet" href="css/peranan.css">', s0, count=1)
s0 = s0.replace('</body>', '  <script defer src="js/peranan.js"></script>\n</body>', 1)
open(ix0, 'w').write(s0)
# 2c. token reka bentuk bersama, penyelarasan fon dan skrin memuat (A, B)
shutil.copy(os.path.join(H, 'css', 'token.css'), os.path.join(RK, 'css', 'token.css'))
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'selaras.css'), os.path.join(RK, 'css', 'selaras.css'))
s0 = open(ix0).read()
s0 = re.sub(r'https://fonts\.googleapis\.com/css2\?family=Barlow\+Condensed[^"]*', 'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap', s0)
s0 = s0.replace('<link rel="stylesheet" href="css/peranan.css">', '<link rel="stylesheet" href="css/token.css">\n  <link rel="stylesheet" href="css/peranan.css">\n  <link rel="stylesheet" href="css/selaras.css">', 1)
s0 = re.sub(r'(<body[^>]*>)', r'\1\n  <div id="hlt-muat" role="status" aria-live="polite"><div class="b"><img src="/assets/img/mpc-logo.png" alt="Perbadanan Produktiviti Malaysia" width="1342" height="558"><div class="bar"><i></i></div><p>Menyediakan ruang kerja anda…</p></div></div>', s0, count=1)
open(ix0, 'w').write(s0)
# 2d. kemasan D dan E
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'kemas.js'), os.path.join(RK, 'js', 'kemas.js'))
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'kemas.css'), os.path.join(RK, 'css', 'kemas.css'))
s0 = open(ix0).read()
s0 = s0.replace('<link rel="stylesheet" href="css/selaras.css">', '<link rel="stylesheet" href="css/selaras.css">\n  <link rel="stylesheet" href="css/kemas.css">', 1)
s0 = s0.replace('<script defer src="js/peranan.js"></script>', '<script defer src="js/peranan.js"></script>\n  <script defer src="js/kemas.js"></script>', 1)
open(ix0, 'w').write(s0)
# 2e. data pejabat wilayah (sistem NRO dan lain-lain) dalam Struktur › Negeri
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'wilayah.js'), os.path.join(RK, 'js', 'wilayah.js'))
shutil.copy(os.path.join(H, 'tools', 'tampalan', 'wilayah.css'), os.path.join(RK, 'css', 'wilayah.css'))
s0 = open(ix0).read()
s0 = s0.replace('<link rel="stylesheet" href="css/kemas.css">', '<link rel="stylesheet" href="css/kemas.css">\n  <link rel="stylesheet" href="css/wilayah.css">', 1)
s0 = s0.replace('<script defer src="js/kemas.js"></script>', '<script defer src="js/kemas.js"></script>\n  <script defer src="js/wilayah.js"></script>', 1)
open(ix0, 'w').write(s0)
# 3. pelayan
st = os.path.join(FN, 'state.js'); s = open(st).read()
a = "export async function verifyToken(request, env) {\n"
assert a in s, 'verifyToken tidak dijumpai dalam state.js PRISMA'
s = s.replace(a, """import { db as dbHalatuju, penggunaSesi } from '../../api/_lib.js';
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
""", 1)
open(st, 'w').write(s)
# 4. halaman awam lama
os.remove(os.path.join(RK, 'js', 'landing.js'))
ix = os.path.join(RK, 'index.html'); s = open(ix).read()
s = re.sub(r'\s*<script defer src="js/landing\.js[^"]*"></script>', '', s); open(ix, 'w').write(s)
# 5. jenama
GANTI = [
    (r'<b>PRISMA</b>', '<b>HALATUJU</b>'),
    (r'<h2>PRISMA</h2>', '<h2>Halatuju 2035</h2>'),
    (r'PRISMA_', 'HALATUJU2035_'),
    (r'\[PRISMA\]', '[Halatuju 2035]'),
    (r"appName: 'PRISMA'", "appName: 'Halatuju 2035'"),
    (r'PRISMA(?!\.[A-Z])(?!\\\.)(?![\w])', 'Halatuju 2035'),   # bukan App role (PRISMA.Admin) atau regex /^PRISMA\./
]
n = 0
for root, _, files in os.walk(RK):
    for f in files:
        if not f.endswith(('.js', '.html', '.css')) or f.endswith('.min.js'): continue
        p = os.path.join(root, f); s = open(p, encoding='utf-8').read(); o = s
        for a, b in GANTI: s = re.sub(a, b, s)
        s = s.replace('Halatuju 2035 2035', 'Halatuju 2035')
        if s != o: open(p, 'w', encoding='utf-8').write(s); n += 1
# tagline footer asal membentuk akronim nama sumber: gantikan dengan tagline Halatuju
mj = os.path.join(RK, 'js', 'main.js'); s = open(mj, encoding='utf-8').read()
s = re.sub(r'<p class="small"><b>P</b>emantauan, <b>R</b>isiko, <b>I</b>mpak, <b>S</b>asaran, <b>M</b>etrik, <b>A</b>nalitik\.<br>[^<]*<br>[^<]*<br>\$\{C\.org\}</p>',
           '<p class="small">Ruang kerja pemantauan Pelan Hala Tuju Produktiviti Negara 2035.<br>Perbadanan Produktiviti Malaysia</p>', s)
open(mj, 'w', encoding='utf-8').write(s)
ver = subprocess.run(['git', '-C', P, 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True).stdout.strip()
open(os.path.join(RK, 'VERSI-SUMBER.txt'), 'w').write(ver + '\n')
print('Siap: ruang-kerja dikemas kini daripada sumber', ver, '·', n, 'fail dijenamakan semula')
