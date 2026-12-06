/* Halatuju 2035 · Ekstrak Data AI + Penghantaran & Pengesahan workflow */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI;
  const st = () => S.state;
  const V = P.V, A = P.A;
  const X = { cands: [], period: null, text: '', files: [] };

  /* ======================= AI DATA EXTRACTION ======================= */
  let exAuto = false;
  V.extraction = {
    title: 'Ekstrak Data AI',
    after() { if (exAuto || (X.cands && X.cands.length) || X.text) return; exAuto = true; A['ex-sample'](); try { const r = AI.extract(X.text); X.cands = r.cands; X.period = r.period; X.demo = true; } catch (e) { } P.app.render(); },
    render() {
      const kOpts = st().kpis.filter(k => k.initiativeId).map(k => [k.id, `${k.id} · ${k.name}`]);
      return `<div class="page-h"><div><h1>Ekstrak Data AI</h1><p class="muted">Muat naik laporan agensi dalam <b>apa-apa format</b> – PDF, Word, Excel, CSV, imej imbasan (OCR, BM/EN) atau tampal teks/e-mel. AI memetakan nilai kepada KPI, kemudian anda sahkan. ${AI.llmOn() ? '<span class="pill green">LLM disambung</span>' : '<span class="pill grey">Pengekstrak terbina dalam (sambung LLM dalam Pentadbiran untuk ketepatan lebih tinggi)</span>'}</p></div>
        <div class="row"><button class="btn" data-a="tpl-submission">⬇ Templat penghantaran agensi</button></div></div>
      <div class="grid g-1-2">
        ${H.card('1 · Input', `
          <label class="drop"><input type="file" multiple data-change="ex-files" accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,.png,.jpg,.jpeg"><div>📄 Lepas atau pilih fail<br><span class="small muted">PDF · DOCX · XLSX · CSV · TXT · PNG/JPG</span></div></label>
          <div class="small muted" id="ex-flist">${X.files.map(f => U.esc(f)).join(', ')}</div>
          <label class="full"><span class="small">…atau tampal teks laporan / e-mel</span><textarea id="ex-text" rows="9" placeholder="e.g.  S1-I01 progress Q3 2026&#10;S1-I01-K1 Firma disertakan: 245 – bengkel selesai di 3 negeri&#10;Pekerja dilatih 1,820 walaupun kekurangan jurulatih">${U.esc(X.text)}</textarea></label>
          <div class="row"><label class="chk"><input type="checkbox" id="ex-llm" ${AI.llmOn() ? 'checked' : 'disabled'}> Guna LLM</label><button class="btn primary" data-a="ex-run">✨ Ekstrak dengan AI</button><button class="btn ghost" data-a="ex-sample">Muat teks contoh</button></div>`)}
        ${H.card('2 · Semak nilai diekstrak AI', X.cands.length ? `${X.demo ? '<p class="callout small">Contoh: hasil di bawah diekstrak daripada teks laporan contoh di sebelah kiri. Muat naik laporan sebenar untuk menggantikannya.</p>' : ''}
          <p class="small">Tempoh dikesan: <select id="ex-period">${H.opts(U.pRange(P.CONFIG.blueprintStart, E.currentPeriod()).reverse(), X.period)}</select> · ${X.cands.length} nilai dijumpai</p>
          <div class="tbl-wrap"><table class="tbl ex-tbl"><thead><tr><th></th><th>KPI</th><th>Nilai</th><th>Naratif</th><th>Keyakinan</th><th>Kaedah / baris sumber</th></tr></thead><tbody>
          ${X.cands.map((c, n) => `<tr><td><input type="checkbox" class="ex-on" data-n="${n}" ${c.confidence >= 55 ? 'checked' : ''}></td>
            <td><select class="ex-k" data-n="${n}">${H.opts(kOpts, c.kpiId)}</select></td><td><input class="ex-v" data-n="${n}" type="number" step="any" value="${c.value}" style="width:90px"></td>
            <td><input class="ex-nar" data-n="${n}" value="${U.esc(c.narrative)}"></td><td>${H.conf(c.confidence)}</td><td class="small muted">${U.esc(c.method)} · “${U.esc(String(c.line).slice(0, 80))}”</td></tr>`).join('')}
          </tbody></table></div>
          <div class="row mt"><label class="small">Nama fail bukti <input id="ex-evid" value="${U.esc(X.files[0] || '')}"></label><button class="btn primary" data-a="ex-create">Cipta penghantaran → pengesahan</button></div>` : H.empty('Jalankan ekstrak untuk melihat hasil di sini.'))}
      </div>
      ${X.cands.length && X.text ? H.card('Dokumen sumber – baris yang dibaca AI ditanda kuning', `<div class="srcdoc">${X.text.split(/\n/).slice(0, 400).map(l => { const hit = X.cands.find(c => c.line && l.trim() && String(c.line).trim() === l.trim()); return `<div class="${hit ? 'hl' : ''}">${hit ? `<b>${hit.kpiId}</b> ` : ''}${U.esc(l) || '&nbsp;'}</div>`; }).join('')}</div>`) : ''}
      ${(() => { const es = st().extractStats || { n: 0, edited: 0 }; return es.n ? H.card('Ketepatan AI dari masa ke masa', `<p>AI telah mengekstrak <b>${es.n}</b> nilai. <b>${U.pct((1 - es.edited / es.n) * 100)}</b> diterima tanpa pindaan; ${es.edited} dibetulkan oleh pegawai. ${H.tip('Jika peratus diterima rendah, semak format laporan agensi atau sambungkan LLM.')}</p>`) : ''; })()}
      ${H.card('Cara ia berfungsi', `<ol class="small"><li><b>Baca</b> – teks diambil daripada dokumen (lapisan teks PDF, Word, helaian Excel) atau OCR bagi imbasan/foto.</li><li><b>Peta</b> – baris dipadankan dengan ID KPI, atau nama KPI dalam inisiatif yang disebut (padanan kabur); nilai, unit (%, RM, juta/mil) dan tempoh (Q3 2026, Suku 3 2026) dikesan.</li><li><b>Sahkan</b> – setiap nilai melalui pengesahan AI (anomali, lonjakan, semakan naratif berbanding nombor) dan memasuki aliran Hantar → Semak → Lulus.</li><li><b>Agensi</b> juga boleh menggunakan templat CSV – keyakinan 99%, tanpa menaip semula.</li></ol>`)}`;
    }
  };
  A['ex-files'] = async (d, el) => {
    const fs = [...el.files]; if (!fs.length) return;
    H.busy(true, 'Membaca fail dengan AI…'); let text = '';
    try { for (const f of fs) text += `\n--- ${f.name} ---\n` + await AI.readFile(f); X.files = fs.map(f => f.name); X.text = text.trim(); }
    catch (e) { H.toast(e.message, 'err'); }
    H.busy(false); P.app.render();
  };
  A['ex-sample'] = () => {
    const ks = st().kpis.filter(k => k.initiativeId).slice(0, 3); const i = ks[0] && S.init(ks[0].initiativeId);
    X.text = ks.length ? `Laporan Kemajuan ${i.id} – Suku 3 2026\n${ks[0].id} ${ks[0].name}: ${Math.round(ks[0].target * 0.42)} – workshops completed in 3 states, strong uptake\n${ks[1].name} 1,950 despite shortage of trainers and delay in vendor procurement\n${ks[2].name} 6.5% improvement recorded by participating firms` : 'Tambah program dan KPI dahulu.';
    P.app.render();
  };
  A['ex-run'] = async () => {
    X.text = document.getElementById('ex-text').value; if (!X.text.trim()) return H.toast('Tiada untuk diekstrak', 'err');
    H.busy(true, 'AI sedang mengekstrak nilai…');
    try { const r = document.getElementById('ex-llm')?.checked ? await AI.extractLLM(X.text) : AI.extract(X.text); X.cands = r.cands; X.period = r.period; S.log('Ekstrak AI', `${r.cands.length} values from ${X.files.join(', ') || 'pasted text'}`); }
    catch (e) { H.toast('LLM gagal – menggunakan pengekstrak terbina dalam', 'err'); const r = AI.extract(X.text); X.cands = r.cands; X.period = r.period; }
    H.busy(false); if (!X.cands.length) H.toast('Tiada nilai KPI dikenal pasti. Gunakan ID KPI atau templat.', 'err'); P.app.render();
  };
  A['ex-create'] = () => {
    const per = document.getElementById('ex-period').value, ev = document.getElementById('ex-evid').value; let n = 0;
    document.querySelectorAll('.ex-on').forEach(cb => {
      if (!cb.checked) return; const i = cb.dataset.n;
      const sub = { id: U.uid('sub'), kpiId: document.querySelector(`.ex-k[data-n="${i}"]`).value, period: per, value: +document.querySelector(`.ex-v[data-n="${i}"]`).value,
        narrative: document.querySelector(`.ex-nar[data-n="${i}"]`).value, evidence: ev, status: 'Submitted', source: 'AI extraction', createdAt: new Date().toISOString(),
        history: [{ ts: new Date().toISOString(), by: S.user().name, action: 'Dihantar melalui ekstrak AI' }] };
      const k = S.kpi(sub.kpiId); if (!sub.narrative && k) sub.narrative = AI.draftNarrative(k, sub.value, per) + ' [draf AI]';
      const orig = X.cands[i]; const es = st().extractStats = st().extractStats || { n: 0, edited: 0 }; es.n++; if (orig && (orig.kpiId !== sub.kpiId || +orig.value !== +sub.value)) es.edited++;
      Object.assign(sub, AI.validate(sub)); st().submissions.push(sub); n++;
    });
    S.log('Penghantaran dicipta', `${n} daripada ekstrak AI`); S.save(); X.cands = []; H.toast(`${n} penghantaran dicipta dan disahkan`); location.hash = '#submissions';
  };
  A['tpl-submission'] = () => {
    const rp = E.reportingPeriod();
    const rows = [['KPI_ID', 'Initiative_ID', 'Sector_ID', 'KPI_Name', 'Unit', 'Period', 'Value', 'Narrative', 'Evidence']];
    E.visibleInits().forEach(i => E.kpisOf(i.id).forEach(k => rows.push([k.id, i.id, i.sectorId, k.name, k.unit, rp, '', '', ''])));
    U.download(`HALATUJU2035_penghantaran_${rp}.csv`, U.toCSV(rows), 'text/csv');
  };

  /* ======================= SUBMISSIONS & VALIDATION ======================= */
  V.submissions = {
    title: 'Kemas Kini',
    render() {
      const q = P.app.q, rp = E.reportingPeriod();
      const vis = E.visibleSectors().map(s => s.id);
      let subs = st().submissions.filter(s => { const k = S.kpi(s.kpiId); return k && vis.includes(k.sectorId); });
      if (q.status) subs = subs.filter(s => s.status === q.status);
      if (q.sector) subs = subs.filter(s => S.kpi(s.kpiId).sectorId === q.sector);
      // kemas kini program milik pengguna (Pegawai Negeri: negeri & program dipimpin) disusun di atas
      const mineK = k => !!k && !!k.initiativeId && E.isMine(S.init(k.initiativeId) || {});
      subs.sort((a, b) => (mineK(S.kpi(b.kpiId)) - mineK(S.kpi(a.kpiId))) || b.createdAt.localeCompare(a.createdAt));
      const cnt = st => st ? subs.filter(s => s.status === st).length : subs.length;
      const miss = E.missing(rp).filter(k => vis.includes(k.sectorId) && (!q.sector || k.sectorId === q.sector));
      const clean = st().submissions.filter(s => s.status === 'Submitted' && s.confidence >= 80 && !(s.flags || []).some(f => f.level !== 'info')).length;
      return `<div class="page-h"><div><h1>Kemas Kini</h1><p class="muted">Aliran kerja: PM/APM atau Pegawai Negeri mengemas kini → <b>terus dipaparkan</b> (tiada kelulusan). Sekretariat MPC memantau dan bertanya jika perlu. Setiap kemas kini disemak secara automatik untuk kelengkapan, anomali dan konsistensi.</p></div>
        <div class="row"><select data-q="sector">${H.sectorOpts(q.sector)}</select><select data-q="status"><option value="">Semua status</option>${H.opts(['Published', 'Approved', 'Submitted', 'Verified', 'Returned'], q.status)}</select>
        ${E.can('submit') ? '<button class="btn primary" data-a="sub-new">+ Kemas kini baharu</button>' : ''}${E.can('verify') ? `<button class="btn primary" data-a="sub-autoverify">⚡ Semak automatik yang bersih (${clean})</button>` : ''}</div></div>
      <div class="tiles">${H.tile('Diterbitkan', cnt('Published') + cnt('Approved'), 'terus dipaparkan')}${cnt('Submitted') + cnt('Verified') ? H.tile('Rekod lama', cnt('Submitted') + cnt('Verified'), 'aliran semak/lulus lama') : ''}${H.tile('Tertunggak ' + rp, miss.length, 'tarikh akhir ' + U.dt(E.dueDate()), miss.length ? 'b-amber' : '')}</div>
      ${(() => { const bulk = E.can('approve') || E.can('verify');   // aliran semak/lulus lama: hanya jika masih ada peranan kelulusan
        return H.card('Penghantaran', subs.length ? `${bulk ? `<div class="row mb"><button class="btn xs primary" data-a="bulk" data-act="${E.can('verify') ? 'Verified' : 'Approved'}">✓ ${E.can('verify') ? 'Semak' : 'Lulus'} yang ditanda (dengan ulasan)</button></div>` : ''}<div class="tbl-wrap"><table class="tbl sub-tbl"><thead><tr>${bulk ? '<th><span class="sr">Pilih</span></th>' : ''}<th>KPI · program · tempoh</th><th class="r">Nilai</th><th class="r">Suku lepas</th><th>vs sasaran</th><th>Status</th><th>Semakan automatik</th><th>Tindakan</th></tr></thead><tbody>
        ${subs.map(s => { const k = S.kpi(s.kpiId), a = E.achOf(k, s.value, s.period); const pv = E.latest(k, U.pPrev(s.period)); const fl = (s.flags || []).filter(f => f.level !== 'info');
          return `<tr class="${mineK(k) ? 'ut-mine-row' : ''}">${bulk ? `<td>${['Submitted', 'Verified'].includes(s.status) ? `<input type="checkbox" class="bulk-c" value="${s.id}" aria-label="Pilih ${k.id}">` : ''}</td>` : ''}<td class="kcell"><b class="nowrap">${k.id}</b><div class="small">${U.esc(k.name)}</div><div class="small muted nowrap">${k.initiativeId} · ${s.period}${s.source ? ' · ' + U.esc(s.source) : ''}</div></td><td class="r nowrap"><b>${U.fmt(s.value)}</b></td><td class="r small nowrap">${pv ? U.fmt(pv.value) + (pv.value ? `<div class="${s.value >= pv.value ? 'c-green' : 'c-red'}">${s.value >= pv.value ? '+' : ''}${U.pct((s.value - pv.value) / Math.abs(pv.value) * 100)}</div>` : '') : '–'}</td><td class="nowrap">${H.dot(E.rag(a))} ${U.pct(a)}</td><td class="nowrap">${H.status(s.status)}</td>
          <td class="small sub-flags"><div class="sub-conf">Tahap yakin ${H.conf(s.confidence)}</div>${fl.map(f => `<div class="c-amber">⚠ ${U.esc(f.msg)}</div>`).join('') || '<span class="c-green">✓ bersih</span>'}</td>
          <td class="nowrap sub-act"><button class="btn xs" data-a="sub-view" data-id="${s.id}">Lihat</button>${E.can('submit') && s.status !== 'Superseded' && E.canTouchInit(k.initiativeId) ? `<button class="btn xs primary" data-a="sub-new" data-from="${s.id}">Kemas kini</button>` : ''}${s.status === 'Submitted' && E.can('verify') ? `<button class="btn xs" data-a="sub-act" data-act="Verified" data-id="${s.id}">Semak</button>` : ''}${s.status === 'Verified' && E.can('approve') ? `<button class="btn xs primary" data-a="sub-act" data-act="Approved" data-id="${s.id}">Lulus</button>` : ''}${['Submitted', 'Verified'].includes(s.status) && bulk ? `<button class="btn xs danger" data-a="sub-return" data-id="${s.id}">Kembalikan</button>` : ''}${s.status === 'Returned' ? `<button class="btn xs" data-a="sub-new" data-kpi="${s.kpiId}" data-from="${s.id}">Hantar semula</button>` : ''}</td></tr>`; }).join('')}
        </tbody></table></div>` : H.empty('Tiada penghantaran')); })()}
      ${H.card(`Laporan KPI tertunggak – ${rp}`, miss.length ? `<table class="tbl"><thead><tr><th>KPI</th><th>Program</th><th>Pemilik</th><th>Status</th><th></th></tr></thead><tbody>${miss.map(k => `<tr><td>${k.id} · ${U.esc(k.name)}</td><td>${k.initiativeId}</td><td>${U.esc(k.owner)}</td><td>${H.status(E.subStatus(k))}</td><td>${E.can('submit') && E.canTouchInit(k.initiativeId) ? `<button class="btn xs primary" data-a="sub-new" data-kpi="${k.id}">Kemas kini</button>` : ''}<button class="btn xs" data-a="remind" data-id="${k.id}">Peringatan</button></td></tr>`).join('')}</tbody></table>` : H.empty('Semua laporan KPI diterima 🎉'))}`;
    }
  };
  A['sub-new'] = d => {
    const prev = d.from ? st().submissions.find(s => s.id === d.from) : null;
    const kpis = st().kpis.filter(k => k.initiativeId && E.canTouchInit(k.initiativeId));
    H.form(prev ? 'Kemas kini nilai KPI' : 'Kemas kini KPI', [
      { name: 'kpiId', label: 'KPI', type: 'select', options: kpis.map(k => [k.id, `${k.id} · ${k.name}`]), full: true },
      { name: 'period', label: 'Tempoh', type: 'select', options: U.pRange(P.CONFIG.blueprintStart, E.currentPeriod()).reverse() },
      { name: 'value', label: 'Nilai', type: 'number', step: 'any', required: true, help: 'Ikut unit KPI yang dipilih. Nilai negatif hanya untuk KPI peratus (cth. pertumbuhan).' },
      { name: 'narrative', label: 'Naratif (biarkan kosong → draf automatik)', type: 'textarea', full: true, rows: 4 },
      { name: 'evidence', label: 'Bukti (nama fail / pautan)', full: true }],
      prev ? { ...prev } : { kpiId: d.kpi, period: E.reportingPeriod() }, v => {
        const k = S.kpi(v.kpiId);
        // KPI bilangan/RM tidak boleh negatif; KPI peratus (cth. pertumbuhan) boleh
        if (+v.value < 0 && !/%/.test(k.unit || '')) return { field: 'value', error: `Nilai tidak boleh negatif bagi KPI berunit "${k.unit || 'bilangan'}"` };
        if (!E.canTouchInit(k.initiativeId)) return { field: 'kpiId', error: 'KPI ini di luar skop anda (program sendiri / negeri sendiri sahaja)' };
        // Tiada kelulusan (keputusan pemilik 3 Dis 2026): kemas kini terus dipaparkan; Sekretariat memantau
        const sub = { id: U.uid('sub'), ...v, value: +v.value, status: 'Published', source: 'Portal', createdAt: new Date().toISOString(), by: S.user().name, history: [{ ts: new Date().toISOString(), by: S.user().name, action: (prev ? 'Dihantar semula' : 'Dihantar') + ' – terus dipaparkan (tiada kelulusan)' }] };
        if (!sub.narrative) sub.narrative = AI.draftNarrative(k, sub.value, sub.period) + ' [draf automatik]';
        if (prev) prev.status = 'Superseded';
        Object.assign(sub, AI.validate(sub)); st().submissions.push(sub); approve(sub);
        S.log('Kemas kini diterbitkan', `${sub.kpiId} ${sub.period} = ${sub.value}`); S.save();
        H.toast(`Dihantar · tahap yakin ${sub.confidence}%${sub.flags.length ? ' · ' + sub.flags.length + ' isyarat' : ''}`); P.app.render();
      });
  };
  A['sub-view'] = d => {
    const s = st().submissions.find(x => x.id === d.id), k = S.kpi(s.kpiId);
    H.modal(`Penghantaran ${k.id} · ${s.period}`, `<p><b>${U.esc(k.name)}</b> (${k.initiativeId})</p>
      <table class="tbl"><tbody><tr><td>Nilai</td><td>${U.fmt(s.value)} ${U.esc(k.unit)}</td></tr><tr><td>Dirancang</td><td>${U.fmt(E.planned(k, s.period))} → ${U.pct(E.achOf(k, s.value, s.period))} daripada sasaran</td></tr><tr><td>Naratif</td><td>${U.esc(s.narrative)}</td></tr><tr><td>Bukti</td><td>${U.esc(s.evidence || '—')}</td></tr><tr><td>Tahap yakin</td><td>${H.conf(s.confidence)}</td></tr><tr><td>Tema</td><td>${AI.themes(s.narrative).map(t => `<span class="tag">${t}</span>`).join(' ') || '–'}</td></tr></tbody></table>
      <h4>Isyarat pengesahan AI</h4><ul>${(s.flags || []).map(f => `<li class="${f.level === 'info' ? '' : 'c-amber'}">${f.level.toUpperCase()}: ${U.esc(f.msg)}</li>`).join('') || '<li class="c-green">Tiada isu dijumpai</li>'}</ul>
      <h4>Sejarah</h4><ul class="small">${(s.history || []).map(h => `<li>${U.dtt(h.ts)} · ${U.esc(h.by)} · ${U.esc(h.action)}${h.comment ? ' – ' + U.esc(h.comment) : ''}</li>`).join('')}</ul>`);
  };
  const approve = (s, by) => {
    const k = S.kpi(s.kpiId);
    k.actuals = k.actuals.filter(a => a.period !== s.period);
    k.actuals.push({ period: s.period, value: +s.value, narrative: s.narrative, approvedAt: new Date().toISOString(), source: s.source, subId: s.id });
    k.actuals.sort((a, b) => a.period.localeCompare(b.period));
  };
  const doAct = d => {
    const s = st().submissions.find(x => x.id === d.id), k = S.kpi(s.kpiId);
    // simpan keadaan sebelum untuk butang "Batal"
    const before = { status: s.status, hist: s.history.length, actuals: JSON.parse(JSON.stringify(k.actuals || [])) };
    s.status = d.act;
    s.history.push({ ts: new Date().toISOString(), by: S.user().name, action: d.act });
    if (d.act === 'Approved') approve(s);
    S.log('Penghantaran ' + H.statusBM(d.act), `${s.kpiId} ${s.period}`); S.save(); P.app.render();
    H.toast(`✓ ${s.kpiId} ${H.statusBM(d.act).toLowerCase()}`, 'ok', { label: 'Batal', on: () => {
      s.status = before.status; s.history.length = before.hist; k.actuals = before.actuals;
      S.log('Tindakan dibatalkan', `${s.kpiId} ${s.period}: ${H.statusBM(d.act)} → ${H.statusBM(before.status)}`); S.save(); P.app.render(); H.toast('Dibatalkan – status dipulihkan');
    } });
  };
  // Lulus: tunjuk apa yang akan diterbitkan dan minta pengesahan dahulu
  A['sub-act'] = d => {
    if (d.act !== 'Approved') return doAct(d);
    const s = st().submissions.find(x => x.id === d.id), k = S.kpi(s.kpiId), prev = E.actualAt(k, s.period);
    H.modal('Sahkan kelulusan', `<p>Anda akan meluluskan laporan berikut. Nilai ini akan <b>diterbitkan di papan pemuka</b> dan digunakan dalam laporan rasmi.</p>
      <dl class="kv"><dt>KPI</dt><dd><b>${U.esc(k.id)}</b> · ${U.esc(k.name)}</dd><dt>Tempoh</dt><dd>${U.esc(s.period)}</dd>
      <dt>Nilai</dt><dd><b>${U.fmt(+s.value, 2)} ${U.esc(k.unit || '')}</b>${prev ? ` <span class="small muted">(nilai sedia ada: ${U.fmt(prev.value, 2)} – akan diganti)</span>` : ''}</dd>
      <dt>Tahap yakin</dt><dd>${s.confidence ?? '–'}%${(s.flags || []).filter(f => f.level !== 'info').length ? ` · <span class="c-amber">${(s.flags || []).filter(f => f.level !== 'info').length} perkara perlu disemak</span>` : ''}</dd></dl>`,
      [{ label: 'Batal', cls: 'ghost', on: H.close }, { label: '✓ Luluskan', cls: 'primary', on: () => { H.close(); doAct(d); } }]);
  };
  A['sub-return'] = d => H.form('Kembalikan untuk pembetulan', [{ name: 'comment', label: 'Sebab / arahan kepada pemilik', type: 'textarea', full: true, required: true }], {}, v => {
    const s = st().submissions.find(x => x.id === d.id); s.status = 'Returned';
    s.history.push({ ts: new Date().toISOString(), by: S.user().name, action: 'Returned', comment: v.comment });
    const k = S.kpi(s.kpiId), i = S.init(k.initiativeId);
    st().notifications.unshift({ id: U.uid('n'), key: 'ret-' + s.id, type: 'Dikembalikan', severity: 'medium', to: i.owner, toEmail: i.ownerEmail, subject: `Penghantaran dikembalikan: ${s.kpiId} (${s.period})`, body: v.comment, ref: '#submissions', createdAt: new Date().toISOString(), read: false, channels: ['In-app', 'Email'] });
    S.log('Penghantaran dikembalikan', s.kpiId); S.save(); P.app.render();
  });
  A.bulk = d => {
    const ids = [...document.querySelectorAll('.bulk-c:checked')].map(x => x.value); if (!ids.length) return H.toast('Tandakan sekurang-kurangnya satu penghantaran', 'err');
    H.form(`${H.statusBM(d.act)} ${ids.length} penghantaran`, [{ name: 'comment', label: 'Ulasan (akan direkod dalam sejarah)', type: 'textarea', full: true }], {}, v => {
      ids.forEach(id => { const s = st().submissions.find(x => x.id === id); if (!s) return; if (d.act === 'Approved' && s.status !== 'Verified') return;
        s.status = d.act; s.history.push({ ts: new Date().toISOString(), by: S.user().name, action: d.act, comment: v.comment }); if (d.act === 'Approved') approve(s); });
      S.log('Tindakan pukal', `${H.statusBM(d.act)}: ${ids.length}`); S.save(); H.toast('Selesai'); P.app.render();
    });
  };
  A['sub-autoverify'] = () => {
    let n = 0;
    st().submissions.filter(s => s.status === 'Submitted' && s.confidence >= 80 && !(s.flags || []).some(f => f.level !== 'info')).forEach(s => {
      s.status = 'Verified'; s.history.push({ ts: new Date().toISOString(), by: 'Semakan automatik', action: 'Disemak (lulus semakan automatik)' }); n++;
    });
    S.log('Semakan automatik AI', n + ' penghantaran'); S.save(); H.toast(`${n} penghantaran bersih disemak secara automatik`); P.app.render();
  };
  A.remind = d => {
    const k = S.kpi(d.id), i = S.init(k.initiativeId);
    st().notifications.unshift({ id: U.uid('n'), key: 'man-' + U.uid(), type: 'Peringatan', severity: 'info', to: i.owner, toEmail: i.ownerEmail, subject: `Peringatan: sila hantar ${k.id} bagi ${E.reportingPeriod()}`, body: `${k.name} – tarikh akhir ${U.dt(E.dueDate())}`, ref: '#submissions', createdAt: new Date().toISOString(), read: false, channels: ['In-app', 'Email'] });
    S.log('Peringatan manual', k.id); S.save(); H.toast('Peringatan dihantar'); P.app.render();
  };
})(window.PULSE);
