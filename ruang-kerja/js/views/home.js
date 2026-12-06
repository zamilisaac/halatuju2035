/* Halatuju 2035 · Home / Command Centre with interactive Malaysia map (navigation + geographic M&E) */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG, MAP = P.MAP;
  const st = () => S.state;
  const V = P.V, A = P.A;
  const VIEWS = { all: '-15 -15 1225 430', pen: '-25 -15 370 410', bor: '575 -15 640 430' };
  const stateName = c => (C.STATES.find(x => x[0] === c) || [c, c])[1];
  const IC = {
    cal: '<path d="M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    gauge: '<path d="M12 14V5a2 2 0 1 0-4 0v9a4 4 0 1 0 4 0zM10 10v6"/>',
    star: '<path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'
  };
  const svgI = (p, cls = '') => `<svg viewBox="0 0 24 24" class="i ${cls}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  P.svgI = svgI;

  // filtered initiatives according to map filters
  const scopeInits = q => E.visibleInits().filter(i => (!q.sector || i.sectorId === q.sector) && (!q.status || E.rag(E.initScore(i)) === q.status));

  const fillFor = (mode, ss, code) => {
    const pr = E.profile(code);
    if (mode === 'productivity') { if (!pr) return '#eef1ec'; const NAT = C.NATIONAL_LP_2024, g = (pr.lp - NAT) / NAT; return g >= 0 ? `hsl(240,${5 + Math.min(g, 0.35) * 8}%,${88 - Math.min(g, 0.35) * 80}%)` : `hsl(357,${55 + Math.min(-g, 0.4) * 90}%,${93 - Math.min(-g, 0.4) * 70}%)`; }   // tema: kelabu-hitam atas purata, merah bawah
    if (mode === 'cluster') { const cl = E.cluster(code); return cl ? ({ 1: '#d4d4d8', 2: '#fbc9cc', 3: '#f4959b' })[cl.n] : '#eef1ec'; }
    if (!ss.n) return '#eef1ec';
    if (mode === 'risk') return U.heat(ss.risk || 0);
    if (mode === 'coverage') return `hsl(357,${35 + Math.min(ss.n, 6) * 9}%,${93 - Math.min(ss.n, 6) * 5}%)`;
    const r = E.rag(ss.score); return { green: '#cdebd3', amber: '#fbe3b4', red: '#f7c9c4', grey: '#eef1ec' }[r];
  };
  const stateAria = (s, ss) => { const pr = E.profile(s.id); return `${stateName(s.id)}${pr ? `, produktiviti RM${U.fmt(pr.lp, 0)} setiap pekerja, kluster ${C.CLUSTERS[pr.c][0]}` : ''}, ${ss.n} program${ss.n ? ', kemajuan ' + U.pct(ss.score) : ''}`; };

  const mapSVG = q => {
    const inits = scopeInits(q), mode = q.mode || 'productivity';
    const stats = Object.fromEntries(MAP.states.map(s => [s.id, E.stateStats(s.id, inits)]));
    const paths = MAP.states.map(s => {
      const ss = stats[s.id], sel = q.state === s.id;
      return `<path d="${s.d}" class="st ${sel ? 'sel' : ''} ${q.state && !sel ? 'dim' : ''}" fill="${fillFor(mode, ss, s.id)}" data-a="map-state" data-code="${s.id}" tabindex="0" role="button" aria-label="${U.esc(stateAria(s, ss))}" aria-pressed="${sel}"><title>${U.esc(stateAria(s, ss))}</title></path>`;
    }).join('');
    const small = ['MLK', 'PLS', 'PNG', 'LBN'];
    const rOf = id => { const n = stats[id].n; return n ? Math.min(6 + Math.min(n, 8) * 1.8, ['KUL', 'PJY'].includes(id) ? 8 : 99) : 0; };
    const nudge = { PNG: [0, 15, 'middle'], PLS: [0, -10, 'middle'], MLK: [12, 10, 'start'], LBN: [0, -12, 'middle'], NSN: [6, 0, 'middle'], SGR: [-18, 0, 'end'] };
    const labels = MAP.states.filter(s => !['KUL', 'PJY'].includes(s.id)).map(s => {
      const r = rOf(s.id), [dx, dy, anc] = nudge[s.id] || [0, 0, 'middle'];
      const y = s.cy + (nudge[s.id] && dx !== 0 && dy === 0 ? 3 : (dy || (r ? r + 9 : 4)));
      return `<text x="${s.cx + dx}" y="${y}" class="lbl ${small.includes(s.id) ? 'sm' : ''}" text-anchor="${anc}" aria-hidden="true">${stateName(s.id).replace('WP ', '').toUpperCase()}</text>`;
    }).join('');
    const markers = MAP.states.map(s => {
      const ss = stats[s.id]; if (!ss.n) return '';
      const r = rOf(s.id), sel = q.state === s.id;
      return `<g class="mk" data-a="map-state" data-code="${s.id}" aria-hidden="true"><circle cx="${s.cx}" cy="${s.cy}" r="16" class="hit"/><circle cx="${s.cx}" cy="${s.cy}" r="${r}" class="halo ${sel ? 'on' : ''}"/><circle cx="${s.cx}" cy="${s.cy}" r="${sel ? 5 : 4}" class="${sel ? 'core-sel' : 'core'}"/><text x="${s.cx}" y="${s.cy + 3}" class="mk-n">${ss.n}</text></g>`;
    }).join('');
    return `<svg id="mymap" viewBox="${VIEWS[q.view || 'all']}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Peta Malaysia – pilih negeri"><text x="485" y="300" class="sea" text-anchor="middle" aria-hidden="true">LAUT CHINA SELATAN</text>${paths}${markers}${labels}</svg>`;
  };

  const legend = mode => {
    if (mode === 'productivity') return `<span><i style="background:hsl(357,90%,72%)"></i>Bawah purata nasional</span><span><i style="background:#eef1ec"></i>≈ nasional (RM${U.fmt(C.NATIONAL_LP_2024 / 1000, 1)}k)</span><span><i style="background:hsl(240,8%,60%)"></i>Atas purata</span><span class="muted">· angka dalam bulatan = bilangan program</span>`;
    if (mode === 'cluster') return Object.entries(C.CLUSTERS).map(([n, c]) => `<span><i style="background:${({ 1: '#d4d4d8', 2: '#fbc9cc', 3: '#f4959b' })[n]}"></i>${c[0]}</span>`).join('');
    if (mode === 'risk') return `<span>Rendah</span><span class="grad" style="background:linear-gradient(90deg,${U.heat(0)},${U.heat(50)},${U.heat(100)})"></span><span>Risiko tinggi</span>`;
    if (mode === 'coverage') return '<span>Kurang</span><span class="grad" style="background:linear-gradient(90deg,hsl(357,44%,88%),hsl(357,89%,63%))"></span><span>Lebih banyak inisiatif</span>';
    return '<span><i style="background:#cdebd3"></i>✓ Mengikut sasaran</span><span><i style="background:#fbe3b4"></i>! Berisiko</span><span><i style="background:#f7c9c4"></i>✕ Ketinggalan</span><span><i style="background:#eef1ec"></i>Tiada inisiatif</span>';
  };

  // KPI-tier achievement (HASIL / OUTPUT) for a set of initiatives
  const tierAch = (inits, type, upto) => U.mean(inits.flatMap(i => E.kpisOf(i.id).filter(k => k.type === type).map(k => { const a = E.ach(k, upto); return a == null ? null : Math.min(a, 150); })));
  const outcomeGain = (inits, upto) => U.mean(inits.flatMap(i => E.kpisOf(i.id).filter(k => k.type === 'Outcome' && /%/.test(k.unit)).map(k => E.latest(k, upto)?.value)).filter(v => v != null));

  // AI: 3 things needing attention (plain language)
  const attention = ins => {
    const out = [], rp = E.reportingPeriod();
    const risks = ins.map(i => ({ i, r: AI.risk(i) })).filter(x => x.r.level === 'High').sort((a, b) => b.r.risk - a.r.risk);
    if (risks[0]) out.push(['🔴', `<a href="#initiative--${risks[0].i.id}">${risks[0].i.id}</a> paling berisiko (${risks[0].r.risk}/100) – sebab utama: ${risks[0].r.drivers[0].name.toLowerCase()}.`, risks[0].r.action]);
    const ags = st().agencies.map(a => ({ a, s: E.agencyStats(a.id, { withChildren: false }) })).filter(x => x.s.missing.length).sort((a, b) => b.s.missing.length - a.s.missing.length);
    if (ags[0]) out.push(['📮', `${ags.length} agensi belum menghantar laporan ${rp}; paling banyak tertunggak: <a href="#agensi--${ags[0].a.id}">${ags[0].a.id}</a> (${ags[0].s.missing.length} KPI).`, 'Hantar peringatan melalui Penjejak Urus Setia.']);
    const secs = E.visibleSectors().map(s => ({ s, sc: E.sectorScore(s) })).filter(x => x.sc != null).sort((a, b) => a.sc - b.sc);
    if (secs[0] && E.rag(secs[0].sc) !== 'green') out.push(['📉', `Nexus <a href="#sector--${secs[0].s.id}">${U.esc(secs[0].s.name)}</a> paling ketinggalan – ${U.pct(secs[0].sc)} daripada sasaran setakat ini.`, 'Pertimbangkan mesyuarat semakan prestasi atau pelan pemulihan 100 hari.']);
    const props = st().proposals.filter(p => p.stage === 'Dicadang').length;
    if (out.length < 3 && props) out.push(['📝', `${props} cadangan program menunggu penilaian.`, '<a href="#saringan--cadangan">Nilai cadangan →</a>']);
    return out.slice(0, 3);
  };

  // what changed since last quarter
  const changes = ins => {
    const rp = E.reportingPeriod(), pp = U.pPrev(rp); let up = 0, down = 0;
    ins.forEach(i => { const a = E.rag(E.initScore(i, pp)), b = E.rag(E.initScore(i, rp)); if (a !== 'grey' && b !== 'grey') { if (E.ragOrder[b] > E.ragOrder[a]) up++; else if (E.ragOrder[b] < E.ragOrder[a]) down++; } });
    const subs = st().submissions.filter(s => s.period === rp).length, appr = st().kpis.filter(k => E.actualAt(k, rp)).length;
    return { up, down, subs, appr, nat: E.nationalScore(rp), natP: E.nationalScore(pp) };
  };

  V.dashboard = {
    title: 'Pusat Kawalan', home: true,
    render(param) {
      const q = P.app.q;
      if (param && !q._p) { q._p = 1; if (param === 'kluster') q.mode = 'cluster'; else if (C.STATES.some(x => x[0] === param)) q.state = param; }
      const rp = E.reportingPeriod(), pp = U.pPrev(rp), inits = scopeInits(q), mode = q.mode || 'productivity';
      const scope = q.state ? E.stateStats(q.state, inits) : null;
      const ins = scope ? scope.ins : inits;
      const pr = q.state ? E.profile(q.state) : null;
      const budget = U.sum(ins.map(i => +i.budget || 0)), spent = U.sum(ins.map(i => +i.spent || 0));
      const score = U.wmean(ins.map(i => E.initScore(i)), ins.map(i => +i.budget || 1)), scoreP = U.wmean(ins.map(i => E.initScore(i, pp)), ins.map(i => +i.budget || 1));
      const outA = tierAch(ins, 'Output'), outP = tierAch(ins, 'Output', pp), hasA = tierAch(ins, 'Outcome'), hasP = tierAch(ins, 'Outcome', pp);
      const gain = outcomeGain(ins), gainP = outcomeGain(ins, pp);
      const firmK = ins.flatMap(i => E.kpisOf(i.id).filter(k => /firm|syarikat/i.test(k.unit)));
      const firms = U.sum(firmK.map(k => E.latest(k)?.value || 0)), firmsP = U.sum(firmK.map(k => E.latest(k, pp)?.value || 0));
      const firmPlan = U.sum(firmK.map(k => E.planned(k, rp))) || 1;
      const secs = E.visibleSectors();
      const title = q.state ? stateName(q.state) : q.sector ? S.sector(q.sector).name : 'Malaysia – nasional';
      const watch = P.watchList();
      const alerts = E.notifs().filter(n => ['high', 'critical'].includes(n.severity)).slice(0, 4);
      const gp = U.clamp(firms / firmPlan, 0, 1.2), R = 150, arc = Math.PI * R;
      const tj = C.FRAMEWORK.trajectory, ch = changes(ins), att = attention(ins);
      const fresh = st().kpis.flatMap(k => k.actuals.map(a => a.approvedAt)).filter(Boolean).sort().pop();
      const statesList = MAP.states.map(s => ({ s, ss: E.stateStats(s.id, inits), pr: E.profile(s.id) })).sort((a, b) => (b.pr?.lp || 0) - (a.pr?.lp || 0));
      const natSpark = U.spark([tj.actual[0], tj.actual[1], tj.actual[2]], '#ed1c24');
      const agTop = st().agencies.filter(a => a.type !== 'Negeri / UPEN' && E.initsOfAgency(a.id, { withChildren: false }).length).map(a => ({ a, n: E.initsOfAgency(a.id, { withChildren: false }).length })).sort((x, y) => y.n - x.n).slice(0, 6);
      const late = st().agencies.filter(a => E.agencyStats(a.id, { withChildren: false }).missing.length).length;
      const natSeries = U.pRange(C.blueprintStart, rp).map(p => E.nationalScore(p)).filter(v => v != null);
      const yrs = tj.years, av = tj.actual, li = av.map((v, n) => v != null ? n : -1).filter(n => n >= 0);
      const iL = li[li.length - 1], iP = li[li.length - 2];
      const gImplied = (Math.pow(av[iL] / av[iP], 1 / (yrs[iL] - yrs[iP])) - 1) * 100;
      const gAct = C.FRAMEWORK.growth.actual, gReq = (Math.pow(tj.target[tj.target.length - 1] / av[iL], 1 / (yrs[yrs.length - 1] - yrs[iL])) - 1) * 100;
      const pEndMs = new Date(U.pEnd(rp)).getTime();
      const expSpent = U.sum(ins.map(i => { const a = new Date(i.start).getTime(), b = new Date(i.end).getTime(); return (+i.budget || 0) * U.clamp((pEndMs - a) / (b - a), 0, 1); }));
      const absorb = expSpent ? spent / expSpent : null;
      const agN = st().agencies.filter(a => a.type !== 'Negeri / UPEN' && E.initsOfAgency(a.id, { withChildren: false, leadOnly: true }).length).length;
      const agRows = st().agencies.filter(a => a.type !== 'Negeri / UPEN' && E.initsOfAgency(a.id, { withChildren: false, leadOnly: true }).length).map(a => ({ a, miss: E.agencyStats(a.id, { withChildren: false }).missing.length })).sort((x, y) => y.miss - x.miss);
      const lateL = agRows.filter(x => x.miss).length;
      // Status setiap kotak KPI supaya warnanya bermakna, bukan hiasan.
      // Kemajuan nasional menggunakan E.rag() yang sama dengan lencana
      // keputusan di atas, jadi kedua-duanya tidak boleh bercanggah.
      const ragGap = g => g == null ? 'grey' : g <= 0 ? 'green' : g <= 0.3 ? 'amber' : 'red';
      const ragAbs = a => a == null ? 'grey' : a >= 0.8 ? 'green' : a >= 0.6 ? 'amber' : 'red';
      const ragLate = (n, tot) => n === 0 ? 'green' : (tot && n <= tot / 3) ? 'amber' : 'red';
      const vr = E.rag(score), vtxt = { green: 'Di landasan', amber: 'Berisiko', red: 'Ketinggalan', grey: 'Tiada data' }[vr];
      const pemecut = E.notifs().filter(n => n.type === 'Pemecut' && !n.read).slice(0, 3);
      const dec = [
        ...pemecut.map(n => [U.esc(n.subject).replace('Cadangan ', 'Luluskan '), 'Sektor melepasi ambang risiko Pemecut – memerlukan kelulusan pelan pemulihan 100 hari.', '#performance', 'Semak']),
        ...(st().settings.rankWApproved ? [] : [['Luluskan pemberat Indeks Prestasi Sektor', 'Kedudukan dan Anugerah Kecemerlangan Produktiviti menggunakan pemberat draf (50/20/20/10).', '#performance', 'Semak pemberat']]),
        ...(st().proposals.filter(p => p.stage === 'Dicadang').length ? [[`${st().proposals.filter(p => p.stage === 'Dicadang').length} cadangan program baharu untuk dinilai`, 'Penilaian 5 kriteria impak sebelum dimasukkan ke portfolio kajian.', '#saringan--cadangan', 'Nilai']] : [])
      ].filter(d => !(E.hidden('performance') && d[2] === '#performance')).slice(0, 4);
      const exec = ['SPPE Admin', 'DG', 'Director', 'KSU', 'Minister'].includes(S.user().role);
      const insIds = ins.map(i => i.id);
      const mine = E.missing(rp).filter(k => insIds.includes(k.initiativeId)).map(k => [`${E.subStatus(k, rp) === 'Returned' ? 'Betulkan' : 'Hantar'} laporan ${k.id}`, `${U.esc(k.name)} · tarikh akhir ${U.dt(E.dueDate())}`, '#submissions', E.subStatus(k, rp) === 'Returned' ? 'Betulkan' : 'Hantar', k.id]);
      // Pemerhati/pelawat tidak menghantar laporan, jadi panel "Tindakan anda" hanya untuk peranan yang boleh menghantar
      const panel = exec ? dec : (E.can('submit') ? mine.slice(0, 4) : []);
      const panelT = exec ? 'Keputusan diperlukan daripada Jawatankuasa' : `Tindakan anda · ${mine.length} laporan perlu dihantar`;
      // Kad aluan: pelawat kali pertama perlu tahu ini sistem apa sebelum
      // melihat nombor. Ditutup sekali, tidak muncul lagi selepas itu.
      let seen = true; try { seen = localStorage.getItem('prisma-welcome') === '1'; } catch (e) { }
      const welcome = (seen || q.state || q.sector || q.status) ? '' : `
        <section class="cc-welcome" aria-label="Pengenalan">
          <button class="cw-x" data-a="welcome-close" aria-label="Tutup pengenalan">✕</button>
          <p class="cw-eyebrow">Selamat datang</p>
          <h2>Halatuju 2035</h2>
          <p class="cw-lead">Sistem pemantauan dan penilaian <b>${C.progName}</b> — kajian rasmi ${C.org.split(' · ')[0]}.</p>
          <ul class="cw-l">
            <li><b>Apa yang dipantau</b><span>${ins.length} program produktiviti di bawah 3 teras strategik, sehingga 2035.</span></li>
            <li><b>Soalan yang dijawab</b><span>Adakah kita di landasan untuk sasaran 2035 — dan jika tidak, di mana masalahnya.</span></li>
            <li><b>Siapa melapor</b><span>Kementerian, agensi dan UPEN menghantar kemajuan KPI setiap suku tahun.</span></li>
          </ul>
          <div class="cw-a">
            <button class="btn primary" data-a="welcome-tour">▶ Lawatan berpandu 30 saat</button>
            <button class="btn" data-a="welcome-close">Terus ke papan pemuka</button>
          </div>
        </section>`;
      return `
      ${welcome}
      ${q.state || q.sector || q.status ? '' : `<section class="cc-head" aria-label="Status keseluruhan">
        <div class="cc-t"><span class="eyebrow">Pusat Kawalan · ${C.org.split(' · ')[0]} · 2027–2035</span>
          <h1>${C.progName}</h1></div>
        <div class="cc-id">
          <p class="cc-what">Memantau <b>${ins.length} program</b> produktiviti di bawah 3 teras strategik. Dikemas kini setiap suku tahun.</p>
          <div class="cc-search">${svgI(IC.search)}<input aria-label="Cari" placeholder="Cari program, KPI, sektor atau negeri…" data-input="search" autocomplete="off"><div class="s-res" role="listbox"></div></div>
        </div>
        <div class="cc-verdict v-${vr}">
          <span class="verdict v-${vr}">${vtxt}</span>
          <p>${vr === 'grey' ? 'Belum cukup data untuk menilai kedudukan setakat ini.'
             : `Kemajuan nasional <b>${U.pct(score)}</b> berbanding sasaran yang sepatutnya dicapai setakat ini${lateL ? `, dan <b>${lateL} daripada ${agRows.length} agensi</b> belum lengkap melapor` : ''}.`}</p>
        </div>
        <p class="cc-sub">Tempoh laporan <b>${rp}</b> · tarikh akhir ${U.dt(E.dueDate())} · ${H.freshness()}</p>
        <div class="kstrip">
          <a class="ks k-${vr}" href="#initiatives"><span class="ks-k">Kemajuan nasional ${H.tip('Purata wajaran bajet kemajuan semua program berbanding sasaran yang sepatutnya dicapai setakat ini. Ukuran OUTPUT pelaksanaan – bukan kesan.')}</span>
            <b>${U.pct(score)} ${H.trend(score, scoreP, '%')}</b>${U.spark(natSeries, '#221e20')}<small>${natSeries.length} suku sejak ${C.blueprintStart}</small></a>
          <a class="ks k-${ragGap(gReq == null || gAct == null ? null : gReq - gAct)}" href="#kerangka"><span class="ks-k">Pertumbuhan produktiviti ${H.tip('Pertumbuhan tahunan produktiviti buruh yang dicapai berbanding kadar yang DIPERLUKAN dari tahun terkini hingga 2035 untuk mencapai sasaran trajektori.')}</span>
            <b>${U.fmt(gAct, 1)}% <small>dicapai</small> · ${U.fmt(gReq, 1)}% <small>diperlukan</small></b>
            <small>${gReq > gAct ? `Perlu tambahan <b class="c-red">+${U.fmt(gReq - gAct, 1)} mata</b> setahun hingga 2035` : 'Melepasi kadar diperlukan'}</small></a>
          <a class="ks k-${ragAbs(absorb)}" href="#initiatives"><span class="ks-k">Penyerapan bajet ${H.tip('Perbelanjaan sebenar berbanding perbelanjaan dijangka mengikut masa yang telah berlalu bagi setiap program. Nisbah bawah 0.8 menandakan kelewatan pelaksanaan atau pelaporan kewangan.')}</span>
            <b>${U.pct(budget ? spent / budget * 100 : null)} <small>dibelanja</small> · ${U.pct(budget ? expSpent / budget * 100 : null)} <small>dijangka</small></b>
            <small>${absorb == null ? '–' : absorb < 0.8 ? `<b class="c-red">⚠ Nisbah ${U.fmt(absorb, 2)}</b> – kemajuan ${U.pct(score)} tidak disokong perbelanjaan; semak pelaporan kewangan` : `Nisbah ${U.fmt(absorb, 2)} – selari dengan jadual`}</small></a>
          <a class="ks k-${ragLate(lateL, agRows.length)}" href="#teras--urusetia"><span class="ks-k">Pematuhan pelaporan ${H.tip('Bilangan agensi peneraju yang telah menghantar semua laporan KPI bagi tempoh semasa.')}</span>
            <b>${agRows.length - lateL}/${agRows.length} <small>agensi lengkap</small></b>
            <small>${lateL ? `<b class="c-red">${lateL} agensi</b> belum lengkap · tarikh akhir ${U.dt(E.dueDate())}` : 'Semua agensi telah melapor'}</small></a>
        </div>
      </section>
      ${panel.length ? `<section class="decide" aria-label="${panelT}">
        <div class="dc-h"><h2>${panelT}</h2><span class="muted small">${panel.length} perkara · disusun mengikut keutamaan</span></div>
        <ol class="dc-l">${panel.map((d, n) => `<li><span class="dc-n">${n + 1}</span><div><b>${d[0]}</b><small>${d[1]}</small></div>${d[4] ? `<button class="btn ${n ? '' : 'primary'} sm" data-a="sub-new" data-kpi="${d[4]}">${d[3]} →</button>` : `<a class="btn ${n ? '' : 'primary'} sm" href="${d[2]}">${d[3]} →</a>`}</li>`).join('')}</ol>
      </section>` : (!exec && E.can('submit') ? `<section class="decide done" aria-label="Tindakan anda"><div class="dc-h"><h2>✓ Tiada tindakan diperlukan</h2><span class="muted small">Semua laporan anda bagi ${rp} telah dihantar. Terima kasih.</span></div></section>` : '')}`}
      <section class="ladder" aria-label="Tangga keberhasilan">
        <div class="lad imp"><span class="lad-k">IMPAK · negara ${H.tip('Kesan akhir yang dikejar: produktiviti buruh negara (nilai dihasilkan setiap pekerja). Ini ukuran kejayaan sebenar kajian.')}</span>
          ${pr ? `<b>RM${U.fmt(pr.lp, 0)}</b><span>produktiviti setiap pekerja di ${U.esc(stateName(q.state))} (${C.DOSM_STATE_YEAR}) – ${pr.lp >= C.NATIONAL_LP_2024 ? 'atas' : 'bawah'} purata nasional RM${U.fmt(C.NATIONAL_LP_2024, 0)}</span><span>Pertumbuhan ${C.DOSM_LONG_FROM}–${C.DOSM_STATE_YEAR}: <b class="${pr.cagr < C.NATIONAL_CAGR_LONG ? 'c-red' : 'c-green'}">${pr.cagr}% setahun</b> (nasional ${C.NATIONAL_CAGR_LONG}%)</span>`
            : `<b>RM${U.fmt(av[iL], 0)}</b><span>produktiviti buruh setiap pekerja (${yrs[iL]}) · ${C.FRAMEWORK.growth.basis}</span><span>Pertumbuhan ${C.FRAMEWORK.growth.period}: <b class="${gAct < 3.6 ? 'c-red' : 'c-green'}">${U.fmt(gAct, 1)}% setahun</b> · sasaran RMK13: <b>3.6%</b></span><span>Jurang ke sasaran 2035: <b class="c-red">RM${U.fmt(tj.target[tj.target.length - 1] - tj.bau[tj.bau.length - 1], 0)}</b> setiap pekerja (sasaran vs trend biasa)</span>
            ${Math.abs(gImplied - gAct) > 0.3 ? `<span class="dq">⚠ Semakan data: siri trajektori ${yrs[iP]}–${yrs[iL]} membayangkan ${U.fmt(gImplied, 1)}% setahun, berbeza daripada ${U.fmt(gAct, 1)}% yang dilaporkan. Sahkan asas harga (semasa vs malar) dengan DOSM.</span>` : ''}`}
          ${H.src(C.FRAMEWORK.growth.src)}</div>
        <div class="lad has"><span class="lad-k">HASIL · sektor & firma ${H.tip('Perubahan dalam firma dan sektor yang dibantu – contohnya peningkatan produktiviti firma peserta.')}</span>
          <b>${gain != null ? '+' + U.fmt(gain, 1) + '%' : '–'}${H.trend(gain, gainP, ' mata')}</b><span>perubahan produktiviti firma peserta (sebelum → selepas)</span><span class="dq soft">Belum bukti sebab-akibat – <a href="#impact">lihat Penilaian Impak</a> (banding dengan firma bukan peserta)</span>
          <span>KPI hasil: ${H.ragOf(hasA)} ${U.pct(hasA)} daripada sasaran setakat ini ${H.trend(hasA, hasP, '%')}</span>
          ${H.src(`laporan agensi, disahkan SPPE · ${rp}`)}</div>
        <div class="lad out"><span class="lad-k">OUTPUT · pelaksanaan ${H.tip('Apa yang telah dilaksanakan – contohnya bilangan firma dibantu, pekerja dilatih. Kemajuan output tidak semestinya bermaksud produktiviti meningkat.')}</span>
          <b>${U.pct(outA)}${H.trend(outA, outP, '%')}</b><span>kemajuan KPI output berbanding sasaran setakat ini</span>
          <span>${ins.length} program · jumlah bajet ${U.rm(budget)}</span>
          ${H.src(`Halatuju 2035 · data diluluskan terakhir ${U.dt(fresh)}`)}</div>
      </section>

      <div class="sec-band"><h2>Prestasi mengikut negeri</h2><p>Warna menunjukkan produktiviti negeri berbanding purata nasional. Klik negeri untuk menapis keseluruhan halaman.</p>
      <section class="map-card" aria-label="Peta interaktif">
        <div class="map-wrap" id="map-wrap" data-view="${q.view || 'all'}" ${q.list ? 'hidden' : ''}>${mapSVG(q)}</div>
        ${q.list ? `<div class="state-list"><table class="tbl"><caption class="sr">Senarai negeri</caption><thead><tr><th>Negeri</th><th>Kluster</th><th class="r">Produktiviti ${C.DOSM_STATE_YEAR}</th><th class="r">Pertumbuhan</th><th class="r">Program</th><th>Kemajuan</th></tr></thead><tbody>${statesList.map(x => `<tr><td><a href="#dashboard--${x.s.id}">${stateName(x.s.id)}</a></td><td>${x.pr ? C.CLUSTERS[x.pr.c][0] : '–'}</td><td class="r">${x.pr ? 'RM' + U.fmt(x.pr.lp, 0) : '–'}</td><td class="r">${x.pr ? x.pr.cagr + '%' : '–'}</td><td class="r">${x.ss.n}</td><td>${x.ss.n ? H.ragOf(x.ss.score) : '–'}</td></tr>`).join('')}</tbody></table></div>` : ''}
        <div class="map-top">
          <div class="search">${svgI(IC.search)}<input id="q-search" aria-label="Cari" placeholder="Cari program, KPI, sektor, negeri…" data-input="search" autocomplete="off"><div class="s-res" id="s-res" role="listbox"></div></div>
          <select data-q="sector" class="pillsel" aria-label="Tapis sektor"><option value="">Sektor</option>${H.opts(secs.map(s => [s.id, s.id + ' · ' + s.name]), q.sector)}</select>
          <select data-q="state" class="pillsel" aria-label="Tapis negeri"><option value="">Negeri</option>${H.opts(C.STATES, q.state)}</select>
          <select data-q="status" class="pillsel" aria-label="Tapis status"><option value="">Status</option>${H.opts([['green', 'Mengikut sasaran'], ['amber', 'Berisiko'], ['red', 'Ketinggalan']], q.status)}</select>
        </div>
        ${q.list ? '' : `<div class="map-legend" aria-label="Petunjuk warna">${legend(mode)}</div>
`}
        <div class="map-bl">
          ${q.list ? '' : `<div class="seg" role="group" aria-label="Zum peta">${[['all', 'Malaysia'], ['pen', 'Semenanjung'], ['bor', 'Sabah & Sarawak']].map(([k, l]) => `<button class="${(q.view || 'all') === k ? 'on' : ''}" aria-pressed="${(q.view || 'all') === k}" data-a="map-view" data-v="${k}">${l}</button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Warna peta">${[['productivity', 'Produktiviti negeri'], ['cluster', 'Kluster'], ['delivery', 'Kemajuan inisiatif'], ...(E.pageOk('earlywarning') ? [['risk', 'Risiko']] : []), ['coverage', 'Liputan']].map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" aria-pressed="${mode === k}" data-a="map-mode" data-v="${k}">${l}</button>`).join('')}</div>`}
          <button class="seg-x" data-a="map-list">${q.list ? '🗺 Papar peta' : '☰ Senarai negeri'}</button>
          ${q.state || q.sector || q.status ? '<button class="seg-x" data-a="map-clear">Kosongkan ✕</button>' : ''}
        </div>
      </section>
      </div>

      <div class="home-row${E.internal() ? '' : ' two'}">
        <section class="hcard loc">
          <div class="loc-h"><h2>${U.esc(title)}</h2><button class="fav ${q.state && watch.includes(q.state) ? 'on' : ''}" data-a="watch" aria-label="Pantau negeri ini" title="Pantau negeri ini" ${q.state ? '' : 'disabled'}>${svgI(IC.star)}</button></div>
          ${q.state && pr ? `<div class="prof"><span class="st-chip big" style="--cc:${E.cluster(q.state).color}">Kluster ${E.cluster(q.state).name}</span><span>EPI ${pr.epi} · DMI ${pr.dmi} ${H.tip('EPI = kekuatan ekonomi & produktiviti; DMI = kedalaman dan kematangan industri (0–100).')}</span>${pr.focus ? `<span class="small">Lonjakan: <b>${pr.focus.lonjakan}</b> · Pengupayaan: <b>${pr.focus.pengupayaan}</b></span>` : '<span class="small muted">Sektor fokus negeri: dimuktamadkan dalam Fasa 3</span>'}</div>` : ''}
          <p class="loc-a">${q.state ? `${scope.sectors.length} sektor · ${ins.length} program di ${U.esc(stateName(q.state))}` : `${secs.length} sektor · ${ins.length} program · 14 negeri ${H.tip('13 negeri dan Wilayah Persekutuan. Wilayah Persekutuan Kuala Lumpur, Putrajaya dan Labuan dikira sebagai satu. Data DOSM melaporkan setiap wilayah secara berasingan dalam peta.')}`}</p>
          <div class="loc-b"><span>${ins.slice(0, 5).map(i => `<a href="#initiative--${i.id}">${i.id}</a>`).join(', ') || '—'}${ins.length > 5 ? ' …' : ''}</span><span class="muted">${rp} · tarikh akhir ${U.dt(E.dueDate())}</span></div>
          <div class="mini-tiles">
            <div class="mt-t m-plain">${svgI(IC.cal, 'ic-c')}<div><span>Bajet diperuntuk ${H.tip('Jumlah peruntukan program dalam skop ini.')}</span><b>${U.rm(scope ? scope.budget : budget)}</b></div></div>
            <div class="mt-t m-${firmPlan ? E.rag(firms / firmPlan) : 'grey'}">${svgI(IC.eye, 'ic-c')}<div><span>Firma dibantu ${H.tip('Jumlah syarikat yang telah dibantu oleh program dalam skop ini.')}</span><b>${U.fmt(firms, 0)}</b>${H.trend(firms, firmsP, '')}</div></div>
            <div class="mt-t m-${expSpent ? ragAbs(spent / expSpent) : 'grey'}">${svgI(IC.gauge, 'ic-c')}<div><span>Bajet digunakan ${H.tip('Peratus peruntukan yang telah dibelanjakan setakat ini, berbanding dijangka mengikut masa.')}</span><b>${U.pct(budget ? spent / budget * 100 : null)}</b><small class="muted">dijangka ${U.pct(budget ? expSpent / budget * 100 : null)}</small></div></div>
          </div>
        </section>
        ${E.internal() ? `<section class="hcard attn" aria-label="Perkara perlu perhatian">
          <h2>Isu dikesan</h2><p class="muted small">Dirumus secara automatik daripada data terkini · ${rp}</p>
          <ol class="attn-l">${att.map(([ic, t, a]) => `<li><span class="attn-i" aria-hidden="true">${ic}</span><div><p>${t}</p><small>${a}</small></div></li>`).join('') || '<li><div><p>Tiada isu kritikal minggu ini. 👍</p></div></li>'}</ol>
          <a class="small" href="#earlywarning">Lihat semua risiko →</a>
        </section>` : ''}
        <section class="hcard gauge">
          <div class="g-h"><div><h2>Firma dibantu <small class="tag">OUTPUT</small></h2><p>Berbanding sasaran setakat ${rp}${q.state ? ' di ' + U.esc(stateName(q.state)) : ''}.${gain != null ? ` Firma peserta mencatat purata <b>+${U.fmt(gain, 1)}%</b> produktiviti.` : ''}</p></div></div>
          <svg viewBox="0 0 340 180" class="g-svg" role="img" aria-label="${U.pct(gp * 100)} daripada sasaran firma setakat ini"><path d="M20 170 A150 150 0 0 1 320 170" class="g-bg"/><path d="M20 170 A150 150 0 0 1 320 170" class="g-fg" stroke-dasharray="${arc * Math.min(gp, 1)} ${arc}"/></svg>
          <div class="g-v"><b>${firms >= 1000 ? U.fmt(firms / 1000, 1) + 'k' : U.fmt(firms, 0)}</b><span>${U.pct(gp * 100)} daripada ${U.fmt(firmPlan, 0)} sasaran setakat ini</span></div>
        </section>
      </div>

      <details class="fold fold-sec" data-fold="h-sectors" ${H.isOpen('h-sectors') ? 'open' : ''}><summary class="fold-h fold-band"><h2>Butiran sektor, perubahan & amaran</h2><span class="fold-p">${(() => { const r = secs.map(x => E.rag(E.sectorScore(x))); const n = k => r.filter(x => x === k).length; return `<b class="c-green">${n('green')}</b> mengikut sasaran · <b class="c-amber">${n('amber')}</b> berisiko · <b class="c-red">${n('red')}</b> ketinggalan · ${alerts.length} amaran`; })()}</span><span class="fold-t" aria-hidden="true"></span></summary>
      <div class="home-row r2">
        ${H.card('Sektor (Nexus)', `<div class="sec-list">${secs.map(s => { const sc = E.sectorScore(s), sp = E.sectorScore(s, pp); return `<a href="#sector--${s.id}" class="sl" style="--c:${s.color}"><span class="sl-id">${s.id}</span><span class="sl-n">${U.esc(s.name)}</span>${U.spark(U.pRange(C.blueprintStart, rp).map(p => E.sectorScore(s, p)), s.color)}<span class="sl-v">${U.pct(sc)}${H.trend(sc, sp, '')}</span>${H.rag(E.rag(sc))}</a>`; }).join('')}</div>`, '<a href="#framework--tree">Pokok KPI →</a>', 'p-dir')}
        ${H.card('Apa berubah sejak suku lepas', `<ul class="chg">
            <li class="${ch.nat == null || ch.natP == null ? '' : ch.nat >= ch.natP ? 'ch-ok' : 'ch-warn'}"><b>${U.pct(ch.nat)}</b> kemajuan nasional ${H.trend(ch.nat, ch.natP, '%')}</li>
            <li class="${ch.up ? 'ch-ok' : ''}"><b class="c-green">▲ ${ch.up}</b> program bertambah baik statusnya</li>
            <li class="${ch.down ? 'ch-bad' : ''}"><b class="c-red">▼ ${ch.down}</b> program merosot statusnya</li>
            <li><b>${ch.subs}</b> laporan dihantar · <b>${ch.appr}</b> KPI diluluskan bagi ${rp}</li></ul>`, '', 'p-change')}
        ${H.cardI('Amaran keutamaan tinggi', alerts.length ? `<ul class="alist">${alerts.map(n => `<li>${H.sev(n.severity)} <a href="${n.ref || '#notifications'}">${U.esc(n.subject)}</a><div class="muted small">${n.type} · ${U.dtt(n.createdAt)}</div></li>`).join('')}</ul>` : H.empty('Tiada amaran'), '<a href="#notifications">Semua →</a>', 'p-alert')}
      </div></details>
      <section class="comp" aria-label="Pematuhan pelaporan agensi">
        <div class="dc-h"><h2>Pematuhan pelaporan agensi peneraju · ${rp}</h2><a class="small" href="#teras--urusetia">Penjejak urus setia →</a></div>
        <div class="comp-row">${agRows.map(x => `<a href="#agensi--${x.a.id}" class="cp ${x.miss ? (x.miss > 2 ? 'red' : 'amber') : 'green'}" title="${U.esc(x.a.name)}"><b>${U.esc(x.a.id)}</b><small>${x.miss ? x.miss + ' KPI tertunggak' : '✓ lengkap'}</small></a>`).join('')}</div>
      </section>
      <section class="cta-band"><h2>Jana laporan suku tahunan</h2><p>Laporan rasmi untuk Jawatankuasa – dijana daripada data terkini dengan satu klik.</p><div class="row"><a class="btn" href="#reports">Jana laporan ↗</a><a class="btn ghostw" href="#teras--urusetia">Penjejak urus setia</a></div></section>
      <p class="demo-note">${st().demo ? 'Data demo · nama program ialah placeholder (kecuali Projek RMK-13 MPC – data sebenar). ' : ''}Angka negeri & nasional: DOSM (2024/2025) melalui Laporan Interim JK Pemandu. Kemajuan inisiatif bukan ukuran sebab-akibat – lihat Penilaian Impak.</p>`;
    },
    after() { }
  };

  A['map-state'] = d => { P.app.q.state = P.app.q.state === d.code ? '' : d.code; P.app.render(); };
  A['map-view'] = d => { P.app.q.view = d.v; P.app.render(); };
  A['map-mode'] = d => { P.app.q.mode = d.v; P.app.render(); };
  A['map-list'] = () => { P.app.q.list = !P.app.q.list; P.app.render(); };
  A['map-clear'] = () => { Object.assign(P.app.q, { state: '', sector: '', status: '' }); P.app.render(); };
  // senarai negeri dipantau: pilihan peribadi, disimpan dalam pelayar pengguna
  P.watchList = () => { try { return JSON.parse(localStorage.getItem('prisma-watch') || 'null') || (st().settings.watch || []).slice(); } catch (e) { return []; } };
  A.watch = () => {
    const c = P.app.q.state; if (!c) return; const w = P.watchList();
    const i = w.indexOf(c); i >= 0 ? w.splice(i, 1) : w.push(c);
    try { localStorage.setItem('prisma-watch', JSON.stringify(w)); } catch (e) { }
    P.app.render();
  };
  // live search (navigation)
  A.search = (d, el) => {
    const t = el.value.trim().toLowerCase(), box = el.parentElement.querySelector('.s-res') || document.getElementById('s-res');
    if (t.length < 2) { box.innerHTML = ''; return; }
    const hit = s => String(s || '').toLowerCase().includes(t);
    const res = [
      ...C.STATES.filter(x => hit(x[1]) || hit(x[0])).map(x => ({ ic: '📍', l: x[1], s: 'Negeri', a: `data-a="map-state" data-code="${x[0]}"` })),
      ...st().sectors.filter(x => hit(x.name) || hit(x.id)).map(x => ({ ic: '◆', l: `${x.id} · ${x.name}`, s: 'Sektor', h: '#sector--' + x.id })),
      ...st().initiatives.filter(x => hit(x.name) || hit(x.id) || hit(x.leadAgency)).map(x => ({ ic: '▤', l: `${x.id} · ${x.name}`, s: 'Program', h: '#initiative--' + x.id })),
      ...st().kpis.filter(x => x.initiativeId && (hit(x.name) || hit(x.id))).map(x => ({ ic: '◎', l: `${x.id} · ${x.name}`, s: 'KPI', h: '#initiative--' + x.initiativeId }))
    ].slice(0, 9);
    box.innerHTML = res.map(r => r.h ? `<a href="${r.h}"><i>${r.ic}</i>${U.esc(r.l)}<small>${r.s}</small></a>` : `<a href="#" ${r.a}><i>${r.ic}</i>${U.esc(r.l)}<small>${r.s}</small></a>`).join('') || '<div class="muted small" style="padding:10px">Tiada padanan</div>';
  };

  P.A['welcome-tour'] = () => { P.A['welcome-close'](); P.A['tour-start'](); };
  P.A['welcome-close'] = () => {
    try { localStorage.setItem('prisma-welcome', '1'); } catch (e) { }
    document.querySelector('.cc-welcome')?.remove();
  };
})(window.PULSE);
