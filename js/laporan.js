// PRISMA 2035 · pembaca laporan interaktif: kandungan aktif, bar kemajuan, saiz teks, cetak
{
  const doc = document.getElementById('doc'), bar = document.getElementById('rprog'), links = [...document.querySelectorAll('.toc a[data-bab]')];
  const set = id => links.forEach(a => a.classList.toggle('on', a.dataset.bab === id) || a.toggleAttribute('aria-current', a.dataset.bab === id));
  const io = new IntersectionObserver(es => { es.filter(e => e.isIntersecting).forEach(e => set(e.target.id.replace('bab-', ''))); }, { rootMargin: '-30% 0px -60% 0px' });
  doc.querySelectorAll('.bab').forEach(s => io.observe(s));
  const prog = () => { const r = doc.getBoundingClientRect(), h = r.height - innerHeight; bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / (h > 0 ? h : 1)))})`; };
  addEventListener('scroll', prog, { passive: true }); prog();
  // saiz teks (diingati dalam pelayar ini)
  let fs = 0; try { fs = +localStorage.getItem('p2035-fs') || 0; } catch (e) { }
  const apply = () => { doc.style.setProperty('--fs', fs); try { localStorage.setItem('p2035-fs', fs); } catch (e) { } };
  apply();
  document.querySelector('.fs').addEventListener('click', e => { const b = e.target.closest('[data-fs]'); if (!b) return; fs = Math.max(-1, Math.min(3, fs + +b.dataset.fs)); apply(); });
  // B1: scrollytelling — rajah melekat berubah ikut langkah yang dibaca
  const fig = document.querySelector('.scrolly .sticky');
  if (fig) { const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fig.dataset.step = e.target.dataset.s; document.querySelectorAll('.steps-r .st').forEach(x => x.classList.toggle('on', x === e.target)); } }), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.steps-r .st').forEach(x => so.observe(x)); }
  document.getElementById('cetak').addEventListener('click', () => print());
}
