/* Halatuju 2035 (salinan dalam halatuju) · log masuk melalui sesi halatuju
   Fail ini menggantikan log masuk Microsoft Halatuju 2035. Pengguna log masuk di
   /log-masuk (kod demo + peranan); sesi disimpan dalam kuki HttpOnly dan
   disahkan oleh pelayan halatuju. Peranan halatuju dipadankan ke peranan Halatuju 2035:
     Sekretariat → SPPE Admin · Pengarah → Director · TKP → KP · KP → KP
   Bahagian di bawah (mapRoles) dikekalkan daripada Halatuju 2035 asal.
   ---------------------------------------------------------------------
   Asal: Halatuju 2035 · log masuk Microsoft Entra ID (Azure AD) dan peranan
   ---------------------------------------------------------------------
   Dua mod, dipilih dalam js/config.js › AUTH:

   1. AUTH.enabled = false (lalai) – MOD DEMO
      Tiada log masuk. Menu profil membenarkan "lihat sebagai" mana-mana
      peranan untuk tujuan demonstrasi.

   2. AUTH.enabled = true – MOD AZURE
      Pengguna mesti log masuk dengan akaun Microsoft organisasi.
      Peranan diambil daripada tuntutan "roles" dalam token ID (App roles
      yang ditetapkan dalam Entra ID). Penukar peranan demo dimatikan.
      Langkah persediaan: docs/AZURE-LOGIN.md

   PENTING: semakan di sini berlaku dalam pelayar. Ia mengawal apa yang
   dipaparkan, tetapi bukan sempadan keselamatan sebenar. Untuk menyekat
   akses kepada fail laman itu sendiri, aktifkan "Assignment required" pada
   Enterprise App dan/atau letakkan Cloudflare Access (dengan Entra ID)
   di hadapan laman. API pelayan pada masa hadapan mesti mengesahkan token
   sendiri.
   --------------------------------------------------------------------- */
(function (P) {
  const C = P.CONFIG, CFG = C.AUTH || {};
  const MSAL_SRC = 'js/vendor/msal-browser-5.29.0.min.js';
  const auth = P.auth = { enabled: !!CFG.enabled, identity: null, pca: null, account: null };

  /* ---- peranan Entra ID → peranan Halatuju 2035 ----
     Nilai App role (awalan "Halatuju 2035." pilihan, cth. "Admin" atau "PRISMA.Admin"):
       PRISMA.Admin                 → Pentadbir
       PRISMA.KP                    → KP / KSU (lihat semua, Excel penuh, baca sahaja)
       PRISMA.Secretariat           → Sekretariat MPC (pantau, betulkan data, Excel penuh)
       PRISMA.Director[.<Bahagian>] → Pengarah Bahagian (cth. Director.MMT)
       PRISMA.Office.<pejabat>      → Pegawai Negeri bagi semua negeri pejabat itu (cth. Office.SRO = Johor, Melaka)
       PRISMA.State.<kod negeri>    → Pegawai Negeri / PIC satu negeri (cth. State.JHR)
       PRISMA.PM.<ID program>       → Pegawai Negeri sebagai PM/APM program itu (boleh digabung dengan State.X)
       PRISMA.Viewer                → Pemerhati (baca sahaja)
     Kod lama masih diterima: DG/KSU/Minister → KP; InitiativeOwner.<ID> → Pegawai Negeri (PM/APM);
     SectorOwner.<ID> → Pemerhati (peranan Pemilik Sektor dibuang 3 Dis 2026).
     Jika pengguna mempunyai beberapa peranan, yang paling tinggi dipakai. */
  const PREFIX = CFG.rolePrefix || 'Halatuju 2035.';
  const RANK = ['SPPE Admin', 'Secretariat', 'KP', 'Director', 'State', 'Viewer'];
  auth.mapRoles = (claims = []) => {
    const out = [];
    claims.forEach(raw => {
      if (typeof raw !== 'string') return;
      // terima kedua-dua bentuk: "Admin" atau "PRISMA.Admin"
      const v = raw.indexOf(PREFIX) === 0 ? raw.slice(PREFIX.length) : raw;
      const [kind, scope] = [v.split('.')[0], v.split('.').slice(1).join('.')];
      // kod lama (DG, KSU, Minister, SectorOwner.X) diterima sebagai alias supaya tiada pengguna terkunci
      const fixed = { Admin: 'SPPE Admin', Secretariat: 'Secretariat', KP: 'KP', DG: 'KP', KSU: 'KP', Minister: 'KP', Director: 'Director', Viewer: 'Viewer' };
      const okScope = /^[A-Z0-9-]+$/i.test(scope);
      if (fixed[kind] && !scope) out.push({ role: fixed[kind] });
      else if (kind === 'Director' && okScope) out.push({ role: 'Director', bahagian: scope.toUpperCase() });
      else if (['InitiativeOwner', 'PM'].includes(kind) && okScope) out.push({ role: 'State', initiativeId: scope.toUpperCase() });   // PM/APM = Pegawai Negeri
      else if (kind === 'State' && okScope) out.push({ role: 'State', state: scope.toUpperCase() });
      else if (kind === 'Office' && okScope) out.push({ role: 'State', office: scope.toUpperCase() });   // pejabat MPC: semua negerinya
      else if (kind === 'SectorOwner' && okScope) out.push({ role: 'Viewer' });
    });
    out.sort((a, b) => RANK.indexOf(a.role) - RANK.indexOf(b.role));
    // Pegawai Negeri: gabungkan negeri (State.X) dan program dipimpin (PM.ID) daripada beberapa token
    const sts = out.filter(r => r.role === 'State');
    if (out[0] && out[0].role === 'State') out[0] = { role: 'State', office: (sts.find(r => r.office) || {}).office, state: (sts.find(r => r.state) || {}).state, initiativeId: (sts.find(r => r.initiativeId) || {}).initiativeId };
    return out;
  };

  /* ---- sesi halatuju ---- */
  const PETA = { SEK: 'Admin', PGR: 'Director', TKP: 'KP', KP: 'KP' };
  auth.enabled = true;
  const keLogMasuk = () => { location.replace('/log-masuk'); return new Promise(() => { }); };
  auth.login = () => keLogMasuk();
  auth.relogin = () => keLogMasuk();
  auth.getToken = async () => 'sesi-halatuju';   // pelayan membaca kuki sesi; nilai ini hanya penanda
  auth.logout = async () => {
    try { P.S && P.S.state && (P.S.log('Log keluar', auth.identity ? auth.identity.email : ''), P.S.save()); } catch (e) { }
    try { await fetch('/api/auth/keluar', { method: 'POST', credentials: 'same-origin' }); } catch (e) { }
    try { sessionStorage.removeItem('p2035-masuk'); localStorage.setItem('p2035-keluar', String(Date.now())); } catch (e) { }
    location.replace('/log-masuk');
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-auth]'); if (!b) return;
    e.preventDefault();
    if (b.dataset.auth === 'logout') auth.logout(); else auth.login();
  });
  auth.ready = async () => {
    let p = null;
    try { const r = await fetch('/api/auth/saya', { credentials: 'same-origin', cache: 'no-store' }); if (r.ok) p = (await r.json()).pengguna; } catch (e) { }
    if (!p) return keLogMasuk();
    const roles = auth.mapRoles([PETA[p.peranan]]);
    const top = roles[0] || { role: 'Viewer' };
    try { sessionStorage.setItem('p2035-masuk', p.nama); } catch (e) { }
    auth.identity = { id: 'hlt-' + p.id, name: p.nama, email: p.emel, role: top.role, sectorId: null, initiativeId: null, state: null, office: null, bahagian: top.bahagian || null, roles, tenantId: 'halatuju', halatuju: p.peranan, kaedah: p.kaedah || 'demo' };
    return auth.identity;
  };
})(window.PULSE);
