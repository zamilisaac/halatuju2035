/* Halatuju 2035 · Kerangka Produktiviti Nasional & Hala Tuju 2035
   Source: Laporan Interim, Mesyuarat JK Pemandu (16 Okt 2026) – Kajian Kerangka dan Pelan Hala Tuju Produktiviti Nasional 2035.
   Links the national framework (3 Pemacu, 15 Agenda Tindakan, 3 state clusters, 5-step operationalisation, 3-tier KPIs,
   3-tier governance) to the sectoral initiatives tracked in the system. */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG, FW = P.CONFIG.FRAMEWORK;
  const st = () => S.state;
  const V = P.V, A = P.A;
  const stName = c => (C.STATES.find(x => x[0] === c) || [c, c])[1];
  const agParam = code => 'A' + code.replace('.', '-');

  const scatter = () => {   // EPI × DMI cluster chart (slaid 17)
    const W = 560, Hh = 360, L = 44, B = 34, T = 12, R = 14;
    const x = v => L + (W - L - R) * v / 100, y = v => T + (Hh - T - B) * (1 - v / 100);
    const pts = Object.entries(C.STATE_PROFILE).filter(([k]) => !['PJY', 'LBN'].includes(k));
    let g = `<rect x="${x(72)}" y="${y(100)}" width="${x(100) - x(72)}" height="${y(65) - y(100)}" fill="#0f766e" opacity=".07"/>`;
    for (let v = 0; v <= 100; v += 20) g += `<line x1="${x(v)}" x2="${x(v)}" y1="${T}" y2="${Hh - B}" class="grid"/><line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${x(v)}" y="${Hh - B + 16}" class="ax" text-anchor="middle">${v}</text><text x="${L - 6}" y="${y(v) + 4}" class="ax" text-anchor="end">${v}</text>`;
    g += `<line x1="${x(72)}" x2="${x(72)}" y1="${T}" y2="${Hh - B}" class="marker"/><line x1="${L}" x2="${W - R}" y1="${y(65)}" y2="${y(65)}" class="marker"/>`;
    g += `<text x="${x(72) + 4}" y="${T + 12}" class="ax">Ambang EPI = 72</text><text x="${W - R}" y="${y(65) - 5}" class="ax" text-anchor="end">Ambang DMI = 65</text>`;
    const off = { PNG: [-10, 4, 'end'], MLK: [-10, 4, 'end'], PRK: [10, 14, 'start'], KDH: [-10, 0, 'end'], KUL: [10, 14, 'start'] };
    pts.forEach(([k, p]) => { const c = C.CLUSTERS[p.c][1], [dx, dy, an] = off[k] || [10, 4, 'start']; g += `<a href="#dashboard--${k}"><circle cx="${x(p.epi)}" cy="${y(p.dmi)}" r="7" fill="${c}" opacity=".85"><title>${stName(k)} – EPI ${p.epi}, DMI ${p.dmi}</title></circle><text x="${x(p.epi) + dx}" y="${y(p.dmi) + dy}" class="ax" text-anchor="${an}" style="fill:#333">${stName(k).replace('WP ', '')}</text></a>`; });
    g += `<text x="${(L + W) / 2}" y="${Hh - 2}" class="ax" text-anchor="middle">Kekuatan ekonomi & produktiviti (EPI) →</text>`;
    return `<svg viewBox="0 0 ${W} ${Hh}" class="chart">${g}</svg>`;
  };

  V.kerangka = {
    title: 'Kerangka & Hala Tuju 2035',
    render() {
      const inits = E.visibleInits(), tj = FW.trajectory;
      const ser = (vals, name, color, dash) => ({ name, color, dash, values: vals.map(v => v == null ? null : v / 1000) });
      const tierKpis = t => st().kpis.filter(k => (C.KPI_TIER[k.type] || '') === t);
      const clusterStates = n => Object.entries(C.STATE_PROFILE).filter(([, p]) => p.c === n).map(([k]) => k);
      const ng = FW.nexusGap;
      return `
      <div class="page-h"><div><h1>Kerangka Produktiviti Nasional & Hala Tuju 2035</h1><p class="muted">Menghubungkan kerangka nasional (3 pemacu, 15 agenda tindakan, 3 kluster negeri) dengan inisiatif sektoral yang dipantau. Sumber: Laporan Interim JK Pemandu, 16 Okt 2026 <span class="pill amber">Draf – tertakluk kelulusan</span></p></div>
        <div class="row"><a class="btn" href="#saringan">Program Produktiviti Negara · Program →</a><a class="btn primary" href="#dashboard--kluster">Peta kluster negeri</a></div></div>

      ${H.foldBar()}<section class="aspire"><div class="as-l"><span>ASPIRASI PRODUKTIVITI</span><h2>${FW.aspiration}</h2></div>
        <div class="as-o">${FW.outcomes.map((o, n) => `<div><b>Keberhasilan ${n + 1}</b><p>${o}</p></div>`).join('')}</div></section>

      <div class="grid g-2-1">
        ${H.card('Trajektori produktiviti buruh menuju 2035 (RM ribu per pekerja)', U.lineChart({ labels: tj.years.map(String), yFmt: v => U.fmt(v, 0) + 'k', series: [ser(tj.actual, 'Sebenar', '#111', false), ser(tj.target, 'A · Sasaran (3.6% → 4.0%)', '#ed1c24', false), ser(tj.bau, 'B · Business-as-usual', '#64748b', false), ser(tj.stress, 'C · Senario tekanan', '#d9473c', true)] }) +
          `<div class="callout"><b>Jurang RM24,300 per pekerja</b> antara trajektori business-as-usual dan sasaran menjelang 2035. Inisiatif sektoral perlu menolak Malaysia daripada trajektori B ke A.</div><p class="small muted mt"><b>Nota kaedah:</b> Sebenar 2016–2025: DOSM. A = sasaran RMK13 (3.6% setahun 2026–2030) dan 4.0% (2031–2035); B = trend biasa 2.2% → 1.7% setahun; C = senario tekanan (kejutan luaran). Julat antara B dan C menunjukkan ketidakpastian jika tiada intervensi. Sumber: Laporan Interim JK Pemandu, slaid 13. ${C.FRAMEWORK.growth.basis ? 'Asas harga: ' + C.FRAMEWORK.growth.basis + '.' : ''}</p>`)}
        ${H.card('Sasaran IMPAK nasional', `<div class="tiles one"><div class="tile b-green"><div class="t-l">Pertumbuhan produktiviti buruh</div><div class="t-v">3.6%</div><div class="t-s">setahun, sasaran RMK13 · garis dasar ${FW.impactKpi.baseline}</div></div>
          <div class="tile"><div class="t-l">Sasaran 2035</div><div class="t-v">RM149.3k</div><div class="t-s">per pekerja (4.0% setahun 2031–2035)</div></div>
          <div class="tile b-amber"><div class="t-l">Jurang Nexus vs bukan Nexus</div><div class="t-v">${U.pct((1 - ng.y2025[0] / ng.y2025[1]) * 100, 1)}</div><div class="t-s">2025 (dari ${U.pct((1 - ng.y2017[0] / ng.y2017[1]) * 100, 1)} pada 2017) · RM${U.fmt(ng.y2025[0], 0)} vs RM${U.fmt(ng.y2025[1], 0)}</div></div></div>`)}
      </div>

      ${P.DOSM ? (() => { const d = P.DOSM, q = d.national_qtr.slice(-12), names = Object.fromEntries(st().sectors.map(x => [x.id, x.name]));
        const rows = Object.entries(d.nexus_annual).map(([n, r]) => { const rs = r.slice().sort((a, b) => a.y - b.y), l = rs.at(-1), f = rs.at(-4) || rs[0]; return { n, l, c3: f && f.y < l.y ? (Math.pow(l.lp / f.lp, 1 / (l.y - f.y)) - 1) * 100 : null, fy: f.y }; }).sort((a, b) => (b.c3 ?? -99) - (a.c3 ?? -99));
        return H.fold('k-dosm', 'Data produktiviti DOSM terkini', `<p class="small">Dikemas kini secara automatik pada hari bekerja pertama setiap bulan daripada OpenDOSM. Semua nilai pada <b>harga malar 2015</b>, iaitu nilai ditambah setiap pekerja. Semakan terakhir: <b>${U.dt(d.meta.fetchedAt)}</b>.</p>
          <div class="grid g-2"><div><h4>Pertumbuhan produktiviti nasional setiap suku (% tahun ke tahun)</h4>${U.lineChart({ labels: q.map(r => r.q), yFmt: v => U.fmt(v, 1) + '%', series: [{ name: 'Pertumbuhan', color: '#221e20', values: q.map(r => r.g) }, { name: 'Sasaran 3.6%', color: '#ed1c24', values: q.map(() => 3.6), dash: true }] })}</div>
          <div><h4>14 Nexus: produktiviti ${rows[0].l.y} dan pertumbuhan purata</h4><table class="tbl"><thead><tr><th>Nexus</th><th class="r">RM / pekerja</th><th class="r">${rows[0].l.y}</th><th class="r">Purata ${rows[0].fy}–${rows[0].l.y}</th></tr></thead><tbody>${rows.map(r => `<tr><td class="small">${r.n} ${U.esc(names[r.n] || '')}</td><td class="r small">${U.fmt(r.l.lp, 0)}</td><td class="r small ${r.l.g < 0 ? 'c-red' : ''}">${r.l.g >= 0 ? '+' : ''}${U.fmt(r.l.g, 1)}%</td><td class="r small"><b class="${r.c3 != null && r.c3 >= 3.6 ? 'c-green' : 'c-red'}">${r.c3 != null ? U.fmt(r.c3, 1) + '%' : '–'}</b></td></tr>`).join('')}</tbody></table>
          <p class="small muted">Hijau = purata tahunan mencapai sasaran 3.6%. Pertumbuhan satu tahun boleh turun naik dengan besar; purata beberapa tahun lebih sesuai untuk menilai trend.</p></div></div>
          <p class="small muted">Sumber: ${U.esc(d.meta.source)} · set data ${d.meta.datasets.join(', ')}.</p>`); })() : ''}

      ${(() => { const yrs = []; let tgt = tj.actual[2], bau = tj.actual[2]; for (let y = 2026; y <= 2035; y++) { tgt *= 1 + (y <= 2030 ? 0.036 : 0.04); bau *= 1 + (y <= 2030 ? 0.022 : 0.017); yrs.push([y, tgt, bau]); }
        return H.fold('k-gap', 'Jurang tahunan: laluan sasaran berbanding trend biasa (business-as-usual)', `<p class="small muted">Setiap tahun, produktiviti perlu tumbuh 3.6% (2026–2030) dan 4.0% (2031–2035). Jika kekal pada trend biasa (2.2% → 1.7%), jurang akan melebar setiap tahun. Angka sebenar akan dikemas kini apabila data DOSM tahunan diterbitkan.</p>
          <div class="gapbars">${yrs.map(([y, t, b]) => `<div class="gb"><span class="gb-y">${y}</span><div class="gb-bar"><i style="height:${(t - b) / 300}px" title="Jurang RM${U.fmt(t - b, 0)}"></i></div><b>RM${U.fmt((t - b) / 1000, 1)}k</b></div>`).join('')}</div>
          <p class="small">Sasaran 2035 (dikira): <b>RM${U.fmt(yrs[9][1], 0)}</b> · trend biasa: <b>RM${U.fmt(yrs[9][2], 0)}</b> setiap pekerja. ${H.src('Laporan Interim JK Pemandu, slaid 13 (pengiraan semula oleh Halatuju 2035)')}</p>`); })()}

      <h2 class="sec-t">3 Pemacu × 15 Agenda Tindakan <span class="muted small">— klik agenda untuk melihat inisiatif sektoral yang dipadankan (Langkah 4: Padanan Teras dan Inisiatif)</span></h2>
      <div class="pemacu-grid">${FW.pemacu.map(p => {
        const pi = inits.filter(i => E.pemacuOf(i).includes(p.id)), sc = U.wmean(pi.map(i => E.initScore(i)), pi.map(i => +i.budget || 1));
        return `<section class="pm" style="--pc:${p.color}"><div class="pm-h"><span class="pm-id">${p.id}</span><div><b>${p.name}</b><div class="small muted">${pi.length} inisiatif · ${U.rm(U.sum(pi.map(i => +i.budget || 0)))} · ${H.ragOf(sc)}</div></div></div>
          ${p.agenda.map(([code, name]) => { const ai = inits.filter(i => E.agendasOf(i).includes(code)), s2 = U.wmean(ai.map(i => E.initScore(i)), ai.map(i => +i.budget || 1));
            const bud = U.sum(ai.map(i => (+i.budget || 0) / E.agendasOf(i).length));
            return `<a class="ag ${ai.length ? '' : 'gap'}" href="#initiatives--${agParam(code)}"><span class="ag-c">${code}</span><span class="ag-n">${name}${ai.length ? `<br><span class="small muted">${U.rm(bud)} · skor impak purata ${U.fmt(U.mean(ai.map(i => E.impactScore(i.scores))), 0)}</span>` : '<br><span class="small c-red">⚠ Tiada inisiatif – jurang dasar</span>'}</span><span class="ag-k">${ai.length ? `${H.dot(E.rag(s2))}${ai.length}` : '<span class="muted">0</span>'}</span></a>`; }).join('')}</section>`;
      }).join('')}</div>

      ${H.fold('k-steps', 'Operasionalisasi kerangka – lima langkah daripada diagnosis kepada pelaksanaan dan pemantauan', `<div class="steps">${FW.steps.map(([t, q, o], n) => {
        const link = ['#negeri', '#teras', '#initiatives', '#teras', '#earlywarning'][n];
        const status = ['Disetujui secara prinsip (3 kluster)', 'Fasa 3 – SLU 4 bersama UPEN', 'Fasa 3 – SLU 3 bersama kementerian', 'Fasa 3 – Pelan Tindakan Sektor Fokus', 'Sistem ini (Halatuju 2035)'][n];
        return `<a class="step" href="${link}"><span class="sn">${n + 1}</span><b>${t}</b><i>${q}</i><small>Output: ${o}</small><span class="pill ${n === 0 || n === 4 ? 'green' : 'amber'}">${status}</span></a>`; }).join('')}</div>
        <p class="small muted">Kitaran: klasifikasi kluster disemak setiap lima tahun (selaras RMK); dapatan Langkah 5 mengemas kini sektor fokus, diagnosis dan pelan tindakan setiap tahun.</p>`)}

      <div class="grid g-1-1">
        ${H.fold('k-cluster', 'Tiga kluster negeri – kedudukan ekonomi setiap negeri', '<p class="small muted">Semakin ke kanan = ekonomi & produktiviti lebih kukuh (EPI). Semakin ke atas = industri lebih mendalam dan matang (DMI). Negeri di kotak kanan atas ialah kluster Peneraju.</p>' + scatter() + H.src('Laporan Interim JK Pemandu, slaid 17 – indeks komposit MPC berdasarkan data DOSM 2024. W.P. Kuala Lumpur termasuk Putrajaya; Sabah termasuk Labuan.') + `<div class="clus">${[1, 2, 3].map(n => { const ss = clusterStates(n), ci = inits.filter(i => E.statesOf(i).some(s => ss.includes(s)));
          return `<div style="--cc:${C.CLUSTERS[n][1]}"><b>${n} · ${C.CLUSTERS[n][0]}</b><span class="small muted">${C.CLUSTERS[n][2]}</span><span class="small">${ss.filter(s => !['PJY', 'LBN'].includes(s)).map(stName).join(', ')}</span><span class="small">${ci.length} inisiatif sektoral dilaksanakan</span></div>`; }).join('')}</div>`)}
        ${H.fold('k-tier', 'KPI tiga peringkat', `<table class="tbl"><thead><tr><th>Peringkat</th><th>Indikator</th><th>Garis dasar & sasaran</th><th>Dalam sistem</th></tr></thead><tbody>
          <tr><td><span class="tag">IMPAK</span><div class="small">Nasional & negeri</div></td><td class="small">Pertumbuhan produktiviti buruh; jurang produktiviti antara negeri (pekali variasi)</td><td class="small">${FW.impactKpi.baseline} → ${FW.impactKpi.target}; jurang antara negeri mengecil</td><td>${tierKpis('IMPAK').length} KPI</td></tr>
          <tr><td><span class="tag">HASIL</span><div class="small">Sektor fokus</div></td><td class="small">Produktiviti buruh sektor fokus; upah; kadar penerimagunaan teknologi</td><td class="small">Ditetapkan dalam Pelan Tindakan Sektor Fokus Negeri</td><td>${tierKpis('HASIL').length} KPI · ${U.pct(U.mean(tierKpis('HASIL').map(k => E.ach(k))))}</td></tr>
          <tr><td><span class="tag">OUTPUT</span><div class="small">Inisiatif</div></td><td class="small">% sasaran pelaksanaan dicapai; firma dan PMKS dibantu; isu eskalasi diselesaikan dalam tempoh</td><td class="small">Ditetapkan bagi setiap inisiatif</td><td>${tierKpis('OUTPUT').length} KPI · ${U.pct(U.mean(tierKpis('OUTPUT').map(k => E.ach(k))))}</td></tr></tbody></table>
          <p class="small muted">Ukuran melangkaui bilangan program; penilaian impak bebas (2030 & 2035) – lihat <a href="#impact">Penilaian Impak</a>.</p>`)}
      </div>

      ${H.fold('k-gov', 'Tadbir urus tiga peringkat – laluan eskalasi isu: Negeri → Sektoral → Nasional (MPN)', `<div class="gov">${FW.governance.map(([t, d, who, rights], n) => `<div class="gv"><span class="gv-n">${['🏛', '🏭', '📍'][n]} ${t}</span><b>${d}</b><p class="small"><b>Peneraju:</b> ${who}</p><p class="small muted">${rights}</p><span class="small">${st().issues.filter(x => (x.tier || 'Negeri') === t && x.status === 'Open').length} isu terbuka di peringkat ini</span></div>`).join('<span class="gv-a">→</span>')}</div>
        <p class="small muted">Data kemajuan, pembelajaran dan isu eskalasi mengalir dari negeri ke peringkat sektoral dan nasional; dipantau setiap suku tahun dan disemak setiap tahun.</p>`)}

      <div class="grid g-2">
        ${H.fold('k-phase', 'Fasa pelaksanaan 2026–2035 (RMK13 & RMK14)', `<div class="phases">${FW.phases.map(([y, t, d], n) => `<div class="ph ${n === 0 ? 'on' : ''}"><b>${y}</b><span>${t}</span><p class="small muted">${d}</p></div>`).join('')}</div>` +
          `<h4>Jangkaan risiko & mitigasi</h4><ol class="small">${FW.risks.map(([r, m]) => `<li><b>${r}</b> – ${m}</li>`).join('')}</ol>`)}
        ${H.fold('k-bench', '8 pertimbangan intervensi (penandaarasan 4 negara)', `<div class="bm">${FW.benchmarks.map(([n, t, c, k]) => `<div><span class="bm-n">${n}</span><b>${t}</b><span class="small muted">${c} · ${k === 'Tinggi' ? 'Keutamaan tinggi' : 'Quick win'}</span></div>`).join('')}</div>`)}
      </div>`;
    }
  };
})(window.PULSE);
