/* Halatuju 2035 · data pejabat wilayah dalam Struktur › Negeri
   Dipasang oleh tools/salin-prisma.py (bukan sebahagian kod asal aplikasi).
   Sistem wilayah (contoh sistem NRO untuk Perlis, Kedah, Pulau Pinang) menghantar ringkasan
   harian ke /api/wilayah/terima. Di sini ringkasan itu dipaparkan pada halaman negeri:
   - lencana "Bersambung" pada kad pejabat yang menghantar data
   - panel "Inisiatif negeri daripada sistem <wilayah>" di bawah peta negeri dipilih */
(function (P) {
  const V = P.V, C = P.CONFIG; if (!V || !V.negeri) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sName = k => (C.STATES.find(x => x[0] === k) || [, k])[1];
  const AG = {}; (C.FRAMEWORK.pemacu || []).forEach(p => p.agenda.forEach(([a, n]) => { AG[a] = [p.id, n, p.color]; }));
  const TON = { ok: ['green', 'Di landasan'], warn: ['amber', 'Perlu perhatian'], bad: ['red', 'Ketinggalan'], none: ['grey', 'Tiada data'] };
  const masa = ms => { const d = new Date(ms); return d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit', hour12: false }); };
  const segar = ms => (Date.now() - ms) / 36e5;   // jam sejak diterima
  const nf = v => v == null ? '–' : (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('ms-MY') : String(Math.round(v * 10) / 10));

  let cache = null, bila = 0;
  const muat = () => (cache && Date.now() - bila < 60e3) ? Promise.resolve(cache)
    : fetch('/api/wilayah', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(r => r.ok ? r.json() : { wilayah: [] }).catch(() => ({ wilayah: [] }))
      .then(j => { cache = j.wilayah || []; bila = Date.now(); return cache; });

  const panel = (w, code) => {
    const xs = w.items.filter(x => x.negeri === code);
    const lama = segar(w.diterima) > 36;
    const head = `<div class="wl-h"><div><span class="eyebrow">Sistem ${esc(w.wilayah)} · dihantar automatik</span><h2>Inisiatif negeri ${esc(sName(code))}</h2>
        <p class="small muted">Diurus dan dilapor oleh pejabat MPC ${esc(w.wilayah)} dalam sistem pemantauan wilayah. Paparan baca sahaja: kemas kini dibuat dalam sistem ${esc(w.wilayah)}.</p></div>
      <div class="wl-st"><span class="wl-dot ${lama ? 'lama' : ''}" aria-hidden="true"></span><span>Dihantar oleh sistem ${esc(w.wilayah)} <b>${masa(w.diterima)}</b>${lama ? ' · <em>tiada kemas kini lebih 36 jam</em>' : ' · automatik'}</span>${w.demo ? '<span class="wl-demo" title="Sistem wilayah dalam mod demo: data rekaan">DEMO</span>' : ''}</div></div>`;
    if (!xs.length) return `<section class="card wl" id="wl-panel">${head}<p class="small muted">Tiada inisiatif negeri ${esc(sName(code))} dalam ringkasan terkini.</p></section>`;
    const sum = k => xs.reduce((a, x) => a + (k(x) || 0), 0), pc = xs.filter(x => x.peratus != null);
    const tiles = [['Inisiatif', xs.length, 'inisiatif negeri'], ['Di landasan', xs.filter(x => x.ton === 'ok').length + '/' + xs.length, 'ikut jadual sasaran'],
      ['Lewat lapor', xs.filter(x => x.lewat).length, 'laporan bulanan tertunggak', xs.some(x => x.lewat > 1) ? 'bad' : xs.some(x => x.lewat) ? 'warn' : ''],
      ['Milestone', sum(x => x.milestone.selesai) + '/' + sum(x => x.milestone.jumlah), sum(x => x.milestone.lewat) ? sum(x => x.milestone.lewat) + ' lewat' : 'selesai / jumlah', sum(x => x.milestone.lewat) ? 'warn' : ''],
      ['Program · firma', sum(x => x.program.jumlah) + ' · ' + sum(x => x.program.firma), 'program · firma terlibat'],
      ['Capaian purata', pc.length ? Math.round(pc.reduce((a, x) => a + x.peratus, 0) / pc.length) + '%' : '–', 'KPI utama berbanding sasaran']];
    const row = x => { const ag = AG[x.agenda] || [, '', '#9ca3af'], t = TON[x.ton] || TON.none, p = x.peratus == null ? null : Math.max(0, Math.min(130, x.peratus)), j = x.jangkaan;
      return `<div class="wl-r" style="--pc:${ag[2]}"><span class="ps-code">${esc(x.id)}</span>
        <span class="wl-n">${esc(x.nama)}<small class="muted">${esc(x.agenda)} ${esc(ag[1])}${x.peneraju ? ' · ' + esc(x.peneraju) : ''}</small></span>
        <span class="wl-k small">${x.kpi ? `${esc(x.kpi.nama)}<small class="muted">${nf(x.capaian)} / ${nf(x.sasaran)} ${esc(x.kpi.unit)}</small>` : '<span class="muted">KPI belum ditetapkan</span>'}</span>
        <span class="wl-b" title="Capaian ${p == null ? '–' : x.peratus + '%'} · jangkaan setakat ini ${j}%"><i class="wl-bar"><i style="width:${p == null ? 0 : p / 1.3}%"></i>${j != null ? `<em style="left:${Math.min(130, j) / 1.3}%"></em>` : ''}</i><b>${p == null ? '–' : x.peratus + '%'}</b></span>
        <span class="wl-m small">${x.milestone.selesai}/${x.milestone.jumlah} milestone${x.milestone.lewat ? ` <span class="wl-x">${x.milestone.lewat} lewat</span>` : ''}<small class="muted">${x.program.jumlah} program · ${x.program.firma} firma</small></span>
        <span class="wl-s"><span class="pill ${t[0]}" title="${esc(x.status)}">${t[1]}</span>${x.lewat ? `<small class="wl-late" title="Laporan bulanan tertunggak">lapor lewat ${x.lewatHari} hari</small>` : ''}</span></div>`; };
    return `<section class="card wl" id="wl-panel">${head}
      <div class="wl-tiles">${tiles.map(([l, v, s, c]) => `<div class="wl-t ${c || ''}"><span>${l}</span><b>${v}</b><small>${s}</small></div>`).join('')}</div>
      <div class="wl-rows" role="list">${xs.map(row).join('')}</div>
      <p class="small muted wl-f">Garis menegak pada bar = jangkaan capaian setakat ini tahun ${new Date().getFullYear()}.</p></section>`;
  };

  const hias = ws => {
    const v = document.getElementById('view'); if (!v || !v.querySelector('.ng-pej')) return;
    const on = v.querySelector('.ng-n.on'), code = on ? (on.getAttribute('href') || '').split('--')[1] : null;
    // lencana pada kad pejabat
    v.querySelectorAll('.ng-p').forEach(card => { const ns = [...card.querySelectorAll('.ng-n')].map(a => (a.getAttribute('href') || '').split('--')[1]);
      const w = ws.find(x => x.negeri.some(n => ns.includes(n))); const ph = card.querySelector('.ng-ph');
      if (w && ph && !card.querySelector('.wl-chip')) ph.insertAdjacentHTML('afterend', `<span class="wl-chip ${segar(w.diterima) > 36 ? 'lama' : ''}" title="Dihantar automatik oleh sistem ${esc(w.wilayah)}"><span class="wl-dot ${segar(w.diterima) > 36 ? 'lama' : ''}"></span>Sistem ${esc(w.wilayah)} · dihantar ${masa(w.diterima)}</span>`); });
    const old = v.querySelector('#wl-panel'); if (old) old.remove();
    const w = code && ws.find(x => x.negeri.includes(code)); if (!w) return;
    const sel = v.querySelector('#ng-sel'); if (sel) sel.insertAdjacentHTML('afterend', panel(w, code));
  };

  const asal = V.negeri.after;
  V.negeri.after = function (param) { const r = asal ? asal.apply(this, arguments) : undefined; muat().then(hias); return r; };
})(window.PULSE);
