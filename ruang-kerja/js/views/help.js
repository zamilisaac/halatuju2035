/* Halatuju 2035 · Bantuan bahasa mudah: penerangan setiap halaman + Glosari istilah */
(function (P) {
  const U = P.U, H = P.H, V = P.V, A = P.A;

  // Penerangan ringkas setiap halaman (dipaparkan di atas halaman)
  P.HELP = {
    dashboard: ['Papan pemantauan pandangan atas: status laporan, tindakan, teras, Bahagian dan impak nasional – dalam skop peranan anda.', ['Baris atas: data sehingga, laporan diterima, lewat, KPI perlu perhatian dan perbelanjaan.', 'Perlu tindakan: laporan yang belum diterima atau perlu dihantar, amaran penting dan KPI yang belum lengkap.', 'Kepatuhan: % KPI yang dilaporkan bagi suku semasa dan suku lepas.', 'Muat turun Excel: semua data dalam skop anda; setiap muat turun direkod.']],
    negeri: ['Pejabat MPC → negeri → teras → agenda → program. Pegawai pejabat hanya melihat negeri di bawah pejabatnya; peranan lain melihat semua negeri.', ['Pilih negeri pada kad pejabat di atas.', 'Kotak status: program, laporan diterima, lewat dan KPI perlu perhatian bagi negeri itu.', 'Setiap teras menyenaraikan program di negeri itu mengikut agenda; klik program untuk butiran.', 'Program yang belum ditag negeri tidak dipaparkan – tag negeri pada setiap program.']],
    kerangka: ['Rangka besar dasar produktiviti negara hingga 2035 – matlamat, 3 teras dan 15 agenda tindakan.', ['Klik mana-mana agenda untuk melihat inisiatif yang menyumbang kepadanya.', 'Graf trajektori menunjukkan di mana Malaysia perlu berada menjelang 2035.']],
    teras: ['Siapa bertanggungjawab ke atas apa – setiap inisiatif dipautkan kepada teras dan kementerian/agensi.', ['Tab “Penjejak Urus Setia” menunjukkan agensi yang belum menghantar laporan.', 'Butang “Peringatan” menghantar notis kepada agensi berkenaan.']],
    agensi: ['Profil satu kementerian/agensi: inisiatif yang diterajui atau disertai, dan laporan yang belum dihantar.', []],
    saringan: ['Senarai program produktiviti: bagaimana inisiatif dicadang, dinilai dan dipilih.', ['Klik “Cadang program” untuk mengemukakan cadangan baharu.', 'Setiap cadangan diberi markah 1–5 bagi 5 kriteria; markah tertinggi dipertimbangkan dahulu.']],
    framework: ['Senarai semua sasaran (KPI) yang dipantau: Agenda MPB → Program (Bahagian) → Aktiviti Kad Skor → KPI.', ['Tab “Kad Skor Bahagian” memaparkan aktiviti dan KPI setiap Bahagian, dengan pelan S1–S4.', 'Titik berwarna menunjukkan status setiap KPI.', 'Kad Skor PSO rasmi dimasukkan sekali gus oleh Pentadbir: Pentadbiran → Data → Import Kad Skor (Excel).']],
    initiatives: ['Senarai semua program dengan status, bajet dan tahap risiko.', ['Gunakan penapis di atas untuk mencari mengikut teras, agensi atau negeri.', 'Klik ID inisiatif untuk butiran penuh.']],
    initiative: ['Butiran penuh satu program: sasaran, pencapaian, bajet, risiko dan isu.', ['Garisan berwarna = pencapaian sebenar; garisan putus-putus = sasaran yang sepatutnya dicapai setakat ini.', 'Kotak “Amaran Awal” menerangkan mengapa inisiatif ini berisiko dan cadangan tindakan.']],
    sector: ['Prestasi satu Nexus/sektor dan semua inisiatif di bawahnya.', []],
    extraction: ['Tidak perlu menaip semula laporan. Muat naik laporan agensi (PDF, Word, Excel, gambar) – AI akan mencari angka dan memadankannya dengan KPI.', ['Semak angka yang dijumpai AI, betulkan jika perlu, kemudian tekan “Cipta penghantaran”.']],
    submissions: ['Semua laporan kemajuan yang dihantar oleh agensi dan statusnya.', ['Aliran: agensi hantar → SPPE semak → pemilik sektor luluskan.', 'Semakan automatik menandakan angka yang luar biasa supaya mudah disemak.']],
    earlywarning: ['Skor risiko berasaskan peraturan mengenal pasti inisiatif yang mungkin gagal mencapai sasaran – sebelum ia berlaku – supaya tindakan boleh diambil awal.', ['Markah risiko 0–100: lebih tinggi = lebih berisiko.', 'Setiap baris disertakan sebab utama dan cadangan tindakan.']],
    insights: ['Tanya soalan dalam bahasa biasa dan dapatkan jawapan segera daripada data. AI juga merumus isu yang kerap disebut dalam laporan.', ['Contoh soalan: “Inisiatif mana ketinggalan?” atau “Laporan tertunggak”.']],
    impact: ['Menjawab soalan: adakah program benar-benar meningkatkan produktiviti syarikat yang menyertainya?', ['Bandingkan syarikat peserta dengan syarikat serupa yang tidak menyertai.', 'Keputusan diterangkan dalam bahasa mudah di bawah graf.']],
    performance: ['Pengurusan prestasi: kedudukan sektor, mesyuarat semakan prestasi dan pelan pemulihan 100 hari.', []],
    notifications: ['Semua peringatan dan amaran yang dihantar oleh sistem secara automatik.', ['Sistem mengingatkan agensi sebelum tarikh akhir, dan memaklumkan pegawai atasan jika laporan lewat.']],
    reports: ['Jana laporan rasmi dengan satu klik – sedia untuk mesyuarat atau kertas Kabinet.', []],
    admin: ['Pusat kawalan pentadbir: tetapan, akses pengguna, data dan rekod aktiviti. Untuk Pentadbir SPPE sahaja.', ['Kotak berwarna di atas menunjukkan perkara yang perlu perhatian. Klik kotak untuk terus ke tab berkenaan.', 'Setiap tab ada kotak 💡 Petua yang menerangkan apa yang perlu dibuat.']],
    glosari: ['Maksud istilah yang digunakan dalam sistem ini, dalam bahasa mudah.', []]
  };

  P.GLOSSARY = [
    ['KPI', 'Petunjuk Prestasi Utama – ukuran yang menunjukkan sama ada sesuatu inisiatif berjaya, contohnya “bilangan syarikat dibantu”.'],
    ['Sasaran', 'Angka yang hendak dicapai pada akhir tempoh inisiatif.'],
    ['Garis dasar', 'Angka permulaan sebelum inisiatif bermula – digunakan sebagai titik perbandingan.'],
    ['Sasaran setakat ini', 'Angka yang sepatutnya sudah dicapai pada tarikh semasa jika inisiatif berjalan mengikut jadual.'],
    ['Kemajuan vs sasaran', 'Peratus pencapaian sebenar berbanding sasaran setakat ini. 100% = tepat pada jadual; lebih 100% = mendahului jadual.'],
    ['Mengikut sasaran / Berisiko / Ketinggalan', 'Status warna: hijau (90% ke atas), kuning (70–89%), merah (bawah 70%) daripada sasaran setakat ini.'],
    ['Tahap risiko (skor amaran awal)', 'Markah 0–100 yang dikira dengan formula berpemberat berdasarkan tanda amaran awal seperti laporan lewat, kemajuan perlahan dan bajet tidak digunakan. Lebih tinggi = lebih berisiko.'],
    ['Peluang capai sasaran akhir', 'Unjuran berdasarkan trend semasa, sama ada sasaran akhir akan tercapai.'],
    ['Kajian Kerangka dan Hala Tuju Produktiviti Negara 2035', 'Kajian rasmi MPC yang menetapkan kerangka dan hala tuju produktiviti negara bagi tempoh 2027–2035. Halatuju 2035 ialah sistem yang memantau pelaksanaannya.'],
    ['Teras Strategik (T1, T2, T3)', 'Tiga bidang utama program: T1 – keupayaan firma & pekerja; T2 – pasaran & pengembangan firma; T3 – persekitaran perniagaan & institusi.'],
    ['Agenda Tindakan / Inisiatif Utama', '15 bidang tindakan (5 bagi setiap teras), contohnya 1.2 “Percepatan penggunaan digital, AI dan automasi”.'],
    ['Program', 'Program atau projek khusus di bawah agenda tindakan. Sasaran: kira-kira 20 bagi setiap teras (±60 keseluruhan).'],
    ['Agenda sokongan', 'Agenda lain yang turut disumbang oleh sesuatu program selain agenda utamanya.'],
    ['Nexus Produktiviti', '14 kumpulan industri (contohnya E&E, Pelancongan, Agro-makanan) yang menjadi tumpuan peningkatan produktiviti.'],
    ['Kluster negeri', 'Kumpulan negeri mengikut tahap ekonomi: Peneraju (paling maju), Pertengahan dan Pengukuhan (perlu diperkukuh asasnya).'],
    ['EPI dan DMI', 'Dua indeks untuk mengelaskan negeri: EPI mengukur kekuatan ekonomi & produktiviti; DMI mengukur kedalaman dan kematangan industri.'],
    ['Sektor Lonjakan / Pengupayaan', 'Lonjakan = sektor yang boleh melonjakkan produktiviti negeri; Pengupayaan = sektor sokongan yang perlu diperkukuh.'],
    ['Peneraju / Rakan pelaksana', 'Peneraju ialah agensi yang bertanggungjawab utama; rakan pelaksana membantu melaksanakan.'],
    ['Urus setia', 'Pihak yang menyelaras, mengumpul laporan dan memantau kemajuan (di peringkat nasional: MPC).'],
    ['Pegawai penghubung', 'Pegawai yang dinamakan oleh setiap kementerian/agensi untuk berhubung dengan urus setia.'],
    ['Eskalasi / Dinaikkan', 'Membawa sesuatu isu kepada pihak lebih tinggi untuk keputusan: Negeri → Sektoral → Nasional (MPN).'],
    ['Pemecut 100 hari', 'Pelan pemulihan intensif selama 100 hari bagi sektor atau inisiatif yang ketinggalan (berdasarkan amalan pengurusan prestasi antarabangsa).'],
    ['Batu tanda (milestone)', 'Peristiwa penting dalam jadual inisiatif, contohnya “pelantikan vendor” atau “pelancaran program”.'],
    ['Bajet telah digunakan', 'Peratus peruntukan yang telah dibelanjakan. Dibandingkan dengan tempoh yang telah berlalu untuk mengesan perbelanjaan terlalu perlahan.'],
    ['IMPAK / HASIL / OUTPUT', 'Tiga peringkat ukuran: OUTPUT = apa yang dilaksanakan (cth. syarikat dibantu); HASIL = perubahan dalam sektor; IMPAK = kesan kepada negara/negeri.'],
    ['Produktiviti buruh', 'Nilai yang dihasilkan oleh seorang pekerja dalam setahun (KDNK dibahagi bilangan pekerja).'],
    ['Nilai ditambah', 'Nilai jualan tolak kos bahan dan perkhidmatan yang dibeli – iaitu nilai sebenar yang dicipta.'],
    ['Penilaian impak', 'Kajian untuk memastikan sama ada peningkatan berlaku kerana program, bukan faktor lain.'],
    ['Pulangan setiap RM1', 'Anggaran manfaat ekonomi bagi setiap RM1 yang dibelanjakan untuk program.'],
    ['5 Kriteria Impak', 'Cara memberi markah kepada cadangan: A kesan langsung (35%), B skala (25%), C limpahan (20%), D kebolehlaksanaan (10%), E kebolehukuran (10%).'],
    ['Tahap yakin', 'Sejauh mana semakan automatik yakin angka yang dihantar adalah lengkap dan munasabah. Rendah = perlu disemak manusia.'],
    ['GenAI', 'Kecerdasan buatan yang boleh membaca dan menulis teks – digunakan untuk merumus laporan dan menjawab soalan.'],
    ['Suku tahun (Q1–Q4)', 'Tempoh tiga bulan. Contoh: 2026-Q3 = Julai hingga September 2026.'],
    ['Kumulatif', 'Angka yang dicampur dari awal (contohnya jumlah syarikat dibantu sejak program bermula).'],
    ['PMKS', 'Perusahaan Mikro, Kecil dan Sederhana.'],
    ['RMKe-13', 'Rancangan Malaysia Ketiga Belas (2026–2030).'],
    ['MPN', 'Majlis Produktiviti Negara – badan tertinggi yang menetapkan hala tuju produktiviti.'],
    ['UPEN', 'Unit Perancang Ekonomi Negeri.'],
    ['DOSM', 'Jabatan Perangkaan Malaysia – sumber data rasmi.']
  ];

  const GL_EN = {"KPI": ["Key Performance Indicator", "framework"], "Sasaran": ["Target", "framework"], "Garis dasar": ["Baseline", "framework"], "Sasaran setakat ini": ["Planned-to-date target", "initiatives"], "Kemajuan vs sasaran": ["Progress vs plan", "dashboard"], "Mengikut sasaran / Berisiko / Ketinggalan": ["On track / At risk / Off track (RAG)", "initiatives"], "Tahap risiko (ramalan AI)": ["AI risk score", "earlywarning"], "Peluang capai sasaran akhir": ["Probability of achieving final target", "earlywarning"], "Kajian Kerangka dan Hala Tuju Produktiviti Negara 2035": ["National Productivity Framework & Roadmap 2035 programme", "saringan"], "Teras Strategik (T1, T2, T3)": ["Strategic thrusts", "teras"], "Agenda Tindakan / Inisiatif Utama": ["Action agenda / key initiative", "kerangka"], "Program": ["Sub-initiative", "initiatives"], "Agenda sokongan": ["Supporting agenda", "teras"], "Nexus Produktiviti": ["Productivity Nexus (industry cluster)", "dashboard"], "Kluster negeri": ["State cluster", "kerangka"], "EPI dan DMI": ["Economic & Productivity Index; Depth & Maturity Index", "dashboard"], "Sektor Lonjakan / Pengupayaan": ["Leap / enabler sectors", "kerangka"], "Peneraju / Rakan pelaksana": ["Lead / implementing partner", "teras"], "Urus setia": ["Secretariat", "teras"], "Pegawai penghubung": ["Liaison officer", "teras"], "Eskalasi / Dinaikkan": ["Escalation", "notifications"], "Pemecut 100 hari": ["100-day accelerator", "performance"], "Milestone": ["Milestone", "initiatives"], "Bajet telah digunakan": ["Budget absorption", "initiatives"], "IMPAK / HASIL / OUTPUT": ["Impact / Outcome / Output", "dashboard"], "Produktiviti buruh": ["Labour productivity", "kerangka"], "Nilai ditambah": ["Value added", "impact"], "Penilaian impak": ["Impact evaluation (difference-in-differences)", "impact"], "Pulangan setiap RM1": ["Benefit–cost ratio", "impact"], "5 Kriteria Impak": ["5 impact criteria", "saringan"], "Ekstrak data AI": ["AI data extraction", "extraction"], "Tahap yakin AI": ["AI confidence score", "submissions"], "GenAI": ["Generative AI", "reports"], "Suku tahun (Q1–Q4)": ["Quarter", "submissions"], "Kumulatif": ["Cumulative", "framework"], "PMKS": ["MSMEs", "initiatives"], "RMKe-13": ["13th Malaysia Plan", "kerangka"], "MPN": ["National Productivity Council", "kerangka"], "UPEN": ["State Economic Planning Unit", "teras"], "DOSM": ["Department of Statistics Malaysia", "kerangka"]};
  const GL_PG = {"framework": "Kerangka KPI", "initiatives": "Program", "dashboard": "Utama", "earlywarning": "Amaran Awal", "saringan": "Program Produktiviti Negara", "teras": "Teras & Agensi", "kerangka": "Kerangka 2035", "notifications": "Notifikasi", "performance": "Pengurusan Prestasi", "impact": "Penilaian Impak", "extraction": "Ekstrak Data AI", "submissions": "Penghantaran", "reports": "Laporan"};
  const glCard = ([t, d]) => { const e = GL_EN[t]; return `<div class="gl${e ? ' gl-' + e[1] : ''}"><b>${U.esc(t)}</b>${e ? `<em class="gl-en">${U.esc(e[0])}</em>` : ''}<p>${U.esc(d)}</p>${e && !P.E.hidden(e[1]) ? `<a class="gl-pg" href="#${e[1]}">Digunakan di: ${GL_PG[e[1]]} →</a>` : ''}</div>`; };
  V.glosari = {
    title: 'Glosari',
    render() {
      const q = (P.app.q.g || '').toLowerCase();
      const list = P.GLOSSARY.filter(([t, d]) => !q || (t + ' ' + d + ' ' + (GL_EN[t] || [''])[0]).toLowerCase().includes(q));
      return `<div class="page-h"><div><h1>Glosari – maksud istilah</h1><p class="muted">Penerangan ringkas istilah yang digunakan dalam sistem ini, dengan padanan Bahasa Inggeris dan pautan ke halaman berkaitan.</p></div></div>
        <div class="tour-card"><div><b>Baru menggunakan sistem ini?</b><p class="small">Ikuti lawatan berpandu 4 langkah (30 saat) untuk laman utama.</p></div><button class="btn primary" data-a="tour-start">▶ Mulakan lawatan berpandu</button></div>
        <div class="row mb"><input data-input="gsearch" placeholder="Cari istilah (BM atau English)…" aria-label="Cari istilah" value="${U.esc(P.app.q.g || '')}" style="min-width:320px"></div>
        <div class="gloss" id="gloss">${list.map(glCard).join('') || H.empty('Tiada padanan')}</div>`;
    }
  };
  A.gsearch = (d, el) => {
    P.app.q.g = el.value; const q = el.value.toLowerCase();
    document.getElementById('gloss').innerHTML = P.GLOSSARY.filter(([t, x]) => !q || (t + ' ' + x + ' ' + (GL_EN[t] || [''])[0]).toLowerCase().includes(q)).map(glCard).join('') || H.empty('Tiada padanan');
  };

  // Kotak "Apa halaman ini?" – boleh ditutup
  const closed = (() => { try { return JSON.parse(localStorage.getItem('mpb-help-closed') || '{}'); } catch (e) { return {}; } })();
  P.helpBox = route => {
    const h = P.HELP[route]; if (!h) return '';
    return `<details class="explain" ${(closed[route] ?? (route === 'dashboard' || innerWidth <= 820)) ? '' : 'open'} data-route="${route}"><summary>💡 Apa halaman ini?</summary><p>${h[0]}</p>${h[1].length ? `<ul>${h[1].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<div class="row">${route === 'glosari' ? '' : '<a href="#glosari" class="small">Lihat maksud istilah (Glosari) →</a>'}${route === 'dashboard' ? '<button class="btn xs" data-a="tour-start">▶ Lawatan berpandu</button>' : ''}</div></details>`;
  };
  document.addEventListener('toggle', e => {
    const d = e.target; if (!d.classList || !d.classList.contains('explain')) return;
    closed[d.dataset.route] = !d.open; try { localStorage.setItem('mpb-help-closed', JSON.stringify(closed)); } catch (er) { }
  }, true);
})(window.PULSE);

/* ---------- Lawatan berpandu (guided tour) ---------- */
(function (P) {
  const U = P.U, A = P.A;
  const STEPS = [
    ['.ut-strip', 'Selamat datang ke Utama', 'Lima kotak di atas menjawab: <b>berapa laporan diterima, berapa lewat, berapa KPI perlu perhatian dan berapa bajet dibelanjakan</b> bagi tempoh laporan semasa.'],
    ['.ut-todo', 'Perlu tindakan', 'Pegawai atasan nampak <b>program yang laporannya belum diterima</b>; pemilik program nampak <b>laporan yang perlu dihantar</b>.'],
    ['.ut-g3', 'Tiga teras', 'Purata pencapaian KPI bagi setiap teras. Klik untuk membuka <b>Struktur</b>.'],
    ['[data-a="xlsx-all"]', 'Muat turun Excel', 'Muat turun semua data dalam skop anda. <b>Setiap muat turun direkod</b> dalam log audit.']
  ];
  let k = 0;
  const box = () => document.getElementById('tour') || (() => { const d = document.createElement('div'); d.id = 'tour'; d.innerHTML = '<div class="t-hole"></div><div class="t-pop" role="dialog" aria-live="polite"></div>'; document.body.appendChild(d); return d; })();
  const show = () => {
    const [sel, title, txt] = STEPS[k], el = document.querySelector(sel);
    if (!el) { k < STEPS.length - 1 ? (k++, show()) : end(); return; }
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect(), d = box(), hole = d.querySelector('.t-hole'), pop = d.querySelector('.t-pop');
    Object.assign(hole.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    pop.innerHTML = `<small>Langkah ${k + 1} daripada ${STEPS.length}</small><b>${title}</b><p>${txt}</p><div class="row"><button class="btn ghost" data-a="tour-end">Tutup</button>${k ? '<button class="btn" data-a="tour-prev">← Sebelum</button>' : ''}<button class="btn primary" data-a="${k === STEPS.length - 1 ? 'tour-end' : 'tour-next'}">${k === STEPS.length - 1 ? 'Selesai ✓' : 'Seterusnya →'}</button></div>`;
    const below = r.bottom + 220 < innerHeight, pw = Math.min(360, innerWidth - 24);
    Object.assign(pop.style, { width: pw + 'px', left: U.clamp(r.left, 12, innerWidth - pw - 12) + 'px', top: (below ? r.bottom + 14 : Math.max(12, r.top - 200)) + 'px' });
    pop.querySelector('.btn.primary').focus();
  };
  const end = () => { const d = document.getElementById('tour'); if (d) d.remove(); try { localStorage.setItem('mpb-tour-done', '1'); } catch (e) { } };
  // Butang ? di header: penerangan halaman semasa (dahulu kotak "Apa halaman ini?" di setiap halaman) + lawatan berpandu
  A['page-help'] = () => {
    const route = P.app.route in P.HELP ? P.app.route : 'dashboard', h = P.HELP[route] || ['', []];
    P.H.modal('Apa halaman ini?', `<p>${h[0]}</p>${h[1].length ? `<ul>${h[1].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="small"><a href="#glosari" onclick="PULSE.H.close()">Lihat maksud istilah (Glosari) →</a></p>`,
      [{ label: 'Tutup', cls: 'ghost', on: () => P.H.close() }, { label: 'Lawatan berpandu (1 minit)', cls: 'primary', on: () => { P.H.close(); A['tour-start'](); } }]);
  };
  A['tour-start'] = () => { if (P.app.route !== 'dashboard') { location.hash = '#dashboard'; setTimeout(() => { k = 0; show(); }, 400); return; } k = 0; show(); };
  A['tour-next'] = () => { k++; show(); };
  A['tour-prev'] = () => { k = Math.max(0, k - 1); show(); };
  A['tour-end'] = end;
  addEventListener('resize', () => { if (document.getElementById('tour')) show(); });
  addEventListener('hashchange', () => { const d = document.getElementById('tour'); if (d) d.remove(); });
  // Lawatan tidak lagi bermula sendiri: pada lawatan pertama kad aluan sudah
  // menawarkan butang "Lawatan berpandu"; dua tetingkap serentak mengelirukan.
})(window.PULSE);
