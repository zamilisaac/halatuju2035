/* Halatuju 2035 · Program Produktiviti Negara: struktur program, cadangan (intake), penilaian impak 5 kriteria, pemilihan portfolio
   Sumber: taklimat Pengarah – Inisiatif (1 Program → 3 Teras Strategik → 15 Agenda/Inisiatif Utama → ±60 Program) */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, C = P.CONFIG, M = P.CONFIG.PROG, FW = P.CONFIG.FRAMEWORK;
  const st = () => S.state;
  const V = P.V, A = P.A;
  const scoreBar = v => v == null ? '<span class="muted small">Belum dinilai</span>' : `<div class="riskbar" title="Skor impak ${Math.round(v)}/100"><div style="width:${v}%;background:${U.heat(100 - v)}"></div><span>${Math.round(v)}</span></div>`;
  P.scoreBar = scoreBar;
  const srcChip = c => c ? `<span class="src-chip s${c}" title="${U.esc(E.sourceName(c))}">${c} · ${U.esc(E.sourceName(c).replace('Inisiatif ', ''))}</span>` : '';
  P.srcChip = srcChip;

  V.saringan = {
    title: 'Program Produktiviti Negara · Program',
    render(tab = 'struktur') {
      const subs = E.visibleInits(), props = st().proposals;
      const head = `<div class="page-h"><div><h1>Program Produktiviti Negara · Program</h1><p class="muted">1 Program → 3 Teras Strategik → 15 Agenda Tindakan / Inisiatif Utama → ±60 Program (±${M.subPerTeras} setiap teras). Program dicadang, dinilai mengikut 5 kriteria impak produktiviti, dipilih dan dipantau.</p></div>
        <div class="row"><button class="btn primary" data-a="prop-new">+ Cadang program</button></div></div>` +
        H.tabs('saringan', [['struktur', 'Struktur Program'], ['cadangan', `Cadangan & Penilaian (${props.length})`], ['kriteria', '5 Kriteria Impak'], ['rmk13', 'Projek RMK-13 MPC']], tab);

      if (tab === 'cadangan') {
        const rows = props.map(p => ({ p, sc: E.impactScore(p.scores) })).sort((a, b) => (b.sc ?? -1) - (a.sc ?? -1));
        return head + `<div class="tiles">${M.stages.map(sg => H.tile(sg, sg === 'Dilaksana' ? subs.length : sg === 'Dipilih' ? 0 : props.filter(p => p.stage === sg).length, sg === 'Dicadang' ? 'menunggu penilaian' : sg === 'Dinilai' ? 'menunggu keputusan' : sg === 'Dilaksana' ? 'program dalam portfolio' : '')).join('')}</div>` +
          H.card('Cadangan program – disusun mengikut skor impak', rows.length ? `<div class="tbl-wrap"><table class="tbl prop-tbl"><thead><tr><th>ID</th><th>Cadangan</th><th>Peneraju</th><th class="r">Sasaran 5 thn · kos ${H.tip('Kos / syarikat = anggaran kos dibahagi sasaran 5 tahun – untuk membandingkan keberkesanan kos antara cadangan.')}</th><th>Penilaian ${H.tip(M.criteria.map(c => `${c[0]} = ${c[1]} (${c[2]}%)`).join(' · '))}</th><th>Skor impak</th><th>Peringkat</th><th></th></tr></thead><tbody>
            ${rows.map(({ p, sc }) => `<tr><td class="nowrap">${p.id}</td><td class="prop-nm"><b>${U.esc(p.name)}</b><div class="small muted">${U.esc(p.proposer || '')} · ${U.dt(p.created)}</div><div class="prop-meta">${P.agendaChip(p.agenda, true)} ${(p.agendas2 || []).map(a => P.agendaChip(a)).join(' ')} ${srcChip(p.source)}${p.leadMode ? ` <span class="small muted">${U.esc(p.leadMode)}</span>` : ''}</div></td><td>${p.leadAgencyId ? P.agChip(p.leadAgencyId, true) : '–'}</td><td class="r nowrap">${U.fmt(p.target, 0)} <span class="small muted">${U.esc(p.unit || '')}</span><div class="small muted">${p.budget && p.target ? U.rm(p.budget / p.target) + ' / ' + U.esc(p.unit || 'unit') : 'tiada kos'}</div></td>
              <td class="small"><div class="prop-crit">${M.criteria.map(c => `<span title="${U.esc(c[1])} (${c[2]}%)"><i>${c[0]}</i>${p.scores ? U.fmt(p.scores[c[0]], 1) : '–'}</span>`).join('')}</div><div class="muted">${(p.panel || []).length} penilai${disagree(p) ? ' <span class="pill amber" title="Markah penilai berbeza ≥2 bagi sekurang-kurangnya satu kriteria – bincang dalam panel">! berbeza</span>' : ''}</div></td><td>${scoreBar(sc)}</td><td>${H.status(p.stage)}</td>
              <td class="nowrap"><button class="btn xs" data-a="prop-score" data-id="${p.id}">Nilai</button>${p.scores ? `<button class="btn xs primary" data-a="prop-select" data-id="${p.id}">Pilih</button>` : ''}<button class="btn xs ghost" data-a="prop-edit" data-id="${p.id}">Ubah</button></td></tr>`).join('')}</tbody></table></div>
            <p class="small muted">Skor impak = purata markah semua penilai (1–5) × pemberat: A 35% · B 25% · C 20% · D 10% · E 10%. Setiap markah mesti disertakan bukti. Pemilihan bertujuan sekitar ${M.subPerTeras} program berimpak tinggi bagi setiap teras.</p>` : H.empty('Belum ada cadangan. Klik “Cadang program”.')) + balance(subs, props);
      }

      if (tab === 'kriteria') return head + `<div class="crit">${M.criteria.map(([k, n, w, d]) => `<div class="cr"><span class="cr-k">${k}</span><b>${n}</b><span class="cr-w">${w}%</span><p class="small">${d}</p></div>`).join('')}</div>
        <div class="callout"><b>Jumlah wajaran = 100%.</b> Setiap kriteria diberi skor 1 (rendah) hingga 5 (tinggi) oleh panel. Sistem mencadangkan skor awal secara automatik (heuristik) berdasarkan sasaran, agenda dan kejelasan KPI – panel perlu mengesahkan.</div>
        ${H.card('Taburan skor impak program dalam portfolio', U.hbars(subs.filter(i => i.scores).map(i => ({ label: i.id, value: Math.round(E.impactScore(i.scores)), color: E.agenda(i.agenda)?.color })).sort((a, b) => b.value - a.value).slice(0, 25), { max: 100 }))}`;

      if (tab === 'rmk13') return head + H.card('Projek RMK-13 MPC 2026–2030 – pengkategorian mengikut 3 Teras Strategik', `<table class="tbl"><thead><tr><th>Projek RMK-13 MPC</th><th>Teras</th><th>Agenda Tindakan Utama</th><th>Agenda Sokongan</th><th class="r">Cadangan sasaran 5 tahun</th><th>Apa yang perlu dicapai</th><th>Status</th></tr></thead><tbody>
        ${C.MPC_RMK13.map(m => { const i = S.init(m.id), k = i && E.kpisOf(i.id)[0], l = k && E.latest(k); return `<tr><td><a href="#initiative--${m.id}">${m.id}</a> ${U.esc(m.name)}</td><td><span class="pm-id sm" style="--pc:${E.agenda(m.agenda).color}">${E.agenda(m.agenda).pemacu}</span></td><td>${P.agendaChip(m.agenda, true)} <span class="small">${U.esc(E.agenda(m.agenda).name)}</span></td><td>${(m.agendas2 || []).map(a => P.agendaChip(a)).join(' ') || `<span class="small muted">${U.esc(m.note || '–')}</span>`}</td><td class="r"><b>${U.fmt(m.target, 0)}</b> ${U.esc(m.unit)}</td><td class="small">${U.esc(m.kpi)}</td><td class="small">${l ? `${U.fmt(l.value, 0)} dicapai (${l.period})` : '<span class="muted">Belum ada laporan</span>'}</td></tr>`; }).join('')}</tbody></table>
        <p class="small muted">Agihan: T1 – 1 program · T2 – 1 · T3 – 3. Sumber: taklimat Pengarah, Inisiatif. Pencapaian dilaporkan melalui modul Penghantaran & Pengesahan.</p>`);

      // ---- Struktur Program
      const bySrc = M.sources.map(([c, n]) => ({ label: `${c} ${n}`, value: subs.filter(i => i.source === c).length + props.filter(p => p.source === c).length }));
      return head + `<div class="prog">
          <div class="prog-top"><span>🎯</span><b>1 Program</b><small>${U.esc(M.title)}</small></div>
          <div class="prog-teras">${FW.pemacu.map(p => { const n = E.subsInTeras(p.id, subs).length, pr = props.filter(x => E.agenda(x.agenda)?.pemacu === p.id).length;
            return `<div class="pt" style="--pc:${p.color}"><div class="pt-h">Teras Strategik ${p.id.slice(1)} (${p.id})</div><small>${p.name}</small>
              <div class="pt-n"><b>5</b> Agenda Tindakan / Inisiatif Utama</div>
              <div class="pt-n"><b>${n}</b> / ±${M.subPerTeras} Program dalam portfolio</div><div class="mini big"><div style="width:${Math.min(100, n / M.subPerTeras * 100)}%;background:var(--pc)"></div></div>
              <div class="small muted">${pr} cadangan dalam saringan</div>
              <a class="small" href="#teras--teras">Lihat agensi & program →</a></div>`; }).join('')}</div>
          <div class="prog-sum"><div><b>3</b> Teras Strategik</div><div><b>15</b> Agenda Tindakan / Inisiatif Utama</div><div><b class="c-red">${subs.length}</b> / ±60 Program</div></div>
        </div>
        <div class="grid g-1-1">
          ${H.card('Sumber program', `<div class="srcs">${M.sources.map(([c, n, d]) => `<div class="srx s${c}"><span>${c}</span><div><b>${n}</b><p class="small muted">${d}</p></div><em>${subs.filter(i => i.source === c).length}</em></div>`).join('')}</div>
            <p class="small muted">Nota: pemilihan bilangan tertakluk kepada impak produktiviti yang tinggi bagi mencapai sekitar ${M.subPerTeras} program setiap teras.</p>`)}
          ${H.card('Pendekatan pelaksanaan program', `<div class="modes">${M.leadModes.map((m, n) => `<div><b>${m.split(' dibantu ')[0]}</b><span>dibantu</span><b>${m.split(' dibantu ')[1]}</b><em>${subs.filter(i => i.leadMode === m).length} program</em></div>`).join('')}</div>` +
            '<h4>Taburan mengikut sumber (portfolio + cadangan)</h4>' + U.hbars(bySrc))}
        </div>`;
    }
  };

  const disagree = p => { const pn = p.panel || []; if (pn.length < 2) return false; return M.criteria.some(([k]) => { const v = pn.map(x => x.scores[k]); return Math.max(...v) - Math.min(...v) >= 2; }); };
  const avgScores = pn => Object.fromEntries(M.criteria.map(([k]) => [k, Math.round(U.mean(pn.map(x => x.scores[k])) * 10) / 10]));
  // Portfolio balance check before selection
  const balance = (subs, props) => {
    const ready = props.filter(p => p.scores);
    const rowsT = FW.pemacu.map(p => { const n = E.subsInTeras(p.id, subs).length, r = ready.filter(x => E.agenda(x.agenda)?.pemacu === p.id).length; const tot = n + r;
      return `<tr><td><span class="pm-id sm" style="--pc:${p.color}">${p.id}</span></td><td class="r">${n}</td><td class="r">${r}</td><td class="r"><b>${tot}</b> / ±${M.subPerTeras}</td><td>${tot < M.subPerTeras * 0.75 ? '<span class="pill amber">! Kurang – cari cadangan lagi</span>' : tot > M.subPerTeras * 1.25 ? '<span class="pill amber">! Berlebihan – pilih yang berimpak tertinggi</span>' : '<span class="pill green">✓ Seimbang</span>'}</td></tr>`; }).join('');
    const srcs = M.sources.map(([c, n]) => `<span class="src-chip s${c}">${c} ${n.replace('Inisiatif ', '')}: ${subs.filter(i => i.source === c).length}</span>`).join(' ');
    const cl = [1, 2, 3].map(n => { const sts = Object.entries(C.STATE_PROFILE).filter(([, p]) => p.c === n).map(([k]) => k); return `<span class="pill">${C.CLUSTERS[n][0]}: ${subs.filter(i => E.statesOf(i).some(s => sts.includes(s))).length}</span>`; }).join(' ');
    const noState = subs.filter(i => !E.statesOf(i).length).length;
    return H.card('Semakan keseimbangan portfolio (sebelum memilih)', `<table class="tbl"><thead><tr><th>Teras</th><th class="r">Dalam portfolio</th><th class="r">Cadangan sedia (dinilai)</th><th class="r">Jumlah berpotensi</th><th>Status</th></tr></thead><tbody>${rowsT}</tbody></table>
      <p class="small"><b>Sumber:</b> ${srcs}</p><p class="small"><b>Liputan kluster negeri:</b> ${cl} · ${noState} program peringkat nasional (tiada negeri khusus)</p>
      <p class="small muted">Pastikan kluster Pengukuhan (Perlis, Kelantan, Sabah) mendapat liputan mencukupi – selaras keberhasilan “mengurangkan jurang produktiviti antara negeri”.</p>`);
  };

  /* ---------- actions ---------- */
  const propFields = () => [
    { heading: '1 · Cadangan', hint: 'apa yang dicadangkan dan kedudukannya dalam kerangka' },
    { name: 'name', label: 'Nama program', required: true, full: true },
    { name: 'agenda', label: 'Agenda Tindakan Utama', type: 'select', options: E.agendaList().map(a => [a.id, `${a.pemacu} · ${a.id} ${a.name}`]), full: true },
    { name: 'agendas2', label: 'Agenda sokongan (kod, dipisah koma)', help: 'cth. 1.1, 1.5' },
    { name: 'source', label: 'Sumber', type: 'select', options: M.sources.map(([c, n]) => [c, c + ' · ' + n]) },
    { name: 'leadMode', label: 'Pendekatan', type: 'select', options: M.leadModes, full: true },
    { heading: '2 · Peneraju & rakan', hint: 'siapa melaksanakan' },
    { name: 'leadAgencyId', label: 'Peneraju', type: 'select', full: true, options: [['', '—']].concat(C.AGENCY_TYPES.flatMap(t => st().agencies.filter(a => a.type === t).map(a => [a.id, `${t} · ${a.id} · ${a.name}`]))) },
    { name: 'coAgencyIds', label: 'Rakan pelaksana (kod, dipisah koma)' },
    { name: 'sectorId', label: 'Nexus / sektor', type: 'select', options: st().sectors.map(s => [s.id, s.id + ' · ' + s.name]) },
    { heading: '3 · Sasaran & kos', hint: 'apa yang akan dicapai' },
    { name: 'target', label: 'Cadangan sasaran 5 tahun', type: 'number' }, { name: 'unit', label: 'Unit sasaran', value: 'syarikat' },
    { name: 'outcome', label: 'Apa yang perlu dicapai (definisi keberhasilan)', type: 'textarea', full: true },
    { name: 'budget', label: 'Anggaran kos (RM)', type: 'number' }, { name: 'proposer', label: 'Dicadangkan oleh', value: S.user()?.name }
  ];
  const norm = v => { v.agendas2 = String(v.agendas2 || '').split(/[;|, ]+/).filter(x => x && x !== v.agenda); v.coAgencyIds = String(v.coAgencyIds || '').split(/[;|, ]+/).filter(Boolean); v.target = +v.target || 0; return v; };
  A['prop-new'] = () => H.form('Cadang program berimpak tinggi', propFields(), { source: '04', leadMode: M.leadModes[0], unit: 'syarikat' }, v => {
    norm(v); const n = st().proposals.length + 1;
    st().proposals.push({ id: 'CAD-' + String(n).padStart(2, '0') + U.uid('').slice(-3), ...v, stage: 'Dicadang', created: U.iso(new Date()), scores: null });
    S.log('Cadangan program', v.name); S.save(); location.hash = '#saringan--cadangan'; P.app.render();
  });
  A['prop-edit'] = d => { const p = st().proposals.find(x => x.id === d.id); H.form('Ubah cadangan', propFields(), { ...p, agendas2: (p.agendas2 || []).join(', '), coAgencyIds: (p.coAgencyIds || []).join(', ') }, v => { Object.assign(p, norm(v)); S.save(); P.app.render(); }); };
  A['prop-score'] = d => {
    const p = st().proposals.find(x => x.id === d.id), sug = E.suggestScores(p), me = S.user()?.name || 'Penilai', mine = (p.panel || []).find(x => x.by === me), cur = mine ? mine.scores : sug, ev = mine ? mine.evidence || {} : {};
    H.modal(`Penilaian impak – ${U.esc(p.id)}`, `<p><b>${U.esc(p.name)}</b></p><p class="small muted">Skor awal dicadangkan secara automatik (heuristik) – sahkan atau ubah. 1 = rendah, 5 = tinggi.</p>
      <p class="small">Penilai: <b>${U.esc(me)}</b> · ${(p.panel || []).length} penilai setakat ini${disagree(p) ? ' · <span class="c-amber">markah penilai berbeza – sila bincang</span>' : ''}</p>
      <form id="sc-f" class="sc-form">${M.criteria.map(([k, n, w, desc]) => `<label><span><b>${k}. ${n}</b> <em>${w}%</em><small>${desc}</small></span><input type="range" min="1" max="5" step="1" name="${k}" value="${Math.round(cur[k])}" aria-label="Markah ${k}" oninput="this.nextElementSibling.textContent=this.value"><output>${Math.round(cur[k])}</output><small class="muted">cadangan sistem: ${sug[k]}</small><textarea name="ev_${k}" rows="1" class="full-ev" placeholder="Bukti / justifikasi${['A', 'B'].includes(k) ? ' (wajib) – cth. anggaran peningkatan produktiviti & asasnya' : ''}">${U.esc(ev[k] || '')}</textarea></label>`).join('')}</form>
      <p>Skor impak: <b id="sc-tot">${Math.round(E.impactScore(cur))}</b> / 100</p>`, [{ label: 'Simpan penilaian', cls: 'primary', on: r => {
        const fd = new FormData(r.querySelector('#sc-f')); const sc = Object.fromEntries(M.criteria.map(([k]) => [k, +fd.get(k)])), evd = Object.fromEntries(M.criteria.map(([k]) => [k, String(fd.get('ev_' + k) || '').trim()]));
        if (evd.A.length < 10 || evd.B.length < 10) { H.toast('Sila isi bukti bagi kriteria A dan B (sekurang-kurangnya satu ayat).', 'err'); return; }
        p.panel = (p.panel || []).filter(x => x.by !== me).concat([{ by: me, scores: sc, evidence: evd, date: new Date().toISOString() }]);
        p.scores = avgScores(p.panel); p.stage = 'Dinilai';
        S.log('Penilaian impak', `${p.id} = ${Math.round(E.impactScore(p.scores))}`); S.save(); H.close(); P.app.render(); } }]);
    document.getElementById('sc-f').addEventListener('input', () => { const fd = new FormData(document.getElementById('sc-f')); document.getElementById('sc-tot').textContent = Math.round(E.impactScore(Object.fromEntries(M.criteria.map(([k]) => [k, +fd.get(k)])))); });
  };
  A['prop-select'] = d => H.confirm('Pilih cadangan ini sebagai program dalam portfolio kajian? KPI output akan dicipta daripada sasaran 5 tahun.', () => {
    const p = st().proposals.find(x => x.id === d.id), sid = p.sectorId || 'RN';
    const id = sid + '-I' + String(E.initsOf(sid).length + 1).padStart(2, '0') + (S.init(sid + '-I' + String(E.initsOf(sid).length + 1).padStart(2, '0')) ? 'b' : '');
    const init = { id, sectorId: sid, name: p.name, leadAgencyId: p.leadAgencyId, leadAgency: E.agName(p.leadAgencyId), coAgencyIds: p.coAgencyIds || [], coAgencies: (p.coAgencyIds || []).join(', '), owner: p.proposer || '', ownerEmail: '', director: '',
      budget: +p.budget || 0, spent: 0, start: U.iso(new Date()), end: '2030-12-31', status: 'Active', description: p.outcome, milestones: [], states: [], agenda: p.agenda, agendas2: p.agendas2 || [],
      source: p.source, leadMode: p.leadMode, stage: 'Dilaksana', scores: p.scores, fromProposal: p.id };
    st().initiatives.push(init);
    if (p.target) st().kpis.push(S.newKpi(init, { id: id + '-K1', name: p.outcome && !/^\[/.test(p.outcome) ? p.outcome : `${p.unit || 'Syarikat'} mendapat manfaat`, type: 'Output', unit: p.unit || 'syarikat', baseline: 0, target: p.target, cumulative: true }));
    st().proposals = st().proposals.filter(x => x.id !== p.id);
    S.log('Cadangan dipilih', `${p.id} → ${id}`); S.save(); H.toast(`Dipilih sebagai ${id}`); location.hash = '#initiative--' + id;
  });
})(window.PULSE);
