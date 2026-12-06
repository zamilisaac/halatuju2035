/* Halatuju 2035 · Utama – papan pemantauan pandangan atas (B1, 3 Dis 2026)
   ---------------------------------------------------------------------
   Menggantikan "Pusat Kawalan". Semua angka dikira daripada data sebenar
   dalam pangkalan data (program, aktiviti Kad Skor, KPI, laporan). Blok yang
   datanya belum wujud (sub-inisiatif MPB, pejabat & negeri) memaparkan
   "Belum ada data", bukan angka contoh.

   Skop ikut peranan (model peranan sedia ada):
   - Pentadbir SPPE, KP/DG, KSU, Menteri, Pengarah: semua program
   - Pemilik Sektor: sektor sendiri · Pemilik Sub-Inisiatif: program sendiri
   - Pemerhati: ringkasan sahaja (tiada senarai tindakan)

   Muat turun Excel (data-a="xlsx-all"): data dalam skop pengguna sahaja.
   Setiap muat turun direkod dalam log audit (pelayar + /api/audit di pelayan).
   --------------------------------------------------------------------- */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, C = P.CONFIG, V = P.V, A = P.A;
  const esc = U.esc, st = () => S.state;
  const FULL = ['SPPE Admin', 'KP', 'Secretariat'];   // Excel penuh & pandangan semua program
  // Pejabat MPC & negeri (struktur diluluskan; pemetaan negeri SRO/NRO/HQ belum disahkan – K10)
  const RAG = { green: 'Di landasan', amber: 'Perlu perhatian', red: 'Ketinggalan', grey: 'Tiada data' };

  // Program dalam skop pengguna semasa
  P.utamaScope = () => {
    const u = S.user() || {}, role = u.role, all = E.visibleInits();
    let inits = all, label = 'Semua program';
    if (role === 'State') { inits = all.filter(i => E.ownsInit(u, i));
      const neg = u.office ? (E.pejabat(u.office) || [, u.office])[1] : u.state ? `Negeri ${(C.STATES.find(x => x[0] === u.state) || [, u.state])[1]}` : '';
      label = [neg, u.initiativeId ? `PM/APM ${u.initiativeId}` : ''].filter(Boolean).join(' · ') || 'Belum ditetapkan'; }
    else if (role === 'Director' && u.bahagian) { inits = all.filter(i => i.bahagian === u.bahagian); label = `Bahagian ${u.bahagian}`; }
    // penapis skop (dropdown Skop) untuk peranan yang melihat semua: Bahagian atau pejabat MPC
    const free = !(role === 'State' || (role === 'Director' && u.bahagian)), f = free ? String((P.app && P.app.q.uscope) || '') : '';
    if (f.startsWith('bhg:')) { const b = f.slice(4); inits = all.filter(i => i.bahagian === b); label = (C.BAHAGIAN.find(x => x[0] === b) || [, b])[1]; }
    else if (f.startsWith('pej:')) { const pj = E.pejabat(f.slice(4)); if (pj) { inits = all.filter(i => E.statesOf(i).some(x => pj[2].includes(x))); label = pj[1]; } }
    return { u, role, inits, all, label, free, filter: f, full: FULL.includes(role), viewer: role === 'Viewer' || !E.internal() };
  };

  const bar = c => { const n = c.green + c.amber + c.red + c.grey || 1; return `<div class="ps-bar ut-bar" role="img" aria-label="${c.green} di landasan, ${c.amber} perlu perhatian, ${c.red} ketinggalan, ${c.grey} tiada data">${['green', 'amber', 'red', 'grey'].map(k => c[k] ? `<i class="b-${k}" style="width:${100 * c[k] / n}%"></i>` : '').join('')}</div>`; };
  const ragCount = ks => ks.reduce((c, k) => (c[E.rag(E.ach(k))]++, c), { green: 0, amber: 0, red: 0, grey: 0 });
  const IC = { cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>', check: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 15l2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 14h.01"/>', scope: '<path d="M3 5h18M6 12h12M10 19h4"/>', dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', chev: '<path d="M6 9l6 6 6-6"/>' };
  const ico = (k, cls = '') => `<svg class="ut-ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  const pctPill = v => v == null ? '<span class="ut-pill grey">–</span>' : `<span class="ut-pill ${v >= 90 ? 'green' : v >= 70 ? 'amber' : 'red'}">${U.pct(v)}</span>`;
  const pctCls = v => v == null ? '' : v >= 90 ? 'c-green' : v >= 70 ? 'c-amber' : 'c-red';

  // angka kad metrik mengira naik (dimatikan jika pengguna memilih "kurangkan gerakan")
  const countUp = () => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('#view .ut-s b').forEach(el => { const m = /^(\d+)(\/(\d+)|%)?$/.exec(el.textContent.trim()); if (!m) return;
      const end = +m[1], tail = m[2] || '', t0 = performance.now(), dur = 700;
      const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e) + tail; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); });
  };
  V.dashboard = {
    title: 'Utama', home: true, after: countUp,
    render() {
      const sc = P.utamaScope(), { inits, role } = sc, ids = new Set(inits.map(i => i.id));
      const rp = E.reportingPeriod(), pp = U.pPrev(rp), due = E.dueDate(rp), today = U.today();
      const kAll = st().kpis.filter(k => ids.has(k.initiativeId));
      const kDue = kAll.filter(k => k.startPeriod <= rp && k.endPeriod >= rp);
      const miss = E.missing(rp).filter(k => ids.has(k.initiativeId));
      const isLate = today > due;
      const rc = ragCount(kAll), attn = rc.red + rc.amber;
      const budget = U.sum(inits.map(i => +i.budget || 0)), spent = U.sum(inits.map(i => +i.spent || 0));
      const fresh = kAll.flatMap(k => k.actuals.map(a => a.approvedAt)).filter(Boolean).sort().pop();
      const acts = inits.flatMap(i => E.actsOf(i.id));
      const sec = {};

      const scopeOpts = sc.free ? [['', 'Semua program']].concat(C.BAHAGIAN.map(([id, n]) => ['bhg:' + id, n]), (C.PEJABAT || []).map(([id, n]) => ['pej:' + id, n])) : [];
      const dd = (cls, label, items) => `<details class="ut-dd ${cls}"><summary>${label}${ico('chev', 'sm')}</summary><div class="ut-dd-m" role="menu">${items}</div></details>`;
      const scopeH = sc.free
        ? dd('scope', `${ico('scope')}<span>Skop: <b>${esc(sc.label)}</b> · ${inits.length} program</span>`,
            `<small>Bahagian</small>${scopeOpts.filter(o => !o[0] || o[0].startsWith('bhg:')).map(([v, l]) => `<button role="menuitem" data-a="ut-scope" data-v="${v}" class="${sc.filter === v ? 'on' : ''}">${esc(l)}</button>`).join('')}<small>Pejabat MPC</small>${scopeOpts.filter(o => o[0].startsWith('pej:')).map(([v, l]) => `<button role="menuitem" data-a="ut-scope" data-v="${v}" class="${sc.filter === v ? 'on' : ''}">${esc(l)}</button>`).join('')}`)
        : `<span class="ut-as">${ico('scope')}<span>Skop: <b>${esc(sc.label)}</b> · ${inits.length} program</span></span>`;
      const xlH = dd('xl', `${ico('dl')}<span>Muat turun Excel</span>`, `<button role="menuitem" data-a="xlsx-all" data-part="all"><b>Buku kerja penuh</b><small>Semua helaian dalam skop ini</small></button>
        <button role="menuitem" data-a="xlsx-all" data-part="prog"><b>Program &amp; aktiviti</b><small>Program, Aktiviti</small></button><button role="menuitem" data-a="xlsx-all" data-part="kpi"><b>KPI &amp; laporan</b><small>KPI, Laporan KPI</small></button><p class="small muted">Setiap muat turun direkod dalam log audit.</p>`);
      sec.head = `<div class="ut-head"><div><h1>Utama</h1><p class="muted">${sc.full ? 'Pandangan atas semua program, aktiviti Kad Skor dan KPI.' : role === 'Viewer' ? 'Ringkasan kemajuan program.' : role === 'State' ? `Program di negeri anda dan program yang anda pimpin. Program lain boleh dilihat di <a href="#initiatives">Program</a>.` : `Pandangan atas ${esc(sc.label.toLowerCase())}.`} Tempoh laporan <b>${rp}</b>.</p></div>
        <div class="row ut-ctl">${scopeH}${xlH}</div></div>`;

      const strip = [
        ['Data sehingga', fresh ? U.dt(fresh) : '–', fresh ? 'laporan terakhir diterima' : 'belum ada laporan', '', 'cal'],
        ['Laporan diterima', `${kDue.length - miss.length}/${kDue.length}`, `KPI wajib lapor bagi ${rp}`, '', 'check'],
        isLate ? ['Lewat', String(miss.length), `melepasi tarikh akhir ${U.dt(due)}`, miss.length ? 'bad' : '', 'clock'] : ['Belum dihantar', String(miss.length), `tarikh akhir ${U.dt(due)}`, miss.length ? 'warn' : '', 'clock'],
        ['Perlu perhatian', String(attn), `KPI kuning atau merah (${rc.red} merah)`, rc.red ? 'bad' : attn ? 'warn' : '', 'alert'],
        ['Perbelanjaan', budget ? U.pct(100 * spent / budget) : '–', budget ? `${U.rm(spent)} daripada ${U.rm(budget)}` : 'peruntukan belum diisi', '', 'wallet']];
      sec.strip = `<section class="ut-strip" aria-label="Ringkasan status">${strip.map(([l, v, s, c, ic]) => `<div class="ut-s ${c || ''}"><span class="ut-sl"><i class="ut-si">${ico(ic)}</i>${l}</span><b>${v}</b><small>${s}</small></div>`).join('')}</section>`;

      // ---- Perlu tindakan ----
      const todo = [];
      if (sc.full) {
        const byInit = {}; miss.forEach(k => { (byInit[k.initiativeId] = byInit[k.initiativeId] || []).push(k); });
        Object.entries(byInit).sort((a, b) => b[1].length - a[1].length).slice(0, 4).forEach(([iid, ks]) => { const i = S.init(iid);
          todo.push([isLate ? 'late' : 'q', `${iid} · ${esc(i?.name || '')}`, i?.owner ? esc(i.owner) : '', `#initiative--${iid}`, 'Lihat', `${ks.length} laporan ${isLate ? 'lewat' : 'belum dihantar'}`]); });
      } else if (E.can('submit')) miss.slice(0, 4).forEach(k => { const ret = E.subStatus(k, rp) === 'Returned';
        todo.push([isLate ? 'late' : 'q', `${k.id} · ${esc(k.name)}`, `tarikh akhir ${U.dt(due)}`, '#submissions', ret ? 'Betulkan' : 'Hantar', ret ? 'dikembalikan' : isLate ? 'lewat' : 'belum dihantar']); });
      E.notifs().filter(n => ['high', 'critical'].includes(n.severity) && !n.read).slice(0, 3).forEach(n => todo.push(['c', esc(n.subject), esc(String(n.body || '').slice(0, 120)), n.ref || '#notifications', 'Buka', n.severity === 'critical' ? 'kritikal' : 'amaran']));
      const weak = kAll.filter(k => E.kpiQuality(k).issues.length >= 3);
      if (weak.length && !sc.viewer) todo.push(['d', 'KPI belum lengkap', 'Sasaran, sumber data, pemilik atau formula belum diisi', '#framework--catalogue', 'Semak', `${weak.length} KPI`]);
      const todoH = `<section class="card ut-todo" aria-label="Perlu tindakan"><div class="card-h"><h3>Perlu tindakan</h3><span class="ut-count">${todo.length ? todo.length + ' perkara' : ''}</span></div>${todo.length
        ? `<ol>${todo.map(([t, h, d, href, b, pill], k) => `<li class="ut-t-${t}${k >= 5 ? ' ut-more' : ''}"><div class="ut-tx"><b>${h}</b>${d ? `<span class="small muted">${d}</span>` : ''}</div><span class="ut-pill ${t === 'late' || t === 'c' ? 'red' : t === 'q' ? 'amber' : 'blue'}">${pill}</span><a class="ut-btn" href="${href}">${b}</a></li>`).join('')}</ol>
          ${todo.length > 5 ? `<button class="ut-expand" data-a="ut-todo" aria-expanded="false"><span>Tunjuk semua (${todo.length})</span>${ico('chev', 'sm')}</button>` : ''}`
        : `<div class="card-b"><p class="muted">✓ Tiada tindakan diperlukan bagi ${rp}.</p></div>`}</section>`;

      // ---- Kepatuhan kemas kini (Bahagian jika ada, jika tidak ikut sektor) ----
      const hasBhg = inits.some(i => i.bahagian);
      const groups = hasBhg ? C.BAHAGIAN.map(([id, n]) => [n, inits.filter(i => i.bahagian === id)]).concat([['Lain-lain', inits.filter(i => !i.bahagian)]])
        : E.visibleSectors().map(s => [`${s.id} · ${s.name}`, inits.filter(i => i.sectorId === s.id)]);
      const compRows = groups.filter(g => g[1].length).map(([n, ps]) => { const ks = st().kpis.filter(k => ps.some(i => i.id === k.initiativeId)); return [n, ps.length, E.compliance(ks, rp), E.compliance(ks, pp)]; });
      // paling rendah di atas; 6 baris dipaparkan supaya sama tinggi dengan "Perlu tindakan", selebihnya dalam dropdown
      compRows.sort((x, y) => (x[2] ?? 999) - (y[2] ?? 999));
      const SHOW = 6, more = Math.max(0, compRows.length - SHOW);
      const compH = `<section class="card ut-comp"><div class="card-h"><h3>Kepatuhan kemas kini</h3><span class="ut-count">% KPI dilaporkan · ${hasBhg ? 'ikut Bahagian' : 'ikut sektor'}</span></div>${compRows.length
        ? `<div class="tbl-wrap"><table class="tbl ut-tbl ut-zebra"><thead><tr><th>${hasBhg ? 'Bahagian' : 'Sektor'}</th><th class="r">Program</th><th class="r">${rp}</th><th class="r">${pp}</th></tr></thead><tbody>${compRows.map(([n, c, a, b], k) => `<tr class="${k >= SHOW ? 'ut-more' : ''}"><td>${esc(n)}</td><td class="r">${c}</td><td class="r">${pctPill(a)}</td><td class="r">${pctPill(b)}</td></tr>`).join('')}</tbody></table></div>
          ${more ? `<button class="ut-expand" data-a="ut-comp" aria-expanded="false"><span>Tunjuk semua (${compRows.length})</span>${ico('chev', 'sm')}</button>` : ''}`
        : '<div class="card-b"><p class="muted">Belum ada program dalam skop anda.</p></div>'}</section>`;
      sec.todo = sc.viewer ? `<div class="ut-g1">${compH}</div>` : `<div class="ut-g2 ut-top">${todoH}${compH}</div>`;

      // ---- Tiga teras ----
      sec.teras = `<h2 class="ut-h2">Tiga teras <a href="#teras" class="small">Buka Teras &amp; Agensi →</a></h2><div class="ut-g3">${C.FRAMEWORK.pemacu.map(p => {
        const ps = inits.filter(i => E.pemacuOf(i).includes(p.id)), ks = kAll.filter(k => ps.some(i => i.id === k.initiativeId)), c = ragCount(ks);
        const s = U.wmean(ps.map(i => E.initScore(i)), ps.map(i => +i.budget || 1));
        return `<a class="card ut-teras" href="#teras" style="--pc:${p.color}"><div class="ut-th"><span class="pm-id sm">${p.id}</span><b>${esc(p.name)}</b></div>
          <div class="ut-big">${s == null ? '–' : U.pct(s)}<small>${s == null ? 'tiada KPI dilaporkan' : 'purata pencapaian KPI berbanding sasaran'}</small></div>${bar(c)}
          <div class="ut-tm"><span><b>${ps.length}</b> program</span><span><b>${ks.length}</b> KPI</span><span class="c-red"><b>${c.red}</b> merah</span></div>
          <div class="small muted">Sub-inisiatif MPB: belum ada data (fasa B2)</div></a>`; }).join('')}</div>`;

      // ---- Bahagian · Kad Skor ----
      if (acts.length) {
        const rows = C.BAHAGIAN.map(([id, n]) => [n, inits.filter(i => i.bahagian === id)]).filter(g => g[1].length).map(([n, ps]) => {
          const as = ps.flatMap(i => E.actsOf(i.id)), ks = as.map(a => E.kpiOfAct(a.id)).filter(Boolean), rep = ks.filter(k => E.latest(k)), c = ragCount(ks);
          const avg = U.wmean(rep.map(k => Math.min(E.ach(k), 120)), rep.map(() => 1)), b = U.sum(ps.map(i => +i.budget || 0)), sp = U.sum(ps.map(i => +i.spent || 0));
          return `<tr><td><b>${esc(n)}</b><div class="small muted">${ps.length} program</div></td><td class="r">${as.length}</td><td class="r">${rep.length}/${ks.length}</td><td class="r">${pctPill(avg)}</td><td>${bar(c)}</td><td class="r">${b ? U.rm(b) : '–'}</td><td class="r">${b ? U.pct(100 * sp / b) : '–'}</td></tr>`; });
        sec.bhg = `<section class="card"><div class="card-h"><h3>Bahagian · Kad Skor</h3><a href="#framework--kadskor" class="small">Buka Kad Skor →</a></div><div class="tbl-wrap"><table class="tbl ut-tbl ut-zebra"><thead><tr><th>Bahagian</th><th class="r">Aktiviti</th><th class="r">KPI dilapor</th><th class="r">Purata pencapaian</th><th>Status</th><th class="r">Peruntukan</th><th class="r">Belanja</th></tr></thead><tbody>${rows.join('') || '<tr><td colspan="7" class="muted">Aktiviti belum dipautkan kepada Bahagian.</td></tr>'}</tbody></table></div></section>`;
      } else sec.bhg = `<section class="card"><div class="card-h"><h3>Bahagian · Kad Skor</h3></div><div class="card-b"><p class="muted">Belum ada data Kad Skor.${E.can('admin') ? ' Import Kad Skor PSO di <a href="#admin">Pentadbiran › Data</a>.' : ''}</p></div></section>`;

      // ---- Pejabat MPC & negeri (fasa B7) ----
      // Pejabat MPC & negeri: data sebenar daripada tag negeri program; Pegawai Negeri hanya pejabatnya
      const vis = E.visibleStates(sc.u), pejs = (C.PEJABAT || []).filter(p => p[2].some(x => vis.includes(x)));
      sec.pej = `<h2 class="ut-h2">Pejabat MPC dan negeri <a href="#negeri" class="small">Buka Negeri →</a></h2><div class="ut-g4">${pejs.map(([k, n, ns]) => {
        const ps = sc.all.filter(i => E.statesOf(i).some(x => ns.includes(x))), s = P.negeriStats(ps);
        const stt = !s.n ? 'none' : s.red > s.n ? 'bad' : (s.miss && U.today() > E.dueDate()) || s.amber ? 'warn' : 'ok';
        const pill = { none: ['Belum ada program', 'grey'], ok: ['Di landasan', 'green'], warn: ['Perlu perhatian', 'amber'], bad: ['Ketinggalan', 'red'] }[stt];
        return `<a class="ut-pej st-${stt}" data-pej="${k}" href="#negeri--${ns.find(x => vis.includes(x))}"><div><b>${esc(n)}</b><span class="pill ${pill[1]}">${pill[0]}</span></div><div class="ut-ns">${ns.map(x => `<span class="tag">${x}</span>`).join('')}</div>
          <div class="small muted">${s.n} program · ${s.due ? `${s.recv}/${s.due} laporan` : 'tiada laporan wajib'}${s.miss ? ` · ${s.miss} belum` : ''}</div></a>`; }).join('')}</div>`;

      // ---- Trend + impak nasional ----
      const per = U.pRange(C.blueprintStart, rp).slice(-8);
      const ser = per.map(p => U.wmean(inits.map(i => E.initScore(i, p)), inits.map(i => +i.budget || 1)));
      const trendH = H.card('Trend kemajuan', ser.filter(v => v != null).length >= 2
        ? U.lineChart({ labels: per, h: 200, yMin: 0, yFmt: v => U.fmt(v, 0) + '%', series: [{ name: 'Purata pencapaian KPI', color: '#ed1c24', values: ser }] }) + '<p class="small muted">Purata pencapaian KPI berbanding sasaran setiap suku tahun (berwajaran peruntukan).</p>'
        : '<p class="muted">Belum cukup data untuk trend (perlu sekurang-kurangnya dua suku tahun yang dilaporkan).</p>', `<span class="small muted">${per[0]} – ${rp}</span>`);
      const M = C.MPB2;
      const impH = `<section class="card ut-imp"><div class="card-h"><h3>Impak nasional</h3><span class="small muted">sumber: DOSM</span></div><div class="card-b"><div class="ut-imp-r"><div><span>Pertumbuhan produktiviti buruh</span><b>${M.baseline}%</b><small>purata 2015–2025</small></div><div><span>Sasaran RMK13</span><b>${M.rmk13}%</b><small>2026–2030</small></div><div><span>Sasaran 2035</span><b>${M.target}%</b><small>2031–2035</small></div></div>
        <div class="ut-gap"><i style="width:${Math.round(M.baseline / M.target * 100)}%"></i></div><p class="small muted">Jurang ${(M.target - M.baseline).toFixed(1)} mata peratusan setahun ke sasaran ${M.target}%. Dikemas kini apabila DOSM menerbitkan data tahunan.</p></div></section>`;
      sec.comp = `<div class="ut-g2">${trendH}${impH}</div>`;

      const order = sc.viewer ? ['strip', 'teras', 'bhg', 'pej', 'comp'] : role === 'State' ? ['strip', 'todo', 'pej', 'teras', 'bhg', 'comp'] : ['strip', 'todo', 'teras', 'bhg', 'pej', 'comp'];
      if (sc.viewer) sec.teras = sec.teras + sec.todo;   // Pemerhati: kepatuhan selepas teras, tanpa senarai tindakan
      return `<div class="ut">${sec.head}${order.map(k => sec[k] || '').join('')}</div>`;
    }
  };

  /* ---------- Muat turun Excel (skop pengguna) ---------- */
  const xlsx = () => U.loadScript('js/vendor/xlsx.full.min.js').then(() => window.XLSX);
  P.exportRows = () => {
    const sc = P.utamaScope(), ids = new Set(sc.inits.map(i => i.id)), rp = E.reportingPeriod();
    const ks = st().kpis.filter(k => ids.has(k.initiativeId));
    const n = v => v == null || v === '' || isNaN(v) ? '' : Math.round(v * 10) / 10;
    const sheets = {
      Program: sc.inits.map(i => ({ ID: i.id, Program: i.name, Bahagian: i.bahagian || '', Sektor: i.sectorId || '', Pemilik: i.owner || '', Mula: i.start || '', Tamat: i.end || '', 'Peruntukan (RM)': +i.budget || 0, 'Belanja (RM)': +i.spent || 0, 'Pencapaian KPI (%)': n(E.initScore(i)), Status: RAG[E.rag(E.initScore(i))] })),
      Aktiviti: sc.inits.flatMap(i => E.actsOf(i.id).map(a => { const k = E.kpiOfAct(a.id), l = k && E.latest(k);
        return { ID: a.id, Program: i.id, 'Nama program': i.name, Aktiviti: a.name, KPI: k?.name || '', Unit: k?.unit || '', Sasaran: k ? k.target : '', 'Nilai terkini': l ? l.value : '', 'Tempoh terkini': l ? l.period : '', 'Pencapaian (%)': k ? n(E.ach(k)) : '', Status: k ? RAG[E.rag(E.ach(k))] : '' }; })),
      KPI: ks.map(k => { const l = E.latest(k); return { ID: k.id, Program: k.initiativeId, Aktiviti: k.activityId || '', KPI: k.name, Peringkat: E.tier(k), Unit: k.unit || '', 'Garis dasar': k.baseline ?? '', Sasaran: k.target ?? '', Mula: k.startPeriod || '', Tamat: k.endPeriod || '', 'Nilai terkini': l ? l.value : '', 'Tempoh terkini': l ? l.period : '', 'Pencapaian (%)': n(E.ach(k)), Status: RAG[E.rag(E.ach(k))], [`Laporan ${rp}`]: H.statusBM(E.subStatus(k, rp)), Pemilik: k.owner || '', Sumber: k.source || '' }; }),
      'Laporan KPI': ks.flatMap(k => k.actuals.map(a => ({ KPI: k.id, Program: k.initiativeId, Tempoh: a.period, Nilai: a.value, Naratif: a.narrative || '', Diluluskan: a.approvedAt ? String(a.approvedAt).slice(0, 10) : '', Sumber: a.source || '' })))
    };
    if (!sc.viewer) {
      const kid = new Set(ks.map(k => k.id));
      sheets.Penghantaran = (st().submissions || []).filter(s => kid.has(s.kpiId)).map(s => ({ ID: s.id, KPI: s.kpiId, Tempoh: s.period, Nilai: s.value, Status: H.statusBM(s.status), Bukti: s.evidence || '', Dihantar: s.created ? String(s.created).slice(0, 10) : '', Oleh: s.by || s.submittedBy || '' }));
      sheets.Isu = (st().issues || []).filter(x => ids.has(x.initiativeId)).map(x => ({ ID: x.id, Program: x.initiativeId, Isu: x.text, Keterukan: H.statusBM(x.severity), Pemilik: x.owner || '', Status: H.statusBM(x.status), Dicipta: x.created || '' }));
    }
    return { sc, sheets };
  };
  A['ut-todo'] = (d, el) => { const sec = el.closest('.ut-todo'), on = sec.classList.toggle('all'), n = sec.querySelectorAll('li').length;
    el.setAttribute('aria-expanded', on); el.querySelector('span').textContent = on ? 'Tunjuk 5 teratas sahaja' : `Tunjuk semua (${n})`; };
  A['ut-comp'] = (d, el) => { const sec = el.closest('.ut-comp'), on = sec.classList.toggle('all'), n = sec.querySelectorAll('tbody tr').length;
    el.setAttribute('aria-expanded', on); el.querySelector('span').textContent = on ? 'Tunjuk 6 terendah sahaja' : `Tunjuk semua (${n})`; };
  A['ut-scope'] = d => { P.app.q.uscope = d.v || ''; P.app.render(); };
  A['xlsx-all'] = async d => {
    const { sc, sheets: all } = P.exportRows(), part = (d && d.part) || 'all';
    const keep = { prog: ['Program', 'Aktiviti'], kpi: ['KPI', 'Laporan KPI'] }[part];
    const sheets = keep ? Object.fromEntries(Object.entries(all).filter(([k]) => keep.includes(k))) : all;
    document.querySelectorAll('details.ut-dd[open]').forEach(x => x.removeAttribute('open'));
    let X; try { X = await xlsx(); } catch (e) { return H.toast('Gagal memuat pustaka Excel – cuba lagi.', 'error'); }
    const wb = X.utils.book_new();
    Object.entries(sheets).forEach(([name, rows]) => X.utils.book_append_sheet(wb, rows.length ? X.utils.json_to_sheet(rows) : X.utils.aoa_to_sheet([['Tiada rekod dalam skop anda']]), name));
    const info = [['Halatuju 2035 · muat turun data'], ['Dijana', new Date().toLocaleString('ms-MY')], ['Oleh', String(sc.u.name || '')], ['Peranan', H.statusBM(sc.role)], ['Skop', sc.label], ['Tempoh laporan', E.reportingPeriod()], [], ['Helaian', 'Rekod'], ...Object.entries(sheets).map(([k, v]) => [k, v.length])];
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(info), 'Maklumat');
    const file = `HALATUJU2035_data_${sc.label.replace(/[^\w]+/g, '_')}_${U.iso(U.today())}.xlsx`;
    X.writeFile(wb, file);
    const detail = `${file} · ${sc.label} · ${Object.entries(sheets).map(([k, v]) => `${k} ${v.length}`).join(', ')}`;
    S.log('Muat turun Excel', detail); S.save();
    if (S.remote && P.auth && P.auth.getToken) P.auth.getToken().then(t => t && fetch('api/audit', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'export', detail }) })).catch(() => {});
    H.toast(`Excel dimuat turun (${sc.label}). Muat turun ini direkod dalam log audit.`, 'ok');
  };
})(window.PULSE);
