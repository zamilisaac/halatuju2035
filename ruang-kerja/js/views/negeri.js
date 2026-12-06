/* Halatuju 2035 · Struktur › Negeri (3 Dis 2026)
   ---------------------------------------------------------------------
   Tab pertama Struktur. Pejabat MPC → negeri → Teras → Agenda → Program.
   Keterlihatan ikut log masuk: Pegawai Negeri hanya melihat negeri di bawah
   pejabatnya (Office.SRO → Johor, Melaka) atau negerinya (State.JHR).
   Pentadbir, Sekretariat, KP/KSU, Pengarah dan Pemerhati melihat semua negeri.
   Tab Teras & Agensi kekal pandangan nasional untuk semua.
   --------------------------------------------------------------------- */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, C = P.CONFIG, V = P.V;
  const esc = U.esc, FW = C.FRAMEWORK;
  const sName = code => (C.STATES.find(x => x[0] === code) || [, code])[1];
  const RAG = { green: ['Di landasan', 'green'], amber: ['Perlu perhatian', 'amber'], red: ['Ketinggalan', 'red'], grey: ['Tiada data', 'grey'] };

  // ringkasan satu kumpulan program bagi tempoh laporan semasa
  const stats = ins => {
    const rp = E.reportingPeriod(), ids = new Set(ins.map(i => i.id));
    const ks = S.state.kpis.filter(k => ids.has(k.initiativeId)), due = ks.filter(k => k.startPeriod <= rp && k.endPeriod >= rp);
    const miss = E.missing(rp).filter(k => ids.has(k.initiativeId));
    const rag = ks.map(k => E.rag(E.ach(k)));
    return { n: ins.length, k: ks.length, due: due.length, recv: due.length - miss.length, miss: miss.length, red: rag.filter(r => r === 'red').length, amber: rag.filter(r => r === 'amber').length,
      score: U.wmean(ins.map(i => E.initScore(i)), ins.map(i => +i.budget || 1)) };
  };

  V.negeri = {
    title: 'Negeri',
    render(param) {
      const u = S.user() || {}, vis = E.visibleStates(u), all = E.visibleInits(), rp = E.reportingPeriod(), late = U.today() > E.dueDate(rp);
      const pej = (C.PEJABAT || []).map(([id, n, ns]) => [id, n, ns.filter(s => vis.includes(s))]).filter(p => p[2].length);
      if (!pej.length) return H.empty('Tiada negeri ditetapkan untuk akaun anda. Hubungi Pentadbir untuk peranan Office.&lt;pejabat&gt; atau State.&lt;negeri&gt;.');
      const inState = code => all.filter(i => E.statesOf(i).includes(code));
      const code = param && vis.includes(param) ? param : param ? null : (pej.flatMap(p => p[2]).find(s => inState(s).length) || pej[0][2][0]);
      if (!code) return H.empty(`Negeri ${esc(sName(param))} di luar skop pejabat anda.`);
      const myPej = E.pejabatOf(code), ins = inState(code), st = stats(ins), mine = u.role === 'State';

      const head = `<div class="ng-head"><div><h1>Negeri</h1><p class="muted">${mine
        ? `Negeri di bawah <b>${esc(u.office ? (E.pejabat(u.office) || [, u.office])[1] : sName(u.state))}</b>. Pandangan nasional semua program ada di <a href="#teras">Teras &amp; Agensi</a>.`
        : 'Semua pejabat MPC dan 14 negeri. Pegawai pejabat hanya melihat negeri di bawah pejabat mereka.'}</p></div></div>`;

      const pejH = `<section class="ng-pej" aria-label="Pejabat MPC">${pej.map(([id, n, ns]) => { const s = stats(all.filter(i => E.statesOf(i).some(x => ns.includes(x))));
        return `<div class="ng-p ${myPej && myPej[0] === id ? 'on' : ''}"><div class="ng-ph"><b>${esc(n)}</b><span class="small muted">${s.n} program</span></div>
          <div class="ng-ns">${ns.map(x => { const c = inState(x).length; return `<a href="#negeri--${x}" class="ng-n ${x === code ? 'on' : ''}" ${x === code ? 'aria-current="page"' : ''}>${esc(sName(x))}<em>${c}</em></a>`; }).join('')}</div></div>`; }).join('')}</section>`;

      const tiles = [['Program', st.n, 'dilaksanakan di negeri ini'], ['Laporan diterima', st.due ? `${st.recv}/${st.due}` : '–', `KPI wajib lapor ${rp}`],
        [late ? 'Lewat' : 'Belum dihantar', st.miss, `tarikh akhir ${U.dt(E.dueDate(rp))}`, st.miss ? (late ? 'bad' : 'warn') : ''],
        ['Perlu perhatian', st.red + st.amber, `KPI kuning / merah (${st.red} merah)`, st.red ? 'bad' : st.amber ? 'warn' : ''], ['Pencapaian', st.score == null ? '–' : U.pct(st.score), 'purata KPI berbanding sasaran']];
      const neg = `<section class="ng-sel" id="ng-sel"><div class="ng-sh"><div><span class="eyebrow">${esc(myPej ? myPej[1] : '')}</span><h2>${esc(sName(code))}</h2></div>
          ${E.profile(code) ? `<span class="small muted">Kluster ${E.profile(code).c} · produktiviti RM${U.fmt(E.profile(code).lp, 0)} sepekerja</span>` : ''}</div>
        <div class="ng-mg">${mapShell(code)}<aside class="ng-side" aria-label="Ringkasan ${esc(sName(code))}">${tiles.map(([l, v, s, c], k) => { const bar = k === 1 && st.due ? st.recv / st.due : k === 4 && st.score != null ? Math.max(0, Math.min(1, st.score / 100)) : null;
          return `<div class="ng-k ng-k${k} ${c || ''}"><span>${l}</span><b>${v}</b><small>${s}</small>${bar != null ? `<i class="ng-bar"><i style="width:${Math.round(bar * 100)}%"></i></i>` : ''}</div>`; }).join('')}</aside></div></section>`;

      if (!ins.length) return head + pejH + neg + H.empty(`Belum ada program ditag ke ${esc(sName(code))}. Tag negeri pada setiap program (medan Negeri) supaya ia dipaparkan di sini.`);

      // Teras → Agenda → Program
      const prow = i => { const sc = E.initScore(i), r = E.rag(sc), ks = E.kpisOf(i.id), dueK = ks.filter(k => k.startPeriod <= rp && k.endPeriod >= rp), ms = dueK.filter(k => ['Missing', 'Returned'].includes(E.subStatus(k, rp))).length;
        return `<a class="ng-r ${E.ownsInit(u, i) && mine ? 'mine' : ''}" href="#initiative--${i.id}"><span class="ps-code">${esc(i.id)}</span><span class="ng-rn">${esc(i.name)}<small class="muted">${esc(E.leadOf(i) || i.bahagian || '')}${E.statesOf(i).length > 1 ? ' · juga di ' + E.statesOf(i).filter(x => x !== code).join(', ') : ''}</small></span>
          <span class="ng-rk small">${dueK.length ? `${dueK.length - ms}/${dueK.length} lapor` : '–'}</span><b class="ng-rs">${sc == null ? '–' : U.pct(sc)}</b><span class="pill ${RAG[r][1]}">${RAG[r][0]}</span></a>`; };
      const used = new Set();
      const teras = FW.pemacu.map(p => {
        const pIns = ins.filter(i => E.pemacuOf(i).includes(p.id)); pIns.forEach(i => used.add(i.id));
        // setiap program disenaraikan sekali bagi teras ini: di bawah agenda pertamanya yang tergolong dalam teras ini
        const agOf = i => E.agendasOf(i).find(a => E.agenda(a)?.pemacu === p.id);
        const ags = p.agenda.map(([ac, an]) => [ac, an, pIns.filter(i => agOf(i) === ac)]).filter(a => a[2].length);
        const s = stats(pIns), empty = p.agenda.length - ags.length;
        return `<section class="card ng-t" style="--pc:${p.color}"><div class="ng-th"><span class="pm-id sm">${p.id}</span><b>${esc(p.name)}</b><span class="small muted">${s.n} program · ${s.score == null ? '–' : U.pct(s.score)}</span></div>
          ${ags.length ? ags.map(([ac, an, xs]) => `<div class="ng-a"><div class="ng-ah"><span class="ps-code">${ac}</span><span>${esc(an)}</span><span class="small muted">${xs.length} program</span></div><div class="ng-rows">${xs.map(prow).join('')}</div></div>`).join('')
            : '<p class="small muted ng-none">Tiada program teras ini di negeri ini.</p>'}
          ${ags.length && empty ? `<p class="small muted ng-none">${empty} agenda lain tiada program di ${esc(sName(code))}.</p>` : ''}</section>`; }).join('');
      const rest = ins.filter(i => !used.has(i.id));
      return head + pejH + neg + `<h2 class="ng-h2">Teras, agenda dan program di ${esc(sName(code))}</h2>` + teras
        + (rest.length ? `<section class="card ng-t" style="--pc:#9ca3af"><div class="ng-th"><b>Belum dipautkan kepada teras</b><span class="small muted">${rest.length} program</span></div><div class="ng-rows">${rest.map(prow).join('')}</div></section>` : '');
    }
  };
  // klik negeri → terus ke peta & panel ringkasan negeri itu
  V.negeri.after = param => { drawMap(); const el = param && document.getElementById('ng-sel'); if (el) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  P.negeriStats = stats;

  /* ---------- peta daerah: lokasi program di negeri dipilih ----------
     Sempadan: data/daerah.json (DOSM, data.gov.my – dimuat sekali bila perlu). KL & Perlis ikut kawasan Parlimen.
     Lokasi program: init.lokasi = [{ s: 'JHR', d: 'Muar' }, …] – ditetapkan melalui butang "Tetapkan lokasi".
     Data demo tanpa lokasi: lokasi CONTOH dikira (tidak disimpan) dan ditanda jelas. */
  let GEO = null;
  P.loadDaerah = () => GEO || (GEO = fetch('data/daerah.json').then(r => { if (!r.ok) throw new Error('peta ' + r.status); return r.json(); }).catch(e => { GEO = null; throw e; }));
  const hash = t => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // lokasi program dalam negeri ini: sebenar (init.lokasi) atau contoh (data demo sahaja)
  const locsOf = (i, code, geo) => {
    const real = (i.lokasi || []).filter(l => l && l.s === code && geo.daerah.some(d => d.n === l.d));
    if (real.length || !S.state.demo) return real.map(l => ({ ...l, contoh: false }));
    const ds = geo.daerah; return ds.length ? [{ s: code, d: ds[hash(i.id + code) % ds.length].n, contoh: true }] : [];
  };
  const mapShell = code => `<section class="card ng-map" id="ng-map" data-state="${code}"><div class="card-h"><h3>Peta lokasi program</h3><span class="small muted ng-map-x"></span></div>
    <div class="card-b"><div class="ng-map-b"><p class="muted">Memuat peta…</p></div></div></section>`;
  const RAGC = { green: '#16a34a', amber: '#d97706', red: '#dc2626', grey: '#9ca3af' };
  const shade = (n, max) => !n ? "#eef0f3" : `color-mix(in srgb, #6d28d9 ${Math.round(14 + 34 * n / Math.max(1, max))}%, #ffffff)`;
  async function drawMap() {
    const box = document.getElementById('ng-map'); if (!box) return;
    const code = box.dataset.state, body = box.querySelector('.ng-map-b');
    let data; try { data = await P.loadDaerah(); } catch (e) { body.innerHTML = '<p class="muted">Peta tidak dapat dimuat.</p>'; return; }
    if (!document.body.contains(box)) return;
    const geo = data.states[code]; if (!geo) { body.innerHTML = '<p class="muted">Tiada data sempadan daerah untuk negeri ini.</p>'; return; }
    const u = S.user() || {}, rp = E.reportingPeriod(), ins = E.visibleInits().filter(i => E.statesOf(i).includes(code));
    const placed = [], noLoc = [];
    ins.forEach(i => { const L = locsOf(i, code, geo); if (!L.length) noLoc.push(i); L.forEach(l => placed.push({ i, d: l.d, contoh: l.contoh })); });
    const anyContoh = placed.some(x => x.contoh);
    const byD = {}; placed.forEach(x => { (byD[x.d] = byD[x.d] || []).push(x.i); });
    const max = Math.max(0, ...Object.values(byD).map(l => l.length));
    const r0 = Math.max(9, Math.round(geo.w / 75));
    const pins = []; Object.entries(byD).forEach(([dn, list]) => { const d = geo.daerah.find(x => x.n === dn);
      list.forEach((i, k) => { const ang = k * 2.39996, rad = k ? r0 * 1.15 * Math.sqrt(k) : 0; pins.push({ i, x: d.c[0] + rad * Math.cos(ang), y: d.c[1] + rad * Math.sin(ang), d: dn }); }); });
    const svg = `<svg class="ng-svg" viewBox="0 0 ${geo.w} ${geo.h}" role="img" aria-label="Peta daerah ${esc(sName(code))}: ${placed.length} lokasi program">
      ${geo.daerah.map(d => `<path data-d="${esc(d.n)}" d="${d.d}" fill="${shade((byD[d.n] || []).length, max)}" tabindex="-1"></path>`).join('')}
      ${geo.daerah.filter(d => geo.daerah.length > 1).map(d => `<text x="${d.c[0]}" y="${d.c[1] - r0 * 1.6}" class="ng-lbl" style="font-size:${Math.round(geo.w / 50)}px">${esc(d.n)}</text>`).join('')}
      ${pins.map(p => { const sc = E.initScore(p.i), rg = E.rag(sc); return `<g class="ng-pin" data-p="${esc(p.i.id)}" data-pd="${esc(p.d)}" tabindex="0" role="link" aria-label="${esc(p.i.id)} di ${esc(p.d)}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r0}" fill="${RAGC[rg]}"></circle><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r0 * .38).toFixed(1)}" fill="#fff"></circle></g>`; }).join('')}
    </svg>`;
    const canSet = i => E.canAct('lokasi-set') && E.canTouchInit(i.id);
    body.innerHTML = `<div class="ng-map-wrap">${svg}<div class="ng-tip" role="tooltip" hidden></div></div>
      <div class="ng-leg"><span><i class="lg-dot" style="background:${RAGC.green}"></i>Di landasan</span><span><i class="lg-dot" style="background:${RAGC.amber}"></i>Perlu perhatian</span><span><i class="lg-dot" style="background:${RAGC.red}"></i>Ketinggalan</span><span><i class="lg-dot" style="background:${RAGC.grey}"></i>Tiada data</span>
        <span class="ng-leg-s"><i class="lg-sq" style="background:#eef0f3"></i>tiada program <i class="lg-sq" style="background:${shade(1, 2)}"></i><i class="lg-sq" style="background:${shade(2, 2)}"></i>lebih banyak program</span></div>
      ${anyContoh ? '<p class="ng-contoh">⚠ Lokasi daerah di peta ini ialah <b>CONTOH</b> (data demo). Tetapkan lokasi sebenar melalui butang "Tetapkan lokasi" pada setiap program.</p>' : ''}
      ${noLoc.length ? `<div class="ng-noloc"><b>${noLoc.length} program belum ditetapkan lokasi daerah</b>${noLoc.map(i => `<span class="ng-nl"><a href="#initiative--${esc(i.id)}">${esc(i.id)}</a>${canSet(i) ? ` <button class="btn xs" data-a="lokasi-set" data-id="${esc(i.id)}" data-state="${code}">Tetapkan lokasi</button>` : ''}</span>`).join('')}</div>` : ''}
      ${placed.length && ins.some(canSet) ? `<p class="small muted">Tukar lokasi: ${ins.filter(canSet).slice(0, 12).map(i => `<button class="btn xs ghost" data-a="lokasi-set" data-id="${esc(i.id)}" data-state="${code}">${esc(i.id)}</button>`).join(' ')}</p>` : ''}
      <p class="ng-src">Sempadan: Jabatan Perangkaan Malaysia (DOSM), data terbuka data.gov.my${geo.unit === 'parlimen' ? ' – negeri ini dipecahkan ikut kawasan Parlimen' : ''} – dipermudahkan untuk paparan.</p>`;
    box.querySelector('.ng-map-x').textContent = `${placed.length} lokasi · ${Object.keys(byD).length} ${geo.unit === 'parlimen' ? 'kawasan' : 'daerah'}`;
    // tooltip: daerah & pin
    const wrap = body.querySelector('.ng-map-wrap'), tip = body.querySelector('.ng-tip');
    const dStats = dn => { const list = byD[dn] || [], st = stats(list); return `<b>${esc(dn)}</b><div>${st.n} program${st.n ? ` · laporan ${st.recv}/${st.due} (${rp})` : ''}</div>${st.n ? `<div>${st.miss ? `<span class="c-red">${st.miss} belum dihantar</span> · ` : ''}pencapaian ${st.score == null ? '–' : U.pct(st.score)}</div><div class="ng-tip-l">${list.slice(0, 5).map(i => esc(i.id)).join(', ')}${list.length > 5 ? ' …' : ''}</div>` : ''}`; };
    const pStats = (id, dn) => { const i = S.init(id), sc = E.initScore(i), rg = E.rag(sc), ks = E.kpisOf(i.id).filter(k => k.startPeriod <= rp && k.endPeriod >= rp), ms = ks.filter(k => ['Missing', 'Returned'].includes(E.subStatus(k, rp))).length;
      const t = FW.pemacu.find(p => E.pemacuOf(i).includes(p.id));
      return `<b>${esc(i.id)}</b> <span class="pill ${RAG[rg][1]}">${RAG[rg][0]}</span><div class="ng-tip-n">${esc(i.name)}</div><div>${esc(dn)}${t ? ' · ' + t.id + ' · agenda ' + esc(E.agendasOf(i)[0] || '–') : ''}</div><div>Pencapaian ${sc == null ? '–' : U.pct(sc)} · laporan ${ks.length - ms}/${ks.length}${i.budget ? ' · ' + U.rm(i.budget) : ''}</div><div class="ng-tip-l">Klik untuk butiran program →</div>`; };
    const show = (html, ev, el) => { tip.innerHTML = html; tip.hidden = false; const wr = wrap.getBoundingClientRect(); let x, y;
      if (ev && ev.clientX) { x = ev.clientX - wr.left; y = ev.clientY - wr.top; } else { const r = el.getBoundingClientRect(); x = r.left + r.width / 2 - wr.left; y = r.top - wr.top; }
      const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.left = Math.max(4, Math.min(wr.width - tw - 4, x + 14)) + 'px'; tip.style.top = Math.max(4, y - th - 12 < 0 ? y + 18 : y - th - 12) + 'px'; };
    const hide = () => { tip.hidden = true; wrap.querySelectorAll('.on').forEach(x => x.classList.remove('on')); };
    const at = (ev, el) => { const pin = el.closest('[data-p]'), dp = el.closest('[data-d]'); hide();
      if (pin) { pin.classList.add('on'); show(pStats(pin.dataset.p, pin.dataset.pd), ev, pin); } else if (dp) { dp.classList.add('on'); show(dStats(dp.dataset.d), ev, dp); } };
    wrap.addEventListener('mousemove', ev => at(ev, ev.target)); wrap.addEventListener('mouseleave', hide);
    wrap.addEventListener('focusin', ev => at(null, ev.target)); wrap.addEventListener('focusout', hide);
    wrap.addEventListener('click', ev => { const pin = ev.target.closest('[data-p]'); if (pin) location.hash = '#initiative--' + pin.dataset.p; else at(ev, ev.target); });
    wrap.addEventListener('keydown', ev => { const pin = ev.target.closest('[data-p]'); if (pin && ev.key === 'Enter') location.hash = '#initiative--' + pin.dataset.p; });
  }
  // tetapkan lokasi daerah program (Pentadbir, Sekretariat, Pegawai Negeri bagi program dalam skop)
  P.A['lokasi-set'] = async d => {
    const i = S.init(d.id), code = d.state; if (!i) return;
    let data; try { data = await P.loadDaerah(); } catch (e) { return H.toast('Peta tidak dapat dimuat.'); }
    const geo = data.states[code], cur = new Set((i.lokasi || []).filter(l => l.s === code).map(l => l.d));
    H.modal(`Lokasi ${esc(i.id)} di ${esc(sName(code))}`, `<p class="small muted">${esc(i.name)}</p><p>Tandakan daerah di mana program ini dilaksanakan:</p>
      <div class="ng-dsel">${geo.daerah.map(x => `<label><input type="checkbox" value="${esc(x.n)}" ${cur.has(x.n) ? 'checked' : ''}> ${esc(x.n)}</label>`).join('')}</div>`, [
      { label: 'Batal', cls: 'ghost', on: () => H.close() },
      { label: 'Simpan lokasi', cls: 'primary', on: root => {
        const pick = [...root.querySelectorAll('.ng-dsel input:checked')].map(x => x.value);
        i.lokasi = (i.lokasi || []).filter(l => l.s !== code).concat(pick.map(n => ({ s: code, d: n })));
        if (!E.statesOf(i).includes(code) && pick.length) i.states = E.statesOf(i).concat([code]);
        S.log('Lokasi program ditetapkan', `${i.id} · ${code}: ${pick.join(', ') || '(tiada)'}`); S.save(); H.close(); H.toast('Lokasi disimpan'); P.app.render(); } }]);
  };
})(window.PULSE);
