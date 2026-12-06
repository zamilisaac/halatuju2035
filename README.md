# Hala Tuju Produktiviti Negara 2035 · Portal Visi PRISMA

Portal awam bagi Pelan Hala Tuju Produktiviti Negara 2035, dikendalikan oleh Perbadanan Produktiviti Malaysia (MPC).
Laman statik: HTML, CSS dan JavaScript biasa, tanpa langkah build.

## Struktur

| Fail | Isi |
|---|---|
| `index.html` | Halaman utama: hero 3 slaid bercip data, dokumen, sasaran strategik + carta trajektori, angka utama, teras, produktiviti negeri, garis masa pelaksanaan, pusat media |
| `css/site.css` | Gaya (warna MPC: merah `#ed1c24`, arang; fon Barlow) |
| `js/site.js` | Slaid hero (tatal asli, butang, kekunci anak panah, jeda) dan gerakan GSAP; dimatikan jika pengguna memilih "kurangkan gerakan" |
| `assets/img/` | Logo MPC dan gambar |

## Jalankan setempat

Buka `index.html` terus dalam pelayar, atau jalankan pelayan statik (cth. `npx serve .`).

## Kandungan & data

- Angka produktiviti, sasaran, fasa, teras dan data negeri daripada DOSM dan Laporan Interim Kajian Kerangka Produktiviti Negara (16 Okt 2026), sama seperti dalam sistem PRISMA.
- Dokumen muat turun dan dua item berita di Pusat Media ialah **contoh**; gantikan dengan fail dan berita sebenar.

## Gambar

Gambar sementara daripada Wikimedia Commons (CC BY-SA), dikreditkan di footer dan dalam `assets/img/credits.json`. Gantikan dengan gambar MPC sendiri apabila tersedia (2400px lebar atau lebih, dengan kebenaran individu dalam gambar).

## Deploy

Sesuai untuk Cloudflare Pages: sambungkan repo ini, tiada arahan build, direktori output `/`.

## Struktur laman (berbilang halaman)

Setiap menu membuka halaman sendiri: `index`, `hala-tuju`, `teras`, `teras-1..3`, `negeri`, `pelaksanaan`, `laporan`, `laporan-interim`, `media`, `log-masuk`, `ruang-kerja`.

- Data kerangka diambil daripada PRISMA: `node tools/tarik-prisma.mjs ../SPPE-PRISMA/js/config.js` → `data/kerangka.json`
- Halaman dijana: `node tools/bina.mjs` (jangan sunting fail .html di akar secara terus; sunting `tools/bina.mjs` atau `src/utama.html`)
- Buka muat turun laporan penuh: letak PDF dalam `assets/dokumen/`, isi `pdf` dan `saiz` dalam `data/laporan.json`, jalankan `node tools/bina.mjs`

## Log masuk dan pengguna

Dua cara: **Microsoft** (aktif selepas IT MPC mendaftar aplikasi) dan **kod akses** (dijana oleh Sekretariat semasa menjemput).
Peranan: Sekretariat, Pengarah, Timbalan Ketua Pengarah, Ketua Pengarah. Hanya Sekretariat boleh menjemput, menukar peranan, menjana kod baharu dan menyahaktifkan pengguna.

Tanpa pangkalan data, laman berjalan dalam **mod demo** (akaun contoh dalam pelayar sahaja). Untuk mod sebenar (dibuat oleh pemilik di Cloudflare):
1. Workers & Pages › D1 › Create database (cth. `prisma2035`)
2. Pages › halatuju-2035 › Settings › Bindings › D1 database: nama pemboleh ubah `DB`
3. Settings › Variables and secrets: `SEKRETARIAT_AWAL_EMEL` (teks) dan `SEKRETARIAT_AWAL_KOD` (Secret, 12 aksara, cth. `ABCD-EFGH-JKLM`)
4. Deploy semula, kemudian log masuk dengan e-mel dan kod itu. Akaun Sekretariat pertama dicipta automatik; kod awal tidak berfungsi lagi selepas ada Sekretariat aktif.
5. Microsoft (kemudian): `AZURE_TENANT_ID`, `AZURE_CLIENT_ID` di Cloudflare, dan isi `MS` dalam `js/akses.js`. Redirect URI: `https://<domain>/log-masuk`.

Keselamatan: kod disimpan sebagai cincang PBKDF2; sesi dalam kuki HttpOnly 8 jam; 5 cubaan salah → dikunci 15 minit; semua tindakan dicatat dalam log aktiviti.
