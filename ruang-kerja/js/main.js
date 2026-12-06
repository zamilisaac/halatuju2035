/* Halatuju 2035 · application shell: router, icon rail navigation, event delegation, boot */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG, A = P.A;
  const I = {
    dashboard: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    kerangka: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    teras: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7l3 9M16 7l-3 9M8.5 6h7"/>',
    negeri: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    saringan: '<path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/><path d="M5 21h14"/>',
    framework: '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"/>',
    initiatives: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    extraction: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    submissions: '<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    earlywarning: '<path d="M12 3l10 18H2zM12 10v4M12 17.5h.01"/>',
    insights: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    impact: '<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>',
    performance: '<path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z"/>',
    notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    glosari: '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11M9 8h5"/>',
    reports: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h6"/>',
    admin: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'
  };
  const NAV = [
    ['dashboard', 'Utama'], ['kerangka', 'Kerangka Produktiviti & Hala Tuju 2035'], ['teras', 'Teras & Agensi · Urus setia'], ['saringan', 'Program Produktiviti Negara · Program'], ['framework', 'Kerangka KPI'], ['initiatives', 'Program'], '|',
    ['submissions', 'Kemas Kini'], '|',
    ['earlywarning', 'Amaran Awal'], ['impact', 'Penilaian Impak'], '|',
    ['performance', 'Pengurusan Prestasi'], ['notifications', 'Notifikasi'], ['reports', 'Laporan']
  ];
  const ico = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const app = P.app = { q: {}, route: '' };

  const parse = () => {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'dashboard';
    const [route, ...rest] = h.includes('--') ? h.split('--') : h.split('/');
    return [route, rest.join('--') || undefined];
  };

  /* ---- jadual mesra mudah alih ----
     1. setiap .tbl dibalut .tbl-wrap, jika tidak kandungannya dipotong terus
        oleh .card { overflow: hidden } dan tidak boleh dicapai langsung.
     2. pada telefon, jadual biasa ditukar kepada senarai kad (label/nilai)
        supaya pengguna nampak SEMUA lajur tanpa perlu meleret ke tepi.
        Jadual matriks/banding dikecualikan kerana bentuknya memang grid. */
  const NO_CARDS = ['mtx', 'heat-t', 'cmp'];
  const cardable = t => {
    if (NO_CARDS.some(c => t.classList.contains(c))) return false;
    const hr = t.tHead && t.tHead.rows;
    if (!hr || hr.length !== 1) return false;
    const th = [...hr[0].cells];
    if (th.length < 4 || th.length > 14) return false;
    return !th.some(c => c.colSpan > 1);
  };
  P.prepTables = root => {
    root.querySelectorAll('.tbl').forEach(t => {
      if (!t.closest('.tbl-wrap')) { const w = document.createElement('div'); w.className = 'tbl-wrap'; t.parentNode.insertBefore(w, t); w.appendChild(t); }
      const wrap = t.closest('.tbl-wrap');
      if (!cardable(t)) { wrap.classList.remove('as-cards'); return; }
      const labels = [...t.tHead.rows[0].cells].map(c => (c.textContent || '').trim());
      // Tajuk kad = lajur pertama yang labelnya bermakna DAN selnya benar-benar
      // mengandungi teks. Tanpa syarat kedua, lajur kotak pilih ('Banding')
      // menjadi tajuk dan kad bermula dengan kotak kosong.
      const probe = t.tBodies[0] && t.tBodies[0].rows[0];
      const txtOf = i => probe && probe.cells[i] ? (probe.cells[i].textContent || '').trim() : '';
      let ti = labels.findIndex((l, i) =>
        l.replace(/[^\p{L}\p{N}]/gu, '').length >= 3 && txtOf(i).replace(/\s/g, '').length >= 3);
      if (ti < 0) ti = labels.findIndex((l, i) => txtOf(i).replace(/\s/g, '').length >= 3);
      if (ti < 0) ti = 0;
      const SHOWN = 3;   // medan yang kelihatan sebelum pengguna menekan "lagi"
      t.tBodies[0] && [...t.tBodies[0].rows].forEach(r => {
        if (r.cells.length !== labels.length) return;
        let shown = 0, extra = 0;
        [...r.cells].forEach((c, i) => {
          if (labels[i]) c.setAttribute('data-label', labels[i]); else c.setAttribute('data-nolabel', '');
          if (i === ti) { c.setAttribute('data-title', ''); return; }
          // beberapa cip/pautan dalam satu sel → dibalut supaya mengalir sebaris, bukan setiap satu menjadi sel grid yang meregang
          if (c.children.length > 1 && !c.querySelector(':scope > .tc-v')) { const v = document.createElement('span'); v.className = 'tc-v'; while (c.firstChild) v.appendChild(c.firstChild); c.appendChild(v); }
          const empty = !(c.textContent || '').trim() && !c.querySelector('input,button,a,svg');
          if (empty) { c.classList.add('tc-empty'); return; }
          if (shown < SHOWN) { shown++; return; }
          c.classList.add('tc-extra'); extra++;
        });
        // satu baris kad tidak sepatutnya memaksa pengguna meleret 12 medan
        if (extra > 1 && !r.querySelector('.tc-more')) {
          const td = document.createElement('td');
          td.className = 'tc-more'; td.setAttribute('data-nolabel', '');
          td.innerHTML = `<button type="button" class="btn xs tc-b" data-a="row-more" aria-expanded="false">+ ${extra} medan lagi</button>`;
          r.appendChild(td);
        } else if (extra === 1) {
          r.querySelector('.tc-extra')?.classList.remove('tc-extra');
        }
      });
      // senarai panjang dipendekkan: 8 kad dahulu, selebihnya atas permintaan,
      // supaya satu halaman tidak menjadi 28,000px pada telefon
      const rows = t.tBodies[0] ? [...t.tBodies[0].rows] : [];
      const CAP = 8;
      if (rows.length > CAP + 2) {
        rows.forEach((r, i) => r.classList.toggle('tc-rowhide', i >= CAP));
        wrap.classList.add('clamped');
        if (!wrap.nextElementSibling?.classList.contains('tc-rows-more')) {
          const p = document.createElement('p'); p.className = 'tc-rows-more';
          p.innerHTML = `<button type="button" class="btn tc-rb" data-a="rows-more" aria-expanded="false">Papar semua ${rows.length} rekod</button>`;
          wrap.parentNode.insertBefore(p, wrap.nextSibling);
        }
      }
      wrap.classList.add('as-cards');
    });
    // placeholder penuh terpotong di tengah ayat pada telefon
    if (innerWidth <= 560) root.querySelectorAll('input[placeholder]').forEach(i => {
      if (!i.dataset.phFull) i.dataset.phFull = i.placeholder;
      if (i.dataset.phFull.length <= 26) return;
      i.placeholder = i.dataset.input === 'gsearch' ? 'Cari istilah\u2026'
        : i.dataset.input === 'search' ? 'Cari inisiatif, KPI, negeri\u2026'
        : i.dataset.phFull.slice(0, 22).trim() + '\u2026';
    });
    if (innerWidth > 820) return;
    // Baris penapis: 7 pemilih penuh skrin bermakna 700px sebelum kandungan
    // pertama. Pada telefon ia dilipat menjadi satu panel.
    root.querySelectorAll('.row').forEach(row => {
      if (row.closest('.filt') || row.querySelectorAll('select, input[type=search], .chk').length < 3) return;
      const dt = document.createElement('details');
      dt.className = 'filt'; if (app._filtOpen) dt.open = true;
      const n = [...row.querySelectorAll('select')].filter(x => x.value).length;
      dt.innerHTML = `<summary><span>Penapis</span>${n ? `<em class="filt-n">${n}</em>` : ''}<i aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></i></summary>`;
      row.parentNode.insertBefore(dt, row);
      dt.appendChild(row);
      dt.addEventListener('toggle', () => { app._filtOpen = dt.open; });
    });
    root.querySelectorAll('.tbl-wrap:not(.as-cards)').forEach(w => {
      if (w.scrollWidth > w.clientWidth + 8 && !w.previousElementSibling?.classList.contains('tbl-scroll-hint')) {
        const h = document.createElement('p'); h.className = 'tbl-scroll-hint'; h.textContent = '\u2194 Leret jadual ke kiri/kanan untuk lihat semua lajur';
        w.parentNode.insertBefore(h, w);
      }
    });
  };

  app.render = () => {
    if (!S.state) return;   // belum log masuk / data belum dimuat
    const [route, param] = parse();
    if (route !== app.route || param !== app.param) { app.q = {}; app.route = route; app.param = param; }
    const view = (route === 'extraction' ? P.V.submissions : P.V[route]) || P.V.dashboard;   // Ekstrak Data AI disembunyikan buat sementara
    const u = S.user(), unread = E.notifs().filter(n => !n.read && E.forMe(n, u)).length;
    const SEC = { negeri: ['negeri', 'teras', 'agensi', 'kerangka'], initiatives: ['initiatives', 'initiative', 'framework', 'saringan'] };
    const on = r => r === route || (route === 'sector' && r === 'dashboard') || (SEC[r] || []).includes(route);
    // ---- Top navigation (dropdown groups) ----
    const GROUPS = [
      ['Pemantauan', [['negeri', 'Struktur', 'Negeri · teras & agensi · Hala Tuju 2035'], ['initiatives', 'Program', 'Senarai program · Kad Skor Bahagian · cadangan'], ['submissions', 'Kemas Kini', 'Hantar kemas kini & pantau yang lewat']]],
      ['Analisis & Laporan', [['earlywarning', 'Amaran Awal', 'Skor risiko & ketepatan amaran'], ['impact', 'Penilaian Impak', 'Adakah program berkesan?'], ['performance', 'Pengurusan Prestasi', 'Kedudukan, semakan & Pemecut 100 hari'], ['reports', 'Laporan', 'Laporan rasmi satu klik']]]
    ];
    app.GROUPS_ALL = GROUPS.map(g => [g[0], g[1].slice()]);   // senarai penuh untuk Matriks akses
    // sembunyikan halaman yang tidak dibenarkan untuk peranan ini (config.js › PAGE_ACCESS)
    GROUPS.forEach(g => { g[1] = g[1].filter(x => E.pageOk(x[0]) && !E.hidden(x[0])); });
    for (let gi = GROUPS.length - 1; gi >= 0; gi--) if (!GROUPS[gi][1].length) GROUPS.splice(gi, 1);
    const grpOn = g => g[1].some(x => on(x[0]));
    app.GROUPS = GROUPS;
    const initials = n => String(n || '?').replace(/\[|\]/g, '').split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'P';
    const sso = !!(P.auth && P.auth.identity);
    const roleGroups = {}; S.state.users.slice(0, 80).forEach(x => { (roleGroups[x.role] = roleGroups[x.role] || []).push(x); });
    const SVG = { search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M12 18v-6M9 15l3 3 3-3"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/>' };
    document.getElementById('sidebar').innerHTML = `<div class="tn-in">
      <a href="#dashboard" class="tn-logo" aria-label="${C.appName} – laman utama, Perbadanan Produktiviti Malaysia"><img src="img/mpc-mark.png" alt="MPC"><span class="tn-sep" aria-hidden="true"></span><b>HALATUJU</b><small class="tn-tag">2035</small></a>
      <nav class="tn-menu" id="tn-menu" aria-label="Menu utama">
        <div class="tn-dh"><b>Menu</b><button class="tn-x" data-a="menu" aria-label="Tutup menu">✕</button></div>
        ${E.pageOk('dashboard') ? `<a href="#dashboard" class="tn-link ${on('dashboard') ? 'on' : ''}">Utama</a>` : ''}
        ${GROUPS.map((g, gi) => `<div class="dd ${grpOn(g) ? 'on' : ''}" style="--i:${gi}"><button class="dd-b" aria-haspopup="true" aria-expanded="false">${g[0]}<i aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></i></button>
          <div class="dd-m" role="menu"><div class="dd-g">${g[1].map(([r, l, d]) => `<a href="#${r}" role="menuitem" class="${on(r) ? 'on' : ''}"><span class="dd-i">${ico(I[r] || I.dashboard)}</span><span><b>${l}${r === 'notifications' && unread ? ` <em class="dotb in">${unread}</em>` : ''}</b><small>${d}</small></span></a>`).join('')}</div></div></div>`).join('')}
        ${E.can('admin') ? `<a href="#admin" class="tn-link ${route === 'admin' ? 'on' : ''}">Pentadbiran</a>` : ''}
      </nav>
      <div class="tn-r">
        <button class="tn-ic tn-search" data-a="cmdk" aria-label="Cari (Ctrl+K)" title="Cari halaman, program, KPI, sektor atau negeri">${ico(SVG.search)}<span class="tn-sl">Cari…</span><kbd>Ctrl K</kbd></button>
        <button class="tn-ic" data-a="page-help" aria-label="Bantuan: apa halaman ini?" title="Apa halaman ini? · lawatan berpandu">${ico(SVG.help)}</button>
        ${sso ? `<span id="sync-badge" class="sync-b" data-s="${S.syncState}" role="status"></span>` : ''}
        ${E.pageOk('notifications') ? `<a href="#notifications" class="tn-ic tn-bell" aria-label="Notifikasi (${unread} baharu)" title="Notifikasi">${ico(I.notifications)}${unread ? `<span class="dotb">${unread > 99 ? '99+' : unread}</span>` : ''}</a>` : ''}
        <a href="#reports" class="btn primary cta tn-cta" title="Jana laporan">${ico(SVG.doc)}<span class="cta-l">Jana laporan</span></a>
        <div class="dd me-dd"><button class="me-b" aria-haspopup="true" aria-expanded="false" title="${sso ? 'Akaun saya' : 'Lihat sebagai (peranan)'}"><span class="av">${U.esc(initials(u.name))}</span><span class="me-t"><b>${U.esc(String(u.name || '').replace(/\[|\]/g, ''))}</b><small>${U.esc(H.statusBM(u.role))}</small></span><i aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></i></button>
          <div class="dd-m me-m" role="menu"><div class="me-h"><span class="av lg">${U.esc(initials(u.name))}</span><div><b>${U.esc(String(u.name || '').replace(/\[|\]/g, ''))}</b><small>${U.esc(H.statusBM(u.role))}${u.sectorId ? ' · ' + u.sectorId : ''}</small></div></div>
            ${sso ? `<p class="me-n">${U.esc(u.email || '')}<br>Log masuk melalui Microsoft Entra ID. Peranan ditetapkan oleh pentadbir.</p>
            <div class="me-act"><button class="btn sm" data-auth="logout">Log keluar</button></div></div></div>` : `<p class="me-n">Lihat sistem sebagai peranan lain (demo kawalan akses)</p>
            <div class="me-l">${Object.entries(roleGroups).map(([r, us]) => `<div class="me-g"><span>${U.esc(H.statusBM(r))}</span>${us.slice(0, 12).map(x => `<button class="${x.id === u.id ? 'on' : ''}" data-a="who-set" data-id="${x.id}">${U.esc(String(x.name).replace(/\[|\]/g, ''))}</button>`).join('')}</div>`).join('')}</div></div></div>`}
        <button class="tn-ic burger" data-a="menu" aria-label="Buka menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div></div><div class="tn-ov" data-a="menu" aria-hidden="true"></div>`;
    // ---- Bar navigasi bawah (telefon) ----
    // Semua navigasi sebelum ini berada di penjuru atas kanan, jauh dari
    // jangkauan ibu jari. Lima destinasi utama diletakkan dalam jangkauan.
    const BOT = [
      ['dashboard', 'Utama', I.dashboard],
      ['negeri', 'Struktur', I.teras],
      ['initiatives', 'Program', I.initiatives],
      ['submissions', 'Kemas Kini', I.submissions]
    ];
    let bn = document.getElementById('botnav');
    if (!bn) { bn = document.createElement('nav'); bn.id = 'botnav'; bn.setAttribute('aria-label', 'Navigasi utama'); document.body.appendChild(bn); }
    bn.innerHTML = BOT.filter(([r]) => E.pageOk(r)).map(([r, l, ic]) => `<a href="#${r}" class="${on(r) ? 'on' : ''}" ${on(r) ? 'aria-current="page"' : ''}>${ico(ic)}<span>${l}</span>${r === 'reports' && unread ? `<em class="dotb">${unread > 99 ? '99+' : unread}</em>` : ''}</a>`).join('')
      + `<button data-a="menu" aria-label="Buka menu" aria-expanded="false">${ico('<path d="M4 7h16M4 12h16M4 17h16"/>')}<span>Menu</span></button>`;

    document.getElementById('topbar').innerHTML = `<div class="crumbs"><a href="#dashboard">${C.appName}</a> <span>/</span> <b>${U.esc(view.title)}</b></div><span class="small muted">Tempoh laporan <b>${E.reportingPeriod()}</b> · tarikh akhir ${U.dt(E.dueDate())}</span>`;
    const ft = document.getElementById('footer'); if (ft && !ft.innerHTML) ft.innerHTML = `<div class="ft-in"><div class="ft-b"><img class="ft-logo" src="img/mpc-logo.png" alt="Perbadanan Produktiviti Malaysia (MPC)"><a href="#dashboard" class="tn-logo"><b>HALATUJU</b><small class="tn-tag">2035</small></a>
      <p class="small"><b>P</b>emantauan, <b>R</b>isiko, <b>I</b>mpak, <b>S</b>asaran, <b>M</b>etrik, <b>A</b>nalitik.<br>Sistem Pemantauan & Penilaian bagi<br>Kajian Kerangka dan Hala Tuju Produktiviti Negara 2035.<br>${C.org}</p></div>
      ${GROUPS.map(g => `<div><h4>${g[0]}</h4>${g[0] === 'Pemantauan' && E.pageOk('dashboard') ? '<a href="#dashboard">Utama</a>' : ''}${g[1].map(([r, l]) => `<a href="#${r}">${l}</a>`).join('')}</div>`).join('')}</div>
      <div class="ft-c small">© ${new Date().getFullYear()} Perbadanan Produktiviti Malaysia (MPC) · Prototaip – data demo kecuali dinyatakan</div>`;
    document.body.classList.toggle('is-home', !!view.home);
    let html;
    // halaman yang dibuang/KIV: alamat lama dihala semula (penanda halaman lama tidak rosak)
    if (E.hidden(route)) { location.replace('#' + (route === 'kerangka' ? 'negeri' : 'dashboard')); return; }
    const vr = route === 'extraction' ? 'submissions' : (P.V[route] ? route : 'dashboard');
    if (!E.paramOk(route, param)) html = H.empty('Halaman ini di luar sektor anda.');
    else if (!E.pageOk(vr)) html = H.empty('Halaman ini tidak tersedia untuk peranan anda (' + U.esc(H.statusBM(S.user().role)) + ').');
    else try { html = view.render(param); } catch (e) { console.error(e); html = H.empty('Ralat memaparkan halaman: ' + U.esc(e.message)); }
    if (false && P.helpBox) { const hb = P.helpBox(route in P.V ? route : 'dashboard'); html = view.home ? (html.includes('<section class="cc-head"') ? html.replace('<section class="cc-head"', hb + '<section class="cc-head"') : html.replace('<section class="ladder"', hb + '<section class="ladder"')) : hb + html; }   // laman utama: kotak bantuan di atas, bukan di tengah
    // bar seksyen: halaman yang digabungkan di bawah satu menu (Struktur, Program)
    { const SN = { negeri: [['negeri', 'Negeri'], ['teras', 'Teras & Agensi'], ['kerangka', 'Hala Tuju 2035'], ['teras--urusetia', 'Urus Setia']],
        initiatives: [['initiatives', 'Senarai Program'], ['framework--kadskor', 'Kad Skor Bahagian'], ['saringan', 'Cadangan & Pemilihan']] };
      const sec = Object.keys(SEC).find(k => SEC[k].includes(route)), cur = location.hash.slice(1);
      if (sec && route !== 'initiative' && route !== 'agensi') {
        const items = SN[sec].filter(([h]) => E.pageOk(h.split('--')[0]) && !E.hidden(h.split('--')[0]));
        const act = items.find(([h]) => cur === h) || items.find(([h]) => h.split('--')[0] === route);
        const t = sec === 'negeri' ? 'Struktur' : 'Program';
        if (items.length > 1) html = `<nav class="secnav" aria-label="${t}"><span class="secnav-t">${t}</span>${items.map(([h, l]) => `<a href="#${h}" class="${act && act[0] === h ? 'on' : ''}"${act && act[0] === h ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>` + html;
      } }
    if (S.preview) html = `<div class="pv-bar" role="status"><span>👁 <b>Pratonton sebagai ${U.esc(H.statusBM(S.preview.role))}${S.preview.scope ? ' · ' + U.esc(S.preview.scope) : ''}</b> – paparan dan butang tepat seperti peranan ini. Anda boleh mencuba mengemas kini; tiada apa-apa disimpan dan semua perubahan dibuang bila pratonton ditamatkan.</span><button class="btn sm" data-a="preview-end">Tamat pratonton</button></div>` + html;
    const vEl = document.getElementById('view'); vEl.innerHTML = html;
    vEl.dataset.route = route;   // membolehkan CSS menyasarkan halaman tertentu
    if (app._lastRoute !== route + '|' + param) { app._lastRoute = route + '|' + param; vEl.classList.remove('v-in'); void vEl.offsetWidth; vEl.classList.add('v-in'); }
    document.body.classList.remove('menu-open');
    P.prepTables(vEl);
    P.applyPerms(vEl);
    S.syncBadge();
    if (view.after) try { view.after(param); } catch (e) { console.error(e); }
  };

  /* ---- kawalan akses pada skrin ----
     Butang/medan bagi tindakan yang tidak dibenarkan disembunyikan, dan
     setiap klik disemak sekali lagi (E.canAct) sebelum dijalankan. */
  P.applyPerms = root => {
    // pautan ke halaman yang tidak dibenarkan untuk peranan ini disembunyikan juga
    root.querySelectorAll('a[href^="#"]').forEach(a => {
      const [r, prm] = (a.getAttribute('href') || '').slice(1).split('--');
      if (r && P.V[r] && (!E.pageOk(r) || !E.paramOk(r, prm))) a.style.display = 'none';
    });
    root.querySelectorAll('[data-a],[data-change],[data-submit]').forEach(el => {
      const name = el.dataset.a || el.dataset.change || el.dataset.submit;
      if (E.canAct(name) && inScope(el)) return;
      if (el.tagName === 'FORM') { el.querySelectorAll('input,select,textarea,button').forEach(x => { x.disabled = true; }); return; }
      (el.closest('label.btn') || el).style.display = 'none';
    });
  };
  // rekod yang dirujuk oleh butang (data-id / data-init / data-sector) mesti dalam skop pengguna
  const inScope = el => {
    const name = el.dataset.a || el.dataset.change || el.dataset.submit; if (!E.ACTIONS[name]) return true;
    const d = el.dataset, ids = [d.id, d.init].filter(Boolean);
    if (ids.some(id => S.init(id) && !E.canTouchInit(id))) return false;
    if (d.kpi && S.kpi(d.kpi) && !E.canTouchInit(S.kpi(d.kpi).initiativeId)) return false;
    if (d.sector && !E.canTouchSector(d.sector)) return false;
    if (d.id && S.sector(d.id) && !S.init(d.id) && !E.canTouchSector(d.id)) return false;
    return true;
  };
  const denied = (name, el) => {
    // pratonton: tindakan yang menghantar ke pelayan (muat naik bukti, e-mel) disekat; yang lain hanya dalam memori
    if (S.preview && ['att-add', 'notif-send', 'remind', 'sec-remind', 'db-shadow'].includes(name)) { H.toast('Mod pratonton – tindakan ini tidak dijalankan'); return true; }
    if (E.canAct(name) && (!el || inScope(el))) return false;
    if (E.canAct(name)) { H.toast('Rekod ini di luar skop anda'); return true; }
    H.toast(S.preview ? 'Mod pratonton – baca sahaja' : 'Peranan anda (' + H.statusBM(S.user().role) + ') tidak dibenarkan membuat tindakan ini');
    return true;
  };
  // modal (H.form) juga dilukis semula di luar #view – tapis apabila ia dibuka
  new MutationObserver(() => { const m = document.getElementById('modal-root'); if (m && m.firstChild) P.applyPerms(m); }).observe(document.getElementById('modal-root'), { childList: true, subtree: true });

  /* ---- event delegation ---- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const fn = A[el.dataset.a]; if (!fn) return;
    if (denied(el.dataset.a, el)) { e.preventDefault(); return; }
    if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href') !== '#') { fn({ ...el.dataset, href: true }, el, e); return; }
    e.preventDefault(); fn({ ...el.dataset }, el, e);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.change) { const fn = A[el.dataset.change]; if (fn && !denied(el.dataset.change, el)) fn({ ...el.dataset }, el, e); return; }
    if (el.dataset.q) { app.q[el.dataset.q] = el.type === 'checkbox' ? el.checked : el.value; app.render(); }
  });
  document.addEventListener('input', e => { const el = e.target; if (el.dataset.input && A[el.dataset.input]) A[el.dataset.input]({ ...el.dataset }, el, e); });
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset.submit) return; e.preventDefault();
    if (denied(f.dataset.submit)) return;
    const fn = A[f.dataset.submit]; if (fn) fn({ ...f.dataset }, f, e);
  });
  A['rows-more'] = (d, el) => {
    const w = el.closest('p')?.previousElementSibling; if (!w) return;
    const open = w.classList.toggle('clamped') === false;
    el.setAttribute('aria-expanded', open);
    el.textContent = open ? 'Papar lebih sedikit' : `Papar semua ${w.querySelectorAll('tbody tr').length} rekod`;
  };
  A['row-more'] = (d, el) => {
    const tr = el.closest('tr'); if (!tr) return;
    const open = tr.classList.toggle('open');
    el.setAttribute('aria-expanded', open);
    const n = tr.querySelectorAll('.tc-extra').length;
    el.textContent = open ? 'Tutup medan tambahan' : `+ ${n} medan lagi`;
  };
  const ssoLock = () => { if (P.auth && P.auth.identity) { H.toast('Peranan ditetapkan melalui Microsoft Entra ID'); return true; } return false; };
  A.role = (d, el) => { if (ssoLock()) return; S.state.currentUser = el.value; S.log('Peranan ditukar', S.user().role); S.save(); app.render(); };
  A.who = () => ssoLock() || H.modal('Tukar peranan (demo kawalan akses)', `<p class="small muted">Setiap peranan melihat semua data; yang boleh diubah berbeza – Pegawai Negeri mengubah program di negerinya dan program yang dipimpinnya (PM/APM).</p><div class="who-list">${S.state.users.slice(0, 80).map(x => `<button class="btn ${x.id === S.user().id ? 'primary' : ''}" data-a="who-set" data-id="${x.id}">${U.esc(H.statusBM(x.role))} · ${U.esc(x.name)}</button>`).join('')}</div>`);
  A['preview-start'] = d => {
    const v = id => document.getElementById(id)?.value;
    const scope = { State: v('pv-neg'), Director: v('pv-bhg') }[d.role];
    if (!S.startPreview(d.role, scope, d.role === 'State' ? v('pv-prog') : undefined)) return H.toast('Pratonton hanya untuk Pentadbir');
    location.hash = '#dashboard'; app.render(); window.scrollTo(0, 0);
  };
  A['preview-end'] = () => { S.endPreview(); location.hash = '#admin--access'; app.render(); };
  A['who-set'] = d => { if (ssoLock()) return; S.state.currentUser = d.id; S.save(); H.close(); app.render(); };
  // floating tooltips for the icon rail (not clipped by the rounded shell)
  const tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip);
  document.addEventListener('mouseover', e => {
    const el = e.target.closest('[data-tip]'); if (!el) { tip.classList.remove('show'); return; }
    const r = el.getBoundingClientRect(); tip.textContent = el.dataset.tip;
    const left = r.right + 12 + 300 > innerWidth ? Math.max(8, r.left - 310) : r.right + 12; tip.style.left = left + 'px'; tip.style.top = Math.max(8, r.top + r.height / 2 - 15) + 'px'; tip.classList.add('show');
  });
  const showTip = el => { const r = el.getBoundingClientRect(); tip.textContent = el.dataset.tip; const left = r.right + 12 + 300 > innerWidth ? Math.max(8, r.left - 310) : r.right + 12; tip.style.left = left + 'px'; tip.style.top = Math.max(8, r.top + r.height / 2 - 15) + 'px'; tip.classList.add('show'); };
  document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el); else tip.classList.remove('show'); });
  document.addEventListener('touchstart', e => { const el = e.target.closest('.ii'); if (el) { showTip(el); setTimeout(() => tip.classList.remove('show'), 4000); } }, { passive: true });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-a]:not(button):not(a):not(input):not(select)')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } if (e.key === 'Escape') H.close(); });
  window.addEventListener('scroll', () => tip.classList.remove('show'), true);
  window.addEventListener('hashchange', () => tip.classList.remove('show'));
  A.menu = () => { const o = document.body.classList.toggle('menu-open'); document.querySelectorAll('.burger').forEach(b => b.setAttribute('aria-expanded', o)); };
  /* dropdowns: click to open (touch / keyboard), hover on desktop */
  document.addEventListener('click', e => {
    const b = e.target.closest('.dd-b, .me-b');
    document.querySelectorAll('#sidebar .dd.open').forEach(d => { if (!b || d !== b.parentElement) { d.classList.remove('open'); d.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false'); } });
    if (b) { const d = b.parentElement, o = d.classList.toggle('open'); b.setAttribute('aria-expanded', o); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { document.querySelectorAll('#sidebar .dd.open').forEach(d => d.classList.remove('open')); document.body.classList.remove('menu-open'); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); A.cmdk(); }
  });
  /* kembali ke atas – halaman boleh mencecah 10,000px pada telefon */
  const toTop = document.createElement('button');
  toTop.id = 'totop'; toTop.type = 'button'; toTop.setAttribute('aria-label', 'Kembali ke atas halaman');
  toTop.innerHTML = ico('<path d="M12 19V5M5 12l7-7 7 7"/>');
  toTop.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); document.getElementById('view')?.focus({ preventScroll: true }); });
  document.body.appendChild(toTop);
  let ttRaf = 0;
  addEventListener('scroll', () => { if (ttRaf) return; ttRaf = requestAnimationFrame(() => { ttRaf = 0; toTop.classList.toggle('show', scrollY > 900); }); }, { passive: true });

  /* header shrinks on scroll */
  let sc = false, raf = 0; window.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const y = window.scrollY, v = sc ? y > 2 : y > 24; if (v !== sc) { sc = v; document.body.classList.toggle('scrolled', v); } }); }, { passive: true });
  /* command palette (Ctrl/⌘ K) */
  A.cmdk = () => {
    const pages = (app.GROUPS || []).flatMap(g => g[1].map(([r, l, d]) => ({ ic: '→', l, s: g[0] + ' · ' + d, h: '#' + r }))).concat(E.can('admin') ? [{ ic: '→', l: 'Pentadbiran', s: 'Tetapan, pengguna, data', h: '#admin' }] : []);
    const data = () => [
      ...C.STATES.map(x => ({ ic: '📍', l: x[1], s: 'Negeri', h: '#dashboard--' + x[0] })),
      ...E.visibleSectors().map(x => ({ ic: '◆', l: `${x.id} · ${x.name}`, s: 'Sektor', h: '#sector--' + x.id })),
      ...E.visibleInits().map(x => ({ ic: '▤', l: `${x.id} · ${x.name}`, s: 'Program · ' + (x.leadAgencyId || ''), h: '#initiative--' + x.id })),
      ...S.state.kpis.filter(x => x.initiativeId && E.visibleSectors().some(s => s.id === x.sectorId)).map(x => ({ ic: '◎', l: `${x.id} · ${x.name}`, s: 'KPI', h: '#initiative--' + x.initiativeId })),
      ...(P.GLOSSARY || []).map(([t]) => ({ ic: '?', l: t, s: 'Glosari', h: '#glosari' }))];
    let root = document.getElementById('cmdk'); if (root) root.remove();
    root = document.createElement('div'); root.id = 'cmdk';
    root.innerHTML = `<div class="ck-box" role="dialog" aria-label="Cari"><div class="ck-in">${ico('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')}<input placeholder="Cari halaman, program, KPI, sektor, negeri…" aria-label="Cari" autocomplete="off"><kbd>Esc</kbd></div><div class="ck-res" role="listbox"></div><div class="ck-f"><span><kbd>↑</kbd><kbd>↓</kbd> pilih</span><span><kbd>Enter</kbd> buka</span><span><kbd>Esc</kbd> tutup</span></div></div>`;
    document.body.appendChild(root); requestAnimationFrame(() => root.classList.add('show'));
    const inp = root.querySelector('input'), res = root.querySelector('.ck-res'); let items = [], k = 0;
    const close = () => { root.classList.remove('show'); setTimeout(() => root.remove(), 180); };
    const draw = () => {
      const t = inp.value.trim().toLowerCase();
      items = t ? pages.concat(data()).filter(x => (x.l + ' ' + x.s).toLowerCase().includes(t)).slice(0, 12) : pages;
      k = Math.min(k, Math.max(0, items.length - 1));
      res.innerHTML = (t ? '' : '<div class="ck-sec">Halaman</div>') + (items.map((x, n) => `<a href="${x.h}" class="${n === k ? 'on' : ''}" data-n="${n}"><i>${x.ic}</i><span><b>${U.esc(x.l)}</b><small>${U.esc(x.s)}</small></span></a>`).join('') || '<div class="ck-none">Tiada padanan</div>');
      res.querySelector('a.on')?.scrollIntoView({ block: 'nearest' });
    };
    inp.oninput = () => { k = 0; draw(); };
    inp.onkeydown = e => { if (e.key === 'ArrowDown') { k = Math.min(k + 1, items.length - 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { k = Math.max(k - 1, 0); draw(); e.preventDefault(); } else if (e.key === 'Enter' && items[k]) { location.hash = items[k].h; close(); } else if (e.key === 'Escape') close(); };
    res.onclick = e => { if (e.target.closest('a')) close(); };
    root.onclick = e => { if (e.target === root) close(); };
    draw(); inp.focus();
  };
  window.addEventListener('hashchange', app.render);

  /* ---- boot ---- */
  const boot = async identity => {
    const remote = identity ? await S.loadRemote() : false;
    if (!remote) S.load();
    if (identity) S.signIn(identity);
    if (P.DOSM) P.applyDOSMKpis();
    AI.revalidateAll();
    const last = S.state.lastAutomation && U.iso(S.state.lastAutomation);
    if (last !== U.iso(new Date())) AI.runAutomation();   // daily automation cycle
    // Lawatan pertama: notifikasi sejarah demo tidak dikira sebagai "baharu",
    // supaya pengguna tidak disambut dengan lencana 19 notifikasi.
    if (S.fresh) S.state.notifications.forEach(n => { n.read = true; });
    S.save();
    if (S.remote && S.remote.seed) S.push();   // pelayan kosong: simpan data permulaan segera
    app.render();
  };
  // 1) log masuk (jika diaktifkan)  2) data DOSM dimuat dahulu supaya paparan
  // pertama sudah guna angka terkini (had 2.5 saat)
  P.auth.ready().then(identity => {
    const go = () => boot(identity);
    Promise.race([P.loadDOSM(), new Promise(r => setTimeout(() => r(false), 2500))]).then(go, go);
  });
})(window.PULSE);

/* ---- Versi baharu tersedia ----
   Halatuju 2035 ialah aplikasi satu halaman: tab yang dibuka sebelum deploy terus menjalankan
   kod lama sehingga dimuat semula. Semak index.html setiap 5 minit dan setiap kali tab
   kembali aktif; jika nombor versi (?v=) berubah, paparkan jalur dengan butang Muat semula. */
(function () {
  const mine = (document.querySelector('script[src*="js/main.js?v="]') || {}).src || '';
  const cur = (mine.match(/\?v=([\w-]+)/) || [])[1];
  if (!cur) return;
  let shown = false;
  const check = async () => {
    if (shown || document.hidden) return;
    try {
      const html = await (await fetch('index.html', { cache: 'no-store' })).text();
      const v = (html.match(/js\/main\.js\?v=([\w-]+)/) || [])[1];
      if (!v || v === cur) return;
      shown = true;
      const bar = document.createElement('div');
      bar.className = 'upd-bar'; bar.setAttribute('role', 'status');
      bar.innerHTML = '<span>Versi baharu Halatuju 2035 tersedia.</span><button type="button" class="btn xs primary">Muat semula</button>';
      bar.querySelector('button').onclick = () => location.reload();
      document.body.appendChild(bar);
    } catch (e) { /* luar talian – cuba lagi kemudian */ }
  };
  setInterval(check, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', check);
  window.addEventListener('focus', check);
})();
