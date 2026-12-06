/* =====================================================================
   Halatuju 2035 · Sistem Pemantauan & Penilaian (AI)
   CONFIGURATION FILE  — edit this file to load the official programme
   sectors and sectoral initiatives.
   ===================================================================== */
window.PULSE = window.PULSE || {};

PULSE.CONFIG = {
  appName: 'Halatuju 2035',
  fullName: 'Sistem Pemantauan & Penilaian',
  progName: 'Kajian Kerangka dan Hala Tuju Produktiviti Negara 2035',
  progShort: 'Hala Tuju Produktiviti Negara 2035',
  org: 'Malaysia Productivity Corporation (MPC) · SPPE',

  // [TO CONFIRM] implementation horizon (quarters)
  blueprintStart: '2026-Q1',
  blueprintEnd: '2030-Q4',   // RMK13; roadmap trajectory continues to 2035

  // Browser storage key (bump the version to force a fresh load)
  storageKey: 'mpb-pulse-v8',

  /* -------------------------------------------------------------------
     LOG MASUK — Microsoft Entra ID (Azure AD)
     enabled: false → mod demo (tiada log masuk, penukar peranan aktif)
     enabled: true  → wajib log masuk; peranan daripada App roles Entra ID
     Langkah persediaan penuh: docs/AZURE-LOGIN.md
     ------------------------------------------------------------------- */
  AUTH: {
    enabled: true,
    tenantId: '704bb254-aa81-4863-9455-39c9fbc01cac',   // Directory (tenant) ID – mpc.gov.my
    clientId: '22cef5d3-c589-4fac-94a5-f9b5a6e911a3',   // Application (client) ID – Halatuju 2035
    redirectUri: '',          // kosong = alamat laman semasa, cth. https://sppe-prisma.pages.dev/
    postLogoutRedirectUri: '',
    rolePrefix: 'Halatuju 2035.',    // awalan pilihan; Value boleh ditulis terus, cth. Admin, SectorOwner.N01
    // Peranan bagi akaun MPC yang tidak diberi sebarang peranan di Azure.
    // 'Viewer' = semua staf boleh membaca. Kosongkan ('') untuk menyekat mereka.
    // (Azure: Enterprise applications › Halatuju 2035 › Properties › Assignment required = No)
    defaultRole: 'Viewer'
  },

  /* -------------------------------------------------------------------
     SECTORS  — PLACEHOLDERS
     Replace with the official programme sectors.
       id        : short code used everywhere (keep stable)
       name      : sector name
       msic      : MSIC 2008 section/division codes
       owner     : accountable Sector Owner (UAE model: one owner per pillar)
       baseline  : sector labour-productivity growth baseline (% y-o-y)
       target    : sector target (% y-o-y)
     ------------------------------------------------------------------- */
  SECTORS: [   // 14 Productivity Nexus (Laporan Interim, slaid 18 nota kaki). Owners, MSIC, baselines & targets = [to be confirmed]
    { id: 'N01', name: 'Agro-makanan', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Agro-makanan]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#2f8f86' },
    { id: 'N02', name: 'Automotif', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Automotif]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#2563eb' },
    { id: 'N03', name: 'Farmaseutikal', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Farmaseutikal]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#7c3aed' },
    { id: 'N04', name: 'Perkhidmatan Profesional', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Perkhidmatan Profesional]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#0891b2' },
    { id: 'N05', name: 'Pembinaan & Alam Bina', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Pembinaan & Alam Bina]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#a16207' },
    { id: 'N06', name: 'Logistik', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Logistik]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#ea580c' },
    { id: 'N07', name: 'Pelancongan', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Pelancongan]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#db2777' },
    { id: 'N08', name: 'Jentera & Peralatan (M&E)', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Jentera & Peralatan (M&E)]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#475569' },
    { id: 'N09', name: 'Penjagaan Kesihatan Swasta', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Penjagaan Kesihatan Swasta]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#16a34a' },
    { id: 'N10', name: 'Kimia & Produk Kimia', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Kimia & Produk Kimia]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#9333ea' },
    { id: 'N11', name: 'Elektrikal & Elektronik (E&E)', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Elektrikal & Elektronik (E&E)]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#0d9488' },
    { id: 'N12', name: 'Digital', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Digital]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#4f46e5' },
    { id: 'N13', name: 'Peruncitan & Makanan dan Minuman', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Peruncitan & Makanan dan Minuman]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#c2410c' },
    { id: 'N14', name: 'Aeroangkasa', msic: '[MSIC]', owner: '[Kementerian peneraju / Nexus Aeroangkasa]', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#1e3a8a' }
  ],

  /* -------------------------------------------------------------------
     SECTORAL INITIATIVES — PLACEHOLDERS
     Leave EMPTY to run the system with demo data.
     When the official list is ready, fill it in like the example below,
     OR use  Kerangka KPI > Import CSV  (template in /templates),
     OR add them one by one in the UI.

     Example:
     {
       id: 'S1-I01', sectorId: 'S1',
       name: 'Name of sectoral initiative',
       leadAgency: 'Lead ministry / agency', coAgencies: 'Agency A, Agency B',
       owner: 'Initiative owner name', ownerEmail: 'owner@agency.gov.my',
       director: 'Director of lead agency',
       budget: 50000000, spent: 0,
       start: '2026-01-01', end: '2028-12-31', status: 'Active',
       description: 'Objective and scope',
       states: ['SGR', 'JHR'],            // implementation locations (state codes – see STATES)
       milestones: [ { name: 'Milestone 1', due: '2026-06-30' } ],
       kpis: [
         { id: 'S1-I01-K1', name: 'Firms assisted', type: 'Output', unit: 'firma',
           baseline: 0, target: 500, direction: 'up', cumulative: true, source: 'Lead agency' }
       ]
     }
     ------------------------------------------------------------------- */
  INITIATIVES: [],

  /* -------------------------------------------------------------------
     HALAMAN MENGIKUT PERANAN (pilihan)
     Senaraikan halaman yang hendak DIHADKAN dan peranan yang boleh
     membukanya. Halaman yang tiada dalam senarai = semua peranan boleh buka.
     Peranan: 'SPPE Admin','KP','Secretariat','Director','State','Viewer'
     Contoh:  submissions: ['SPPE Admin', 'Secretariat', 'State'],
     ------------------------------------------------------------------- */
  PAGE_ACCESS: {
    // Pemerhati (semua staf MPC) tidak melihat halaman dalaman ini:
    submissions:  ['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State'],  // angka agensi belum disemak
    notifications:['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State'],  // nama, e-mel, eskalasi
    earlywarning: ['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State'],  // skor risiko dalaman
    performance:  ['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State'],  // kedudukan sektor, kad skor
    saringan:     ['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State']   // cadangan & markah belum diputuskan
  },

  // Default system settings (editable in Admin > Settings)
  DEFAULT_SETTINGS: {
    green: 90,                 // ≥ 90% of planned path = On track
    amber: 70,                 // ≥ 70% = At risk, below = Off track
    dueDaysAfterQuarter: 30,   // reporting deadline after quarter end
    reminderDays: [28, 14, 7, 1],  // reminders before deadline (first one when the quarter's reporting opens)
    escalateDirectorDays: 7,   // overdue → Director
    escalateTopDays: 14,       // overdue → KSU / DG
    riskAlert: 70,             // initiative early-warning alert threshold
    sectorRiskAlert: 55,       // sector risk → suggest 100-day Accelerator
    acceleratorDays: 100,
    aiEndpoint: '',            // e.g. http://localhost:8080/api/ai   (LLM proxy, see /server)
    notifyEndpoint: '',        // e.g. http://localhost:8080/api/notify (email / Teams / WhatsApp)
    reportLang: 'BM'
  },

  // Malaysian states & federal territories (codes match js/malaysia-map.js)
  /* Pejabat MPC → negeri (disahkan pemilik 3 Dis 2026). HQ merangkumi Wilayah Tengah.
     Labuan & Putrajaya dikecualikan. Ubah di sini sahaja – Utama, Struktur › Negeri, skop log masuk
     (Office.<kod>) dan pelayan (functions/api/state.js › PEJABAT) mesti sama. */
  PEJABAT: [['HQ', 'MPC HQ (Wilayah Tengah)', ['KUL', 'SGR', 'NSN']], ['SRO', 'MPC SRO (Selatan)', ['JHR', 'MLK']], ['NRO', 'MPC NRO (Utara)', ['PLS', 'KDH', 'PNG', 'PRK']],
    ['SWK', 'MPC Sarawak', ['SWK']], ['TRG', 'MPC Terengganu', ['TRG']], ['KTN', 'MPC Kelantan', ['KTN']], ['PHG', 'MPC Pahang', ['PHG']], ['SBH', 'MPC Sabah', ['SBH']]],
  STATES: [
    ['JHR', 'Johor'], ['KDH', 'Kedah'], ['KTN', 'Kelantan'], ['MLK', 'Melaka'], ['NSN', 'Negeri Sembilan'], ['PHG', 'Pahang'],
    ['PRK', 'Perak'], ['PLS', 'Perlis'], ['PNG', 'Pulau Pinang'], ['SBH', 'Sabah'], ['SWK', 'Sarawak'], ['SGR', 'Selangor'],
    ['TRG', 'Terengganu'], ['KUL', 'WP Kuala Lumpur'], ['LBN', 'WP Labuan'], ['PJY', 'WP Putrajaya']
  ],

  KPI_TYPES: ['Input', 'Output', 'Outcome', 'Impact'],
  KPI_TIER: { Impact: 'IMPAK', Outcome: 'HASIL', Output: 'OUTPUT', Input: 'INPUT' },   // KPI tiga peringkat (slaid 14)

  /* =================================================================
     KERANGKA PRODUKTIVITI NASIONAL (Laporan Interim JK Pemandu, 16 Okt 2026)
     ================================================================= */
  FRAMEWORK: {
    aspiration: 'Malaysia mencapai tahap produktiviti setanding negara maju terpilih',
    outcomes: ['Meningkatkan produktiviti dan daya saing negara bagi memacu pertumbuhan ekonomi mampan dan kesejahteraan rakyat',
      'Meningkatkan produktiviti negeri bagi mengurangkan jurang produktiviti antara negeri'],
    pemacu: [
      { id: 'T1', name: 'Peningkatan Keupayaan Produktif Firma dan Tenaga Kerja', color: '#E30613', agenda: [
        ['1.1', 'Pemantapan pengurusan dan kecekapan operasi firma'], ['1.2', 'Percepatan penerimagunaan digital, AI, automasi dan inovasi'],
        ['1.3', 'Pengukuhan bakat masa hadapan, reka bentuk kerja dan upah berasaskan produktiviti'], ['1.4', 'Pengukuhan produktiviti hijau dan daya tahan firma'],
        ['1.5', 'Peralihan tenaga kerja kepada aktiviti bernilai tambah tinggi']] },
      { id: 'T2', name: 'Peningkatan Peluang Pasaran dan Pengembangan Firma', color: '#141414', agenda: [
        ['2.1', 'Penskalaan firma produktif dan peluasan akses pasaran'], ['2.2', 'Pengukuhan pembangunan pembekal dan limpahan produktiviti rantaian nilai'],
        ['2.3', 'Pengukuhan penghiliran dan pengekalan nilai domestik'], ['2.4', 'Pengukuhan penyebaran teknologi dan amalan produktif kepada PMKS'],
        ['2.5', 'Pemerkasaan pengkomersialan penyelidikan dan pemindahan teknologi']] },
      { id: 'T3', name: 'Peningkatan Persekitaran Persaingan Sihat dan Institusi Berkesan', color: '#71717A', agenda: [
        ['3.1', 'Reformasi kawal selia, pengukuhan persaingan dan pemudahcaraan perniagaan'], ['3.2', 'Pemudahcaraan pembiayaan dan pelaburan produktif'],
        ['3.3', 'Pengukuhan infrastruktur dan keterhubungan ekonomi'], ['3.4', 'Pemerkasaan kerajaan digital dan produktiviti perkhidmatan awam'],
        ['3.5', 'Pemantapan integriti, ketelusan dan kebolehramalan dasar']] }
    ],
    steps: [
      ['Klasifikasi Kluster Negeri', 'Apakah kedudukan dan corak struktur ekonomi negeri?', 'Tiga kluster negeri dengan arah intervensi tersendiri'],
      ['Penentuan Sektor Fokus', 'Sektor manakah yang menaikkan siling dan lantai produktiviti?', 'Sektor Lonjakan dan Sektor Pengupayaan setiap negeri'],
      ['Diagnosis Kekangan', 'Apakah kekangan yang paling mengikat bagi sektor fokus?', '1–2 kekangan utama (T1/T2/T3) bagi setiap sektor fokus'],
      ['Padanan Teras dan Inisiatif', 'Inisiatif manakah yang paling berkesan meleraikannya?', 'Pelan Tindakan Sektor Fokus Negeri'],
      ['Pelaksanaan dan Pemantauan', 'Adakah produktiviti meningkat seperti yang disasarkan?', 'Laporan kemajuan tahunan dan pelan yang dikemas kini']
    ],
    governance: [
      ['Nasional', 'Hala tuju dasar, data dan penyelarasan rentas kementerian', 'Majlis Produktiviti Negara (MPN); Kementerian Ekonomi (pemilik dasar); MPC (urus setia, M&E); DOSM (data)', 'Meluluskan sasaran, klasifikasi kluster dan piawaian KPI; memperakukan pelan negeri; menyelesaikan isu eskalasi rentas kementerian'],
      ['Sektoral', 'Agenda sektor dan rantaian nilai merentas negeri', 'Kementerian peneraju sektor (cth. MITI, KPKM, MOTAC) bersama Nexus Produktiviti', 'Menyelaraskan sektor fokus merentas negeri; memiliki inisiatif dan mereka bentuk program sektor; menghubungkan rantaian nilai'],
      ['Negeri', 'Sektor lonjakan, pengupayaan dan intervensi mengikut kluster', 'Kerajaan negeri dan UPEN; Platform Sektor Fokus Negeri', 'Memilih sektor fokus dan inisiatif keutamaan; memiliki pelan tindakan; memperuntukkan sumber dan mengemukakan isu di luar bidang kuasa']
    ],
    phases: [['2026–2027', 'Pembangunan dan rintis', 'Pelan hala tuju, garis dasar, KPI dan agensi peneraju; inisiatif berimpak segera; rintis sektor dan negeri'],
      ['2028–2030', 'Peluasan', 'Peluasan ke semua negeri; pengukuhan rantaian nilai; penilaian impak pada 2030'],
      ['2031–2035', 'Institusionalisasi', 'Pengukuhan institusi; pembiayaan berterusan; penilaian akhir pada 2035']],
    risks: [['Kelewatan data sektor dan negeri', 'Perkongsian data DOSM–MPC; tinjauan firma'], ['Kapasiti UPEN tidak seragam', 'Pasukan teknikal MPC–UPEN'],
      ['Tumpuan tersebar dan inisiatif bertindih', 'Had bilangan sektor fokus; semakan portfolio tahunan'], ['Kekangan di luar bidang kuasa negeri', 'Diangkat kepada MPN']],
    benchmarks: [['01', 'Sektor fokus mengikut kekuatan negeri', 'UK', 'Tinggi'], ['02', 'Kluster industri dengan firma peneraju', 'Korea', 'Tinggi'], ['03', 'Sokongan firma berasaskan pertumbuhan', 'Singapura', 'Tinggi'],
      ['04', 'Pekerja asing & automasi berfasa', 'Singapura', 'Tinggi'], ['05', 'Latihan semula pertengahan kerjaya', 'Singapura', 'Tinggi'], ['06', 'Khidmat nasihat digital PMKS', 'Jerman', 'Quick win'],
      ['07', 'Data produktiviti negeri & sektor', 'UK', 'Quick win'], ['08', 'Peta kemahiran khusus sektor', 'Singapura', 'Quick win']],
    // Trajektori produktiviti buruh (RM per pekerja) – slaid 13
    trajectory: { years: [2016, 2021, 2025, 2030, 2035], actual: [72500, 93200, 104600, null, null],
      target: [null, null, 104600, 129200, 149300], bau: [null, null, 104600, 116300, 125300], stress: [null, null, 104600, 106000, 113300] },
    growth: { actual: 3.3, period: '2021–2025', basis: 'harga malar 2015 (sahkan dengan DOSM)', src: 'DOSM – Prestasi Produktiviti Malaysia; Laporan Interim JK Pemandu (16 Okt 2026)' },
    sources: [['DOSM (produktiviti negara & negeri)', '2025', '16 Okt 2026'], ['Laporan agensi (KPI)', 'suku semasa', null], ['Penilaian impak', 'mengikut kalendar', null]],
    impactKpi: { baseline: '2.2% setahun (2015–2025)', target: '3.6% setahun (RMK13: 2026–2030) · 4.0% (2031–2035)' },
    nexusGap: { y2017: [74045, 103955], y2025: [89639, 119298] }   // Nexus vs bukan Nexus (RM/pekerja)
  },
  // Sasaran produktiviti MPB 2.0 (Kajian Kerangka) – setiap KPI program mesti menyatakan metrik yang digerakkan
  // dan (bagi KPI hasil/impak) anggaran sumbangannya kepada pertumbuhan produktiviti buruh negara
  // Perpustakaan KPI cadangan (borang Aktiviti → "KPI"), dikumpul mengikut Agenda MPB x.y
  // out: agenda → [[nama, unit, sasaran contoh, metrik], …] · hasil: agenda → [nama, unit, garis dasar, sasaran, arah, sumber, metrik]
  KPI_LIB: {
    out: {
      '1.1': [
        ['PMKS melaksanakan projek Lean dengan penjimatan terukur', 'syarikat', 600, 'KOS'],
        ['Firma memperoleh pensijilan sistem pengurusan', 'syarikat', 300, 'KOS'],
        ['Pemilik/eksekutif PMKS tamat program kepimpinan produktiviti', 'orang', 2000, 'KOS'],
        ['Firma menjalani diagnostik dan menerima laporan penanda aras', 'syarikat', 1500, 'KOS'],
        ['Kilang mencapai pengurangan pembaziran sekurang-kurangnya 15%', 'kilang', 150, 'KOS']
      ],
      '1.2': [
        ['Firma menyiapkan penilaian kesediaan dan pelan transformasi digital', 'syarikat', 1200, 'TEK'],
        ['Projek automasi siap dilaksana dengan geran padanan', 'projek', 400, 'TEK'],
        ['Firma melaksanakan sekurang-kurangnya satu kes guna AI dalam operasi', 'syarikat', 500, 'TEK'],
        ['Pusat demonstrasi beroperasi', 'pusat', 6, 'TEK'],
        ['PMKS memfailkan permohonan harta intelek pertama', 'syarikat', 250, 'TEK']
      ],
      '1.3': [
        ['Pekerja tamat latihan semula bersijil', 'orang', 20000, 'BKT'],
        ['Syarikat melaksanakan sistem upah berasaskan produktiviti', 'syarikat', 800, 'BKT'],
        ['Majikan melaksanakan reka bentuk semula kerja atau aturan kerja fleksibel', 'syarikat', 300, 'BKT'],
        ['Graduan/pelatih TVET ditempatkan dalam pekerjaan berkaitan bidang', 'orang', 5000, 'BKT'],
        ['Pekerja memperoleh sijil kemahiran digital diiktiraf', 'orang', 15000, 'BKT']
      ],
      '1.4': [
        ['Firma melaksanakan langkah kecekapan tenaga selepas audit', 'syarikat', 400, 'KOS'],
        ['PMKS menerbitkan laporan atau penilaian ESG pertama', 'syarikat', 700, 'KOS'],
        ['Firma melaksanakan projek guna semula/kitar semula sisa industri', 'syarikat', 200, 'KOS'],
        ['Firma mempunyai pelan kesinambungan perniagaan yang diuji', 'syarikat', 500, 'KOS'],
        ['Produk memperoleh pensijilan hijau', 'produk', 300, 'KOS']
      ],
      '1.5': [
        ['Pengurangan pekerja asing berkemahiran rendah di firma peserta', 'orang', 5000, 'BKT'],
        ['Pekerja beralih ke jawatan berkemahiran tinggi', 'orang', 4000, 'BKT'],
        ['Wanita dan belia ditempatkan dalam pekerjaan bernilai tinggi', 'orang', 6000, 'BKT'],
        ['Pencari kerja dipadankan merentas sektor/negeri', 'orang', 8000, 'BKT'],
        ['Pekerja gig didaftarkan dalam skim perlindungan dan latihan', 'orang', 50000, 'BKT']
      ],
      '2.1': [
        ['Firma berpotensi tinggi menamatkan program pecutan', 'syarikat', 300, 'PSR'],
        ['PMKS membuat eksport pertama', 'syarikat', 600, 'PSR'],
        ['PMKS menjual di platform e-dagang rentas sempadan', 'syarikat', 2000, 'PSR'],
        ['Firma memperoleh pensijilan standard pasaran sasaran', 'syarikat', 400, 'PSR'],
        ['Nilai jualan dimeterai melalui pemadanan perniagaan', 'RM juta', 800, 'PSR']
      ],
      '2.2': [
        ['Vendor tempatan menamatkan program pembangunan vendor', 'syarikat', 250, 'PSR'],
        ['PMKS memperoleh kontrak pertama dengan MNC', 'syarikat', 200, 'PSR'],
        ['Pembekal menerima pemindahan amalan produktiviti daripada firma peneraju', 'syarikat', 300, 'PSR'],
        ['Kluster industri aktif dengan pelan tindakan bersama', 'kluster', 8, 'PSR'],
        ['Rantaian nilai sektor fokus dipetakan dengan pelan pengukuhan', 'sektor', 10, 'PSR']
      ],
      '2.3': [
        ['Projek penghiliran agro-komoditi baharu beroperasi', 'projek', 40, 'PSR'],
        ['Projek pemprosesan mineral hiliran diluluskan', 'projek', 10, 'PSR'],
        ['Peratus nilai perolehan kerajaan kepada pembekal tempatan', '%', 70, 'PSR'],
        ['Produk baharu bernilai tambah tinggi dilancarkan ke pasaran', 'produk', 120, 'PSR'],
        ['Pelaburan hiliran petrokimia/bio direalisasikan', 'RM juta', 2000, 'PSR']
      ],
      '2.4': [
        ['PMKS menerima khidmat nasihat dan melaksanakan cadangan', 'syarikat', 3000, 'TEK'],
        ['Pusat penyebaran teknologi serantau beroperasi', 'pusat', 5, 'TEK'],
        ['Ahli aktif komuniti amalan produktiviti', 'orang', 3000, 'TEK'],
        ['PMKS melanggan pakej teknologi mampu milik', 'syarikat', 5000, 'TEK'],
        ['PMKS dinilai untuk pengiktirafan amalan produktif', 'syarikat', 500, 'TEK']
      ],
      '2.5': [
        ['Projek R&D padanan dengan industri dimulakan', 'projek', 150, 'TEK'],
        ['Teknologi IPT dikomersialkan', 'teknologi', 80, 'TEK'],
        ['Perjanjian pelesenan teknologi ditandatangani', 'perjanjian', 100, 'TEK'],
        ['Pusat kecemerlangan dengan dana industri beroperasi', 'pusat', 6, 'TEK'],
        ['Projek pembuktian konsep dibiayai dan disiapkan', 'projek', 120, 'TEK']
      ],
      '3.1': [
        ['Cadangan peraturan baharu melalui penilaian impak peraturan', 'peraturan', 150, 'KWS'],
        ['Proses perniagaan dipermudah atau dimansuhkan', 'proses', 300, 'KWS'],
        ['Lesen/permit perniagaan diproses sepenuhnya dalam talian', 'jenis lesen', 120, 'KWS'],
        ['Kajian pasaran dan advokasi persaingan diselesaikan', 'kajian', 12, 'KWS'],
        ['Penambahbaikan reformasi perniagaan dilaksanakan', 'reformasi', 40, 'KWS']
      ],
      '3.2': [
        ['Nilai pembiayaan automasi diluluskan kepada PMKS', 'RM juta', 1500, 'PLB'],
        ['Projek pelaburan diluluskan dengan syarat KPI produktiviti', 'projek', 200, 'PLB'],
        ['PMKS memperoleh pembiayaan alternatif', 'syarikat', 3000, 'PLB'],
        ['Nilai pembiayaan hijau diluluskan', 'RM juta', 1000, 'PLB'],
        ['Pelaburan berkualiti tinggi diluluskan dalam sektor fokus', 'RM juta', 20000, 'PLB']
      ],
      '3.3': [
        ['Kawasan perindustrian dengan liputan gentian optik', 'kawasan', 150, 'SKL'],
        ['Proses pelepasan kargo didigitalkan sepenuhnya', 'proses', 25, 'SKL'],
        ['Taman perindustrian dinaik taraf kepada taman pintar', 'taman', 10, 'SKL'],
        ['Kawasan industri dengan bekalan utiliti dinaik taraf', 'kawasan', 30, 'SKL'],
        ['Panjang jalan penghubung luar bandar dinaik taraf', 'km', 500, 'SKL']
      ],
      '3.4': [
        ['Perkhidmatan kerajaan didigitalkan hujung ke hujung', 'perkhidmatan', 200, 'KWS'],
        ['Agensi berkongsi data melalui platform bersepadu', 'agensi', 80, 'KWS'],
        ['Agensi diukur dengan indeks produktiviti sektor awam', 'agensi', 60, 'KWS'],
        ['Proses perkhidmatan awam dipermudah', 'proses', 250, 'KWS'],
        ['Penjawat awam memperoleh sijil kompetensi digital', 'orang', 30000, 'KWS']
      ],
      '3.5': [
        ['Intervensi dasar berasaskan Behavioural Insights diuji', 'intervensi', 25, 'KWS'],
        ['Peratus nilai perolehan diterbitkan dalam portal terbuka', '%', 90, 'KWS'],
        ['Cadangan peraturan melalui konsultasi awam dalam talian', 'peraturan', 200, 'KWS'],
        ['Penilaian impak dasar diterbitkan', 'laporan', 20, 'KWS'],
        ['Peraturan baharu diumumkan sekurang-kurangnya 6 bulan sebelum berkuat kuasa', '%', 80, 'KWS']
      ]
    },
    hasil: {
      '1.1': ['Peningkatan nilai ditambah per pekerja firma peserta', '%', 0, 10, 'up', 'Tinjauan firma MPC (sebelum/selepas)', 'NTP'],
      '1.2': ['Peningkatan produktiviti buruh firma yang menerima pakai teknologi', '%', 0, 15, 'up', 'Tinjauan firma MPC; data DOSM', 'PPB'],
      '1.3': ['Peningkatan purata gaji bulanan pekerja yang dilatih', '%', 0, 8, 'up', 'Data gaji PERKESO / majikan', 'BKT'],
      '1.4': ['Pengurangan intensiti tenaga (kWj per RM1,000 output) firma peserta', '%', 0, 12, 'down', 'Audit tenaga; bil utiliti firma', 'KOS'],
      '1.5': ['Peratus peserta yang beralih ke pekerjaan berkemahiran tinggi/sederhana dalam 12 bulan', '%', 0, 30, 'up', 'Data PERKESO; jejakan peserta', 'BKT'],
      '2.1': ['Peningkatan nilai jualan eksport firma peserta', '%', 0, 20, 'up', 'Data MATRADE / JKDM', 'PSR'],
      '2.2': ['Nilai kontrak baharu pembekal tempatan dengan firma peneraju', 'RM juta', 0, 500, 'up', 'Laporan firma peneraju', 'PSR'],
      '2.3': ['Peningkatan nilai ditambah domestik rantaian penghiliran sasaran', '%', 0, 10, 'up', 'DOSM – Jadual Input-Output', 'NTP'],
      '2.4': ['Peningkatan produktiviti buruh PMKS yang menerima khidmat', '%', 0, 8, 'up', 'Tinjauan firma MPC', 'PPB'],
      '2.5': ['Nilai jualan produk/teknologi yang dikomersialkan', 'RM juta', 0, 50, 'up', 'Laporan IPT / pemegang lesen', 'PSR'],
      '3.1': ['Penjimatan kos pematuhan perniagaan', 'RM juta setahun', 0, 200, 'up', 'Kajian kos pematuhan MPC', 'KOS'],
      '3.2': ['Nilai pelaburan produktif yang diluluskan melalui program', 'RM juta', 0, 1000, 'up', 'MIDA; bank pembangunan', 'PLB'],
      '3.3': ['Pengurangan masa transit kargo di koridor sasaran', '%', 0, 15, 'down', 'MOT; pengendali pelabuhan', 'KOS'],
      '3.4': ['Pengurangan masa purata urusan perkhidmatan kerajaan sasaran', '%', 0, 30, 'down', 'MAMPU; agensi pelaksana', 'KWS'],
      '3.5': ['Skor persepsi kebolehramalan dasar dalam tinjauan perniagaan', 'skor (0–100)', 55, 70, 'up', 'Tinjauan sentimen perniagaan MPC', 'KWS']
    },
    umum: [
      ['Peningkatan nilai ditambah per pekerja firma peserta', '%', 0, 10, 'up', 'Tinjauan firma MPC (sebelum/selepas)', 'NTP', 'Outcome'],
      ['Peningkatan nilai ditambah per jam bekerja firma peserta', '%', 0, 8, 'up', 'Tinjauan firma MPC', 'NTJ', 'Outcome'],
      ['Penjimatan kos operasi firma peserta', 'RM juta', 0, 20, 'up', 'Laporan firma peserta', 'KOS', 'Outcome'],
      ['Firma peserta menamatkan program', 'syarikat', 0, 100, 'up', 'Rekod program', 'SKL', 'Output'],
      ['Pekerja dilatih dan diperakui', 'orang', 0, 500, 'up', 'Rekod latihan', 'BKT', 'Output']
    ]
  },
  MPB2: {
    baseline: 2.2, rmk13: 3.6, target: 4.0, unit: '% setahun',   // 2015–2025 · 2026–2030 · 2031–2035
    objectives: [['O1', 'Produktiviti dan daya saing negara'], ['O2', 'Jurang produktiviti antara negeri']],
    levers: [
      ['NTP', 'Nilai ditambah per pekerja (RM)'], ['NTJ', 'Nilai ditambah per jam bekerja (RM)'], ['PPB', 'Pertumbuhan produktiviti buruh (%)'],
      ['TFP', 'Produktiviti faktor keseluruhan (TFP)'], ['KBS', 'Kos buruh seunit'], ['KOS', 'Penjimatan kos / masa operasi'],
      ['TEK', 'Penerimagunaan teknologi, digital & automasi'], ['BKT', 'Kemahiran, upah & peralihan tenaga kerja'],
      ['PSR', 'Jualan, eksport & akses pasaran'], ['PLB', 'Pelaburan produktif & pembiayaan'],
      ['KWS', 'Kecekapan kawal selia & perkhidmatan awam'], ['SKL', 'Skala capaian (firma / pekerja / negeri)']
    ]
  },

  // Tiga kluster negeri (slaid 17) & profil negeri (slaid 22–23). EPI = Indeks Ekonomi & Produktiviti, DMI = Indeks Kedalaman & Kematangan
  CLUSTERS: { 1: ['Peneraju', '#0f766e', 'Pendalaman nilai dan inovasi'], 2: ['Pertengahan', '#d97706', 'Pemerkasaan keupayaan dan peningkatan skala'], 3: ['Pengukuhan', '#b91c1c', 'Pengukuhan asas produktiviti'] },
  STATE_PROFILE: {
    PNG: { c: 1, epi: 91.2, dmi: 94.6, lp: 105585, cagr: 2.1 }, SGR: { c: 1, epi: 82.3, dmi: 85.4, lp: 102991, cagr: 2.8 },
    KUL: { c: 1, epi: 72.7, dmi: 73.7, lp: 100223, cagr: 2.1, note: 'termasuk W.P. Putrajaya' }, PJY: { c: 1, epi: 72.7, dmi: 73.7, lp: 100223, cagr: 2.1, note: 'dinilai bersama W.P. Kuala Lumpur' },
    NSN: { c: 2, epi: 61.2, dmi: 69.4, lp: 106401, cagr: 1.5 }, MLK: { c: 2, epi: 47.7, dmi: 63.5, lp: 109928, cagr: 1.7 }, JHR: { c: 2, epi: 51.5, dmi: 62.7, lp: 80156, cagr: 2.5 },
    KDH: { c: 2, epi: 45.4, dmi: 49.4, lp: 82215, cagr: 1.4 }, PRK: { c: 2, epi: 45.8, dmi: 48.3, lp: 87230, cagr: 1.9 }, PHG: { c: 2, epi: 52.7, dmi: 40.0, lp: 106316, cagr: 2.7 },
    TRG: { c: 2, epi: 40.4, dmi: 35.8, lp: 106815, cagr: 0.9 }, SWK: { c: 2, epi: 54.6, dmi: 23.1, lp: 129525, cagr: 0.9, note: 'Produktiviti tertinggi tetapi DMI rendah; perlombongan 21.0% KDNK' },
    SBH: { c: 3, epi: 26.2, dmi: 11.2, lp: 62070, cagr: 0.6, note: 'termasuk W.P. Labuan', focus: { lonjakan: 'Petroleum, kimia, getah dan plastik', pengupayaan: 'Pengangkutan dan logistik', kekangan: 'T3 – 3.3 infrastruktur & keterhubungan (koridor industri–pelabuhan)' } },
    LBN: { c: 3, epi: 26.2, dmi: 11.2, lp: 62070, cagr: 0.6, note: 'dinilai bersama Sabah' },
    PLS: { c: 3, epi: 8.1, dmi: 23.8, lp: 84394, cagr: -0.5, note: 'Produktiviti menguncup -0.5% setahun' }, KTN: { c: 3, epi: 20.4, dmi: 19.2, lp: 71084, cagr: 1.9 }
  },
  NATIONAL_LP_2024: 99265,
  // Bahagian KDNK setiap Nexus (0–1) daripada DOSM – isi untuk analisis sumbangan jurang yang tepat. Jika kosong, bajet digunakan sebagai pemberat.
  SECTOR_GDP_SHARE: {},
  // Konteks sektor luas (DOSM; Laporan Interim slaid 7 & 21): bahagian KDNK 2025, produktiviti RM/pekerja, jurang firma besar vs PMKS (2022)
  BROAD_SECTORS: {
    Perkhidmatan: { gdp: 59.5, lp: 99000, sme: 2.8 }, Pembuatan: { gdp: 23.0, lp: 141000, sme: 2.1 }, Perlombongan: { gdp: 5.7, lp: 1300000, sme: 11.5 },
    Pertanian: { gdp: null, lp: 57000, sme: 1.2 }, Pembinaan: { gdp: null, lp: 53000, sme: 1.5 }
  },
  NEXUS_BROAD: { N01: 'Pertanian', N02: 'Pembuatan', N03: 'Pembuatan', N04: 'Perkhidmatan', N05: 'Pembinaan', N06: 'Perkhidmatan', N07: 'Perkhidmatan', N08: 'Pembuatan', N09: 'Perkhidmatan', N10: 'Pembuatan', N11: 'Pembuatan', N12: 'Perkhidmatan', N13: 'Perkhidmatan', N14: 'Pembuatan' },

  /* -------------------------------------------------------------------
     AGENCY REGISTRY – kementerian / agensi / jabatan / negeri
     parent = ministry the agency reports to. focal = pegawai penghubung (to be named – slaid 18).
     Add or edit in the app: Teras & Agensi › + Agensi, or via CSV import (Lead_Agency / Co_Agencies).
     ------------------------------------------------------------------- */
  // 11 jenis pihak berkepentingan
  AGENCY_TYPES: ['Kementerian', 'Jabatan', 'Agensi', 'Negeri / UPEN', 'Pihak Berkuasa Tempatan', 'GLC / Bank Pembangunan', 'Syarikat Industri', 'Swasta / Persatuan Industri', 'IPT & Penyelidikan', 'NGO / Kesatuan Sekerja', 'Organisasi Antarabangsa'],
  // 108 pihak berkepentingan (+16 Kerajaan Negeri/UPEN dijana daripada STATES). Nama syarikat [contoh] ialah rekaan.
  AGENCIES: [
    { id: 'JPM', name: 'Jabatan Perdana Menteri', type: 'Kementerian' },
    { id: 'MOF', name: 'Kementerian Kewangan', type: 'Kementerian' },
    { id: 'KE', name: 'Kementerian Ekonomi', type: 'Kementerian' },
    { id: 'MITI', name: 'Kementerian Pelaburan, Perdagangan dan Industri', type: 'Kementerian' },
    { id: 'KPDN', name: 'Kementerian Perdagangan Dalam Negeri dan Kos Sara Hidup', type: 'Kementerian' },
    { id: 'KPKM', name: 'Kementerian Pertanian dan Keterjaminan Makanan', type: 'Kementerian' },
    { id: 'KPK', name: 'Kementerian Perladangan dan Komoditi', type: 'Kementerian' },
    { id: 'NRES', name: 'Kementerian Sumber Asli dan Kelestarian Alam', type: 'Kementerian' },
    { id: 'PETRA', name: 'Kementerian Peralihan Tenaga dan Transformasi Air', type: 'Kementerian' },
    { id: 'MOSTI', name: 'Kementerian Sains, Teknologi dan Inovasi', type: 'Kementerian' },
    { id: 'KD', name: 'Kementerian Digital', type: 'Kementerian' },
    { id: 'KKOM', name: 'Kementerian Komunikasi', type: 'Kementerian' },
    { id: 'KESUMA', name: 'Kementerian Sumber Manusia', type: 'Kementerian' },
    { id: 'KUSKOP', name: 'Kementerian Pembangunan Usahawan dan Koperasi', type: 'Kementerian' },
    { id: 'KKR', name: 'Kementerian Kerja Raya', type: 'Kementerian' },
    { id: 'MOT', name: 'Kementerian Pengangkutan', type: 'Kementerian' },
    { id: 'MOTAC', name: 'Kementerian Pelancongan, Seni dan Budaya', type: 'Kementerian' },
    { id: 'KPM', name: 'Kementerian Pendidikan', type: 'Kementerian' },
    { id: 'KPT', name: 'Kementerian Pendidikan Tinggi', type: 'Kementerian' },
    { id: 'KKM', name: 'Kementerian Kesihatan', type: 'Kementerian' },
    { id: 'KKDW', name: 'Kementerian Kemajuan Desa dan Wilayah', type: 'Kementerian' },
    { id: 'KPKT', name: 'Kementerian Pembangunan Kerajaan Tempatan', type: 'Kementerian' },
    { id: 'KPN', name: 'Kementerian Perpaduan Negara', type: 'Kementerian' },
    { id: 'KPWKM', name: 'Kementerian Pembangunan Wanita, Keluarga dan Masyarakat', type: 'Kementerian' },
    { id: 'KBS', name: 'Kementerian Belia dan Sukan', type: 'Kementerian' },
    { id: 'KDN', name: 'Kementerian Dalam Negeri', type: 'Kementerian' },
    { id: 'MINDEF', name: 'Kementerian Pertahanan', type: 'Kementerian' },
    { id: 'KLN', name: 'Kementerian Luar Negeri', type: 'Kementerian' },
    { id: 'DOSM', name: 'Jabatan Perangkaan Malaysia', type: 'Jabatan', parent: 'KE', role: 'Data' },
    { id: 'JPA', name: 'Jabatan Perkhidmatan Awam', type: 'Jabatan', parent: 'JPM' },
    { id: 'MAMPU', name: 'Unit Pemodenan Tadbiran dan Perancangan Pengurusan Malaysia', type: 'Jabatan', parent: 'JPM' },
    { id: 'ICU', name: 'Unit Penyelarasan Pelaksanaan', type: 'Jabatan', parent: 'JPM' },
    { id: 'JKR', name: 'Jabatan Kerja Raya', type: 'Jabatan', parent: 'KKR' },
    { id: 'JTK', name: 'Jabatan Tenaga Kerja Semenanjung Malaysia', type: 'Jabatan', parent: 'KESUMA' },
    { id: 'JKDM', name: 'Jabatan Kastam Diraja Malaysia', type: 'Jabatan', parent: 'MOF' },
    { id: 'JSM', name: 'Jabatan Standard Malaysia', type: 'Jabatan', parent: 'MITI' },
    { id: 'MPC', name: 'Perbadanan Produktiviti Malaysia', type: 'Agensi', parent: 'MITI', role: 'Urus setia nasional, pemantauan & penilaian' },
    { id: 'MIDA', name: 'Lembaga Pembangunan Pelaburan Malaysia', type: 'Agensi', parent: 'MITI' },
    { id: 'MATRADE', name: 'Perbadanan Pembangunan Perdagangan Luar Malaysia', type: 'Agensi', parent: 'MITI' },
    { id: 'NAICO', name: 'National Aerospace Industry Coordinating Office', type: 'Agensi', parent: 'MITI' },
    { id: 'MARII', name: 'Malaysia Automotive, Robotics and IoT Institute', type: 'Agensi', parent: 'MITI' },
    { id: 'SMECORP', name: 'SME Corporation Malaysia', type: 'Agensi', parent: 'KUSKOP' },
    { id: 'TEKUN', name: 'TEKUN Nasional', type: 'Agensi', parent: 'KUSKOP' },
    { id: 'MDEC', name: 'Malaysia Digital Economy Corporation', type: 'Agensi', parent: 'KD' },
    { id: 'HRDCORP', name: 'Human Resource Development Corporation', type: 'Agensi', parent: 'KESUMA' },
    { id: 'TALENTCORP', name: 'Talent Corporation Malaysia', type: 'Agensi', parent: 'KESUMA' },
    { id: 'PERKESO', name: 'Pertubuhan Keselamatan Sosial', type: 'Agensi', parent: 'KESUMA' },
    { id: 'CIDB', name: 'Lembaga Pembangunan Industri Pembinaan', type: 'Agensi', parent: 'KKR' },
    { id: 'MARDI', name: 'Institut Penyelidikan dan Kemajuan Pertanian Malaysia', type: 'Agensi', parent: 'KPKM' },
    { id: 'MPOB', name: 'Lembaga Minyak Sawit Malaysia', type: 'Agensi', parent: 'KPK' },
    { id: 'SEDA', name: 'Pihak Berkuasa Pembangunan Tenaga Lestari', type: 'Agensi', parent: 'PETRA' },
    { id: 'MIMOS', name: 'MIMOS Berhad (Institut Penyelidikan Teknologi Nasional)', type: 'Agensi', parent: 'MOSTI' },
    { id: 'MIGHT', name: 'Malaysian Industry-Government Group for High Technology', type: 'Agensi', parent: 'MOSTI' },
    { id: 'MYIPO', name: 'Perbadanan Harta Intelek Malaysia', type: 'Agensi', parent: 'KPDN' },
    { id: 'SSM', name: 'Suruhanjaya Syarikat Malaysia', type: 'Agensi', parent: 'KPDN' },
    { id: 'MYCC', name: 'Suruhanjaya Persaingan Malaysia', type: 'Agensi', parent: 'KPDN' },
    { id: 'MCMC', name: 'Suruhanjaya Komunikasi dan Multimedia Malaysia', type: 'Agensi', parent: 'KKOM' },
    { id: 'LHDN', name: 'Lembaga Hasil Dalam Negeri Malaysia', type: 'Agensi', parent: 'MOF' },
    { id: 'SIRIM', name: 'SIRIM Berhad', type: 'Agensi' },
    { id: 'DBKL', name: 'Dewan Bandaraya Kuala Lumpur', type: 'Pihak Berkuasa Tempatan', state: 'KUL' },
    { id: 'MBSA', name: 'Majlis Bandaraya Shah Alam', type: 'Pihak Berkuasa Tempatan', state: 'SGR' },
    { id: 'MBPP', name: 'Majlis Bandaraya Pulau Pinang', type: 'Pihak Berkuasa Tempatan', state: 'PNG' },
    { id: 'MBJB', name: 'Majlis Bandaraya Johor Bahru', type: 'Pihak Berkuasa Tempatan', state: 'JHR' },
    { id: 'MBIP', name: 'Majlis Bandaraya Iskandar Puteri', type: 'Pihak Berkuasa Tempatan', state: 'JHR' },
    { id: 'PPJ', name: 'Perbadanan Putrajaya', type: 'Pihak Berkuasa Tempatan', state: 'PJY' },
    { id: 'KHAZANAH', name: 'Khazanah Nasional Berhad', type: 'GLC / Bank Pembangunan' },
    { id: 'BPMB', name: 'Bank Pembangunan Malaysia Berhad', type: 'GLC / Bank Pembangunan' },
    { id: 'SMEBANK', name: 'SME Bank', type: 'GLC / Bank Pembangunan' },
    { id: 'MIDF', name: 'Malaysian Industrial Development Finance Berhad', type: 'GLC / Bank Pembangunan' },
    { id: 'TNB', name: 'Tenaga Nasional Berhad', type: 'GLC / Bank Pembangunan' },
    { id: 'TM', name: 'Telekom Malaysia Berhad', type: 'GLC / Bank Pembangunan' },
    { id: 'IND-01', name: 'Presisi Komponen Utara Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'PNG' },
    { id: 'IND-02', name: 'Automasi Mesin Selatan Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'JHR' },
    { id: 'IND-03', name: 'Agro Hiliran Timur Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'PHG' },
    { id: 'IND-04', name: 'Logistik Pantas Klang Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'SGR' },
    { id: 'IND-05', name: 'Binaan Pintar Lembah Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'SGR' },
    { id: 'IND-06', name: 'Sawit Lestari Borneo Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'SBH' },
    { id: 'IND-07', name: 'Tekstil Moden Kelantan Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'KTN' },
    { id: 'IND-08', name: 'Aero Struktur Batu Berendam Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'MLK' },
    { id: 'IND-09', name: 'Digital Runcit Nusantara Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'KUL' },
    { id: 'IND-10', name: 'Petrokimia Pantai Timur Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'TRG' },
    { id: 'IND-11', name: 'Pelancongan Hijau Sarawak Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'SWK' },
    { id: 'IND-12', name: 'Peranti Perubatan Perak Sdn Bhd [contoh]', type: 'Syarikat Industri', state: 'PRK' },
    { id: 'FMM', name: 'Persekutuan Pekilang-Pekilang Malaysia (FMM)', type: 'Swasta / Persatuan Industri' },
    { id: 'NCCIM', name: 'Dewan Perniagaan dan Perindustrian Kebangsaan Malaysia (NCCIM)', type: 'Swasta / Persatuan Industri' },
    { id: 'ACCCIM', name: 'Dewan Perniagaan dan Perindustrian Cina Malaysia (ACCCIM)', type: 'Swasta / Persatuan Industri' },
    { id: 'MICCI', name: 'Dewan Perniagaan dan Perindustrian Antarabangsa Malaysia (MICCI)', type: 'Swasta / Persatuan Industri' },
    { id: 'SAMENTA', name: 'Persatuan PKS Malaysia (SAMENTA)', type: 'Swasta / Persatuan Industri' },
    { id: 'PIKOM', name: 'Persatuan Industri Teknologi Malaysia (PIKOM)', type: 'Swasta / Persatuan Industri' },
    { id: 'MEF', name: 'Persekutuan Majikan-Majikan Malaysia (MEF)', type: 'Swasta / Persatuan Industri' },
    { id: 'MBAM', name: 'Persatuan Pembina Malaysia (MBAM)', type: 'Swasta / Persatuan Industri' },
    { id: 'UM', name: 'Universiti Malaya', type: 'IPT & Penyelidikan' },
    { id: 'UKM', name: 'Universiti Kebangsaan Malaysia', type: 'IPT & Penyelidikan' },
    { id: 'UPM', name: 'Universiti Putra Malaysia', type: 'IPT & Penyelidikan' },
    { id: 'USM', name: 'Universiti Sains Malaysia', type: 'IPT & Penyelidikan' },
    { id: 'UTM', name: 'Universiti Teknologi Malaysia', type: 'IPT & Penyelidikan' },
    { id: 'UITM', name: 'Universiti Teknologi MARA', type: 'IPT & Penyelidikan' },
    { id: 'UTEM', name: 'Universiti Teknikal Malaysia Melaka', type: 'IPT & Penyelidikan' },
    { id: 'UMPSA', name: 'Universiti Malaysia Pahang Al-Sultan Abdullah', type: 'IPT & Penyelidikan' },
    { id: 'MTUC', name: 'Kongres Kesatuan Sekerja Malaysia (MTUC)', type: 'NGO / Kesatuan Sekerja' },
    { id: 'CUEPACS', name: 'Kongres Kesatuan Pekerja-Pekerja di dalam Perkhidmatan Awam (CUEPACS)', type: 'NGO / Kesatuan Sekerja' },
    { id: 'FOMCA', name: 'Gabungan Persatuan-Persatuan Pengguna Malaysia (FOMCA)', type: 'NGO / Kesatuan Sekerja' },
    { id: 'MBM', name: 'Majlis Belia Malaysia', type: 'NGO / Kesatuan Sekerja' },
    { id: 'APO', name: 'Asian Productivity Organization (APO)', type: 'Organisasi Antarabangsa' },
    { id: 'OECD', name: 'Pertubuhan Kerjasama dan Pembangunan Ekonomi (OECD)', type: 'Organisasi Antarabangsa' },
    { id: 'WB', name: 'Kumpulan Bank Dunia', type: 'Organisasi Antarabangsa' },
    { id: 'UNDP', name: 'Program Pembangunan Pertubuhan Bangsa-Bangsa Bersatu (UNDP)', type: 'Organisasi Antarabangsa' },
    { id: 'JICA', name: 'Agensi Kerjasama Antarabangsa Jepun (JICA)', type: 'Organisasi Antarabangsa' }
  ],
  /* -------------------------------------------------------------------
     STRUKTUR PROGRAM (taklimat Pengarah – Inisiatif)
     1 Program → 3 Teras Strategik → 15 Agenda Tindakan / Inisiatif Utama → ±60 Program (±20 setiap teras)
     ------------------------------------------------------------------- */
  PROG: {
    title: 'Program Produktiviti Negara (MPC 2027–2035)',
    subPerTeras: 20,
    sources: [['01', 'Inisiatif Sedia Ada', 'Daripada pelan nasional (cth. NIMP) serta program agensi kerajaan dan swasta'],
      ['02', 'Inisiatif Baharu (Agenda Cadangan)', 'Diterajui kerajaan dan disokong pihak swasta'],
      ['03', 'Inisiatif Swasta', 'Dijana pihak swasta dan disokong agensi kerajaan'],
      ['04', 'Inisiatif MPC', 'Dibangunkan MPC sebagai peranan MPC dalam kajian ini'],
      ['05', 'RMKe-13', 'Program yang telah dirancang dalam RMKe-13 untuk MPC']],
    leadModes: ['Kerajaan dibantu Swasta/Persatuan Industri', 'Swasta/Persatuan Industri dibantu Kerajaan'],
    stages: ['Dicadang', 'Dinilai', 'Dipilih', 'Dilaksana'],
    // 5 Kriteria Utama Penilaian Impak Produktiviti (skor 1–5 setiap kriteria × wajaran)
    criteria: [['A', 'Kesan Langsung kepada Produktiviti', 35, 'Peningkatan output per pekerja, nilai ditambah per jam bekerja, penjimatan kos dan masa'],
      ['B', 'Skala Impak Nasional', 25, 'Bilangan firma, pekerja, sektor ekonomi dan negeri yang mendapat manfaat'],
      ['C', 'Kesan Limpahan Ekonomi', 20, 'Potensi meningkatkan rantaian bekalan, inovasi, daya saing dan produktiviti sektor lain'],
      ['D', 'Kebolehlaksanaan dan Kebolehskalaan', 10, 'Keupayaan melaksanakan program secara meluas, kos pelaksanaan dan kesediaan agensi'],
      ['E', 'Kebolehukuran dan Bukti Keberhasilan', 10, 'Kejelasan KPI, garis dasar, sasaran dan bukti yang boleh mengesahkan impak']]
  },
  // Projek RMK-13 MPC (2026–2030) – data sebenar daripada taklimat; sasaran ialah cadangan sasaran 5 tahun
  MPC_RMK13: [
    { id: 'MPC-01', name: 'Program Peningkatan Produktiviti Melalui Pemerkasaan Pekerjaan dan Transformasi Industri', agenda: '1.3', agendas2: ['1.1', '1.5'], target: 1000, unit: 'syarikat', kpi: 'Syarikat melaksanakan perubahan proses kerja, teknologi atau kemahiran dengan peningkatan produktiviti yang diukur' },
    { id: 'MPC-02', name: 'RDCI – Program R&D Penyelesaian Masalah Produktiviti Menyeluruh Berasaskan Keperluan Industri Tumpuan', agenda: '2.5', agendas2: ['2.4', '1.2'], target: 300, unit: 'syarikat', kpi: 'Syarikat mengguna pakai penyelesaian R&D (sasaran lebih kecil kerana intervensi lebih mendalam)' },
    { id: 'MPC-03', name: 'Memperkukuh Ekosistem yang Kondusif bagi Melonjakkan Pertumbuhan Produktiviti dan Daya Saing Negara', agenda: '3.1', agendas2: [], target: 2000, unit: 'syarikat', kpi: 'Syarikat menggunakan kemudahan atau penyelesaian ekosistem yang menghasilkan perubahan operasi', note: 'Agenda sokongan: Mekanisme Pelaksanaan Bersepadu (Nasional → Sektoral → Negeri)' },
    { id: 'MPC-04', name: 'Pemantapan Pendekatan Behavioural Insights ke Arah Memperkukuh Dasar dan Peraturan Negara', agenda: '3.5', agendas2: ['3.4'], target: 500, unit: 'syarikat', kpi: 'Syarikat menunjukkan perubahan tingkah laku yang diukur (cth. peningkatan pematuhan atau penggunaan perkhidmatan)' },
    { id: 'MPC-05', name: 'Memperkukuh Amalan Baik Peraturan', agenda: '3.1', agendas2: [], target: 5000, unit: 'syarikat menerima manfaat', kpi: 'Syarikat mengalami pengurangan kos pematuhan, masa atau langkah proses akibat reformasi peraturan', note: 'Agenda utama belum dinyatakan dalam taklimat – padanan sementara 3.1 (Teras T3)' }
  ],

  // Demo mapping Nexus → lead ministry / agencies  [TO CONFIRM – Fasa 3, SLU 3]
  NEXUS_LEAD: { N01: ['KPKM', 'MARDI'], N02: ['MITI', 'MIDA'], N03: ['MITI', 'KKM'], N04: ['KE', 'MPC'], N05: ['KKR', 'CIDB'], N06: ['MOT', 'MITI'], N07: ['MOTAC', 'MPC'],
    N08: ['MITI', 'MIDA'], N09: ['KKM', 'MPC'], N10: ['MITI', 'MIDA'], N11: ['MITI', 'MIDA'], N12: ['KD', 'MDEC'], N13: ['KPDN', 'SMECORP'], N14: ['MITI', 'NAICO'] },
  // Secretariat (urus setia) per Pemacu – placeholders
  SECRETARIAT: { national: 'MPC – Urus setia Kerangka Produktiviti Nasional', T1: '[Urus setia Teras T1 – MPC / kementerian peneraju]', T2: '[Urus setia Teras T2 – MPC / kementerian peneraju]', T3: '[Urus setia Teras T3 – MPC / kementerian peneraju]' },
  FOCUS_TYPES: ['Lonjakan', 'Pengupayaan'],

  INIT_STATUS: ['Proposed', 'Approved', 'Active', 'Closed', 'Evaluated'],
  // Ciri yang disorok buat sementara (KIV, keputusan pemilik 2026-12-01). Kod kekal; buang daripada senarai untuk paparkan semula.
  // performance: Pengurusan Prestasi (KIV 1 Dis) · kerangka: Hala Tuju 2035 (dibuang 4 Dis – pendua). Alamat lama dihala semula.
  HIDDEN_PAGES: ['performance', 'kerangka'],
  // Kad Skor PSO MPC 2027: Bahagian ditetapkan pada PROGRAM (satu teras boleh dipegang beberapa bahagian)
  BAHAGIAN: [['MMT', 'Bahagian MMT'], ['PP', 'Bahagian PP'], ['SPPE', 'Bahagian SPPE'], ['NCS', 'Bahagian NCS']],
  // Lapisan Negeri (Mekanisme 3 Peringkat): teras N, agenda KN2
  AKT_JENIS: ['Inisiatif MPC', 'Usahasama'],
  AKT_PERINGKAT: ['Nasional', 'Sektoral', 'Negeri', 'Wilayah'],
  KPI_TAHAP: [['Output', 'Output'], ['Outcome', 'Outcome (hasil)'], ['Impact', 'Impak']],
  PROG_PHASES: ['Perancangan', 'Permulaan', 'Pelaksanaan', 'Pemantauan', 'Penutupan'],
  RISK_LEVELS: ['Rendah', 'Sederhana', 'Tinggi'],
  ROLES: ['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State', 'Viewer'],

  // GenAI theme dictionary (EN + BM keywords) — extend freely
  THEMES: {
    'Bakat & kemahiran': ['talent', 'skill', 'labour', 'labor', 'worker', 'manpower', 'hiring', 'training', 'tenaga kerja', 'kemahiran', 'latihan', 'jurulatih', 'mahir'],
    'Pembiayaan & bajet': ['fund', 'budget', 'allocation', 'financ', 'grant', 'cash', 'peruntukan', 'dana', 'bajet', 'geran'],
    'Digital & teknologi': ['digital', 'technology', 'automation', 'system', 'iot', ' ai ', 'robot', 'teknologi', 'automasi'],
    'Kawal selia & kelulusan': ['regulat', 'approval', 'permit', 'licen', 'policy', 'compliance', 'kelulusan', 'permit', 'dasar', 'peraturan'],
    'Penyelarasan': ['coordinat', 'stakeholder', 'agency', 'alignment', 'meeting', 'penyelarasan', 'agensi'],
    'Perolehan': ['procure', 'tender', 'vendor', 'contract', 'perolehan', 'kontrak', 'vendor'],
    'Data & pelaporan': ['data', 'reporting', 'information', 'laporan', 'maklumat'],
    'Permintaan pasaran': ['demand', 'market', 'export', 'order', 'permintaan', 'pasaran', 'eksport']
  },
  SENTIMENT: {
    pos: ['achieved', 'exceeded', 'progress', 'completed', 'on track', 'improved', 'successful', 'increase', 'ahead', 'strong', 'tercapai', 'berjaya', 'meningkat', 'melebihi', 'memberangsangkan', 'lancar', 'mengikut sasaran', 'selesai mengikut jadual', 'stabil'],
    neg: ['delay', 'behind', 'shortage', 'issue', 'constraint', 'challenge', 'lack', 'slow', 'pending', 'risk', 'problem', 'difficult', 'lewat', 'kelewatan', 'kekurangan', 'masalah', 'cabaran', 'tertangguh', 'perlahan', 'rendah', 'sederhana']
  }
};
