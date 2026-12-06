/* Halatuju 2035 · Insight engine – turns monitoring data into expert findings for reports.
   Every finding answers: Apa berlaku? · Kenapa penting? · Apa perlu dibuat (langkah demi langkah)? · Siapa? · Bila? · Hasil dijangka?
   Rule-based and fully explainable: each finding carries the evidence it was built from. */
(function (P) {
  const U = P.U, E = P.E, S = P.S, C = P.CONFIG;
  const st = () => S.state;
  const AI = () => P.AI;
  const I = P.INS = {};

  /* ---------- plain-language helpers ---------- */
  I.word = v => v == null ? 'tiada data lagi' : v >= 105 ? 'mendahului jadual' : v >= 90 ? 'mengikut jadual' : v >= 70 ? 'sedikit lewat' : 'jauh ketinggalan';
  I.riskWord = r => r == null ? '–' : r >= 70 ? 'risiko tinggi' : r >= 45 ? 'risiko sederhana' : 'risiko rendah';
  I.probWord = p => p == null ? 'belum boleh diramal' : p >= 75 ? 'sangat mungkin tercapai' : p >= 50 ? 'mungkin tercapai' : p >= 25 ? 'mungkin tidak tercapai' : 'hampir pasti tidak tercapai';
  const by = d => U.dt(U.addDays(U.today(), d));
  const pct = v => U.pct(v);
  const agName = i => (E.agencyById && E.agencyById(i.leadAgencyId)?.id) || i.leadAgencyId || i.leadAgency || 'agensi peneraju';
  const short = (s, n = 140) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

  /* ---------- playbook: root cause → concrete how-to ---------- */
  I.PLAYBOOK = {
    'Perolehan': { cause: 'proses perolehan / tender tertangguh', days: 30, who: 'Bahagian Perolehan agensi peneraju',
      steps: ['Dapatkan status setiap perolehan: tarikh iklan, tarikh tutup, peringkat penilaian dan tarikh Surat Setuju Terima.', 'Jika mana-mana perolehan melebihi 90 hari tanpa keputusan, bawa ke Jawatankuasa Perolehan Kementerian untuk keputusan dalam mesyuarat berikutnya.', 'Bagi skop yang serupa, pertimbangkan kontrak panel / kontrak pusat sedia ada untuk elak tender baharu.'],
      expect: 'Kontrak ditandatangani; KPI output mula bergerak dalam satu suku tahun.' },
    'Kawal selia & kelulusan': { cause: 'kelulusan atau lesen daripada agensi lain belum diperoleh', days: 45, who: 'Agensi peneraju bersama Unit Amalan Baik Peraturan (MPC) / PEMUDAH',
      steps: ['Senaraikan setiap kelulusan yang tertangguh, agensi pelulus dan tarikh permohonan.', 'Bawa senarai ke PEMUDAH / Unit Amalan Baik Peraturan MPC untuk penyelesaian rentas agensi.', 'Persetujui SLA kelulusan bertulis (cth. 14 hari bekerja) dengan setiap agensi pelulus.'],
      expect: 'Halangan peraturan diselesaikan; jadual pelaksanaan dipulihkan.' },
    'Pembiayaan & bajet': { cause: 'peruntukan lewat dikeluarkan atau tidak mencukupi', days: 30, who: 'Bahagian Kewangan agensi peneraju',
      steps: ['Semak baki peruntukan dan jadual pengeluaran waran bersama Bahagian Kewangan.', 'Mohon pindah peruntukan (virement) atau pengeluaran waran segera bagi aktiviti kritikal.', 'Jika ada lebihan yang tidak dapat dibelanjakan tahun ini, cadangkan agihan semula kepada program yang berprestasi.'],
      expect: 'Dana tersedia untuk aktiviti kritikal; perbelanjaan selari dengan tempoh berlalu.' },
    'Bakat & kemahiran': { cause: 'kekurangan jurulatih, pakar atau tenaga kerja mahir', days: 60, who: 'Agensi peneraju bersama HRD Corp / TalentCorp',
      steps: ['Kenal pasti bilangan jurulatih / pakar yang kurang dan kemahiran khusus yang diperlukan.', 'Dapatkan jurulatih bertauliah melalui rangkaian HRD Corp atau TalentCorp.', 'Tukar sebahagian latihan kepada format kluster atau dalam talian supaya seorang jurulatih boleh melatih lebih ramai.'],
      expect: 'Kapasiti latihan bertambah; sasaran pekerja dilatih dipulihkan dalam dua suku.' },
    'Penyelarasan': { cause: 'penyelarasan antara agensi lemah', days: 21, who: 'Agensi peneraju (pengerusi) dan semua rakan pelaksana',
      steps: ['Lantik seorang pegawai penghubung tunggal bagi setiap agensi rakan.', 'Adakan mesyuarat penyelarasan dua minggu sekali dengan minit tindakan bertarikh.', 'Persetujui secara bertulis siapa bertanggungjawab, siapa melulus dan siapa dimaklumkan (RACI) bagi setiap aktiviti.'],
      expect: 'Keputusan lebih pantas; tiada lagi aktiviti tergantung antara agensi.' },
    'Digital & teknologi': { cause: 'sistem / teknologi belum siap atau vendor lewat', days: 45, who: 'Agensi peneraju bersama MDEC / Pejabat Ketua Pegawai Digital',
      steps: ['Semak status vendor, kebergantungan teknikal dan tarikh penyerahan sistem.', 'Dapatkan sokongan MDEC atau Pejabat Ketua Pegawai Digital kementerian untuk isu teknikal.', 'Laksana secara berfasa (versi minimum dahulu) supaya output awal boleh dilaporkan.'],
      expect: 'Fasa pertama sistem beroperasi; output awal dapat dilaporkan.' },
    'Data & pelaporan': { cause: 'data tidak lengkap atau laporan lewat', days: 14, who: 'Pegawai data agensi peneraju',
      steps: ['Lantik seorang pegawai data di agensi peneraju yang bertanggungjawab menghantar laporan.', 'Gunakan templat CSV Halatuju 2035 untuk menghantar banyak KPI sekali gus.', 'Tetapkan peringatan dalaman 7 hari sebelum tarikh akhir.'],
      expect: 'Laporan diterima sebelum tarikh akhir; keputusan dibuat atas data terkini.' },
    'Permintaan pasaran': { cause: 'sambutan firma / permintaan pasaran rendah', days: 45, who: 'Agensi peneraju bersama MATRADE / MIDA / persatuan industri',
      steps: ['Semak semula kriteria kelayakan – adakah terlalu ketat untuk PMKS?', 'Padankan firma sasaran dengan program MATRADE / MIDA yang memberi akses pasaran.', 'Jalankan kempen sasaran melalui persatuan industri dengan contoh kejayaan firma terdahulu.'],
      expect: 'Penyertaan firma meningkat; sasaran firma dibantu dipulihkan.' }
  };
  const DRIVER_THEME = { 'Jurang KPI berbanding sasaran setakat ini': null, 'Batu tanda tertunggak': 'Penyelarasan', 'Perbelanjaan rendah berbanding tempoh': 'Pembiayaan & bajet', 'Laporan lewat / tiada': 'Data & pelaporan', 'Trend menurun': null };

  /* ---------- evidence collectors ---------- */
  I.narrativesOf = i => E.kpisOf(i.id).flatMap(k => k.actuals.filter(a => a.narrative).map(a => ({ k, period: a.period, text: a.narrative })))
    .concat(st().submissions.filter(s => s.narrative && (S.kpi(s.kpiId) || {}).initiativeId === i.id).map(s => ({ k: S.kpi(s.kpiId), period: s.period, text: s.narrative })))
    .sort((a, b) => String(b.period).localeCompare(String(a.period)));
  I.rootCause = i => {
    const ns = I.narrativesOf(i).slice(0, 6), iss = st().issues.filter(x => x.initiativeId === i.id && x.status !== 'Closed');
    const cnt = {}; const quote = {};
    ns.filter(n => AI().sentiment(n.text) < 0).concat(iss.map(x => ({ text: x.text, period: '' }))).forEach(n => AI().themes(n.text).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; if (!quote[t]) quote[t] = n; }));
    let theme = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0];
    const r = AI().risk(i);
    if (!theme) theme = DRIVER_THEME[r.drivers[0].name] || null;
    return { theme, quote: theme && quote[theme] ? quote[theme] : ns.find(n => AI().sentiment(n.text) < 0) || null, play: theme ? I.PLAYBOOK[theme] : null, risk: r, mentions: theme ? cnt[theme] || 0 : 0 };
  };
  const firmsOf = i => U.sum(E.kpisOf(i.id).filter(k => /firm|syarikat/i.test(k.unit)).map(k => E.latest(k)?.value || 0));
  const elapsedQ = k => Math.max(1, U.pDiff(k.startPeriod, E.reportingPeriod()) + 1);
  const remainingQ = k => Math.max(0, U.pDiff(E.reportingPeriod(), k.endPeriod));

  /* ---------- main builder ---------- */
  // scope: { sector?: id, init?: id }
  I.build = (scope = {}) => {
    const rp = E.reportingPeriod(), pp = U.pPrev(rp);
    let ins = E.visibleInits().filter(i => (!scope.sector || i.sectorId === scope.sector) && (!scope.init || i.id === scope.init));
    const initObj = scope.init ? S.init(scope.init) : null;
    const secs = E.visibleSectors().filter(s => (!scope.sector || s.id === scope.sector) && (!initObj || s.id === initObj.sectorId));
    const noun = initObj ? 'program ini' : scope.sector ? 'sektor ini' : 'program';
    const withScore = ins.filter(i => E.initScore(i) != null);
    const score = U.wmean(ins.map(i => E.initScore(i)), ins.map(i => +i.budget || 1)), scoreP = U.wmean(ins.map(i => E.initScore(i, pp)), ins.map(i => +i.budget || 1));
    const F = [];   // findings
    const add = f => F.push(f);
    const risks = ins.map(i => ({ i, r: AI().risk(i), sc: E.initScore(i), fc: AI().initForecast(i) }));

    /* D1 · delivery vs impact gap */
    const gapSecs = secs.map(s => { const imp = E.impactOf(s.id), l = imp && E.latest(imp); return { s, sc: E.sectorScore(s), g: l ? +l.value : null, tgt: +s.target || 3.6 }; }).filter(x => x.g != null && x.sc != null);
    const onTrackNoImpact = gapSecs.filter(x => x.sc >= 90 && x.g < x.tgt - 0.5);
    if (onTrackNoImpact.length) add({ sev: 3, cat: 'impak', key: 'gap',
      title: onTrackNoImpact.length === 1 && (scope.sector || initObj) ? `${onTrackNoImpact[0].s.name}: pelaksanaan ikut jadual, tetapi produktiviti sektor belum naik` : `${onTrackNoImpact.length} sektor dilaksana ikut jadual, tetapi produktivitinya belum naik`,
      plain: `Program di sektor ${onTrackNoImpact.slice(0, 4).map(x => x.s.name).join(', ')}${onTrackNoImpact.length > 4 ? ' dan lain-lain' : ''} berjalan seperti dirancang, namun pertumbuhan produktiviti sektor masih sekitar ${U.fmt(U.mean(onTrackNoImpact.map(x => x.g)), 1)}% setahun – jauh di bawah sasaran ${U.fmt(onTrackNoImpact[0].tgt, 1)}%.`,
      why: 'Ini tanda paling penting dalam laporan: kerja sedang dibuat, tetapi belum mengubah prestasi ekonomi. Sama ada kesan memerlukan masa (biasa 2–4 suku bagi latihan dan pendigitalan), atau inisiatif tidak menyasarkan punca sebenar produktiviti rendah sektor tersebut.',
      evidence: onTrackNoImpact.map(x => `${x.s.id}: pelaksanaan ${pct(x.sc)}, pertumbuhan ${U.fmt(x.g, 1)}% vs ${U.fmt(x.tgt, 1)}%`).join(' · '),
      action: { steps: [`Tambah sekurang-kurangnya satu KPI HASIL (cth. nilai ditambah per pekerja firma peserta) bagi ${onTrackNoImpact.length === 1 ? 'sektor ' + onTrackNoImpact[0].s.name : 'setiap sektor ini'}, supaya perubahan pada firma dapat dilihat sebelum data DOSM keluar.`, 'Jadualkan penilaian impak pertengahan (Penilaian Impak › panel firma peserta vs bukan peserta) bagi program terbesar dalam sektor berkenaan.', 'Dalam semakan prestasi seterusnya, minta pemilik sektor menerangkan rantaian "aktiviti → perubahan firma → produktiviti sektor" dan masa jangkaan kesan.'],
        who: 'SPPE (MPC) bersama pemilik sektor', by: by(60), expect: 'Bukti awal sama ada program mengubah prestasi firma, sebelum peruntukan tahun hadapan diputuskan.' } });

    /* D2 · initiatives in trouble, with root cause & playbook */
    const red = risks.filter(x => x.r.level === 'High' || (x.sc != null && x.sc < 70)).sort((a, b) => b.r.risk - a.r.risk);
    red.slice(0, 4).forEach((x, n) => {
      const rc = I.rootCause(x.i), pl = rc.play;
      add({ sev: n < 2 ? 3 : 2, cat: 'pelaksanaan', key: 'red-' + x.i.id, ref: x.i.id,
        title: `${x.i.id} ${I.word(x.sc)} (${pct(x.sc)}) – punca utama: ${pl ? pl.cause : x.r.drivers[0].name.toLowerCase()}`,
        plain: `${short(x.i.name, 80)} di bawah ${agName(x.i)} hanya mencapai ${pct(x.sc)} daripada yang sepatutnya setakat ini, dengan ${I.riskWord(x.r.risk)} (${x.r.risk}/100).`,
        why: `${rc.quote ? `Agensi sendiri melaporkan: “${short(rc.quote.text, 160)}”${rc.quote.period ? ` (${rc.quote.period})` : ''}. ` : ''}${x.fc != null ? `Pada trend semasa, sasaran akhir ${I.probWord(x.fc)} (${pct(x.fc)}). ` : ''}Bajet ${U.rm(x.i.budget)}${x.i.budget ? ` – ${pct(E.absorption(x.i) * 100)} telah dibelanjakan selepas ${pct(E.elapsed(x.i) * 100)} tempoh berlalu.` : '.'}`,
        evidence: `Pemacu risiko: ${x.r.drivers.slice(0, 3).map(d => `${d.name} (${pct(d.value * 100)})`).join('; ')}${rc.mentions ? ` · tema "${rc.theme}" disebut ${rc.mentions} kali dalam laporan/isu` : ''}`,
        action: pl ? { steps: pl.steps, who: `${pl.who} (${agName(x.i)})`, by: by(pl.days), expect: pl.expect }
          : { steps: ['Adakan dialog prestasi dengan pemilik program untuk mengenal pasti punca – laporan agensi belum menyatakan sebab.', 'Minta pelan pemulihan bertulis dengan sasaran suku hadapan yang realistik.', 'Jika tiada kemajuan pada suku berikutnya, cadangkan Pemecut 100 hari.'], who: agName(x.i), by: by(30), expect: 'Punca dikenal pasti dan pelan pemulihan dipersetujui.' } });
    });

    if (red.length > 4) add({ sev: 2, cat: 'pelaksanaan', key: 'red-more',
      title: `${red.length - 4} program lain juga berisiko`,
      plain: red.slice(4).map(x => { const rc = I.rootCause(x.i); return `${x.i.id} (${pct(x.sc)}, ${I.riskWord(x.r.risk)}${rc.play ? ', punca: ' + rc.play.cause : ''})`; }).join('; '),
      why: 'Belum sekritikal tiga perkara utama, tetapi perlu dipantau rapat pada suku hadapan.',
      evidence: red.slice(4).map(x => `${x.i.id}: risiko ${x.r.risk}`).join(' · '),
      action: { steps: ['Buka Laporan Status Inisiatif bagi setiap program ini untuk diagnosis dan langkah pemulihan terperinci.'], who: 'Pemilik program · SPPE', by: by(30), expect: 'Pelan pemulihan bagi setiap program.' } });

    /* D3 · green today, red tomorrow (forecast) */
    const hidden = risks.filter(x => x.sc != null && x.sc >= 90 && x.fc != null && x.fc < 50);
    if (hidden.length) add({ sev: 2, cat: 'amaran', key: 'hidden',
      title: `${hidden.length} program berstatus hijau hari ini tetapi trend menunjukkan sasaran akhir tidak akan tercapai`,
      plain: `${hidden.map(x => x.i.id).join(', ')} kelihatan baik pada skor semasa, tetapi kadar kemajuan setiap suku terlalu perlahan untuk mencapai sasaran akhir.`,
      why: 'Status warna hanya membandingkan dengan jadual setakat ini. Sasaran yang banyak diletakkan di hujung tempoh (“back-loaded”) membuatkan masalah tersembunyi sehingga terlambat.',
      evidence: hidden.map(x => `${x.i.id}: skor ${pct(x.sc)}, peluang capai sasaran akhir ${pct(x.fc)}`).join(' · '),
      action: { steps: ['Semak semula unjuran suku demi suku bersama pemilik – apakah aktiviti yang akan menggandakan output pada separuh kedua tempoh?', 'Jika tiada pelan pecutan yang kukuh, pinda sasaran secara rasmi sekarang (lebih baik daripada kegagalan mengejut kemudian).'], who: 'Pemilik program · SPPE', by: by(45), expect: 'Tiada kejutan pada akhir tempoh; sasaran realistik atau pelan pecutan jelas.' } });

    /* D4 · milestones slipping while KPI looks fine */
    const msSlip = risks.filter(x => x.sc != null && x.sc >= 90 && E.milestones(x.i).overdue > 0);
    if (msSlip.length) add({ sev: 2, cat: 'amaran', key: 'ms',
      title: `${msSlip.length} program mempunyai batu tanda tertunggak walaupun KPI kelihatan baik`,
      plain: `Batu tanda ialah petunjuk awal. Apabila batu tanda lewat tetapi KPI masih hijau, KPI biasanya akan merosot dalam 1–2 suku.`,
      why: 'Ini antara isyarat paling awal yang sering terlepas pandang kerana papan pemuka menunjukkan warna hijau.',
      evidence: msSlip.map(x => `${x.i.id}: ${E.milestones(x.i).overdue} milestone tertunggak`).join(' · '),
      action: { steps: ['Minta tarikh baharu yang dipersetujui bagi setiap batu tanda tertunggak.', 'Kenal pasti sama ada batu tanda itu prasyarat kepada output suku hadapan (cth. pelantikan vendor sebelum latihan bermula).'], who: 'Pemilik program', by: by(21), expect: 'Kelewatan dikesan sebelum menjejaskan KPI.' } });

    /* D5 · spend vs progress mismatch */
    const spendLow = risks.filter(x => x.sc != null && x.sc >= 90 && x.i.budget && E.elapsed(x.i) > 0.15 && E.absorption(x.i) < 0.6 * E.elapsed(x.i));
    const spendHigh = risks.filter(x => x.sc != null && x.sc < 70 && x.i.budget && E.absorption(x.i) > 1.2 * E.elapsed(x.i));
    if (spendLow.length) add({ sev: 2, cat: 'kewangan', key: 'spendlow',
      title: `${spendLow.length} program melaporkan kemajuan tinggi dengan perbelanjaan yang sangat rendah`,
      plain: 'Kemajuan yang baik tanpa perbelanjaan setara boleh bermaksud kecekapan luar biasa – atau angka kemajuan terlebih lapor / perbelanjaan belum direkod.',
      why: 'Pengesahan ringkas sekarang mengelakkan teguran audit kemudian dan memastikan keputusan bajet tahun hadapan berdasarkan angka sebenar.',
      evidence: spendLow.map(x => `${x.i.id}: kemajuan ${pct(x.sc)}, belanja ${pct(E.absorption(x.i) * 100)} vs tempoh ${pct(E.elapsed(x.i) * 100)}`).join(' · '),
      action: { steps: ['Minta bukti sokongan (senarai firma, rekod kehadiran) bagi angka output terkini.', 'Semak dengan Bahagian Kewangan sama ada bil/tuntutan belum direkod dalam sistem.'], who: 'SPPE (pengesahan) · Bahagian Kewangan agensi', by: by(30), expect: 'Angka kemajuan dan perbelanjaan disahkan.' } });
    if (spendHigh.length) add({ sev: 2, cat: 'kewangan', key: 'spendhigh',
      title: `${spendHigh.length} program berbelanja laju tetapi hasilnya perlahan`,
      plain: 'Wang keluar lebih cepat daripada jadual, tetapi output ketinggalan – kos setiap hasil menjadi mahal.',
      why: 'Jika berterusan, peruntukan akan habis sebelum sasaran dicapai dan permohonan peruntukan tambahan tidak dapat dielakkan.',
      evidence: spendHigh.map(x => `${x.i.id}: belanja ${pct(E.absorption(x.i) * 100)} vs tempoh ${pct(E.elapsed(x.i) * 100)}, kemajuan ${pct(x.sc)}`).join(' · '),
      action: { steps: ['Bekukan perbelanjaan bukan kritikal sehingga semakan kos selesai.', 'Bandingkan kos seunit output dengan program serupa (lihat Analisis nilai untuk wang).'], who: 'Agensi peneraju · Bahagian Kewangan', by: by(30), expect: 'Kos seunit dikawal; baki bajet mencukupi hingga akhir tempoh.' } });

    /* D6 · back-loaded targets */
    const back = [];
    ins.forEach(i => E.kpisOf(i.id).forEach(k => { const l = E.latest(k); if (!l || !k.cumulative || remainingQ(k) < 1) return; const done = (+l.value - k.baseline) / elapsedQ(k), need = (k.target - +l.value) / remainingQ(k); if (done > 0 && need > 2 * done) back.push({ i, k, done, need, x: need / done }); }));
    if (back.length) add({ sev: 2, cat: 'amaran', key: 'back',
      title: `${back.length} KPI memerlukan kadar sekurang-kurangnya dua kali ganda kadar semasa untuk capai sasaran`,
      plain: `Contoh: ${back.sort((a, b) => b.x - a.x).slice(0, 2).map(b => `${b.k.id} mencapai ~${U.fmt(b.done, 0)} ${b.k.unit} setiap suku, tetapi perlu ~${U.fmt(b.need, 0)} setiap suku selepas ini (${U.fmt(b.x, 1)}×)`).join('; ')}.`,
      why: 'Kadar yang perlu digandakan jarang tercapai tanpa perubahan cara kerja atau sumber tambahan.',
      evidence: back.slice(0, 6).map(b => `${b.k.id}: ${U.fmt(b.x, 1)}×`).join(' · '),
      action: { steps: ['Tanya pemilik: apa yang akan berubah supaya output berganda (sumber, saluran, rakan baharu)?', 'Jika jawapan tidak meyakinkan, pinda sasaran secara rasmi atau pindahkan sasaran kepada program lain.'], who: 'Pemilik KPI · SPPE', by: by(45), expect: 'Sasaran realistik atau pelan pecutan yang boleh dipercayai.' } });

    /* D7 · data that looks too perfect / flat */
    const flat = [], perfect = [];
    ins.forEach(i => E.kpisOf(i.id).forEach(k => {
      const a = k.actuals.slice().sort((x, y) => x.period.localeCompare(y.period));
      if (k.cumulative && a.length >= 2 && +a[a.length - 1].value === +a[a.length - 2].value && +a[a.length - 1].value > 0) flat.push(k);
      const exact = a.filter(x => { const pl = E.planned(k, x.period); return pl && Math.abs(+x.value - pl) / pl < 0.005; }).length; if (exact >= 2) perfect.push(k);
    }));
    if (flat.length || perfect.length) add({ sev: 1, cat: 'data', key: 'data',
      title: `${flat.length + perfect.length} KPI dengan corak data yang perlu disemak`,
      plain: `${flat.length ? `${flat.length} KPI kumulatif tidak berubah langsung dari suku lepas (${flat.slice(0, 4).map(k => k.id).join(', ')}) – mungkin laporan disalin semula. ` : ''}${perfect.length ? `${perfect.length} KPI melaporkan angka yang tepat sama dengan rancangan dua kali atau lebih (${perfect.slice(0, 4).map(k => k.id).join(', ')}) – angka sebenar jarang setepat itu.` : ''}`,
      why: 'Kualiti keputusan bergantung pada kualiti data. Corak sebegini mudah terlepas kerana warnanya hijau.',
      evidence: 'Semakan automatik corak angka suku demi suku.',
      action: { steps: ['Minta pengesahan bertulis dan bukti sokongan bagi KPI yang disenaraikan.', 'Jika angka anggaran, minta agensi menandakannya sebagai anggaran.'], who: 'SPPE (pengesahan data)', by: by(21), expect: 'Data yang boleh dipercayai untuk keputusan.' } });

    /* D8 · narrative contradicts the number */
    const contra = [];
    ins.forEach(i => E.kpisOf(i.id).forEach(k => { const l = E.latest(k); if (!l || !l.narrative) return; const s = AI().sentiment(l.narrative), a = E.ach(k); if (a != null && a >= 100 && s < 0) contra.push({ k, l, a }); }));
    if (contra.length) add({ sev: 1, cat: 'data', key: 'contra',
      title: `${contra.length} laporan bercanggah: angka mencapai sasaran tetapi naratif melaporkan masalah`,
      plain: `Contoh ${contra[0].k.id}: angka ${pct(contra[0].a)} daripada sasaran, tetapi agensi menulis “${short(contra[0].l.narrative, 120)}”.`,
      why: 'Naratif sering memberi petanda lebih awal daripada angka. Percanggahan bermaksud sama ada angka terlalu optimis atau masalah baru bermula.',
      evidence: contra.slice(0, 5).map(c => c.k.id).join(', '),
      action: { steps: ['Hubungi pemilik KPI untuk penjelasan ringkas sebelum laporan dibentangkan.'], who: 'SPPE', by: by(14), expect: 'Gambaran sebenar sebelum mesyuarat.' } });

    /* D9 · evidence missing */
    const noEv = st().submissions.filter(s => s.period === rp && (s.flags || []).some(f => /bukti/i.test(f.msg)) && ins.some(i => i.id === (S.kpi(s.kpiId) || {}).initiativeId));
    const subsRp = st().submissions.filter(s => s.period === rp && ins.some(i => i.id === (S.kpi(s.kpiId) || {}).initiativeId));
    if (noEv.length) add({ sev: 1, cat: 'data', key: 'ev',
      title: `${noEv.length} daripada ${subsRp.length} laporan suku ini dihantar tanpa bukti sokongan`,
      plain: 'Angka tanpa bukti sukar dipertahankan jika dipersoal oleh Jawatankuasa, Audit atau Parlimen.',
      why: 'Bukti ringkas (senarai firma, gambar program, invois) memadai.',
      evidence: noEv.slice(0, 6).map(s => s.kpiId).join(', '),
      action: { steps: ['Tetapkan syarat: laporan tanpa bukti tidak akan diluluskan selepas suku ini.', 'Hantar peringatan kepada agensi terlibat melalui Penghantaran & Pengesahan.'], who: 'SPPE', by: by(14), expect: 'Semua angka utama disokong bukti.' } });

    /* D10 · reporting discipline */
    const agencies = st().agencies.filter(a => a.type !== 'Negeri / UPEN').map(a => ({ a, h: E.agencyHistory(a.id), s: E.agencyStats(a.id, { withChildren: false }) })).filter(x => x.s.lead.some(i => ins.includes(i)));
    const repeat = agencies.filter(x => x.h.rows.filter(r => r.late + r.miss > 0).length >= 2);
    if (repeat.length) add({ sev: 2, cat: 'tadbir urus', key: 'late',
      title: `${repeat.length} agensi lewat atau tidak melapor dalam sekurang-kurangnya 2 daripada 4 suku terakhir`,
      plain: `${repeat.map(x => x.a.id).join(', ')} – ini corak berulang, bukan kelewatan sekali-sekala.`,
      why: 'Tanpa laporan tepat masa, amaran awal tidak berfungsi dan masalah hanya diketahui apabila terlambat.',
      evidence: repeat.map(x => `${x.a.id}: ${x.h.rows.map(r => r.miss ? '✕' : r.late ? '!' : '✓').join('')}`).join(' · ') + ' (4 suku terakhir: ✓ tepat masa, ! lewat, ✕ tiada)',
      action: { steps: ['Maklumkan corak ini kepada KSU/KP agensi melalui surat rasmi, bukan e-mel biasa.', 'Minta setiap agensi menamakan pegawai data dan pegawai gantian.', 'Gunakan tangga eskalasi automatik Halatuju 2035 (Notifikasi) tanpa pengecualian.'], who: 'SPPE · KSU/KP agensi', by: by(30), expect: 'Pematuhan pelaporan ≥ 90% pada suku hadapan.' } });

    /* D11 · no outcome KPI */
    const noOutcome = ins.filter(i => { const ks = E.kpisOf(i.id); return ks.length && !ks.some(k => k.type === 'Outcome'); });
    if (noOutcome.length) add({ sev: 2, cat: 'impak', key: 'nooutcome',
      title: `${noOutcome.length} program hanya mengukur aktiviti, bukan perubahan pada firma`,
      plain: `${noOutcome.slice(0, 6).map(i => i.id).join(', ')}${noOutcome.length > 6 ? '…' : ''} hanya mempunyai KPI OUTPUT (cth. bilangan firma dibantu). Tiada KPI HASIL (cth. peningkatan produktiviti firma peserta).`,
      why: 'Tanpa KPI HASIL, mustahil membuktikan program meningkatkan produktiviti – dan sukar mempertahankan peruntukan.',
      evidence: `${noOutcome.length} daripada ${ins.length} program`,
      action: { steps: ['Tambah satu KPI HASIL bagi setiap program: “% peningkatan nilai ditambah per pekerja firma peserta (12 bulan selepas program)”.', 'Kumpul garis dasar firma peserta sekarang – tanpanya perbandingan kemudian tidak boleh dibuat.'], who: 'Pemilik program · SPPE (Kerangka KPI)', by: by(45), expect: 'Setiap program boleh menunjukkan kesan kepada firma.' } });

    /* D12 · evaluation gap */
    const evalDone = new Set(st().evaluations.map(e => e.initId));
    const noEval = ins.filter(i => E.elapsed(i) >= 0.4 && !evalDone.has(i.id));
    if (noEval.length) add({ sev: 2, cat: 'impak', key: 'noeval',
      title: `${noEval.length} program telah melepasi 40% tempoh tanpa sebarang penilaian impak`,
      plain: 'Penilaian impak menjawab soalan paling penting: adakah produktiviti firma meningkat KERANA program, atau ia akan berlaku juga tanpanya?',
      why: 'Keputusan meneruskan, meluaskan atau menghentikan program pada RMK seterusnya memerlukan bukti ini. Jika dimulakan lewat, data garis dasar sudah hilang.',
      evidence: noEval.slice(0, 8).map(i => `${i.id} (${pct(E.elapsed(i) * 100)} tempoh)`).join(' · '),
      action: { steps: ['Pilih 2–3 program terbesar untuk penilaian pertengahan dahulu.', 'Dapatkan senarai firma peserta dan bukan peserta (SSM/PERKESO) – Penilaian Impak › Muat naik CSV.', 'Jalankan penilaian dan bentangkan pulangan setiap RM1 kepada Jawatankuasa.'], who: 'SPPE (unit penilaian)', by: by(90), expect: 'Bukti sebab-akibat dan pulangan pelaburan bagi program utama.' } });

    /* D13 · value for money (cost per firm) */
    const cpf = ins.map(i => ({ i, f: firmsOf(i), sp: +i.spent || 0 })).filter(x => x.f > 0 && x.sp > 0).map(x => ({ ...x, c: x.sp / x.f }));
    const med = cpf.length ? cpf.map(x => x.c).sort((a, b) => a - b)[Math.floor(cpf.length / 2)] : null;
    const costly = med ? cpf.filter(x => x.c > 2 * med) : [];
    const efficient = med ? cpf.filter(x => x.c < 0.6 * med && (E.initScore(x.i) || 0) >= 90) : [];
    if (costly.length) add({ sev: 2, cat: 'kewangan', key: 'cost',
      title: `${costly.length} program dengan kos setiap firma lebih dua kali ganda median`,
      plain: `Median kos setiap firma dibantu ialah ${U.rm(med)}. ${costly.map(x => `${x.i.id}: ${U.rm(x.c)}`).join('; ')}.`,
      why: 'Kos tinggi mungkin wajar (cth. bantuan teknologi mendalam), tetapi perlu justifikasi jelas sebelum peruntukan tambahan.',
      evidence: `${cpf.length} program dengan data firma & perbelanjaan`,
      action: { steps: ['Minta pecahan kos (latihan, perunding, geran, pentadbiran) bagi program berkos tinggi.', 'Bandingkan hasil (bukan sekadar bilangan) – adakah firma ini mencatat peningkatan lebih besar?'], who: 'SPPE · Bahagian Kewangan agensi', by: by(45), expect: 'Justifikasi kos atau penjimatan dikenal pasti.' } });

    /* D14 · concentration on one agency */
    const totB = U.sum(ins.map(i => +i.budget || 0)) || 1, byAg = {};
    ins.forEach(i => { const a = i.leadAgencyId || i.leadAgency; byAg[a] = (byAg[a] || 0) + (+i.budget || 0); });
    const conc = Object.entries(byAg).filter(([, b]) => b / totB > 0.3).sort((a, b) => b[1] - a[1]);
    if (conc.length && ins.length > 3) add({ sev: 1, cat: 'tadbir urus', key: 'conc',
      title: `${conc[0][0]} memegang ${pct(conc[0][1] / totB * 100)} daripada bajet`,
      plain: 'Pergantungan besar pada satu agensi bermaksud kelewatan di agensi itu menjejaskan sebahagian besar program.',
      why: 'Risiko tumpuan sering tidak kelihatan dalam laporan prestasi biasa.',
      evidence: conc.map(([a, b]) => `${a}: ${U.rm(b)}`).join(' · '),
      action: { steps: ['Pastikan agensi ini mempunyai pasukan projek khusus dan pegawai gantian.', 'Pertimbangkan pengagihan sebahagian pelaksanaan kepada rakan pelaksana.'], who: 'SPPE · agensi berkenaan', by: by(60), expect: 'Risiko tumpuan dikurangkan.' } });

    /* D15 · equity across states (Keberhasilan 2) */
    if (!scope.init) {
      const cl3 = Object.entries(C.STATE_PROFILE || {}).filter(([, p]) => p.c === 3).map(([c]) => c);
      const allStates = Object.keys(C.STATE_PROFILE || {});
      const insCl3 = ins.filter(i => E.statesOf(i).some(s => cl3.includes(s))).length, insAny = ins.filter(i => E.statesOf(i).length).length;
      const shareStates = cl3.length / (allStates.length || 1), shareIns = insAny ? insCl3 / insAny : null;
      if (shareIns != null && shareIns < shareStates) add({ sev: 2, cat: 'impak', key: 'equity',
        title: `Negeri kluster Pengukuhan hanya menerima ${pct(shareIns * 100)} program`,
        plain: `Negeri dengan produktiviti paling rendah (${cl3.map(c => (C.STATES.find(x => x[0] === c) || [c, c])[1]).join(', ')}) mewakili ${pct(shareStates * 100)} negeri, tetapi menerima bahagian inisiatif yang lebih kecil.`,
        why: 'Keberhasilan 2 kajian ialah mengurangkan jurang produktiviti antara negeri. Jika inisiatif tertumpu di negeri maju, jurang akan melebar.',
        evidence: `${insCl3} daripada ${insAny} program berlokasi menyentuh negeri kluster Pengukuhan`,
        action: { steps: ['Semak program yang boleh diperluas ke negeri kluster Pengukuhan (Peta › Kluster).', 'Libatkan UPEN negeri berkenaan dalam pemilihan program baharu.'], who: 'SPPE · UPEN', by: by(90), expect: 'Liputan negeri selari dengan Keberhasilan 2.' } });
    }

    /* D16 · agendas without initiatives */
    if (!scope.sector && !scope.init) {
      const ag = E.agendaList ? E.agendaList() : [];
      const empty = ag.filter(a => !ins.some(i => i.agenda === a.id || (i.agendas2 || []).includes(a.id)));
      if (empty.length) add({ sev: 1, cat: 'liputan', key: 'agenda',
        title: `${empty.length} agenda tindakan nasional belum mempunyai sebarang program`,
        plain: empty.slice(0, 5).map(a => `${a.id} ${a.name}`).join('; ') + (empty.length > 5 ? '…' : ''),
        why: 'Kerangka nasional menganggap setiap agenda menyumbang kepada sasaran. Agenda kosong bermaksud sebahagian kekangan produktiviti tidak ditangani.',
        evidence: `${empty.length} daripada ${ag.length} agenda`,
        action: { steps: ['Bawa senarai ini ke kitaran cadangan seterusnya (Program Produktiviti Negara › Cadang program).', 'Kenal pasti program sedia ada di kementerian lain yang boleh dipautkan ke agenda ini.'], who: 'SPPE · urus setia Teras', by: by(90), expect: 'Semua agenda mempunyai sekurang-kurangnya satu inisiatif.' } });
    }

    /* D17 · systemic themes (problem narratives in ≥3 sectors) */
    if (!scope.sector && !scope.init) {
      const probs = secs.map(s => ({ s, ns: AI().narratives(s.id).filter(n => AI().sentiment(n.text) < 0) }));
      Object.keys(C.THEMES).forEach(th => {
        const hit = probs.map(p => ({ s: p.s, ns: p.ns.filter(n => AI().themes(n.text).includes(th)) })).filter(p => p.ns.length);
        if (hit.length < 3) return;
        const seen = new Set(), ex = hit.flatMap(p => p.ns).filter(n => { const k = n.text.trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 2);
        const pl = I.PLAYBOOK[th];
        add({ sev: 2, cat: 'sistemik', key: 'sys-' + th,
          title: `Masalah “${th}” dilaporkan di ${hit.length} sektor – ini isu sistemik, bukan masalah satu agensi`,
          plain: `Dilaporkan sebagai halangan oleh ${hit.map(p => p.s.id).join(', ')}. Contoh: ${ex.map(n => `“${short(n.text, 90)}” (${n.kpi.id})`).join('; ')}.`,
          why: 'Masalah yang sama di banyak sektor tidak dapat diselesaikan oleh setiap agensi secara berasingan – ia memerlukan satu penyelesaian pusat yang dipersetujui di peringkat Jawatankuasa. Satu keputusan pusat lebih murah dan lebih pantas daripada banyak penyelesaian berasingan.',
          evidence: hit.map(p => `${p.s.id}: ${p.ns.length} laporan`).join(' · '),
          action: pl ? { steps: ['Bentangkan isu ini sebagai satu kertas keputusan rentas sektor kepada Jawatankuasa.'].concat(pl.steps.slice(0, 2)), who: 'SPPE (penyelaras) · ' + pl.who, by: by(pl.days + 15), expect: 'Satu penyelesaian pusat menggantikan banyak penyelesaian berasingan.' }
            : { steps: ['Bentangkan isu ini sebagai kertas rentas sektor.'], who: 'SPPE', by: by(45), expect: 'Penyelesaian pusat.' } });
      });
    }

    /* D18 · stale open issues */
    const old = st().issues.filter(x => x.status === 'Open' && ins.some(i => i.id === x.initiativeId) && U.days(x.created, U.today()) > 60);
    if (old.length) add({ sev: 1, cat: 'tadbir urus', key: 'issues',
      title: `${old.length} isu terbuka melebihi 60 hari tanpa penyelesaian`,
      plain: old.slice(0, 3).map(x => `${x.initiativeId}: ${short(x.text, 70)} (${U.days(x.created, U.today())} hari)`).join('; '),
      why: 'Isu yang lama terbuka biasanya memerlukan keputusan di peringkat lebih tinggi – bukan tindakan tambahan di peringkat pegawai.',
      evidence: `${old.length} isu`,
      action: { steps: ['Naikkan isu ini ke peringkat Pengarah / KSU melalui butang Eskalasi.', 'Tetapkan tarikh keputusan bagi setiap isu.'], who: 'Pemilik isu · SPPE', by: by(21), expect: 'Isu ditutup atau diputuskan.' } });

    /* positives – what is working */
    const good = [];
    const impr = risks.filter(x => x.sc != null && E.initScore(x.i, pp) != null && x.sc - E.initScore(x.i, pp) >= 5).sort((a, b) => (b.sc - E.initScore(b.i, pp)) - (a.sc - E.initScore(a.i, pp)));
    if (impr.length) good.push(`${impr.length} program bertambah baik sekurang-kurangnya 5 mata sejak suku lepas – paling ketara ${impr.slice(0, 3).map(x => `${x.i.id} (+${U.fmt(x.sc - E.initScore(x.i, pp), 0)})`).join(', ')}.`);
    const ahead = risks.filter(x => x.sc != null && x.sc >= 105);
    if (ahead.length) good.push(`${ahead.length} program mendahului jadual (${ahead.slice(0, 4).map(x => x.i.id).join(', ')}). Kenal pasti amalan mereka untuk dikongsi dengan program lain.`);
    if (efficient.length) good.push(`Nilai untuk wang terbaik: ${efficient.slice(0, 3).map(x => `${x.i.id} (${U.rm(x.c)} setiap firma, ${pct(E.initScore(x.i))} kemajuan)`).join('; ')} – calon untuk diperluas jika bukti impak menyokong.`);
    const bestSec = gapSecs.filter(x => x.g >= x.tgt - 0.3);
    if (bestSec.length) good.push(`Pertumbuhan produktiviti ${bestSec.map(x => x.s.name).join(', ')} sudah hampir atau melepasi sasaran.`);

    /* ---------- ranking ---------- */
    F.sort((a, b) => b.sev - a.sev);
    const key = F.filter(f => f.sev >= 2).slice(0, 3);
    const rest = F.filter(f => !key.includes(f));

    /* ---------- economic analysis ---------- */
    const tj = C.FRAMEWORK.trajectory, yrs = tj.years, av = tj.actual, li = av.map((v, n) => v != null ? n : -1).filter(n => n >= 0), iL = li[li.length - 1];
    const gAct = C.FRAMEWORK.growth.actual, tgtEnd = tj.target[tj.target.length - 1], yEnd = yrs[yrs.length - 1];
    const gReq = (Math.pow(tgtEnd / av[iL], 1 / (yEnd - yrs[iL])) - 1) * 100;
    const at = g => av[iL] * Math.pow(1 + g / 100, yEnd - yrs[iL]);
    const perTenth = at(gAct + 0.1) - at(gAct);
    const W = C.SECTOR_GDP_SHARE || {}, useGdp = Object.keys(W).length > 0;
    const contrib = gapSecs.map(x => { const w = useGdp ? (W[x.s.id] || 0) : U.sum(E.initsOf(x.s.id).map(i => +i.budget || 0)); return { ...x, w, gap: Math.max(0, x.tgt - x.g) }; });
    const wSum = U.sum(contrib.map(x => x.w)) || 1; contrib.forEach(x => { x.share = x.w / wSum; x.c = x.share * x.gap; });
    const cSum = U.sum(contrib.map(x => x.c)) || 1; contrib.sort((a, b) => b.c - a.c);
    const top3 = contrib.slice(0, 3), top3share = U.sum(top3.map(x => x.c)) / cSum;
    const fcs = risks.map(x => x.fc).filter(v => v != null), likely = fcs.filter(v => v >= 50).length;
    const scen = U.wmean(ins.map(i => { const s = E.initScore(i); return s != null && s < 70 ? 90 : s; }), ins.map(i => +i.budget || 1));
    const firmsAll = U.sum(ins.map(firmsOf)), spentAll = U.sum(ins.map(i => +i.spent || 0)), budgetAll = U.sum(ins.map(i => +i.budget || 0));
    const evid = { outcome: ins.length - noOutcome.length, evaluated: ins.filter(i => evalDone.has(i.id)).length, total: ins.length };
    const econ = { gAct, gReq, perTenth, contrib, top3, top3share, useGdp, likely, nfc: fcs.length, scen, score, firmsAll, spentAll, budgetAll, med, cpf, evid, yEnd, period: C.FRAMEWORK.growth.period };

    /* ---------- plain-language summary ---------- */
    const redN = risks.filter(x => x.sc != null && x.sc < 70).length;
    const plain = [
      `Secara keseluruhan, ${noun} ${I.word(score)}: ${pct(score)} daripada yang sepatutnya dicapai setakat ${rp}${scoreP != null ? `, ${score >= scoreP ? 'naik' : 'turun'} ${U.fmt(Math.abs(score - scoreP), 1)} mata berbanding suku lepas` : ''}.`,
      initObj ? `Risiko: ${I.riskWord(risks[0]?.r.risk)} (${risks[0]?.r.risk}/100). Jika trend semasa berterusan, sasaran akhir ${I.probWord(risks[0]?.fc)}.` : redN ? `${redN} daripada ${withScore.length} program jauh ketinggalan dan memerlukan tindakan segera${red[0] ? ` – paling kritikal ${red[0].i.id} (${short(red[0].i.name, 50)})` : ''}.` : 'Tiada program yang jauh ketinggalan.',
      onTrackNoImpact.length ? (scope.sector || initObj ? `Perkara paling penting: walaupun kerja berjalan ikut jadual, pertumbuhan produktiviti sektor ${onTrackNoImpact[0].s.name} (${U.fmt(onTrackNoImpact[0].g, 1)}%) masih di bawah sasaran ${U.fmt(onTrackNoImpact[0].tgt, 1)}% – kesan belum kelihatan.` : `Perkara paling penting: walaupun kebanyakan kerja berjalan ikut jadual, produktiviti ${onTrackNoImpact.length} sektor masih belum naik ke paras sasaran – kesan program belum kelihatan.`) : (!scope.init ? 'Pertumbuhan produktiviti sektor bergerak seiring dengan pelaksanaan.' : ''),
      (key[0] || F[0]) ? `Tindakan pertama yang dicadangkan: ${(key[0] || F[0]).action.steps[0].charAt(0).toLowerCase() + (key[0] || F[0]).action.steps[0].slice(1)}` : ''
    ].filter(Boolean);

    /* ---------- questions for the committee ---------- */
    const questions = [];
    if (onTrackNoImpact.length) questions.push(`Bila kesan pelaksanaan dijangka kelihatan pada produktiviti sektor ${onTrackNoImpact[0].s.name}, dan apakah petunjuk awal yang membuktikannya?`);
    if (red[0]) questions.push(`Apakah satu keputusan yang diperlukan daripada Jawatankuasa hari ini untuk memulihkan ${red[0].i.id}?`);
    if (hidden.length || back.length) questions.push('Sasaran mana yang patut dipinda secara rasmi sekarang, daripada gagal secara mengejut pada akhir tempoh?');
    if (noEval.length) questions.push(`Program mana yang akan dinilai impaknya dahulu, dan bila keputusan dibentangkan?`);
    if (repeat.length) questions.push(`Apakah tindakan terhadap agensi yang berulang kali lewat melapor (${repeat.slice(0, 3).map(x => x.a.id).join(', ')})?`);
    if (costly.length) questions.push('Adakah kos setiap firma yang tinggi disokong oleh hasil yang lebih besar?');

    /* ---------- 30-60-90 action plan ---------- */
    const plan = F.slice(0, 10).map(f => ({ what: f.action.steps[0], who: f.action.who, by: f.action.by, expect: f.action.expect, ref: short(f.title, 90) })).sort((a, b) => Date.parse(a.by) - Date.parse(b.by));

    return { withScore, rp, pp, ins, secs, score, scoreP, risks, key, rest, all: F, good, econ, plain, questions, plan, red, verdict: I.word(score) };
  };
})(window.PULSE);
