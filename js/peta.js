// PRISMA 2035 · peta Malaysia interaktif (A1) dan bar negeri bergerak (A5)
(async () => {
  const els = [...document.querySelectorAll('.peta')];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rm = n => 'RM' + Math.round(n).toLocaleString('en-US');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let P, K;
  // D: rangka memuat dipaparkan oleh CSS (.peta:empty); jika gagal, mesej dengan butang Cuba lagi
  const muat = () => Promise.all([fetch('data/peta.json').then(r => { if (!r.ok) throw 0; return r.json(); }), fetch('data/kerangka.json').then(r => { if (!r.ok) throw 0; return r.json(); })]);
  if (els.length) try { [P, K] = await muat(); } catch (e) {
    els.forEach(el => { el.innerHTML = '<div class="p-ralat" role="alert"><p><b>Peta tidak dapat dimuatkan.</b> Semak sambungan internet anda.</p><button type="button" class="btn dark">Cuba lagi</button></div>'; el.querySelector('button').onclick = () => location.reload(); });
    return;
  }
  if (P) {
    const by = Object.fromEntries(K.negeri.map(n => [n.kod, n])); by.LBN = { ...by.SBH, nota: 'dinilai bersama Sabah' }; by.PJY = { ...by.KUL, nota: 'dinilai bersama Kuala Lumpur' };
    const lps = K.negeri.map(n => n.lp), lo = Math.min(...lps), hi = Math.max(...lps), cg = K.negeri.map(n => n.cagr), clo = Math.min(...cg), chi = Math.max(...cg);
    // skala merah MPC: terang (rendah) → merah pekat (tinggi)
    const mix = t => { const a = [253, 228, 229], b = [176, 16, 24]; return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`; };
    const KL = { 1: '#ed1c24', 2: '#2d3138', 3: '#a3a8b0' };
    const warna = (m, n) => m === 'kluster' ? KL[n.kluster] : m === 'cagr' ? mix((n.cagr - clo) / (chi - clo)) : mix((n.lp - lo) / (hi - lo));
    const legend = m => m === 'kluster' ? Object.entries(K.kluster).map(([k, c]) => `<span><i style="background:${KL[k]}"></i>${esc(c.nama)}</span>`).join('')
      : `<span class="grad"><em>${m === 'cagr' ? clo.toFixed(1) + '%' : rm(lo)}</em><i style="background:linear-gradient(90deg,${mix(0)},${mix(1)})"></i><em>${m === 'cagr' ? chi.toFixed(1) + '%' : rm(hi)}</em></span><span><i class="avg"></i>Purata nasional ${rm(K.purataNasional)}</span>`;
    const profil = n => `<p class="pk">Kluster ${n.kluster} · ${esc(K.kluster[n.kluster].nama)}</p><h3>${esc(n.nama)}</h3>
      <div class="pg2"><div><b>${rm(n.lp)}</b><span>produktiviti setiap pekerja</span></div><div><b>${n.cagr.toFixed(1)}%</b><span>pertumbuhan setahun</span></div><div><b>${n.epi}</b><span>EPI</span></div><div><b>${n.dmi}</b><span>DMI</span></div></div>
      <p class="vs ${n.lp < K.purataNasional ? 'lo' : 'hi'}">${n.lp < K.purataNasional ? rm(K.purataNasional - n.lp) + ' di bawah' : rm(n.lp - K.purataNasional) + ' di atas'} purata nasional</p>
      ${n.nota ? `<p class="muted">${esc(n.nota)}</p>` : ''}${n.fokus ? `<p><b>Sektor lonjakan:</b> ${esc(n.fokus.lonjakan)}<br><b>Kekangan:</b> ${esc(n.fokus.kekangan.replace(/^T([1-3])\b/, 'Teras $1'))}</p>` : ''}
      <p class="muted">Arah intervensi: ${esc(K.kluster[n.kluster].arah)}.</p>`;
    els.forEach(el => {
      let mode = el.dataset.peta || 'lp';
      el.innerHTML = `<svg viewBox="-15 -15 ${P.w + 30} ${P.h + 30}" role="group" aria-label="Peta Malaysia mengikut negeri">${P.negeri.map(s => { const n = by[s.kod]; return `<path d="${s.d}" data-kod="${s.kod}" tabindex="0" role="button" aria-label="${esc(s.nama)}: ${rm(n.lp)}"/>`; }).join('')}
        ${P.negeri.filter(s => !['PJY', 'LBN', 'KUL'].includes(s.kod)).map(s => `<text x="${s.cx}" y="${s.cy}" class="pl">${esc(by[s.kod].nama.replace('WP ', ''))}</text>`).join('')}</svg>
        <div class="ptip" role="status"></div><div class="plg"></div>`;
      const svg = el.querySelector('svg'), tip = el.querySelector('.ptip'), lg = el.querySelector('.plg'), paths = [...svg.querySelectorAll('path')];
      const cat = () => { paths.forEach(p => p.style.fill = warna(mode, by[p.dataset.kod])); lg.innerHTML = legend(mode); };
      cat();
      const tunjuk = (p, e) => { const n = by[p.dataset.kod], r = el.getBoundingClientRect(), b = p.getBoundingClientRect();
        tip.innerHTML = `<b>${esc(n.nama)}</b>${rm(n.lp)} setiap pekerja<br><span>${n.cagr.toFixed(1)}% setahun · ${esc(K.kluster[n.kluster].nama)}</span>`;
        const x = e && e.clientX ? e.clientX - r.left : b.left - r.left + b.width / 2, y = e && e.clientY ? e.clientY - r.top : b.top - r.top;
        tip.style.left = Math.min(Math.max(x, 90), r.width - 90) + 'px'; tip.style.top = Math.max(y - 12, 10) + 'px'; tip.classList.add('on'); };
      svg.addEventListener('pointermove', e => { const p = e.target.closest('path'); if (p) tunjuk(p, e); else tip.classList.remove('on'); });
      svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
      svg.addEventListener('focusin', e => { const p = e.target.closest('path'); if (p) tunjuk(p); });
      const pilih = p => {
        if (el.dataset.pautan) { location.href = 'negeri#peta'; return; }
        paths.forEach(x => x.classList.toggle('sel', x.dataset.kod === p.dataset.kod));
        const pp = document.getElementById('pp'); if (pp) { pp.innerHTML = profil(by[p.dataset.kod]); if (window.gsap && !reduce) gsap.from(pp.children, { opacity: 0, y: 10, duration: 0.35, stagger: 0.05, ease: 'power2.out' }); }
      };
      svg.addEventListener('click', e => { const p = e.target.closest('path'); if (p) pilih(p); });
      svg.addEventListener('keydown', e => { const p = e.target.closest('path'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pilih(p); } });
      // butang mod warna dalam bahagian yang sama
      const ctl = el.closest('.in') && el.closest('.in').querySelector('.ctl [data-m]');
      if (ctl) ctl.parentElement.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; ctl.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); mode = b.dataset.m; cat(); });
      if (el.dataset.panel) pilih(paths.find(p => p.dataset.kod === 'SBH'));
      // masuk: negeri muncul satu demi satu
      if (window.gsap && !reduce) { gsap.set(paths, { opacity: 0 }); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); gsap.to(paths, { opacity: 1, duration: 0.5, stagger: 0.03, ease: 'power2.out' }); } }, { threshold: 0.25 }); io.observe(el); }
    });
  }

  // A5: bar negeri disusun semula dengan gerakan (FLIP)
  const neg = document.getElementById('neg'), srt = document.querySelector('.srt');
  if (neg && srt) {
    const lpV = [...neg.children].map(li => +li.dataset.lp), avg = 99265;
    const sc = { lp: [55000, Math.max(...lpV)], cagr: [-1, 3], dmi: [0, 100] };
    const fmt = { lp: v => 'RM' + Math.round(v).toLocaleString('en-US'), cagr: v => v.toFixed(1) + '%', dmi: v => String(v) };
    srt.addEventListener('click', e => {
      const b = e.target.closest('[data-sort]'); if (!b) return;
      srt.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const k = b.dataset.sort, [a, z] = sc[k], items = [...neg.children], first = new Map(items.map(li => [li, li.getBoundingClientRect().top]));
      items.sort((x, y) => +y.dataset[k] - +x.dataset[k]).forEach(li => {
        neg.appendChild(li); const v = +li.dataset[k];
        li.querySelector('.bar').style.setProperty('--w', ((v - a) / (z - a) * 100).toFixed(1) + '%');
        li.querySelector('.bar').style.setProperty('--n', ((avg - a) / (z - a) * 100).toFixed(1) + '%'); li.querySelector('.bar').classList.toggle('noavg', k !== 'lp');
        li.querySelector('b').textContent = fmt[k](v);
      });
      if (reduce) return;
      items.forEach(li => { const dy = first.get(li) - li.getBoundingClientRect().top; if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,0,0,1)' }); });
    });
  }
})();
