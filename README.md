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
