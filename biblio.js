// A chamada da Timeline Library na página inicial (28/12/2026): dá para ouvir as trilhas ali mesmo.
addEventListener('DOMContentLoaded', () => {
  const b = document.getElementById('library'); if (!b || !window.Vitrine) return;
  const $ = (s) => b.querySelector(s), X = JSON.parse($('.biblio-dados').textContent), som = new Audio(), tocar = $('.biblio-tocar'), ver = $('.biblio-ver'), aviso = $('.biblio-aviso'); som.preload = 'none';
  let id = null;
  const vista = Vitrine({ arco: $('.arco'), tela: $('canvas'), legenda: $('.biblio-legenda'), base: X.base, fixo: true, tempo: () => som.currentTime, aoEscolher: (n) => id === n && !som.paused ? som.pause() : toca(n) });
  const clica = (s) => { const e = document.querySelector(s); if (e?.getAttribute('aria-pressed') === 'true') e.click(); };
  function toca(n) {
    if (n !== id) { id = n; som.src = `${X.base}midia/trilhas/${n}.mp3`; }
    clica('#som'); clica('#voz'); document.querySelectorAll('video').forEach((v) => { if (!v.muted) v.pause(); });      // um som por vez na página
    aviso.textContent = ''; som.play().catch((e) => { if (e.name !== 'AbortError') aviso.textContent = X.erro; });
  }
  const pinta = () => { const on = !som.paused && !som.ended; tocar.classList.toggle('toca', on); $('.biblio-tocar span').textContent = on ? X.parar : X.ouvir; if (id) vista.estado(id, 0, on); };
  ['play', 'pause', 'ended'].forEach((e) => som.addEventListener(e, pinta));
  tocar.addEventListener('click', () => som.paused ? toca(vista.meio() || X.primeira) : som.pause());
  const preco = () => { const n = vista.meio(); if (n && X.precos[n]) { ver.href = `${X.loja}#${n}`; $('.biblio-ver b').textContent = `US$ ${X.precos[n]}`; } };
  new MutationObserver(preco).observe($('.biblio-legenda b'), { childList: true, characterData: true, subtree: true }); preco();
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) som.pause(); }).observe(b);
  document.addEventListener('play', (e) => { if (!e.target.muted) som.pause(); }, true);
  document.querySelectorAll('#som, #voz, [data-ligar-som], [data-video]').forEach((e) => e.addEventListener('click', (v) => { if (v.isTrusted) som.pause(); }));
});
