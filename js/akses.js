/* PRISMA 2035 · klien log masuk dan pengguna
   Mod pelayan: API /api (Cloudflare Pages Functions + D1), sesi dalam kuki HttpOnly.
   Mod demo: jika pangkalan data belum disambung, semua dalam storan pelayar ini sahaja
   (akaun contoh, tiada data sebenar). Mod ditentukan oleh pelayan, bukan oleh pengguna. */
window.Akses = (() => {
  const PERANAN = { SEK: 'Sekretariat', PGR: 'Pengarah', TKP: 'Timbalan Ketua Pengarah', KP: 'Ketua Pengarah' };
  // Microsoft Entra ID: isi selepas IT MPC mendaftar aplikasi (bukan rahsia). Pelayan juga perlu AZURE_TENANT_ID dan AZURE_CLIENT_ID.
  const MS = { tenantId: '', clientId: '', msal: 'js/vendor/msal-browser-5.29.0.min.js' };
  const PETUNJUK = 'p2035-masuk';   // nama untuk label menu sahaja; bukan bukti log masuk
  let info = null;

  const mula = async () => {
    if (info) return info;
    try { const r = await fetch('/api/status', { cache: 'no-store' }); const j = await r.json(); info = { mod: j.db ? 'pelayan' : 'demo', kodDemo: !!j.demo, microsoft: !!(j.microsoft && MS.clientId && MS.tenantId) }; }
    catch (e) { info = { mod: 'demo', microsoft: false }; }
    return info;
  };
  const api = async (laluan, badan, kaedah) => {
    const r = await fetch('/api/' + laluan, { method: kaedah || (badan ? 'POST' : 'GET'), credentials: 'same-origin', cache: 'no-store',
      headers: badan ? { 'Content-Type': 'application/json' } : {}, body: badan ? JSON.stringify(badan) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.ralat || 'Ralat ' + r.status), { status: r.status, data: j });
    return j;
  };
  const tanda = p => { try { p ? sessionStorage.setItem(PETUNJUK, p.nama) : sessionStorage.removeItem(PETUNJUK); } catch (e) { } };

  /* ---------- mod demo (storan pelayar) ---------- */
  const KUNCI = 'prisma2035-demo-v1';
  const AKAUN_DEMO = [['sekretariat', 'Sekretariat (demo)', 'SEK', 'DEMO-SEKR-2035', ''], ['pengarah', 'Pengarah (demo)', 'PGR', 'DEMO-PGRH-2035', ''], ['tkp', 'Timbalan Ketua Pengarah (demo)', 'TKP', 'DEMO-TKPX-2035', ''], ['kp', 'Ketua Pengarah (demo)', 'KP', 'DEMO-KPXX-2035', '']];
  const muat = () => {
    let s; try { s = JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { }
    if (!s) s = { pengguna: AKAUN_DEMO.map(([e, n, p, k, b], i) => ({ id: 'demo-' + i, emel: e + '@contoh.prisma.test', nama: n, peranan: p, bahagian: b, kod: k, status: 'aktif', dicipta: Date.now(), dijemputOleh: 'akaun demo' })), log: [], sesi: null };
    return s;
  };
  const simpan = s => { try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch (e) { } };
  const kemas = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const awam = p => p && ({ id: p.id, emel: p.emel, nama: p.nama, peranan: p.peranan, perananNama: PERANAN[p.peranan], bahagian: p.bahagian || '', status: p.status, dicipta: p.dicipta, logMasukAkhir: p.logMasukAkhir || null, dijemputOleh: p.dijemputOleh || '', kaedah: p.kaedah });
  const janaKod = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(12)), s = [...b].map(x => A[x % A.length]).join(''); return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8); };
  const ralat = (m, status = 400) => Object.assign(new Error(m), { status });
  const catat = (s, pelaku, tindakan, sasaran = '') => { s.log.unshift({ masa: Date.now(), pelaku, tindakan, sasaran }); s.log = s.log.slice(0, 100); };
  const demo = {
    kod(emel, kod) { const s = muat(), p = s.pengguna.find(x => x.emel === String(emel).trim().toLowerCase()); if (!p || p.status !== 'aktif' || kemas(p.kod) !== kemas(kod)) throw ralat('E-mel atau kod akses tidak sah.', 401); p.logMasukAkhir = Date.now(); s.sesi = p.id; catat(s, p.emel, 'Log masuk (kod)'); simpan(s); return { pengguna: awam({ ...p, kaedah: 'kod' }) }; },
    saya() { const s = muat(), p = s.pengguna.find(x => x.id === s.sesi && x.status === 'aktif'); if (!p) throw ralat('Belum log masuk', 401); return { pengguna: awam({ ...p, kaedah: 'kod' }) }; },
    keluar() { const s = muat(), p = s.pengguna.find(x => x.id === s.sesi); if (p) catat(s, p.emel, 'Log keluar'); s.sesi = null; simpan(s); return { ok: true }; },
    sek() { const s = muat(), p = s.pengguna.find(x => x.id === s.sesi && x.status === 'aktif'); if (!p) throw ralat('Belum log masuk', 401); if (p.peranan !== 'SEK') throw ralat('Hanya Sekretariat boleh mengurus pengguna.', 403); return [s, p]; },
    senarai() { const [s] = demo.sek(); return { pengguna: s.pengguna.map(awam) }; },
    log() { const [s] = demo.sek(); return { log: s.log }; },
    jemput(b) { const [s, saya] = demo.sek(), emel = String(b.emel || '').trim().toLowerCase(); if (!b.nama || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(emel)) throw ralat('Isi nama dan e-mel yang sah.'); if (!PERANAN[b.peranan]) throw ralat('Pilih peranan.'); if (s.pengguna.some(x => x.emel === emel)) throw ralat('E-mel ini sudah didaftarkan.', 409); const kod = janaKod(), p = { id: 'demo-' + Date.now(), emel, nama: String(b.nama).trim(), peranan: b.peranan, bahagian: b.bahagian || '', kod, status: 'aktif', dicipta: Date.now(), dijemputOleh: saya.emel }; s.pengguna.push(p); catat(s, saya.emel, 'Jemput pengguna (' + PERANAN[b.peranan] + ')', emel); simpan(s); return { pengguna: awam(p), kod }; },
    ubah(id, fn) { const [s, saya] = demo.sek(), p = s.pengguna.find(x => x.id === id); if (!p) throw ralat('Pengguna tidak dijumpai', 404); const r = fn(p, s, saya); simpan(s); return r; },
    sekLain: (s, p) => s.pengguna.filter(x => x.peranan === 'SEK' && x.status === 'aktif' && x.id !== p.id).length
  };

  /* ---------- antara muka seragam ---------- */
  const lalu = async (pelayan, demoFn) => (await mula()).mod === 'pelayan' ? pelayan() : demoFn();
  const A = {
    PERANAN, MS, mula,
    // kod demo + pilih peranan (tanpa e-mel). Mod pelayar: kod contoh DEMO-2035-PRSM
    async logMasukDemo(kod, peranan) {
      const r = await lalu(() => api('auth/demo', { kod, peranan }), () => {
        if (kemas(kod) !== 'DEMO2035PRSM') throw ralat('Kod demo tidak sah.', 401);
        const s = muat(), p = s.pengguna.find(x => x.peranan === peranan && /@contoh\.prisma\.test$/.test(x.emel)); if (!p) throw ralat('Pilih peranan.');
        p.logMasukAkhir = Date.now(); s.sesi = p.id; catat(s, p.emel, 'Log masuk (kod demo)'); simpan(s); return { pengguna: awam({ ...p, kaedah: 'demo' }) };
      });
      tanda(r.pengguna); return r.pengguna;
    },
    async logMasukKod(emel, kod) { const r = await lalu(() => api('auth/kod', { emel, kod }), () => demo.kod(emel, kod)); tanda(r.pengguna); return r.pengguna; },
    async saya() { try { const r = await lalu(() => api('auth/saya'), () => demo.saya()); tanda(r.pengguna); return r.pengguna; } catch (e) { if (e.status === 401) { tanda(null); return null; } throw e; } },
    async keluar() { await lalu(() => api('auth/keluar', {}), () => demo.keluar()); tanda(null); try { localStorage.setItem('p2035-keluar', String(Date.now())); } catch (e) { } },
    senarai: () => lalu(() => api('pengguna'), () => demo.senarai()),
    log: () => lalu(() => api('log'), () => demo.log()),
    jemput: b => lalu(() => api('pengguna', b), () => demo.jemput(b)),
    kodBaru: id => lalu(() => api('pengguna/' + id + '/kod', {}), () => demo.ubah(id, (p, s, saya) => { p.kod = janaKod(); catat(s, saya.emel, 'Jana kod akses baharu', p.emel); return { kod: p.kod }; })),
    tukarStatus: (id, status) => lalu(() => api('pengguna/' + id + '/status', { status }), () => demo.ubah(id, (p, s, saya) => { if (status !== 'aktif' && p.peranan === 'SEK' && !demo.sekLain(s, p)) throw ralat('Sekurang-kurangnya seorang Sekretariat aktif diperlukan.', 409); p.status = status === 'aktif' ? 'aktif' : 'nyahaktif'; catat(s, saya.emel, p.status === 'aktif' ? 'Aktifkan pengguna' : 'Nyahaktifkan pengguna', p.emel); return { pengguna: awam(p) }; })),
    tukarPeranan: (id, peranan) => lalu(() => api('pengguna/' + id + '/peranan', { peranan }), () => demo.ubah(id, (p, s, saya) => { if (!PERANAN[peranan]) throw ralat('Peranan tidak sah.'); if (p.peranan === 'SEK' && peranan !== 'SEK' && !demo.sekLain(s, p)) throw ralat('Sekurang-kurangnya seorang Sekretariat aktif diperlukan.', 409); p.peranan = peranan; catat(s, saya.emel, 'Tukar peranan kepada ' + PERANAN[peranan], p.emel); return { pengguna: awam(p) }; })),
    akaunDemo: () => AKAUN_DEMO.map(([e, n, p, k]) => ({ emel: e + '@contoh.prisma.test', nama: PERANAN[p], kod: k })),
    resetDemo: () => { try { localStorage.removeItem(KUNCI); } catch (e) { } },

    /* ---------- Microsoft (sama seperti PRISMA js/auth.js) ---------- */
    async microsoft() {
      await new Promise((res, rej) => { if (window.msal) return res(); const s = document.createElement('script'); s.src = MS.msal; s.onload = res; s.onerror = () => rej(new Error('Pustaka log masuk Microsoft gagal dimuat.')); document.head.appendChild(s); });
      const pca = new window.msal.PublicClientApplication({ auth: { clientId: MS.clientId, authority: 'https://login.microsoftonline.com/' + MS.tenantId, redirectUri: location.origin + '/log-masuk' }, cache: { cacheLocation: 'sessionStorage' } });
      await pca.initialize();
      return pca;
    },
    async microsoftMasuk() { const pca = await A.microsoft(); pca.loginRedirect({ scopes: ['openid', 'profile', 'email'], prompt: 'select_account' }); },
    async microsoftKembali() {
      if (!(await mula()).microsoft) return null;
      const pca = await A.microsoft(), res = await pca.handleRedirectPromise();
      if (!res || !res.idToken) return null;
      const r = await fetch('/api/auth/microsoft', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + res.idToken }, body: '{}' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.ralat || 'Log masuk Microsoft tidak berjaya'), { status: r.status, data: j });
      tanda(j.pengguna); return j.pengguna;
    }
  };
  return A;
})();
