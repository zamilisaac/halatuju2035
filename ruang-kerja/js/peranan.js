/* Halatuju 2035 · penanda peranan dan Utama ikut peranan
   Dipasang oleh tools/salin-prisma.py (bukan sebahagian kod asal aplikasi).
   1. Cip peranan, warna avatar dan garis aksen header mengikut peranan
   2. Salam dan konteks di atas Utama
   3. Blok pertama Utama berbeza bagi Sekretariat, Pengarah, TKP dan KP */
(function (P) {
  const R = {
    SEK: { ringkas: 'Sekretariat', label: 'Sekretariat · Pentadbir', nama: 'Sekretariat', tugas: 'Anda boleh mengurus data, pengguna dan tetapan.' },
    PGR: { ringkas: 'Pengarah', label: 'Pengarah', nama: 'Pengarah', tugas: 'Anda memantau program bahagian anda secara baca sahaja.' },
    TKP: { ringkas: 'TKP', label: 'Timbalan Ketua Pengarah', nama: 'Timbalan Ketua Pengarah', tugas: 'Anda menyemak kemajuan sebelum dikemukakan kepada Ketua Pengarah.' },
    KP: { ringkas: 'KP', label: 'Ketua Pengarah', nama: 'Ketua Pengarah', tugas: 'Anda melihat semua program secara baca sahaja.' }
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kod = () => (P.auth && P.auth.identity && P.auth.identity.halatuju) || null;
  const salam = () => { const h = new Date().getHours(); return h < 12 ? 'Selamat pagi' : h < 14 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'; };
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', check: '<path d="M20 6 9 17l-5-5"/>', flag: '<path d="M4 22V4M4 4h12l-2 4 2 4H4"/>', trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>' };

  /* ---------- data (fungsi enjin aplikasi yang sama dengan halaman Utama) ---------- */
  const data = () => {
    const S = P.S, E = P.E, U = P.U, st = S.state, sc = P.utamaScope ? P.utamaScope() : { inits: E.visibleInits() };
    const ids = new Set(sc.inits.map(i => i.id)), kAll = st.kpis.filter(k => ids.has(k.initiativeId));
    const rp = E.reportingPeriod(), late = U.today() > E.dueDate(rp), miss = E.missing(rp).filter(k => ids.has(k.initiativeId));
    const subs = st.submissions.filter(s => { const k = S.kpi(s.kpiId); return k && ids.has(k.initiativeId); });
    const tak = kAll.filter(k => E.kpiQuality(k).issues.length >= 3);   // definisi sama dengan halaman Utama
    const flag = subs.filter(s => ['Submitted', 'Verified', 'Published', 'Approved'].includes(s.status) && (s.flags || []).some(f => f.level !== 'info'));
    const semak = subs.filter(s => s.status === 'Submitted'), lulus = subs.filter(s => s.status === 'Verified');
    const dinilai = (st.proposals || []).filter(p => p.stage === 'Dinilai'), dicadang = (st.proposals || []).filter(p => p.stage === 'Dicadang');
    const risk = sc.inits.map(i => ({ i, r: (P.AI && P.AI.risk) ? P.AI.risk(i).risk : 0 })).sort((a, b) => b.r - a.r);
    const rag = kAll.reduce((c, k) => (c[E.rag(E.ach(k))]++, c), { green: 0, amber: 0, red: 0, grey: 0 });
    const capai = U.wmean ? U.wmean(sc.inits.map(i => E.initScore(i)), sc.inits.map(i => +i.budget || 1)) : null;
    const budget = U.sum(sc.inits.map(i => +i.budget || 0)), spent = U.sum(sc.inits.map(i => +i.spent || 0));
    return { sc, rp, late, miss, subs, tak, flag, semak, lulus, dinilai, dicadang, risk, rag, capai, budget, spent, kAll, U };
  };

  const kad = (ikon, n, label, sub, href, cls = '') => `<a class="pr-k ${cls}" href="${href}"><span class="pr-ki">${ic(I[ikon])}</span><b>${esc(n)}</b><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</a>`;
  const senarai = (tajuk, rows, kosong) => `<div class="pr-l"><h3>${tajuk}</h3>${rows.length ? `<ol>${rows.join('')}</ol>` : `<p class="pr-e">${esc(kosong)}</p>`}</div>`;
  const pctTxt = (U, v) => v == null || isNaN(v) ? '–' : U.pct(v);

  const BLOK = {
    SEK: d => ({ ayat: `${d.miss.length} laporan KPI tertunggak bagi ${d.rp} dan ${d.tak.length} KPI belum lengkap perlu dibetulkan.`,
      tajuk: 'Operasi hari ini', html: `<div class="pr-g4">${kad('clock', d.miss.length, 'Laporan lewat', `tempoh ${d.rp}${d.late ? ' · melepasi tarikh akhir' : ''}`, '#submissions', d.miss.length ? 'bad' : '')}${kad('list', d.tak.length, 'KPI belum lengkap', 'sasaran, sumber, pemilik atau formula', '#framework--catalogue')}${kad('alert', d.flag.length, 'Data perlu disemak', 'kemas kini dengan amaran', '#submissions', d.flag.length ? 'warn' : '')}${kad('user', '…', 'Pengguna baharu', '7 hari lepas', '#admin--users', 'pr-users')}</div>` }),
    PGR: d => ({ ayat: `${d.sc.inits.length} program dalam pemantauan anda; ${d.rag.red} KPI merah perlu perhatian.`,
      tajuk: `Bahagian saya${d.sc.label && d.sc.label !== 'Semua program' ? ' · ' + esc(d.sc.label) : ''}`, html: `<div class="pr-g4">${kad('flag', d.sc.inits.length, 'Program', d.sc.label === 'Semua program' ? 'bahagian belum ditetapkan · semua program' : d.sc.label, '#initiatives')}${kad('trend', pctTxt(d.U, d.capai), 'Purata pencapaian', 'berbanding sasaran', '#initiatives')}${kad('alert', d.rag.red + d.rag.amber, 'KPI kuning atau merah', `${d.rag.red} merah`, '#earlywarning', d.rag.red ? 'bad' : '')}${kad('check', d.semak.length, 'Menunggu pengesahan', 'kemas kini dihantar', '#submissions', d.semak.length ? 'warn' : '')}</div>
      ${senarai('Program paling memerlukan perhatian', d.risk.slice(0, 5).map(x => `<li><a href="#initiatives--${esc(x.i.id)}"><b>${esc(x.i.id)}</b> ${esc(x.i.name)}</a><span class="pr-r ${x.r >= 70 ? 'bad' : x.r >= 45 ? 'warn' : ''}">risiko ${Math.round(x.r)}</span></li>`), 'Tiada program.')}` }),
    TKP: d => ({ ayat: `${d.semak.length + d.lulus.length} kemas kini dan ${d.dinilai.length} cadangan program menunggu semakan anda sebelum dikemukakan kepada Ketua Pengarah.`,
      tajuk: 'Barisan semakan', html: `<div class="pr-g4">${kad('check', d.semak.length, 'Kemas kini baharu', 'belum disemak', '#submissions', d.semak.length ? 'warn' : '')}${kad('list', d.lulus.length, 'Sedia ke KP', 'disemak, menunggu kelulusan', '#submissions')}${kad('flag', d.dinilai.length, 'Cadangan program', 'dinilai, menunggu keputusan', '#saringan')}${kad('alert', d.flag.length, 'Ada amaran data', 'semak sebelum dikemukakan', '#submissions', d.flag.length ? 'bad' : '')}</div>
      ${senarai('Untuk disemak dahulu', d.semak.concat(d.lulus).slice(0, 6).map(s => { const k = P.S.kpi(s.kpiId) || {}; return `<li><a href="#submissions"><b>${esc(k.id || '')}</b> ${esc(k.name || '')}</a><span class="pr-r ${s.status === 'Submitted' ? 'warn' : ''}">${s.status === 'Submitted' ? 'baharu' : 'sedia ke KP'} · ${esc(s.period)}</span></li>`; }), 'Tiada item menunggu semakan.')}` }),
    KP: d => ({ ayat: `${d.lulus.length} kemas kini menunggu kelulusan anda; ${d.risk.filter(x => x.r >= 70).length} program berisiko tinggi.`,
      tajuk: 'Ringkasan eksekutif', html: `<div class="pr-g3">${kad('trend', pctTxt(d.U, d.capai), 'Pencapaian nasional', `purata ${d.sc.inits.length} program berbanding sasaran`, '#initiatives')}${kad('alert', d.rag.red, 'KPI merah', `${d.rag.amber} lagi kuning`, '#earlywarning', d.rag.red ? 'bad' : '')}${kad('flag', d.budget ? Math.round(d.spent / d.budget * 100) + '%' : '–', 'Perbelanjaan', `RM ${(d.spent / 1e6).toFixed(1)}j daripada RM ${(d.budget / 1e6).toFixed(1)}j`, '#initiatives')}</div>
      <div class="pr-g2">${senarai('5 risiko utama', d.risk.slice(0, 5).map(x => `<li><a href="#initiatives--${esc(x.i.id)}"><b>${esc(x.i.id)}</b> ${esc(x.i.name)}</a><span class="pr-r ${x.r >= 70 ? 'bad' : x.r >= 45 ? 'warn' : ''}">risiko ${Math.round(x.r)}</span></li>`), 'Tiada program.')}
      ${senarai('Menunggu kelulusan anda', d.lulus.slice(0, 5).map(s => { const k = P.S.kpi(s.kpiId) || {}; return `<li><a href="#submissions"><b>${esc(k.id || '')}</b> ${esc(k.name || '')}</a><span class="pr-r">${esc(s.period)}</span></li>`; }).concat(d.dinilai.slice(0, 2).map(p => `<li><a href="#saringan"><b>${esc(p.id)}</b> ${esc(p.name || p.title || 'Cadangan program')}</a><span class="pr-r warn">cadangan</span></li>`)), 'Tiada item menunggu kelulusan.')}</div>` })
  };

  /* ---------- pasang ---------- */
  const header = () => {
    const k = kod(); if (!k) return;
    document.documentElement.dataset.peranan = k;
    const me = document.querySelector('#sidebar .me-b'), box = me && (me.closest('.me-dd') || me);
    if (box && !document.querySelector('#sidebar .pr-chip')) box.insertAdjacentHTML('beforebegin', `<span class="pr-chip" title="Anda log masuk sebagai ${esc(R[k].nama)}" role="status"><i aria-hidden="true"></i><span class="pr-p">${esc(R[k].label)}</span><span class="pr-q" aria-hidden="true">${esc(R[k].ringkas)}</span></span>`);
    const mh = document.querySelector('.me-m .me-h small'); if (mh && !mh.dataset.pr) { mh.dataset.pr = 1; mh.textContent = R[k].nama; }
    document.querySelectorAll('.me-m p, .me-m .small, .me-m small').forEach(el => { if (/Microsoft Entra ID/.test(el.textContent)) el.textContent = 'Log masuk dengan kod demo Halatuju 2035 sebagai ' + R[k].nama + '.'; });
  };
  const utama = () => {
    const k = kod(), v = document.getElementById('view'); if (!k || !v) return;
    const head = v.querySelector('.ut-head'); if (!head || v.querySelector('.pr-blk')) return;
    let d; try { d = data(); } catch (e) { console.warn('blok peranan', e); return; }
    const b = BLOK[k](d), n = (P.auth.identity.name || '').replace(/\s*\(demo\)$/, '');
    head.insertAdjacentHTML('afterend', `<section class="pr-blk" aria-label="${esc(b.tajuk)}">
      <div class="pr-hi"><p class="pr-s">${salam()}, <b>${esc(R[k].nama)}</b>.</p><p>${esc(R[k].tugas)} ${b.ayat}</p></div>
      <div class="pr-c"><h2>${b.tajuk}</h2>${b.html}</div></section>`);
    if (k === 'SEK') fetch('/api/pengguna', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(j => { const el = v.querySelector('.pr-users b'); if (!el) return; el.textContent = j ? j.pengguna.filter(u => Date.now() - u.dicipta < 7 * 864e5).length : '–'; }).catch(() => { });
  };
  const pentadbiran = () => {
    document.querySelectorAll('#view .hint, #view .note, #view p').forEach(el => { if (el.dataset.pr || !/Microsoft Azure|Entra ID|portal\.azure/.test(el.innerHTML)) return; el.dataset.pr = 1;
      el.innerHTML = '<b>Akses Halatuju 2035</b> menggunakan kod demo dan pilihan peranan di halaman log masuk. Peranan: Sekretariat (pentadbir), Pengarah, Timbalan Ketua Pengarah dan Ketua Pengarah.'; });
  };
  let t = null;
  // B: tutup skrin memuat bila aplikasi siap dipaparkan (atau selepas 10 saat sebagai sandaran)
  const siap = () => { const m = document.getElementById('hlt-muat'); if (m && !m.classList.contains('siap')) { m.classList.add('siap'); setTimeout(() => m.remove(), 500); } };
  setTimeout(siap, 10000);
  const jalan = () => { clearTimeout(t); t = setTimeout(() => { header(); utama(); pentadbiran(); if (document.querySelector('#view > *')) siap(); }, 30); };
  new MutationObserver(jalan).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', jalan); jalan();
})(window.PULSE);
