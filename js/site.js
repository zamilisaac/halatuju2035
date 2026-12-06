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
  if (nama) document.querySelectorAll('[data-akses-pautan]').forEach(a => { a.href = 'ruang-kerja'; a.querySelector('span').textContent = 'Ruang kerja'; });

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

  // gerakan halaman dalam (Utama ada skrip sendiri)
  addEventListener('load', () => {
    if (!window.gsap || reduce || document.body.dataset.p === 'utama' || document.querySelector('.hero')) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.banner .in > *', { opacity: 0, y: 14, duration: 0.5, ease: 'power2.out', stagger: 0.08 });
    gsap.from('.banner > img', { scale: 1.05, duration: 1.6, ease: 'power2.out' });
    document.querySelectorAll('.sec .in > *').forEach(el => gsap.from(el, { opacity: 0, y: 16, duration: 0.45, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    document.querySelectorAll('.neg .bar i, .crit .w i').forEach(el => gsap.from(el, { scaleX: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
    document.querySelectorAll('.chart .actual, .chart .target, .chart .bau, .chart .stress').forEach((el, i) => gsap.from(el, { clipPath: 'inset(0 100% 0 0)', duration: 0.9, delay: i * 0.12, ease: 'power3.out', scrollTrigger: { trigger: el.closest('svg'), start: 'top 85%', once: true } }));
  });
}
