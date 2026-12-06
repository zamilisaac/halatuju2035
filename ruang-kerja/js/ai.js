/* Halatuju 2035 · AI layer
   - Early Warning risk model & forecasting (M2)
   - GenAI: themes, sentiment, assistant, narrative drafting (M3)
   - AI data extraction (PDF / Word / Excel / CSV / image OCR / text)
   - AI validation of submissions
   - Automation engine: reminders, escalations, alerts, digests
   Works fully offline with built-in models; plugs into an LLM via the
   optional /server proxy (settings.aiEndpoint) for richer GenAI output. */
(function (P) {
  const U = P.U, E = P.E, C = P.CONFIG, AI = {};
  const st = () => P.S.state, set = () => st().settings;

  /* ====================== LLM (optional) ====================== */
  AI.llmOn = () => !!set().aiEndpoint;
  AI.llm = async (system, prompt) => {
    const r = await fetch(set().aiEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system, prompt }) });
    if (!r.ok) throw new Error('Ralat titik akhir AI ' + r.status);
    const j = await r.json(); return j.text || '';
  };

  /* ====================== M2 EARLY WARNING ====================== */
  AI.WEIGHTS = [
    ['Jurang KPI berbanding sasaran setakat ini', 4.0], ['Batu tanda tertunggak', 2.5], ['Perbelanjaan rendah berbanding tempoh', 2.5],
    ['Laporan lewat / tiada', 1.5], ['Trend menurun', 2.0]
  ];
  AI.BIAS = -2.2;
  AI.risk = (init, upto) => {
    const rp = upto || E.reportingPeriod();
    const score = E.initScore(init, rp);
    const kpiGap = score == null ? 0 : 1 - U.clamp(score, 0, 100) / 100;   // no data yet → judged only on reporting behaviour
    const m = E.milestones(init), slip = m.total ? m.overdue / m.total : 0;
    const spendGap = init.budget ? U.clamp(E.elapsed(init) - (E.absorption(init) ?? 0), 0, 1) : 0;
    const ks = E.kpisOf(init.id);
    const late = ks.length ? ks.filter(k => k.startPeriod <= rp && (upto ? !E.actualAt(k, rp) : ['Missing', 'Returned'].includes(E.subStatus(k, rp)))).length / ks.length : 0;
    const prev = E.initScore(init, U.pPrev(U.pPrev(rp)));
    const decline = score != null && prev != null ? U.clamp((prev - score) / 40, 0, 1) : 0;
    const x = [kpiGap, slip, spendGap, late, decline];
    const z = AI.BIAS + x.reduce((s, v, i) => s + v * AI.WEIGHTS[i][1], 0);
    const risk = Math.round(100 * U.sigmoid(z));
    const drivers = x.map((v, i) => ({ name: AI.WEIGHTS[i][0], value: v, contrib: v * AI.WEIGHTS[i][1] })).sort((a, b) => b.contrib - a.contrib);
    const ov = !upto && init.riskOverride && (!init.riskOverride.until || init.riskOverride.until >= U.iso(new Date())) ? init.riskOverride : null;
    const lvl = r => r >= set().riskAlert ? 'High' : r >= 45 ? 'Medium' : 'Low';
    return { risk: ov ? ov.value : risk, model: risk, override: ov, level: lvl(ov ? ov.value : risk), drivers, action: AI.ACTIONS[drivers[0].name] };
  };
  // Backtest: risk predicted one quarter ago vs whether the initiative is now off track
  AI.backtest = () => {
    const rp = E.reportingPeriod(), prev = U.pPrev(rp); let tp = 0, fp = 0, fn = 0, tn = 0;
    P.S.state.initiatives.forEach(i => {
      if (E.initScore(i, prev) == null || E.initScore(i, rp) == null) return;
      const pred = AI.risk(i, prev).risk >= 45, act = E.rag(E.initScore(i, rp)) !== 'green';
      if (pred && act) tp++; else if (pred && !act) fp++; else if (!pred && act) fn++; else tn++;
    });
    const n = tp + fp + fn + tn;
    return { n, tp, fp, fn, tn, accuracy: n ? (tp + tn) / n * 100 : null, precision: tp + fp ? tp / (tp + fp) * 100 : null, recall: tp + fn ? tp / (tp + fn) * 100 : null };
  };
  AI.ACTIONS = {
    'Jurang KPI berbanding sasaran setakat ini': 'Adakan mesyuarat prestasi bersama agensi untuk menyusun semula pelan kerja; jika perlu, mulakan pelan pemulihan 100 hari.',
    'Batu tanda tertunggak': 'Kemas kini jadual kerja bersama agensi peneraju dan lantik seorang pegawai untuk memantau kemajuan setiap minggu.',
    'Perbelanjaan rendah berbanding tempoh': 'Kenal pasti punca bajet lambat dibelanjakan (cth. perolehan atau bayaran) bersama agensi dan MOF; bajet yang tidak digunakan boleh diagih semula.',
    'Laporan lewat / tiada': 'Maklumkan Pengarah supaya laporan dihantar segera; gunakan templat CSV jika banyak KPI.',
    'Trend menurun': 'Siasat punca kemajuan menurun (rujuk isu dalam laporan) dan pastikan data yang dihantar betul.'
  };
  AI.sectorRisk = sec => { const ins = E.initsOf(sec.id); return ins.length ? U.wmean(ins.map(i => AI.risk(i).risk), ins.map(i => +i.budget || 1)) : null; };

  // Forecast end-of-life achievement by linear trend on actuals
  AI.forecast = k => {
    const pts = k.actuals.filter(a => a.period >= k.startPeriod).map(a => [U.pDiff(k.startPeriod, a.period), +a.value]);
    if (pts.length < 2) return null;
    const lr = U.linreg(pts.map(p => p[0]), pts.map(p => p[1]));
    const end = U.pDiff(k.startPeriod, k.endPeriod), proj = lr.predict(end);
    const d = k.target - k.baseline, projAch = d ? (proj - k.baseline) / d * 100 : 100;
    return { proj, projAch, prob: Math.round(100 * U.sigmoid((projAch - 100) / 18)), slope: lr.slope };
  };
  AI.initForecast = init => U.mean(E.kpisOf(init.id).map(k => AI.forecast(k)?.prob));

  /* ====================== M3 GENAI: themes & sentiment ====================== */
  AI.themes = text => { const t = ' ' + String(text || '').toLowerCase() + ' '; return Object.entries(C.THEMES).filter(([, kws]) => kws.some(w => t.includes(w))).map(([n]) => n); };
  AI.sentiment = text => {
    const t = String(text || '').toLowerCase();
    const p = C.SENTIMENT.pos.filter(w => t.includes(w)).length, n = C.SENTIMENT.neg.filter(w => t.includes(w)).length;
    return p + n ? (p - n) / (p + n) : 0;
  };
  AI.narratives = (sectorId, periods = 2) => {
    const rp = E.reportingPeriod(), from = U.pRange(U.pPrev(rp), rp).slice(-periods)[0] || rp;
    const out = [];
    st().kpis.filter(k => k.initiativeId && (!sectorId || k.sectorId === sectorId)).forEach(k => {
      k.actuals.filter(a => a.period >= from && a.narrative).forEach(a => out.push({ kpi: k, period: a.period, text: a.narrative, src: 'Approved' }));
    });
    st().submissions.filter(s => s.period >= from && s.narrative).forEach(s => { const k = P.S.kpi(s.kpiId); if (k && (!sectorId || k.sectorId === sectorId)) out.push({ kpi: k, period: s.period, text: s.narrative, src: s.status }); });
    return out;
  };
  AI.themeMatrix = () => st().sectors.map(s => {
    const ns = AI.narratives(s.id); const counts = {}; Object.keys(C.THEMES).forEach(t => counts[t] = 0);
    ns.forEach(n => AI.themes(n.text).forEach(t => counts[t]++));
    return { sector: s, counts, sentiment: U.mean(ns.map(n => AI.sentiment(n.text))), n: ns.length };
  });
  AI.summarise = texts => {
    const all = texts.join(' ');
    const themes = AI.themes(all), sent = AI.sentiment(all);
    const first = (texts[0] || '').split(/(?<=\.)\s/)[0];
    return { themes, sent, summary: first, tone: sent > 0.2 ? 'Positif' : sent < -0.2 ? 'Membimbangkan' : 'Bercampur' };
  };

  // Narrative drafting for KPI owners
  AI.draftNarrative = (k, value, period) => {
    const plan = E.planned(k, period), ach = E.achOf(k, value, period), rag = E.rag(ach);
    const prev = E.latest(k, U.pPrev(period));
    const trend = prev ? (value > prev.value ? 'peningkatan' : value < prev.value ? 'penurunan' : 'tiada perubahan') + ` daripada ${U.fmt(prev.value)} pada ${prev.period}` : 'nilai pertama dilaporkan';
    const next = rag === 'green' ? 'Pelaksanaan kekal mengikut sasaran; tumpuan suku hadapan ialah mengekalkan momentum.' : rag === 'amber' ? 'Tindakan pembetulan sedang diambil untuk merapatkan jurang dengan sasaran setakat ini pada suku hadapan.' : 'Pelan pemulihan diperlukan; kekangan utama akan dieskalasi untuk keputusan.';
    return `Bagi ${period}, "${k.name}" mencatatkan ${U.fmt(value)} ${k.unit} berbanding rancangan ${U.fmt(plan)} ${k.unit} (${U.pct(ach)} daripada sasaran – ${E.ragLabel[rag]}). Ini merupakan ${trend}. ${next}`;
  };

  /* ====================== AI VALIDATION ====================== */
  AI.validate = sub => {
    const k = P.S.kpi(sub.kpiId), f = [];
    if (!k) return { flags: [{ level: 'error', msg: 'KPI tidak dikenali' }], confidence: 0 };
    const v = +sub.value;
    if (sub.value === '' || sub.value == null || isNaN(v)) f.push({ level: 'error', msg: 'Nilai tiada atau bukan nombor' });
    else {
      const prev = E.latest(k, U.pPrev(sub.period));
      if (v < 0 && k.direction === 'up') f.push({ level: 'warn', msg: 'Nilai negatif bagi KPI yang sepatutnya meningkat' });
      if (k.target && Math.abs(v) > Math.abs(k.target) * 3) f.push({ level: 'warn', msg: `Nilai melebihi 3× sasaran akhir (${U.fmt(k.target)})` });
      if (prev) {
        const base = Math.max(Math.abs(prev.value), Math.abs(k.target - k.baseline) * 0.1, 1e-9);
        const jump = (v - prev.value) / base;
        if (Math.abs(jump) > 0.6) f.push({ level: 'warn', msg: `Lonjakan luar biasa ${U.pct(jump * 100)} berbanding ${prev.period} (${U.fmt(prev.value)}) – anomali` });
        if (k.cumulative && v < prev.value) f.push({ level: 'warn', msg: 'KPI kumulatif menurun berbanding tempoh sebelumnya' });
      }
      const ach = E.achOf(k, v, sub.period), s = AI.sentiment(sub.narrative);
      if (s > 0.3 && ach < set().amber) f.push({ level: 'warn', msg: `Naratif positif tetapi nilai hanya ${U.pct(ach)} daripada sasaran` });
      if (s < -0.3 && ach >= set().green) f.push({ level: 'info', msg: 'Naratif melaporkan masalah walaupun nilai mengikut sasaran – semak konsistensi' });
      if (k.type === 'Outcome') {
        const imp = E.impactOf(k.sectorId), il = imp && E.latest(imp);
        if (il && v > Math.max(il.value, 1) * 6) f.push({ level: 'info', msg: `Peningkatan dituntut jauh melebihi trend sektor (DOSM ${U.fmt(il.value)}%) – sahkan metodologi` });
      }
    }
    if (!sub.narrative || sub.narrative.trim().length < 20) f.push({ level: 'warn', msg: 'Naratif tiada atau terlalu pendek' });
    if (!sub.evidence) f.push({ level: 'warn', msg: 'Tiada bukti sokongan dilampirkan' });
    const dup = st().submissions.filter(s => s.id !== sub.id && s.kpiId === sub.kpiId && s.period === sub.period && !['Returned', 'Superseded'].includes(s.status));
    if (dup.length) f.push({ level: 'info', msg: 'Terdapat penghantaran aktif lain bagi KPI & tempoh ini' });
    const cnt = l => f.filter(x => x.level === l).length;
    return { flags: f, confidence: U.clamp(100 - 35 * cnt('error') - 13 * cnt('warn') - 4 * cnt('info'), 5, 100) };
  };
  AI.revalidateAll = () => st().submissions.forEach(s => { if (!['Approved', 'Superseded'].includes(s.status)) Object.assign(s, AI.validate(s)); });

  /* ====================== AI DATA EXTRACTION ====================== */
  const CDN = {
    xlsx: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    pdfWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
    tesseract: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
  };
  // Local copies (js/vendor) first – works on government intranets without internet; CDN as fallback
  const LOCAL = { xlsx: 'js/vendor/xlsx.full.min.js', pdf: 'js/vendor/pdf.min.js', pdfWorker: 'js/vendor/pdf.worker.min.js', mammoth: 'js/vendor/mammoth.browser.min.js' };
  const lib = k => U.loadScript(LOCAL[k]).catch(() => U.loadScript(CDN[k]));
  AI.readFile = async file => {
    const name = file.name.toLowerCase();
    if (/\.(txt|csv|md|json|tsv)$/.test(name)) return file.text();
    if (/\.(xlsx|xls|xlsm)$/.test(name)) {
      await lib('xlsx');
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      return wb.SheetNames.map(n => XLSX.utils.sheet_to_csv(wb.Sheets[n])).join('\n');
    }
    if (name.endsWith('.pdf')) {
      await lib('pdf'); pdfjsLib.GlobalWorkerOptions.workerSrc = LOCAL.pdfWorker;
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise; let out = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const c = await (await pdf.getPage(i)).getTextContent(); let lastY = null, line = '';
        c.items.forEach(it => { const y = Math.round(it.transform[5]); if (lastY !== null && Math.abs(y - lastY) > 3) { out += line + '\n'; line = ''; } line += it.str + ' '; lastY = y; });
        out += line + '\n';
      }
      return out;
    }
    if (name.endsWith('.docx')) { await lib('mammoth'); return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value; }
    if (/\.(png|jpe?g|webp|bmp|tiff?)$/.test(name)) {
      await U.loadScript(CDN.tesseract);
      const r = await Tesseract.recognize(file, 'eng+msa'); return r.data.text;
    }
    throw new Error('Jenis fail tidak disokong: ' + file.name);
  };
  AI.detectPeriod = text => {
    let m = text.match(/(20\d{2})\s*[-\/ ]?\s*Q\s*([1-4])/i); if (m) return `${m[1]}-Q${m[2]}`;
    m = text.match(/Q\s*([1-4])\s*[-\/ ,]?\s*(20\d{2})/i); if (m) return `${m[2]}-Q${m[1]}`;
    m = text.match(/(?:suku(?:\s*tahun)?|quarter)\s*(?:ke-?)?\s*([1-4])[^0-9]{0,15}(20\d{2})/i); if (m) return `${m[2]}-Q${m[1]}`;
    return null;
  };
  const numRe = /(?:RM\s*)?-?\d[\d,]*(?:\.\d+)?\s*(?:%|juta|mil(?:lion)?|m\b|k\b)?/gi;
  const toNum = s => { let t = s.replace(/RM|,|\s/gi, ''); let mult = 1; if (/juta|mil|m$/i.test(t)) mult = 1e6; else if (/k$/i.test(t)) mult = 1e3; t = t.replace(/%|juta|million|mil|m$|k$/gi, ''); return parseFloat(t) * mult; };
  AI.extract = (text, kpis = st().kpis.filter(k => k.initiativeId)) => {
    const period = AI.detectPeriod(text) || E.reportingPeriod();
    const cands = [];
    // 1) Structured CSV (system template)
    const objs = (() => { try { return U.csvObjects(text); } catch (e) { return []; } })();
    if (objs.length && 'KPI_ID' in objs[0] && 'Value' in objs[0]) {
      objs.forEach(o => { const k = P.S.kpi(o.KPI_ID); if (k && o.Value !== '') cands.push({ kpiId: k.id, value: toNum(o.Value), period: o.Period || period, narrative: o.Narrative || '', evidence: o.Evidence || '', line: Object.values(o).join(' | '), confidence: 99, method: 'Template' }); });
      return { period, cands };
    }
    // 2) Free text / native agency formats
    const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);
    let ctxInit = null;
    const initIds = st().initiatives.map(i => i.id);
    lines.forEach((line, li) => {
      const low = line.toLowerCase();
      const iid = initIds.find(id => low.includes(id.toLowerCase())); if (iid) ctxInit = iid;
      let hit = kpis.find(k => low.includes(k.id.toLowerCase())), conf = 95, how = 'KPI ID';
      if (!hit) {
        const pool = ctxInit ? kpis.filter(k => k.initiativeId === ctxInit) : kpis;
        let best = null, bs = 0;
        pool.forEach(k => { const tk = U.norm(k.name).split(' ').filter(w => w.length > 2); const sc = tk.filter(w => U.norm(line).includes(w)).length / (tk.length || 1); if (sc > bs) { bs = sc; best = k; } });
        if (best && bs >= 0.6) { hit = best; conf = Math.round((ctxInit ? 70 : 45) + bs * 20); how = ctxInit ? 'Nama + konteks inisiatif' : 'Padanan nama (kabur)'; }
      }
      if (!hit) return;
      let rest = line.replace(new RegExp(hit.id, 'ig'), ' ').replace(/(20\d{2})\s*[-\/ ]?\s*Q\s*[1-4]/ig, ' ').replace(/Q\s*[1-4]\s*[-\/ ]?\s*20\d{2}/ig, ' ');
      const nums = (rest.match(numRe) || []).map(s => s.trim()).filter(s => { const n = toNum(s); return !isNaN(n) && !(n >= 2000 && n <= 2040 && !/[.,%]/.test(s)); });
      let valStr = nums[0];
      if (!valStr && lines[li + 1]) { const nx = (lines[li + 1].match(numRe) || [])[0]; if (nx) { valStr = nx; conf -= 15; } }
      if (!valStr) return;
      const after = rest.slice(rest.indexOf(valStr) + valStr.length).replace(/^[\s:;,\-–|]+/, '').trim();
      cands.push({ kpiId: hit.id, value: toNum(valStr), period, narrative: after.length > 15 ? after : '', evidence: '', line, confidence: conf, method: how });
    });
    // keep best candidate per KPI
    const best = {}; cands.forEach(c => { if (!best[c.kpiId] || c.confidence > best[c.kpiId].confidence) best[c.kpiId] = c; });
    return { period, cands: Object.values(best) };
  };
  AI.extractLLM = async text => {
    const cat = st().kpis.filter(k => k.initiativeId).map(k => `${k.id} | ${k.name} | ${k.unit} | initiative ${k.initiativeId}`).join('\n');
    const out = await AI.llm('Anda mengekstrak nilai KPI daripada laporan kemajuan kerajaan. Balas HANYA dengan JSON.',
      `KPI catalogue (id | name | unit | initiative):\n${cat}\n\nReport text:\n"""${text.slice(0, 15000)}"""\n\nReturn JSON: {"period":"YYYY-Qn","items":[{"kpiId":"","value":0,"narrative":""}]}`);
    const j = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
    return { period: j.period || E.reportingPeriod(), cands: (j.items || []).filter(i => P.S.kpi(i.kpiId)).map(i => ({ ...i, period: j.period || E.reportingPeriod(), evidence: '', line: '(LLM)', confidence: 85, method: 'LLM' })) };
  };

  /* ====================== AI ASSISTANT ====================== */
  AI.context = () => {
    const rp = E.reportingPeriod();
    return {
      reportingPeriod: rp, national: Math.round(E.nationalScore(rp) || 0),
      sectors: st().sectors.map(s => ({ id: s.id, name: s.name, score: Math.round(E.sectorScore(s) || 0), risk: Math.round(AI.sectorRisk(s) || 0) })),
      initiatives: st().initiatives.map(i => { const r = AI.risk(i); return { id: i.id, sector: i.sectorId, name: i.name, score: Math.round(E.initScore(i) || 0), risk: r.risk, driver: r.drivers[0].name, absorption: Math.round((E.absorption(i) || 0) * 100) }; }),
      missingReports: E.missing(rp).map(k => k.id)
    };
  };
  AI.ask = async q => {
    if (AI.llmOn()) {
      try {
        const t = await AI.llm('Anda ialah pembantu M&E Kajian Kerangka dan Hala Tuju Produktiviti Negara 2035 untuk MPC (Malaysia). Jawab secara ringkas dalam Bahasa Melayu, nyatakan ID inisiatif/sektor. Gunakan data yang diberi sahaja.', `DATA:\n${JSON.stringify(AI.context())}\n\nQUESTION: ${q}`);
        return U.esc(t).replace(/\n/g, '<br>') + '<div class="muted small">Sumber: LLM melalui titik akhir AI · data ' + E.reportingPeriod() + '</div>';
      } catch (e) { console.warn(e); }
    }
    return AI.askLocal(q);
  };
  AI.askLocal = q => {
    const t = q.toLowerCase(), rp = E.reportingPeriod();
    const sec = st().sectors.find(s => t.includes(s.id.toLowerCase()) || t.includes(U.norm(s.name)));
    const inits = E.visibleInits().filter(i => !sec || i.sectorId === sec.id);
    const link = i => `<a href="#initiative--${i.id}">${U.esc(i.id)}</a>`;
    const scope = sec ? U.esc(sec.name) : 'semua sektor';
    if (/behind|red|delay|lag|off.?track|ketinggalan|lewat|merah/.test(t)) {
      const r = inits.map(i => ({ i, s: E.initScore(i) })).filter(x => E.rag(x.s) === 'red').sort((a, b) => a.s - b.s);
      if (!r.length) return `Tiada inisiatif ketinggalan dalam ${scope} bagi ${rp}.`;
      return `<b>${r.length} inisiatif ketinggalan</b> dalam ${scope} (${rp}):<ul>${r.map(x => { const k = AI.risk(x.i); return `<li>${link(x.i)} – ${U.pct(x.s)} daripada sasaran; pemacu utama: ${k.drivers[0].name}</li>`; }).join('')}</ul>`;
    }
    if (/risk|risiko|warning|amaran/.test(t)) {
      const r = inits.map(i => ({ i, r: AI.risk(i) })).sort((a, b) => b.r.risk - a.r.risk).slice(0, 6);
      return `<b>Risiko utama</b> dalam ${scope}:<ul>${r.map(x => `<li>${link(x.i)} – risiko ${x.r.risk}/100 (${P.H ? P.H.statusBM(x.r.level) : x.r.level}); ${x.r.drivers[0].name}. <i>${x.r.action}</i></li>`).join('')}</ul>`;
    }
    if (/budget|bajet|spend|belanja|absorp|peruntukan/.test(t)) {
      const r = inits.map(i => ({ i, a: E.absorption(i), e: E.elapsed(i) })).sort((a, b) => (a.a - a.e) - (b.a - b.e)).slice(0, 6);
      return `<b>Bajet telah digunakan</b> berbanding tempoh berlalu (${scope}):<ul>${r.map(x => `<li>${link(x.i)} – dibelanja ${U.pct(x.a * 100)} dengan ${U.pct(x.e * 100)} tempoh berlalu (${U.rm(x.i.spent)} daripada ${U.rm(x.i.budget)})</li>`).join('')}</ul>`;
    }
    if (/overdue|missing|submit|hantar|laporan|report/.test(t)) {
      const m = E.missing(rp).filter(k => !sec || k.sectorId === sec.id); const by = {};
      m.forEach(k => (by[k.initiativeId] = by[k.initiativeId] || []).push(k));
      return `<b>${m.length} laporan KPI tertunggak</b> bagi ${rp} (tarikh akhir ${U.dt(E.dueDate())}) dalam ${scope}:<ul>${Object.entries(by).map(([id, ks]) => `<li>${link(P.S.init(id))}: ${ks.map(k => k.id).join(', ')}</li>`).join('') || '<li>Tiada</li>'}</ul>`;
    }
    if (/theme|issue|isu|masalah|why|kenapa|punca|cause/.test(t)) {
      const m = AI.themeMatrix().filter(x => !sec || x.sector.id === sec.id); const tot = {};
      m.forEach(x => Object.entries(x.counts).forEach(([k, v]) => tot[k] = (tot[k] || 0) + v));
      const top = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 5);
      return `<b>Isu berulang</b> dalam naratif kemajuan (${scope}, 2 suku terakhir):<ul>${top.map(([k, v]) => `<li>${k}: disebut ${v}×</li>`).join('')}</ul>`;
    }
    const ss = (sec ? [sec] : E.visibleSectors()).map(s => `<li><a href="#sector--${s.id}">${U.esc(s.name)}</a>: ${U.pct(E.sectorScore(s))} daripada sasaran (${E.ragLabel[E.rag(E.sectorScore(s))]}), tahap risiko ${U.fmt(AI.sectorRisk(s), 0)}</li>`).join('');
    return `<b>Status pelaksanaan – ${rp}</b>: pelaksanaan nasional ${U.pct(E.nationalScore(rp))} daripada sasaran setakat ini.<ul>${ss}</ul><div class="muted small">Cuba: "inisiatif mana ketinggalan?", "risiko utama N03", "bajet telah digunakan", "laporan tertunggak", "isu utama".</div>`;
  };

  /* ====================== AUTOMATION ENGINE ====================== */
  AI.runAutomation = () => {
    const S = P.S, N = st().notifications, keys = new Set(N.map(n => n.key)), today = U.today();
    let created = 0;
    const add = n => { if (keys.has(n.key)) return; keys.add(n.key); N.unshift({ id: U.uid('n'), createdAt: new Date().toISOString(), read: false, channels: ['In-app', 'Email'], ...n }); created++; };
    const rp = E.reportingPeriod(), due = E.dueDate(rp), dtd = U.days(today, due);
    // 1) Deadline reminders & 2) overdue escalation ladder
    const miss = E.missing(rp), byInit = {};
    miss.forEach(k => (byInit[k.initiativeId] = byInit[k.initiativeId] || []).push(k));
    Object.entries(byInit).forEach(([iid, ks]) => {
      const init = S.init(iid); if (!init) return; const sec = S.sector(init.sectorId);
      const list = ks.map(k => `${k.id} ${k.name}`).join('; ');
      if (dtd >= 0) {
        const r = [...set().reminderDays].sort((a, b) => a - b).find(d => dtd <= d);
        if (r != null) add({ key: `rem-${iid}-${rp}-${r}`, type: 'Peringatan', severity: 'info', to: init.owner, toEmail: init.ownerEmail, subject: `Peringatan: ${ks.length} laporan KPI bagi ${rp} perlu dihantar dalam ${dtd} hari`, body: `Sila hantar kemajuan ${rp} bagi ${iid} sebelum ${U.dt(due)}: ${list}. Hantar melalui Halatuju 2035 › Penghantaran & Pengesahan.`, ref: `#initiative--${iid}` });
      } else {
        const od = -dtd;
        add({ key: `od-${iid}-${rp}`, type: 'Tertunggak', severity: 'medium', to: init.owner, toEmail: init.ownerEmail, subject: `Tertunggak (${od} hari): laporan KPI ${rp} bagi ${iid}`, body: `Tertunggak: ${list}. Tarikh akhir ${U.dt(due)}.`, ref: `#initiative--${iid}` });
        if (od >= set().escalateDirectorDays) add({ key: `esc1-${iid}-${rp}`, type: 'Dinaikkan ke Pengarah', severity: 'high', to: init.director || 'Director', subject: `Eskalasi: laporan ${iid} tertunggak ${od} hari`, body: `Pemilik inisiatif ${init.owner} belum menghantar ${ks.length} laporan KPI bagi ${rp}. Sila ambil tindakan. ${list}`, ref: `#initiative--${iid}` });
        if (od >= set().escalateTopDays) add({ key: `esc2-${iid}-${rp}`, type: 'Dinaikkan ke KSU/KP', severity: 'critical', to: `KSU / DG; ${sec?.owner || ''}`, channels: ['In-app', 'Email', 'Teams'], subject: `Eskalasi kepada KSU/KP: laporan ${iid} tertunggak ${od} hari`, body: `Ketidakpatuhan pelaporan bagi ${init.name} (${sec?.name}). ${ks.length} KPI tertunggak bagi ${rp}.`, ref: `#initiative--${iid}` });
      }
    });
    // 3) RAG deterioration alerts
    st().kpis.filter(k => k.initiativeId).forEach(k => {
      const r1 = E.rag(E.ach(k, rp)), r0 = E.rag(E.ach(k, U.pPrev(rp)));
      if (r0 !== 'grey' && r1 !== 'grey' && E.ragOrder[r1] < E.ragOrder[r0]) {
        const init = S.init(k.initiativeId), sec = S.sector(k.sectorId);
        add({ key: `rag-${k.id}-${rp}`, type: 'Perubahan status', severity: r1 === 'red' ? 'high' : 'medium', to: `${init?.owner}; ${sec?.owner}`, subject: `${k.id} berubah ${E.ragLabel[r0]} → ${E.ragLabel[r1]}`, body: `${k.name} (${init?.name}) kini pada ${U.pct(E.ach(k, rp))} daripada sasaran setakat ini.`, ref: `#initiative--${k.initiativeId}` });
      }
    });
    // 4) Early-warning risk alerts
    st().initiatives.forEach(i => {
      const r = AI.risk(i), sec = S.sector(i.sectorId);
      if (r.risk >= set().riskAlert) add({ key: `risk-${i.id}-${rp}`, type: 'Amaran awal', severity: 'high', to: `${sec?.owner}; SPPE`, channels: ['In-app', 'Email', 'Teams'], subject: `Amaran awal: ${i.id} risiko ${r.risk}/100`, body: `Pemacu utama: ${r.drivers.slice(0, 2).map(d => d.name).join(', ')}. Cadangan: ${r.action}`, ref: `#initiative--${i.id}` });
    });
    // 5) Data anomaly queries
    st().submissions.filter(s => ['Submitted', 'Verified'].includes(s.status) && (s.flags || []).some(f => f.level !== 'info')).forEach(s => {
      const k = S.kpi(s.kpiId), init = k && S.init(k.initiativeId);
      add({ key: `anom-${s.id}`, type: 'Pertanyaan data', severity: 'medium', to: init?.owner, subject: `Sila sahkan nilai dihantar bagi ${s.kpiId} (${s.period})`, body: (s.flags || []).map(f => f.msg).join(' · '), ref: '#submissions' });
    });
    // 6) Sector Accelerator suggestion (UAE 100-day model)
    st().sectors.forEach(sec => {
      const r = AI.sectorRisk(sec), act = st().accelerators.some(a => a.sectorId === sec.id && a.status === 'Active');
      if (r != null && r >= set().sectorRiskAlert && !act && !P.E.hidden('performance')) add({ key: `acc-${sec.id}-${rp}`, type: 'Pemecut', severity: 'high', to: `SPPE; ${sec.owner}`, subject: `Cadangan Pemecut 100 hari bagi ${sec.name} (tahap risiko ${Math.round(r)})`, body: `Pelaksanaan sektor ${U.pct(E.sectorScore(sec))} daripada sasaran. Lancarkan pecutan 100 hari untuk memulihkan trajektori.`, ref: '#performance--accelerators' });
    });
    // 6) Kad Skor PSO (pangkalan data baharu): kualiti data setiap program & peringatan aktiviti suku tahun
    const acts = st().activities || [];
    if (acts.length) {
      const bh = i => i.bahagian ? `Bahagian ${i.bahagian}` : 'Bahagian (belum ditetapkan)';
      const dqKeys = new Set();
      st().initiatives.filter(i => acts.some(a => a.initiativeId === i.id)).forEach(i => {
        const ks = st().kpis.filter(k => k.initiativeId === i.id && k.activityId), gap = [];
        const nb = ks.filter(k => k.baselineMissing).length, nt = ks.filter(k => !k.targetText && !k.target).length, nu = ks.filter(k => !k.unit || k.unit === '[unit]').length, nl = ks.filter(k => !k.lever).length;
        if (nb) gap.push(`${nb} KPI tiada garis dasar 2026`); if (nt) gap.push(`${nt} KPI tiada sasaran 2027`); if (nu) gap.push(`${nu} KPI tiada unit`); if (nl) gap.push(`${nl} KPI tiada metrik produktiviti`);
        if (!i.bahagian) gap.push('Bahagian belum ditetapkan');
        if (!gap.length) return;
        const key = `ks-dq-${i.id}-${gap.join('|')}`; dqKeys.add(key);
        add({ key, type: 'Kualiti data', severity: nt ? 'high' : 'medium', to: `SPPE; ${bh(i)}`, channels: ['In-app'], ref: '#initiative--' + i.id,
          subject: `Lengkapkan Kad Skor ${i.id}: ${gap[0]}${gap.length > 1 ? ` (+${gap.length - 1} lagi)` : ''}`,
          body: `${i.name} (${bh(i)}): ${gap.join('; ')}. Buka program → Aktiviti & KPI → Ubah untuk melengkapkan sebelum laporan S1.` });
      });
      // notis kualiti data yang sudah diselesaikan / digantikan dibuang
      for (let n = N.length - 1; n >= 0; n--) if (/^ks-dq-/.test(N[n].key || '') && !dqKeys.has(N[n].key)) N.splice(n, 1);
      const yr = Math.max(...st().kpis.filter(k => k.activityId).map(k => +k.targetYear || 2027));
      [0, 1, 2, 3].forEach(q => {
        const start = `${yr}-${['01', '04', '07', '10'][q]}-01`, dd = U.days(today, start); if (dd > 30 || dd < -80) return;
        const byB = {}; acts.filter(a => (a.pelan || [])[q]).forEach(a => { const i = S.init(a.initiativeId); if (!i) return; (byB[bh(i)] = byB[bh(i)] || []).push(a.id); });
        Object.entries(byB).forEach(([b, ids]) => add({ key: `ks-plan-${yr}-S${q + 1}-${b}`, type: 'Peringatan', severity: 'info', to: `SPPE; ${b}`, channels: ['In-app'], ref: '#framework--kadskor',
          subject: `S${q + 1} ${yr} ${dd > 0 ? `bermula dalam ${dd} hari` : 'sedang berjalan'}: ${ids.length} aktiviti ${b}`,
          body: `Aktiviti dirancang bagi S${q + 1} ${yr}: ${ids.join(', ')}. Pastikan PIC bersedia melaporkan kemajuan pada akhir suku tahun.` }));
      });
    }
    st().lastAutomation = new Date().toISOString();
    P.S.log('Kitaran automasi', `${created} notifikasi baharu`); P.S.save();
    return created;
  };

  AI.digest = u => {
    const rp = E.reportingPeriod();
    const secs = u.sectorId ? st().sectors.filter(s => s.id === u.sectorId) : st().sectors;
    const inits = st().initiatives.filter(i => secs.some(s => s.id === i.sectorId));
    const risks = inits.map(i => ({ i, r: AI.risk(i) })).sort((a, b) => b.r.risk - a.r.risk).slice(0, 5);
    const wins = inits.map(i => ({ i, s: E.initScore(i) })).filter(x => x.s != null).sort((a, b) => b.s - a.s).slice(0, 3);
    return [`Ringkasan mingguan Halatuju 2035 – ${u.name} (${P.H ? P.H.statusBM(u.role) : u.role})`, `Tempoh laporan ${rp} · pelaksanaan nasional ${U.pct(E.nationalScore(rp))} daripada sasaran`, '',
      'SEKTOR', ...secs.map(s => `• ${s.name}: ${U.pct(E.sectorScore(s))} (${E.ragLabel[E.rag(E.sectorScore(s))]}), risiko ${U.fmt(AI.sectorRisk(s), 0)}`), '',
      '5 RISIKO UTAMA', ...risks.map(x => `• ${x.i.id} – risiko ${x.r.risk}: ${x.r.drivers[0].name}. ${x.r.action}`), '',
      'PENCAPAIAN TERBAIK', ...wins.map(x => `• ${x.i.id} – ${U.pct(x.s)} daripada sasaran`), '',
      `Laporan tertunggak: ${E.missing(rp).filter(k => secs.some(s => s.id === k.sectorId)).length} KPI (tarikh akhir ${U.dt(E.dueDate())})`].join('\n');
  };

  P.AI = AI;
})(window.PULSE);
