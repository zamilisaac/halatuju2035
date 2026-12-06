/* Halatuju 2035 · performance engine: planned path, achievement, RAG, roll-ups (UAE KPI hierarchy) */
(function (P) {
  const U = P.U, E = {};
  const st = () => P.S.state, set = () => st().settings;

  E.reportingPeriod = () => U.pPrev(U.periodOf(U.today()));      // last completed quarter
  E.currentPeriod = () => U.periodOf(U.today());
  E.dueDate = (p = E.reportingPeriod()) => U.addDays(U.pEnd(p), +set().dueDaysAfterQuarter);

  // Planned path: linear trajectory from baseline to target across the KPI's lifetime
  E.planned = (k, p) => {
    const n = U.pDiff(k.startPeriod, k.endPeriod) + 1, i = U.pDiff(k.startPeriod, p) + 1;
    if (!k.cumulative && k.type !== 'Impact') { /* non-cumulative outcomes also follow a ramp */ }
    return k.baseline + (k.target - k.baseline) * U.clamp(i / n, 0, 1);
  };
  E.actualAt = (k, p) => k.actuals.find(a => a.period === p);
  E.latest = (k, upto = E.reportingPeriod()) => { let b = null; k.actuals.forEach(a => { if (a.period <= upto && (!b || a.period > b.period)) b = a; }); return b; };
  // Achievement = progress vs planned path (direction-agnostic), 0–150%
  E.achOf = (k, value, period) => {
    const pl = E.planned(k, period), d = pl - k.baseline;
    if (Math.abs(d) < 1e-9) return 100;
    return U.clamp((value - k.baseline) / d * 100, 0, 150);
  };
  E.ach = (k, upto) => { const a = E.latest(k, upto); return a ? E.achOf(k, a.value, a.period) : null; };
  E.rag = v => v == null ? 'grey' : v >= set().green ? 'green' : v >= set().amber ? 'amber' : 'red';
  E.ragLabel = { green: 'Mengikut sasaran', amber: 'Berisiko', red: 'Ketinggalan', grey: 'Tiada data' };
  E.ragOrder = { green: 3, amber: 2, red: 1, grey: 0 };

  E.kpisOf = id => st().kpis.filter(k => k.initiativeId === id);
  E.initsOf = sid => st().initiatives.filter(i => i.sectorId === sid);
  E.impactOf = sid => st().kpis.find(k => k.sectorId === sid && k.type === 'Impact' && !k.initiativeId);

  // Roll-ups: KPI → initiative (weighted) → sector (budget-weighted) → national
  E.initScore = (init, upto) => {
    const ks = E.kpisOf(init.id);
    return U.wmean(ks.map(k => { const a = E.ach(k, upto); return a == null ? null : Math.min(a, 120); }), ks.map(k => +k.weight || 1));
  };
  E.sectorScore = (sec, upto) => { const ins = E.initsOf(sec.id); return U.wmean(ins.map(i => E.initScore(i, upto)), ins.map(i => +i.budget || 1)); };
  E.nationalScore = (upto, sectors = st().sectors) => U.wmean(sectors.map(s => E.sectorScore(s, upto)), sectors.map(s => U.sum(E.initsOf(s.id).map(i => +i.budget || 0)) || 1));

  E.elapsed = init => U.clamp((U.today() - new Date(init.start)) / ((new Date(init.end) - new Date(init.start)) || 1), 0, 1);
  E.absorption = init => init.budget ? init.spent / init.budget : null;
  E.milestones = init => {
    const t = U.today(), ms = init.milestones || [];
    return { total: ms.length, done: ms.filter(m => m.done).length, overdue: ms.filter(m => !m.done && new Date(m.due) < t).length };
  };
  E.subStatus = (k, p = E.reportingPeriod()) => {
    if (E.actualAt(k, p)) return 'Approved';
    const s = st().submissions.filter(x => x.kpiId === k.id && x.period === p).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return s ? s.status : 'Missing';
  };
  E.missing = (p = E.reportingPeriod()) => st().kpis.filter(k => k.initiativeId && k.startPeriod <= p && k.endPeriod >= p && ['Missing', 'Returned'].includes(E.subStatus(k, p)));
  E.compliance = (kpis, p = E.reportingPeriod()) => { const ks = kpis.filter(k => k.startPeriod <= p); return ks.length ? 100 * ks.filter(k => !['Missing', 'Returned'].includes(E.subStatus(k, p))).length / ks.length : null; };

  // Paparan: semua peranan melihat semua data (model 3 Dis 2026); skop tulis dalam E.canTouchInit
  // Model peranan 3 Dis 2026: semua peranan MELIHAT semua data; skop hanya untuk MENGUBAH (E.canTouchInit) dan Utama/Excel
  E.visibleSectors = () => st().sectors;
  E.visibleInits = () => { const ids = E.visibleSectors().map(s => s.id); return st().initiatives.filter(i => ids.includes(i.sectorId)); };
  /* ---- Kawalan akses: SATU sumber kebenaran ----
     E.PERMS   : kebenaran → peranan yang dibenarkan
     E.ACTIONS : tindakan yang mengubah data → kebenaran yang diperlukan
     Butang ditapis dan setiap klik disemak daripada jadual ini (main.js),
     dan Pentadbiran › Matriks akses memaparkan jadual yang sama. */
  /* Model peranan Halatuju 2035 (diluluskan pemilik 3 Dis 2026)
     Pentadbir · KP/KSU · Sekretariat MPC · Pengarah Bahagian · Pegawai Negeri · Pemerhati
     - Pegawai Negeri (termasuk PM/APM – digabung 3 Dis 2026) = PIC negeri: kemas kini program di negeri sendiri
       DAN program yang dipimpinnya (initiativeId), TERUS dipaparkan tanpa kelulusan; melihat semua. Sekretariat memantau.
     - Excel penuh: KP/KSU, Sekretariat, Pentadbir. Peranan lain: skop sendiri. Setiap muat turun direkod. */
  E.ROLES = ['SPPE Admin', 'KP', 'Secretariat', 'Director', 'State', 'Viewer'];
  // peranan lama → baharu (data tersimpan & token lama)
  E.LEGACY_ROLE = { DG: 'KP', KSU: 'KP', Minister: 'KP', 'Sector Owner': 'Viewer', 'Initiative Owner': 'State' };
  E.normRole = r => E.LEGACY_ROLE[r] || r;
  E.PERMS = {
    admin:   { roles: ['SPPE Admin'], label: 'Pentadbiran: tetapan, pengguna, data, agensi, automasi' },
    monitor: { roles: ['SPPE Admin', 'Secretariat'], label: 'Pantau kemas kini, hantar peringatan & tanya pemilik' },
    edit:    { roles: ['SPPE Admin', 'Secretariat'], label: 'Sunting & betulkan program, aktiviti dan KPI' },
    submit:  { roles: ['SPPE Admin', 'Secretariat', 'State'], label: 'Kemas kini kemajuan (terus dipaparkan, tiada kelulusan)' },
    issue:   { roles: ['SPPE Admin', 'Secretariat', 'State'], label: 'Isu, batu tanda & lampiran' },
    propose: { roles: ['SPPE Admin', 'Secretariat', 'State'], label: 'Cadang program baharu' },
    manage:  { roles: ['SPPE Admin', 'Secretariat'], label: 'Semakan prestasi & rekod keputusan' },
    score:   { roles: ['SPPE Admin', 'Secretariat'], label: 'Nilai & pilih cadangan program' },
    exportAll: { roles: ['SPPE Admin', 'Secretariat', 'KP'], label: 'Muat turun Excel penuh (semua data)' }
  };
  E.ACTIONS = {
    'ai-test': 'admin', 'auto-run': 'admin', 'db-shadow': 'admin', 'data-blank': 'admin', 'data-demo': 'admin', 'ks-import': 'admin', 'ks-tpl': 'admin', 'data-import': 'admin', 'notif-send': 'admin',
    'settings-save': 'admin', 'user-edit': 'admin', 'rank-w': 'admin', 'agency-edit': 'admin', 'import-framework': 'admin', 'imp-save': 'admin',
    'risk-ov': 'monitor', 'sec-remind': 'monitor', 'remind': 'monitor',
    // aliran semak/lulus lama: hanya Pentadbir (untuk membetulkan rekod lama); kemas kini baharu tidak memerlukannya
    'sub-autoverify': 'admin', 'sub-act': 'admin', 'sub-return': 'admin', 'bulk': 'admin',
    'sector-edit': 'edit', 'init-edit': 'edit', 'kpi-edit': 'edit', 'act-edit': 'edit',
    'sub-new': 'submit', 'ex-create': 'submit',
    'acc-new': 'manage', 'acc-update': 'manage', 'acc-close': 'manage', 'review-new': 'manage', 'review-held': 'manage', 'dec-add': 'manage', 'dec-toggle': 'manage',
    'lokasi-set': 'issue', 'issue-add': 'issue', 'issue-close': 'issue', 'issue-esc': 'issue', 'ms-add': 'issue', 'ms-toggle': 'issue', 'att-add': 'issue',
    'prop-new': 'propose', 'prop-edit': 'propose', 'prop-score': 'score', 'prop-select': 'score'
  };
  E.actsOf = initId => (st().activities || []).filter(a => a.initiativeId === initId).sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }));
  E.kpiOfAct = actId => st().kpis.find(k => k.activityId === actId);
  E.hidden = route => (P.CONFIG.HIDDEN_PAGES || []).includes(route);   // ciri KIV – tidak dipaparkan di menu atau pautan
  E.roleCan = (role, perm) => !!(E.PERMS[perm] && E.PERMS[perm].roles.includes(role));
  E.can = perm => E.roleCan(P.S.user()?.role, perm);
  // Boleh pengguna semasa menjalankan tindakan ini? (tindakan baca sahaja sentiasa dibenarkan)
  E.canAct = name => {
    const need = E.ACTIONS[name]; if (!need) return true;
    // pratonton: butang & borang dipaparkan tepat seperti peranan itu; S.save() tidak menyimpan dan data dipulihkan bila pratonton tamat
    return [].concat(need).some(E.can);
  };
  // Halaman yang boleh dibuka (PAGE_ACCESS dalam config.js; kosong = semua halaman untuk semua peranan)
  // Kandungan dalaman (risiko, isu, naratif agensi, markah, bukti) – disembunyikan daripada Pemerhati
  E.internal = () => E.pageOk('earlywarning');
  // Pemilik Sektor/Program hanya boleh membuka halaman sektor/inisiatif dalam sektor sendiri
  E.paramOk = (route, param) => {
    if (!param) return true;
    const vis = E.visibleSectors().map(s => s.id);
    if (route === 'sector') return vis.includes(param);
    if (route === 'initiative') { const i = P.S.init(param); return !i || vis.includes(i.sectorId); }
    return true;
  };
  // Boleh pengguna MENGUBAH rekod program ini? (melihat ditentukan oleh visibleSectors)
  // Boleh pengguna MENGUBAH rekod program ini?
  E.canTouchInit = id => {
    const u = P.S.user(); if (!u || !id) return true;
    if (u.role === 'State') { const i = P.S.init(id); return !!i && E.ownsInit(u, i); }
    return ['SPPE Admin', 'Secretariat'].includes(u.role);
  };
  E.canTouchSector = () => ['SPPE Admin', 'Secretariat'].includes(P.S.user()?.role);
  // Pegawai Negeri: program di negerinya ATAU program yang dipimpinnya sebagai PM/APM
  // negeri di bawah pengguna: pejabat (Office.SRO → JHR, MLK) atau satu negeri (State.JHR)
  E.pejabat = code => (P.CONFIG.PEJABAT || []).find(p => p[0] === code);
  E.pejabatOf = st => (P.CONFIG.PEJABAT || []).find(p => p[2].includes(st));
  E.myStates = (u = P.S.user()) => !u ? [] : u.office ? ((E.pejabat(u.office) || [])[2] || []) : u.state ? [u.state] : [];
  // negeri yang boleh DILIHAT dalam Struktur › Negeri: Pegawai Negeri hanya pejabatnya; peranan lain semua
  E.visibleStates = (u = P.S.user()) => u && u.role === 'State' ? E.myStates(u) : (P.CONFIG.PEJABAT || []).flatMap(p => p[2]);
  E.ownsInit = (u, i) => E.statesOf(i).some(s => E.myStates(u).includes(s)) || (!!u.initiativeId && i.id === u.initiativeId);
  // Program "milik" pengguna (untuk susunan & tonjolan): PM/APM → programnya; Pegawai Negeri → program di negerinya; Pengarah → Bahagiannya
  E.isMine = i => { const u = P.S.user(); if (!u || !i) return false;
    if (u.role === 'State') return E.ownsInit(u, i);
    if (u.role === 'Director') return !!u.bahagian && i.bahagian === u.bahagian;
    return false; };
  E.pageOk = (route, role = P.S.user()?.role) => {
    if (route === 'admin') return role === 'SPPE Admin';
    const allow = (P.CONFIG.PAGE_ACCESS || {})[route];
    return !allow || allow.includes(role);
  };

  // Geography (Malaysia map)
  E.statesOf = i => Array.isArray(i.states) ? i.states : String(i.states || '').split(/[;|, ]+/).filter(Boolean);
  E.initsInState = (code, inits = E.visibleInits()) => inits.filter(i => E.statesOf(i).includes(code));
  E.stateStats = (code, inits = E.visibleInits()) => {
    const ins = E.initsInState(code, inits);
    const share = i => 1 / (E.statesOf(i).length || 1);
    const budget = U.sum(ins.map(i => (+i.budget || 0) * share(i))), spent = U.sum(ins.map(i => (+i.spent || 0) * share(i)));
    const firms = U.sum(ins.flatMap(i => E.kpisOf(i.id).filter(k => /firm|syarikat/i.test(k.unit)).map(k => (E.latest(k)?.value || 0) * share(i))));
    return { ins, n: ins.length, budget, spent, firms, score: U.wmean(ins.map(i => E.initScore(i)), ins.map(i => +i.budget || 1)), risk: U.wmean(ins.map(i => P.AI.risk(i).risk), ins.map(i => +i.budget || 1)), sectors: [...new Set(ins.map(i => i.sectorId))] };
  };

  // Kerangka Produktiviti Nasional helpers
  const FW = () => P.CONFIG.FRAMEWORK;
  E.agendaList = () => FW().pemacu.flatMap(p => p.agenda.map(([id, name]) => ({ id, name, pemacu: p.id, color: p.color })));
  E.agenda = code => E.agendaList().find(a => a.id === code);
  E.pemacu = id => FW().pemacu.find(p => p.id === id);
  E.initsByAgenda = (code, inits = E.visibleInits()) => inits.filter(i => i.agenda === code);
  E.profile = code => P.CONFIG.STATE_PROFILE[code];
  E.cluster = code => { const pr = E.profile(code); return pr ? { n: pr.c, name: P.CONFIG.CLUSTERS[pr.c][0], color: P.CONFIG.CLUSTERS[pr.c][1], dir: P.CONFIG.CLUSTERS[pr.c][2] } : null; };
  E.tier = k => P.CONFIG.KPI_TIER[k.type] || k.type;

  // Agencies (kementerian / agensi / jabatan / UPEN)
  E.agencyById = id => (st().agencies || []).find(a => a.id === id);
  E.agName = id => E.agencyById(id)?.name || id || '–';
  E.leadOf = i => i.leadAgencyId || null;
  E.coOf = i => Array.isArray(i.coAgencyIds) ? i.coAgencyIds : [];
  E.agendasOf = i => [i.agenda].concat(i.agendas2 || []).filter(Boolean);
  E.pemacuOf = i => [...new Set(E.agendasOf(i).map(a => E.agenda(a)?.pemacu).filter(Boolean))];
  E.childrenOf = id => (st().agencies || []).filter(a => a.parent === id);
  // initiatives an agency is responsible for (lead or co); ministry includes its agencies
  E.initsOfAgency = (id, opt = {}) => {
    const ids = [id].concat(opt.withChildren === false ? [] : E.childrenOf(id).map(a => a.id));
    return E.visibleInits().filter(i => ids.includes(E.leadOf(i)) || (!opt.leadOnly && E.coOf(i).some(c => ids.includes(c))));
  };
  E.agencyStats = (id, opt) => {
    const ins = E.initsOfAgency(id, opt), ks = ins.flatMap(i => E.kpisOf(i.id)), rp = E.reportingPeriod();
    const lead = ins.filter(i => [id].concat(E.childrenOf(id).map(a => a.id)).includes(E.leadOf(i)));
    const missing = lead.flatMap(i => E.kpisOf(i.id)).filter(k => k.startPeriod <= rp && ['Missing', 'Returned'].includes(E.subStatus(k, rp)));
    return { ins, lead, ks, missing, compliance: E.compliance(lead.flatMap(i => E.kpisOf(i.id))), score: U.wmean(ins.map(i => E.initScore(i)), ins.map(i => +i.budget || 1)),
      issues: st().issues.filter(x => x.status === 'Open' && ins.some(i => i.id === x.initiativeId)), pemacu: [...new Set(ins.flatMap(i => E.pemacuOf(i)))] };
  };
  // Reporting history per quarter for an agency's lead KPIs: on time / late / missing, and average days vs deadline
  E.agencyHistory = (id, n = 4) => {
    const ids = [id].concat(E.childrenOf(id).map(a => a.id)), rp = E.reportingPeriod();
    const ks = E.visibleInits().filter(i => ids.includes(E.leadOf(i))).flatMap(i => E.kpisOf(i.id));
    const pers = []; let p = rp; for (let k = 0; k < n; k++) { pers.unshift(p); p = U.pPrev(p); }
    const rows = pers.map(per => { let on = 0, late = 0, miss = 0; const days = [];
      ks.filter(k => k.startPeriod <= per).forEach(k => { const a = E.actualAt(k, per); const sub = st().submissions.filter(s => s.kpiId === k.id && s.period === per).sort((x, y) => x.createdAt.localeCompare(y.createdAt))[0];
        const when = sub ? sub.createdAt : a ? a.approvedAt : null; if (!when) { miss++; return; } const d = U.days(E.dueDate(per), when); days.push(d); d <= 0 ? on++ : late++; });
      return { per, on, late, miss, avg: U.mean(days) }; });
    return { rows, avgDays: U.mean(rows.map(r => r.avg).filter(v => v != null)) };
  };
  // Potential overlaps: same primary agenda + shared state + (same Nexus or same lead agency)
  E.overlaps = () => {
    const ins = E.visibleInits(), out = [];
    for (let a = 0; a < ins.length; a++) for (let b = a + 1; b < ins.length; b++) {
      const x = ins[a], y = ins[b]; if (!x.agenda || x.agenda !== y.agenda) continue;
      const sts = E.statesOf(x).filter(s => E.statesOf(y).includes(s)); const sameSec = x.sectorId === y.sectorId, sameLead = E.leadOf(x) && E.leadOf(x) === E.leadOf(y);
      const sc = 3 + sts.length * 2 + (sameSec ? 2 : 0) + (sameLead ? 2 : 0);
      if (sts.length || sameSec || sameLead) out.push({ x, y, sts, sameSec, sameLead, sc });
    }
    return out.sort((p, q) => q.sc - p.sc);
  };
  // KPI quality checks + SMART score (0–5)
  E.kpiQuality = k => {
    const issues = [], init = k.initiativeId && st().initiatives.find(i => i.id === k.initiativeId);
    if (k.target === k.baseline) issues.push('Sasaran sama dengan garis dasar');
    if (!k.target && k.target !== 0) issues.push('Tiada sasaran');
    if (!k.source || /^\[/.test(k.source)) issues.push('Sumber data belum ditetapkan');
    if (!k.owner || /^\[/.test(k.owner)) issues.push('Pemilik belum dinamakan');
    if (!k.formula && k.type !== 'Impact') issues.push('Tiada definisi/formula');
    if (k.unit === '%' && k.cumulative === false && Math.abs(k.target) > 60) issues.push('Sasaran peratus kelihatan terlalu tinggi');
    if (k.type === 'Output' && init && !E.kpisOf(init.id).some(x => x.type === 'Outcome')) issues.push('KPI output tanpa KPI hasil – sukar ukur kesan');
    if (k.initiativeId && !k.activityId) issues.push('Belum dipautkan kepada aktiviti (Kad Skor)');
    if (k.baselineMissing) issues.push('Garis dasar 2026 belum diisi');
    if (k.targetText && String(k.target) !== k.targetText) issues.push(`Sasaran asal "${k.targetText}" – sahkan nilai berangka`);
    if (k.initiativeId && !k.lever) issues.push('Metrik produktiviti yang digerakkan belum dipilih');
    if (['Outcome', 'Impact'].includes(k.type) && k.initiativeId && k.contrib == null) issues.push('Tiada anggaran sumbangan kepada sasaran 4.0%');
    const rp = E.reportingPeriod(); if (k.startPeriod <= U.pPrev(rp) && !E.latest(k, rp)) issues.push('Tiada data dilaporkan');
    const smart = [k.name && k.name.length > 8 && !!k.unit, !!k.unit && !!k.source && !/^\[/.test(k.source || ''), !issues.includes('Sasaran peratus kelihatan terlalu tinggi') && k.target !== k.baseline, !!(init ? init.agenda : k.type === 'Impact'), !!k.endPeriod].filter(Boolean).length;
    return { issues, smart };
  };
  // Sumbangan KPI kepada sasaran pertumbuhan produktiviti MPB 2.0 (mata peratusan)
  E.mpb2 = (ks = st().kpis) => {
    const M = P.CONFIG.MPB2, prog = ks.filter(k => k.initiativeId), gap = Math.round((M.target - M.baseline) * 100) / 100;
    const contrib = Math.round(prog.reduce((a, k) => a + (+k.contrib || 0), 0) * 1000) / 1000;
    return { gap, contrib, share: gap ? contrib / gap : 0, total: prog.length, linked: prog.filter(k => k.activityId).length,
      withLever: prog.filter(k => k.lever).length, withContrib: prog.filter(k => k.contrib != null).length,
      byLever: M.levers.map(([id, name]) => ({ id, name, n: prog.filter(k => k.lever === id).length, pp: Math.round(prog.filter(k => k.lever === id).reduce((a, k) => a + (+k.contrib || 0), 0) * 1000) / 1000 })).filter(x => x.n) };
  };
  // Is a notification addressed to (or relevant for) the current user?
  // Notifikasi yang masih relevan: buang notis ciri KIV (cth. Pemecut) dan notis bagi program/sektor yang sudah tiada (cth. selepas import Kad Skor)
  E.liveNotif = n => { if (n.type === 'Pemecut' && E.hidden('performance')) return false; if (n.ref && n.ref.startsWith('#performance') && E.hidden('performance')) return false;
    const m = /^#initiative--(.+)$/.exec(n.ref || ''); return !m || !!P.S.init(m[1]); };
  E.notifs = () => (P.S.state.notifications || []).filter(E.liveNotif);
  E.forMe = (n, u = P.S.user()) => {
    if (!u) return true; const to = String(n.to || ''), ref = String(n.ref || ''), subj = String(n.subject || '');
    if (u.name && to.includes(u.name)) return true;
    switch (u.role) {
      case 'SPPE Admin': return /SPPE|MPC|urus setia/i.test(to);
      case 'Secretariat': return /SPPE|MPC|urus setia|Sekretariat/i.test(to);
      case 'KP': return /KSU|KP|MPN|Majlis/i.test(to) || n.severity === 'critical';
      case 'State': { const m = /^#initiative--(.+)$/.exec(ref), i = m && P.S.init(m[1]); return !!(i && E.ownsInit(u, i)) || E.myStates(u).some(x => to.includes(x)) || (!!u.initiativeId && subj.includes(u.initiativeId)); }
      case 'Director': { const m = /^#initiative--(.+)$/.exec(ref), i = m && P.S.init(m[1]); return /Pengarah/i.test(to) || !!(u.bahagian && i && i.bahagian === u.bahagian); }
      default: return false;
    }
  };
  E.related = i => {   // interlinked initiatives: shared agenda, shared agency, shared state
    const ag = E.agendasOf(i), ags = [E.leadOf(i)].concat(E.coOf(i)).filter(a => a && !a.startsWith('UPEN')), sts = E.statesOf(i);
    return E.visibleInits().filter(j => j.id !== i.id).map(j => {
      const why = [];
      const a2 = E.agendasOf(j).filter(a => ag.includes(a)); if (a2.length) why.push('Agenda ' + a2.join(', '));
      const g2 = [E.leadOf(j)].concat(E.coOf(j)).filter(a => ags.includes(a)); if (g2.length) why.push('Agensi ' + [...new Set(g2)].join(', '));
      const s2 = E.statesOf(j).filter(s => sts.includes(s)); if (s2.length) why.push('Negeri ' + s2.join(', '));
      return { j, why, w: a2.length * 3 + g2.length * 2 + s2.length };
    }).filter(x => x.w >= 3).sort((a, b) => b.w - a.w);
  };

  // sub-initiative impact scoring (5 criteria, weights 35/25/20/10/10) → 0–100
  E.impactScore = sc => { if (!sc) return null; return P.CONFIG.PROG.criteria.reduce((t, [k, , w]) => t + (+sc[k] || 0) / 5 * w, 0); };
  E.sourceName = c => (P.CONFIG.PROG.sources.find(x => x[0] === c) || [c, c || '–'])[1];
  E.subsInTeras = (t, inits = E.visibleInits()) => inits.filter(i => E.agenda(i.agenda)?.pemacu === t);
  // AI-assisted (heuristic) score suggestion – to be confirmed by the panel
  E.suggestScores = x => {
    const t = +x.target || 0, ag = E.agenda(x.agenda), supp = (x.agendas2 || []).length;
    const txt = String((x.name || '') + ' ' + (x.outcome || '')).toLowerCase();
    return {
      A: Math.min(5, (ag && ag.pemacu === 'T1' ? 4 : 3) + (/(produktiviti|automasi|digital|proses|output|kos)/.test(txt) ? 1 : 0)),
      B: t >= 3000 ? 5 : t >= 1000 ? 4 : t >= 400 ? 3 : t >= 100 ? 2 : 1,
      C: Math.min(5, 2 + supp + (/(rantaian|pembekal|limpahan|inovasi|ekosistem)/.test(txt) ? 1 : 0)),
      D: x.leadAgencyId ? 4 : 2,
      E: t && x.outcome && !/^\[/.test(x.outcome) ? 4 : 2
    };
  };

  P.E = E;
})(window.PULSE);
