// 01/01/2027: os sons do banco que dá para ouvir na página e o exemplo do Resync. Um som por vez na página inteira.
addEventListener('DOMContentLoaded', () => {
  const $ = (s) => document.querySelector(s), todos = (s) => [...document.querySelectorAll(s)];
  const som = new Audio(), botoes = todos('[data-som]'); let atual = null;
  const pinta = () => botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === atual && !som.paused && !som.ended)));
  ['play', 'pause', 'ended'].forEach((e) => som.addEventListener(e, pinta));
  for (const b of botoes) b.addEventListener('click', () => {
    if (b === atual && !som.paused) { som.pause(); return; }
    const filme = $('#som'); if (filme?.getAttribute('aria-pressed') === 'true') filme.click();
    todos('video').forEach((v) => { if (!v.muted) v.pause(); });
    const loja = $('.biblio-tocar'); if (loja?.classList.contains('toca')) loja.click();
    atual = b; som.src = b.dataset.som; som.play().catch(() => {});
  });
  document.addEventListener('play', (e) => { if (!e.target.muted) som.pause(); }, true);
  todos('#som, [data-ligar-som], [data-video], .biblio-tocar').forEach((e) => e.addEventListener('click', (v) => { if (v.isTrusted) som.pause(); }));

  const s = $('.sincro'); if (!s) return;
  const CORTES = [4, 12, 19, 30, 38, 49, 57, 66, 74, 85, 94], ANTES = [7.5, 12, 23, 33.5, 42, 49, 61, 70, 78.5, 88.5, 97];
  const risca = (el, xs) => xs.map((x) => { const i = document.createElement('i'); i.style.setProperty('--x', `${x}%`); el.append(i); return i; });
  const c = risca($('.sincro-cortes'), CORTES), m = risca($('.sincro-musica'), ANTES), conta = $('.sincro-conta'), b = $('.sincro-botao');
  const estado = (depois) => {
    const xs = depois ? CORTES : ANTES; let n = 0;
    xs.forEach((x, i) => { const ok = x === CORTES[i]; n += ok; m[i].style.setProperty('--x', `${x}%`); m[i].classList.toggle('certo', ok); c[i].classList.toggle('certo', ok); });
    conta.textContent = `${n} de ${CORTES.length} cortes na batida`; b.textContent = depois ? 'Ver antes' : 'Resync'; b.setAttribute('aria-pressed', String(depois));
  };
  let mexeu = false, ligado = false; estado(false);
  b.addEventListener('click', () => { mexeu = true; ligado = !ligado; estado(ligado); });
  const v = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; v.disconnect(); setTimeout(() => { if (!mexeu) { ligado = true; estado(true); } }, 1100); }, { threshold: .7 }); v.observe($('.sincro-tela'));
});
