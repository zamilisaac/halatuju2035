/* Halatuju 2035 · M1 Delivery Dashboard: Command Centre, Sector view, Kerangka KPI, Initiatives */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG;
  const st = () => S.state;
  const V = P.V = P.V || {}, A = P.A = P.A || {};

  /* Command Centre → see views/home.js (Malaysia map) */
  A.bigscreen = () => { document.body.classList.toggle('big'); if (document.body.classList.contains('big') && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { }); };

  /* ======================= SECTOR COMMAND VIEW ======================= */
  V.sector = {
    title: 'Paparan Sektor',
    render(id) {
      const s = S.sector(id); if (!s) return H.empty('Sektor tidak dijumpai');
      const rp = E.reportingPeriod(), ins = E.initsOf(id), sc = E.sectorScore(s), r = AI.sectorRisk(s);
      const imp = E.impactOf(id), periods = U.pRange(C.blueprintStart, rp);
      const tm = AI.themeMatrix().find(x => x.sector.id === id);
      const budget = U.sum(ins.map(i => i.budget)), spent = U.sum(ins.map(i => i.spent));
      return `<div class="page-h"><div><div class="crumb"><a href="#dashboard">Utama</a> › ${s.id}</div><h1 style="border-left:6px solid ${s.color};padding-left:10px">${U.esc(s.name)}</h1>
        <p class="muted">Pemilik sektor: <b>${U.esc(s.owner)}</b> · MSIC ${U.esc(s.msic)} · ${ins.length} program</p></div>
        <div class="row">${E.hidden('performance') ? '' : `<button class="btn" data-a="review-new" data-sector="${id}">Jadualkan semakan prestasi</button><button class="btn" data-a="acc-new" data-sector="${id}">Mulakan Pemecut 100 hari</button>`}<button class="btn primary" data-a="rep-sector" data-sector="${id}">Kad skor sektor</button></div></div>
      <div class="tiles">
        ${H.tile('Pelaksanaan sektor', U.pct(sc), E.ragLabel[E.rag(sc)], 'b-' + E.rag(sc))}
        ${H.tile('Tahap risiko (skor amaran awal)', U.fmt(r, 0), r >= st().settings.sectorRiskAlert ? 'Pemecut disyorkan' : 'dalam toleransi', r >= st().settings.sectorRiskAlert ? 'b-red' : '')}
        ${H.tile('Produktiviti sektor (DOSM)', imp && E.latest(imp) ? U.fmt(E.latest(imp).value) + '%' : '–', `sasaran ${U.fmt(s.target)}% · garis dasar ${U.fmt(s.baseline)}%`)}
        ${H.tile('Bajet', U.rm(budget), `digunakan ${U.pct(budget ? spent / budget * 100 : null)}`)}
        ${H.tile('Pematuhan pelaporan', U.pct(E.compliance(st().kpis.filter(k => k.sectorId === id && k.initiativeId))), rp)}
      </div>
      <div class="grid g-2">
        ${H.card('Kemajuan berbanding sasaran', U.lineChart({ labels: periods, yMin: 0, yFmt: v => U.fmt(v, 0) + '%', series: [{ name: 'Skor sektor', color: s.color, values: periods.map(p => E.sectorScore(s, p)) }, { name: 'Sasaran (100%)', color: '#94a3b8', dash: true, values: periods.map(() => 100) }] }))}
        ${H.card('KPI Impak – pertumbuhan produktiviti buruh sektor', imp ? U.lineChart({ labels: periods, yFmt: v => U.fmt(v, 1) + '%', series: [{ name: 'Sebenar (DOSM)', color: s.color, values: periods.map(p => E.actualAt(imp, p)?.value ?? null) }, { name: 'Sasaran setakat ini', color: '#94a3b8', dash: true, values: periods.map(p => E.planned(imp, p)) }] }) : H.empty('Tiada KPI impak'))}
      </div>
      ${H.card('Program', V.initTable(ins))}
      <div class="grid g-2">
        ${H.cardI('Isu yang kerap disebut dalam laporan (dikesan automatik)', tm && tm.n ? U.hbars(Object.entries(tm.counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: v }))) + `<p class="small muted">Sentimen: ${U.fmt(tm.sentiment, 2)} (nada laporan: −1 banyak masalah … +1 banyak kejayaan) merentas ${tm.n} naratif</p>` : H.empty('Belum ada naratif'))}
        ${(() => { const bn = C.NEXUS_BROAD[id], bs = bn && C.BROAD_SECTORS[bn], ng = C.FRAMEWORK.nexusGap.y2025;
          const firmK = ins.flatMap(i => E.kpisOf(i.id).filter(k => /firm|syarikat/i.test(k.unit))), firms = U.sum(firmK.map(k => E.latest(k)?.value || 0));
          const gainK = ins.flatMap(i => E.kpisOf(i.id).filter(k => k.type === 'Outcome' && /%/.test(k.unit))), gain = U.mean(gainK.map(k => E.latest(k)?.value).filter(v => v != null));
          const il = imp && E.latest(imp);
          return H.card('Konteks sektor & sumbangan inisiatif', `${bs ? `<div class="tiles"><div class="tile"><div class="t-l">Sektor luas (DOSM)</div><div class="t-v">${bn}</div><div class="t-s">${bs.gdp ? bs.gdp + '% daripada KDNK (2025)' : 'bahagian KDNK: lihat DOSM'}</div></div>
            <div class="tile"><div class="t-l">Produktiviti sektor luas</div><div class="t-v">RM${U.fmt(bs.lp / 1000, 0)}k</div><div class="t-s">setiap pekerja · nasional RM${U.fmt(C.NATIONAL_LP_2024 / 1000, 0)}k</div></div>
            <div class="tile"><div class="t-l">Jurang firma besar vs PMKS</div><div class="t-v">${bs.sme}×</div><div class="t-s">firma besar lebih produktif (2022)</div></div></div>` : '<p class="small muted">Konteks DOSM bagi sektor ini belum dipetakan.</p>'}
            <p class="small"><b>Sumbangan inisiatif:</b> ${ins.length} program · ${U.rm(budget)} · ${U.fmt(firms, 0)} firma dibantu${gain != null ? ` · firma peserta mencatat purata <b>+${U.fmt(gain, 1)}%</b> produktiviti` : ''}. Pertumbuhan produktiviti sektor terkini: <b>${il ? U.fmt(il.value, 1) + '%' : '–'}</b> (sasaran ${U.fmt(s.target, 1)}%).</p>
            <p class="small muted">Nexus secara keseluruhan: RM${U.fmt(ng[0], 0)} setiap pekerja berbanding RM${U.fmt(ng[1], 0)} bukan Nexus (2025). Peningkatan firma peserta tidak boleh terus disamakan dengan pertumbuhan sektor – rujuk Penilaian Impak.</p>${H.src('DOSM; Laporan Interim JK Pemandu (slaid 7, 18, 21)')}`); })()}
        ${H.card('Pemboleh daya rentas & catatan', `<p class="muted small">[Placeholder] Tag pemboleh daya rentas (pendigitalan, bakat, kawal selia) bagi sektor ini setelah program disahkan.</p>`)}
      </div>`;
    }
  };
  V.initTable = (ins, opt = {}) => {
    if (!ins.length) return H.empty('Belum ada program. Tambah dalam <a href="#framework--tree">Kerangka KPI</a> atau import templat CSV.');
    const rp = E.reportingPeriod(), q = P.app.q, full = !!q.full, cmp = q.cmp || [];
    const rows = ins.map(i => { const ks = E.kpisOf(i.id); return { i, sc: E.initScore(i), r: AI.risk(i), m: E.milestones(i), imp: E.impactScore(i.scores), abs: E.absorption(i) || 0,
      done: ks.filter(k => !['Missing', 'Returned'].includes(E.subStatus(k))).length, nk: ks.length }; });
    const keys = { id: x => x.i.id, sc: x => x.sc ?? -1, r: x => x.r.risk, b: x => +x.i.budget || 0, imp: x => x.imp ?? -1, abs: x => x.abs };
    if (q.sort && keys[q.sort]) rows.sort((x, y) => { const a = keys[q.sort](x), b = keys[q.sort](y); return (a > b ? 1 : a < b ? -1 : 0) * (q.dir === 'asc' ? 1 : -1); });
    // program milik pengguna (PM/APM, Pegawai Negeri, Pengarah Bahagian) sentiasa di atas dan ditonjolkan
    rows.forEach(x => { x.mine = E.isMine(x.i); }); rows.sort((x, y) => (y.mine ? 1 : 0) - (x.mine ? 1 : 0));
    const me = P.S.user() || {}, mineTag = i => me.role === 'State' && me.state && E.statesOf(i).includes(me.state) ? 'NEGERI ANDA' : 'MILIK ANDA';
    const th = (k, l, cls = '') => keys[k] ? `<th class="${cls}"><button class="sortb" data-a="sort" data-k="${k}" aria-label="Susun mengikut ${l}">${l} ${q.sort === k ? (q.dir === 'asc' ? '▲' : '▼') : '↕'}</button></th>` : `<th class="${cls}">${l}</th>`;
    return `${opt.tools === false ? '' : `<div class="row mb"><button class="btn xs" data-a="cols">${full ? '− Lajur ringkas' : '+ Semua lajur'}</button><button class="btn xs" data-a="reg-csv">⬇ Eksport senarai ini (${ins.length})</button><button class="btn xs ${cmp.length >= 2 ? 'primary' : ''}" data-a="compare" ${cmp.length >= 2 ? '' : 'disabled'}>⇄ Banding (${cmp.length}/3)</button><span class="small muted">Tandakan kotak untuk membanding 2–3 inisiatif</span></div>`}
    <div class="tbl-wrap"><table class="tbl"><thead><tr>${opt.tools === false ? '' : '<th><span class="sr">Banding</span></th>'}${th('id', 'ID')}<th>Program</th><th>Nexus</th><th>Agenda</th><th>Agensi</th>${th('b', 'Bajet', 'r') + th('abs', 'Bajet digunakan')}${full ? '<th>Batu tanda</th><th>Sumber</th>' + th('imp', 'Skor impak') : ''}${th('sc', 'Kemajuan')}<th>Status</th>${E.internal() ? th('r', 'Risiko') : ''}<th>Laporan ${rp}</th></tr></thead><tbody>
    ${rows.map(({ i, sc, r, m, imp, abs, done, nk, mine }) => `<tr class="${mine ? 'ut-mine-row' : ''}">${opt.tools === false ? '' : `<td><input type="checkbox" data-a="cmp-t" data-id="${i.id}" aria-label="Banding ${i.id}" ${cmp.includes(i.id) ? 'checked' : ''}></td>`}<td class="nowrap"><a href="#initiative--${i.id}">${i.id}</a></td><td class="nm">${U.esc(i.name)}${mine ? `<span class="ut-mine-chip">${mineTag(i)}</span>` : ''}<div class="small muted">${E.statesOf(i).map(c => { const cl = E.cluster(c); return `<span class="st-chip" style="--cc:${cl ? cl.color : '#999'}" title="${cl ? 'Kluster ' + cl.name : ''}">${c}</span>`; }).join('')} ${i.focusType ? '· ' + i.focusType : ''}</div></td><td>${i.sectorId}</td><td class="nowrap">${E.agendasOf(i).map((a, n) => P.agendaChip(a, n === 0)).join(' ') || '–'}</td><td class="small">${i.leadAgencyId ? P.agChip(i.leadAgencyId, true) : U.esc(i.leadAgency)}</td>
      <td class="r nowrap">${U.rm(i.budget)}</td><td><div class="mini"><div style="width:${U.clamp(abs * 100, 0, 100)}%"></div><i style="left:${E.elapsed(i) * 100}%" title="tempoh berlalu"></i></div><span class="small">${U.pct(abs * 100)}</span></td>${full ? `<td class="small">${m.done}/${m.total}${m.overdue ? ` <span class="c-red">(${m.overdue} tertunggak)</span>` : ''}</td><td>${P.srcChip(i.source)}</td><td>${P.scoreBar(imp)}</td>` : ''}
      <td>${U.pct(sc)}</td><td>${H.ragOf(sc)}</td>${E.internal() ? `<td>${H.risk(r.risk)}</td>` : ''}<td class="small">${nk ? done + '/' + nk : '–'}</td></tr>`).join('')}</tbody></table></div>`;
  };
  A.sort = d => { const q = P.app.q; q.dir = q.sort === d.k && q.dir !== 'asc' ? 'asc' : 'desc'; q.sort = d.k; P.app.render(); };
  A.cols = () => { P.app.q.full = !P.app.q.full; P.app.render(); };
  A['cmp-t'] = (d, el) => { const q = P.app.q; q.cmp = (q.cmp || []).filter(x => x !== d.id); if (!el || el.checked !== false) { if (q.cmp.length >= 3) { H.toast('Maksimum 3 inisiatif', 'err'); } else q.cmp.push(d.id); } P.app.render(); };
  A.compare = () => {
    const ins = (P.app.q.cmp || []).map(id => S.init(id)).filter(Boolean);
    const row = (l, f) => `<tr><th>${l}</th>${ins.map(i => `<td>${f(i)}</td>`).join('')}</tr>`;
    H.modal('Banding program', `<div class="tbl-wrap"><table class="tbl cmp"><thead><tr><th></th>${ins.map(i => `<th><a href="#initiative--${i.id}">${i.id}</a></th>`).join('')}</tr></thead><tbody>
      ${row('Nama', i => U.esc(i.name))}${row('Agenda', i => E.agendasOf(i).join(', '))}${row('Peneraju', i => U.esc(E.agName(E.leadOf(i))))}${row('Kemajuan vs sasaran', i => H.ragOf(E.initScore(i)) + ' ' + U.pct(E.initScore(i)))}${row('Tahap risiko', i => H.risk(AI.risk(i).risk))}
      ${row('Bajet', i => U.rm(i.budget))}${row('Bajet digunakan', i => U.pct((E.absorption(i) || 0) * 100))}${row('Kos setiap output', i => { const k = E.kpisOf(i.id).find(k => k.type === 'Output'); const l = k && E.latest(k); return l && l.value ? U.rm((+i.spent || 0) / l.value) + ' / ' + U.esc(k.unit) : '–'; })}
      ${row('Skor impak', i => U.fmt(E.impactScore(i.scores), 0))}${row('Negeri', i => E.statesOf(i).join(', ') || 'Nasional')}${row('Sumber', i => P.srcChip(i.source))}</tbody></table></div>`, [], true);
  };
  A['reg-csv'] = () => {
    const ids = [...document.querySelectorAll('[data-a="cmp-t"]')].map(x => x.dataset.id), ins = ids.map(id => S.init(id)).filter(Boolean);
    U.download('Senarai_Sub_Inisiatif.csv', U.toCSV([['ID', 'Nama', 'Nexus', 'Agenda', 'Agenda sokongan', 'Peneraju', 'Rakan', 'Negeri', 'Sumber', 'Bajet', 'Dibelanja', 'Kemajuan %', 'Status', 'Risiko', 'Skor impak']]
      .concat(ins.map(i => [i.id, i.name, i.sectorId, i.agenda, (i.agendas2 || []).join(';'), E.leadOf(i), E.coOf(i).join(';'), E.statesOf(i).join(';'), i.source, i.budget, i.spent, U.fmt(E.initScore(i), 1), E.ragLabel[E.rag(E.initScore(i))], AI.risk(i).risk, U.fmt(E.impactScore(i.scores), 0)]))), 'text/csv');
  };

  /* ======================= KPI FRAMEWORK (UAE KPI hierarchy) ======================= */
  V.framework = {
    title: 'Kerangka KPI',
    render(tab = 'tree') {
      const head = `<div class="page-h"><div><h1>Kerangka KPI</h1><p class="muted">Agenda MPB → Program (Bahagian) → Aktiviti Kad Skor → KPI (input · output · hasil · impak). Satu katalog KPI dengan seorang pemilik bertanggungjawab bagi setiap KPI.</p></div>
        <div class="row"><button class="btn" data-a="tpl-framework">⬇ Templat CSV</button>${E.can('edit') ? '<label class="btn">⬆ Import CSV<input type="file" accept=".csv" hidden data-change="import-framework"></label>' : ''}
        ${E.can('edit') ? '<button class="btn primary" data-a="sector-edit">+ Sektor</button>' : ''}</div></div>` + H.tabs('framework', [['tree', 'Pokok KPI'], ['kadskor', 'Kad Skor Bahagian'], ['catalogue', 'Katalog KPI']], tab);
      if (tab === 'kadskor') {
        // Kad Skor PSO mengikut Bahagian: Bahagian → Program → Aktiviti (KPI, sasaran 2027, S1–S4, status 90/70)
        const progs = E.visibleInits().filter(i => i.bahagian || E.actsOf(i.id).length);
        const groups = C.BAHAGIAN.map(([id, n]) => [id, n, progs.filter(i => i.bahagian === id)]).concat([['', 'Bahagian belum ditetapkan', progs.filter(i => !i.bahagian)]]).filter(g => g[2].length);
        if (!groups.length) return head + H.empty('Belum ada program Kad Skor. Import Kad Skor PSO di Pentadbiran › Data, atau tambah program dengan Bahagian dan aktiviti.');
        const sum = ps => { const acts = ps.flatMap(i => E.actsOf(i.id)), ks = acts.map(a => E.kpiOfAct(a.id)).filter(Boolean), rep = ks.filter(k => E.latest(k));
          return { acts: acts.length, kpi: ks.length, rep: rep.length, green: rep.filter(k => E.rag(E.ach(k)) === 'green').length, budget: ps.reduce((t, i) => t + (+i.budget || 0), 0),
            noTgt: ks.filter(k => k.target === k.baseline || k.target == null).length }; };
        return head + `<p class="small muted">Status: ≥ 90% sasaran = di landasan · 70–89% = berisiko · &lt; 70% = ketinggalan (dibawa ke Mesyuarat Pengurusan).</p>` + groups.map(([id, n, ps]) => { const t = sum(ps);
          return `<section class="ks-bhg">${H.card(`${U.esc(n)} · ${ps.length} program · ${t.acts} aktiviti`, `<div class="tiles">${H.tile('Peruntukan', U.rm(t.budget), `${ps.length} program`)}${H.tile('Aktiviti', String(t.acts), `${t.kpi} KPI`)}${H.tile('KPI dilapor', `${t.rep}/${t.kpi}`, `${t.green} di landasan`)}</div>` +
            ps.map(i => `<h4 class="mt"><a href="#initiative--${i.id}">${U.esc(i.id)} · ${U.esc(i.name)}</a> <span class="muted small">· agenda ${[i.agenda, ...(i.agendas2 || [])].filter(Boolean).join(', ') || '–'} · ${U.rm(i.budget)}</span></h4>` + P.actTable(E.actsOf(i.id))).join(''))}</section>`; }).join('');
      }
      if (tab === 'catalogue') {
        const q = P.app.q; let ks = st().kpis.filter(k => E.visibleSectors().some(s => s.id === k.sectorId));
        if (q.tier) ks = ks.filter(k => E.tier(k) === q.tier); if (q.qual) ks = ks.filter(k => E.kpiQuality(k).issues.length);
        const allQ = st().kpis.map(E.kpiQuality), withIss = allQ.filter(x => x.issues.length).length;
        const m = E.mpb2(st().kpis.filter(k => E.visibleSectors().some(s => s.id === k.sectorId))), Mt = C.MPB2;
        const mpb = H.card(`Sumbangan KPI kepada sasaran ${Mt.target.toFixed(1)}% (MPB 2.0)`, `<p class="small">Pertumbuhan produktiviti buruh perlu naik daripada <b>${Mt.baseline.toFixed(1)}%</b> kepada <b>${Mt.target.toFixed(1)}%</b> setahun – jurang <b>${m.gap}</b> mata peratusan. Anggaran sumbangan semua KPI program: <b>${m.contrib}</b> mata peratusan (<b>${(m.share * 100).toFixed(1)}%</b> daripada jurang).</p>
          <div class="bar-mini" role="img" aria-label="Sumbangan ${(m.share * 100).toFixed(1)}% daripada jurang"><i style="width:${Math.min(100, Math.round(m.share * 100))}%"></i></div>
          <table class="tbl mt"><tbody><tr><td>KPI program dipautkan kepada program MPB 2.0</td><td class="r"><b>${m.linked}</b> / ${m.total}</td></tr>
          <tr><td>KPI dengan metrik produktiviti ditetapkan</td><td class="r"><b>${m.withLever}</b> / ${m.total}</td></tr>
          <tr><td>KPI dengan anggaran sumbangan (mata peratusan)</td><td class="r"><b>${m.withContrib}</b> / ${m.total}</td></tr>
          ${m.byLever.map(x => `<tr><td class="muted">· ${U.esc(x.name)}</td><td class="r">${x.n} KPI · ${x.pp} mp</td></tr>`).join('')}</tbody></table>`);
        return head + mpb + `<div class="row mb"><select data-q="tier" aria-label="Tapis peringkat"><option value="">Semua peringkat</option>${H.opts(['IMPAK', 'HASIL', 'OUTPUT'], q.tier)}</select><label class="chk"><input type="checkbox" data-q="qual" ${q.qual ? 'checked' : ''}> Hanya KPI yang perlu dibaiki (${withIss})</label><span class="small muted">Purata skor SMART: <b>${U.fmt(U.mean(allQ.map(x => x.smart)), 1)}/5</b> ${H.tip('SMART = Spesifik, boleh diukur (Measurable), boleh dicapai (Achievable), Relevan kepada agenda, dan bertempoh (Time-bound). 5/5 = KPI berkualiti.')}</span></div>` + H.card('Katalog KPI (' + ks.length + ')', `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ID KPI</th><th>KPI</th><th>Peringkat</th><th>Unit</th><th>Inisiatif</th><th class="r">Garis dasar</th><th class="r">Sasaran</th><th>Tempoh</th><th class="r">Terkini</th><th>Capaian</th><th>SMART</th><th>Perlu dibaiki</th><th></th></tr></thead><tbody>
        ${ks.map(k => { const l = E.latest(k), a = E.ach(k); return `<tr><td>${k.id}</td><td>${U.esc(k.name)}</td><td>${E.tier(k)}</td><td>${U.esc(k.unit)}</td><td>${k.initiativeId ? `<a href="#initiative--${k.initiativeId}">${k.initiativeId}</a>` : k.sectorId}</td><td class="r">${U.fmt(k.baseline)}</td><td class="r">${U.fmt(k.target)}</td><td class="small">${k.startPeriod}–${k.endPeriod}</td><td class="r">${l ? U.fmt(l.value) : '–'}</td><td>${H.dot(E.rag(a))} ${U.pct(a)}</td>${(() => { const qq = E.kpiQuality(k); return `<td><span class="pill ${qq.smart >= 4 ? 'green' : qq.smart >= 3 ? 'amber' : 'red'}">${qq.smart}/5</span></td><td class="small">${qq.issues.map(x => `<div class="c-amber">! ${x}</div>`).join('') || '<span class="c-green">✓</span>'}</td>`; })()}<td>${E.can('edit') ? `<button class="btn xs" data-a="kpi-edit" data-id="${k.id}">Ubah</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`);
      }
      const rp = E.reportingPeriod(), nat = E.nationalScore(rp);
      const tree = E.visibleSectors().map(s => {
        const ins = E.initsOf(s.id), sc = E.sectorScore(s), imp = E.impactOf(s.id);
        return `<details class="tree-s" open><summary>${H.dot(E.rag(sc))}<b>${s.id}</b> ${U.esc(s.name)} <span class="muted small">· pemilik ${U.esc(s.owner)} · ${U.pct(sc)}</span>
          <span class="tree-act">${E.can('edit') ? `<button class="btn xs" data-a="sector-edit" data-id="${s.id}">Ubah</button><button class="btn xs" data-a="init-edit" data-sector="${s.id}">+ Program</button>` : ''}</span></summary>
          ${imp ? `<div class="tree-k impact">${H.dot(E.rag(E.ach(imp)))}<span class="tag">IMPAK</span> ${imp.id} · ${U.esc(imp.name)} <span class="muted small">garis dasar ${imp.baseline} → sasaran ${imp.target} ${imp.unit} · DOSM</span></div>` : ''}
          ${ins.length ? ins.map(i => `<details class="tree-i"><summary>${H.dot(E.rag(E.initScore(i)))}<a href="#initiative--${i.id}">${i.id}</a> ${U.esc(i.name)} <span class="muted small">· ${U.esc(i.leadAgency)} · ${U.rm(i.budget)} · ${U.pct(E.initScore(i))} · <b>${E.kpisOf(i.id).length} KPI</b> ▸</span>
            <span class="tree-act">${E.can('edit') ? `<button class="btn xs" data-a="init-edit" data-id="${i.id}">Ubah</button><button class="btn xs" data-a="kpi-edit" data-init="${i.id}">+ KPI</button>` : ''}</span></summary>
            ${E.kpisOf(i.id).map(k => `<div class="tree-k">${H.dot(E.rag(E.ach(k)))}<span class="tag">${E.tier(k)}</span> ${k.id} · ${U.esc(k.name)} <span class="muted small">${U.fmt(k.baseline)} → ${U.fmt(k.target)} ${U.esc(k.unit)} · terkini ${U.fmt(E.latest(k)?.value)} · ${U.pct(E.ach(k))}</span></div>`).join('') || '<div class="tree-k muted">Belum ada KPI</div>'}</details>`).join('')
          : '<div class="tree-k placeholder">[ Ruang dikhaskan untuk program – tambah melalui “+ Program” atau import CSV ]</div>'}
        </details>`;
      }).join('');
      return head + `<div class="row mb"><button class="btn xs" data-a="tree-all" data-open="1">⊞ Buka semua</button><button class="btn xs" data-a="tree-all" data-open="">⊟ Tutup semua</button></div>` + H.card(`${H.dot(E.rag(nat))} Sasaran nasional · pelaksanaan ${U.pct(nat)} daripada sasaran setakat ini`, `<div class="tree">${tree}</div>`);
    }
  };

  // ---- forms: sector / initiative / KPI ----
  /* Lampiran bukti
     - Mod pelayan: fail dimuat naik ke storan fail R2 (/api/files); pangkalan data
       hanya menyimpan rujukan (key). Jika R2 belum disambung, hanya nama direkod.
     - Mod demo/pelayar: fail kecil (≤300 KB) disimpan dalam pelayar. */
  const MAXF = 10 * 1024 * 1024, EXT = /\.(pdf|docx?|xlsx?|pptx?|csv|txt|png|jpe?g|webp)$/i;
  const upload = async (initId, f) => {
    const tok = await P.auth.getToken(); if (!tok) throw new Error('Sesi tamat – sila log masuk semula');
    const r = await fetch(`api/files?init=${encodeURIComponent(initId)}&name=${encodeURIComponent(f.name)}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': f.type || 'application/octet-stream' }, body: f });
    if (r.status === 503) { const j = await r.json().catch(() => ({})); if (j.error === 'not_configured') return null; throw new Error('Pelayan fail tidak tersedia'); }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || 'Muat naik gagal (' + r.status + ')'); }
    return r.json();
  };
  A['att-add'] = async (d, el) => {
    const i = S.init(d.id); i.files = i.files || [];
    const files = [...el.files]; el.value = '';
    const bad = files.filter(f => !EXT.test(f.name) || f.size > MAXF);
    if (bad.length) H.toast(`${bad.length} fail ditolak: ${bad.map(f => U.esc(f.name)).join(', ')} (hanya PDF, Word, Excel, PowerPoint, CSV, gambar; maks 10 MB)`, 'err');
    const ok = files.filter(f => !bad.includes(f)); if (!ok.length) return;
    let stored = 0, nameOnly = 0, failed = [];
    H.busy(true, `Memuat naik ${ok.length} fail…`);
    for (const f of ok) {
      const rec = { name: f.name, size: f.size, date: new Date().toISOString(), by: S.user().name };
      try {
        if (S.remote) { const res = await upload(i.id, f); if (res) { rec.key = res.key; rec.type = res.type; stored++; } else nameOnly++; }
        else if (f.size <= 300 * 1024) { rec.data = await new Promise(okr => { const r = new FileReader(); r.onload = () => okr(r.result); r.readAsDataURL(f); }); stored++; }
        else nameOnly++;
        i.files.push(rec);
      } catch (e) { failed.push(`${f.name}: ${e.message}`); }
    }
    H.busy(false);
    if (stored || nameOnly) { S.log('Bukti dilampirkan', `${d.id}: ${ok.map(f => f.name).join(', ')}`); S.save(); P.app.render(); }
    if (failed.length) H.toast('Gagal: ' + failed.map(U.esc).join('; '), 'err');
    if (stored) H.toast(`✓ ${stored} fail dimuat naik`, 'ok');
    if (nameOnly) H.toast(`${nameOnly} fail: nama sahaja direkod (storan fail belum disediakan)`);
  };
  // Muat turun bukti daripada R2 (dengan token; pautan terus tidak boleh dikongsi)
  A['att-get'] = async d => {
    try {
      const tok = await P.auth.getToken(); if (!tok) return;
      H.busy(true, 'Memuat turun…');
      const r = await fetch('api/files?key=' + encodeURIComponent(d.key), { headers: { Authorization: 'Bearer ' + tok } });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || 'Muat turun gagal (' + r.status + ')'); }
      const url = URL.createObjectURL(await r.blob()), a = document.createElement('a');
      a.href = url; a.download = d.name || 'bukti'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) { H.toast(U.esc(e.message), 'err'); } finally { H.busy(false); }
  };
  A['tree-all'] = d => document.querySelectorAll('.tree details').forEach(x => x.open = !!d.open);
  A['sector-edit'] = d => {
    if (d.id && !E.canTouchSector(d.id)) return H.toast('Sektor ini di luar skop anda', 'err');
    const s = d.id ? S.sector(d.id) : null;
    H.form(s ? 'Ubah sektor' : 'Sektor baharu', [
      { heading: '1 · Sektor', hint: 'Nexus Produktiviti' },
      { name: 'id', label: 'ID sektor', required: true, readonly: !!s }, { name: 'name', label: 'Nama sektor', required: true },
      { name: 'msic', label: 'Kod MSIC 2008' }, { name: 'color', label: 'Warna', type: 'color' },
      { heading: '2 · Pemilik & sasaran', hint: 'siapa bertanggungjawab dan ke mana' },
      { name: 'owner', label: 'Pemilik sektor (bertanggungjawab)' }, { name: 'ownerEmail', label: 'E-mel pemilik' },
      { name: 'baseline', label: 'Garis dasar pertumbuhan produktiviti (%)', type: 'number', step: 'any' }, { name: 'target', label: 'Sasaran nasional (%)', type: 'number', step: 'any' }], s || { color: '#0ea5e9' }, v => {
        if (s) { Object.assign(s, v); const imp = E.impactOf(s.id); if (imp) Object.assign(imp, { name: 'Pertumbuhan produktiviti buruh – ' + s.name, baseline: +v.baseline, target: +v.target }); }
        else { if (S.sector(v.id)) return { field: 'id', error: 'ID sektor ini sudah wujud' }; st().sectors.push(v); st().kpis.push(S.impactKpi(v)); }
        S.log(s ? 'Sektor dikemas kini' : 'Sektor dicipta', v.id); S.save(); P.app.render();
      });
  };
  // Jadual aktiviti Kad Skor: kod · aktiviti · agenda · KPI · garis dasar → sasaran 2027 · S1–S4 · pencapaian & status
  P.actTable = acts => acts.length ? `<div class="tbl-wrap"><table class="tbl ks-t"><thead><tr><th>Kod</th><th>Aktiviti</th><th>Agenda</th><th>KPI</th><th class="r">Garis dasar → Sasaran 2027</th><th>S1–S4</th><th>Status</th><th></th></tr></thead><tbody>${acts.map(x => {
      const k = E.kpiOfAct(x.id), l = k && E.latest(k), ac = k ? E.ach(k) : null;
      return `<tr><td class="nowrap"><b>${U.esc(x.id)}</b></td><td>${U.esc(x.name)}<div class="small muted">${U.esc(x.jenis || '')} · ${U.esc(x.peringkat || '')}</div></td>
        <td class="nowrap">${U.esc(x.agenda || '–')}${x.menyokong ? ' <span class="pill grey">menyokong</span>' : ''}</td>
        <td>${k ? `${U.esc(k.name)}<div class="small muted">${U.esc(C.KPI_TIER[k.type] || k.type)} · ${U.esc(k.unit)}</div>` : '<span class="c-red small">Tiada KPI</span>'}</td>
        <td class="r nowrap">${k ? `${k.baselineMissing ? '<span class="c-amber" title="Garis dasar 2026 belum diisi">?</span>' : U.fmt(k.baseline)} → <b>${U.fmt(k.target)}</b>${k.targetText && String(k.target) !== k.targetText ? `<div class="small muted">"${U.esc(k.targetText)}"</div>` : ''}` : '–'}</td>
        <td class="nowrap ks-q">${[0, 1, 2, 3].map(q => `<span class="${x.pelan?.[q] ? 'on' : ''}" title="S${q + 1}${x.pelan?.[q] ? ' – dilaksana' : ''}">S${q + 1}</span>`).join('')}</td>
        <td class="nowrap">${k && l ? `${H.dot(E.rag(ac))} ${U.pct(ac)}` : '<span class="muted small">Belum dilapor</span>'}</td>
        <td>${E.can('edit') && E.canTouchInit(x.initiativeId) ? `<button class="btn xs" data-a="act-edit" data-id="${U.esc(x.id)}">Ubah</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`
    : H.empty('Belum ada aktiviti – tambah aktiviti dan KPI seperti dalam Kad Skor PSO');
  // ---- Kad Skor PSO MPC: Agenda MPB x.y → Program (Bahagian) → Aktiviti (kod T1.01) → KPI ----
  const agOpts = (first = '— pilih agenda MPB —') => [['', first]].concat(E.agendaList().map(a => [a.id, `${a.pemacu} · ${a.id} ${a.name}`]), [['KN2', 'Lapisan Negeri · KN2 Jurang produktiviti antara negeri']]);
  const agOk = c => c === 'KN2' || E.agendaList().some(a => a.id === c);
  const terasOfAg = ag => ag === 'KN2' ? 'N' : 'T' + String(ag)[0];
  const bhgName = id => (C.BAHAGIAN.find(b => b[0] === id) || [])[1] || id || '';
  P.bhgName = bhgName;
  // Borang PROGRAM: tambah/ubah program dan butiran pengurusan projek. Program baharu → Langkah 2: aktiviti pertama + KPI.
  A['init-edit'] = d => {
    if (d.id && !E.canTouchInit(d.id)) return H.toast('Program ini di luar skop anda', 'err');
    const i = d.id ? S.init(d.id) : null, fresh = !i, M = C.MPB2;
    const nextId = sid => { const n = E.initsOf(sid).length + 1; return `${sid}-I${String(n).padStart(2, '0')}`; };
    H.form(i ? 'Ubah program' : 'Program baharu', [
      { heading: '1 · Program', hint: 'apa yang dilaksanakan' },
      { name: 'id', label: 'ID program', required: true, readonly: !!i },
      { name: 'status', label: 'Status', type: 'select', options: C.INIT_STATUS },
      { name: 'name', label: 'Nama program', required: true, full: true },
      { name: 'description', label: 'Objektif program', type: 'textarea', full: true, required: fresh, help: 'Masalah yang diselesaikan dan perubahan yang dijangka' },
      { name: 'phase', label: 'Fasa', type: 'select', options: C.PROG_PHASES },
      { name: 'sectorId', label: 'Nexus / sektor', type: 'select', options: st().sectors.map(s => [s.id, s.id + ' · ' + s.name]) },
      { heading: '2 · Kedudukan dalam MPB 2.0', hint: 'teras → agenda MPB → Bahagian MPC' },
      { name: 'agenda', label: 'Agenda MPB utama', type: 'select', required: fresh, full: true, options: agOpts(), help: 'Menentukan teras (T1–T3, atau Lapisan Negeri)' },
      { name: 'agendas2', label: 'Agenda MPB lain (kod, dipisah koma)', help: 'cth. 1.1, 1.2 – seperti dalam Kad Skor PSO' },
      { name: 'bahagian', label: 'Bahagian MPC', type: 'select', required: fresh, options: [['', '— pilih Bahagian —']].concat(C.BAHAGIAN) },
      { name: 'objektif', label: 'Objektif MPB 2.0', type: 'select', options: M.objectives.map(([x, n]) => [x, `${x} · ${n}`]) },
      { heading: '3 · PIC, pemilik & rakan', hint: 'siapa bertanggungjawab' },
      { name: 'owner', label: 'PIC (KIV – pilihan)' },
      { name: 'ownerEmail', label: 'E-mel PIC', help: 'Digunakan untuk peringatan laporan' },
      { name: 'director', label: 'Pengarah / Pemilik Program' },
      { name: 'leadAgencyId', label: 'Peneraju (pihak berkepentingan)', type: 'select', full: true, help: `${st().agencies.length} pihak dalam ${C.AGENCY_TYPES.length} jenis: kementerian, jabatan, agensi, negeri, PBT, GLC, syarikat, persatuan, IPT, NGO, antarabangsa`,
        options: [['', '—']].concat(C.AGENCY_TYPES.flatMap(t => st().agencies.filter(a => a.type === t).sort((x, y) => x.id.localeCompare(y.id)).map(a => [a.id, `${t} · ${a.id} · ${a.name}`]))) },
      { name: 'coAgencyIds', label: 'Rakan pelaksana (kod, dipisah koma)', full: true, help: 'cth. MPC, SMECORP, UPEN-SGR, FMM, UM – kod seperti dalam senarai Peneraju' },
      { heading: '4 · Jadual, bajet & kemajuan' },
      { name: 'start', label: 'Tarikh mula', type: 'date', required: fresh }, { name: 'end', label: 'Tarikh siap', type: 'date', required: fresh },
      { name: 'progress', label: 'Peratus siap (%)', type: 'number', min: 0 }, { name: 'beneficiaries', label: 'Sasaran penerima manfaat (firma)', type: 'number', min: 0 },
      { name: 'budget', label: 'Peruntukan (RM)', type: 'number', min: 0 }, { name: 'spent', label: 'Perbelanjaan setakat ini (RM)', type: 'number', min: 0, help: 'Tidak boleh melebihi peruntukan' },
      { name: 'states', label: 'Lokasi – kod negeri (cth. SGR, JHR, SBH)', full: true, help: 'Kosong = nasional. ' + C.STATES.map(x => x[0]).join(' · ') },
      { heading: '5 · Risiko & hasil', hint: 'untuk pengurusan projek' },
      { name: 'riskLevel', label: 'Tahap risiko', type: 'select', options: [['', '—']].concat(C.RISK_LEVELS) },
      { name: 'dependencies', label: 'Kebergantungan', help: 'Program, agensi atau keputusan lain yang perlu siap dahulu' },
      { name: 'risks', label: 'Risiko utama & mitigasi', type: 'textarea', full: true },
      { name: 'deliverables', label: 'Hasil utama (deliverables)', type: 'textarea', full: true, help: 'Satu baris setiap hasil, cth. "Modul latihan Lean siap – Mac 2027"' }],
      i ? { ...i, states: E.statesOf(i).join(', '), coAgencyIds: E.coOf(i).join(', '), agendas2: (i.agendas2 || []).join(', '), objektif: i.objektif || 'O1', phase: i.phase || 'Pelaksanaan' }
        : { id: nextId(d.sector || st().sectors[0]?.id), sectorId: d.sector, status: 'Proposed', phase: 'Perancangan', objektif: 'O1', progress: 0, start: '2027-01-01', end: '2027-12-31' }, v => {
        if (v.start && v.end && v.end < v.start) return { field: 'end', error: 'Tarikh siap mesti selepas tarikh mula' };
        if (+v.spent > +v.budget && +v.budget > 0) return { field: 'spent', error: 'Perbelanjaan melebihi peruntukan' };
        if (v.progress !== '' && +v.progress > 100) return { field: 'progress', error: 'Peratus siap tidak boleh melebihi 100' };
        if (!v.agenda) delete v.agenda; if (!v.bahagian) delete v.bahagian;
        const ag = v.agenda || i?.agenda;
        const codes = String(v.agendas2 || '').split(/[;|, /]+/).map(x => x.trim().toUpperCase()).filter(Boolean);
        const bad = codes.filter(c => !agOk(c)); if (bad.length) return { field: 'agendas2', error: 'Kod agenda tidak wujud: ' + bad.join(', ') + ' (guna 1.1 – 3.5 atau KN2)' };
        v.agendas2 = [...new Set(codes.filter(c => c !== ag))];
        if (ag) v.teras = terasOfAg(ag);
        v.coAgencyIds = String(v.coAgencyIds || '').split(/[;|, ]+/).map(x => x.trim().toUpperCase()).filter(Boolean);
        const badAg = v.coAgencyIds.filter(c => !st().agencies.some(a => a.id.toUpperCase() === c)); if (badAg.length) return { field: 'coAgencyIds', error: 'Kod pihak berkepentingan tidak wujud: ' + badAg.join(', ') };
        v.coAgencyIds = v.coAgencyIds.map(c => st().agencies.find(a => a.id.toUpperCase() === c).id);
        v.leadAgency = E.agName(v.leadAgencyId); v.coAgencies = v.coAgencyIds.join(', ');
        v.states = String(v.states || '').split(/[;|, ]+/).map(x => x.trim().toUpperCase()).filter(Boolean);
        const badSt = v.states.filter(c => !C.STATES.some(x => x[0] === c)); if (badSt.length) return { field: 'states', error: 'Kod negeri tidak wujud: ' + badSt.join(', ') };
        v.progress = v.progress === '' ? null : +v.progress;
        if (i) { Object.assign(i, v); E.kpisOf(i.id).forEach(k => { k.sectorId = i.sectorId; }); }
        else { if (S.init(v.id)) return { field: 'id', error: 'ID ini sudah wujud – gunakan ID lain' }; st().initiatives.push({ ...v, milestones: [] }); st().users.push({ id: 'u-' + v.id, name: v.owner || '[PIC – KIV]', role: 'State', sectorId: v.sectorId, initiativeId: v.id, email: v.ownerEmail }); }
        S.log(i ? 'Program dikemas kini' : 'Program dicipta', v.id); S.save(); P.app.render();
        if (fresh) setTimeout(() => A['act-edit']({ init: v.id, fresh: 1 }), 600);   // Langkah 2 selepas mesej "Disimpan"
      });
  };
  // KPI cadangan bagi aktiviti: mengikut agenda program (output agenda, hasil agenda) + KPI produktiviti umum
  const kpiSuggest = i => {
    const L = C.KPI_LIB, ags = [i.agenda, ...(i.agendas2 || [])].filter(Boolean), out = [];
    ags.forEach(ag => { (L.out[ag] || []).forEach(o => out.push({ name: o[0], unit: o[1], type: 'Output', lever: o[3], baseline: 0, direction: 'up', ag }));
      const h = L.hasil[ag]; if (h) out.push({ name: h[0], unit: h[1], type: 'Outcome', lever: h[6], baseline: h[2], direction: h[4], source: h[5], ag }); });
    L.umum.forEach(u => out.push({ name: u[0], unit: u[1], type: u[7], lever: u[6], baseline: u[2], direction: u[4], source: u[5], ag: '' }));
    return out;
  };
  // Borang AKTIVITI (satu baris Kad Skor PSO): 1 Penjajaran · 2 KPI · 3 Pelan tindakan S1–S4
  A['act-edit'] = d => {
    const a = d.id ? S.act(d.id) : null, i = S.init(a ? a.initiativeId : d.init); if (!i) return;
    if (!E.canTouchInit(i.id)) return H.toast('Program ini di luar skop anda', 'err');
    const k = a ? E.kpiOfAct(a.id) : null, M = C.MPB2, sug = kpiSuggest(i);
    const pre = i.teras || terasOfAg(i.agenda || '1'), used = new Set((st().activities || []).map(x => x.id));
    let n = 1 + Math.max(0, ...[...used].filter(x => x.startsWith(pre + '.')).map(x => +x.split('.')[1] || 0)), nid; do { nid = `${pre}.${String(n++).padStart(2, '0')}`; } while (used.has(nid));
    const kpiOpts = [['', '— pilih KPI cadangan —']].concat(sug.map((s, x) => [String(x), `${C.KPI_TIER[s.type] || s.type} · ${s.name} (${s.unit})${s.ag ? ' · agenda ' + s.ag : ''}`]), [['own', '✎ Tulis KPI sendiri']]);
    const yes = [['1', '✓ Dilaksana'], ['', '—']];
    H.form(a ? `Ubah aktiviti ${a.id}` : 'Aktiviti baharu', [
      { heading: '1 · Penjajaran', hint: `program ${U.esc(i.id)} · ${U.esc(bhgName(i.bahagian) || 'Bahagian belum ditetapkan')}` },
      { name: 'id', label: 'Kod aktiviti', required: true, readonly: !!a, help: 'cth. T1.10 – seperti dalam Kad Skor PSO' },
      { name: 'agenda', label: 'Agenda MPB', type: 'select', required: true, options: agOpts() },
      { name: 'name', label: 'Nama inisiatif / aktiviti', required: true, full: true },
      { name: 'menyokong', label: 'Peranan pada agenda', type: 'select', options: [['', 'Peneraju agenda'], ['1', 'Menyokong agenda']] },
      { name: 'jenis', label: 'Jenis', type: 'select', options: C.AKT_JENIS },
      { name: 'peringkat', label: 'Peringkat', type: 'select', options: C.AKT_PERINGKAT },
      { heading: '2 · KPI', hint: 'pilih KPI cadangan atau tulis sendiri – mesti boleh diukur' },
      { name: 'kpiPick', label: 'KPI', type: 'select', full: true, options: kpiOpts },
      { name: 'kpiName', label: 'KPI sendiri / nama KPI', full: true, help: 'Wajib jika memilih "Tulis KPI sendiri". Nyatakan apa yang dikira, cth. "Syarikat diperakui logistik hijau"' },
      { name: 'type', label: 'Tahap', type: 'select', options: C.KPI_TAHAP },
      { name: 'unit', label: 'Unit ukuran', help: 'cth. syarikat, projek, orang, laporan, %' },
      { name: 'baseline', label: 'Garis dasar 2026', type: 'number', step: 'any', required: true, help: 'Isi 0 jika aktiviti baharu' },
      { name: 'target', label: 'Sasaran 2027', type: 'number', step: 'any', required: true },
      { name: 'direction', label: 'Arah', type: 'select', options: [['up', 'Lebih tinggi lebih baik'], ['down', 'Lebih rendah lebih baik']] },
      { name: 'lever', label: 'Metrik produktiviti yang digerakkan', type: 'select', options: [['', '— pilih —']].concat(M.levers) },
      { name: 'contrib', label: 'Anggaran sumbangan kepada sasaran 4.0% (mata peratusan)', type: 'number', step: 'any', min: 0, help: 'Wajib bagi Outcome/Impak; boleh 0' },
      { heading: '3 · Pelan tindakan', hint: 'suku tahun pelaksanaan 2027 dan output utama' },
      { name: 's1', label: 'S1 (Jan–Mac)', type: 'select', options: yes }, { name: 's2', label: 'S2 (Apr–Jun)', type: 'select', options: yes },
      { name: 's3', label: 'S3 (Jul–Sep)', type: 'select', options: yes }, { name: 's4', label: 'S4 (Okt–Dis)', type: 'select', options: yes },
      { name: 'output', label: 'Output utama (deliverables)', type: 'textarea', required: true, full: true, help: 'cth. "50 syarikat diperakui logistik hijau"' }],
      a ? { ...a, menyokong: a.menyokong ? '1' : '', s1: a.pelan?.[0] ? '1' : '', s2: a.pelan?.[1] ? '1' : '', s3: a.pelan?.[2] ? '1' : '', s4: a.pelan?.[3] ? '1' : '',
          kpiPick: k ? 'own' : '', kpiName: k?.name || '', type: k?.type || 'Output', unit: k?.unit || '', baseline: k?.baseline ?? 0, target: k?.target ?? '', direction: k?.direction || 'up', lever: k?.lever || '', contrib: k?.contrib ?? '' }
        : { id: nid, agenda: i.agenda || '', jenis: C.AKT_JENIS[0], peringkat: 'Nasional', type: 'Output', direction: 'up', baseline: 0, s1: '1', s2: '1', s3: '1', s4: '1' }, v => {
        if (!agOk(v.agenda)) return { field: 'agenda', error: 'Pilih agenda MPB' };
        const s = v.kpiPick !== '' && v.kpiPick !== 'own' ? sug[+v.kpiPick] : null;
        const name = (v.kpiPick === 'own' || !s ? v.kpiName : (v.kpiName || s.name)).trim();
        if (!name) return { field: v.kpiPick === 'own' ? 'kpiName' : 'kpiPick', error: 'Pilih KPI cadangan atau tulis KPI sendiri' };
        const unit = (v.unit || (s && s.unit) || '').trim(); if (!unit) return { field: 'unit', error: 'Unit ukuran wajib diisi' };
        const base = +v.baseline || 0, tgt = +v.target;
        if (tgt === base) return { field: 'target', error: 'Sasaran mesti berbeza daripada garis dasar – jika tidak, KPI tidak mengukur perubahan' };
        if (v.direction === 'up' && tgt < base) return { field: 'target', error: 'Arah "lebih tinggi lebih baik": sasaran mesti melebihi garis dasar' };
        if (v.direction === 'down' && tgt > base) return { field: 'target', error: 'Arah "lebih rendah lebih baik": sasaran mesti kurang daripada garis dasar' };
        const type = v.type || (s && s.type) || 'Output';
        if (['Outcome', 'Impact'].includes(type) && v.contrib === '') return { field: 'contrib', error: 'KPI Outcome/Impak mesti menyatakan anggaran sumbangan kepada sasaran 4.0% (boleh 0)' };
        const pelan = [v.s1, v.s2, v.s3, v.s4].map(x => x === '1'); if (!pelan.some(Boolean)) return { field: 's1', error: 'Tandakan sekurang-kurangnya satu suku tahun pelaksanaan' };
        const id = String(a ? a.id : v.id).trim().toUpperCase();
        if (!a && (S.act(id) || S.kpi(id + '-K'))) return { field: 'id', error: 'Kod aktiviti ini sudah wujud' };
        const rec = { id, initiativeId: i.id, name: v.name, agenda: v.agenda, menyokong: v.menyokong === '1', jenis: v.jenis, peringkat: v.peringkat, pelan, output: v.output };
        if (a) Object.assign(a, rec); else st().activities.push(rec);
        const kv = { name, type, unit, baseline: base, target: tgt, direction: v.direction, lever: v.lever || (s && s.lever) || '', contrib: v.contrib === '' ? null : +v.contrib,
          activityId: id, objektif: i.objektif || 'O1', baselineYear: 2026, targetYear: 2027, cumulative: type === 'Output', frequency: 'Suku tahunan', source: (s && s.source) || i.leadAgency || 'Laporan aktiviti', formula: v.output };
        if (k) Object.assign(k, kv); else st().kpis.push(S.newKpi(i, { id: id + '-K', owner: i.owner, ...kv }));
        S.log(a ? 'Aktiviti dikemas kini' : 'Aktiviti dicipta', `${i.id} · ${id}`); S.save(); P.app.render();
      });
  };
  A['kpi-edit'] = d => {
    if (d.id && S.kpi(d.id) && !E.canTouchInit(S.kpi(d.id).initiativeId)) return H.toast('KPI ini di luar skop anda', 'err');
    const k = d.id ? S.kpi(d.id) : null, init = S.init(k ? k.initiativeId : d.init), M = C.MPB2, m = E.mpb2();
    const prog = !!(init || (k && k.initiativeId)), fresh = !k;   // KPI baharu program: pautan MPB 2.0 wajib
    const acts = [['', '— pilih aktiviti —']].concat((init ? E.actsOf(init.id) : []).map(x => [x.id, `${x.id} · ${x.name}`]));
    const endY = init?.end ? +init.end.slice(0, 4) : 2030;
    H.form(k ? 'Ubah KPI' : 'KPI baharu', [
      { heading: '1 · KPI', hint: 'khusus dan boleh diukur' },
      { name: 'id', label: 'ID KPI', required: true, readonly: !!k }, { name: 'type', label: 'Peringkat', type: 'select', options: C.KPI_TYPES.map(t => [t, `${C.KPI_TIER[t]} (${t})`]) },
      { name: 'name', label: 'Nama KPI', required: true, full: true, help: 'Nyatakan apa yang dikira, cth. "PMKS melaksanakan projek automasi dengan penjimatan kos ≥ 10%" – bukan "Program automasi"' },
      { name: 'unit', label: 'Unit ukuran', required: true, help: 'cth. syarikat, orang, RM juta, %, jam' },
      ...(prog ? [{ heading: '2 · Aktiviti & sokongan kepada objektif MPB 2.0', hint: `sasaran pertumbuhan produktiviti buruh ${M.target.toFixed(1)}% setahun (garis dasar ${M.baseline.toFixed(1)}%)` },
        { name: 'activityId', label: 'Aktiviti (Kad Skor)', type: 'select', options: acts, required: fresh && acts.length > 1, full: true, help: acts.length > 1 ? 'KPI tambahan bagi aktiviti ini' : 'Program ini belum ada aktiviti – tambah melalui "+ Aktiviti & KPI"' },
        { name: 'lever', label: 'Metrik produktiviti yang digerakkan', type: 'select', options: [['', '— pilih —']].concat(M.levers.map(([i, n]) => [i, n])), required: fresh },
        { name: 'objektif', label: 'Objektif MPB 2.0', type: 'select', options: M.objectives.map(([i, n]) => [i, `${i} · ${n}`]) },
        { name: 'contrib', label: 'Anggaran sumbangan kepada pertumbuhan produktiviti negara (mata peratusan setahun)', type: 'number', step: 'any', min: 0, full: true,
          help: `Wajib bagi KPI HASIL/IMPAK. Jurang yang perlu ditutup: ${m.gap} mata peratusan (${M.baseline.toFixed(1)}% → ${M.target.toFixed(1)}%). Jumlah anggaran semua KPI sekarang: ${m.contrib} (${(m.share * 100).toFixed(1)}%). Cth. 0.02 = program ini dijangka menambah 0.02 mata peratusan.` }] : []),
      { heading: (prog ? '3' : '2') + ' · Garis dasar & sasaran' },
      { name: 'baseline', label: 'Garis dasar', type: 'number', step: 'any', required: true }, { name: 'baselineYear', label: 'Tahun garis dasar', type: 'number', min: 2015 },
      { name: 'target', label: 'Sasaran', type: 'number', step: 'any', required: true }, { name: 'targetYear', label: 'Tahun sasaran dicapai', type: 'number', min: 2026 },
      { name: 'direction', label: 'Arah', type: 'select', options: [['up', 'Lebih tinggi lebih baik'], ['down', 'Lebih rendah lebih baik']] },
      { name: 'cumulative', label: 'Kumulatif?', type: 'select', options: [['true', 'Ya'], ['false', 'Tidak']] },
      { heading: (prog ? '4' : '3') + ' · Pengukuran', hint: 'bagaimana dan oleh siapa' },
      { name: 'frequency', label: 'Kekerapan', type: 'select', options: ['Bulanan', 'Suku tahunan', 'Tahunan'] }, { name: 'source', label: 'Sumber data', required: true },
      { name: 'owner', label: 'Pemilik KPI' }, { name: 'weight', label: 'Wajaran', type: 'number', step: 'any' },
      { name: 'formula', label: 'Formula / definisi pengiraan', type: 'textarea', full: true, help: 'cth. (nilai ditambah selepas − sebelum) ÷ sebelum × 100, bagi firma peserta' }],
      k ? { ...k, cumulative: String(k.cumulative), contrib: k.contrib ?? '', objektif: k.objektif || 'O1' }
        : { id: init ? `${init.id}-K${E.kpisOf(init.id).length + 1}` : '', type: 'Output', direction: 'up', cumulative: 'true', weight: 1, frequency: 'Suku tahunan', owner: init?.owner, source: init?.leadAgency,
          objektif: (init?.states || []).length ? 'O2' : 'O1', baseline: 0, baselineYear: 2025, targetYear: Math.min(2035, endY) }, v => {
        v.cumulative = v.cumulative === 'true'; v.baseline = +v.baseline || 0; v.target = +v.target || 0; v.weight = +v.weight || 1;
        if (v.target === v.baseline) return { field: 'target', error: 'Sasaran mesti berbeza daripada garis dasar – jika tidak, KPI tidak mengukur perubahan' };
        if (v.direction === 'up' && v.target < v.baseline) return { field: 'target', error: 'Arah "lebih tinggi lebih baik": sasaran mesti melebihi garis dasar' };
        if (v.direction === 'down' && v.target > v.baseline) return { field: 'target', error: 'Arah "lebih rendah lebih baik": sasaran mesti kurang daripada garis dasar' };
        if (v.baselineYear && v.targetYear && +v.targetYear <= +v.baselineYear) return { field: 'targetYear', error: 'Tahun sasaran mesti selepas tahun garis dasar' };
        if (v.targetYear && +v.targetYear > 2035) return { field: 'targetYear', error: 'Tahun sasaran tidak boleh melebihi 2035 (tempoh MPB 2.0)' };
        if (prog && ['Outcome', 'Impact'].includes(v.type) && v.contrib === '') return { field: 'contrib', error: 'KPI HASIL/IMPAK mesti menyatakan anggaran sumbangan kepada sasaran 4.0% (boleh 0 jika tiada kesan langsung)' };
        if (prog && v.contrib !== '' && +v.contrib > m.gap) return { field: 'contrib', error: `Sumbangan satu KPI tidak boleh melebihi jurang keseluruhan (${m.gap} mata peratusan)` };
        if (prog && !v.activityId) delete v.activityId;
        if (prog) v.contrib = v.contrib === '' ? null : +v.contrib;
        if (k) Object.assign(k, v); else { if (S.kpi(v.id)) return { field: 'id', error: 'ID KPI ini sudah wujud – gunakan ID lain' }; st().kpis.push(S.newKpi(init, v)); }
        S.log(k ? 'KPI dikemas kini' : 'KPI dicipta', v.id); S.save(); P.app.render();
      });
  };
  A['tpl-framework'] = () => U.download('HALATUJU2035_templat_kerangka.csv', U.toCSV([
    ['Sector_ID', 'Sector_Name', 'MSIC', 'Sector_Owner', 'Sector_Baseline', 'Sector_Target', 'Initiative_ID', 'Initiative_Name', 'Lead_Agency', 'Co_Agencies', 'Owner', 'Owner_Email', 'Director', 'Budget_RM', 'Start', 'End', 'Status', 'States', 'Agenda', 'Secondary_Agendas', 'Focus_Type', 'Source', 'Lead_Mode', 'KPI_ID', 'KPI_Name', 'KPI_Type', 'Unit', 'Baseline', 'Target', 'Direction', 'Cumulative', 'Data_Source', 'Formula'],
    ['S1', '[Sector name]', '[MSIC]', '[Owner]', '2.0', '3.8', 'S1-I01', '[Sectoral initiative name]', '[Lead agency]', '[Co-agencies]', '[Owner name]', '[email]', '[Director]', '50000000', '2026-01-01', '2028-12-31', 'Active', 'SGR;JHR', '1.2', '2.4;3.2', 'Lonjakan', '02', 'Kerajaan dibantu Swasta/Persatuan Industri', 'S1-I01-K1', '[KPI name]', 'Output', 'firms', '0', '500', 'up', 'true', '[Source]', '[Definition]']
  ]), 'text/csv');
  A['import-framework'] = async (d, el) => {
    const f = el.files[0]; if (!f) return;
    const r = S.importFramework(U.csvObjects(await f.text()));
    H.toast(`Diimport: ${r.ns} sektor, ${r.ni} program, ${r.nk} KPI`); P.app.render();
  };

  /* ======================= INITIATIVES ======================= */
  V.initiatives = {
    title: 'Program',
    render(param) {
      const q = P.app.q;
      if (param && param.startsWith('A') && !q._p) { q.agenda = param.slice(1).replace('-', '.'); q._p = 1; }
      let ins = E.visibleInits();
      if (q.sector) ins = ins.filter(i => i.sectorId === q.sector);
      if (q.pemacu) ins = ins.filter(i => E.pemacuOf(i).includes(q.pemacu));
      if (q.agency) ins = ins.filter(i => E.leadOf(i) === q.agency || E.coOf(i).includes(q.agency));
      if (q.agenda) ins = ins.filter(i => E.agendasOf(i).includes(q.agenda));
      if (q.source) ins = ins.filter(i => i.source === q.source);
      if (q.cluster) ins = ins.filter(i => E.statesOf(i).some(c => E.profile(c)?.c === +q.cluster));
      const ag = q.agenda && E.agenda(q.agenda);
      if (q.rag) ins = ins.filter(i => E.rag(E.initScore(i)) === q.rag);
      return `<div class="page-h"><div><h1>Daftar Program</h1><p class="muted">${ins.length} program · klik ID untuk paparan penuh${ag ? ` · <b>Agenda ${ag.id}</b> ${U.esc(ag.name)}` : ''}</p></div>
        <div class="row"><select data-q="sector">${H.sectorOpts(q.sector)}</select>
        <select data-q="pemacu"><option value="">Semua pemacu</option>${H.opts(C.FRAMEWORK.pemacu.map(p => [p.id, p.id + ' · ' + p.name.slice(0, 32) + '…']), q.pemacu)}</select>
        <select data-q="agenda"><option value="">Semua agenda</option>${H.opts(E.agendaList().map(a => [a.id, a.id + ' ' + a.name.slice(0, 40)]), q.agenda)}</select>
        <select data-q="agency"><option value="">Semua agensi</option>${H.opts(st().agencies.filter(a => a.type !== 'Negeri / UPEN').map(a => [a.id, a.id]), q.agency)}</select>
        <select data-q="source"><option value="">Semua sumber</option>${H.opts(C.PROG.sources.map(([c, n]) => [c, c + ' ' + n]), q.source)}</select>
        <select data-q="cluster"><option value="">Semua kluster</option>${H.opts([1, 2, 3].map(n => [n, 'Kluster ' + C.CLUSTERS[n][0]]), q.cluster)}</select>
        <select data-q="rag"><option value="">Semua status</option>${H.opts([['green', 'Mengikut sasaran'], ['amber', 'Berisiko'], ['red', 'Ketinggalan'], ['grey', 'Tiada data']], q.rag)}</select>
        ${E.can('edit') ? '<button class="btn primary" data-a="init-edit">+ Program baharu</button>' : ''}</div></div>` + H.card('Daftar', V.initTable(ins));
    }
  };

  V.initiative = {
    title: 'Program',
    render(id) {
      const i = S.init(id); if (!i) return H.empty('Program tidak dijumpai');
      const s = S.sector(i.sectorId), ks = E.kpisOf(id), sc = E.initScore(i), r = AI.risk(i), m = E.milestones(i), rp = E.reportingPeriod();
      const narr = ks.flatMap(k => k.actuals.filter(a => a.narrative).map(a => ({ k, period: a.period, text: a.narrative }))).sort((a, b) => b.period.localeCompare(a.period)).slice(0, 6);
      const sum = AI.summarise(narr.map(n => n.text));
      const iss = st().issues.filter(x => x.initiativeId === id);
      return `<div class="page-h"><div><div class="crumb"><a href="#sector--${s.id}">${s.id} · ${U.esc(s.name)}</a> › ${i.id}</div><h1>${U.esc(i.name)}</h1>
        <p class="muted">Peneraju ${i.leadAgencyId ? P.agChip(i.leadAgencyId, true) + ' ' + U.esc(E.agName(i.leadAgencyId)) : U.esc(i.leadAgency)} · Rakan pelaksana ${E.coOf(i).map(c => P.agChip(c)).join(' ') || U.esc(i.coAgencies) || '–'} · pemilik <b>${U.esc(i.owner)}</b> · ${U.dt(i.start)} – ${U.dt(i.end)} · ${H.status(i.status)}</p>
        <div class="chips">${i.agenda ? `<a class="ag-chip big" style="--pc:${E.agenda(i.agenda)?.color}" href="#initiatives--A${i.agenda.replace('.', '-')}">${E.agenda(i.agenda)?.pemacu} · Agenda ${i.agenda}: ${U.esc(E.agenda(i.agenda)?.name || '')}</a>` : '<span class="pill grey">Agenda belum dipadankan</span>'}
        ${(i.agendas2 || []).map(a => `<a class="ag-chip big sec" style="--pc:${E.agenda(a)?.color}" href="#initiatives--A${a.replace('.', '-')}">Pautan ${E.agenda(a)?.pemacu} · ${a}</a>`).join('')}
        ${i.focusType ? `<span class="pill">Sektor ${i.focusType}</span>` : ''}${P.srcChip(i.source)}${i.source2 ? P.srcChip(i.source2) : ''}${i.leadMode ? `<span class="pill">${U.esc(i.leadMode)}</span>` : ''}${i.real ? '<span class="pill green">Data sebenar – Projek RMK-13 MPC</span>' : ''}${i.bahagian || i.agenda ? `<span class="pill">Kad Skor · ${U.esc(P.bhgName(i.bahagian) || 'Bahagian belum ditetapkan')}${i.agenda ? ' · agenda ' + [i.agenda, ...(i.agendas2 || [])].join(', ') : ''}</span>` : ''}${i.phase ? `<span class="pill">Fasa ${U.esc(i.phase)}</span>` : ''}${i.progress != null ? `<span class="pill">Siap ${i.progress}%</span>` : ''}${i.riskLevel ? `<span class="pill ${i.riskLevel === 'Tinggi' ? 'red' : i.riskLevel === 'Sederhana' ? 'amber' : 'green'}">Risiko ${U.esc(i.riskLevel)}</span>` : ''}${E.statesOf(i).map(c => { const cl = E.cluster(c); return `<a class="st-chip big" style="--cc:${cl ? cl.color : '#999'}" href="#dashboard--${c}">${(C.STATES.find(x => x[0] === c) || [c, c])[1]}${cl ? ' · ' + cl.name : ''}</a>`; }).join('')}</div></div>
        <div class="row">${E.can('edit') ? `<button class="btn" data-a="init-edit" data-id="${id}">Ubah</button><button class="btn primary" data-a="act-edit" data-init="${id}">+ Aktiviti & KPI</button><button class="btn" data-a="kpi-edit" data-init="${id}">+ KPI tambahan</button><button class="btn" data-a="ms-add" data-id="${id}">+ Batu tanda</button>` : ''}<button class="btn" data-a="issue-add" data-id="${id}">+ Isu</button><button class="btn primary" data-a="rep-init" data-id="${id}">Laporan status</button></div></div>
      <div class="tiles">
        ${H.tile('Kemajuan vs sasaran ' + H.tip('Pencapaian sebenar berbanding sasaran yang sepatutnya dicapai setakat ini.'), U.pct(sc), E.ragLabel[E.rag(sc)], 'b-' + E.rag(sc))}
        ${H.tile('Tahap risiko (skor amaran awal) ' + H.tip('Markah 0–100 dikira daripada tanda amaran awal (laporan lewat, kemajuan perlahan, bajet tidak digunakan). Lebih tinggi = lebih berisiko.'), r.risk + '/100', H.statusBM(r.level), r.level === 'High' ? 'b-red' : r.level === 'Medium' ? 'b-amber' : '')}
        ${H.tile('Peluang capai sasaran akhir ' + H.tip('Unjuran berdasarkan trend semasa sama ada sasaran akhir akan tercapai.'), U.pct(AI.initForecast(i)), 'berdasarkan trend semasa')}
        ${H.tile('Bajet', U.rm(i.budget), `dibelanja ${U.rm(i.spent)} (${U.pct((E.absorption(i) || 0) * 100)}) · tempoh ${U.pct(E.elapsed(i) * 100)}`)}
        ${H.tile('Batu tanda', `${m.done}/${m.total}`, m.overdue ? `<span class="c-red">${m.overdue} tertunggak</span>` : 'tiada tertunggak')}
      </div>
      ${H.card(`Aktiviti & KPI – Kad Skor (${E.actsOf(id).length})`, P.actTable(E.actsOf(id)), E.can('edit') ? `<button class="btn xs" data-a="act-edit" data-init="${id}">+ Aktiviti</button>` : '')}
      ${(() => { const outK = ks.filter(k => k.type === 'Output'), hasK = ks.filter(k => k.type === 'Outcome'), lo = outK[0] && E.latest(outK[0]), lh = hasK[0] && E.latest(hasK[0]), imp = E.impactOf(i.sectorId), li = imp && E.latest(imp);
        return H.card('Rantaian hasil – dari wang ke kesan ' + H.tip('Menunjukkan bagaimana perbelanjaan (input) menghasilkan output, kemudian perubahan pada firma (hasil), dan akhirnya kesan kepada sektor/negara (impak).'), `<div class="chain">
          <div><span>INPUT</span><b>${U.rm(i.spent)}</b><small>dibelanja daripada ${U.rm(i.budget)}</small></div><i>→</i>
          <div><span>OUTPUT</span><b>${lo ? U.fmt(lo.value, 0) : '–'}</b><small>${outK[0] ? U.esc(outK[0].name) : 'tiada KPI output'}</small>${lo && lo.value && i.spent ? `<em>Kos setiap ${U.esc(outK[0].unit)}: ${U.rm(i.spent / lo.value)}</em>` : ''}</div><i>→</i>
          <div><span>HASIL</span><b>${lh ? (/%/.test(hasK[0].unit) ? '+' + U.fmt(lh.value, 1) + '%' : U.fmt(lh.value, 0)) : '–'}</b><small>${hasK[0] ? U.esc(hasK[0].name) : '<span class="c-amber">! Tiada KPI hasil – tambah untuk mengukur kesan</span>'}</small></div><i>→</i>
          <div><span>IMPAK</span><b>${li ? U.fmt(li.value, 1) + '%' : '–'}</b><small>pertumbuhan produktiviti sektor ${U.esc(S.sector(i.sectorId)?.name || '')} (DOSM) – sumbangan inisiatif dinilai melalui Penilaian Impak</small></div></div>`); })()}
      <div class="grid g-2-1">
        ${H.card('KPI – pencapaian sebenar berbanding sasaran', ks.length ? ks.map(k => {
          const per = U.pRange(k.startPeriod, rp < k.endPeriod ? rp : k.endPeriod), f = AI.forecast(k);
          return `<div class="kpi-block"><div class="kb-h">${H.dot(E.rag(E.ach(k)))}<b>${k.id}</b> ${U.esc(k.name)} <span class="tag">${E.tier(k)}</span> <span class="muted small">sasaran ${U.fmt(k.target)} ${U.esc(k.unit)} menjelang ${k.endPeriod} · ${rp}: ${H.status(E.subStatus(k))}</span>
            <span class="r small">${U.pct(E.ach(k))} daripada sasaran · ramalan ${f ? U.pct(f.projAch) + ' pada akhir (p=' + f.prob + '%)' : '–'}</span>${E.can('edit') ? `<button class="btn xs kb-edit" data-a="kpi-edit" data-id="${k.id}" title="Ubah KPI ${k.id}">✎ Ubah</button>` : ''}${E.can('submit') ? `<button class="btn xs" data-a="sub-new" data-kpi="${k.id}" title="Hantar laporan bagi ${k.id}">Hantar laporan</button>` : ''}</div>
            ${U.lineChart({ labels: per, h: 150, yMin: Math.min(k.baseline, ...per.map(p => E.actualAt(k, p)?.value ?? k.baseline)), series: [{ name: 'Sebenar', color: s.color, values: per.map(p => E.actualAt(k, p)?.value ?? null) }, { name: 'Sasaran setakat ini', color: '#94a3b8', dash: true, values: per.map(p => E.planned(k, p)) }] })}<div class="small muted">Garis dasar ${U.fmt(k.baseline)} → sasaran akhir <b>${U.fmt(k.target)} ${U.esc(k.unit)}</b> pada ${k.endPeriod} · dicapai setakat ini ${U.pct(k.target - k.baseline ? ((E.latest(k)?.value ?? k.baseline) - k.baseline) / (k.target - k.baseline) * 100 : null)} daripada sasaran akhir</div></div>`;
        }).join('') : H.empty('Tiada KPI. Tambah KPI untuk program ini.'))}
        <div>
          ${H.cardI('Amaran Awal – sebab risiko', U.hbars(r.drivers.map(d => ({ label: d.name, value: Math.round(d.contrib * 25), color: U.heat(d.value * 100) })), { max: 100, fmt: v => v }) + `<div class="callout"><b>Cadangan tindakan:</b> ${r.action}</div>`)}
          ${H.cardI('Ringkasan automatik laporan kemajuan', narr.length ? `<p>${U.esc(sum.summary)}</p><p class="small">Nada: <b>${sum.tone}</b> · Tema: ${sum.themes.map(t => `<span class="tag">${t}</span>`).join(' ') || '–'}</p><ul class="small">${narr.map(n => `<li><b>${n.period} · ${n.k.id}</b>: ${U.esc(n.text)}</li>`).join('')}</ul>` : H.empty('Tiada naratif'))}
          ${H.cardI('Bukti & dokumen', `${(i.files || []).length ? `<ul class="alist">${i.files.map((f, n) => `<li>📎 ${f.key ? `<a href="#" data-a="att-get" data-key="${U.esc(f.key)}" data-name="${U.esc(f.name)}">${U.esc(f.name)}</a>` : f.data ? `<a href="${f.data}" download="${U.esc(f.name)}">${U.esc(f.name)}</a>` : `${U.esc(f.name)} <span class="tag" title="Hanya nama fail direkod – kandungan tidak disimpan">nama sahaja</span>`} <span class="muted small">· ${U.fmt(f.size / 1024, 0)} KB · ${U.dt(f.date)} · ${U.esc(f.by)}</span></li>`).join('')}</ul>` : '<p class="small muted">Belum ada dokumen.</p>'}<label class="btn xs">⬆ Lampirkan bukti<input type="file" hidden multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.png,.jpg,.jpeg,.webp" data-change="att-add" data-id="${id}"></label> <span class="small muted">PDF, Word, Excel, gambar · maks 10 MB</span>`)}
          ${H.cardI('Garis masa peristiwa', (() => { const ev = [].concat(
              st().submissions.filter(x => ks.some(k => k.id === x.kpiId)).flatMap(x => (x.history || []).map(h => ({ t: h.ts, ic: '📤', d: `${x.kpiId} ${x.period}: ${H.statusBM(h.action) || h.action}` }))),
              (i.milestones || []).filter(m => m.done && m.doneDate).map(m => ({ t: m.doneDate, ic: '🏁', d: 'Batu tanda selesai: ' + m.name })),
              st().issues.filter(x => x.initiativeId === id).map(x => ({ t: x.created, ic: '⚠', d: 'Isu: ' + x.text })),
              st().audit.filter(a => String(a.detail).includes(id)).map(a => ({ t: a.ts, ic: '•', d: a.action + ' – ' + a.user }))
            ).filter(e => e.t).sort((a, b) => String(b.t).localeCompare(String(a.t))).slice(0, 12);
            return ev.length ? `<ul class="tl">${ev.map(e => `<li><span>${e.ic}</span><div><small>${U.dt(e.t)}</small><p>${U.esc(e.d)}</p></div></li>`).join('')}</ul>` : H.empty('Belum ada peristiwa'); })())}
          ${H.cardI('Penilaian impak (5 kriteria)', i.scores ? `<div class="crit-mini">${C.PROG.criteria.map(([k, n, w]) => `<div><span>${k}</span><small>${n}</small><b>${i.scores[k]}/5</b><em>${w}%</em></div>`).join('')}</div><p>Skor impak: <b>${Math.round(E.impactScore(i.scores))}/100</b></p>` : H.empty('Belum dinilai – <a href="#saringan--kriteria">kriteria</a>'))}
          ${H.card('Inisiatif saling berkait', (() => { const rel = E.related(i).slice(0, 6); return rel.length ? `<ul class="alist">${rel.map(x => `<li><a href="#initiative--${x.j.id}">${x.j.id}</a> <span class="small">${U.esc(x.j.name)}</span><div class="small muted">${x.why.join(' · ')}</div></li>`).join('')}</ul>` : H.empty('Tiada pautan kuat'); })(), `<a href="#teras--teras">Teras →</a>`)}
          ${H.card('Batu tanda', (i.milestones || []).length ? `<table class="tbl"><tbody>${i.milestones.map(ms => { const od = !ms.done && new Date(ms.due) < U.today(); return `<tr><td><input type="checkbox" ${ms.done ? 'checked' : ''} data-change="ms-toggle" data-id="${id}" data-ms="${ms.id}"></td><td>${U.esc(ms.name)}</td><td class="small ${od ? 'c-red' : ''}">${U.dt(ms.due)}${od ? ' · tertunggak' : ''}</td></tr>`; }).join('')}</tbody></table>` : H.empty('Tiada batu tanda'))}
          ${H.cardI('Log isu & risiko', iss.length ? `<ul class="alist">${iss.map(x => `<li>${H.sev(x.severity.toLowerCase())} ${U.esc(x.text)} <span class="muted small">· ${U.esc(x.owner)} · ${H.statusBM(x.status)} · peringkat <b>${x.tier || 'Negeri'}</b></span> ${x.status === 'Open' ? `<span class="iss-act">${(x.tier || 'Negeri') !== 'Nasional' ? `<button class="btn xs" data-a="issue-esc" data-id="${x.id}">Eskalasi → ${(x.tier || 'Negeri') === 'Negeri' ? 'Sektoral' : 'Nasional (MPN)'}</button>` : ''}<button class="btn xs" data-a="issue-close" data-id="${x.id}">Tutup</button></span>` : ''}</li>`).join('')}</ul>` : H.empty('Tiada isu direkodkan'))}
        </div>
      </div>`;
    }
  };
  A['ms-add'] = d => H.form('Tambah batu tanda', [{ name: 'name', label: 'Batu tanda', required: true, full: true }, { name: 'due', label: 'Tarikh sasaran', type: 'date', required: true }], {}, v => {
    S.init(d.id).milestones.push({ id: U.uid('m'), ...v, done: false }); S.log('Batu tanda ditambah', d.id + ': ' + v.name); S.save(); P.app.render();
  });
  A['ms-toggle'] = (d, el) => {
    const ms = S.init(d.id).milestones.find(m => m.id === d.ms); ms.done = el.checked; ms.doneDate = el.checked ? U.iso(new Date()) : null;
    S.log('Batu tanda ' + (el.checked ? 'selesai' : 'dibuka semula'), d.id + ': ' + ms.name); S.save(); P.app.render();
  };
  A['issue-add'] = d => H.form('Rekod isu / risiko', [{ name: 'text', label: 'Isu', required: true, full: true, type: 'textarea' }, { name: 'severity', label: 'Tahap', type: 'select', options: [['Low', 'Rendah'], ['Medium', 'Sederhana'], ['High', 'Tinggi'], ['Critical', 'Kritikal']] }, { name: 'owner', label: 'Pemilik tindakan' }], { owner: S.init(d.id).owner, severity: 'Medium' }, v => {
    st().issues.push({ id: U.uid('iss'), initiativeId: d.id, ...v, status: 'Open', created: U.iso(new Date()) }); S.log('Isu direkod', d.id); S.save(); P.app.render();
  });
  A['issue-esc'] = d => {
    const x = st().issues.find(i => i.id === d.id), next = (x.tier || 'Negeri') === 'Negeri' ? 'Sektoral' : 'Nasional';
    x.tier = next; const i = S.init(x.initiativeId), sec = S.sector(i.sectorId);
    st().notifications.unshift({ id: U.uid('n'), key: U.uid('esc'), type: 'Isu eskalasi', severity: next === 'Nasional' ? 'critical' : 'high', to: next === 'Sektoral' ? `${sec.owner} (kementerian peneraju / Nexus)` : 'Majlis Produktiviti Negara (MPN) · Kementerian Ekonomi · MPC', subject: `Isu dieskalasi ke peringkat ${next}: ${x.initiativeId}`, body: x.text, ref: '#initiative--' + x.initiativeId, createdAt: new Date().toISOString(), read: false, channels: ['In-app', 'Email', 'Teams'] });
    S.log('Isu dieskalasi', `${x.initiativeId} → ${next}`); S.save(); H.toast('Dieskalasi ke peringkat ' + next); P.app.render();
  };
  A['issue-close'] = d => { const x = st().issues.find(i => i.id === d.id); x.status = 'Closed'; S.log('Isu ditutup', x.initiativeId); S.save(); P.app.render(); };
})(window.PULSE);
