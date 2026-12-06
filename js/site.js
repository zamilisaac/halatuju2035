// PRISMA 2035 · skrip kongsi semua halaman: menu telefon, label log masuk, jadual (tapis/susun), gerakan
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // menu telefon
  const nav = document.querySelector('.nav'), btn = nav && nav.querySelector('.menu');
  if (btn) {
    const tutup = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; };
    btn.addEventListener('click', () => { const buka = !nav.classList.contains('open'); nav.classList.toggle('open', buka); btn.setAttribute('aria-expanded', String(buka)); btn.textContent = buka ? 'Tutup' : 'Menu'; });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { tutup(); btn.focus(); } });
    matchMedia('(min-width: 961px)').addEventListener('change', tutup);
  }
  // sudah log masuk → pautan ke ruang kerja
  let nama = null; try { nama = sessionStorage.getItem('p2035-masuk'); } catch (e) { }
  if (nama) document.querySelectorAll('[data-akses-pautan]').forEach(a => { a.href = '/ruang-kerja/'; a.querySelector('span').textContent = 'Ruang kerja'; });

  // tapis kluster dan susun lajur (halaman Negeri dan laporan interaktif)
  document.querySelectorAll('.ctl').forEach(ctl => {
    const box = ctl.parentElement;
    ctl.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) return;
      ctl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      box.querySelectorAll('[data-k]:not(button)').forEach(el => { el.hidden = !!b.dataset.k && el.dataset.k !== b.dataset.k; });
    });
  });
  document.querySelectorAll('table.st').forEach(t => {
    t.addEventListener('click', e => {
      const b = e.target.closest('button[data-s]'); if (!b) return;
      const th = b.closest('th'), k = b.dataset.s, turun = th.getAttribute('aria-sort') !== 'descending';
      t.querySelectorAll('th[aria-sort]').forEach(x => x.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', turun ? 'descending' : 'ascending');
      const tb = t.tBodies[0];
      [...tb.rows].sort((a, c) => (turun ? -1 : 1) * (+a.dataset[k] - +c.dataset[k])).forEach(r => tb.appendChild(r));
    });
  });


  // A7: tapis penanda aras mengikut keutamaan
  const bm = document.getElementById('bm');
  if (bm) bm.parentElement.querySelector('.ctl').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    bm.querySelectorAll('li').forEach(li => li.classList.toggle('dim', !!b.dataset.p && li.dataset.p !== b.dataset.p));
    bm.querySelectorAll('.bm-c').forEach(c => { c.querySelector('.bm-n').textContent = c.querySelectorAll('li:not(.dim)').length; });
  });

  // A6: cincin KPI terisi bila kelihatan
  const rings = document.querySelectorAll('.ring .fg');
  if (rings.length) { rings.forEach(r => r.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } }), { threshold: 0.4 }); rings.forEach(r => io.observe(r)); }

  // B5: condong 3D halus pada kad (tetikus sahaja)
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) document.querySelectorAll('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(900px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg) translateY(-3px)`; c.style.setProperty('--gx', (x * 100 + 50) + '%'); c.style.setProperty('--gy', (y * 100 + 50) + '%'); });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  // gerakan halaman dalam (Utama ada skrip sendiri)
  // 5: GSAP dimuat selepas halaman siap dipaparkan supaya tidak melambatkan paparan pertama
  const muatGsap = () => { if (reduce || !document.querySelector('[data-gerak]') || window.gsap) return;
    const sc = src => new Promise((ok, no) => { const t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = no; document.head.appendChild(t); });
    sc('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js').then(() => sc('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js')).then(() => dispatchEvent(new Event('gsap:siap'))).catch(() => { }); };
  addEventListener('load', () => { if (window.requestIdleCallback) requestIdleCallback(muatGsap, { timeout: 1500 }); else setTimeout(muatGsap, 200); });
  const bawah = el => el.getBoundingClientRect().top > innerHeight;
  addEventListener('gsap:siap', () => {
    if (!window.gsap || reduce || document.querySelector('.hero')) return;
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('.sec .in > *:not(#pokok):not(.bm)').forEach(el => bawah(el) && gsap.from(el, { opacity: 0, y: 16, duration: 0.45, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    document.querySelectorAll('.neg .bar i, .crit .w i').forEach(el => bawah(el) && gsap.from(el, { scaleX: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
    // A2: carta dilukis: sebenar dahulu, kemudian senario bercabang, kemudian jurang
    document.querySelectorAll('.chart').forEach(svg => { if (svg.closest('.scrolly') || !bawah(svg)) return; const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 80%', once: true } });
      tl.from(svg.querySelectorAll('.actual'), { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power2.inOut' })
        .from(svg.querySelectorAll('.dot:not(.dot-t), .lbl, .lbl-s'), { opacity: 0, duration: 0.3, stagger: 0.05 })
        .from(svg.querySelectorAll('.target, .bau, .stress'), { clipPath: 'inset(0 100% 0 0)', duration: 0.9, stagger: 0.12, ease: 'power2.out' }, '<')
        .from(svg.querySelectorAll('.dot-t'), { scale: 0, transformOrigin: 'center', duration: 0.3, ease: 'back.out(3)' })
        .from(svg.querySelectorAll('.gap'), { opacity: 0, x: 10, duration: 0.4 }); });
    // A4: pokok kerangka terbuka peringkat demi peringkat
    const pk = document.getElementById('pokok');
    if (pk && bawah(pk)) gsap.timeline({ scrollTrigger: { trigger: pk, start: 'top 75%', once: true } })
      .from(pk.querySelector('.t-asp'), { opacity: 0, y: 14, duration: 0.45, ease: 'power2.out' })
      .from(pk.querySelector('.ln1'), { scaleY: 0, transformOrigin: 'top', duration: 0.3 })
      .from(pk.querySelectorAll('.t-mat > div'), { opacity: 0, y: 14, stagger: 0.12, duration: 0.4 })
      .from(pk.querySelectorAll('.ln2, .ln2 i'), { scaleY: 0, transformOrigin: 'top', duration: 0.3 })
      .from(pk.querySelectorAll('.t-ter > a'), { opacity: 0, y: 18, stagger: 0.12, duration: 0.45 })
      .from(pk.querySelectorAll('.t-ter li'), { opacity: 0, x: -8, stagger: 0.03, duration: 0.25 }, '-=0.2');
    if (document.querySelector('.bm') && bawah(document.querySelector('.bm'))) gsap.from('.bm-c', { opacity: 0, y: 16, stagger: 0.1, duration: 0.4, scrollTrigger: { trigger: '.bm', start: 'top 85%', once: true } });
  });
}
