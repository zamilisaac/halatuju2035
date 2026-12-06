// PRISMA 2035 · ruang kerja mengikut peranan (Sekretariat, Pengarah, TKP, KP)
(async () => {
  const rk = document.getElementById('rk');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tarikh = t => t ? new Date(t).toLocaleString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Belum pernah';
  const rm = n => 'RM' + Math.round(n).toLocaleString('en-US');
  const P = Akses.PERANAN;

  const info = await Akses.mula();
  const saya = await Akses.saya().catch(() => null);
  if (!saya) { location.replace('log-masuk'); return; }

  /* ---------- apa setiap peranan boleh buat ---------- */
  const TUGAS = {
    SEK: [['Jemput dan urus pengguna', 'pengguna', 1], ['Sediakan draf laporan untuk semakan', 'laporan', 0], ['Kemas kini berita dan dokumen portal', '', 0], ['Pantau log aktiviti', 'log', 1]],
    PGR: [['Pantau teras dan agenda bahagian anda', 'ringkasan', 1], ['Semak draf laporan bahagian', 'laporan', 0], ['Sahkan input program bahagian', '', 0]],
    TKP: [['Pantau prestasi merentas teras', 'ringkasan', 1], ['Semak laporan sebelum dikemukakan kepada KP', 'laporan', 0]],
    KP: [['Paparan eksekutif kemajuan nasional', 'ringkasan', 1], ['Luluskan penerbitan laporan', 'laporan', 0]]
  };
  const MATRIKS = [
    ['Lihat ringkasan dan laporan dalaman', ['SEK', 'PGR', 'TKP', 'KP']],
    ['Jemput pengguna, tukar peranan, jana kod akses', ['SEK']],
    ['Sediakan dan muat naik laporan', ['SEK']],
    ['Semak laporan', ['PGR', 'TKP']],
    ['Luluskan penerbitan', ['KP']],
    ['Lihat log aktiviti', ['SEK']]
  ];
  const ALIRAN = [['Draf', 'SEK'], ['Semakan Pengarah', 'PGR'], ['Semakan TKP', 'TKP'], ['Kelulusan KP', 'KP'], ['Terbit', '']];
  const TAB = [['ringkasan', 'Ringkasan'], ['laporan', 'Laporan'], ...(saya.peranan === 'SEK' ? [['pengguna', 'Pengguna'], ['log', 'Log aktiviti']] : []), ['akaun', 'Akaun saya']];

  let K = null;
  try { K = await (await fetch('data/kerangka.json')).json(); } catch (e) { }

  rk.innerHTML = `${info.mod === 'demo' ? '<p class="demo-bar" role="status"><b>Mod demo.</b> Pangkalan data belum disambung. Pengguna dan kod akses hanya disimpan dalam pelayar ini. <button type="button" class="link" data-a="reset">Set semula demo</button></p>' : ''}
  <div class="in rk-top">
    <div><p class="hi">Selamat datang,</p><h1>${esc(saya.nama)}</h1><p class="who"><span class="rp r-${saya.peranan}">${esc(P[saya.peranan])}</span>${saya.bahagian ? `<span>${esc(saya.bahagian)}</span>` : ''}<span>${esc(saya.emel)}</span></p></div>
    <button type="button" class="btn ghost" data-a="keluar">Log keluar</button>
  </div>
  <div class="in rk-grid">
    <nav class="rk-tabs" aria-label="Ruang kerja">${TAB.map(([k, t]) => `<a href="#${k}" data-tab="${k}">${t}</a>`).join('')}</nav>
    <section class="rk-body" id="body" tabindex="-1" aria-live="polite"></section>
  </div>`;
  const body = document.getElementById('body');

  /* ---------- paparan ---------- */
  const V = {
    ringkasan() {
      const T = TUGAS[saya.peranan];
      const ng = K ? K.negeri : [], bawah = ng.filter(s => s.lp < K.purataNasional).length;
      return `<h2>Ringkasan</h2>
      ${K ? `<div class="kf"><div><b>${rm(104556)}</b><span>produktiviti buruh, 2025</span></div><div><b>${rm(K.trajektori.target.at(-1))}</b><span>sasaran 2035</span></div><div><b>${K.pertumbuhan.actual}%</b><span>pertumbuhan setahun (perlu 3.6%)</span></div><div><b>${bawah} / ${ng.length}</b><span>negeri di bawah purata</span></div></div>` : ''}
      <h3>Tugasan anda sebagai ${esc(P[saya.peranan])}</h3>
      <ul class="tasks">${T.map(([t, tab, siap]) => `<li>${siap && tab ? `<a href="#${tab}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}<em class="${siap ? 'ok' : ''}">${siap ? 'Tersedia' : 'Akan datang'}</em></li>`).join('')}</ul>
      ${K ? `<h3>Teras dan agenda</h3><div class="tmini">${K.teras.map((t, i) => `<a href="teras-${i + 1}"><small>Teras ${i + 1} · ${t.agenda.length} agenda</small><b>${esc(t.nama)}</b><span>${t.agenda.reduce((a, g) => a + g.output.length + (g.hasil ? 1 : 0), 0)} KPI · kemajuan dipaparkan selepas data Kad Skor disahkan</span></a>`).join('')}</div>` : ''}`;
    },
    laporan() {
      const i = ALIRAN.findIndex(a => a[1] === saya.peranan);
      return `<h2>Laporan</h2>
      <h3>Aliran kelulusan laporan</h3>
      <ol class="flow">${ALIRAN.map(([t, p], n) => `<li class="${n === i ? 'me' : ''}"><span>${n + 1}</span><b>${t}</b><small>${p ? esc(P[p]) : 'Portal awam'}</small></li>`).join('')}</ol>
      <p class="muted">Langkah yang diserlahkan ialah peranan anda. Aliran semakan dalam talian akan diaktifkan dalam fasa seterusnya.</p>
      <div class="tw"><table class="kpi"><thead><tr><th scope="col">Laporan</th><th scope="col">Versi interaktif</th><th scope="col">Laporan penuh (PDF)</th></tr></thead><tbody>
        <tr><td>Laporan Interim Kajian Kerangka Produktiviti Negara<small>16 Okt 2026</small></td><td data-th="Interaktif"><a href="laporan-interim">Diterbitkan</a></td><td data-th="PDF">Belum dimuat naik</td></tr>
        <tr><td>Pelan Hala Tuju Produktiviti Negara 2035<small>Laporan akhir</small></td><td data-th="Interaktif">Belum</td><td data-th="PDF">Belum dimuat naik</td></tr>
        <tr><td>Laporan Kemajuan Tahunan 2027</td><td data-th="Interaktif">Belum</td><td data-th="PDF">Belum dimuat naik</td></tr>
      </tbody></table></div>`;
    },
    async pengguna() {
      const { pengguna } = await Akses.senarai();
      const bil = r => pengguna.filter(u => u.peranan === r && u.status === 'aktif').length;
      return `<div class="hrow"><h2>Pengguna</h2><button type="button" class="btn red" data-a="jemput-buka">+ Jemput pengguna</button></div>
      <div class="cnts">${Object.keys(P).map(r => `<div><b>${bil(r)}</b><span>${esc(P[r])}</span></div>`).join('')}</div>
      <form class="invite" id="inv" hidden novalidate>
        <h3>Jemput pengguna baharu</h3>
        <div class="f2"><label>Nama penuh<input name="nama" required maxlength="120" autocomplete="off"></label><label>E-mel rasmi<input name="emel" type="email" required autocomplete="off" placeholder="nama@mpc.gov.my"></label>
        <label>Peranan<select name="peranan" required><option value="">Pilih peranan</option>${Object.entries(P).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label><label>Bahagian (pilihan)<input name="bahagian" maxlength="80" autocomplete="off"></label></div>
        <p class="msg" id="inv-msg" role="alert"></p>
        <div class="acts"><button class="btn red" type="submit">Jemput dan jana kod akses</button><button class="btn ghost" type="button" data-a="jemput-tutup">Batal</button></div>
      </form>
      <div id="kodbox"></div>
      <div class="tw"><table class="kpi users"><thead><tr><th scope="col">Pengguna</th><th scope="col">Peranan</th><th scope="col">Status</th><th scope="col">Log masuk akhir</th><th scope="col"><span class="vh">Tindakan</span></th></tr></thead><tbody>
      ${pengguna.map(u => `<tr class="${u.status !== 'aktif' ? 'off' : ''}"><td><b>${esc(u.nama)}</b><small>${esc(u.emel)}${u.bahagian ? ' · ' + esc(u.bahagian) : ''}</small></td>
        <td data-th="Peranan"><select data-a="peranan" data-id="${esc(u.id)}" aria-label="Peranan ${esc(u.nama)}">${Object.entries(P).map(([k, v]) => `<option value="${k}"${k === u.peranan ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></td>
        <td data-th="Status"><span class="st-${u.status}">${u.status === 'aktif' ? 'Aktif' : 'Nyahaktif'}</span></td>
        <td data-th="Log masuk akhir">${tarikh(u.logMasukAkhir)}</td>
        <td class="act"><button type="button" class="btn sm ghost" data-a="kod" data-id="${esc(u.id)}" data-n="${esc(u.nama)}" data-e="${esc(u.emel)}">Kod baharu</button><button type="button" class="btn sm ghost" data-a="status" data-id="${esc(u.id)}" data-s="${u.status === 'aktif' ? 'nyahaktif' : 'aktif'}">${u.status === 'aktif' ? 'Nyahaktifkan' : 'Aktifkan'}</button></td></tr>`).join('')}
      </tbody></table></div>
      <h3>Akses mengikut peranan</h3>
      <div class="tw"><table class="kpi mx"><thead><tr><th scope="col">Tindakan</th>${Object.values(P).map(v => `<th scope="col" class="c">${esc(v)}</th>`).join('')}</tr></thead><tbody>${MATRIKS.map(([t, r]) => `<tr><td>${esc(t)}</td>${Object.keys(P).map(k => `<td class="c" data-th="${esc(P[k])}">${r.includes(k) ? '<span class="yes" aria-label="Ya">&#10003;</span>' : '<span class="no" aria-label="Tidak">&#8211;</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
    async log() {
      const { log } = await Akses.log();
      return `<h2>Log aktiviti</h2>${log.length ? `<ol class="logl">${log.map(l => `<li><time>${tarikh(l.masa)}</time><b>${esc(l.tindakan)}</b><span>${esc(l.pelaku)}${l.sasaran ? ' &#8594; ' + esc(l.sasaran) : ''}</span></li>`).join('')}</ol>` : '<p class="muted">Tiada aktiviti lagi.</p>'}`;
    },
    akaun() {
      return `<h2>Akaun saya</h2><dl class="acc"><dt>Nama</dt><dd>${esc(saya.nama)}</dd><dt>E-mel</dt><dd>${esc(saya.emel)}</dd><dt>Peranan</dt><dd>${esc(P[saya.peranan])}</dd><dt>Bahagian</dt><dd>${esc(saya.bahagian || 'Tidak dinyatakan')}</dd><dt>Kaedah log masuk</dt><dd>${saya.kaedah === 'microsoft' ? 'Microsoft' : saya.kaedah === 'demo' ? 'Kod demo' : 'Kod jemputan'}</dd><dt>Dijemput oleh</dt><dd>${esc(saya.dijemputOleh || '-')}</dd></dl>
      <p class="muted">Sesi tamat selepas 8 jam. Jika kod akses anda bocor, minta Sekretariat menjana kod baharu; kod lama terus tidak sah.</p>`;
    }
  };

  const tunjuk = async () => {
    let tab = location.hash.slice(1); if (!TAB.some(t => t[0] === tab)) tab = 'ringkasan';
    rk.querySelectorAll('[data-tab]').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === tab));
    body.innerHTML = '<p class="loading">Memuatkan&#8230;</p>';
    try { body.innerHTML = await V[tab](); }
    catch (e) { if (e.status === 401) { location.replace('log-masuk'); return; } body.innerHTML = `<p class="msg">${esc(e.message)}</p>`; }
  };
  addEventListener('hashchange', tunjuk);
  tunjuk();

  /* ---------- tindakan ---------- */
  const toast = (t, bad) => { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('p'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.toggle('bad', !!bad); el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3200); };
  const paparKod = (nama, emel, kod, baharu) => {
    const mesej = `Assalamualaikum dan salam sejahtera ${nama},\n\nAnda telah dijemput ke ruang kerja PRISMA 2035.\n\nLaman: ${location.origin}/log-masuk\nE-mel: ${emel}\nKod akses: ${kod}\n\nSila simpan kod ini dengan selamat dan jangan kongsi dengan orang lain.\n\nSekretariat PRISMA 2035`;
    document.getElementById('kodbox').innerHTML = `<div class="kod" role="status"><p><b>${baharu ? 'Pengguna dijemput.' : 'Kod akses baharu dijana.'}</b> Kod ini dipaparkan <b>sekali sahaja</b>. Salin dan hantar kepada ${esc(nama)}.</p>
      <div class="kv"><code>${esc(kod)}</code><button type="button" class="btn sm dark" data-copy="${esc(kod)}">Salin kod</button><button type="button" class="btn sm ghost" data-copy="${esc(mesej)}">Salin mesej jemputan</button><button type="button" class="btn sm ghost" data-a="kod-tutup">Tutup</button></div></div>`;
    document.getElementById('kodbox').scrollIntoView({ block: 'nearest' });
  };
  rk.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]');
    if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast('Disalin'); } catch (x) { toast('Tidak dapat menyalin. Pilih teks dan salin secara manual.', true); } return; }
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a;
    try {
      if (a === 'keluar') { await Akses.keluar(); location.replace('log-masuk'); }
      if (a === 'reset' && confirm('Set semula mod demo? Semua pengguna demo yang dijemput akan dibuang.')) { await Akses.keluar(); Akses.resetDemo(); location.replace('log-masuk'); }
      if (a === 'jemput-buka') { const f = document.getElementById('inv'); f.hidden = false; f.nama.focus(); }
      if (a === 'jemput-tutup') { const f = document.getElementById('inv'); f.reset(); f.hidden = true; }
      if (a === 'kod-tutup') document.getElementById('kodbox').innerHTML = '';
      if (a === 'kod' && confirm(`Jana kod akses baharu untuk ${b.dataset.n}? Kod lama terus tidak sah dan sesi aktif ditamatkan.`)) { const r = await Akses.kodBaru(b.dataset.id); paparKod(b.dataset.n, b.dataset.e, r.kod, false); }
      if (a === 'status') { await Akses.tukarStatus(b.dataset.id, b.dataset.s); toast(b.dataset.s === 'aktif' ? 'Pengguna diaktifkan' : 'Pengguna dinyahaktifkan'); await tunjuk(); }
    } catch (x) { toast(x.message, true); }
  });
  rk.addEventListener('change', async e => {
    const s = e.target.closest('select[data-a="peranan"]'); if (!s) return;
    try { await Akses.tukarPeranan(s.dataset.id, s.value); toast('Peranan dikemas kini'); if (s.dataset.id === saya.id && s.value !== 'SEK') location.reload(); }
    catch (x) { toast(x.message, true); await tunjuk(); }
  });
  rk.addEventListener('submit', async e => {
    if (e.target.id !== 'inv') return;
    e.preventDefault();
    const f = e.target, m = document.getElementById('inv-msg'), b = f.querySelector('[type=submit]');
    const data = { nama: f.nama.value.trim(), emel: f.emel.value.trim(), peranan: f.peranan.value, bahagian: f.bahagian.value.trim() };
    if (!data.nama) { m.textContent = 'Isi nama penuh.'; f.nama.focus(); return; }
    if (!f.emel.checkValidity() || !data.emel) { m.textContent = 'Isi e-mel yang sah.'; f.emel.focus(); return; }
    if (!data.peranan) { m.textContent = 'Pilih peranan.'; f.peranan.focus(); return; }
    b.disabled = true; m.textContent = '';
    try { const r = await Akses.jemput(data); await tunjuk(); paparKod(data.nama, r.pengguna.emel, r.kod, true); }
    catch (x) { m.textContent = x.message; b.disabled = false; }
  });
})();
