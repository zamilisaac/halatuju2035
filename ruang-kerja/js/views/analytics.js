/* Halatuju 2035 · M2 Early Warning, M3 GenAI Wawasan & Pembantu, M5 Penilaian Impak */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG;
  const st = () => S.state;
  const V = P.V, A = P.A;

  /* ======================= M2 EARLY WARNING ======================= */
  V.earlywarning = {
    title: 'Amaran Awal',
    render() {
      const secs = E.visibleSectors(), q = P.app.q;
      let rows = E.visibleInits().map(i => ({ i, r: AI.risk(i), f: AI.initForecast(i), sc: E.initScore(i) }));
      if (q.sector) rows = rows.filter(x => x.i.sectorId === q.sector);
      rows.sort((a, b) => b.r.risk - a.r.risk);
      const kf = st().kpis.filter(k => k.initiativeId && secs.some(s => s.id === k.sectorId)).map(k => ({ k, f: AI.forecast(k) })).filter(x => x.f).sort((a, b) => a.f.prob - b.f.prob).slice(0, 12);
      return `<div class="page-h"><div><h1>Amaran Awal <span class="tag" title="Markah dikira dengan formula berpemberat yang telus, bukan model AI terlatih">skor berasaskan peraturan</span></h1><p class="muted">Mengenal pasti program yang berisiko gagal mencapai sasaran <b>sebelum</b> ia berlaku, berdasarkan jurang KPI, kelewatan batu tanda, perbelanjaan berbanding tempoh, tingkah laku pelaporan dan trend.</p></div>
        <div class="row"><select data-q="sector">${H.sectorOpts(q.sector)}</select></div></div>
      <div class="grid g-1-2">
        ${H.card('Tahap risiko sektor', U.hbars(secs.map(s => ({ label: `${s.id} ${s.name}`, value: Math.round(AI.sectorRisk(s) || 0), color: U.heat(AI.sectorRisk(s) || 0) })), { max: 100 }) + `<p class="small muted">Sektor ≥ ${st().settings.sectorRiskAlert} mencetuskan cadangan Pemecut 100 hari.</p>`)}
        ${H.card('Peta risiko – setiap kotak ialah satu program (merah = berisiko tinggi)', `<div class="heatmap">${secs.map(s => `<div class="hm-row"><span class="hm-l">${s.id}</span>${E.initsOf(s.id).map(i => { const r = AI.risk(i).risk; return `<a href="#initiative--${i.id}" class="hm-c" style="background:${U.heat(r)}" title="${i.id}: risiko ${r}">${i.id.split('-').pop()}<b>${r}</b></a>`; }).join('') || '<span class="muted small">[program untuk ditambah]</span>'}</div>`).join('')}</div>`)}
      </div>
      ${H.card('Senarai risiko setiap program', `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Program</th><th>Sektor</th><th>Prestasi</th><th>Risiko</th><th>Tahap</th><th>Sebab utama</th><th>Peluang capai sasaran</th><th>Cadangan tindakan</th><th></th></tr></thead><tbody>
        ${rows.map(x => `<tr><td><a href="#initiative--${x.i.id}">${x.i.id}</a></td><td>${x.i.sectorId}</td><td>${H.dot(E.rag(x.sc))} ${U.pct(x.sc)}</td><td>${H.risk(x.r.risk)}${x.r.override ? `<div class="small c-amber" title="${U.esc(x.r.override.reason)}">✎ diubah SPPE (model: ${x.r.model})</div>` : ''}</td><td>${H.sev(x.r.level.toLowerCase())}</td>
          <td class="small">${x.r.drivers.slice(0, 2).map(d => `${d.name} (${U.pct(d.value * 100)})`).join('<br>')}</td><td>${U.pct(x.f)}</td><td class="small">${x.r.action}</td>
          <td class="nowrap">${x.r.level === 'High' && !E.hidden('performance') ? `<button class="btn xs" data-a="acc-new" data-sector="${x.i.sectorId}" data-init="${x.i.id}">Pemecut</button>` : ''}${E.can('monitor') ? `<button class="btn xs ghost" data-a="risk-ov" data-id="${x.i.id}">${x.r.override ? 'Ubah/batal' : 'Ubah tahap'}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`)}
      ${(() => { const bt = AI.backtest(), ovs = st().initiatives.filter(i => i.riskOverride);
        return `<div class="grid g-2">${H.card('Sejauh mana amaran tepat? ' + H.tip('Sistem menyemak ramalan risiko yang dibuat suku lepas dengan keadaan sebenar suku ini. Ketepatan akan lebih bermakna selepas setahun data dikumpul.'), bt.n ? `<div class="tiles"><div class="tile ${bt.accuracy >= 75 ? 'b-green' : 'b-amber'}"><div class="t-l">Ramalan betul</div><div class="t-v">${U.pct(bt.accuracy)}</div><div class="t-s">daripada ${bt.n} program</div></div>
            <div class="tile"><div class="t-l">Amaran yang menjadi kenyataan</div><div class="t-v">${U.pct(bt.precision)}</div><div class="t-s">${bt.tp} daripada ${bt.tp + bt.fp} amaran</div></div>
            <div class="tile"><div class="t-l">Masalah yang dikesan awal</div><div class="t-v">${U.pct(bt.recall)}</div><div class="t-s">${bt.tp} daripada ${bt.tp + bt.fn} yang ketinggalan</div></div></div>
            <p class="small">Dalam bahasa mudah: suku lepas, sistem memberi amaran kepada ${bt.tp + bt.fp} inisiatif; ${bt.tp} daripadanya memang ketinggalan suku ini. ${bt.fn ? `${bt.fn} inisiatif ketinggalan tanpa amaran awal – pemberat model perlu dilaraskan.` : 'Tiada inisiatif ketinggalan yang terlepas pandang.'}</p>` : H.empty('Belum cukup data – perlukan sekurang-kurangnya dua suku laporan.'))}
          ${H.card('Tahap risiko yang diubah oleh SPPE', ovs.length ? `<table class="tbl"><thead><tr><th>Inisiatif</th><th>Skor model</th><th>Ditetapkan</th><th>Sebab</th><th>Oleh / sah hingga</th></tr></thead><tbody>${ovs.map(i => `<tr><td><a href="#initiative--${i.id}">${i.id}</a></td><td>${AI.risk(i).model}</td><td><b>${i.riskOverride.value}</b></td><td class="small">${U.esc(i.riskOverride.reason)}</td><td class="small">${U.esc(i.riskOverride.by)} · ${i.riskOverride.until ? U.dt(i.riskOverride.until) : 'tiada had'}</td></tr>`).join('')}</tbody></table>` : '<p class="small muted">Tiada. Pegawai SPPE boleh mengubah tahap risiko jika mempunyai maklumat yang tiada dalam data sistem (cth. masalah telah diselesaikan). Setiap perubahan mesti disertakan sebab dan direkod dalam jejak audit.</p>')}</div>`; })()}
      <div class="grid g-2">
        ${H.card('KPI yang paling sukar mencapai sasaran akhir (jika trend semasa berterusan)', `<table class="tbl"><thead><tr><th>KPI</th><th class="r">Sasaran</th><th class="r">Anggaran akhir</th><th>Anggaran pencapaian akhir</th><th>Kebarangkalian</th></tr></thead><tbody>${kf.map(x => `<tr><td>${x.k.id}<div class="small muted">${U.esc(x.k.name)}</div></td><td class="r">${U.fmt(x.k.target)}</td><td class="r">${U.fmt(x.f.proj)}</td><td>${U.pct(x.f.projAch)}</td><td>${H.risk(100 - x.f.prob)}<span class="small"> ${x.f.prob}% capai</span></td></tr>`).join('')}</tbody></table>`)}
        ${H.card('Bagaimana skor risiko dikira?', `<p class="small">Sistem memberi markah risiko 0–100 (lebih tinggi = lebih berisiko) menggunakan formula berpemberat yang telus berdasarkan 5 tanda amaran di bawah. Ini <b>bukan</b> model AI yang dilatih dengan data; pemberat ditetapkan oleh pakar dan boleh disemak sepenuhnya.</p><table class="tbl"><thead><tr><th>Tanda amaran</th><th class="r">Pemberat</th></tr></thead><tbody>${AI.WEIGHTS.map(w => `<tr><td>${w[0]}</td><td class="r">${w[1]}</td></tr>`).join('')}</tbody></table>
          <p class="small muted">Pemberat ini ialah anggaran awal. Selepas setahun data dikumpul, pemberat akan dilaraskan berdasarkan inisiatif yang benar-benar gagal mencapai sasaran. Had amaran boleh diubah di Pentadbiran › Tetapan.</p>`)}
      </div>`;
    }
  };

  /* ======================= M3 GENAI INSIGHTS & ASSISTANT ======================= */
  const chat = [];
  /* Halaman GenAI Wawasan dibuang atas permintaan pengguna (fungsi ringkasan AI kekal di halaman lain) */
  const _unused = {
    title: 'GenAI Wawasan',
    render() {
      const tm = AI.themeMatrix().filter(x => E.visibleSectors().some(s => s.id === x.sector.id)), themes = Object.keys(C.THEMES);
      const mx = Math.max(1, ...tm.flatMap(x => Object.values(x.counts)));
      const sums = E.visibleInits().map(i => { const ns = E.kpisOf(i.id).flatMap(k => k.actuals.slice(-1).map(a => a.narrative)).filter(Boolean); return { i, s: AI.summarise(ns) }; }).filter(x => x.s.summary);
      return `<div class="page-h"><div><h1>GenAI Wawasan & Pembantu</h1><p class="muted">Tanya soalan dalam BM atau Inggeris, lihat isu berulang merentas sektor, dan dapatkan ringkasan automatik setiap naratif agensi. ${AI.llmOn() ? '<span class="pill green">LLM disambung</span>' : '<span class="pill grey">Enjin terbina dalam</span>'}</p></div>
        <div class="row"><button class="btn primary" data-a="ins-brief">✨ Jana ringkasan wawasan</button></div></div>
      <div class="grid g-1-1">
        ${H.card('Pembantu AI', `<div class="chat" id="chat">${chat.map(m => `<div class="msg ${m.who}">${m.html}</div>`).join('') || '<div class="msg ai">Hai! Tanya saya tentang pelaksanaan kajian ini, cth. <i>“Inisiatif mana ketinggalan?”</i>, <i>“Risiko utama sektor N03?”</i>, <i>“Laporan tertunggak”</i>.</div>'}</div>
          <div class="chips">${['Inisiatif mana ketinggalan?', 'Risiko utama', 'Bajet telah digunakan', 'Laporan tertunggak', 'Isu utama', 'Status N03'].map(c => `<button class="chip" data-a="ask" data-q="${c}">${c}</button>`).join('')}</div>
          <form class="chat-in" data-submit="ask"><input name="q" placeholder="Tanya apa sahaja tentang kajian ini…" autocomplete="off"><button class="btn primary">Tanya</button></form>`)}
        ${H.cardI('Isu yang kerap disebut dalam laporan, mengikut sektor (6 bulan terakhir)', `<div class="tbl-wrap"><table class="tbl heat-t"><thead><tr><th>Sektor</th>${themes.map(t => `<th class="small">${t}</th>`).join('')}<th>Nada laporan</th></tr></thead><tbody>
          ${tm.map(x => `<tr><td>${x.sector.id}</td>${themes.map(t => `<td style="background:${x.counts[t] ? U.heat(x.counts[t] / mx * 100) : 'transparent'}" class="c">${x.counts[t] || ''}</td>`).join('')}<td class="${x.sentiment < -0.2 ? 'c-red' : x.sentiment > 0.2 ? 'c-green' : ''}">${U.fmt(x.sentiment, 2)}</td></tr>`).join('')}</tbody></table></div>
          <p class="small muted">Angka = berapa kali isu itu disebut dalam laporan agensi. Nada laporan: nilai negatif bermaksud laporan banyak menyebut masalah; positif bermaksud banyak kejayaan.</p>`)}
      </div>
      ${H.card('Ringkasan AI laporan terkini setiap inisiatif', `<table class="tbl"><thead><tr><th>Program</th><th>Ringkasan AI</th><th>Nada</th><th>Tema</th></tr></thead><tbody>${sums.map(x => `<tr><td><a href="#initiative--${x.i.id}">${x.i.id}</a></td><td class="small">${U.esc(x.s.summary)}</td><td><span class="pill ${x.s.tone === 'Membimbangkan' ? 'red' : x.s.tone === 'Positif' ? 'green' : 'amber'}">${x.s.tone}</span></td><td>${x.s.themes.map(t => `<span class="tag">${t}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table>`)}`;
    }
  };
  A.ask = async (d, el) => {
    let q = d.q;
    if (!q && el && el.tagName === 'FORM') { q = el.q.value; el.q.value = ''; }
    if (!q) return;
    chat.push({ who: 'me', html: U.esc(q) }); chat.push({ who: 'ai', html: '<span class="spin"></span> sedang berfikir…' }); P.app.render();
    const ans = await AI.ask(q); chat[chat.length - 1].html = ans; S.log('Pertanyaan pembantu AI', q); P.app.render();
    const c = document.getElementById('chat'); if (c) c.scrollTop = c.scrollHeight;
  };
  A['ins-brief'] = async () => {
    H.busy(true, 'Menjana ringkasan wawasan…');
    let html;
    if (AI.llmOn()) {
      try { html = U.esc(await AI.llm('Anda ialah penganalisis dasar kanan di MPC Malaysia. Tulis ringkasan wawasan padat (maks 400 patah perkataan) dalam Bahasa Melayu dengan tajuk: Status keseluruhan, Sektor membimbangkan, Isu berulang, Cadangan.', JSON.stringify({ ...AI.context(), themes: AI.themeMatrix().map(x => ({ sector: x.sector.id, counts: x.counts, sentiment: x.sentiment })) }))).replace(/\n/g, '<br>'); } catch (e) { }
    }
    if (!html) {
      const rp = E.reportingPeriod(), tm = AI.themeMatrix(), tot = {};
      tm.forEach(x => Object.entries(x.counts).forEach(([k, v]) => tot[k] = (tot[k] || 0) + v));
      const topT = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const worst = st().sectors.map(s => ({ s, r: AI.sectorRisk(s) || 0, sc: E.sectorScore(s) })).sort((a, b) => b.r - a.r);
      html = `<h4>Status keseluruhan (${rp})</h4><p>Pelaksanaan nasional berada pada <b>${U.pct(E.nationalScore(rp))}</b> daripada sasaran setakat ini. ${worst.filter(x => E.rag(x.sc) === 'green').length} daripada ${worst.length} sektor mengikut sasaran.</p>
        <h4>Sektor membimbangkan</h4><ul>${worst.slice(0, 2).map(x => `<li><b>${U.esc(x.s.name)}</b> – ${U.pct(x.sc)} daripada sasaran, tahap risiko ${Math.round(x.r)}.</li>`).join('')}</ul>
        <h4>Isu berulang</h4><ul>${topT.map(([k, v]) => `<li>${k} (${v} sebutan)</li>`).join('')}</ul>
        <h4>Cadangan</h4><ol><li>Lancarkan Pemecut 100 hari bagi ${U.esc(worst[0]?.s.name || '–')}.</li><li>Tangani “${topT[0]?.[0] || '–'}” sebagai pemboleh daya rentas sektor melalui Majlis Produktiviti Negara.</li><li>Kuatkuasakan pematuhan pelaporan – ${E.missing().length} laporan KPI tertunggak.</li></ol>`;
    }
    H.busy(false); H.modal('Ringkasan wawasan AI', html, [{ label: 'Buka sebagai laporan', cls: 'primary', on: () => H.openReport('Ringkasan wawasan', `<div class="report"><h1>Hala Tuju Produktiviti Negara 2035 – Ringkasan wawasan AI</h1>${html}</div>`) }], true);
  };

  /* ======================= M5 IMPACT EVALUATION ======================= */
  let ds = null, res = null, autoRan = false;
  const genPanel = init => {
    const R = U.rng(init.id.split('').reduce((s, c) => s + c.charCodeAt(0), 7)), rows = [], sc = E.initScore(init) || 70;
    const eff = 2 + sc / 100 * 5;               // demo "true" effect grows with delivery quality
    for (let f = 0; f < 240; f++) {
      const tr = f < 120 ? 1 : 0, fe = 40 + R() * 30 + tr * 3;
      for (let t = 0; t < 8; t++) { const post = t >= 4 ? 1 : 0; rows.push({ firm_id: 'F' + f, period: t, treated: tr, post, outcome: +(fe + 0.9 * t + eff * tr * post + (R() - 0.5) * 8).toFixed(2) }); }
    }
    return rows;
  };
  const did = rows => {
    const X = rows.map(r => [1, +r.treated, +r.post, r.treated * r.post]), y = rows.map(r => +r.outcome);
    const o = U.ols(X, y); if (!o) return null;
    const b = o.beta[3], se = o.se[3], t = b / se;
    const pre = rows.filter(r => +r.post === 0);
    const pt = U.ols(pre.map(r => [1, +r.treated, +r.period, r.treated * r.period]), pre.map(r => +r.outcome));
    const periods = [...new Set(rows.map(r => +r.period))].sort((a, b) => a - b);
    const m = (tr, p) => U.mean(rows.filter(r => +r.treated === tr && +r.period === p).map(r => +r.outcome));
    const ctrlPre = U.mean(rows.filter(r => +r.treated === 1 && +r.post === 0).map(r => +r.outcome));
    return { b, se, t, p: U.pval(t), lo: b - 1.96 * se, hi: b + 1.96 * se, r2: o.r2, n: o.n, firms: new Set(rows.map(r => r.firm_id)).size, treatedFirms: new Set(rows.filter(r => +r.treated === 1).map(r => r.firm_id)).size,
      pre: pt ? { b: pt.beta[3], p: U.pval(pt.beta[3] / pt.se[3]) } : null, periods, tMeans: periods.map(p => m(1, p)), cMeans: periods.map(p => m(0, p)), firstPost: periods.find(p => rows.some(r => +r.period === p && +r.post === 1)), basePre: ctrlPre };
  };
  V.impact = {
    title: 'Penilaian Impak',
    after() { if (ds || autoRan) return; autoRan = true; const i = S.init(P.app.q.init) || E.visibleInits()[0]; if (!i) return; ds = { rows: genPanel(i), src: 'Contoh dimuatkan automatik – panel demo sintetik' }; P.app.render(); if (document.getElementById('roi-f')) A['imp-run']({ id: i.id }); },
    render() {
      const q = P.app.q, inits = E.visibleInits(), init = S.init(q.init) || inits[0];
      if (!init) return H.empty('Tambah program dahulu.');
      const evs = st().evaluations;
      const cal = inits.map(i => ({ i, mid: U.addDays(i.start, U.days(i.start, i.end) / 2), end: new Date(i.end) }));
      return `<div class="page-h"><div><h1>Penilaian Impak</h1><p class="muted">Menjawab soalan: <b>adakah program benar-benar meningkatkan produktiviti?</b> Caranya, bandingkan syarikat yang menyertai program dengan syarikat serupa yang tidak menyertai – sebelum dan selepas program. Turut dikira pulangan bagi setiap RM yang dibelanjakan.</p></div>
        <div class="row"><select data-q="init">${H.opts(inits.map(i => [i.id, i.id + ' · ' + i.name.slice(0, 40)]), init.id)}</select></div></div>
      <div class="grid g-1-2">
        ${H.card('1 · Data', `<p class="small">Data diperlukan: senarai syarikat peserta dan bukan peserta, dengan produktiviti setiap syarikat (nilai ditambah per pekerja, RM'000) sebelum dan selepas program – daripada SSM/DOSM/PERKESO atau tinjauan susulan. <span class="muted">Format fail: firm_id, period, treated (1 = peserta), post (1 = selepas program), outcome.</span></p>
          <div class="row"><button class="btn" data-a="imp-demo" data-id="${init.id}">Jana panel demo</button><label class="btn">⬆ Muat naik CSV<input type="file" accept=".csv" hidden data-change="imp-upload"></label><button class="btn ghost" data-a="imp-tpl">⬇ Templat</button></div>
          <p class="small muted mt">${ds ? `Dimuatkan: ${ds.rows.length} cerapan (${ds.src})` : 'Tiada set data dimuatkan'}</p>
          <h4 class="mt">Andaian untuk kira pulangan</h4><form class="grid-form" id="roi-f" onsubmit="return false">
            <label><span>Purata pekerja setiap firma</span><input name="workers" type="number" value="${q.workers || 20}"></label>
            <label><span>Tempoh manfaat (tahun)</span><input name="years" type="number" value="${q.years || 2}"></label>
            <label><span>Kos program (RM)</span><input name="cost" type="number" value="${init.spent || init.budget}"></label>
            <label><span>Kesan yang akan berlaku juga tanpa program (%) ${H.tip('Dikenali sebagai “deadweight” – sebahagian peningkatan mungkin berlaku walaupun tanpa program. Anggaran konservatif: 20–40%.')}</span><input name="dw" type="number" value="${q.dw ?? 30}"></label>
            <label><span>Kadar diskaun setahun (%) ${H.tip('Manfaat masa depan bernilai kurang daripada wang hari ini. Biasa digunakan: 4–5%.')}</span><input name="disc" type="number" step="0.5" value="${q.disc ?? 4}"></label>
            <label class="chk full"><input type="checkbox" name="match" ${q.match !== false ? 'checked' : ''}> Padankan syarikat serupa sebelum membanding ${H.tip('Setiap syarikat peserta dipasangkan dengan syarikat bukan peserta yang paling serupa (tahap produktiviti sebelum program). Ini mengelakkan perbandingan yang berat sebelah.')}</label></form>
          <button class="btn primary mt" data-a="imp-run" data-id="${init.id}" ${ds ? '' : 'disabled'}>▶ Jalankan penilaian</button>`)}
        ${H.card('2 · Keputusan penilaian', res && res.initId === init.id ? (() => {
          const r = res.r, sig = r.p < 0.05, roi = res.roi;
          return `<div class="tiles">${H.tile('Kesan program', (r.b >= 0 ? '+RM' : '-RM') + U.fmt(Math.abs(r.b) * 1000, 0), 'tambahan nilai ditambah setiap pekerja', sig ? 'b-green' : 'b-amber')}${H.tile('Adakah keputusan boleh dipercayai?', sig ? 'Ya' : 'Belum pasti', sig ? 'kesan jelas, bukan kebetulan' : 'kesan mungkin kebetulan – perlukan lebih data', sig ? 'b-green' : 'b-amber')}${H.tile('Peningkatan relatif', U.pct(r.b / r.basePre * 100, 1), 'berbanding tahap sebelum program')}${H.tile('Pulangan setiap RM1 ' + H.tip('Anggaran konservatif: ditolak kesan yang berlaku juga tanpa program dan didiskaun ke nilai hari ini. Julat menunjukkan senario rendah hingga tinggi.'), roi.ratio == null ? '–' : 'RM' + U.fmt(roi.ratio, 2), roi.lo == null ? '' : `julat RM${U.fmt(roi.lo, 2)} – RM${U.fmt(roi.hi, 2)} · manfaat ${U.rm(roi.benefit)} / kos ${U.rm(roi.cost)}`)}</div>
            ${U.lineChart({ labels: r.periods.map(p => 'T' + p), marker: r.periods.indexOf(r.firstPost) - 0.5, yFmt: v => U.fmt(v, 0), series: [{ name: 'Firma peserta', color: '#2563eb', values: r.tMeans }, { name: 'Firma perbandingan', color: '#94a3b8', values: r.cMeans }] })}
            <div class="callout"><b>Dalam bahasa mudah:</b> Selepas program, setiap pekerja di syarikat peserta menghasilkan kira-kira <b>RM${U.fmt(Math.abs(r.b) * 1000, 0)} ${r.b >= 0 ? 'lebih' : 'kurang'}</b> nilai berbanding syarikat yang tidak menyertai (berdasarkan ${r.firms} syarikat). ${sig ? 'Perbezaan ini cukup besar untuk dianggap kesan sebenar program, bukan kebetulan.' : 'Perbezaan ini belum cukup jelas – mungkin kebetulan; kumpul lebih banyak data.'} ${r.pre && r.pre.p < 0.1 ? '⚠ Namun, kedua-dua kumpulan sudah bergerak berbeza sebelum program bermula – keputusan perlu ditafsir dengan berhati-hati.' : '✓ Sebelum program, kedua-dua kumpulan bergerak seiring – ini menguatkan kesimpulan.'} Setiap RM1 yang dibelanjakan dianggarkan memberi pulangan ${roi.ratio == null ? '–' : 'RM' + U.fmt(roi.ratio, 2)} (julat RM${U.fmt(roi.lo, 2)}–RM${U.fmt(roi.hi, 2)}), selepas menolak ${U.pct(roi.dw * 100)} kesan yang mungkin berlaku juga tanpa program dan diskaun ${U.pct(roi.disc * 100, 1)} setahun.
            ${res.mt ? `<br>${res.mt.pairs >= 10 ? `✓ <b>${res.mt.pairs}</b> daripada ${res.mt.of} syarikat peserta dipadankan dengan syarikat serupa. Perbezaan tahap produktiviti sebelum program: RM${U.fmt(Math.abs(res.mt.gapBefore) * 1000, 0)} → RM${U.fmt(Math.abs(res.mt.gapAfter) * 1000, 0)} selepas pemadanan.` : '⚠ Terlalu sedikit pasangan serupa ditemui – perbandingan menggunakan semua syarikat.'}` : ''}</div>
            <button class="btn mt" data-a="imp-save" data-id="${init.id}">Simpan penilaian ke daftar</button>`;
        })() : H.empty('Muatkan data dan jalankan penilaian.'))}
      </div>
      <div class="grid g-2">
        ${H.card('Daftar penilaian', evs.length ? `<table class="tbl"><thead><tr><th>Tarikh</th><th>Program</th><th>Kesan</th><th>p</th><th>ROI</th><th>Data</th></tr></thead><tbody>${evs.map(e => `<tr><td>${U.dt(e.date)}</td><td><a href="#initiative--${e.initId}">${e.initId}</a></td><td>${U.fmt(e.b, 2)}</td><td>${U.fmt(e.p, 3)}</td><td>${e.roi == null ? '–' : U.fmt(e.roi, 2) + '×'}</td><td class="small">${U.esc(e.src)}</td></tr>`).join('')}</tbody></table>` : H.empty('Tiada penilaian disimpan'))}
        ${H.card('Kalendar penilaian (pertengahan & akhir)', `<table class="tbl"><thead><tr><th>Program</th><th>Pertengahan</th><th>Akhir</th></tr></thead><tbody>${cal.map(c => `<tr><td>${c.i.id}</td><td>${U.dt(c.mid)}</td><td>${U.dt(c.end)}</td></tr>`).join('')}</tbody></table><p class="small muted">Kaedah perbandingan akan dipertingkat secara berperingkat. Penilaian impak bebas dirancang pada 2030 dan 2035.</p>`)}
      </div>`;
    }
  };
  A['risk-ov'] = d => {
    const i = S.init(d.id), r = AI.risk(i), ov = i.riskOverride;
    H.form(`Ubah tahap risiko – ${i.id}`, [
      { name: 'value', label: `Tahap risiko baharu (0–100) · skor model: ${r.model}`, type: 'number', required: true },
      { name: 'reason', label: 'Sebab (wajib – cth. masalah vendor telah diselesaikan pada 12 Nov)', type: 'textarea', full: true, required: true },
      { name: 'until', label: 'Sah hingga (kosongkan = tiada had)', type: 'date' },
      { name: 'clear', label: 'Tindakan', type: 'select', options: [['', 'Simpan perubahan'], ['1', 'Batal – guna semula markah model']] }], ov ? { ...ov } : { value: r.model, until: U.iso(U.addDays(new Date(), 90)) }, v => {
        if (v.clear === '1') { delete i.riskOverride; S.log('Tahap risiko dipulihkan kepada skor model', i.id); }
        else { if (String(v.reason).trim().length < 10) return { field: 'reason', error: 'Sila nyatakan sebab dengan jelas (sekurang-kurangnya 10 aksara)' };
          i.riskOverride = { value: U.clamp(Math.round(+v.value), 0, 100), reason: v.reason.trim(), until: v.until || '', by: S.user().name, date: new Date().toISOString() };
          S.log('Tahap risiko diubah', `${i.id}: ${r.model} → ${i.riskOverride.value} (${v.reason.trim()})`); }
        S.save(); P.app.render();
      });
  };
  A['imp-demo'] = d => { ds = { rows: genPanel(S.init(d.id)), src: 'Panel demo – sintetik' }; res = null; P.app.render(); };
  A['imp-upload'] = async (d, el) => { const f = el.files[0]; if (!f) return; const rows = U.csvObjects(await f.text()).map(r => ({ firm_id: r.firm_id, period: +r.period, treated: +r.treated, post: +r.post, outcome: +r.outcome })).filter(r => !isNaN(r.outcome)); ds = { rows, src: f.name }; res = null; H.toast(rows.length + ' baris dimuatkan'); P.app.render(); };
  A['imp-tpl'] = () => U.download('impact_panel_template.csv', U.toCSV([['firm_id', 'period', 'treated', 'post', 'outcome'], ['F001', 0, 1, 0, 52.3], ['F001', 1, 1, 1, 58.1], ['F002', 0, 0, 0, 49.9], ['F002', 1, 0, 1, 51.0]]), 'text/csv');
  // Nearest-neighbour matching on pre-programme productivity (without replacement, caliper 0.25 SD)
  const matchRows = rows => {
    const pre = {}; rows.filter(r => +r.post === 0).forEach(r => (pre[r.firm_id] = pre[r.firm_id] || { t: +r.treated, v: [] }).v.push(+r.outcome));
    const firms = Object.entries(pre).map(([id, x]) => ({ id, t: x.t, m: U.mean(x.v) }));
    const sd = Math.sqrt(U.mean(firms.map(f => (f.m - U.mean(firms.map(g => g.m))) ** 2))) || 1, cal = 0.25 * sd;
    const ctrl = firms.filter(f => !f.t).sort((a, b) => a.m - b.m), used = new Set(), keep = new Set();
    const tr = firms.filter(f => f.t);
    tr.forEach(t => { let best = null, bd = Infinity; ctrl.forEach(c => { if (used.has(c.id)) return; const dd = Math.abs(c.m - t.m); if (dd < bd) { bd = dd; best = c; } }); if (best && bd <= cal) { used.add(best.id); keep.add(best.id); keep.add(t.id); } });
    const gap = set => { const T = set.filter(f => f.t), Cc = set.filter(f => !f.t); return U.mean(T.map(f => f.m)) - U.mean(Cc.map(f => f.m)); };
    const mf = firms.filter(f => keep.has(f.id));
    return { rows: rows.filter(r => keep.has(r.firm_id)), pairs: keep.size / 2, of: tr.length, gapBefore: gap(firms), gapAfter: gap(mf) };
  };
  A['imp-run'] = d => {
    const fd = new FormData(document.getElementById('roi-f')), w = +fd.get('workers'), y = +fd.get('years'), cost = +fd.get('cost'), dw = U.clamp(+fd.get('dw') || 0, 0, 90) / 100, disc = (+fd.get('disc') || 0) / 100, useM = !!fd.get('match');
    Object.assign(P.app.q, { workers: w, years: y, dw: dw * 100, disc: disc * 100, match: useM });
    const mt = useM ? matchRows(ds.rows) : null;
    const r = did(mt && mt.pairs >= 10 ? mt.rows : ds.rows); if (!r) return H.toast('Regresi gagal – semak data', 'err');
    // conservative present value of benefits: effect × workers × treated firms × (1 − deadweight), discounted each year
    const pv = eff => { let t = 0; for (let k = 1; k <= y; k++) t += Math.max(eff, 0) * 1000 * w * r.treatedFirms * (1 - dw) / Math.pow(1 + disc, k); return t; };
    const benefit = pv(r.b), lo = pv(r.lo), hi = pv(r.hi);
    res = { initId: d.id, r, mt, roi: { benefit, cost, ratio: cost ? benefit / cost : null, lo: cost ? lo / cost : null, hi: cost ? hi / cost : null, dw, disc } };
    S.log('Penilaian impak dijalankan', `${d.id} ATT=${U.fmt(r.b, 2)}`); P.app.render();
  };
  A['imp-save'] = d => {
    st().evaluations.unshift({ date: new Date().toISOString(), initId: d.id, b: res.r.b, p: res.r.p, roi: res.roi.ratio, src: ds.src });
    S.log('Penilaian disimpan', d.id); S.save(); H.toast('Disimpan'); P.app.render();
  };
})(window.PULSE);
