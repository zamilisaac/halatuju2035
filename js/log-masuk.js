// PRISMA 2035 · halaman log masuk (replika aliran PRISMA: Microsoft + kod akses)
(async () => {
  const card = document.getElementById('auth'), asal = card.innerHTML, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MS = '<svg viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z"/><path fill="#7fba00" d="M11 1h9v9h-9z"/><path fill="#00a4ef" d="M1 11h9v9H1z"/><path fill="#ffb900" d="M11 11h9v9h-9z"/></svg>';
  // skrin seperti PRISMA js/auth.js › screen()
  const skrin = (tajuk, isi, butang) => {
    card.innerHTML = `<img src="assets/img/mpc-logo.png" alt="Perbadanan Produktiviti Malaysia" class="auth-logo" width="1342" height="558"><h1 id="auth-t" tabindex="-1">${tajuk}</h1>${isi}<div class="auth-act">${butang}</div><p class="auth-f">PRISMA 2035 · Pelan Hala Tuju Produktiviti Negara</p>`;
    card.querySelector('h1').focus();
  };
  const kembali = '<button class="btn primary" type="button" data-balik>Log masuk dengan kod akses</button>';
  card.addEventListener('click', e => { if (e.target.closest('[data-balik]')) { card.innerHTML = asal; ikat(); } });

  const info = await Akses.mula();
  // kembali daripada Microsoft
  try {
    const p = await Akses.microsoftKembali();
    if (p) { location.replace('ruang-kerja'); return; }
  } catch (e) {
    if (e.status === 403) {
      const got = (e.data && e.data.perananDiterima || []).map(r => `<code>${esc(r)}</code>`).join(' ') || '<i>tiada</i>';
      skrin('Akses belum diberikan', `<p>Anda telah log masuk sebagai <b>${esc(e.data.emel)}</b>, tetapi akaun ini belum dijemput ke PRISMA 2035.</p><p class="auth-diag">Peranan yang diterima daripada Microsoft: ${got}<br>Peranan yang dikenali: <code>Sekretariat</code>, <code>Pengarah</code>, <code>TKP</code>, <code>KP</code></p><p class="muted">Minta Sekretariat menjemput e-mel ini, kemudian log masuk semula.</p>`, `<button class="btn primary auth-ms" type="button" data-ms>${MS}Log masuk semula</button>` + kembali.replace('primary', ''));
    } else skrin('Log masuk tidak berjaya', `<p>${esc(e.message)}</p><p class="muted">Cuba sekali lagi. Jika masalah berterusan, hubungi Sekretariat.</p>`, kembali);
  }
  // sudah log masuk?
  if (await Akses.saya().catch(() => null)) { location.replace('ruang-kerja'); return; }
  // baru log keluar
  try { const t = +localStorage.getItem('p2035-keluar'); if (t && Date.now() - t < 60e3) { localStorage.removeItem('p2035-keluar'); $('msg') && ($('msg').textContent = 'Anda telah log keluar.', $('msg').className = 'msg ok'); } } catch (e) { }

  card.addEventListener('click', e => {
    if (!e.target.closest('#ms, [data-ms]')) return;
    if (info.microsoft) { Akses.microsoftMasuk().catch(err => skrin('Log masuk tidak berjaya', `<p>${esc(err.message)}</p>`, kembali)); return; }
    skrin('Log masuk Microsoft belum diaktifkan', `<p>PRISMA 2035 belum didaftarkan dalam Microsoft Entra ID MPC. Butang ini akan berfungsi sebaik sahaja IT MPC melengkapkan pendaftaran.</p><p class="auth-diag">Diperlukan daripada IT MPC: Tenant ID, Client ID dan App roles <code>PRISMA2035.Sekretariat</code>, <code>PRISMA2035.Pengarah</code>, <code>PRISMA2035.TKP</code>, <code>PRISMA2035.KP</code></p><p class="muted">Buat masa ini, log masuk dengan kod akses daripada Sekretariat.</p>`, kembali);
  });

  function ikat() {
    const f = $('kod'), msg = $('msg');
    $('kodakses').addEventListener('input', e => { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); e.target.value = v.match(/.{1,4}/g) ? v.match(/.{1,4}/g).join('-') : ''; });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const emel = f.emel.value.trim(), kod = f.kod.value.trim(), b = f.querySelector('[type=submit]');
      msg.className = 'msg';
      if (!emel || !f.emel.checkValidity()) { msg.textContent = 'Masukkan e-mel yang sah.'; f.emel.focus(); return; }
      if (kod.replace(/-/g, '').length < 12) { msg.textContent = 'Kod akses mempunyai 12 aksara.'; f.kod.focus(); return; }
      b.disabled = true; b.textContent = 'Menyemak…'; msg.textContent = '';
      try { await Akses.logMasukKod(emel, kod); location.replace('ruang-kerja'); }
      catch (err) { msg.textContent = err.message; b.disabled = false; b.textContent = 'Log masuk dengan kod'; }
    });
    if (info.mod === 'demo') {
      const dm = $('demo'); dm.hidden = false;
      dm.innerHTML = `<p><b>Mod demo.</b> Pangkalan data belum disambung, jadi akaun di bawah hanya wujud dalam pelayar ini. Pilih satu untuk mencuba:</p><ul>${Akses.akaunDemo().map(a => `<li><button type="button" data-e="${esc(a.emel)}" data-k="${esc(a.kod)}"><b>${esc(a.nama)}</b><span>${esc(a.emel)} · ${esc(a.kod)}</span></button></li>`).join('')}</ul>`;
      dm.addEventListener('click', e => { const x = e.target.closest('button[data-e]'); if (!x) return; f.emel.value = x.dataset.e; f.kod.value = x.dataset.k; f.querySelector('[type=submit]').focus(); });
    }
  }
  ikat();
})();
