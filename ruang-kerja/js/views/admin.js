/* Halatuju 2035 · Pentadbiran
   Tab: Tetapan · Pengguna & peranan · Matriks akses · Data · Jejak audit
   Setiap tab bermula dengan ringkasan berwarna dan "Petua" supaya pentadbir
   tahu apa yang perlu dibuat tanpa membaca manual. */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG, A = P.A, V = P.V;
  const st = () => S.state;
  const sso = () => !!(P.auth && P.auth.identity);
  const placeholder = n => /^\s*\[.*\]\s*$|\[nama\]/i.test(String(n || ''));

  /* ---------- komponen kecil ---------- */
  const hint = (html, kind = '') => `<div class="hint ${kind}"><span class="hint-i" aria-hidden="true">${kind === 'danger' ? '⚠' : kind === 'warn' ? '!' : kind === 'ok' ? '✓' : '💡'}</span><div>${html}</div></div>`;
  const ROLE_CLS = { 'SPPE Admin': 'r-admin', KP: 'r-ksu', Secretariat: 'r-dg', Director: 'r-dir', State: 'r-neg', Viewer: 'r-view' };
  const ROLE_DESC = {
    'SPPE Admin': 'Akses penuh, termasuk Pentadbiran', KP: 'Lihat semua, Excel penuh, baca sahaja',
    Secretariat: 'Lihat semua, pantau kemas kini, hantar peringatan, betulkan data, Excel penuh',
    Director: 'Lihat semua; Utama & Excel ikut Bahagian sendiri, baca sahaja',
    State: 'PIC negeri & PM/APM: kemas kini bulanan program di negeri sendiri dan program yang dipimpin – terus dipaparkan, tiada kelulusan; lihat semua, milik sendiri di atas',
    Viewer: 'Baca sahaja (staf MPC)'
  };
  const AZ_VALUE = { 'SPPE Admin': 'Admin', KP: 'KP', Secretariat: 'Secretariat', Director: 'Director.<Bahagian>', State: 'Office.<pejabat> / State.<negeri> + PM.<ID program>', Viewer: 'Viewer' };
  // data yang dilihat / skop Utama & Excel bagi setiap peranan
  const ROLE_SCOPE = { 'SPPE Admin': ['ok', 'Semua'], KP: ['ok', 'Semua'], Secretariat: ['ok', 'Semua'], Director: ['warn', 'Bahagian sendiri'], State: ['warn', 'Negeri & program dipimpin'], Viewer: ['ok', 'Ringkasan'] };
  const rolePill = r => `<span class="rpill ${ROLE_CLS[r] || ''}">${U.esc(H.statusBM(r))}</span>`;
  const kb = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(2) + ' MB';
  const isToday = ts => ts && U.iso(new Date(ts)) === U.iso(new Date());

  /* ---------- ringkasan di atas semua tab ---------- */
  const summary = () => {
    const users = st().users, ssoU = users.filter(u => u.sso), owners = users.filter(u => !u.sso);
    const blank = owners.filter(u => placeholder(u.name)).length;
    const today = st().audit.filter(a => isToday(a.ts));
    const rem = S.remote;
    const tile = (cls, label, value, sub, tab) => `<a class="sum-t ${cls}" href="#admin--${tab}"><span class="sum-l">${label}</span><b class="sum-v">${value}</b><span class="sum-s">${sub}</span></a>`;
    return `<div class="sum-grid">
      ${rem ? tile('t-green', 'Storan data', 'Pelayan Halatuju 2035', 'Dikongsi semua pengguna', 'data')
            : tile('t-amber', 'Storan data', 'Pelayar ini', 'Data tidak dikongsi dengan pengguna lain', 'data')}
      ${sso() ? tile('t-blue', 'Akaun log masuk', ssoU.length, 'melalui Microsoft Entra ID', 'users')
              : tile('t-grey', 'Log masuk', 'Mod demo', 'Log masuk Microsoft dimatikan', 'users')}
      ${tile(blank ? 't-amber' : 't-green', 'Nama pemilik program', blank ? `${blank} belum diisi` : 'Lengkap', `${owners.length} pemilik dalam data`, 'users')}
      ${tile('t-violet', 'Aktiviti hari ini', today.length, today[0] ? 'Terakhir: ' + U.esc(today[0].action) : 'Tiada aktiviti lagi', 'audit')}
    </div>`;
  };

  /* =========================== TETAPAN =========================== */
  const tabConfig = () => {
    const s = st().settings;
    const fld = (n, l, help, v, attrs = 'type="number" min="0"') => `<label><span>${l}</span><input name="${n}" ${attrs} value="${U.esc(String(v ?? ''))}"><small>${help}</small></label>`;
    const intPill = v => v ? '<span class="spill ok">Ditetapkan</span>' : '<span class="spill off">Tidak disambung</span>';
    return hint('Tetapan ini terpakai kepada <b>semua pengguna</b>. Pratonton di setiap bahagian berubah serta-merta semasa anda menaip, jadi anda nampak kesannya sebelum menyimpan.')
      + `<form class="set-form" data-submit="settings-save" novalidate>
      <section class="card sect s-green"><div class="card-h"><h3>1 · Status warna (RAG)</h3><span class="sect-k">Bila sesuatu jadi hijau, kuning atau merah</span></div><div class="card-b grid-form">
        ${fld('green', 'Ambang hijau (% daripada rancangan)', 'Kemajuan pada atau melebihi nilai ini = <b>Mengikut sasaran</b>.', s.green, 'type="number" min="1" max="100"')}
        ${fld('amber', 'Ambang kuning (%)', 'Dari nilai ini hingga ambang hijau = <b>Berisiko</b>; di bawahnya = <b>Ketinggalan</b>.', s.amber, 'type="number" min="0" max="99"')}
        <div class="full"><div class="rag-prev" id="rag-prev" aria-label="Pratonton ambang warna"></div><p class="field-err" id="err-rag" hidden></p></div>
      </div></section>
      <section class="card sect s-blue"><div class="card-h"><h3>2 · Pelaporan & eskalasi</h3><span class="sect-k">Tarikh akhir, peringatan dan siapa dimaklumkan</span></div><div class="card-b grid-form">
        ${fld('dueDaysAfterQuarter', 'Tarikh akhir laporan (hari selepas suku)', 'Tarikh akhir yang dipaparkan kepada semua agensi.', s.dueDaysAfterQuarter)}
        ${fld('reminderDays', 'Hari peringatan sebelum tarikh akhir', 'Dipisah koma, cth. <code>28,14,7,1</code>.', s.reminderDays.join(','), 'type="text" inputmode="numeric"')}
        ${fld('escalateDirectorDays', 'Eskalasi kepada Pengarah selepas (hari)', 'Hari selepas tarikh akhir sebelum Pengarah agensi dimaklumkan.', s.escalateDirectorDays)}
        ${fld('escalateTopDays', 'Eskalasi kepada KSU/KP selepas (hari)', 'Tahap eskalasi tertinggi. Mesti lebih lewat daripada eskalasi Pengarah.', s.escalateTopDays)}
        <div class="full"><div class="tl-prev" id="tl-prev"></div><p class="field-err" id="err-tl" hidden></p></div>
      </div></section>
      <section class="card sect s-amber"><div class="card-h"><h3>3 · Amaran awal & Pemecut</h3><span class="sect-k">Bila sistem memberi amaran risiko</span></div><div class="card-b grid-form">
        ${fld('riskAlert', 'Amaran risiko program (0–100)', 'Skor risiko pada/atas nilai ini mencetuskan amaran. Lebih rendah = lebih banyak amaran.', s.riskAlert, 'type="number" min="0" max="100"')}
        ${fld('sectorRiskAlert', 'Risiko sektor → cadangan Pemecut', 'Sektor pada/atas nilai ini dicadangkan untuk Pemecut 100 hari.', s.sectorRiskAlert, 'type="number" min="0" max="100"')}
        ${fld('acceleratorDays', 'Tempoh Pemecut (hari)', 'Tempoh pelan pemulihan intensif.', s.acceleratorDays, 'type="number" min="7" max="365"')}
        <div class="full"><div class="risk-prev" id="risk-prev"></div></div>
      </div></section>
      <section class="card sect s-violet"><div class="card-h"><h3>4 · Integrasi (pilihan)</h3><span class="sect-k">Sambungan ke perkhidmatan luar</span></div><div class="card-b grid-form">
        <label class="full"><span>Titik akhir AI (proksi LLM) ${intPill(s.aiEndpoint)}</span><input name="aiEndpoint" type="url" value="${U.esc(s.aiEndpoint)}" placeholder="https://…/api/ai"><small>Kosongkan untuk guna ringkasan terbina dalam (tanpa LLM).</small></label>
        <label class="full"><span>Titik akhir notifikasi (e-mel / Teams) ${intPill(s.notifyEndpoint)}</span><input name="notifyEndpoint" type="url" value="${U.esc(s.notifyEndpoint)}" placeholder="https://…/api/notify"><small>Kosongkan = notifikasi dipaparkan dalam Halatuju 2035 sahaja, tiada e-mel dihantar.</small></label>
        <div class="full">${hint('Kedua-dua sambungan ini <b>belum disediakan</b> untuk pilot. Biarkan kosong melainkan pasukan IT memberikan alamatnya.', 'warn')}</div>
        <div class="full row"><button type="button" class="btn" data-a="ai-test" ${s.aiEndpoint ? '' : 'disabled title="Isi titik akhir AI dahulu"'}>Uji titik akhir AI</button></div>
      </div></section>
      <div class="savebar" id="savebar" hidden><span>● Ada perubahan yang belum disimpan</span><div class="row"><button type="button" class="btn ghost" data-a="settings-reset">Batal</button><button class="btn primary" id="save-btn">Simpan tetapan</button></div></div>
    </form>`;
  };
  const configAfter = () => {
    const f = document.querySelector('.set-form'); if (!f) return;
    const num = n => +f.elements[n].value;
    const draw = () => {
      const g = num('green'), a = num('amber'), errs = [];
      const okRag = g > a && g <= 100 && a >= 0;
      const rp = document.getElementById('rag-prev');
      if (rp) rp.innerHTML = okRag ? `<div class="rag-bar"><span class="rb-r" style="width:${a}%">Ketinggalan<br><small>&lt; ${a}%</small></span><span class="rb-a" style="width:${g - a}%">Berisiko<br><small>${a}–${g - 1}%</small></span><span class="rb-g" style="width:${100 - g}%">Mengikut sasaran<br><small>≥ ${g}%</small></span></div>` : '';
      const er = document.getElementById('err-rag'); er.hidden = okRag; if (!okRag) { er.textContent = 'Ambang hijau mesti lebih tinggi daripada ambang kuning, dan antara 0–100.'; errs.push(1); }
      // garis masa pelaporan
      const rem = String(f.elements.reminderDays.value).split(',').map(x => +x.trim()).filter(x => x > 0).sort((x, y) => y - x);
      const due = U.addDays(U.pEnd(E.reportingPeriod()), num('dueDaysAfterQuarter'));
      const d1 = U.addDays(due, num('escalateDirectorDays')), d2 = U.addDays(due, num('escalateTopDays'));
      const okTl = num('escalateTopDays') > num('escalateDirectorDays') && /^[\d,\s]*$/.test(f.elements.reminderDays.value);
      document.getElementById('tl-prev').innerHTML = `<div class="tl-k">Contoh untuk suku ${E.reportingPeriod()}:</div><ol class="tl">
        ${rem.map(r => `<li class="tl-rem"><b>${U.dt(U.addDays(due, -r))}</b><span>Peringatan (${r} hari sebelum)</span></li>`).join('')}
        <li class="tl-due"><b>${U.dt(due)}</b><span>Tarikh akhir laporan</span></li>
        <li class="tl-e1"><b>${U.dt(d1)}</b><span>Eskalasi ke Pengarah</span></li>
        <li class="tl-e2"><b>${U.dt(d2)}</b><span>Eskalasi ke KSU/KP</span></li></ol>`;
      const et = document.getElementById('err-tl'); et.hidden = okTl; if (!okTl) { et.textContent = 'Eskalasi KSU/KP mesti lebih lewat daripada eskalasi Pengarah, dan hari peringatan hanya nombor dipisah koma.'; errs.push(1); }
      // berapa amaran akan dicetuskan
      const ra = num('riskAlert'), sa = num('sectorRiskAlert');
      const nI = st().initiatives.filter(i => AI.risk(i).risk >= ra).length, nS = st().sectors.filter(x => (AI.sectorRisk(x) || 0) >= sa).length;
      document.getElementById('risk-prev').innerHTML = `<div class="rk"><b class="${nI ? 'c-red' : 'c-green'}">${nI}</b> daripada ${st().initiatives.length} program akan menerima amaran risiko</div><div class="rk"><b class="${nS ? 'c-amber' : 'c-green'}">${nS}</b> daripada ${st().sectors.length} sektor akan dicadangkan untuk Pemecut</div>`;
      document.getElementById('save-btn').disabled = errs.length > 0;
    };
    const init = new FormData(f), dirty = () => [...new FormData(f)].some(([k, v]) => String(init.get(k)) !== String(v));
    f.addEventListener('input', () => { draw(); document.getElementById('savebar').hidden = !dirty(); });
    draw();
  };
  A['settings-reset'] = () => P.app.render();
  A['settings-save'] = (d, f) => {
    const fd = new FormData(f), s = st().settings;
    const g = +fd.get('green'), a = +fd.get('amber');
    if (!(g > a && g <= 100 && a >= 0) || +fd.get('escalateTopDays') <= +fd.get('escalateDirectorDays')) return H.toast('Sila betulkan medan bertanda merah dahulu', 'err');
    const before = JSON.stringify(s);
    ['green', 'amber', 'dueDaysAfterQuarter', 'escalateDirectorDays', 'escalateTopDays', 'riskAlert', 'sectorRiskAlert', 'acceleratorDays'].forEach(k => s[k] = +fd.get(k));
    s.reminderDays = String(fd.get('reminderDays')).split(',').map(x => +x.trim()).filter(n => n > 0);
    s.aiEndpoint = String(fd.get('aiEndpoint') || '').trim(); s.notifyEndpoint = String(fd.get('notifyEndpoint') || '').trim();
    const changed = Object.keys(s).filter(k => JSON.stringify(JSON.parse(before)[k]) !== JSON.stringify(s[k]));
    S.log('Tetapan dikemas kini', changed.join(', ') || 'tiada perubahan'); S.save(); H.toast('Tetapan disimpan'); P.app.render();
  };
  A['ai-test'] = async () => {
    if (!st().settings.aiEndpoint) return H.toast('Isi titik akhir AI dahulu', 'err');
    try { const t = await AI.llm('Balas dengan OK.', 'ping'); H.toast('Titik akhir AI OK: ' + U.esc(t.slice(0, 40))); } catch (e) { H.toast('Titik akhir AI gagal: ' + e.message, 'err'); }
  };

  /* ====================== PENGGUNA & PERANAN ====================== */
  const tabUsers = () => {
    const all = st().users, ssoU = all.filter(u => u.sso), owners = all.filter(u => !u.sso);
    const blank = owners.filter(u => placeholder(u.name)).length;
    const roles = [...new Set(owners.map(u => u.role))];
    const loginTbl = sso()
      ? (ssoU.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nama</th><th>E-mel</th><th>Peranan</th><th>Sektor</th><th>Log masuk terakhir</th></tr></thead><tbody>
          ${ssoU.map(u => `<tr class="${u.id === S.realUser().id ? 'me-row' : ''}"><td><b>${U.esc(u.name)}</b>${u.id === S.realUser().id ? ' <span class="spill ok">Anda</span>' : ''}</td><td class="small">${U.esc(u.email || '')}</td><td>${rolePill(u.role)}</td><td>${U.esc(u.sectorId || '–')}</td><td class="small">${u.lastLogin ? U.dtt(u.lastLogin) : '–'}</td></tr>`).join('')}</tbody></table></div>`
        : H.empty('Belum ada pengguna log masuk.'))
      : hint('Log masuk Microsoft <b>dimatikan</b> (mod demo). Gunakan menu profil di penjuru kanan atas untuk melihat sistem sebagai peranan lain.', 'warn');
    return hint(sso()
      ? `<b>Akses ditetapkan di Microsoft Azure, bukan di sini.</b> Staf MPC tanpa peranan akan menjadi <b>Pemerhati</b> secara automatik. Untuk memberi peranan lain: Azure → <i>Enterprise applications</i> → <b>HALATUJU</b> → <i>Users and groups</i> → <i>Add user/group</i>. <a href="#" data-a="role-howto">Lihat langkah penuh</a>`
      : 'Dalam mod demo, peranan di bawah boleh diubah terus di sini.')
      + H.card(`Akaun log masuk <span class="cnt">${ssoU.length}</span>`, `<p class="small muted">Orang yang pernah log masuk dengan akaun Microsoft. Peranan dibaca daripada Azure setiap kali mereka log masuk.</p>${loginTbl}`, '', 'card-acc ac-blue')
      + H.card(`Pemilik dalam data program <span class="cnt">${owners.length}</span>`, `
        ${blank ? hint(`<b>${blank} nama masih placeholder</b> (bertanda <span class="spill warn">Belum diisi</span>). Isikan nama dan e-mel sebenar supaya peringatan dan laporan dihantar kepada orang yang betul.`, 'warn') : hint('Semua nama pemilik telah diisi.', 'ok')}
        <p class="small muted">Nama ini digunakan dalam notifikasi, eskalasi dan laporan (contohnya "Pemilik Sektor N01"). ${sso() ? 'Ia <b>bukan</b> akaun log masuk, jadi mengubah peranan di sini tidak memberi akses.' : ''}</p>
        <div class="row mb ufilter"><input type="search" id="u-q" placeholder="Cari nama, e-mel atau sektor…" aria-label="Cari pemilik">
          <div class="seg" role="group" aria-label="Tapis peranan"><button type="button" class="on" data-ur="">Semua</button>${roles.map(r => `<button type="button" data-ur="${U.esc(r)}">${U.esc(H.statusBM(r))}</button>`).join('')}</div>
          <label class="chk"><input type="checkbox" id="u-blank"> Belum diisi sahaja</label><span class="small muted" id="u-n"></span></div>
        <div class="tbl-wrap"><table class="tbl" id="u-tbl"><thead><tr><th>Nama</th><th>Peranan</th><th>Sektor</th><th>Program</th><th>E-mel</th><th></th></tr></thead><tbody>
        ${owners.map(u => `<tr data-role="${U.esc(u.role)}" data-blank="${placeholder(u.name) || !u.email ? 1 : 0}"><td>${placeholder(u.name) ? `<span class="muted">${U.esc(u.name)}</span> <span class="spill warn">Belum diisi</span>` : U.esc(u.name)}</td><td>${rolePill(u.role)}</td><td>${U.esc(u.sectorId || '')}</td><td>${U.esc(u.initiativeId || '')}</td><td class="small">${u.email ? U.esc(u.email) : '<span class="muted">–</span>'}</td><td><button class="btn xs" data-a="user-edit" data-id="${u.id}">Ubah</button></td></tr>`).join('')}
        </tbody></table></div>`, `<button class="btn sm primary" data-a="user-edit">+ Pemilik</button>`, 'card-acc ac-amber');
  };
  const usersAfter = () => {
    const q = document.getElementById('u-q'); if (!q) return;
    let role = '';
    const apply = () => {
      const t = q.value.trim().toLowerCase(), onlyBlank = document.getElementById('u-blank').checked; let n = 0;
      document.querySelectorAll('#u-tbl tbody tr').forEach(tr => { const ok = (!t || tr.textContent.toLowerCase().includes(t)) && (!role || tr.dataset.role === role) && (!onlyBlank || tr.dataset.blank === '1'); tr.hidden = !ok; if (ok) n++; });
      document.getElementById('u-n').textContent = n + ' dipaparkan';
    };
    q.addEventListener('input', apply); document.getElementById('u-blank').addEventListener('change', apply);
    document.querySelectorAll('[data-ur]').forEach(b => b.addEventListener('click', () => { role = b.dataset.ur; document.querySelectorAll('[data-ur]').forEach(x => x.classList.toggle('on', x === b)); apply(); }));
    apply();
  };
  A['role-howto'] = () => H.modal('Cara memberi peranan (Azure)', `<ol class="steps">
      <li>Buka <b>portal.azure.com</b> → <b>Microsoft Entra ID</b> → <b>Enterprise applications</b> → klik <b>HALATUJU</b>.</li>
      <li>Menu kiri: <b>Users and groups</b> → <b>+ Add user/group</b>.</li>
      <li><b>Users</b>: pilih pegawai (pastikan e-mel betul). <b>Select a role</b>: pilih peranan.</li>
      <li>Tekan <b>Assign</b>. Pegawai itu perlu <b>log keluar dan log masuk semula</b>.</li></ol>
      ${hint('Pegawai luar MPC (cth. MITI): jemput dahulu di <b>Entra ID → Users → Invite external user</b>.')}
      <table class="tbl"><thead><tr><th>Peranan</th><th>Value di Azure</th><th>Boleh</th></tr></thead><tbody>${E.ROLES.map(r => `<tr><td>${rolePill(r)}</td><td><code>${AZ_VALUE[r]}</code></td><td class="small">${ROLE_DESC[r]}</td></tr>`).join('')}</tbody></table>`, [], true);
  A['user-edit'] = d => {
    const u = d.id ? st().users.find(x => x.id === d.id) : null;
    if (u && u.sso) return A['role-howto']();
    H.form(u ? 'Ubah pemilik' : 'Pemilik baharu', [
      { name: 'name', label: 'Nama penuh', required: true, help: 'Nama sebenar pegawai, cth. "Dr. Aminah Ali". Gantikan teks dalam [kurungan].' },
      { name: 'email', label: 'E-mel rasmi', help: 'Digunakan untuk peringatan dan eskalasi.' },
      { name: 'role', label: sso() ? 'Peranan (label dalam data sahaja)' : 'Peranan', type: 'select', options: C.ROLES, help: sso() ? 'Akses sebenar ditetapkan di Azure.' : '' },
      { name: 'sectorId', label: 'Sektor', type: 'select', options: [['', '—']].concat(st().sectors.map(s => [s.id, s.id + ' · ' + s.name])) },
      { name: 'initiativeId', label: 'Program', type: 'select', options: [['', '—']].concat(st().initiatives.map(i => [i.id, i.id])) }], u || {}, v => {
        if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return H.toast('E-mel tidak sah', 'err');
        if (u) Object.assign(u, v); else st().users.push({ id: U.uid('u'), ...v }); S.log('Pemilik disimpan', v.name); S.save(); H.toast('Disimpan'); P.app.render();
      });
  };

  /* ========================= MATRIKS AKSES ========================= */
  const tabAccess = () => {
    const R = E.ROLES, yes = '<span class="mk y" aria-label="Ya">✔</span>', no = '<span class="mk n" aria-label="Tidak">–</span>';
    const th = R.map(r => `<th class="c"><span class="rpill ${ROLE_CLS[r]}">${U.esc(H.statusBM(r))}</span></th>`).join('');
    const pages = (P.app.GROUPS_ALL || []).flatMap(g => g[1]).concat([['admin', 'Pentadbiran']]);
    const perms = Object.entries(E.PERMS).map(([k, p]) => `<tr><td>${U.esc(p.label)}</td>${R.map(r => `<td class="c">${E.roleCan(r, k) ? yes : no}</td>`).join('')}</tr>`).join('');
    const scope = `<tr class="mx-sep"><td>Data yang dilihat</td>${R.map(r => `<td class="c small"><span class="spill ok">${r === 'Viewer' ? 'Semua (tanpa data dalaman)' : 'Semua'}</span></td>`).join('')}</tr>
      <tr><td>Skop Utama & muat turun Excel</td>${R.map(r => `<td class="c small"><span class="spill ${ROLE_SCOPE[r][0]}">${ROLE_SCOPE[r][1]}</span></td>`).join('')}</tr>
      <tr><td>Kelulusan kemas kini</td>${R.map(() => '<td class="c small">Tiada</td>').join('')}</tr>
      <tr><td>Simpan ke pelayan</td>${R.map(r => `<td class="c">${['SPPE Admin', 'Secretariat', 'State'].includes(r) ? yes : no}</td>`).join('')}</tr>`;
    const pg = pages.map(([r, l]) => `<tr><td>${U.esc(l)}</td>${R.map(x => `<td class="c">${E.pageOk(r, x) ? yes : no}</td>`).join('')}</tr>`).join('');
    const cards = R.map(r => `<button class="pv-card" data-a="preview-start" data-role="${U.esc(r)}"><span class="rpill ${ROLE_CLS[r]}">${U.esc(H.statusBM(r))}</span><small>${ROLE_DESC[r]}</small><span class="pv-go">👁 Pratonton</span></button>`).join('');
    return hint('Gunakan <b>Pratonton</b> untuk melihat Halatuju 2035 tepat seperti peranan lain melihatnya (menu, halaman, data, butang). Mod pratonton adalah <b>baca sahaja</b>. Tekan "Tamat pratonton" pada jalur kuning untuk kembali.')
      + H.card('Pratonton sebagai peranan', `<div class="pv-grid">${cards}</div>
        <div class="row pv-sec"><label class="small">Program dipimpin (PM/APM) <select id="pv-prog"><option value="">– tiada –</option>${st().initiatives.map(x => `<option value="${x.id}">${x.id} · ${U.esc(String(x.name).slice(0, 60))}</option>`).join('')}</select></label>
        <label class="small">Pejabat / negeri untuk Pegawai Negeri <select id="pv-neg"><option value="NONE">– tiada negeri (PM/APM sahaja) –</option><optgroup label="Pejabat MPC (semua negerinya)">${(C.PEJABAT || []).map(p => `<option value="${p[0]}">${U.esc(p[1])}</option>`).join('')}</optgroup><optgroup label="Satu negeri">${C.STATES.filter(x => !['LBN', 'PJY'].includes(x[0])).map(x => `<option value="${x[0]}">${U.esc(x[1])}</option>`).join('')}</optgroup></select></label>
        <label class="small">Bahagian untuk Pengarah <select id="pv-bhg">${C.BAHAGIAN.map(([id, n]) => `<option value="${id}">${U.esc(n)}</option>`).join('')}</select></label></div>`, '', 'card-acc ac-blue')
      + H.card('Apa yang setiap peranan boleh buat', `<div class="tbl-wrap"><table class="tbl mtx"><thead><tr><th>Kebenaran</th>${th}</tr></thead><tbody>${perms}${scope}</tbody></table></div>
        <div class="legend small"><span>${yes} Dibenarkan</span><span>${no} Tidak dibenarkan</span></div>
        ${hint('Jadual ini <b>dijana terus daripada peraturan sistem</b>, jadi sentiasa tepat. Pelayan juga menyemak setiap simpanan: Menteri dan Pemerhati tidak boleh menyimpan, dan Pemilik Sektor hanya boleh mengubah data sektor sendiri.', 'ok')}`, '', 'card-acc ac-green')
      + H.card('Halaman yang boleh dibuka', `<div class="tbl-wrap"><table class="tbl mtx"><thead><tr><th>Halaman</th>${th}</tr></thead><tbody>${pg}</tbody></table></div>
        ${hint('Untuk memberi peranan kepada seseorang: <a href="#" data-a="role-howto">langkah di Azure</a>. Untuk mengubah halaman yang boleh dibuka oleh sesuatu peranan, minta pentadbir sistem mengemas kini <code>PAGE_ACCESS</code>.')}`, '', 'card-acc ac-violet');
  };

  /* ============================= DATA ============================= */
  const tabData = () => {
    const rem = S.remote, size = JSON.stringify(st()).length;
    const n = k => (st()[k] || []).length;
    const counts = [['Sektor', n('sectors')], ['Program', n('initiatives')], ['KPI', n('kpis')], ['Penghantaran', n('submissions')], ['Notifikasi', n('notifications')], ['Rekod audit', n('audit')]];
    const lastBk = (() => { try { return localStorage.getItem('prisma-last-backup'); } catch (e) { return null; } })();
    const who = rem ? '<b>SEMUA pengguna</b>' : 'pelayar ini';
    return `<div class="grid g-2">
      ${H.card('Status storan', `<div class="ds ${rem ? 'ds-ok' : 'ds-warn'}"><span class="ds-i">${rem ? '☁' : '💻'}</span><div><b>${rem ? 'Pelayan Halatuju 2035' : 'Pelayar ini sahaja'}</b><small>${rem ? 'Data dikongsi oleh semua pengguna yang log masuk.' : 'Data tidak dikongsi dengan pengguna lain.'}</small></div></div>
        <dl class="kv">${rem ? `<dt>Simpanan terakhir</dt><dd>${rem.updatedAt ? U.dtt(rem.updatedAt) : '–'}${rem.updatedBy ? ' oleh ' + U.esc(rem.updatedBy) : ''}</dd>` : ''}
          <dt>Ruang digunakan</dt><dd>${Math.max(1, Math.round(size / 18000))}% <span class="small muted">(${kb(size)})</span></dd>
          <dt>Sandaran terakhir dari pelayar ini</dt><dd>${lastBk ? U.dtt(lastBk) : '<span class="c-amber">Belum pernah</span>'}</dd></dl>
        <div class="bar-mini" title="Penggunaan ruang"><i style="width:${Math.min(100, size / 18000).toFixed(1)}%"></i></div>`, '', 'card-acc ' + (rem ? 'ac-green' : 'ac-amber'))}
      ${H.card('Isi kandungan', `<div class="cnt-grid">${counts.map(([l, v]) => `<div><b>${U.fmt(v, 0)}</b><span>${l}</span></div>`).join('')}</div>${st().demo ? hint('Data semasa ialah <b>data demo</b> (nama program ialah placeholder).', 'warn') : ''}`, '', 'card-acc ac-blue')}
    </div>
    ${H.card('Sandaran (selamat)', `<p>Muat turun salinan penuh semua data sebagai fail JSON. Tindakan ini <b>tidak mengubah</b> apa-apa.</p>
      <div class="row"><button class="btn primary" data-a="data-export">⬇ Muat turun sandaran</button></div>
      ${hint('Buat sandaran <b>sebelum</b> sebarang perubahan besar, dan simpan di folder rasmi jabatan. Pelayan juga menyimpan sejarah 7 hari secara automatik.')}`, '', 'card-acc ac-green')}
    ${H.card('Kad Skor PSO (import Excel)', `<p>Masukkan program, aktiviti dan KPI Kad Skor PSO daripada fail Excel. Data disimpan di pelayan di belakang log masuk – <b>tidak</b> diterbitkan di laman awam.</p>
      <div class="row"><button class="btn" data-a="ks-tpl">⬇ Muat turun templat Excel</button><label class="btn primary">⬆ Import Kad Skor…<input type="file" accept=".xlsx,.xls" hidden data-change="ks-import"></label></div>
      ${hint('Sistem memaparkan <b>pratonton</b> dengan ralat dan amaran (sasaran/garis dasar kosong, kod agenda salah) sebelum apa-apa disimpan. Sandaran dimuat turun secara automatik.')}`, '', 'card-acc ac-blue')}
    ${H.card('Zon bahaya', `${hint(`Tindakan di bawah <b>menggantikan data</b> untuk ${who} dan tidak boleh dibatalkan dari Halatuju 2035. Anda akan diminta menaip <b>SAHKAN</b>, dan sandaran data semasa dimuat turun secara automatik dahulu.`, 'danger')}
      <div class="dz">
        <div class="dz-row"><div><b>Pulihkan daripada sandaran</b><small>Gantikan semua data dengan fail sandaran JSON. Fail disemak dahulu.</small></div><label class="btn">⬆ Pilih fail…<input type="file" accept=".json,application/json" hidden data-change="data-import"></label></div>
        <div class="dz-row"><div><b>Muat semula data demo</b><small>Untuk latihan/demo sahaja. Semua data sebenar akan hilang.</small></div><button class="btn danger" data-a="data-demo">Muat data demo</button></div>
        <div class="dz-row"><div><b>Mula kerangka kosong</b><small>Padam semua program, KPI dan sejarah. Sektor dan projek RMK-13 MPC dikekalkan.</small></div><button class="btn danger" data-a="data-blank">Kosongkan</button></div>
      </div>`, '', 'card-acc ac-red dz-card')}`;
  };
  const backupNow = tag => {
    U.download(`prisma-sandaran-${U.iso(new Date())}${tag ? '-' + tag : ''}.json`, JSON.stringify(st(), null, 1), 'application/json');
    try { localStorage.setItem('prisma-last-backup', new Date().toISOString()); } catch (e) { }
  };
  // pengesahan bertaip untuk tindakan yang menggantikan data
  const confirmTyped = (title, html, run) => {
    const root = H.modal(title, `${html}<label class="cf"><span>Taip <b>SAHKAN</b> untuk meneruskan</span><input id="cf-in" autocomplete="off"></label><label class="chk"><input type="checkbox" id="cf-bk" checked> Muat turun sandaran data semasa dahulu (disyorkan)</label>`,
      [{ label: 'Batal', cls: 'ghost', on: H.close }, { label: 'Teruskan', cls: 'danger', on: r => {
        if (r.querySelector('#cf-in').value.trim().toUpperCase() !== 'SAHKAN') return H.toast('Taip SAHKAN untuk meneruskan', 'err');
        if (r.querySelector('#cf-bk').checked) backupNow('sebelum-tukar');
        H.close(); run();
      } }]);
    root.querySelector('#cf-in').focus();
  };
  A['data-export'] = () => { backupNow(); S.log('Sandaran dimuat turun'); S.save(); H.toast('Sandaran dimuat turun'); P.app.render(); };
  A['data-import'] = async (d, el) => {
    const f = el.files[0]; el.value = ''; if (!f) return;
    let data; try { data = JSON.parse(await f.text()); } catch (e) { return H.toast('Fail ini bukan JSON yang sah', 'err'); }
    const need = ['sectors', 'initiatives', 'kpis', 'submissions', 'users'];
    const miss = need.filter(k => !Array.isArray(data[k]));
    if (miss.length || typeof data.settings !== 'object') return H.toast('Fail ini bukan sandaran Halatuju 2035 (tiada: ' + (miss.join(', ') || 'settings') + ')', 'err');
    confirmTyped('Pulihkan daripada sandaran', `<p>Fail <b>${U.esc(f.name)}</b> mengandungi <b>${data.sectors.length}</b> sektor, <b>${data.initiatives.length}</b> program, <b>${data.kpis.length}</b> KPI dan <b>${data.submissions.length}</b> penghantaran.</p><p>Data semasa untuk ${S.remote ? '<b>semua pengguna</b>' : 'pelayar ini'} akan digantikan.</p>`, () => {
      S.state = data; S.state.settings = { ...C.DEFAULT_SETTINGS, ...S.state.settings };
      S.log('Sandaran dipulihkan', f.name); S.save(); H.toast('Data dipulihkan'); P.app.render();
    });
  };
  A['data-demo'] = () => confirmTyped('Muat semula data demo', `<p>Semua data akan digantikan dengan <b>data demo</b> untuk ${S.remote ? '<b>semua pengguna</b>' : 'pelayar ini'}.</p>`, () => {
    S.state = S.demo(); AI.revalidateAll(); AI.runAutomation(); S.log('Data demo dimuat semula'); S.save(); P.app.render();
  });
  /* ---- Import Kad Skor PSO (Excel) ----
     Lembaran: Program · Aktiviti (wajib) · Pihak Berkepentingan · Syarikat (pilihan).
     Data disimpan di pelayan (D1) melalui simpanan biasa – fail Excel tidak pernah masuk ke repo atau laman awam. */
  const KS_SHEETS = {
    Program: ['Kod Program', 'Nama Program', 'Teras', 'Agenda MPB', 'Bahagian', 'Peruntukan (RM juta)', 'PIC', 'Objektif MPB 2.0', 'Tarikh Mula', 'Tarikh Siap'],
    Aktiviti: ['Kod', 'Kod Program', 'Agenda MPB', 'Menyokong (Ya/Tidak)', 'Inisiatif / Aktiviti', 'Jenis', 'Peringkat', 'KPI / Indikator', 'Tahap', 'Unit', 'Garis Dasar 2026', 'Sasaran 2027', 'S1', 'S2', 'S3', 'S4', 'Output Utama', 'Metrik Produktiviti']
  };
  const xlsx = () => U.loadScript('js/vendor/xlsx.full.min.js').then(() => window.XLSX);   // salinan tempatan sahaja (tiada CDN)
  A['ks-tpl'] = async () => {
    const X = await xlsx(), wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Halatuju 2035 · Templat Kad Skor PSO'], [], ['1. Isi lembaran Program (satu baris setiap program) dan Aktiviti (satu baris setiap aktiviti/KPI).'],
      ['2. Kod Program dalam Aktiviti mesti sama dengan lembaran Program. Agenda MPB: 1.1 – 3.5, atau KN2 bagi Lapisan Negeri.'], ['3. Bahagian: ' + C.BAHAGIAN.map(b => b[0]).join(', ') + '. Jenis: ' + C.AKT_JENIS.join(', ') + '. Peringkat: ' + C.AKT_PERINGKAT.join(', ') + '. Tahap: Output, Outcome, Impact.'],
      ['4. S1–S4: tulis Ya bagi suku tahun pelaksanaan. Garis Dasar 2026 dan Sasaran 2027: nombor (teks asal disimpan jika bukan nombor).'], ['5. Pentadbiran › Data › Import Kad Skor → semak pratonton → Simpan.']]), 'Panduan');
    Object.entries(KS_SHEETS).forEach(([n, h]) => X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([h]), n));
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Agenda MPB', 'Nama'], ...E.agendaList().map(a => [a.id, a.name]), ['KN2', 'Lapisan Negeri – jurang produktiviti antara negeri'], [], ['Bahagian', 'Nama'], ...C.BAHAGIAN,
      [], ['Metrik Produktiviti', 'Nama'], ...C.MPB2.levers]), 'Rujukan');
    X.writeFile(wb, 'HALATUJU2035_templat_kad_skor.xlsx');
  };
  const num = v => { if (v === '' || v == null) return null; if (typeof v === 'number') return v; const m = String(v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };
  const yesNo = v => /^(ya|y|yes|1|true|✓|●)$/i.test(String(v ?? '').trim());
  // Baca & semak fail → { progs, acts, extra, errors, warns }
  P.ksParse = (rowsBySheet) => {
    const errors = [], warns = [], progs = [], acts = [], ids = new Set(), aids = new Set();
    const agOk = c => c === 'KN2' || E.agendaList().some(a => a.id === c);
    (rowsBySheet.Program || []).forEach((r, n) => { const row = n + 2, id = String(r['Kod Program'] || '').trim().toUpperCase(); if (!id && !r['Nama Program']) return;
      if (!id) return errors.push(`Program baris ${row}: Kod Program kosong`); if (ids.has(id)) return errors.push(`Program ${id}: kod berulang`);
      const ags = String(r['Agenda MPB'] || '').split(/[;|,/ ]+/).map(x => x.trim().toUpperCase()).filter(Boolean); const bad = ags.filter(x => !agOk(x));
      if (!ags.length || bad.length) return errors.push(`Program ${id}: Agenda MPB tidak sah (${r['Agenda MPB'] || 'kosong'})`);
      const bhg = String(r['Bahagian'] || '').trim().toUpperCase(); if (bhg && !C.BAHAGIAN.some(b => b[0] === bhg)) warns.push(`Program ${id}: Bahagian "${r['Bahagian']}" tiada dalam senarai (${C.BAHAGIAN.map(b => b[0]).join(', ')})`);
      if (!bhg) warns.push(`Program ${id}: Bahagian belum ditetapkan`);
      const rm = num(r['Peruntukan (RM juta)']); if (rm == null) warns.push(`Program ${id}: peruntukan kosong`);
      ids.add(id); progs.push({ id, name: String(r['Nama Program'] || id).trim(), agenda: ags[0], agendas2: ags.slice(1), teras: ags[0] === 'KN2' ? 'N' : 'T' + ags[0][0], bahagian: C.BAHAGIAN.some(b => b[0] === bhg) ? bhg : '',
        budget: (rm || 0) * 1e6, owner: String(r['PIC'] || '').trim(), objektif: /O2/i.test(r['Objektif MPB 2.0'] || '') || ags[0] === 'KN2' ? 'O2' : 'O1',
        start: String(r['Tarikh Mula'] || '2027-01-01').slice(0, 10), end: String(r['Tarikh Siap'] || '2027-12-31').slice(0, 10) }); });
    (rowsBySheet.Aktiviti || []).forEach((r, n) => { const row = n + 2, id = String(r['Kod'] || '').trim().toUpperCase(); if (!id && !r['Inisiatif / Aktiviti']) return;
      if (!id) return errors.push(`Aktiviti baris ${row}: Kod kosong`); if (aids.has(id)) return errors.push(`Aktiviti ${id}: kod berulang`);
      const pid = String(r['Kod Program'] || '').trim().toUpperCase(); if (!ids.has(pid)) return errors.push(`Aktiviti ${id}: Kod Program "${pid}" tiada dalam lembaran Program`);
      const ag = String(r['Agenda MPB'] || '').split(/[;|,/ ]+/)[0].trim().toUpperCase(); if (!agOk(ag)) return errors.push(`Aktiviti ${id}: Agenda MPB tidak sah (${r['Agenda MPB'] || 'kosong'})`);
      const kpi = String(r['KPI / Indikator'] || '').trim(); if (!kpi) warns.push(`Aktiviti ${id}: KPI kosong`);
      const base = num(r['Garis Dasar 2026']), tgt = num(r['Sasaran 2027']), tgtTxt = String(r['Sasaran 2027'] ?? '').trim();
      if (base == null) warns.push(`Aktiviti ${id}: garis dasar 2026 kosong`);
      if (tgt == null) warns.push(`Aktiviti ${id}: sasaran 2027 ${tgtTxt ? `bukan nombor ("${tgtTxt}")` : 'kosong'}`);
      else if (tgtTxt && String(tgt) !== tgtTxt) warns.push(`Aktiviti ${id}: sasaran "${tgtTxt}" dibaca sebagai ${tgt}`);
      const unit = String(r['Unit'] || '').trim(); if (!unit) warns.push(`Aktiviti ${id}: unit kosong`);
      const pelan = ['S1', 'S2', 'S3', 'S4'].map(q => yesNo(r[q])); if (!pelan.some(Boolean)) warns.push(`Aktiviti ${id}: tiada suku tahun pelaksanaan (S1–S4)`);
      const tahap = /impak|impact/i.test(r['Tahap'] || '') ? 'Impact' : /outcome|hasil/i.test(r['Tahap'] || '') ? 'Outcome' : 'Output';
      const jenis = C.AKT_JENIS.find(j => j.toLowerCase() === String(r['Jenis'] || '').trim().toLowerCase()) || String(r['Jenis'] || C.AKT_JENIS[0]).trim();
      const per = String(r['Peringkat'] || 'Nasional').trim(), lev = String(r['Metrik Produktiviti'] || '').trim().toUpperCase();
      aids.add(id); acts.push({ a: { id, initiativeId: pid, name: String(r['Inisiatif / Aktiviti'] || id).trim(), agenda: ag, menyokong: yesNo(r['Menyokong (Ya/Tidak)']), jenis, peringkat: per, pelan, output: String(r['Output Utama'] || '').trim() },
        k: { id: id + '-K', name: kpi || '[KPI belum diisi]', type: tahap, unit: unit || '[unit]', baseline: base ?? 0, baselineMissing: base == null, target: tgt ?? (base ?? 0), targetText: tgtTxt,
          lever: C.MPB2.levers.some(l => l[0] === lev) ? lev : '', activityId: id, baselineYear: 2026, targetYear: 2027, direction: 'up', cumulative: tahap === 'Output', frequency: 'Suku tahunan', formula: String(r['Output Utama'] || '').trim() } }); });
    progs.forEach(p => { if (!acts.some(x => x.a.initiativeId === p.id)) warns.push(`Program ${p.id}: tiada aktiviti`); });
    const extra = { agencies: (rowsBySheet['Pihak Berkepentingan'] || []).filter(r => r['ID'] && r['Nama']).map(r => ({ id: String(r['ID']).trim(), name: String(r['Nama']).trim(), type: String(r['Jenis'] || 'Agensi').trim(), parent: String(r['Induk'] || '').trim() || undefined, state: String(r['Negeri'] || '').trim() || undefined, focal: '', email: '' })),
      companies: (rowsBySheet['Syarikat'] || []).filter(r => r['ID'] && r['Nama Syarikat']) };
    return { progs, acts, extra, errors, warns };
  };
  P.ksApply = (res) => {
    const s = st(), keepImp = s.kpis.filter(k => !k.initiativeId);
    s.initiatives = res.progs.map(p => ({ ...p, sectorId: 'RN', status: 'Active', phase: 'Pelaksanaan', description: '', ownerEmail: '', director: '', leadAgencyId: 'MPC', leadAgency: 'Perbadanan Produktiviti Malaysia',
      coAgencyIds: [], coAgencies: '', spent: 0, states: [], milestones: [], real: true, source: '04', leadMode: C.PROG.leadModes[0], stage: 'Dilaksana', scores: null, progress: null }));
    s.activities = res.acts.map(x => x.a);
    s.kpis = keepImp.concat(res.acts.map(x => S.newKpi(s.initiatives.find(i => i.id === x.a.initiativeId), { ...x.k, owner: '', source: 'Kad Skor PSO' })).map((k, n) => Object.assign(k, { baselineMissing: res.acts[n].k.baselineMissing, targetText: res.acts[n].k.targetText })));
    s.submissions = s.submissions.filter(x => s.kpis.some(k => k.id === x.kpiId)); s.issues = (s.issues || []).filter(x => s.initiatives.some(i => i.id === x.initiativeId));
    s.notifications = [];   // semua notis lama dijana daripada data lama – kosongkan; kitaran automasi menjana semula daripada Kad Skor
    const have = new Set(s.agencies.map(a => a.id)); res.extra.agencies.forEach(a => { if (!have.has(a.id)) s.agencies.push(a); });
    if (res.extra.companies.length) s.companies = res.extra.companies;
    s.users = s.users.filter(u => !(u.role === 'Initiative Owner' || (u.role === 'State' && u.initiativeId && !u.state && !u.sso))).concat(s.initiatives.map(i => ({ id: 'u-' + i.id, name: i.owner || '[PIC – KIV]', role: 'State', sectorId: 'RN', initiativeId: i.id, email: '' })));
    s.demo = false;
  };
  A['ks-import'] = async (d, el) => {
    const f = el.files[0]; el.value = ''; if (!f) return;
    try {
      H.busy(true, 'Membaca Kad Skor…'); const X = await xlsx(), wb = X.read(await f.arrayBuffer(), { type: 'array' });
      const rows = {}; wb.SheetNames.forEach(n => { rows[n.trim()] = X.utils.sheet_to_json(wb.Sheets[n], { defval: '', raw: true }); });
      if (!rows.Program || !rows.Aktiviti) throw new Error('Fail mesti ada lembaran "Program" dan "Aktiviti" – guna templat Kad Skor');
      const res = P.ksParse(rows); H.busy(false);
      const li = (a, cls) => a.length ? `<ul class="alist small ${cls}">${a.slice(0, 40).map(x => `<li>${U.esc(x)}</li>`).join('')}${a.length > 40 ? `<li class="muted">… dan ${a.length - 40} lagi</li>` : ''}</ul>` : '<p class="small c-green">Tiada</p>';
      H.modal('Pratonton import Kad Skor', `<div class="tiles">${H.tile('Program', String(res.progs.length))}${H.tile('Aktiviti & KPI', String(res.acts.length))}${H.tile('Pihak berkepentingan', String(res.extra.agencies.length))}${H.tile('Syarikat', String(res.extra.companies.length))}</div>
        <h4 class="mt">Ralat – baris ini TIDAK diimport (${res.errors.length})</h4>${li(res.errors, 'c-red')}
        <h4 class="mt">Amaran – diimport tetapi perlu dibetulkan oleh Bahagian (${res.warns.length})</h4>${li(res.warns, '')}
        <p class="small">Simpan akan <b>menggantikan semua program, aktiviti dan KPI</b> semasa dengan isi fail ini, untuk ${S.remote ? '<b>semua pengguna</b>' : 'pelayar ini'}. Sektor, pengguna dan tetapan dikekalkan. Sandaran dimuat turun dahulu.</p>`,
        [{ label: 'Batal', cls: 'ghost', on: H.close }, { label: `Simpan ${res.progs.length} program`, cls: 'primary', on: () => { if (!res.progs.length) return H.toast('Tiada program sah untuk diimport', 'err');
          H.close(); confirmTyped('Simpan import Kad Skor', `<p>${res.progs.length} program dan ${res.acts.length} aktiviti akan menggantikan data semasa.</p>`, () => {
            P.ksApply(res); P.AI.runAutomation(); S.log('Kad Skor PSO diimport', `${res.progs.length} program, ${res.acts.length} aktiviti, ${res.warns.length} amaran`); S.save(); location.hash = '#framework--kadskor'; P.app.render();
            H.toast(`Kad Skor diimport: ${res.progs.length} program, ${res.acts.length} aktiviti ✓`, 'ok'); }); } }], true);
    } catch (e) { H.busy(false); H.toast(U.esc(e.message), 'err'); }
  };
  A['data-blank'] = () => confirmTyped('Mula kerangka kosong', `<p>Semua program, KPI, penghantaran dan sejarah akan <b>dipadam</b>. Sektor dan projek RMK-13 MPC dikekalkan.</p>`, () => {
    S.state = C.INITIATIVES.length ? S.fromConfig() : (() => { const b = S.blank(); b.sectors.forEach(s => b.kpis.push(S.impactKpi(s))); S.addMPC(b); b.users = S.buildUsers(b); b.currentUser = 'u-sppe'; return b; })();
    S.log('Kerangka kosong dicipta'); S.save(); P.app.render();
  });

  /* ========================== JEJAK AUDIT ========================== */
  const KIND = [
    ['akses', 'Akses', /log masuk|log keluar|peranan ditukar/i],
    ['data', 'Data', /sandaran|demo|kerangka kosong|dipulihkan|import/i],
    ['konfig', 'Konfigurasi', /tetapan|pemberat|pengguna|pemilik/i],
    ['laporan', 'Laporan', /lulus|semak|hantar|penghantaran|dikembalikan|ekstrak/i],
    ['auto', 'Automasi', /automasi|peringatan|notifikasi|dijana/i]
  ];
  const kindOf = a => (KIND.find(k => k[2].test(a.action + ' ' + (a.detail || ''))) || ['lain', 'Lain-lain'])[0];
  const kindLabel = k => (KIND.find(x => x[0] === k) || [k, 'Lain-lain'])[1];
  const tabAudit = () => {
    const q = P.app.q, all = st().audit;
    const list = all.filter(a => (!q.ak || kindOf(a) === q.ak) && (!q.au || a.user === q.au));
    const lim = +q.alim || 100;
    const users = [...new Set(all.map(a => a.user))].filter(Boolean);
    const cnt = k => all.filter(a => kindOf(a) === k).length;
    return hint('Setiap perubahan direkod di sini: siapa, bila, dan apa. Gunakan penapis untuk mencari, contohnya semua tindakan <b>Data</b> (sandaran, pemulihan) atau semua <b>Akses</b> (log masuk). Pelayan juga merekod setiap simpanan secara berasingan.')
      + H.card(`Jejak audit <span class="cnt">${list.length}</span>`, `
      <div class="row mb ufilter">
        <div class="seg" role="group" aria-label="Jenis tindakan"><button class="${!q.ak ? 'on' : ''}" data-a="aud-k" data-v="">Semua (${all.length})</button>${KIND.concat([['lain', 'Lain-lain']]).map(([k, l]) => `<button class="${q.ak === k ? 'on' : ''}" data-a="aud-k" data-v="${k}"><i class="kd k-${k}"></i>${l} (${cnt(k)})</button>`).join('')}</div>
        <select data-q="au" aria-label="Tapis pengguna"><option value="">Semua pengguna</option>${users.map(u => `<option ${q.au === u ? 'selected' : ''}>${U.esc(u)}</option>`).join('')}</select>
        <input type="search" id="a-q" placeholder="Cari tindakan atau butiran…" aria-label="Cari audit">
        <button class="btn sm" data-a="aud-csv">⬇ Eksport CSV</button></div>
      ${list.length ? `<div class="tbl-wrap"><table class="tbl" id="a-tbl"><thead><tr><th>Masa</th><th>Jenis</th><th>Pengguna</th><th>Peranan</th><th>Tindakan</th><th>Butiran</th></tr></thead><tbody>
        ${list.slice(0, lim).map(a => { const k = kindOf(a); return `<tr class="${isToday(a.ts) ? 'today' : ''}"><td class="small nowrap">${U.dtt(a.ts)}</td><td><span class="ktag k-${k}">${kindLabel(k)}</span></td><td>${U.esc(a.user)}</td><td>${a.role ? rolePill(a.role) : ''}</td><td><b>${U.esc(a.action)}</b></td><td class="small">${U.esc(a.detail || '')}</td></tr>`; }).join('')}
      </tbody></table></div>${list.length > lim ? `<p class="c"><button class="btn sm" data-a="aud-more">Papar ${Math.min(100, list.length - lim)} lagi (${list.length - lim} berbaki)</button></p>` : ''}` : H.empty('Tiada rekod sepadan dengan penapis.')}`, '', 'card-acc ac-violet');
  };
  const auditAfter = () => {
    const q = document.getElementById('a-q'); if (!q) return;
    q.addEventListener('input', () => { const t = q.value.trim().toLowerCase(); document.querySelectorAll('#a-tbl tbody tr').forEach(tr => { tr.hidden = !!t && !tr.textContent.toLowerCase().includes(t); }); });
  };
  A['aud-k'] = d => { P.app.q.ak = d.v; P.app.q.alim = 100; P.app.render(); };
  A['aud-more'] = () => { P.app.q.alim = (+P.app.q.alim || 100) + 100; P.app.render(); };
  A['aud-csv'] = () => {
    const q = P.app.q, list = st().audit.filter(a => (!q.ak || kindOf(a) === q.ak) && (!q.au || a.user === q.au));
    U.download(`prisma-jejak-audit-${U.iso(new Date())}.csv`, U.toCSV(list.map(a => ({ Masa: a.ts, Jenis: kindLabel(kindOf(a)), Pengguna: a.user, Peranan: H.statusBM(a.role || ''), Tindakan: a.action, Butiran: a.detail || '' }))));
  };

  /* ============================ HALAMAN ============================ */

  const esc = U.esc;
  /* ---------- Pangkalan data (C2): mod bayangan, pemindahan & semakan ---------- */
  const tabDb = () => `<div class="db-pg"><div class="db-load muted">Memuat status pangkalan data…</div></div>`;
  const DBN = { initiatives: 'Program', activities: 'Aktiviti', kpis: 'KPI', kpi_values: 'Nilai KPI', submissions: 'Kemas kini', issues: 'Isu', notifications: 'Notifikasi', users: 'Pengguna', audit: 'Rekod audit',
    agencies: 'Agensi', sectors: 'Sektor', proposals: 'Cadangan', reviews: 'Semakan', accelerators: 'Pemecut', evaluations: 'Penilaian' };
  const dbCall = async (method, body) => {
    const tok = P.auth && P.auth.getToken ? await P.auth.getToken() : null;
    const r = await fetch('api/db', { method, headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || j.error || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return j;
  };
  const dbView = R => {
    const o = R.old, s = R.shadow, mb = n => (n / 1e6).toFixed(2) + ' MB', pct = o ? Math.min(100, Math.round(o.bytes / (o.limit || 1900000) * 100)) : 0;
    const ok = R.identical && !R.stale, live = R.mode === 'live';
    const verdict = !s ? ['db-v-grey', '○', 'Belum dipindahkan', 'Tekan "Jalankan pemindahan bayangan" untuk salin data ke jadual baharu. Data lama tidak diubah.']
      : R.stale ? ['db-v-amber', '↻', 'Salinan sudah lapuk', 'Data lama telah berubah selepas pemindahan terakhir. Jalankan semula untuk semakan terkini.']
      : ok ? ['db-v-green', '✓', 'Sama 100% – tiada data hilang', 'Data dibina semula daripada jadual baharu dan dibandingkan dengan data lama (checksum SHA-256).']
      : ['db-v-red', '✕', 'Tidak sama', 'Salinan berbeza daripada data lama. Jangan teruskan ke pertukaran; hubungi pembangun.'];
    return `<div class="db-top">
      <div class="db-mode ${live ? 'on' : ''}"><span class="db-ml">Mod semasa</span><b>${live ? 'Pangkalan data baharu' : 'Bayangan'}</b><small>${live ? 'Laman menyimpan setiap rekod berasingan.' : 'Laman masih menyimpan cara lama. Jadual baharu hanya salinan untuk disemak – pengguna tidak terkesan.'}</small></div>
      <div class="db-verdict ${verdict[0]}"><i>${verdict[1]}</i><div><b>${verdict[2]}</b><small>${verdict[3]}</small></div></div>
    </div>
    <div class="grid g-2 db-cols">
      ${H.card('Storan lama (satu fail JSON)', o ? `<dl class="db-dl"><dt>Versi</dt><dd>${o.version}</dd><dt>Dikemas kini</dt><dd>${U.dt(o.updatedAt)} ${esc(String(o.updatedAt || '').slice(11, 16))}</dd>
          <dt>Saiz</dt><dd>${mb(o.bytes)} daripada had ~${mb(o.limit || 1900000)}</dd></dl><div class="db-meter"><i style="width:${pct}%" class="${pct > 70 ? 'hot' : ''}"></i></div><p class="small muted">${pct}% daripada had digunakan. Pangkalan data baharu tiada had ini.</p>`
        : '<p class="muted">Tiada data lama di pelayan.</p>')}
      ${H.card('Jadual baharu (salinan bayangan)', s ? `<dl class="db-dl"><dt>Dipindahkan</dt><dd>${U.dt(s.migratedAt)} ${esc(String(s.migratedAt || '').slice(11, 16))}</dd><dt>Oleh</dt><dd>${esc(s.by || '–')}</dd><dt>Daripada versi</dt><dd>${s.fromVersion ?? '–'}</dd>
          <dt>Checksum</dt><dd><code>${esc(String(s.checksum).slice(0, 12))}…</code> ${R.identical ? '<span class="pill green">padan</span>' : '<span class="pill red">berbeza</span>'}</dd></dl>`
        : '<p class="muted">Belum ada salinan. Jalankan pemindahan untuk mencipta jadual baharu.</p>')}
    </div>
    ${R.collections && R.collections.length ? H.card('Bilangan rekod: lama vs baharu', `<div class="tbl-wrap"><table class="tbl db-tbl"><thead><tr><th>Koleksi</th><th class="r">Lama</th><th class="r">Baharu</th><th>Semakan</th></tr></thead><tbody>
        ${R.collections.map(c => `<tr><td>${esc(DBN[c.name] || c.name)} <span class="small muted">${esc(c.name)}</span></td><td class="r">${U.fmt(c.old, 0)}</td><td class="r">${s ? U.fmt(c.shadow, 0) : '–'}</td><td>${!s ? '<span class="muted">–</span>' : c.same ? '<span class="pill green">sama</span>' : '<span class="pill red">berbeza</span>'}</td></tr>`).join('')}
      </tbody></table></div>`) : ''}
    <div class="card db-act"><div class="card-b"><div><b>Pemindahan bayangan</b><p class="small muted">Salin semua data daripada storan lama ke jadual baharu, kemudian semak sama ada setiap rekod sama. Selamat dijalankan berulang kali – data lama tidak diubah dan pengguna tidak terkesan. Direkod dalam log audit.</p></div>
      <button class="btn primary" data-a="db-shadow">${s ? 'Jalankan semula pemindahan' : 'Jalankan pemindahan bayangan'}</button></div></div>
    <p class="small muted db-next">Langkah seterusnya: C2.5 sandaran harian automatik · C2.6 pertukaran ke pangkalan data baharu (dengan suis undur).</p>`;
  };
  const dbAfter = async () => {
    const box = document.querySelector('#view .db-pg'); if (!box) return;
    if (!S.remote) { box.innerHTML = `<div class="db-off">${H.card('Pangkalan data pelayan', '<p>Halaman ini hanya berfungsi di laman sebenar selepas log masuk sebagai Pentadbir. Dalam mod demo / pelayar, data disimpan dalam pelayar ini sahaja.</p>')}</div>`; return; }
    try { box.innerHTML = dbView(await dbCall('GET')); }
    catch (e) { box.innerHTML = H.card('Pangkalan data pelayan', `<p class="c-red">Status tidak dapat dimuat: ${esc(e.message)}</p>`); }
  };
  A['db-shadow'] = (d, el) => H.confirm('Salin semua data ke jadual baharu dan semak? Data lama tidak diubah dan pengguna tidak terkesan.', async () => {
    const box = document.querySelector('#view .db-pg'); const btn = box && box.querySelector('[data-a="db-shadow"]'); if (btn) { btn.disabled = true; btn.textContent = 'Sedang memindahkan…'; }
    try { const R = await dbCall('POST', { action: 'shadow' }); if (box) box.innerHTML = dbView(R); S.log && S.log('Pemindahan bayangan C2 dijalankan', 'db');
      H.toast(R.identical ? 'Pemindahan selesai – data sama 100%.' : 'Pemindahan selesai tetapi ada perbezaan – sila semak.', R.identical ? 'ok' : 'warn'); }
    catch (e) { H.toast('Pemindahan gagal: ' + e.message, 'bad'); if (btn) { btn.disabled = false; btn.textContent = 'Cuba semula'; } }
  });
  const TABS = [['config', 'Tetapan', tabConfig, configAfter], ['users', 'Pengguna & peranan', tabUsers, usersAfter], ['access', 'Matriks akses', tabAccess], ['data', 'Data', tabData], ['db', 'Pangkalan data', tabDb, dbAfter], ['audit', 'Jejak audit', tabAudit, auditAfter]];
  V.admin = {
    title: 'Pentadbiran',
    render(tab = 'config') {
      if (!E.can('admin')) return H.empty('Pentadbiran terhad kepada Pentadbir SPPE.');
      const t = TABS.find(x => x[0] === tab) || TABS[0];
      return `<div class="page-h"><div><h1>Pentadbiran</h1><p class="muted">Tetapan sistem, akses pengguna, data dan rekod aktiviti Halatuju 2035.</p></div></div>`
        + summary() + H.tabs('admin', TABS.map(x => [x[0], x[1]]), t[0]) + `<div class="adm-body">${t[2]()}</div>`;
    },
    after(tab = 'config') { const t = TABS.find(x => x[0] === tab) || TABS[0]; if (t[3]) t[3](); }
  };
})(window.PULSE);
