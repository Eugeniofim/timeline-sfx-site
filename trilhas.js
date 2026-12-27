// A loja das trilhas (27/12/2026): um tocador só para a página toda, os filtros, a compra e a entrega.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const X = JSON.parse($('#textos').textContent), en = document.documentElement.lang === 'en';
  const LOJA = `${window.TSFX.supabaseUrl}/functions/v1/trilhas`;
  const som = new Audio(); som.preload = 'none';
  const min = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let atual = null;
  const nome = (t) => $('h2', t).textContent;
  const partes = (t, s) => { const bs = $$('.partes button', t), k = s == null ? -1 : bs.findLastIndex((b) => +b.dataset.t <= s + .05); bs.forEach((b, i) => b.classList.toggle('on', i === k)); };
  const pintar = (t, s) => { const d = +t.dataset.dur; $('.trilha-onda', t).style.setProperty('--p', `${Math.min(100, s / d * 100)}%`); $('input', t).value = s; $('.tempo', t).textContent = s > 0 ? `${min(s)} / ${min(d)}` : min(d); };
  const botao = (t, on) => { t.classList.toggle('toca', on); $('.trilha-tocar', t).setAttribute('aria-label', `${on ? X.parar : X.tocar}: ${nome(t)}`); };
  const avisar = (m) => { const a = $('.loja-aviso'); a.textContent = m || ''; a.hidden = !m; if (m) a.scrollIntoView({ block: 'center' }); };
  function escolher(t, de = 0) {
    if (atual !== t) { if (atual) { botao(atual, false); atual.classList.remove('aberta'); pintar(atual, 0); partes(atual, null); } atual = t; t.classList.add('aberta'); som.src = t.dataset.mp3; }
    if (de) { const ir = () => { som.currentTime = de; }; som.readyState ? ir() : som.addEventListener('loadedmetadata', ir, { once: true }); }
  }
  const tocar = () => som.play().catch((e) => { if (e.name !== 'AbortError') avisar(en ? "The track didn't load. Try again." : 'A trilha não carregou. Tente de novo.'); });
  $$('.trilha').forEach((t) => {
    $('.trilha-tocar', t).addEventListener('click', () => { if (atual === t && !som.paused) return som.pause(); escolher(t); tocar(); });
    $('input', t).addEventListener('input', (e) => { const s = +e.target.value; escolher(t, s || 0.01); pintar(t, s); tocar(); });
  });
  $$('.partes button').forEach((b) => b.addEventListener('click', () => { const t = b.closest('.trilha'), s = +b.dataset.t; escolher(t, s || 0.01); pintar(t, s); partes(t, s); tocar(); }));
  som.addEventListener('timeupdate', () => { if (atual) { pintar(atual, som.currentTime); if (!som.paused) partes(atual, som.currentTime); } });
  som.addEventListener('play', () => atual && botao(atual, true));
  som.addEventListener('pause', () => atual && botao(atual, false));
  som.addEventListener('ended', () => { if (atual) { pintar(atual, 0); partes(atual, null); } });
  $$('.filtros button').forEach((b) => b.addEventListener('click', () => {
    $$('.filtros button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    $$('.trilha').forEach((t) => { t.hidden = !!b.dataset.uso && !t.dataset.usos.split(' ').includes(b.dataset.uso); });
  }));
  $$('[data-comprar]').forEach((b) => b.addEventListener('click', async () => {
    b.setAttribute('aria-busy', 'true'); avisar('');
    try {
      const r = await fetch(`${LOJA}/comprar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: b.dataset.comprar, en }) });
      const j = await r.json(); if (!r.ok || !/^https:\/\/checkout\.stripe\.com\//.test(j.url || '')) throw new Error(j.erro || r.status);
      location.href = j.url;
    } catch (e) { console.error(e); avisar(en ? "The payment page didn't open. Try again, or write to contato@eugeniofim.com." : 'A página de pagamento não abriu. Tente de novo ou escreva para contato@eugeniofim.com.'); b.removeAttribute('aria-busy'); }
  }));
  addEventListener('pageshow', () => $$('[aria-busy]').forEach((b) => b.removeAttribute('aria-busy')));
  // voltou do pagamento, ou abriu o link do e-mail
  const s = new URLSearchParams(location.search).get('s');
  if (s) (async () => {
    const c = $('#entrega'), h = document.createElement('h2'), p = document.createElement('p'); c.append(h, p); c.hidden = false; h.textContent = en ? 'Opening your purchase…' : 'Abrindo a sua compra…';
    try {
      const r = await fetch(`${LOJA}/entrega?s=${encodeURIComponent(s)}`), j = await r.json();
      if (r.status === 402) { h.textContent = en ? 'The payment has not cleared yet.' : 'O pagamento ainda não caiu.'; p.textContent = en ? 'Reload this page in a minute.' : 'Recarregue esta página em um minuto.'; return; }
      if (!r.ok) throw Object.assign(new Error(j.erro), { devolvida: r.status === 410 });
      h.textContent = X.pronta; p.textContent = `${j.titulo}. ${X.guarde}`;
      j.arquivos.forEach((a) => { const l = document.createElement('a'); l.className = 'botao botao--g'; l.href = a.url; l.textContent = X.baixar; c.append(l); });
    } catch (e) {
      h.textContent = e.devolvida ? (en ? 'This purchase was refunded.' : 'Esta compra foi devolvida.') : (en ? "We couldn't open this purchase." : 'Não consegui abrir esta compra.');
      p.textContent = en ? 'Write to contato@eugeniofim.com and we will send your track.' : 'Escreva para contato@eugeniofim.com que mandamos a sua trilha.';
      if (e.devolvida) p.textContent = '';
    }
  })();
})();
