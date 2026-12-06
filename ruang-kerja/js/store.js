/* Halatuju 2035 · data store (browser localStorage), demo data generator, audit log */
(function (P) {
  const U = P.U, C = P.CONFIG;
  const S = { state: null };

  S.blank = () => ({
    version: 1, demo: false,
    settings: { ...C.DEFAULT_SETTINGS },
    sectors: C.SECTORS.map(s => ({ ...s })).concat([{ id: 'RN', name: 'Rentas sektor (program MPC)', msic: 'Pelbagai', owner: 'MPC', ownerEmail: '', baseline: 2.2, target: 3.6, color: '#334155' }]),
    proposals: [],
    agencies: C.AGENCIES.map(a => ({ focal: '', email: '', ...a })).concat(C.STATES.map(([c, n]) => ({ id: 'UPEN-' + c, name: 'UPEN ' + n, type: 'Negeri / UPEN', state: c, focal: '', email: '' }))),
    initiatives: [], activities: [], kpis: [], submissions: [], notifications: [], reviews: [],
    accelerators: [], issues: [], evaluations: [], audit: [], users: [],
    currentUser: null, lastAutomation: null
  });

  // Senarai rujukan pihak berkepentingan (config.js › AGENCIES) ditambah ke data yang sudah disimpan
  // tanpa mengubah rekod sedia ada – supaya kementerian/negeri/agensi baharu muncul dalam pilihan borang.
  // peranan lama → model baharu (3 Dis 2026); pengguna demo peranan baharu ditambah pada data demo sahaja
  S.migrateRoles = st => { if (!st || !Array.isArray(st.users)) return;
    const L = { DG: 'KP', KSU: 'KP', Minister: 'KP', 'Sector Owner': 'Viewer', 'Initiative Owner': 'State' };
    st.users.forEach(u => { if (L[u.role]) { u.legacyRole = u.role; u.role = L[u.role]; } });
    if (st.demo || st.users.some(u => u.id === 'u-sppe')) S.demoRoleUsers(st); };
  S.demoRoleUsers = st => { const have = new Set(st.users.map(u => u.id));
    [{ id: 'u-sek', name: 'Pegawai Sekretariat MPC [contoh]', role: 'Secretariat', email: '' },
     { id: 'u-dir-mmt', name: 'Pengarah Bahagian MMT [contoh]', role: 'Director', bahagian: 'MMT', email: '' },
     { id: 'u-neg-jhr', name: 'Pegawai Negeri Johor [contoh]', role: 'State', state: 'JHR', email: '' },
     { id: 'u-neg-sro', name: 'Pegawai MPC SRO [contoh]', role: 'State', office: 'SRO', email: '' }].forEach(u => { if (!have.has(u.id)) st.users.push(u); }); };
  S.syncRef = st => { if (!st || !Array.isArray(st.agencies)) return; if (!Array.isArray(st.activities)) st.activities = []; S.migrateRoles(st); const have = new Set(st.agencies.map(a => a.id));
    C.AGENCIES.forEach(a => { if (!have.has(a.id)) st.agencies.push({ focal: '', email: '', ...a }); }); };
  S.load = () => {
    try { const raw = localStorage.getItem(C.storageKey); if (raw) { S.state = JSON.parse(raw); S.syncRef(S.state); S.state.settings = { ...C.DEFAULT_SETTINGS, ...S.state.settings }; if (JSON.stringify(S.state.settings.reminderDays) === '[14,7,1]') S.state.settings.reminderDays = [28, 14, 7, 1]; return; } } catch (e) { console.warn(e); }
    S.state = C.INITIATIVES.length ? S.fromConfig() : S.demo();
    S.fresh = true;
    S.save();
  };
  S.save = () => {
    if (S.preview) return;   // mod pratonton: baca sahaja
    // selepas data diganti (import/reset), pastikan pengguna log masuk kekal pengguna semasa
    if (P.auth && P.auth.identity && S.state.currentUser !== P.auth.identity.id) S.signIn(P.auth.identity);
    try { localStorage.setItem(C.storageKey, JSON.stringify(S.state)); } catch (e) { console.warn('Storan tidak tersedia', e); }
    if (S.remote && S.remote.canWrite) S.queuePush();
  };

  /* ---- storan pelayan (Cloudflare D1 melalui /api/state) ----
     Aktif hanya apabila log masuk Microsoft diaktifkan DAN D1 telah
     disambung. Jika tidak, sistem kekal menggunakan storan pelayar. */
  S.remote = null;            // { version, canWrite, updatedAt, updatedBy }
  S.syncState = 'local';      // local | synced | saving | error | conflict
  const api = async (method, body) => {
    const tok = await P.auth.getToken(); if (!tok) throw new Error('tiada token');
    return fetch('api/state', { method, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  };
  /* ---- C2.3 · pangkalan data berjadual (/api/v2) ----
     Digunakan hanya apabila pelayan dalam mod 'live' (selepas pertukaran C2.6). Sebelum itu
     aplikasi terus guna /api/state seperti biasa. Prinsip:
     - pelayar menyimpan salinan terakhir dari pelayan (base) dan versi setiap rekod;
     - simpan = hantar rekod yang berubah SAHAJA (bukan seluruh pangkalan data);
     - pelayan menggabung medan berbeza; konflik sebenar → pengguna memilih;
     - setiap 45 saat / bila tab dibuka semula: ambil perubahan orang lain sahaja. */
  const V2C = ['sectors', 'agencies', 'initiatives', 'activities', 'kpis', 'submissions', 'issues', 'proposals', 'reviews', 'accelerators', 'evaluations', 'notifications', 'users', 'audit'];
  const V2_GLOBAL = ['sectors', 'agencies', 'reviews', 'accelerators', 'evaluations'];
  const V2_IGN = { submissions: ['flags', 'confidence'] };   // dikira semula oleh setiap pelayar – bukan perubahan pengguna
  const clone = o => JSON.parse(JSON.stringify(o));
  const norm = (c, r) => { if (!r || !V2_IGN[c]) return JSON.stringify(r); const x = { ...r }; V2_IGN[c].forEach(k => delete x[k]); return JSON.stringify(x); };
  const v2 = S.v2 = { base: null, versions: {}, seq: 0, timer: 0, stats: { lastBytes: 0, lastChanges: 0 } };
  const api2 = async (method, body, q = '') => {
    const tok = await P.auth.getToken(); if (!tok) throw new Error('tiada token');
    return fetch('api/v2' + q, { method, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  };
  const snapshot = st => {
    const b = { _meta: {} };
    V2C.forEach(c => { b[c] = new Map((st[c] || []).filter(r => r && r.id != null).map(r => [String(r.id), clone(r)])); });
    Object.keys(st).forEach(k => { if (k !== 'currentUser' && !V2C.includes(k) && !Array.isArray(st[k])) b._meta[k] = JSON.stringify(st[k] === undefined ? null : st[k]); });
    return b;
  };
  const ensureIds = st => V2C.forEach(c => (st[c] || []).forEach(r => { if (r && typeof r === 'object' && (r.id == null || r.id === '')) r.id = U.uid(c.slice(0, 3)); }));
  // perubahan setempat berbanding salinan pelayan
  S.v2Diff = () => {
    const st = S.state, b = v2.base, out = [], me = S.user() || {}, full = P.E.can('edit');
    ensureIds(st);
    for (const c of V2C) {
      const bm = b[c] || new Map(), seen = new Set();
      for (const r of st[c] || []) {
        if (!r || r.id == null) continue; const id = String(r.id); seen.add(id);
        const old = bm.get(id);
        if (!old) out.push({ op: 'put', coll: c, id, base: null, data: r });
        else if (c !== 'audit' && norm(c, old) !== norm(c, r)) out.push({ op: 'put', coll: c, id, base: (v2.versions[c] || {})[id] || 1, prev: old, data: r });
      }
      if (c !== 'audit') for (const id of bm.keys()) if (!seen.has(id)) out.push({ op: 'del', coll: c, id, base: (v2.versions[c] || {})[id] || 1 });
    }
    for (const k of Object.keys(st)) {
      if (k === 'currentUser' || V2C.includes(k) || Array.isArray(st[k])) continue;
      if (JSON.stringify(st[k] === undefined ? null : st[k]) !== b._meta[k]) out.push({ op: 'put', coll: '_meta', id: k, data: { value: st[k] === undefined ? null : st[k] } });
    }
    // jangan hantar perubahan yang pasti ditolak (data rujukan / tetapan / pengguna lain) bagi peranan bukan penyunting
    return full ? out : out.filter(ch => !V2_GLOBAL.includes(ch.coll) && !(ch.coll === '_meta' && ch.id !== 'lastAutomation') && !(ch.coll === 'users' && ch.id !== String(me.id)));
  };
  const markSent = changes => changes.forEach(ch => {
    if (ch.coll === '_meta') { v2.base._meta[ch.id] = JSON.stringify(ch.data.value); return; }
    if (ch.op === 'del') { v2.base[ch.coll].delete(ch.id); return; }
    v2.base[ch.coll].set(ch.id, clone(ch.data));
  });
  S.loadV2 = async () => {
    const r = await api2('GET'); if (!r.ok) return false;
    const j = await r.json();
    S.remote = { v2: true, version: j.seq, canWrite: !!j.canWrite };
    v2.seq = j.seq; v2.versions = j.versions || {};
    S.state = j.data; v2.base = snapshot(S.state);   // salinan sebelum pembetulan setempat (syncRef) – pembetulan itu dihantar sebagai perubahan
    S.syncRef(S.state); S.state.settings = { ...C.DEFAULT_SETTINGS, ...S.state.settings }; S.fresh = false;
    S.syncState = 'synced';
    clearInterval(v2.timer); v2.timer = setInterval(() => S.v2Pull(), 45000);
    if (!S.v2._vis) { S.v2._vis = true; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.remote && S.remote.v2) S.v2Pull(); }); }
    return true;
  };
  // ambil perubahan orang lain; rekod yang sedang diubah di sini (belum dihantar) tidak ditimpa
  S.v2Pull = async (render = true) => {
    if (!S.remote || !S.remote.v2) return 0;
    let r; try { r = await api2('GET', null, '?since=' + v2.seq); } catch (e) { return 0; }
    if (!r.ok) return 0;
    const j = await r.json(); let n = 0;
    for (const ch of j.changes || []) {
      if (ch.coll === '_meta') { if (JSON.stringify(S.state[ch.id] === undefined ? null : S.state[ch.id]) === v2.base._meta[ch.id]) { S.state[ch.id] = ch.data; v2.base._meta[ch.id] = JSON.stringify(ch.data); n++; } continue; }
      const arr = S.state[ch.coll] = S.state[ch.coll] || [], i = arr.findIndex(x => x && String(x.id) === ch.id), bm = v2.base[ch.coll] || (v2.base[ch.coll] = new Map());
      const dirty = i >= 0 && bm.has(ch.id) && norm(ch.coll, arr[i]) !== norm(ch.coll, bm.get(ch.id));
      if (dirty) continue;
      if (ch.op === 'del') { if (i >= 0) arr.splice(i, 1); bm.delete(ch.id); delete (v2.versions[ch.coll] || {})[ch.id]; n++; continue; }
      if (i >= 0) { if (JSON.stringify(arr[i]) !== JSON.stringify(ch.data)) n++; arr[i] = ch.data; } else { arr.push(ch.data); n++; }
      bm.set(ch.id, clone(ch.data)); (v2.versions[ch.coll] = v2.versions[ch.coll] || {})[ch.id] = ch.version;
    }
    v2.seq = j.seq;
    if (n) { try { localStorage.setItem(C.storageKey, JSON.stringify(S.state)); } catch (e) { }
      if (render && P.app && !document.querySelector('#modal-root .modal')) P.app.render(); }
    return n;
  };
  // konflik sebenar: pengguna memilih nilai siapa
  const FIELD_BM = { name: 'Nama', budget: 'Peruntukan', spent: 'Belanja', owner: 'Pemilik', ownerEmail: 'E-mel pemilik', states: 'Negeri', bahagian: 'Bahagian', agenda: 'Agenda',
    start: 'Tarikh mula', end: 'Tarikh tamat', target: 'Sasaran', baseline: 'Garis dasar', value: 'Nilai', narrative: 'Naratif', evidence: 'Bukti', status: 'Status', period: 'Tempoh', actuals: 'Nilai KPI', milestones: 'Batu tanda', unit: 'Unit', text: 'Isu' };
  const COLL_BM = { initiatives: 'Program', kpis: 'KPI', submissions: 'Kemas kini', activities: 'Aktiviti', issues: 'Isu', users: 'Pengguna', agencies: 'Agensi', proposals: 'Cadangan' };
  const show = v => v == null || v === '' ? '–' : typeof v === 'object' ? (Array.isArray(v) ? v.length + ' item' : '…') : String(v);
  // konflik sebenar: pengguna memilih nilai siapa. Ditutup tanpa memilih = 'later' (perubahan setempat kekal, ditanya semula kemudian)
  const resolve = conflicts => new Promise(done => {
    let chose = false; const pick = v => () => { chose = true; P.H.close(); done(v); };
    const rows = conflicts.map(c => { const mine = (S.state[c.coll] || []).find(x => x && String(x.id) === c.id) || {};
      return `<li>${U.esc(COLL_BM[c.coll] || c.coll)} <b>${U.esc(c.id)}</b>${c.current && c.current.name && c.coll !== 'initiatives' ? ' · ' + U.esc(String(c.current.name).slice(0, 60)) : ''}${c.fields.map(f => `<div class="small">${U.esc(FIELD_BM[f] || f)} – nilai anda: <b>${U.esc(show(mine[f]))}</b> · nilai terkini: <b>${U.esc(show((c.current || {})[f]))}</b></div>`).join('')}</li>`; }).join('');
    const root = P.H.modal('Rekod ini telah diubah oleh pengguna lain', `<p>Pengguna lain telah mengubah medan yang sama sebelum anda menyimpan. Pilih nilai yang hendak dikekalkan:</p><ul class="v2-conf">${rows}</ul>`, [
      { label: 'Terima nilai terkini', cls: '', on: pick('theirs') }, { label: 'Simpan nilai saya', cls: 'primary', on: pick('mine') }]);
    // butang Tutup / ✕ / klik luar: putuskan kemudian
    const obs = new MutationObserver(() => { if (!root.querySelector('.modal')) { obs.disconnect(); if (!chose) done('later'); } });
    obs.observe(root, { childList: true });
  });

  S.pushV2 = async () => {
    let changes = S.v2Diff();
    if (!changes.length) { S.syncState = 'synced'; return; }
    for (let i = 0; i < changes.length; i += 400) {
      const part = changes.slice(i, i + 400), body = JSON.stringify({ changes: part });
      v2.stats = { lastBytes: body.length, lastChanges: part.length };
      const r = await api2('POST', { changes: part });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { markSent(part); (j.results || []).forEach(x => { if (x.version) (v2.versions[x.coll] = v2.versions[x.coll] || {})[x.id] = x.version; }); continue; }
      if (r.status === 409 && j.retry) { await S.v2Pull(false); again = true; return; }   // perlumbaan milisaat: ambil terkini & cuba semula
      if (r.status === 409) {
        const pick = await resolve(j.conflicts || []);
        if (pick === 'later') { S.syncState = 'conflict'; P.H && P.H.toast('Perubahan anda belum disimpan – akan ditanya semula pada simpanan seterusnya.'); return; }
        for (const c of j.conflicts || []) {
          const arr = S.state[c.coll] || [], k = arr.findIndex(x => x && String(x.id) === c.id);
          (v2.versions[c.coll] = v2.versions[c.coll] || {})[c.id] = c.version;
          if (c.current) v2.base[c.coll].set(c.id, clone(c.current)); else v2.base[c.coll].delete(c.id);
          if (pick === 'theirs') { if (c.current) { if (k >= 0) arr[k] = clone(c.current); else arr.push(clone(c.current)); } else if (k >= 0) arr.splice(k, 1); }
        }
        S.syncState = 'conflict'; again = true; P.app && P.app.render(); return;
      }
      if (r.status === 403) {
        // ditolak (di luar skop): pulihkan rekod itu kepada salinan pelayan, kemudian hantar selebihnya
        for (const d of j.denied || []) {
          if (d.coll === '_meta') { S.state[d.id] = JSON.parse(v2.base._meta[d.id] || 'null'); continue; }
          const arr = S.state[d.coll] || [], k = arr.findIndex(x => x && String(x.id) === d.id), old = v2.base[d.coll].get(d.id);
          if (old) { if (k >= 0) arr[k] = clone(old); else arr.push(clone(old)); } else if (k >= 0) arr.splice(k, 1);
        }
        S.syncState = 'error'; P.H && P.H.toast(j.message || 'Perubahan di luar skop anda tidak disimpan.'); P.app && P.app.render();
        if ((j.denied || []).length) again = true; return;
      }
      if (r.status === 423) { S.remote = null; P.H && P.H.toast('Pangkalan data sedang ditukar – sila muat semula halaman.'); return; }
      if (r.status === 401) { P.auth.login(); return; }
      S.syncState = 'error'; console.warn('Simpan gagal', r.status); return;
    }
    S.syncState = 'synced';
    await S.v2Pull(false);   // ambil versi gabungan pelayan bagi rekod yang baru dihantar
  };

  // Pulangkan true jika data dimuat daripada pelayan (atau pelayan kosong dan disemai)
  S.loadRemote = async () => {
    // C2: guna pangkalan data berjadual jika pelayan sudah ditukar (mode live)
    try { const m = await api2('GET', null, '?since=9007199254740991'); if (m.ok) { const mj = await m.json(); if (mj.mode === 'live') return S.loadV2(); } } catch (e) { }
    let r;
    try { r = await api('GET'); } catch (e) { console.warn('API tidak tersedia', e); return false; }
    if (r.status === 503 || r.status === 404) { console.info('Backend D1 belum disambung – guna storan pelayar'); return false; }
    if (r.status === 401) { P.auth.login(); return new Promise(() => { }); }
    if (!r.ok) { console.warn('API', r.status); return false; }
    const j = await r.json();
    S.remote = { version: j.version, canWrite: !!j.canWrite, updatedAt: j.updatedAt, updatedBy: j.updatedBy };
    if (j.data) {
      S.state = j.data; S.syncRef(S.state);
      S.state.settings = { ...C.DEFAULT_SETTINGS, ...S.state.settings };
      S.fresh = false;
    } else {
      // pelayan kosong: semai dengan data semasa (demo/config) pada simpanan pertama
      S.load();
      S.remote.seed = true;
    }
    S.syncState = 'synced';
    return true;
  };
  let pushT = 0, pushing = false, again = false;
  S.queuePush = () => { clearTimeout(pushT); pushT = setTimeout(S.push, 900); };
  // simpan sekarang tanpa menunggu (cth. sebelum menutup halaman / dalam ujian); tunggu sehingga semua selesai
  S.flush = async () => { clearTimeout(pushT); for (let i = 0; i < 5; i++) { while (pushing) await new Promise(r => setTimeout(r, 50)); again = false; await S.push(); if (!again) break; } };
  S.push = async () => {
    if (!S.remote || !S.remote.canWrite) return;
    if (pushing) { again = true; return; }
    pushing = true; S.syncState = 'saving'; S.syncBadge();
    if (S.remote.v2) {   // C2.3: rekod yang berubah sahaja
      try { await S.pushV2(); } catch (e) { S.syncState = 'error'; console.warn('Simpan gagal', e); }
      pushing = false; S.syncBadge(); if (again) { again = false; S.queuePush(); } return;
    }
    try {
      const data = { ...S.state }; delete data.currentUser;
      const r = await api('PUT', { version: S.remote.version, data });
      if (r.ok) { const j = await r.json(); S.remote.version = j.version; S.remote.updatedAt = j.updatedAt; S.syncState = 'synced'; }
      else if (r.status === 409) {
        // pengguna lain telah menyimpan dahulu: muat versi terkini, perubahan terakhir di sini tidak disimpan
        S.syncState = 'conflict';
        const me = S.state.currentUser;
        await S.loadRemote(); S.state.currentUser = me;
        if (P.auth.identity) S.signIn(P.auth.identity);
        try { localStorage.setItem(C.storageKey, JSON.stringify(S.state)); } catch (e) { }
        P.H && P.H.toast('Data telah dikemas kini oleh pengguna lain. Perubahan terakhir anda tidak disimpan – sila ulang.');
        P.app && P.app.render();
      } else if (r.status === 403) {
        // pelayan menolak (di luar sektor / baca sahaja): kembalikan kepada data pelayan
        let msg = 'Perubahan tidak dibenarkan untuk peranan anda.'; try { msg = (await r.json()).message || msg; } catch (e) { }
        S.syncState = 'error';
        const me = S.state.currentUser; await S.loadRemote(); S.state.currentUser = me;
        if (P.auth.identity) S.signIn(P.auth.identity);
        try { localStorage.setItem(C.storageKey, JSON.stringify(S.state)); } catch (e) { }
        P.H && P.H.toast(msg); P.app && P.app.render();
      } else if (r.status === 401) { P.auth.login(); }
      else { S.syncState = 'error'; console.warn('Simpan gagal', r.status); }
    } catch (e) { S.syncState = 'error'; console.warn('Simpan gagal', e); }
    pushing = false; S.syncBadge();
    if (again) { again = false; S.queuePush(); }
  };
  // penunjuk kecil status simpanan di bar atas
  S.syncBadge = () => {
    const el = document.getElementById('sync-badge'); if (!el) return;
    const t = { local: ['Storan pelayar', 'Data disimpan dalam pelayar ini sahaja'], synced: ['Disimpan', 'Data disimpan di pelayan Halatuju 2035'], saving: ['Menyimpan…', 'Sedang menyimpan ke pelayan'], error: ['Gagal simpan', 'Tidak dapat menyimpan ke pelayan – akan dicuba semula pada perubahan seterusnya'], conflict: ['Dikemas kini', 'Data dimuat semula daripada pelayan'] }[S.syncState] || ['', ''];
    el.textContent = t[0]; el.title = t[1]; el.dataset.s = S.syncState;
  };
  addEventListener('online', () => { if (S.remote && S.syncState === 'error') S.queuePush(); });
  S.log = (action, detail = '') => {
    S.state.audit.unshift({ ts: new Date().toISOString(), user: S.realUser()?.name || 'sistem', role: S.realUser()?.role || '', action, detail });
    if (S.state.audit.length > 3000) S.state.audit.length = 3000;
  };
  S.realUser = () => S.state.users.find(u => u.id === S.state.currentUser) || S.state.users[0];
  /* Pratonton sebagai peranan (Pentadbir sahaja): sistem dipaparkan tepat
     seperti peranan lain, dalam mod baca sahaja – tiada apa-apa disimpan. */
  S.preview = null;   // { role, scope?, initiativeId?, state?, bahagian? }
  S.user = () => {
    if (!S.preview) return S.realUser();
    const p = S.preview, BM = P.H ? P.H.statusBM(p.role) : p.role;
    return { id: 'preview', name: 'Pratonton · ' + BM + (p.scope ? ' ' + p.scope : ''), role: p.role, sectorId: p.sectorId, initiativeId: p.initiativeId, state: p.state, office: p.office, bahagian: p.bahagian, email: '' };
  };
  // scope: kod negeri (Pegawai Negeri; pilihan program dipimpin sebagai PM/APM) atau kod Bahagian (Pengarah)
  S.startPreview = (role, scope, prog) => {
    if (S.realUser().role !== 'SPPE Admin') return false;
    const i = role === 'State' && prog ? S.init(prog) : null;
    if (scope === 'NONE') scope = i ? '' : undefined;   // PM/APM sahaja: tiada negeri, hanya program dipimpin
    const off = role === 'State' && P.E.pejabat(scope) ? scope : undefined;   // kod pejabat (SRO) atau kod negeri (JHR)
    S._pvSnap = S._pvSnap || JSON.stringify(S.state);   // salinan data sebelum pratonton – dipulihkan bila tamat
    S.preview = { role, scope: role === 'State' ? [scope === '' ? '' : scope || 'SRO', i && 'PM/APM ' + i.id].filter(Boolean).join(' · ') : scope || undefined, initiativeId: i ? i.id : undefined, sectorId: i ? i.sectorId : undefined,
      office: role === 'State' ? (off || (scope || scope === '' ? undefined : 'SRO')) : undefined, state: role === 'State' && scope && !off ? scope : undefined, bahagian: role === 'Director' ? scope || undefined : undefined };
    return true;
  };
  S.endPreview = () => { S.preview = null; if (S._pvSnap) { S.state = JSON.parse(S._pvSnap); S._pvSnap = null; } };
  /* Log masuk Entra ID: rekod pengguna sebenar ditambah/dikemas kini dan
     dijadikan pengguna semasa. Peranan sentiasa diambil daripada token. */
  S.signIn = id => {
    if (!id) return;
    let sec = id.sectorId;
    if (!sec && id.initiativeId) { const i = S.init(id.initiativeId); sec = i ? i.sectorId : null; }
    const rec = { id: id.id, name: id.name, email: id.email, role: id.role, sectorId: sec || undefined, initiativeId: id.initiativeId || undefined, state: id.state || undefined, office: id.office || undefined, bahagian: id.bahagian || undefined, sso: true };
    const k = S.state.users.findIndex(u => u.id === id.id);
    if (k >= 0) S.state.users[k] = { ...S.state.users[k], ...rec }; else S.state.users.unshift(rec);
    S.state.currentUser = id.id;
    // satu rekod audit bagi setiap sesi pelayar, bukan setiap kali halaman dimuat semula
    let logged = false; try { logged = sessionStorage.getItem('prisma-sso-logged') === id.id; } catch (e) { }
    if (!logged) { const me = S.state.users.find(u => u.id === id.id); if (me) me.lastLogin = new Date().toISOString(); S.log('Log masuk (Microsoft Entra ID)', id.email + ' · ' + id.role + (sec ? ' ' + sec : '')); try { sessionStorage.setItem('prisma-sso-logged', id.id); } catch (e) { } }
  };
  S.sector = id => S.state.sectors.find(s => s.id === id);
  S.init = id => S.state.initiatives.find(i => i.id === id);
  S.kpi = id => S.state.kpis.find(k => k.id === id);
  S.act = id => (S.state.activities || []).find(a => a.id === id);

  /* ---- shared helpers for building records ---- */
  S.newKpi = (init, k) => ({
    id: k.id, initiativeId: init ? init.id : null, sectorId: init ? init.sectorId : k.sectorId,
    name: k.name, type: k.type || 'Output', unit: k.unit || '', formula: k.formula || '', source: k.source || (init ? init.leadAgency : 'DOSM'),
    frequency: k.frequency || 'Quarterly', baseline: +k.baseline || 0, target: +k.target || 0, direction: k.direction || 'up',
    weight: +k.weight || 1, cumulative: k.cumulative !== false && k.cumulative !== 'false',
    startPeriod: k.startPeriod || (init ? U.periodOf(init.start) : C.blueprintStart),
    endPeriod: k.endPeriod || (init ? U.periodOf(init.end) : C.blueprintEnd),
    owner: k.owner || (init ? init.owner : ''), actuals: k.actuals || [],
    // MPB 2.0 / Kad Skor PSO: aktiviti induk, metrik produktiviti, objektif dan sumbangan (mata peratusan) kepada sasaran pertumbuhan
    activityId: k.activityId || null, lever: k.lever || '', objektif: k.objektif || '', contrib: k.contrib === '' || k.contrib == null ? null : +k.contrib,
    baselineYear: +k.baselineYear || null, targetYear: +k.targetYear || null
  });
  S.impactKpi = sec => S.newKpi(null, {
    id: sec.id + '-IMP', sectorId: sec.id, name: 'Pertumbuhan produktiviti buruh – ' + sec.name, type: 'Impact', unit: '% y-o-y',
    baseline: sec.baseline, target: sec.target, source: 'DOSM', cumulative: false, owner: sec.owner
  });
  S.buildUsers = st => {
    const us = [
      { id: 'u-sppe', name: 'Pegawai SPPE [nama]', role: 'SPPE Admin', email: '' },
      { id: 'u-dg', name: 'Ketua Pengarah MPC [nama]', role: 'KP', email: '' },
      { id: 'u-ksu', name: 'KSU [nama]', role: 'KP', email: '' },
      { id: 'u-sek', name: 'Pegawai Sekretariat MPC [contoh]', role: 'Secretariat', email: '' },
      { id: 'u-dir-mmt', name: 'Pengarah Bahagian MMT [contoh]', role: 'Director', bahagian: 'MMT', email: '' },
      { id: 'u-neg-jhr', name: 'Pegawai Negeri Johor [contoh]', role: 'State', state: 'JHR', email: '' },
      { id: 'u-neg-sro', name: 'Pegawai MPC SRO [contoh]', role: 'State', office: 'SRO', email: '' }
    ];
    st.initiatives.forEach(i => us.push({ id: 'u-' + i.id, name: i.owner, role: 'State', sectorId: i.sectorId, initiativeId: i.id, email: i.ownerEmail || '' }));   // PM/APM program = Pegawai Negeri
    return us;
  };

  /* ---- MPC RMK-13 projects (real data from the programme briefing) ---- */
  S.addMPC = st => {
    C.MPC_RMK13.forEach(m => {
      if (st.initiatives.some(i => i.id === m.id)) return;
      const init = { id: m.id, sectorId: 'RN', name: m.name, leadAgencyId: 'MPC', leadAgency: 'Perbadanan Produktiviti Malaysia', coAgencyIds: [], coAgencies: '', owner: '[Pengarah projek MPC]', ownerEmail: '', director: '[Pengarah Kanan MPC]',
        budget: 0, spent: 0, start: '2026-01-01', end: '2030-12-31', status: 'Active', description: m.kpi + (m.note ? '. ' + m.note : ''), milestones: [], states: [],
        agenda: m.agenda, agendas2: m.agendas2 || [], focusType: '', source: '05', source2: '04', leadMode: C.PROG.leadModes[0], stage: 'Dilaksana', real: true, scores: null };
      st.initiatives.push(init);
      st.kpis.push(S.newKpi(init, { id: m.id + '-K1', name: m.kpi, type: 'Output', unit: m.unit, baseline: 0, target: m.target, cumulative: true, source: 'MPC', owner: init.owner }));
    });
  };
  S.demoProposals = (st, R) => {
    const all = C.FRAMEWORK.pemacu.flatMap(p => p.agenda.map(a => a[0]));
    for (let n = 1; n <= 9; n++) st.proposals.push({ id: 'CAD-' + String(n).padStart(2, '0'), name: `[Cadangan program ${n} – contoh]`, agenda: all[Math.floor(R() * all.length)], agendas2: [],
      source: C.PROG.sources[Math.floor(R() * 4)][0], leadMode: C.PROG.leadModes[n % 2], leadAgencyId: ['MPC', 'MITI', 'MIDA', 'SMECORP', 'MDEC', 'KESUMA'][n % 6], coAgencyIds: [], sectorId: st.sectors[Math.floor(R() * 14)].id,
      target: [200, 500, 1000, 3000, 150][n % 5], unit: 'syarikat', outcome: '[Apa yang perlu dicapai]', proposer: '[Pengarah bahagian]', created: U.iso(U.addDays(U.today(), -n * 3)),
      stage: n <= 4 ? 'Dicadang' : 'Dinilai', budget: [2, 5, 8, 12, 3][n % 5] * 1e6, scores: null, panel: n <= 4 ? [] : [1, 2].map(j => ({ by: j === 1 ? '[Penilai panel 1]' : '[Penilai panel 2]', date: new Date().toISOString(), evidence: { A: '[Contoh] Anggaran peningkatan produktiviti 8–12% berdasarkan program serupa', B: '[Contoh] Sasaran syarikat di 5 negeri' }, scores: { A: 2 + Math.floor(R() * 4), B: 2 + Math.floor(R() * 4), C: 1 + Math.floor(R() * 5), D: 2 + Math.floor(R() * 4), E: 1 + Math.floor(R() * 5) } })) });
    st.proposals.forEach(p => { if (p.panel.length) p.scores = Object.fromEntries(C.PROG.criteria.map(([k]) => [k, Math.round(U.mean(p.panel.map(x => x.scores[k])) * 10) / 10])); });
  };

  /* ---- load from CONFIG.INITIATIVES ---- */
  S.fromConfig = () => {
    const st = S.blank();
    C.INITIATIVES.forEach(ci => {
      const init = { coAgencies: '', director: '', spent: 0, status: 'Active', description: '', states: [], ...ci, milestones: (ci.milestones || []).map(m => ({ id: U.uid('m'), done: false, ...m })) };
      delete init.kpis; st.initiatives.push(init);
      (ci.kpis || []).forEach((k, n) => st.kpis.push(S.newKpi(init, { id: k.id || `${init.id}-K${n + 1}`, ...k })));
    });
    st.sectors.forEach(s => st.kpis.push(S.impactKpi(s)));
    S.addMPC(st);
    st.users = S.buildUsers(st); st.currentUser = 'u-sppe';
    return st;
  };

  /* ---- DEMO DATA (placeholders, clearly labelled) ---- */
  S.demo = () => {
    const st = S.blank(); st.demo = true;
    const R = U.rng(2026), today = U.today();
    const rp = U.pPrev(U.periodOf(today));                 // last completed quarter
    const perf = [1.04, 0.93, 0.74, 0.99, 0.6, 0.87];      // demo sector performance factors
    const phrases = {
      good: ['Pelaksanaan berjalan lancar; sasaran suku tahun tercapai.', 'Sambutan firma memberangsangkan; program melebihi rancangan suku tahun.', 'Bengkel penerimagunaan digital selesai mengikut jadual dengan penyertaan meningkat.'],
      mid: ['Kemajuan stabil tetapi perolehan vendor latihan sedikit lewat.', 'Sambutan sederhana; penyelarasan dengan agensi rakan sedang diperkukuh.', 'Sedikit kelewatan pelaporan data dari pejabat negeri; kemajuan keseluruhan mengikut sasaran.'],
      bad: ['Kelewatan ketara akibat kekurangan tenaga kerja mahir dan proses kelulusan yang perlahan.', 'Peruntukan bajet lewat dikeluarkan; proses tender masih tertangguh.', 'Permintaan rendah daripada PMKS dan kekurangan kesediaan teknologi; cabaran mencapai sasaran.', 'Kelulusan kawal selia lewat, isu penyelarasan antara agensi masih menjadi masalah.']
    };
    const pick = a => a[Math.floor(R() * a.length)];
    st.sectors.forEach((sec, si) => {
      if (sec.id === 'RN') { st.kpis.push(S.impactKpi(sec)); return; }
      const pf = perf[si % perf.length];
      const nInit = 1 + (si % 2);
      for (let k = 1; k <= nInit; k++) {
        const id = `${sec.id}-I0${k}`;
        const endYear = 2027 + ((k + si) % 3);
        const budget = Math.round(15 + R() * 85) * 1e6;
        const init = {
          id, sectorId: sec.id, name: `[Program ${sec.id}-${k} – untuk disahkan]`,
          leadAgency: `[Agensi Peneraju ${id}]`, coAgencies: '[Agensi rakan]', owner: `[Pemilik Program ${id}]`, ownerEmail: '',
          director: `[Pengarah – agensi peneraju ${id}]`, budget, spent: 0, start: '2026-01-01', end: `${endYear}-12-31`,
          status: 'Active', description: '[Objektif & skop untuk diisi]', beneficiaries: Math.round(80 + R() * 420), milestones: [],
          leadAgencyId: (C.NEXUS_LEAD[sec.id] || ['MITI'])[0],
          coAgencyIds: (() => { const pool = ['MPC', 'SMECORP', 'HRDCORP', 'MDEC', 'MATRADE', 'TALENTCORP', 'MIDA', 'DOSM'].concat((C.NEXUS_LEAD[sec.id] || []).slice(1)); const o = []; const n = 2 + Math.floor(R() * 2); while (o.length < n) { const c = pool[Math.floor(R() * pool.length)]; if (!o.includes(c) && c !== (C.NEXUS_LEAD[sec.id] || ['MITI'])[0]) o.push(c); } return o; })(),
          agendas2: (() => { const all = C.FRAMEWORK.pemacu.flatMap(p => p.agenda.map(a => a[0])), o = []; const n = Math.floor(R() * 3); while (o.length < n) { const c = all[Math.floor(R() * all.length)]; if (!o.includes(c)) o.push(c); } return o; })(),
          agenda: (() => { const all = C.FRAMEWORK.pemacu.flatMap(p => p.agenda.map(a => a[0])); return all[Math.floor(R() * all.length)]; })(),
          focusType: R() < 0.55 ? 'Lonjakan' : 'Pengupayaan',
          source: C.PROG.sources[Math.floor(R() * 4)][0], leadMode: C.PROG.leadModes[R() < 0.7 ? 0 : 1], stage: 'Dilaksana',
          scores: { A: 2 + Math.floor(R() * 4), B: 2 + Math.floor(R() * 4), C: 1 + Math.floor(R() * 5), D: 2 + Math.floor(R() * 4), E: 2 + Math.floor(R() * 4) },
          states: (() => { const all = C.STATES.map(x => x[0]), n = 1 + Math.floor(R() * 3), o = []; while (o.length < n) { const c = all[Math.floor(R() * all.length)]; if (!o.includes(c)) o.push(c); } return o; })()
        };
        const p = U.clamp(pf * (0.86 + R() * 0.26), 0.35, 1.25);
        const el = U.clamp((today - new Date(init.start)) / (new Date(init.end) - new Date(init.start)), 0, 1);
        init.spent = Math.round(budget * U.clamp(el * (0.45 + 0.55 * p), 0, 1));
        const nm = 5, span = new Date(init.end) - new Date(init.start);
        for (let m = 1; m <= nm; m++) {
          const due = new Date(new Date(init.start).getTime() + span * m / (nm + 0.3));
          const done = due < today && R() < U.clamp(p * 0.95, 0, 0.98);
          init.milestones.push({ id: U.uid('m'), name: `[Batu tanda ${m}]`, due: U.iso(due), done, doneDate: done ? U.iso(due) : null });
        }
        init.agendas2 = init.agendas2.filter(a => a !== init.agenda);
        init.coAgencyIds = init.coAgencyIds.concat(init.states.map(c => 'UPEN-' + c));
        init.leadAgency = (C.AGENCIES.find(a => a.id === init.leadAgencyId) || {}).name || init.leadAgencyId;
        init.coAgencies = init.coAgencyIds.join(', ');
        st.initiatives.push(init);
        const tpl = [
          { n: 'Firma dibantu / disertakan', type: 'Output', unit: 'firma', t: 200 + Math.round(R() * 400), cum: true },
          { n: 'Pekerja dilatih / ditingkatkan kemahiran', type: 'Output', unit: 'pekerja', t: 1000 + Math.round(R() * 4000), cum: true },
          { n: 'Peningkatan produktiviti firma peserta', type: 'Outcome', unit: '%', t: 10 + Math.round(R() * 10), cum: false }
        ];
        tpl.forEach((t, j) => {
          const kpi = S.newKpi(init, { id: `${id}-K${j + 1}`, name: t.n, type: t.type, unit: t.unit, baseline: 0, target: t.t, cumulative: t.cum, source: init.leadAgency });
          const periods = U.pRange(kpi.startPeriod, rp);
          let last = 0;
          periods.forEach((per, pi) => {
            const n = U.pDiff(kpi.startPeriod, kpi.endPeriod) + 1;
            const plan = kpi.target * (pi + 1) / n;
            const drift = pi >= periods.length - 2 && pf < 0.8 ? 0.85 : 1;  // weak sectors deteriorate recently
            let v = plan * p * drift * (0.9 + R() * 0.2);
            if (t.cum) v = Math.max(v, last);
            v = t.unit === '%' ? Math.round(v * 10) / 10 : Math.round(v);
            last = v;
            const tone = p * drift >= 0.92 ? 'good' : p * drift >= 0.72 ? 'mid' : 'bad';
            const rec = { period: per, value: v, narrative: pick(phrases[tone]), approvedAt: U.addDays(U.pEnd(per), 20 + Math.round(R() * 15)).toISOString(), source: 'Demo' };
            if (per === rp) {
              const r = R();
              if (r < 0.5) kpi.actuals.push(rec);
              else if (r < 0.78) st.submissions.push({ id: U.uid('sub'), kpiId: kpi.id, period: per, value: v * (R() < 0.15 ? 2.4 : 1), narrative: rec.narrative, evidence: R() < 0.7 ? 'report_' + id + '.pdf' : '', status: R() < 0.5 ? 'Submitted' : 'Verified', source: 'Portal', createdAt: U.addDays(U.pEnd(per), 10).toISOString(), history: [{ ts: U.addDays(U.pEnd(per), 10).toISOString(), by: init.owner, action: 'Submitted' }], flags: [], confidence: null });
              // else: missing (not submitted) → triggers reminders/escalation
            } else kpi.actuals.push(rec);
          });
          st.kpis.push(kpi);
        });
      }
      // sector impact KPI (DOSM)
      const imp = S.impactKpi(sec);
      U.pRange(imp.startPeriod, U.pPrev(rp)).forEach((per, pi) => {
        const plan = sec.baseline + (sec.target - sec.baseline) * (pi + 1) / 20;
        imp.actuals.push({ period: per, value: Math.round(plan * (0.75 + perf[si % perf.length] * 0.25) * (0.93 + R() * 0.14) * 10) / 10, narrative: 'Statistik sektor DOSM', approvedAt: U.addDays(U.pEnd(per), 45).toISOString(), source: 'DOSM' });
      });
      st.kpis.push(imp);
      st.issues.push({ id: U.uid('iss'), initiativeId: `${sec.id}-I01`, text: '[Contoh isu] Kelewatan pelantikan vendor', severity: 'Medium', owner: `[Pemilik Program ${sec.id}-I01]`, status: 'Open', created: U.iso(U.addDays(today, -20)) });
    });
    S.addMPC(st); S.demoProposals(st, R);
    st.users = S.buildUsers(st); st.currentUser = 'u-sppe';
    st.audit.push({ ts: new Date().toISOString(), user: 'sistem', role: '', action: 'Data demo dijana', detail: 'Sektor & inisiatif placeholder' });
    return st;
  };

  /* ---- CSV import of sectors / initiatives / KPIs (official programme list) ---- */
  S.importFramework = rows => {
    const st = S.state; let ni = 0, nk = 0, ns = 0;
    rows.forEach(r => {
      const sid = r.Sector_ID; if (!sid) return;
      let sec = S.sector(sid);
      if (!sec) { sec = { id: sid, name: r.Sector_Name || sid, msic: r.MSIC || '', owner: r.Sector_Owner || '', ownerEmail: '', baseline: +r.Sector_Baseline || 0, target: +r.Sector_Target || 0, color: '#' + Math.floor(Math.random() * 0xaaaaaa).toString(16).padStart(6, '0') }; st.sectors.push(sec); st.kpis.push(S.impactKpi(sec)); ns++; }
      else { if (r.Sector_Name) { sec.name = r.Sector_Name; const imp = st.kpis.find(k => k.id === sid + '-IMP'); if (imp) imp.name = 'Pertumbuhan produktiviti buruh – ' + sec.name; } if (r.Sector_Owner) sec.owner = r.Sector_Owner; if (r.MSIC) sec.msic = r.MSIC; if (r.Sector_Target) sec.target = +r.Sector_Target; if (r.Sector_Baseline) sec.baseline = +r.Sector_Baseline; }
      if (!r.Initiative_ID) return;
      let init = S.init(r.Initiative_ID);
      if (!init) { init = { id: r.Initiative_ID, sectorId: sid, name: r.Initiative_Name || r.Initiative_ID, leadAgency: r.Lead_Agency || '', coAgencies: r.Co_Agencies || '', owner: r.Owner || '', ownerEmail: r.Owner_Email || '', director: r.Director || '', budget: +r.Budget_RM || 0, spent: +r.Spent_RM || 0, start: r.Start || '2026-01-01', end: r.End || '2030-12-31', status: r.Status || 'Active', description: r.Description || '', milestones: [], source: (r.Source || '').slice(0, 2), leadMode: r.Lead_Mode || '', stage: 'Dilaksana', agenda: r.Agenda || '', focusType: r.Focus_Type || '', states: String(r.States || '').split(/[;|, ]+/).map(x => x.trim().toUpperCase()).filter(Boolean) }; st.initiatives.push(init); ni++; st.users.push({ id: 'u-' + init.id, name: init.owner, role: 'Initiative Owner', sectorId: sid, initiativeId: init.id, email: init.ownerEmail }); }
      if (r.Lead_Agency || r.Co_Agencies) {
        const res = x => { x = String(x).trim(); if (!x) return null; let a = st.agencies.find(g => g.id.toLowerCase() === x.toLowerCase() || g.name.toLowerCase() === x.toLowerCase());
          if (!a) { a = { id: x.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 12) || U.uid('AG'), name: x, type: 'Agensi', focal: '', email: '' }; st.agencies.push(a); } return a.id; };
        if (r.Lead_Agency) init.leadAgencyId = res(r.Lead_Agency);
        if (r.Co_Agencies) init.coAgencyIds = String(r.Co_Agencies).split(/[;|]+/).map(res).filter(Boolean);
      }
      if (r.Secondary_Agendas) init.agendas2 = String(r.Secondary_Agendas).split(/[;| ]+/).filter(Boolean);
      if (!r.KPI_ID) return;
      const ex = S.kpi(r.KPI_ID);
      const data = { id: r.KPI_ID, name: r.KPI_Name, type: r.KPI_Type || 'Output', unit: r.Unit || '', baseline: r.Baseline, target: r.Target, direction: r.Direction || 'up', source: r.Data_Source || init.leadAgency, cumulative: (r.Cumulative || 'true').toLowerCase() !== 'false', formula: r.Formula || '' };
      if (ex) Object.assign(ex, S.newKpi(init, { ...data, actuals: ex.actuals })); else { st.kpis.push(S.newKpi(init, data)); nk++; }
    });
    S.log('Kerangka diimport', `${ns} sektor, ${ni} inisiatif, ${nk} KPI`); S.save();
    return { ns, ni, nk };
  };

  P.S = S;
})(window.PULSE);
