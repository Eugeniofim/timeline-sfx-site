// A medição do site (29/12/2026): de qual anúncio a pessoa veio e até onde ela foi. Roda no <head>, antes do lingua.js.
// Não usa cookie nem empresa de fora. Guarda neste navegador um número sorteado e o nome do anúncio. Nada aqui pode travar a página.
// O endereço do anúncio: ?utm_source=instagram&utm_campaign=janeiro&utm_content=video-a (o painel monta).
(() => {
  const NUVEM = 'https://uopfqlogjzuqpabptxkb.supabase.co/functions/v1/medir', CHAVE = 'tl-visita', NAO = 'tl-nao-contar', DIAS = 90;
  const caixa = (c, v) => { try { if (v === undefined) return localStorage.getItem(c); if (v === null) localStorage.removeItem(c); else localStorage.setItem(c, v); } catch { /* sem storage */ } return null; };
  const P = new URLSearchParams(location.search), ua = navigator.userAgent;
  const robo = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp\/|preview|embed|headlesschrome|lighthouse/i.test(ua) && !/instagram|fban|fbav/i.test(ua);
  const recusou = () => caixa(NAO) === '1' || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const ligado = () => !robo && !recusou();
  const celular = /iPhone|iPad|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const aparelho = celular ? 'celular' : /Macintosh/.test(ua) ? 'mac' : /Windows/.test(ua) ? 'windows' : 'outro';
  const pagina = location.pathname, lingua = /\/en(\/|$)/.test(pagina) ? 'en' : 'pt';
  const produto = /trilhas|tracks|open-your-track/.test(pagina) ? 'library' : /chat-music/.test(pagina) ? 'studio' : 'sfx';

  let V = null;
  try { V = JSON.parse(caixa(CHAVE)); } catch { /* estragado: começa de novo */ }
  if (!V || !/^[a-z0-9]{16}$/.test(V.quem || '') || !(Date.now() - V.em < DIAS * 864e5)) V = null;
  if (ligado()) {
    const sorteio = () => [...crypto.getRandomValues(new Uint8Array(16))].map((n) => (n % 36).toString(36)).join('');
    const deFora = () => {
      let h = '';
      try { h = new URL(document.referrer).hostname; } catch { /* veio direto */ }
      if (!h || h === location.hostname || /timelinesfx\.com$|^accounts\.google|stripe\.com$|supabase\.co$/.test(h)) return '';
      const site = /instagram|facebook|google|youtube|linkedin|tiktok|bing|chatgpt|whatsapp/.exec(h);
      return site ? site[0] : h.replace(/^www\./, '');
    };
    const marcado = P.get('utm_source'), fora = marcado || (P.has('gclid') ? 'google' : P.has('fbclid') ? 'facebook' : '') || deFora();
    if (!V) V = { quem: sorteio(), origem: 'direto', campanha: '', anuncio: '', em: Date.now() };
    if (/^[a-z0-9]{16}$/.test(P.get('v') || '')) V.quem = P.get('v');           // abriu no Mac o link que pediu no celular: é a mesma pessoa
    // o último anúncio vale; um site qualquer só vale para quem ainda não tem origem
    if (marcado || (fora && V.origem === 'direto')) Object.assign(V, { origem: fora, campanha: P.get('utm_campaign') || '', anuncio: P.get('utm_content') || '', em: Date.now() });
    caixa(CHAVE, JSON.stringify(V));
  } else V = null;
  if (recusou()) caixa(CHAVE, null);

  const dados = (mais) => ({ quem: V?.quem || '', origem: V?.origem || 'direto', campanha: V?.campanha || '', anuncio: V?.anuncio || '', produto, lingua, aparelho, ...mais });
  const manda = (rota, corpo, cabeca = {}) => fetch(`${NUVEM}/${rota}`, { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'content-type': 'text/plain', ...cabeca }, body: JSON.stringify(corpo) });
  const marcar = (tipo, mais) => { if (V && ligado()) manda('evento', dados({ tipo, ...mais })).catch(() => {}); };

  if (V) {                                               // uma visita por aba e por produto; a troca de língua não conta outra
    const s = `tl-contou-${produto}`;
    let ja = false;
    try { ja = !!sessionStorage.getItem(s); sessionStorage.setItem(s, '1'); } catch { /* sem storage */ }
    if (!ja) marcar('visita');
  }
  if (P.has('v')) { P.delete('v'); history.replaceState(null, '', pagina + (String(P) ? `?${P}` : '') + location.hash); }     // o número não fica no endereço que a pessoa copia

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href$=".dmg"], a[href$=".exe"], #entrar-google');
    if (!a) return;
    if (a.id === 'entrar-google') marcar('entrou'); else marcar('baixou', { produto: /Studio/.test(a.href) ? 'studio' : 'sfx' });
  }, true);

  const contas = new Set();
  window.TLMedir = {
    marcar, celular, recusou,
    recusar: (sim) => { caixa(NAO, sim ? '1' : null); if (sim) { V = null; caixa(CHAVE, null); } },
    conta: (sessao) => {                                 // liga a conta nova ao anúncio; se for a conta do estúdio, este navegador para de contar
      const id = sessao?.user?.id;
      if (!id || !V || !ligado() || contas.has(id) || caixa('tl-conta') === id) return;
      contas.add(id);
      manda('conta', dados(), { authorization: `Bearer ${sessao.access_token}` }).then(async (r) => {
        if (!r.ok) return;
        caixa('tl-conta', id);
        if ((await r.json()).nosso) window.TLMedir.recusar(true);
      }).catch(() => {});
    },
    link: async (email) => {
      const r = await manda('link', { ...dados(), contar: !!V && ligado(), email });
      return { ok: r.ok, ...(await r.json().catch(() => ({}))) };
    },
  };
})();
