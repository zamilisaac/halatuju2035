// Portal Visi PRISMA: slaid hero, gerakan GSAP (dimatikan jika "kurangkan gerakan")
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // hero slider: native scroller, buttons, keys, auto-advance with pause
  const sl = document.getElementById('slides'), slides = [...sl.children], cnt = document.getElementById('count'), pauseBtn = document.getElementById('pause');
  let i = 0, timer = null, paused = reduce;
  const go = (n) => { i = (n + slides.length) % slides.length; sl.scrollTo({ left: i * sl.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); };
  sl.addEventListener('scroll', () => { const n = Math.round(sl.scrollLeft / sl.clientWidth); if (n !== i) { i = n; } cnt.textContent = (i + 1) + '/' + slides.length; bars(); animTitle(i); }, { passive: true });
  document.getElementById('prev').onclick = () => { go(i - 1); restart(); };
  document.getElementById('next').onclick = () => { go(i + 1); restart(); };
  sl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { go(i + 1); restart(); } if (e.key === 'ArrowLeft') { go(i - 1); restart(); } });
  const pgs = [...document.querySelectorAll('.pg')];
  let shown = -1; const bars = (force) => { if (shown === i && !force) return; shown = i; pgs.forEach((b, n) => { b.classList.toggle('done', n < i); b.classList.remove('on'); b.setAttribute('aria-current', n === i ? 'true' : 'false'); }); void pgs[i].offsetWidth; pgs[i].classList.add('on'); };
  pgs.forEach(b => b.onclick = () => { go(+b.dataset.sl); restart(); });
  const restart = () => { clearInterval(timer); document.querySelector('.hero').classList.toggle('paused', paused); bars(true); if (!paused) timer = setInterval(() => go(i + 1), 5000); };
  pauseBtn.onclick = () => { paused = !paused; pauseBtn.innerHTML = paused ? '&#9654;' : '&#10073;&#10073;'; pauseBtn.setAttribute('aria-label', paused ? 'Main slaid' : 'Jeda slaid'); restart(); };
  if (reduce) { pauseBtn.innerHTML = '&#9654;'; pauseBtn.setAttribute('aria-label', 'Main slaid'); }
  restart();
  addEventListener('resize', () => sl.scrollTo({ left: i * sl.clientWidth, behavior: 'auto' }));
  let last = -1;
  function animTitle(n) { if (n === last || !window.gsap || reduce) return; last = n; const ch = slides[n].querySelector('.chip'); if (ch) { gsap.fromTo(ch, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.25, ease: 'power2.out' }); const m = ch.querySelector('.mt i'); if (m) gsap.fromTo(m, { scaleX: 0.05 }, { scaleX: 1, duration: 0.8, delay: 0.45, ease: 'power3.out' }); } const h = slides[n].querySelector('h1'); if (!h.dataset.split) { h.dataset.split = 1; h.setAttribute('aria-label', h.textContent); h.innerHTML = h.textContent.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' '); }
    gsap.fromTo(h.querySelectorAll('.w > span'), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' });
    const eb = slides[n].querySelector('.eb'); if (eb) gsap.fromTo(eb, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' });
    gsap.fromTo(slides[n].querySelector('img'), { scale: 1.12, xPercent: n % 2 ? 2 : -2 }, { scale: 1, xPercent: 0, duration: 7, ease: 'none' });
    const c = slides[n].querySelector('[data-c]'); if (c) { const o = { v: 72500 }; gsap.to(o, { v: +c.dataset.c, duration: 1.4, delay: 0.3, ease: 'power2.out', onUpdate: () => { c.textContent = 'RM' + Math.round(o.v).toLocaleString('en-US'); } }); }
    const tf = slides[n].querySelector('.tl-fill'); if (tf) { gsap.fromTo(tf, { scaleX: 0 }, { scaleX: 1, duration: 1.4, delay: 0.3, ease: 'power2.out' }); gsap.fromTo(slides[n].querySelector('.tl-now'), { left: '0%' }, { left: '47.4%', duration: 1.4, delay: 0.3, ease: 'power2.out' }); } }

  // GSAP dimuat oleh js/site.js selepas halaman dipaparkan (peristiwa gsap:siap).
  // Slaid pertama tidak dianimasi semula kerana sudah kelihatan; elemen di atas lipatan tidak disembunyikan.
  last = 0;
  const bawah = el => el.getBoundingClientRect().top > innerHeight;
  const mula = () => {
    if (!window.gsap || reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    const reveal = (sel, trig, extra) => { const els = gsap.utils.toArray(sel).filter(bawah); if (els.length) gsap.from(els, Object.assign({ opacity: 0, y: 16, filter: 'blur(4px)', duration: 0.45, ease: 'power2.out', stagger: 0.1, scrollTrigger: { trigger: trig || sel, start: 'top 85%', once: true } }, extra || {})); };
    document.querySelectorAll('.sh, .sp').forEach((el) => reveal(el, el));
    reveal('.glist li', '.goals');
    const svg = document.querySelector('.chartbox .chart'); if (svg && bawah(svg)) gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 80%', once: true } })
      .from(svg.querySelectorAll('.actual'), { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power2.inOut' })
      .from(svg.querySelectorAll('.dot:not(.dot-t), .lbl, .lbl-s'), { opacity: 0, duration: 0.3, stagger: 0.05 })
      .from(svg.querySelectorAll('.target, .bau'), { clipPath: 'inset(0 100% 0 0)', duration: 0.9, stagger: 0.12, ease: 'power2.out' }, '<')
      .from(svg.querySelectorAll('.dot-t'), { scale: 0, transformOrigin: 'center', duration: 0.3, ease: 'back.out(3)' })
      .from(svg.querySelectorAll('.gap'), { opacity: 0, x: 10, duration: 0.4 });
    document.querySelectorAll('.figs b').forEach((b) => { const n = +b.dataset.n, o = { v: 0 }; gsap.to(o, { v: n, duration: 1.2, ease: 'power2.out', onUpdate: () => { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: '.figband', start: 'top 80%', once: true } }); });
    reveal('.card', '.cards', { stagger: 0.12 });
    const tl0 = document.querySelector('.tl'); if (tl0 && bawah(tl0)) gsap.from('.tl .prog', { scaleX: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.tl', start: 'top 80%', once: true } });
    reveal('.ph', '.tl', { stagger: 0.15 });
    reveal('.media .in > div > *, .nlist a', '.media', { stagger: 0.08 });
  };
  if (window.gsap) mula(); else addEventListener('gsap:siap', mula, { once: true });
}
