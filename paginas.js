// As páginas Vídeos e Chat Studio por dentro: o diálogo dos vídeos, um som por vez.
addEventListener('DOMContentLoaded', () => {
  const d = document.getElementById('d-review'), v = document.getElementById('review');
  const fechar = () => { d.close(); v.pause(); };
  document.querySelectorAll('[data-video]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('video').forEach((x) => x.pause());
    if (v.getAttribute('src') !== b.dataset.video) { v.poster = b.dataset.capa || ''; v.src = b.dataset.video; }
    d.setAttribute('aria-label', b.dataset.nome); d.showModal(); v.play().catch(() => {});
  }));
  document.getElementById('fechar-review').addEventListener('click', fechar);
  d.addEventListener('cancel', () => v.pause()); d.addEventListener('click', (e) => { if (e.target === d) fechar(); });
  document.addEventListener('play', (e) => document.querySelectorAll('video').forEach((x) => { if (x !== e.target) x.pause(); }), true);
});
