/* Halatuju 2035 · kemasan ruang kerja (D dan E)
   Dipasang oleh tools/salin-prisma.py. Tiada perubahan pada kod asal aplikasi.
   - lencana teras: T1/T2/T3 → Teras 1/2/3
   - keadaan kosong yang jelas, panel "Tiada akses"
   - jalur ralat sambungan dengan butang Cuba lagi
   - mod gelap (diingati dalam pelayar ini)
   - kepala surat MPC semasa mencetak */
(function (P) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const route = () => { const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'dashboard'; const [r, ...x] = h.includes('--') ? h.split('--') : h.split('/'); return [r, x.join('--')]; };

  /* ---- mod gelap ---- */
  const TEMA = 'hlt-tema';
  const setTema = t => { document.documentElement.dataset.tema = t; try { localStorage.setItem(TEMA, t); } catch (e) { } };
  try { if (localStorage.getItem(TEMA) === 'gelap') document.documentElement.dataset.tema = 'gelap'; } catch (e) { }
  document.addEventListener('click', e => { const b = e.target.closest('[data-hlt="tema"]'); if (!b) return; e.preventDefault(); setTema(document.documentElement.dataset.tema === 'gelap' ? 'cerah' : 'gelap'); b.querySelector('span').textContent = document.documentElement.dataset.tema === 'gelap' ? 'Mod cerah' : 'Mod gelap'; });
  const butangTema = () => { const m = document.querySelector('.me-m'); if (!m || m.querySelector('[data-hlt="tema"]')) return;
    const g = document.documentElement.dataset.tema === 'gelap';
    m.insertAdjacentHTML('beforeend', `<button type="button" class="hlt-tema" data-hlt="tema"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><span>${g ? 'Mod cerah' : 'Mod gelap'}</span></button>`); };

  /* ---- breadcrumb ---- */
  const breadcrumb = () => {
    const v = document.getElementById('view'); if (!v || !v.firstElementChild || v.querySelector(':scope > .hlt-bc')) return;
    const [r, sub] = route(); if (r === 'dashboard') return;
    const G = (P.app && (P.app.GROUPS_ALL || P.app.GROUPS)) || [];
    let grp = null, lbl = null; G.forEach(g => g[1].forEach(x => { if (x[0] === r) { grp = g[0]; lbl = x[1]; } }));
    if (r === 'admin') { grp = null; lbl = 'Pentadbiran'; }
    if (!lbl) { const h = v.querySelector('h1'); lbl = h ? h.textContent.trim() : r; }
    const tab = sub ? (v.querySelector('[aria-selected="true"], .tabs .on, .tab.on') || {}).textContent : '';
    const parts = [['#dashboard', 'Utama']].concat(grp ? [[null, grp]] : [], [[sub ? '#' + r : null, lbl]], tab && tab.trim() && tab.trim() !== lbl ? [[null, tab.trim()]] : []);
    v.insertAdjacentHTML('afterbegin', `<nav class="hlt-bc" aria-label="Laluan halaman">${parts.map(([h, t], i) => (i ? '<span aria-hidden="true">›</span>' : '') + (h ? `<a href="${h}">${esc(t)}</a>` : `<span${i === parts.length - 1 ? ' aria-current="page"' : ''}>${esc(t)}</span>`)).join('')}</nav>`);
  };

  /* ---- lencana teras ---- */
  const teras = () => document.querySelectorAll('#view .pm-id').forEach(el => { const m = /^T([1-3])$/.exec(el.textContent.trim()); if (m) { el.textContent = 'Teras ' + m[1]; el.classList.add('hlt-wide'); } });

  /* ---- keadaan kosong dan tiada akses ---- */
  const kosong = () => document.querySelectorAll('#view .empty:not([data-hlt])').forEach(el => {
    el.dataset.hlt = 1;
    if (/tidak tersedia untuk peranan anda/.test(el.textContent)) {
      el.outerHTML = `<section class="hlt-akses" data-hlt="1"><div class="i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div><h2>Tiada akses ke halaman ini</h2><p>${esc(el.textContent)}</p><p class="m">Jika anda memerlukan akses, hubungi Sekretariat.</p><div class="a"><a class="btn primary" href="#dashboard">Kembali ke Utama</a><a class="btn" href="/hubungi">Hubungi Sekretariat</a></div></section>`;
      return;
    }
    el.classList.add('hlt-kosong'); el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h18v13H3z"/><path d="M3 7l3-4h12l3 4M9 12h6"/></svg>');
  });

  /* ---- ralat sambungan ---- */
  const jalurRalat = () => {
    const b = document.getElementById('sync-badge'), off = navigator.onLine === false, err = b && b.dataset.s === 'error';
    let j = document.getElementById('hlt-ralat');
    if (!(off || err)) { if (j) j.remove(); return; }
    const msg = off ? 'Tiada sambungan internet. Perubahan anda belum disimpan ke pelayan.' : 'Data tidak dapat disimpan ke pelayan. Perubahan anda masih dalam pelayar ini.';
    if (!j) { document.body.insertAdjacentHTML('beforeend', '<div id="hlt-ralat" role="alert"><span></span><button type="button" class="btn sm">Cuba lagi</button></div>'); j = document.getElementById('hlt-ralat');
      j.querySelector('button').onclick = async () => { j.querySelector('button').disabled = true; try { P.S && P.S.save && await P.S.save(); } catch (e) { } setTimeout(() => { j.querySelector('button').disabled = false; jalurRalat(); }, 1500); }; }
    j.querySelector('span').textContent = msg;
  };
  addEventListener('online', jalurRalat); addEventListener('offline', jalurRalat);

  /* ---- kepala surat untuk cetakan ---- */
  const cetak = () => { if (document.getElementById('hlt-cetak')) return; const u = (P.auth && P.auth.identity) || {};
    document.body.insertAdjacentHTML('afterbegin', `<div id="hlt-cetak" aria-hidden="true"><img src="/assets/img/mpc-logo.png" alt=""><div><b>Halatuju 2035 · Pelan Hala Tuju Produktiviti Negara</b><span>Perbadanan Produktiviti Malaysia · Dicetak ${new Date().toLocaleString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}${u.name ? ' oleh ' + esc(u.name) : ''}</span></div><em>DOKUMEN DALAMAN</em></div>`); };

  let t = null;
  const jalan = () => { clearTimeout(t); t = setTimeout(() => { butangTema(); teras(); kosong(); jalurRalat(); cetak(); }, 40); };
  new MutationObserver(jalan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-s'] });
  addEventListener('hashchange', jalan); jalan();
})(window.PULSE);
