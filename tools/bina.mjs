// Jana semua halaman HTML daripada data/kerangka.json dan data/laporan.json
// Guna: node tools/bina.mjs   (tiada pakej luar; hasil ialah fail .html statik di akar repo)
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const rd = f => fs.readFileSync(new URL(f, root), 'utf8');
const d = JSON.parse(rd('data/kerangka.json'));
const L = JSON.parse(rd('data/laporan.json'));
const K = JSON.parse(rd('data/kemajuan.json'));   // nilai terkini KPI (kosong sehingga data Kad Skor disahkan)
const V = '20261206i';   // versi cache CSS/JS
const LP2025 = 104556, SASARAN = d.trajektori.target.at(-1);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rm = n => 'RM' + Math.round(n).toLocaleString('en-US');
const num = n => Number(n).toLocaleString('en-US');
const IMG = { buah: 'peniaga-buah.webp', pasar: 'pasar-pemotong-daging.webp', warisan: 'jalan-warisan-pulau-pinang.webp', rakyat: 'orang-ramai-kl.webp', petaling: 'jalan-petaling.webp', pekerja: 'pekerja-tapak.webp', pasarT1: 'peniaga-pasar.webp', port: 'teal-striped-container-cranes-at-tanjung-pelepas.webp', kilang: 'sandakan-sabah-plywood-factory-20a.webp', kl: 'kuala-lumpur-skyline-at-night.webp', psdc: 'penang-skills-development-centre-office.webp', fiz: 'bayan-lepas-free-industrial-zone-2023.webp' };
const TERAS = {
  T1: { n: 1, pendek: 'Keupayaan produktif firma dan tenaga kerja', img: IMG.pasarT1, alt: 'Peniaga ubi dan buah di gerai pasar', pos: '30% 45%', ringkas: 'Firma lebih cekap, pekerja lebih mahir, upah lebih tinggi.',
    untuk: [['Untuk firma', 'Kos operasi lebih rendah, kualiti lebih tinggi dan daya saing eksport.'], ['Untuk pekerja', 'Kemahiran digital dan AI, laluan ke kerja bernilai tinggi.'], ['Untuk negara', 'Sumbangan terus kepada sasaran 3.6% setahun.']] },
  T2: { n: 2, pendek: 'Peluang pasaran dan pengembangan firma', img: IMG.port, alt: 'Pelabuhan Tanjung Pelepas', ringkas: 'Firma produktif berkembang, menembusi pasaran baharu dan membawa pembekal tempatan bersama.',
    untuk: [['Untuk firma', 'Akses pasaran lebih luas dan peluang menjadi pembekal rantaian nilai.'], ['Untuk PMKS', 'Teknologi dan amalan produktif daripada firma peneraju.'], ['Untuk negara', 'Lebih banyak nilai dikekalkan dalam negara.']] },
  T3: { n: 3, pendek: 'Persaingan sihat dan institusi berkesan', img: IMG.petaling, alt: 'Gerai peniaga kecil di Jalan Petaling, Kuala Lumpur', pos: '62% 55%', ringkas: 'Peraturan yang jelas, persaingan yang sihat dan perkhidmatan awam yang pantas untuk semua firma.',
    untuk: [['Untuk firma', 'Kos pematuhan lebih rendah dan pembiayaan lebih mudah.'], ['Untuk pelabur', 'Dasar yang telus dan boleh diramal.'], ['Untuk rakyat', 'Perkhidmatan kerajaan digital yang lebih pantas.']] }
};

/* ---------------- susun atur kongsi ---------------- */
const MENU = [['./', 'Utama', 'utama'], ['hala-tuju', 'Hala tuju', 'hala-tuju'], ['teras', 'Teras', 'teras'], ['negeri', 'Negeri', 'negeri'], ['laporan', 'Laporan', 'laporan'], ['media', 'Pusat media', 'media']];
const brand = `<a class="mark brand" href="./" aria-label="Hala Tuju 2035, laman utama"><img src="assets/img/mpc-logo-putih.png" width="1342" height="558" alt="Perbadanan Produktiviti Malaysia"><span class="bt"><b>Hala Tuju 2035</b><span>Pelan Hala Tuju Produktiviti Negara</span></span></a>`;
const header = (aktif, atas) => `<a class="skip" href="#isi">Langkau ke kandungan</a>
<header class="nav${atas ? '' : ' solid'}"><div class="in">
  ${brand}
  <nav aria-label="Utama"><ul id="menu">
${MENU.map(([h, t, k]) => `    <li><a href="${h}"${k === aktif ? ' aria-current="page"' : ''}>${t}</a></li>`).join('\n')}
    <li class="sep"><a class="plain" href="#" lang="en" title="Versi bahasa Inggeris akan datang">EN</a></li>
    <li><a class="login" href="log-masuk" data-akses-pautan${aktif === 'log-masuk' ? ' aria-current="page"' : ''}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg><span>Log masuk</span></a></li>
  </ul></nav>
  <button class="menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</div></header>`;
const footer = `<footer class="foot"><div class="in">
  <div>
    ${brand}
    <div class="soc" aria-label="Media sosial">
      <a href="#" aria-label="Facebook"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z"/></svg></a>
      <a href="#" aria-label="LinkedIn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="9" width="4" height="12"/><circle cx="5" cy="4" r="2"/><path d="M11 21V9h4v2a4 4 0 0 1 7 3v7h-4v-6a2 2 0 0 0-4 0v6z"/></svg></a>
      <a href="#" aria-label="YouTube"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/></svg></a>
    </div>
  </div>
  <ul><li><a href="hala-tuju">Gambaran keseluruhan</a></li><li><a href="hala-tuju#sasaran">Sasaran strategik</a></li><li><a href="pelaksanaan">Pelan pelaksanaan</a></li><li><a href="pelaksanaan#tadbir-urus">Tadbir urus</a></li></ul>
  <ul><li><a href="teras-1">Teras 1</a></li><li><a href="teras-2">Teras 2</a></li><li><a href="teras-3">Teras 3</a></li><li><a href="negeri">Negeri</a></li></ul>
  <ul><li><a href="media">Berita dan artikel</a></li><li><a href="laporan">Laporan dan penerbitan</a></li><li><a href="hubungi">Hubungi kami</a></li><li><a href="privasi">Dasar privasi</a></li><li><a href="log-masuk">Ruang kerja pegawai</a></li></ul>
  <p class="legal">Sumber data: DOSM; Laporan Interim JK Pemandu, 16 Okt 2026; pangkalan data pemantauan. Gambar pasar, Jalan Petaling, orang ramai dan George Town dibekalkan oleh pemilik laman. Gambar lain (Wikimedia Commons): <a href="https://commons.wikimedia.org/w/index.php?curid=202179810">Chareinity</a> CC BY-SA 4.0; <a href="https://commons.wikimedia.org/w/index.php?curid=82713328">Lah sadzik</a> CC BY-SA 4.0; <a href="https://commons.wikimedia.org/w/index.php?curid=139434617">HundenvonPenang</a> CC BY-SA 4.0. © 2026 Perbadanan Produktiviti Malaysia.</p>
</div></footer>`;
const GSAP_LAMA = `<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>`;
// gambar responsif: tambah srcset jika versi -1000 wujud (telefon memuat gambar lebih kecil)
// gambar pertama dimuat segera (fetchpriority=high); gambar lain hanya bila hampir kelihatan
const malas = html => { let n = 0; return html.replace(/<img (?![^>]*loading=)/g, () => n++ === 0 ? '<img fetchpriority="high" ' : '<img loading="lazy" decoding="async" '); };
const responsif = html => html.replace(/<img src="assets\/img\/([\w-]+)\.webp"([^>]*)>/g, (m, n, rest) => {
  if (!fs.existsSync(new URL(`assets/img/${n}-1000.webp`, root))) return m;
  return `<img src="assets/img/${n}.webp" srcset="assets/img/${n}-1000.webp 1000w, assets/img/${n}.webp 2000w"${/sizes=/.test(rest) ? '' : ' sizes="100vw"'}${rest}>`;
});
const page = ({ fail, tajuk, desc, aktif, isi, js = [], gsap = true, atas = false, kelas = '', tanpaKaki = false }) => fs.writeFileSync(new URL(fail, root), `<!doctype html>
<html lang="ms">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(tajuk)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="assets/img/ikon.svg" type="image/svg+xml">
<link rel="icon" href="assets/img/ikon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/ikon-180.png">
<meta name="theme-color" content="#22252b">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
${atas ? '<link rel="preload" as="image" href="assets/img/teal-striped-container-cranes-at-tanjung-pelepas.webp" imagesrcset="assets/img/teal-striped-container-cranes-at-tanjung-pelepas-1000.webp 1000w, assets/img/teal-striped-container-cranes-at-tanjung-pelepas.webp 2000w" imagesizes="100vw" fetchpriority="high">\n' : ''}<link rel="stylesheet" href="css/token.css?v=${V}">
<link rel="stylesheet" href="css/site.css?v=${V}">${kelas === 'gate' ? '\n<style>@view-transition { navigation: none; }</style>' : ''}
</head>
<body${kelas ? ` class="${kelas}"` : ''}${gsap ? ' data-gerak' : ''}>
${header(aktif, atas)}
<main id="isi" tabindex="-1">
${malas(responsif(isi.trim()))}
</main>
${tanpaKaki ? '' : footer}
<script src="js/akses.js?v=${V}" defer></script>
<script src="js/site.js?v=${V}" defer></script>
${js.map(f => `<script src="js/${f}.js?v=${V}" defer></script>`).join('\n')}
</body>
</html>
`);
const banner = ({ img, pos, alt = '', crumbs, tajuk, lead, tabs }) => `<section class="banner${img ? '' : ' plain'}">${img ? `<img src="assets/img/${img}" alt="${esc(alt)}"${pos ? ` style="object-position:${pos}"` : ''}>` : ''}
  <div class="in">
    <p class="crumbs"><a href="./">Utama</a>${crumbs.map(([h, t]) => h ? `<span aria-hidden="true">/</span><a href="${h}">${t}</a>` : `<span aria-hidden="true">/</span><span aria-current="page">${t}</span>`).join('')}</p>
    <h1>${tajuk}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${tabs || ''}
  </div>
</section>`;
const sec = (id, tajuk, isi, { alt = false, sp = '' } = {}) => `<section class="sec${alt ? ' alt' : ''}"${id ? ` id="${id}"` : ''}><div class="in">
  ${tajuk ? `<h2 class="sh">${tajuk}</h2>` : ''}${sp ? `\n  <p class="sp">${sp}</p>` : ''}
  ${isi}
</div></section>`;

/* ---------------- kad KPI bercincin (A6) ---------------- */
const kad = (k, v) => {
  const ada = v && v.terkini != null, pct = ada ? Math.min(100, v.terkini / k.sasaran * 100) : 0, C = 2 * Math.PI * 26;
  const siri = ada && v.siri && v.siri.length > 1 ? (() => { const mx = Math.max(...v.siri, 1); return `<svg class="spark" viewBox="0 0 100 28" aria-hidden="true"><polyline points="${v.siri.map((x, i) => `${(i / (v.siri.length - 1) * 100).toFixed(1)},${(26 - x / mx * 24).toFixed(1)}`).join(' ')}"/></svg>`; })() : '';
  return `<div class="kpc${ada ? '' : ' nil'}"><svg class="ring" viewBox="0 0 64 64" role="img" aria-label="${ada ? `${Math.round(pct)}% daripada sasaran` : 'Belum dilapor'}"><circle class="tr" cx="32" cy="32" r="26"/><circle class="fg" cx="32" cy="32" r="26" style="stroke-dasharray:${C.toFixed(1)};--off:${(C * (1 - pct / 100)).toFixed(1)}"/><text x="32" y="37" text-anchor="middle">${ada ? Math.round(pct) + '%' : '–'}</text></svg>
    <div><p class="kt">${esc(k.kpi)}</p><p class="kv"><b>${ada ? num(v.terkini) : 'Belum dilapor'}</b> <span>/ sasaran ${num(k.sasaran)} ${esc(k.unit)}</span></p>${siri}</div></div>`;
};

/* ---------------- carta trajektori ---------------- */
function carta({ penuh = false } = {}) {
  const T = d.trajektori, X = y => 60 + (y - 2016) / 19 * 1100, lo = 60000, hi = 160000, Y = v => 380 - (v - lo) / (hi - lo) * 360;
  const pts = arr => T.years.map((y, i) => arr[i] == null ? null : `${X(y).toFixed(0)},${Y(arr[i] === 104600 ? LP2025 : arr[i]).toFixed(0)}`).filter(Boolean).join(' ');
  const garis = [100000, 140000].map(v => `<line x1="60" x2="1160" y1="${Y(v).toFixed(0)}" y2="${Y(v).toFixed(0)}"/>`).join('');
  const lbl = [100000, 140000].map(v => `<text class="ax" x="54" y="${(Y(v) + 5).toFixed(0)}" text-anchor="end">${v / 1000}k</text>`).join('');
  return `<svg class="chart" viewBox="0 0 1200 430" role="img" aria-label="Produktiviti buruh: ${T.years.map((y, i) => T.actual[i] ? `${y} ${num(T.actual[i] === 104600 ? LP2025 : T.actual[i])}` : '').filter(Boolean).join(', ')}; sasaran ${num(T.target[3])} pada 2030 dan ${num(SASARAN)} pada 2035; jika tiada perubahan ${num(T.bau.at(-1))} pada 2035${penuh ? `; senario tekanan ${num(T.stress.at(-1))}` : ''}.">
    <g class="grid">${garis}<line x1="60" x2="1160" y1="380" y2="380"/></g>${penuh ? lbl : ''}
    ${T.years.map(y => `<text class="ax" x="${X(y).toFixed(0)}" y="414" text-anchor="${y === 2016 ? 'start' : y === 2035 ? 'end' : 'middle'}">${y}</text>`).join('')}
    ${penuh ? `<polyline class="stress" points="${pts(T.stress)}"/>` : ''}
    <polyline class="bau" points="${pts(T.bau)}"/>
    <polyline class="target" points="${pts(T.target)}"/>
    <polyline class="actual" points="${pts(T.actual)}"/>
    <g class="gap"><line x1="1172" x2="1172" y1="${Y(SASARAN).toFixed(0)}" y2="${Y(T.bau.at(-1)).toFixed(0)}"/><line x1="1164" x2="1180" y1="${Y(SASARAN).toFixed(0)}" y2="${Y(SASARAN).toFixed(0)}"/><line x1="1164" x2="1180" y1="${Y(T.bau.at(-1)).toFixed(0)}" y2="${Y(T.bau.at(-1)).toFixed(0)}"/><text class="lbl-g" x="1150" y="${((Y(SASARAN) + Y(T.bau.at(-1))) / 2 + 30).toFixed(0)}" text-anchor="end">jurang ${rm(SASARAN - T.bau.at(-1))}</text></g>
    <circle class="dot" cx="${X(2025).toFixed(0)}" cy="${Y(LP2025).toFixed(0)}" r="9"/><circle class="dot dot-t" cx="1160" cy="${Y(SASARAN).toFixed(0)}" r="9"/>
    <text class="lbl" x="${X(2025).toFixed(0)}" y="${(Y(LP2025) - 33).toFixed(0)}" text-anchor="middle">${rm(LP2025)}</text><text class="lbl-s" x="${(X(2025) + 19).toFixed(0)}" y="${(Y(LP2025) + 37).toFixed(0)}">kini, 2025</text>
    <text class="lbl-s t-sas" x="1130" y="${(Y(SASARAN) - 36).toFixed(0)}" text-anchor="end">sasaran 2035</text><text class="lbl t-sas" x="1130" y="${(Y(SASARAN) - 12).toFixed(0)}" text-anchor="end">${rm(SASARAN)}</text>
  </svg>
  <ul class="legend"><li><i class="k-actual"></i>Sebenar</li><li><i class="k-target"></i>Sasaran</li><li><i class="k-bau"></i>Jika tiada perubahan (${rm(d.trajektori.bau.at(-1))})</li>${penuh ? `<li><i class="k-stress"></i>Senario tekanan (${rm(d.trajektori.stress.at(-1))})</li>` : ''}</ul>`;
}

/* ---------------- C5: garis masa 2026-2035 boleh diseret ---------------- */
function garisMasa() {
  const T = d.trajektori, pt = [[2025, LP2025], [2030, T.target[3]], [2035, SASARAN]];
  const sasaran = y => { const k = y <= 2030 ? 0 : 1, [y0, v0] = pt[k], [y1, v1] = pt[k + 1]; return v0 + (v1 - v0) * (y - y0) / (y1 - y0); };
  const fasa = y => y <= 2027 ? 0 : y <= 2030 ? 1 : 2;
  const NOTA = { 2026: 'Pelan hala tuju, garis dasar dan KPI; agensi peneraju dilantik', 2027: 'Inisiatif berimpak segera; rintis sektor dan negeri', 2028: 'Peluasan ke semua negeri', 2029: 'Pengukuhan rantaian nilai', 2030: 'Penilaian impak; tamat RMK13', 2031: 'Institusionalisasi bermula', 2032: 'Pengukuhan institusi', 2033: 'Pembiayaan berterusan', 2034: 'Persediaan penilaian akhir', 2035: 'Penilaian akhir; sasaran setanding negara maju' };
  const PENTING = { 2030: 'Pencapaian utama', 2035: 'Sasaran akhir' };
  const tahun = Array.from({ length: 10 }, (_, k) => 2026 + k), max = SASARAN, min = LP2025 * 0.9;
  return `<div class="gm" data-gm>
    <div class="gm-ctl"><div class="gm-fasa">${d.fasa.map((f, k) => `<button type="button" data-ke="${[2026, 2028, 2031][k]}"><i class="gf${k}"></i>${esc(f.nama)}<small>${esc(f.tempoh.replace('–', ' hingga '))}</small></button>`).join('')}</div>
      <div class="gm-btn"><button type="button" data-arah="-1" aria-label="Tahun sebelum">&#8249;</button><button type="button" data-arah="1" aria-label="Tahun seterusnya">&#8250;</button></div></div>
    <div class="gm-trek" tabindex="0" role="region" aria-label="Garis masa 2026 hingga 2035. Seret, leret atau guna kekunci anak panah.">
      <ol>${tahun.map(y => { const f = fasa(y), v = sasaran(y); return `<li class="gm-y gf${f}${y === 2026 ? ' kini' : ''}${PENTING[y] ? ' penting' : ''}" data-y="${y}">
        <div class="gm-h"><b>${y}</b>${y === 2026 ? '<em>Kini</em>' : PENTING[y] ? `<em class="p">${PENTING[y]}</em>` : ''}</div>
        <p class="gm-f">${esc(d.fasa[f].nama)}</p>
        <p class="gm-n">${esc(NOTA[y])}</p>
        <div class="gm-s"><span>Sasaran produktiviti</span><b>${y === 2030 || y === 2035 ? rm(v) : '≈ ' + rm(Math.round(v / 100) * 100)}</b><i style="--p:${((v - min) / (max - min) * 100).toFixed(1)}%"></i></div>
        <p class="gm-g">Pertumbuhan diperlukan <b>${y <= 2030 ? '3.6%' : '4.0%'}</b> setahun</p>
      </li>`; }).join('')}</ol>
    </div>
    <div class="gm-bar" aria-hidden="true"><i></i></div>
    <p class="note">Sasaran tahunan dianggarkan secara linear antara titik sasaran 2030 (${rm(T.target[3])}) dan 2035 (${rm(SASARAN)}). Sumber: Laporan Interim JK Pemandu, 16 Okt 2026.</p>
  </div>`;
}

/* ---------------- 1. Utama ---------------- */
const utama = rd('src/utama.html').replace('{{CARTA}}', carta()).replace('{{GARISMASA}}', garisMasa()).replace('{{BAWAH}}', String(d.negeri.filter(n => n.lp < d.purataNasional).length));
page({ fail: 'index.html', tajuk: 'Hala Tuju Produktiviti Negara 2035 | Hala Tuju 2035', desc: 'Portal awam Pelan Hala Tuju Produktiviti Negara 2035: sasaran, teras, kemajuan negeri dan garis masa pelaksanaan.', aktif: 'utama', atas: true, isi: utama, js: ['peta', 'utama'] });

/* ---------------- 2. Hala tuju ---------------- */
const nAgenda = d.teras.reduce((a, t) => a + t.agenda.length, 0);
page({ fail: 'hala-tuju.html', tajuk: 'Hala tuju 2035 | Hala Tuju 2035', desc: 'Aspirasi, matlamat, sasaran dan kerangka Pelan Hala Tuju Produktiviti Negara 2035.', aktif: 'hala-tuju', isi: `
${banner({ img: IMG.kl, alt: 'Kuala Lumpur pada waktu malam', crumbs: [[null, 'Hala tuju']], tajuk: 'Hala tuju 2035', lead: 'Satu aspirasi, dua matlamat dan tiga teras untuk membawa produktiviti Malaysia setanding negara maju.' })}
<section class="sec"><div class="in aspir">
  <p class="eyebrow">Aspirasi</p>
  <p class="statement">${esc(d.aspirasi)}.</p>
  <div class="two">${d.matlamat.map((m, i) => `<div class="mat"><span>Matlamat ${i + 1}</span><p>${esc(m)}.</p></div>`).join('')}</div>
</div></section>
${sec('sasaran', 'Sasaran strategik', `<div class="goals">
    <ul class="glist">
      <li><b>${rm(SASARAN)}</b><span>Produktiviti buruh setiap pekerja pada 2035</span></li>
      <li><b>${esc(d.kpiImpak.target.split('·')[0].trim().split(' (')[0])}</b><span>Pertumbuhan diperlukan dalam RMK13 (2026 hingga 2030), dan 4.0% bagi 2031 hingga 2035</span></li>
      <li><b>${d.pertumbuhan.actual}% setahun</b><span>Pertumbuhan sebenar ${esc(d.pertumbuhan.period.replace('–', ' hingga '))}; garis dasar jangka panjang ${esc(d.kpiImpak.baseline.replace('–', ' hingga '))}</span></li>
    </ul>
    <div class="chartbox"><p>Produktiviti buruh, RM setiap pekerja</p>${carta({ penuh: true })}</div>
  </div>
  <p class="note">Sumber: ${esc(d.pertumbuhan.src)}. Asas: ${esc(d.pertumbuhan.basis)}.</p>`, { alt: true, sp: `Pada 2025, produktiviti buruh ialah ${rm(LP2025)} setiap pekerja, iaitu ${Math.round(LP2025 / SASARAN * 100)}% daripada sasaran 2035.` })}
${sec('kerangka', 'Kerangka hala tuju', `<div class="tree" id="pokok">
    <div class="t-asp"><small>1 aspirasi</small>${esc(d.aspirasi)}</div>
    <span class="ln ln1" aria-hidden="true"></span>
    <div class="t-mat">${d.matlamat.map((m, i) => `<div><small>Matlamat ${i + 1}</small>${esc(m)}</div>`).join('')}</div>
    <span class="ln ln2" aria-hidden="true"><i></i><i></i><i></i></span>
    <div class="t-ter">${d.teras.map(t => `<a class="tilt" href="teras-${TERAS[t.id].n}"><small>Teras ${TERAS[t.id].n} · ${t.agenda.length} agenda</small><b>${esc(TERAS[t.id].pendek)}</b><ol>${t.agenda.map(a => `<li><span>${a.kod}</span>${esc(a.nama)}</li>`).join('')}</ol></a>`).join('')}</div>
  </div>`, { sp: `${d.teras.length} teras dan ${nAgenda} agenda strategik. Klik teras untuk melihat agenda dan KPI.` })}
${sec('kaedah', 'Lima langkah pelaksanaan negeri', `<ol class="steps">${d.langkah.map((l, i) => `<li><span class="no">${i + 1}</span><h3>${esc(l.tajuk)}</h3><p class="q">${esc(l.soalan)}</p><p>${esc(l.hasil)}</p></li>`).join('')}</ol>`, { alt: true, sp: 'Setiap negeri melalui lima langkah yang sama, daripada kedudukan ekonomi hingga pemantauan hasil.' })}
${sec('penanda-aras', 'Pengajaran antarabangsa', `<div class="ctl" role="group" aria-label="Tapis keutamaan"><button type="button" aria-pressed="true" data-p="">Semua</button><button type="button" aria-pressed="false" data-p="Tinggi">Keutamaan tinggi</button><button type="button" aria-pressed="false" data-p="Quick win">Hasil segera</button></div>
  <div class="bm" id="bm">${[...new Set(d.penandaAras.map(b => b.negara))].map(n => { const L2 = d.penandaAras.filter(b => b.negara === n); return `<div class="bm-c"><div class="bm-h"><b>${esc(n)}</b><span class="bm-n">${L2.length}</span></div><ul>${L2.map(b => `<li data-p="${esc(b.keutamaan)}"><span class="no">${b.no}</span>${esc(b.amalan)}<em class="${b.keutamaan === 'Quick win' ? 'qw' : ''}">${b.keutamaan === 'Quick win' ? 'Hasil segera' : 'Keutamaan tinggi'}</em></li>`).join('')}</ul></div>`; }).join('')}</div>`, { sp: 'Lapan amalan daripada empat negara, dipadankan dengan konteks Malaysia. Tapis mengikut keutamaan.' })}
<section class="sec-s alt"><div class="in"><div class="next"><a href="pelaksanaan"><small>Seterusnya</small><h3>Pelaksanaan dan tadbir urus &#8594;</h3></a><a href="teras"><small>Teroka</small><h3>Tiga teras dan 15 agenda &#8594;</h3></a></div></div></section>
` });

/* ---------------- 3. Teras ---------------- */
const tabsTeras = n => `<nav class="tabs" aria-label="Tiga teras">${d.teras.map(t => `<a href="teras-${TERAS[t.id].n}"${TERAS[t.id].n === n ? ' aria-current="page"' : ''}>Teras ${TERAS[t.id].n}<span>: ${esc(TERAS[t.id].pendek)}</span></a>`).join('')}</nav>`;
page({ fail: 'teras.html', tajuk: 'Teras | Hala Tuju 2035', desc: 'Tiga teras dan lima belas agenda strategik Pelan Hala Tuju Produktiviti Negara 2035.', aktif: 'teras', isi: `
${banner({ img: IMG.pasar, alt: 'Peniaga di pasar malam', crumbs: [[null, 'Teras']], tajuk: 'Tiga teras hala tuju', lead: `${nAgenda} agenda strategik, setiap satu dengan KPI output dan KPI hasil.` })}
${sec('', '', `<div class="cards">${d.teras.map(t => { const x = TERAS[t.id]; return `<a class="card tilt" href="teras-${x.n}"><img src="assets/img/${x.img}" sizes="(max-width: 600px) 100vw, 33vw" alt="${esc(x.alt)}"${x.pos ? ` style="object-position:${x.pos}"` : ''}><span class="go" aria-hidden="true">&#8594;</span><div class="t"><small>Teras ${x.n} · ${t.agenda.length} agenda</small><h3>${esc(x.pendek)}</h3></div></a>`; }).join('')}</div>`)}
${sec('', 'Semua agenda', `<div class="tcols">${d.teras.map(t => `<div><h3><a href="teras-${TERAS[t.id].n}">Teras ${TERAS[t.id].n}</a></h3><p>${esc(t.nama)}</p><ol>${t.agenda.map(a => `<li><a href="teras-${TERAS[t.id].n}#agenda-${a.kod}"><span>${a.kod}</span>${esc(a.nama)}</a></li>`).join('')}</ol></div>`).join('')}</div>`, { alt: true })}
` });
d.teras.forEach(t => {
  const x = TERAS[t.id], projek = a => d.projekMPC.filter(p => p.agenda === a.kod || (p.agendas2 || []).includes(a.kod));
  const lain = d.teras.filter(o => o.id !== t.id);
  page({ fail: `teras-${x.n}.html`, tajuk: `Teras ${x.n}: ${x.pendek} | Hala Tuju 2035`, desc: `Agenda, KPI dan projek bagi Teras ${x.n}: ${t.nama}.`, aktif: 'teras', isi: `
${banner({ img: x.img, pos: x.pos, alt: x.alt, crumbs: [['teras', 'Teras'], [null, `Teras ${x.n}`]], tajuk: esc(t.nama), lead: esc(x.ringkas), tabs: tabsTeras(x.n) })}
<section class="sec"><div class="in">
  <div class="for">${x.untuk.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>
${sec('agenda', `${t.agenda.length} agenda`, `<div class="agenda">${t.agenda.map((a, i) => { const pj = projek(a); return `<details id="agenda-${a.kod}"${i === 0 ? ' open' : ''}>
    <summary><span class="code">${a.kod}</span><span class="an">${esc(a.nama)}</span><span class="cnt">${a.output.length + (a.hasil ? 1 : 0)} KPI${pj.length ? ` · ${pj.length} projek MPC` : ''}</span></summary>
    <div class="body">
      ${a.hasil ? `<div class="hasil"><small>KPI hasil</small><b>${esc(a.hasil.kpi)}</b><span>Garis dasar ${num(a.hasil.garisDasar)} ${esc(a.hasil.unit)} &#8594; sasaran ${num(a.hasil.sasaran)} ${esc(a.hasil.unit)}</span><em>Sumber: ${esc(a.hasil.sumber)}</em></div>` : ''}
      <div class="kc">${a.output.map((k, j) => kad(k, K[a.kod + '-' + (j + 1)])).join('')}</div>
      ${pj.length ? `<div class="pj"><small>Projek RMK13 MPC</small>${pj.map(p => `<p><b>${esc(p.id)}</b> ${esc(p.name)}<span>Sasaran 5 tahun: ${num(p.target)} ${esc(p.unit)}${p.agenda === a.kod ? '' : ' · agenda sokongan'}</span></p>`).join('')}</div>` : ''}
    </div>
  </details>`; }).join('\n  ')}</div>
  <p class="note">KPI dan sasaran cadangan daripada pustaka KPI kajian. Nilai terkini dipaparkan selepas data Kad Skor disahkan.</p>`, { alt: true, sp: 'Klik agenda untuk KPI dan projek yang berkaitan.' })}
<section class="sec-s"><div class="in"><div class="next">${lain.map(o => `<a href="teras-${TERAS[o.id].n}"><small>Teras ${TERAS[o.id].n}</small><h3>${esc(TERAS[o.id].pendek)} &#8594;</h3></a>`).join('')}</div></div></section>
` });
});

/* ---------------- 4. Negeri ---------------- */
const NG = [...d.negeri].sort((a, b) => b.lp - a.lp), maxLp = NG[0].lp, minLp = 55000;
const w = v => ((v - minLp) / (maxLp - minLp) * 100).toFixed(1) + '%';
const bawah = NG.filter(s => s.lp < d.purataNasional).length;
page({ fail: 'negeri.html', tajuk: 'Negeri | Hala Tuju 2035', desc: 'Produktiviti buruh, kluster dan arah intervensi bagi 14 negeri.', aktif: 'negeri', js: ['peta'], isi: `
${banner({ img: IMG.warisan, alt: 'Jalan warisan di George Town, Pulau Pinang', crumbs: [[null, 'Negeri']], tajuk: 'Produktiviti mengikut negeri', lead: `${bawah} daripada ${NG.length} negeri di bawah purata nasional ${rm(d.purataNasional)} setiap pekerja.` })}
${sec('kluster', 'Tiga kluster negeri', `<div class="klus">${Object.entries(d.kluster).map(([k, c]) => `<div class="k${k}"><small>Kluster ${k}</small><h3>${esc(c.nama)}</h3><p>${esc(c.arah)}</p><ul>${d.negeri.filter(s => s.kluster == k).map(s => `<li>${esc(s.nama)}</li>`).join('')}</ul></div>`).join('')}</div>`, { sp: 'Negeri dikumpulkan mengikut kedudukan dan struktur ekonomi. Setiap kluster mempunyai arah intervensi tersendiri.' })}
${sec('peta', 'Peta produktiviti', `<div class="ctl" role="group" aria-label="Warna peta"><button type="button" aria-pressed="true" data-m="lp">Produktiviti</button><button type="button" aria-pressed="false" data-m="kluster">Kluster</button><button type="button" aria-pressed="false" data-m="cagr">Pertumbuhan</button></div>
  <div class="pw"><div class="peta" data-peta="lp" data-panel="1"></div><aside class="pp" id="pp" aria-live="polite"><p class="muted">Klik atau pilih negeri pada peta untuk melihat profilnya.</p></aside></div>`, { sp: 'Hover pada negeri untuk melihat angka. Klik untuk profil penuh.' })}
${sec('data', 'Data negeri', `<div class="ctl" role="group" aria-label="Tapis kluster"><button type="button" aria-pressed="true" data-k="">Semua</button>${Object.entries(d.kluster).map(([k, c]) => `<button type="button" aria-pressed="false" data-k="${k}">${esc(c.nama)}</button>`).join('')}</div>
  <div class="ctl srt" role="group" aria-label="Susun bar"><button type="button" aria-pressed="true" data-sort="lp">Produktiviti</button><button type="button" aria-pressed="false" data-sort="cagr">Pertumbuhan</button><button type="button" aria-pressed="false" data-sort="dmi">DMI</button></div>
  <ol class="neg" id="neg">${NG.map(s => `<li data-k="${s.kluster}" data-lp="${s.lp}" data-cagr="${s.cagr}" data-dmi="${s.dmi}" class="${s.lp < d.purataNasional ? 'lo' : ''}"><span>${esc(s.nama.replace('WP ', ''))}</span><span class="bar" style="--w:${w(s.lp)};--n:${w(d.purataNasional)}"><i></i></span><b>${rm(s.lp)}</b></li>`).join('')}</ol>
  <div class="tw"><table class="kpi st" id="st"><caption class="vh">Penunjuk negeri</caption><thead><tr><th scope="col">Negeri</th><th scope="col">Kluster</th><th scope="col" class="num"><button type="button" data-s="lp">Produktiviti (RM)</button></th><th scope="col" class="num"><button type="button" data-s="cagr">Pertumbuhan</button></th><th scope="col" class="num"><button type="button" data-s="epi">EPI</button></th><th scope="col" class="num"><button type="button" data-s="dmi">DMI</button></th></tr></thead>
  <tbody>${NG.map(s => `<tr data-k="${s.kluster}" data-lp="${s.lp}" data-cagr="${s.cagr}" data-epi="${s.epi}" data-dmi="${s.dmi}"><th scope="row">${esc(s.nama)}${s.nota ? `<small>${esc(s.nota)}</small>` : ''}</th><td data-th="Kluster">${esc(d.kluster[s.kluster].nama)}</td><td class="num" data-th="Produktiviti">${num(s.lp)}</td><td class="num" data-th="Pertumbuhan">${s.cagr.toFixed(1)}%</td><td class="num" data-th="EPI">${s.epi}</td><td class="num" data-th="DMI">${s.dmi}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Produktiviti buruh RM setiap pekerja; pertumbuhan tahunan purata; EPI dan DMI ialah indeks kajian (0 hingga 100). Garis tegak pada bar ialah purata nasional. Sumber: DOSM; Laporan Interim, 16 Okt 2026.</p>`, { alt: true })}
` });

/* ---------------- 5. Pelaksanaan ---------------- */
page({ fail: 'pelaksanaan.html', tajuk: 'Pelaksanaan | Hala Tuju 2035', desc: 'Fasa pelaksanaan, tadbir urus tiga peringkat, kriteria pemilihan program dan pengurusan risiko.', aktif: 'hala-tuju', isi: `
${banner({ img: IMG.fiz, alt: 'Zon Perindustrian Bebas Bayan Lepas', crumbs: [['hala-tuju', 'Hala tuju'], [null, 'Pelaksanaan']], tajuk: 'Pelaksanaan dan tadbir urus', lead: 'Tiga fasa hingga 2035, dipandu oleh tadbir urus nasional, sektoral dan negeri.' })}
${sec('fasa', 'Tiga fasa', `<div class="tl">
    <span class="prog" aria-hidden="true"></span>
    ${d.fasa.map((f, i) => `<div class="ph${i === 0 ? ' now' : ''}"><time>${esc(f.tempoh.replace('–', ' hingga '))}</time><h3>${esc(f.nama)}</h3><p>${esc(f.butiran)}.</p>${i === 0 ? '<span class="tag">Sedang berjalan</span>' : ''}</div>`).join('')}
  </div>`)}
${sec('garis-masa', 'Tahun demi tahun', garisMasa(), { sp: 'Seret atau leret untuk melihat setiap tahun hingga 2035.' })}
${sec('tadbir-urus', 'Tadbir urus tiga peringkat', `<div class="gov">${d.tadbirUrus.map(g => `<div><h3>${esc(g.peringkat)}</h3><p class="f">${esc(g.fokus)}</p><dl><dt>Pihak</dt><dd>${esc(g.pihak)}</dd><dt>Tanggungjawab</dt><dd>${esc(g.tanggungjawab)}</dd></dl></div>`).join('')}</div>`, { alt: true })}
${sec('program', 'Bagaimana program dipilih', `<div class="crit">${d.program.kriteria.map(c => `<div><span class="w" style="--p:${c.wajaran}%"><i></i></span><b>${c.wajaran}%</b><h3>${esc(c.tajuk)}</h3><p>${esc(c.butiran)}</p></div>`).join('')}</div>
  <h3 class="sub">Lima sumber inisiatif</h3>
  <ol class="src5">${d.program.sumber.map(s => `<li><span>${s.no}</span><b>${esc(s.tajuk)}</b><p>${esc(s.butiran)}</p></li>`).join('')}</ol>`, { sp: 'Setiap cadangan program dinilai dengan lima kriteria berwajaran sebelum dipilih.' })}
${sec('risiko', 'Risiko dan mitigasi', `<table class="kpi"><thead><tr><th scope="col">Risiko</th><th scope="col">Mitigasi</th></tr></thead><tbody>${d.risiko.map(r => `<tr><td>${esc(r.risiko)}</td><td data-th="Mitigasi">${esc(r.mitigasi)}</td></tr>`).join('')}</tbody></table>`, { alt: true })}
` });

/* ---------------- 6. Laporan (senarai) ---------------- */
const dlBtn = r => r.pdf ? `<a class="btn red" href="${esc(r.pdf)}" download>${'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/></svg>'}Muat turun laporan penuh${r.saiz ? ` <small>PDF, ${esc(r.saiz)}</small>` : ''}</a>`
  : `<span class="btn off" aria-disabled="true">Laporan penuh akan tersedia</span>`;
page({ fail: 'laporan.html', tajuk: 'Laporan | Hala Tuju 2035', desc: 'Baca laporan interaktif dan muat turun laporan penuh Pelan Hala Tuju Produktiviti Negara 2035.', aktif: 'laporan', isi: `
${banner({ crumbs: [[null, 'Laporan']], tajuk: 'Laporan dan penerbitan', lead: 'Baca laporan secara interaktif di laman ini. Laporan penuh boleh dimuat turun sebaik sahaja diterbitkan.' })}
<section class="sec"><div class="in"><div class="reps">
${L.laporan.map(r => `  <article class="rep${r.interaktif ? ' on' : ''}">
    <div class="cv" aria-hidden="true"><span>${esc(r.jenis)}</span><b>${esc(r.tajukPendek || r.tajuk)}</b><i></i></div>
    <div class="rb"><p class="meta">${esc(r.jenis)} · ${esc(r.tarikh)}</p><h2>${esc(r.tajuk)}</h2><p>${esc(r.ringkasan)}</p>
      <div class="acts">${r.interaktif ? `<a class="btn dark" href="${esc(r.interaktif)}">Baca laporan interaktif &#8594;</a>` : '<span class="btn off" aria-disabled="true">Laporan interaktif akan datang</span>'}${dlBtn(r)}</div>
    </div>
  </article>`).join('\n')}
</div>
<p class="note">Muat turun dibuka secara automatik apabila fail laporan ditambah. Pertanyaan: hubungi Sekretariat melalui MPC.</p></div></section>
` });

/* ---------------- 7. Laporan interaktif ---------------- */
const RI = L.laporan.find(r => r.interaktif);
const bab = [
  ['ringkasan', 'Ringkasan eksekutif', `<p class="big">${esc(d.aspirasi)}. Laporan ini menetapkan sasaran, kerangka dan cara pelaksanaan untuk mencapai aspirasi itu menjelang 2035.</p>
    <div class="kf"><div><b>${rm(LP2025)}</b><span>produktiviti buruh setiap pekerja, 2025</span></div><div><b>${rm(SASARAN)}</b><span>sasaran 2035</span></div><div><b>${d.pertumbuhan.actual}%</b><span>pertumbuhan setahun, ${esc(d.pertumbuhan.period.replace('–', ' hingga '))}</span></div><div><b>3.6%</b><span>pertumbuhan diperlukan, RMK13</span></div></div>
    <h3>Penemuan utama</h3><ul class="pts"><li>Pada kadar semasa, produktiviti hanya mencapai ${rm(d.trajektori.bau.at(-1))} pada 2035, kurang ${rm(SASARAN - d.trajektori.bau.at(-1))} daripada sasaran.</li><li>${bawah} daripada ${NG.length} negeri berada di bawah purata nasional ${rm(d.purataNasional)}. Jurang antara negeri tertinggi dan terendah ialah ${rm(maxLp - NG.at(-1).lp)}.</li><li>Sektor Nexus mencatat ${rm(d.jurangNexus.y2025[1])} setiap pekerja berbanding ${rm(d.jurangNexus.y2025[0])} bagi sektor lain (2025).</li></ul>
    <h3>Apa yang dicadangkan</h3><p>${d.teras.length} teras dan ${nAgenda} agenda strategik, dilaksanakan dalam ${d.fasa.length} fasa melalui tadbir urus nasional, sektoral dan negeri.</p>`],
  ['prestasi', 'Prestasi produktiviti semasa', `<p>Produktiviti buruh meningkat daripada ${rm(d.trajektori.actual[0])} pada 2016 kepada ${rm(LP2025)} pada 2025. Untuk mencapai sasaran, pertumbuhan perlu meningkat daripada ${d.pertumbuhan.actual}% kepada 3.6% setahun.</p>
    <div class="scrolly" id="scrolly">
      <figure class="fig sticky" data-step="1">${carta({ penuh: true })}<figcaption>Rajah 2.1 Trajektori produktiviti buruh dan tiga senario, RM setiap pekerja. Sumber: ${esc(d.pertumbuhan.src)}.</figcaption></figure>
      <div class="steps-r">
        <div class="st" data-s="1"><b>2016 hingga 2025</b><p>Produktiviti naik daripada ${rm(d.trajektori.actual[0])} kepada ${rm(LP2025)} setiap pekerja, purata ${d.pertumbuhan.actual}% setahun.</p></div>
        <div class="st" data-s="2"><b>Sasaran 2035</b><p>Untuk setanding negara maju, produktiviti perlu mencapai ${rm(SASARAN)} pada 2035.</p></div>
        <div class="st" data-s="3"><b>Jika tiada perubahan</b><p>Pada kadar semasa, kita hanya mencapai ${rm(d.trajektori.bau.at(-1))}: jurang ${rm(SASARAN - d.trajektori.bau.at(-1))} setiap pekerja.</p></div>
        <div class="st" data-s="4"><b>Senario tekanan</b><p>Jika ekonomi dunia lemah dan reformasi tertangguh, produktiviti boleh kekal sekitar ${rm(d.trajektori.stress.at(-1))}.</p></div>
        <div class="st" data-s="5"><b>Apa yang diperlukan</b><p>Pertumbuhan perlu naik daripada ${d.pertumbuhan.actual}% kepada 3.6% setahun dalam RMK13, dan 4.0% selepas 2030.</p></div>
      </div>
    </div>
    <h3>Mengikut sektor</h3>
    <div class="tw"><table class="kpi"><caption>Jadual 2.1 Sektor ekonomi utama</caption><thead><tr><th scope="col">Sektor</th><th scope="col" class="num">Bahagian KDNK 2025</th><th scope="col" class="num">Produktiviti (RM/pekerja)</th><th scope="col" class="num">Firma besar berbanding PMKS</th></tr></thead><tbody>${Object.entries(d.sektorLuas).map(([n, s]) => `<tr><th scope="row">${esc(n)}</th><td class="num" data-th="KDNK">${s.gdp == null ? 'tiada data' : s.gdp + '%'}</td><td class="num" data-th="Produktiviti">${num(s.lp)}</td><td class="num" data-th="Firma besar/PMKS">${s.sme}&#215;</td></tr>`).join('')}</tbody></table></div>
    <p>Firma besar lebih produktif daripada PMKS dalam semua sektor. Jurang paling besar dalam perlombongan dan perkhidmatan.</p>`],
  ['kerangka', 'Kerangka produktiviti nasional', `<p>Kerangka ini menghubungkan satu aspirasi dengan dua matlamat, tiga teras dan ${nAgenda} agenda strategik.</p>
    ${d.teras.map(t => `<div class="rt"><h3>Teras ${TERAS[t.id].n}: ${esc(t.nama)}</h3><ol>${t.agenda.map(a => `<li><span>${a.kod}</span>${esc(a.nama)}</li>`).join('')}</ol><a href="teras-${TERAS[t.id].n}">Lihat KPI Teras ${TERAS[t.id].n} &#8594;</a></div>`).join('')}
    <h3>Lima langkah di peringkat negeri</h3><ol class="pts">${d.langkah.map(l => `<li><b>${esc(l.tajuk)}.</b> ${esc(l.soalan)} Hasil: ${esc(l.hasil).toLowerCase()}.</li>`).join('')}</ol>`],
  ['negeri', 'Pendekatan negeri', `<p>Negeri dikumpulkan dalam tiga kluster supaya intervensi sepadan dengan kedudukan ekonomi masing-masing.</p>
    <div class="ctl" role="group" aria-label="Tapis kluster"><button type="button" aria-pressed="true" data-k="">Semua</button>${Object.entries(d.kluster).map(([k, c]) => `<button type="button" aria-pressed="false" data-k="${k}">${esc(c.nama)}</button>`).join('')}</div>
    <div class="tw"><table class="kpi st"><caption>Jadual 4.1 Penunjuk negeri (klik tajuk lajur untuk susun)</caption><thead><tr><th scope="col">Negeri</th><th scope="col">Kluster</th><th scope="col" class="num"><button type="button" data-s="lp">Produktiviti (RM)</button></th><th scope="col" class="num"><button type="button" data-s="cagr">Pertumbuhan</button></th><th scope="col" class="num"><button type="button" data-s="dmi">DMI</button></th></tr></thead>
    <tbody>${NG.map(s => `<tr data-k="${s.kluster}" data-lp="${s.lp}" data-cagr="${s.cagr}" data-dmi="${s.dmi}"><th scope="row">${esc(s.nama)}</th><td data-th="Kluster">${esc(d.kluster[s.kluster].nama)}</td><td class="num" data-th="Produktiviti">${num(s.lp)}</td><td class="num" data-th="Pertumbuhan">${s.cagr.toFixed(1)}%</td><td class="num" data-th="DMI">${s.dmi}</td></tr>`).join('')}</tbody></table></div>
    ${NG.filter(s => s.fokus).map(s => `<div class="box"><small>Contoh: ${esc(s.nama)}</small><p><b>Sektor lonjakan:</b> ${esc(s.fokus.lonjakan)}. <b>Sektor pengupayaan:</b> ${esc(s.fokus.pengupayaan)}. <b>Kekangan utama:</b> ${esc(s.fokus.kekangan.replace(/^T([1-3])\b/, 'Teras $1'))}.</p></div>`).join('')}`],
  ['pelaksanaan', 'Pelaksanaan dan tadbir urus', `<h3>Tiga fasa</h3><ol class="pts">${d.fasa.map(f => `<li><b>${esc(f.tempoh.replace('–', ' hingga '))}: ${esc(f.nama)}.</b> ${esc(f.butiran)}.</li>`).join('')}</ol>
    <h3>Tiga peringkat tadbir urus</h3>${d.tadbirUrus.map(g => `<div class="box"><small>${esc(g.peringkat)}</small><p><b>${esc(g.fokus)}.</b> ${esc(g.pihak)}. ${esc(g.tanggungjawab)}.</p></div>`).join('')}
    <h3>Kriteria pemilihan program</h3><ul class="bars">${d.program.kriteria.map(c => `<li><span>${esc(c.tajuk)}</span><span class="w" style="--p:${c.wajaran * 2.5}%"><i></i></span><b>${c.wajaran}%</b></li>`).join('')}</ul>`],
  ['risiko', 'Risiko dan pengajaran antarabangsa', `<div class="tw"><table class="kpi"><caption>Jadual 6.1 Risiko utama dan mitigasi</caption><thead><tr><th scope="col">Risiko</th><th scope="col">Mitigasi</th></tr></thead><tbody>${d.risiko.map(r => `<tr><td>${esc(r.risiko)}</td><td data-th="Mitigasi">${esc(r.mitigasi)}</td></tr>`).join('')}</tbody></table></div>
    <h3>Amalan antarabangsa</h3><ul class="pts">${d.penandaAras.map(b => `<li><b>${esc(b.amalan)}</b> (${esc(b.negara)}), ${b.keutamaan === 'Quick win' ? 'hasil segera' : 'keutamaan tinggi'}.</li>`).join('')}</ul>`]
];
page({ fail: 'laporan-interim.html', tajuk: `${RI.tajuk} | Hala Tuju 2035`, desc: 'Baca Laporan Interim Kajian Kerangka Produktiviti Negara secara interaktif.', aktif: 'laporan', gsap: false, js: ['laporan'], kelas: 'reader', isi: `
${banner({ crumbs: [['laporan', 'Laporan'], [null, 'Laporan interaktif']], tajuk: esc(RI.tajuk), lead: `${esc(RI.jenis)} · ${esc(RI.tarikh)} · ${bab.length} bab` })}
<div class="cetak-h" aria-hidden="true"><img src="assets/img/mpc-logo.png" alt=""><div><b>Hala Tuju 2035 · Pelan Hala Tuju Produktiviti Negara</b><span>Perbadanan Produktiviti Malaysia · versi interaktif</span></div></div>
<div class="rprog" aria-hidden="true"><i id="rprog"></i></div>
<section class="rd"><div class="in rgrid">
  <aside class="toc" aria-label="Kandungan laporan">
    <p class="tt">Kandungan</p>
    <ol>${bab.map(([id, t], i) => `<li><a href="#bab-${id}" data-bab="${id}"><span>${i + 1}</span>${t}</a></li>`).join('')}</ol>
    <div class="tools">
      ${dlBtn(RI)}
      <button type="button" class="btn ghost" id="cetak">Cetak atau simpan PDF</button>
      <div class="fs" role="group" aria-label="Saiz teks"><button type="button" data-fs="-1" aria-label="Kecilkan teks">A&#8722;</button><button type="button" data-fs="1" aria-label="Besarkan teks">A+</button></div>
    </div>
  </aside>
  <article class="doc-body" id="doc">
${bab.map(([id, t, h], i) => `    <section class="bab" id="bab-${id}" aria-labelledby="h-${id}"><p class="bn">Bab ${i + 1}</p><h2 id="h-${id}">${t}</h2>
      ${h}
      <nav class="bnav" aria-label="Bab lain">${i ? `<a href="#bab-${bab[i - 1][0]}">&#8592; ${bab[i - 1][1]}</a>` : '<span></span>'}${i < bab.length - 1 ? `<a href="#bab-${bab[i + 1][0]}">${bab[i + 1][1]} &#8594;</a>` : ''}</nav>
    </section>`).join('\n')}
    <p class="note">Versi interaktif ini disusun daripada pangkalan data pemantauan berdasarkan Laporan Interim JK Pemandu (16 Okt 2026). Jika terdapat perbezaan, laporan penuh yang diterbitkan diguna pakai.</p>
  </article>
</div></section>
` });

/* ---------------- 8. Pusat media ---------------- */
page({ fail: 'media.html', tajuk: 'Pusat media | Hala Tuju 2035', desc: 'Berita, kenyataan dan penerbitan berkaitan Pelan Hala Tuju Produktiviti Negara 2035.', aktif: 'media', isi: `
${banner({ img: IMG.rakyat, alt: 'Orang ramai di Kuala Lumpur', crumbs: [[null, 'Pusat media']], tajuk: 'Pusat media', lead: 'Berita, kenyataan media dan penerbitan terkini.' })}
<section class="sec"><div class="in"><div class="news">
${L.berita.map((b, i) => `  <article class="nw${i === 0 ? ' lead' : ''}">${b.gambar ? `<img src="assets/img/${b.gambar}" alt="">` : ''}<div><p class="meta">${esc(b.jenis)} · ${esc(b.tarikh)}${b.contoh ? ' · <em>Contoh</em>' : ''}</p><h2>${b.pautan ? `<a href="${esc(b.pautan)}">${esc(b.tajuk)}</a>` : esc(b.tajuk)}</h2><p>${esc(b.ringkasan)}</p></div></article>`).join('\n')}
</div>
<p class="note">Berita bertanda "Contoh" ialah kandungan sementara dan akan diganti oleh Sekretariat.</p></div></section>
` });

/* ---------------- 9. Log masuk (replika Hala Tuju 2035) ---------------- */
const MS = '<svg viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z"/><path fill="#7fba00" d="M11 1h9v9h-9z"/><path fill="#00a4ef" d="M1 11h9v9H1z"/><path fill="#ffb900" d="M11 11h9v9h-9z"/></svg>';
page({ fail: 'log-masuk.html', tajuk: 'Log masuk | Hala Tuju 2035', desc: 'Log masuk ke ruang kerja Hala Tuju 2035 untuk pegawai yang diberi akses.', aktif: 'log-masuk', gsap: false, js: ['log-masuk'], kelas: 'gate', tanpaKaki: true, isi: `
<section class="auth-gate">
  <div class="auth-card" id="auth" aria-labelledby="auth-t">
    <img src="assets/img/mpc-logo.png" alt="Perbadanan Produktiviti Malaysia" class="auth-logo" width="1342" height="558">
    <h1 id="auth-t">Log masuk ke ruang kerja</h1>
    <p>Masukkan kod demo, kemudian pilih peranan yang ingin dicuba.</p>
    <form id="demof" class="auth-form" novalidate>
      <label for="koddemo">Kod demo</label>
      <input id="koddemo" name="kod" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" required placeholder="Masukkan kod demo" maxlength="32">
      <fieldset class="roles"><legend>Masuk sebagai</legend>
        <label><input type="radio" name="peranan" value="SEK" checked><span><b>Sekretariat</b><small>Urus pengguna, laporan dan kandungan</small></span></label>
        <label><input type="radio" name="peranan" value="PGR"><span><b>Pengarah</b><small>Pantau dan semak bahagian</small></span></label>
        <label><input type="radio" name="peranan" value="TKP"><span><b>Timbalan Ketua Pengarah</b><small>Semak sebelum ke KP</small></span></label>
        <label><input type="radio" name="peranan" value="KP"><span><b>Ketua Pengarah</b><small>Paparan eksekutif dan kelulusan</small></span></label>
      </fieldset>
      <button class="btn primary wide" type="submit">Masuk</button>
      <p class="msg" id="msg" role="alert"></p>
    </form>
    <p class="or"><span>atau</span></p>
    <div class="auth-act"><button class="btn ghost auth-ms" type="button" id="ms">${MS}Log masuk dengan Microsoft</button></div>
    <details class="auth-help"><summary>Ada kod jemputan peribadi?</summary>
    <form id="kod" class="auth-form" novalidate>
      <label for="emel">E-mel rasmi</label>
      <input id="emel" name="emel" type="email" autocomplete="username" inputmode="email" required placeholder="nama@mpc.gov.my">
      <label for="kodakses">Kod akses</label>
      <input id="kodakses" name="kod" type="text" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" required placeholder="XXXX-XXXX-XXXX" maxlength="16">
      <button class="btn ghost wide" type="submit">Log masuk dengan kod jemputan</button>
      <p class="msg" id="msg2" role="alert"></p>
    </form></details>
    <div class="demo" id="demo" hidden></div>
    <p class="auth-f">Hala Tuju 2035 · Pelan Hala Tuju Produktiviti Negara</p>
  </div>
</section>
` });

/* ---------------- 11. Hubungi dan privasi (draf) ---------------- */
const DRAF = '<p class="draf"><b>Draf.</b> Kandungan halaman ini perlu disahkan oleh Sekretariat dan Unit Undang-undang MPC sebelum laman diumumkan.</p>';
page({ fail: 'hubungi.html', tajuk: 'Hubungi kami | Hala Tuju 2035', desc: 'Hubungi Sekretariat Pelan Hala Tuju Produktiviti Negara 2035.', aktif: '', isi: `
${banner({ crumbs: [[null, 'Hubungi kami']], tajuk: 'Hubungi kami', lead: 'Pertanyaan tentang hala tuju, data atau akses ruang kerja pegawai.' })}
<section class="sec"><div class="in">${DRAF}
  <div class="contact" style="margin-top:22px">
    <div><h3>Sekretariat Hala Tuju 2035</h3><p>Perbadanan Produktiviti Malaysia</p><p>Lorong Produktiviti, Off Jalan Sultan<br>46200 Petaling Jaya, Selangor</p><p>Laman: <a href="https://www.mpc.gov.my">www.mpc.gov.my</a></p></div>
    <div><h3>Pertanyaan umum dan media</h3><p>E-mel: [e-mel rasmi Sekretariat]</p><p>Telefon: [nombor rasmi]</p><p>Waktu pejabat: Isnin hingga Jumaat, 8.30 pagi hingga 5.30 petang</p></div>
    <div><h3>Akses ruang kerja</h3><p>Pegawai yang memerlukan kod akses atau mengalami masalah log masuk boleh menghubungi Sekretariat.</p><p><a href="log-masuk">Ke halaman log masuk &#8594;</a></p></div>
  </div>
</div></section>
` });
page({ fail: 'privasi.html', tajuk: 'Dasar privasi | Hala Tuju 2035', desc: 'Dasar privasi dan perlindungan data portal Hala Tuju 2035.', aktif: '', gsap: false, isi: `
${banner({ crumbs: [[null, 'Dasar privasi']], tajuk: 'Dasar privasi', lead: 'Bagaimana maklumat anda dikumpul, digunakan dan dilindungi.' })}
<section class="sec"><div class="in prose">${DRAF}
  <h2>Pelawat portal awam</h2><p>Portal awam tidak memerlukan pendaftaran dan tidak mengumpul maklumat peribadi. Kami tidak menggunakan kuki pengiklanan atau penjejakan pihak ketiga. Pelayar anda mungkin menyimpan pilihan paparan, seperti saiz teks laporan, dalam storan tempatan peranti anda sahaja.</p>
  <h2>Pegawai yang log masuk</h2><p>Bagi pegawai yang dijemput ke ruang kerja, kami menyimpan:</p>
  <ul><li>nama, e-mel rasmi, peranan dan bahagian, seperti yang dimasukkan oleh Sekretariat;</li><li>kod akses dalam bentuk cincang sehala, bukan kod asal;</li><li>masa log masuk terakhir dan log aktiviti (contohnya jemputan, perubahan peranan, log masuk dan log keluar) untuk tujuan audit.</li></ul>
  <p>Sesi log masuk disimpan dalam kuki keselamatan yang tamat selepas 8 jam. Maklumat ini digunakan hanya untuk mengawal akses dan mengaudit penggunaan sistem, dan tidak dikongsi dengan pihak luar.</p>
  <h2>Penyimpanan dan keselamatan</h2><p>Data disimpan di platform awan yang digunakan oleh portal ini dan dilindungi dengan sambungan disulitkan (HTTPS). Akaun dikunci sementara selepas beberapa cubaan log masuk yang salah.</p>
  <h2>Hak anda</h2><p>Pegawai boleh meminta Sekretariat membetulkan maklumat atau menyahaktifkan akaun mereka. Pertanyaan berkaitan privasi boleh dikemukakan melalui halaman <a href="hubungi">Hubungi kami</a>.</p>
  <h2>Pautan luar</h2><p>Portal ini mungkin mengandungi pautan ke laman lain. Kami tidak bertanggungjawab terhadap amalan privasi laman tersebut.</p>
  <p class="note">Dikemas kini: Disember 2026.</p>
</div></section>
` });

/* ---------------- 12. Ralat 404 ---------------- */
page({ fail: '404.html', tajuk: 'Halaman tidak dijumpai | Hala Tuju 2035', desc: 'Halaman tidak dijumpai.', aktif: '', gsap: false, isi: `
<section class="e404"><div class="in">
  <p class="eyebrow">Ralat 404</p>
  <h1>Halaman ini tidak dijumpai</h1>
  <p class="lead">Pautan mungkin telah berubah atau halaman telah dipindahkan. Cuba salah satu halaman di bawah.</p>
  <div class="e404-g">
    <a href="./"><b>Utama</b><span>Sasaran dan kemajuan nasional</span></a>
    <a href="hala-tuju"><b>Hala tuju</b><span>Aspirasi, matlamat dan kerangka</span></a>
    <a href="teras"><b>Teras</b><span>Tiga teras dan 15 agenda</span></a>
    <a href="negeri"><b>Negeri</b><span>Peta dan data 14 negeri</span></a>
    <a href="laporan"><b>Laporan</b><span>Baca laporan interaktif</span></a>
    <a href="hubungi"><b>Hubungi kami</b><span>Sekretariat Hala Tuju 2035</span></a>
  </div>
</div></section>
` });

console.log('Siap: 15 halaman, versi', V);
