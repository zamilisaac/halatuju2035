// PRISMA 2035 · halaman log masuk (replika aliran PRISMA: Microsoft + kod akses)
(async () => {
  // B: skrin peralihan sama seperti ruang kerja (tiada kelipan putih)
  const ke = () => { document.body.insertAdjacentHTML('beforeend', '<div id="hlt-muat" role="status"><div class="b"><img src="assets/img/mpc-logo.png" alt="Perbadanan Produktiviti Malaysia" width="1342" height="558"><div class="bar"><i></i></div><p>Menyediakan ruang kerja anda…</p></div></div>'); setTimeout(() => location.replace('/ruang-kerja/'), 250); };
  const card = document.getElementById('auth'), asal = card.innerHTML, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MS = '<svg viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z"/><path fill="#7fba00" d="M11 1h9v9h-9z"/><path fill="#00a4ef" d="M1 11h9v9H1z"/><path fill="#ffb900" d="M11 11h9v9h-9z"/></svg>';
  // skrin seperti PRISMA js/auth.js › screen()
  const skrin = (tajuk, isi, butang) => {
    card.innerHTML = `<img src="assets/img/mpc-logo.png" alt="Perbadanan Produktiviti Malaysia" class="auth-logo" width="1342" height="558"><h1 id="auth-t" tabindex="-1">${tajuk}</h1>${isi}<div class="auth-act">${butang}</div><p class="auth-f">Hala Tuju 2035 · Pelan Hala Tuju Produktiviti Negara</p>`;
    card.querySelector('h1').focus();
  };
  const kembali = '<button class="btn primary" type="button" data-balik>Log masuk dengan kod akses</button>';
  card.addEventListener('click', e => { if (e.target.closest('[data-balik]')) { card.innerHTML = asal; ikat(); } });

  const info = await Akses.mula();
  // kembali daripada Microsoft
  try {
    const p = await Akses.microsoftKembali();
    if (p) { location.replace('/ruang-kerja/'); return; }
  } catch (e) {
    if (e.status === 403) {
      const got = (e.data && e.data.perananDiterima || []).map(r => `<code>${esc(r)}</code>`).join(' ') || '<i>tiada</i>';
      skrin('Akses belum diberikan', `<p>Anda telah log masuk sebagai <b>${esc(e.data.emel)}</b>, tetapi akaun ini belum dijemput ke ruang kerja.</p><p class="auth-diag">Peranan yang diterima daripada Microsoft: ${got}<br>Peranan yang dikenali: <code>Sekretariat</code>, <code>Pengarah</code>, <code>TKP</code>, <code>KP</code></p><p class="muted">Minta Sekretariat menjemput e-mel ini, kemudian log masuk semula.</p>`, `<button class="btn primary auth-ms" type="button" data-ms>${MS}Log masuk semula</button>` + kembali.replace('primary', ''));
    } else skrin('Log masuk tidak berjaya', `<p>${esc(e.message)}</p><p class="muted">Cuba sekali lagi. Jika masalah berterusan, hubungi Sekretariat.</p>`, kembali);
  }
  // sudah log masuk?
  if (await Akses.saya().catch(() => null)) { location.replace('/ruang-kerja/'); return; }
  // baru log keluar
  try { const t = +localStorage.getItem('p2035-keluar'); if (t && Date.now() - t < 60e3) { localStorage.removeItem('p2035-keluar'); $('msg') && ($('msg').textContent = 'Anda telah log keluar.', $('msg').className = 'msg ok'); } } catch (e) { }

  card.addEventListener('click', e => {
    if (!e.target.closest('#ms, [data-ms]')) return;
    if (info.microsoft) { Akses.microsoftMasuk().catch(err => skrin('Log masuk tidak berjaya', `<p>${esc(err.message)}</p>`, kembali)); return; }
    skrin('Log masuk Microsoft belum diaktifkan', `<p>Halatuju 2035 belum didaftarkan dalam Microsoft Entra ID MPC. Butang ini akan berfungsi sebaik sahaja IT MPC melengkapkan pendaftaran.</p><p class="auth-diag">Diperlukan daripada IT MPC: Tenant ID, Client ID dan App roles <code>HALATUJU2035.Sekretariat</code>, <code>HALATUJU2035.Pengarah</code>, <code>HALATUJU2035.TKP</code>, <code>HALATUJU2035.KP</code></p><p class="muted">Buat masa ini, log masuk dengan kod akses daripada Sekretariat.</p>`, kembali);
  });

  function ikat() {
    const fmt = e => { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); e.target.value = (v.match(/.{1,4}/g) || []).join('-'); };
    // kod demo + peranan
    const fd = $('demof'), msg = $('msg');
    fd.addEventListener('submit', async e => {
      e.preventDefault();
      const kod = fd.kod.value.trim(), per = (fd.querySelector('[name=peranan]:checked') || {}).value, b = fd.querySelector('[type=submit]');
      msg.className = 'msg';
      if (kod.replace(/[^A-Za-z0-9]/g, '').length < 4) { msg.textContent = 'Masukkan kod demo.'; fd.kod.focus(); return; }
      if (!per) { msg.textContent = 'Pilih peranan.'; return; }
      b.disabled = true; b.textContent = 'Menyemak…'; msg.textContent = '';
      try { await Akses.logMasukDemo(kod, per); ke(); }
      catch (err) { msg.textContent = err.message; b.disabled = false; b.textContent = 'Masuk'; }
    });
    // kod jemputan peribadi (e-mel + kod)
    const f = $('kod'), msg2 = $('msg2');
    $('kodakses').addEventListener('input', fmt);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const emel = f.emel.value.trim(), kod = f.kod.value.trim(), b = f.querySelector('[type=submit]');
      if (!emel || !f.emel.checkValidity()) { msg2.textContent = 'Masukkan e-mel yang sah.'; f.emel.focus(); return; }
      if (kod.replace(/-/g, '').length < 12) { msg2.textContent = 'Kod akses mempunyai 12 aksara.'; f.kod.focus(); return; }
      b.disabled = true; msg2.textContent = '';
      try { await Akses.logMasukKod(emel, kod); ke(); }
      catch (err) { msg2.textContent = err.message; b.disabled = false; }
    });
    if (info.mod === 'demo') { const dm = $('demo'); dm.hidden = false; dm.innerHTML = '<p><b>Mod pratonton.</b> Pangkalan data belum disambung. Gunakan kod <code>DEMO-2035-PRSM</code>; semua dalam pelayar ini sahaja.</p>'; }
    else if (!info.kodDemo) { msg.textContent = 'Kod demo belum ditetapkan oleh pentadbir.'; }
  }
  ikat();
})();
