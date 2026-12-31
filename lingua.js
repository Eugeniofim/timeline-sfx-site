// Português ou inglês (29/11/2026). Roda no <head>, antes de a página aparecer.
// - Nas páginas em português, quem chega com o navegador em outra língua vai para a mesma página em /en/.
// - O botão PT/EN guarda a escolha (tsfx-lingua) e ela vale nas próximas visitas.
// - Robôs de busca e de prévia de link não são levados: o Google acha as duas versões pelo hreflang.
(() => {
  const CHAVE = 'tsfx-lingua';
  const EM_INGLES = { '': 'en/', 'index.html': 'en/', 'assinar.html': 'en/subscribe.html', 'privacidade.html': 'en/privacy.html', 'termos.html': 'en/terms.html', 'trilhas.html': 'en/tracks.html', 'chat-music.html': 'en/chat-music.html', 'musica-e-ia.html': 'en/ai-and-music.html' };
  let salva = null;
  try { salva = localStorage.getItem(CHAVE); } catch { /* sem storage: segue a língua do navegador */ }

  if (document.documentElement.lang !== 'en') {
    const robo = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|embed/i.test(navigator.userAgent);
    const linguas = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
    const falaPortugues = linguas.some((l) => /^pt\b/i.test(l));
    const destino = EM_INGLES[location.pathname.split('/').pop()];
    if (destino && (salva === 'en' || (!salva && !robo && !falaPortugues))) location.replace(destino + location.search + location.hash);
  }

  // o botão leva junto o que está no endereço (o plano escolhido, o cupom, a seção)
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-lingua]');
    if (!a) return;
    try { localStorage.setItem(CHAVE, a.dataset.lingua); } catch { /* sem storage */ }
    a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash;
  });
})();
