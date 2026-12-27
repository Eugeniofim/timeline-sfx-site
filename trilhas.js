// A Timeline Library (27/12/2026): um tocador só para a página toda, a vitrine, a busca, a compra e a entrega.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const X = JSON.parse($('#textos').textContent), en = document.documentElement.lang === 'en';
  const LOJA = `${window.TSFX.supabaseUrl}/functions/v1/trilhas`;
  const som = new Audio(); som.preload = 'none';
  const min = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let atual = null;
  const T = $('#tocador'), vista = Vitrine({ arco: $('#arco'), tela: $('#luz'), legenda: $('.abre-legenda'), base: en ? '../' : '', tempo: () => som.currentTime, aoEscolher: (id) => { const t = document.getElementById(id); if (atual === t && !som.paused) return som.pause(); escolher(t); tocar(); } });
  const nome = (t) => $('h2', t).textContent;
  const partes = (t, s) => { const bs = $$('.partes button', t), k = s == null ? -1 : bs.findLastIndex((b) => +b.dataset.t <= s + .05); bs.forEach((b, i) => b.classList.toggle('on', i === k)); };
  const pintar = (t, s) => { const d = +t.dataset.dur; $('.trilha-onda', t).style.setProperty('--p', `${Math.min(100, s / d * 100)}%`); $('input', t).value = s; $('.tempo', t).textContent = s > 0 ? `${min(s)} / ${min(d)}` : min(d); if (t === atual) barra(s); };
  function barra(s) {                                       // o tocador de baixo e a paisagem seguem a mesma música
    const d = +atual.dataset.dur, b = $$('.partes button', atual).findLast((x) => +x.dataset.t <= s + .05); T.style.setProperty('--p', `${Math.min(100, s / d * 100)}%`); $('input', T).value = s; $('.tk-tempo', T).textContent = `${min(s)} / ${min(d)}`; $('.tk-parte', T).textContent = b ? b.textContent : ''; vista.estado(atual.id, s / d, !som.paused);
  }
  function mostrar(t) { T.hidden = false; $('.tk-capa', T).src = $('.trilha-tocar img', t).src; T.style.setProperty('--c', t.style.getPropertyValue('--c')); document.body.classList.add('com-tocador'); $('.tk-nome', T).textContent = nome(t) + (t.dataset.versao ? ` · ${t.dataset.versao} s` : ''); $('.tk-nome', T).href = `#${t.id}`; $('input', T).max = t.dataset.dur; const c = $('[data-comprar]', T); if (c) { const o = $('[data-comprar]', t); c.dataset.comprar = t.id; c.innerHTML = o.innerHTML; c.setAttribute('aria-label', o.getAttribute('aria-label')); } }
  const botao = (t, on) => { t.classList.toggle('toca', on); $('.trilha-tocar', t).setAttribute('aria-label', `${on ? X.parar : X.tocar}: ${nome(t)}`); T.classList.toggle('toca', on); $('.tk-tocar', T).setAttribute('aria-label', on ? X.parar : X.tocar); const h = $('#ouvir'); if (h) { h.classList.toggle('toca', on); $('span', h).textContent = on ? X.parar : X.ouvir; } vista.estado(t.id, som.currentTime / +t.dataset.dur, on); };
  const avisar = (m) => { const a = $('.loja-aviso'); a.textContent = m || ''; a.hidden = !m; if (m) a.scrollIntoView({ block: 'center' }); };
  function escolher(t, de = 0) {
    if (atual !== t) { if (atual) { botao(atual, false); atual.classList.remove('aberta'); pintar(atual, 0); partes(atual, null); } atual = t; t.classList.add('aberta'); som.src = t.dataset.mp3; mostrar(t); barra(de); }
    if (de) { const ir = () => { som.currentTime = de; }; som.readyState ? ir() : som.addEventListener('loadedmetadata', ir, { once: true }); }
  }
  const tocar = () => som.play().catch((e) => { if (e.name !== 'AbortError') avisar(en ? "The track didn't load. Try again." : 'A trilha não carregou. Tente de novo.'); });
  $$('.trilha').forEach((t) => {
    $('.trilha-tocar', t).addEventListener('click', () => { if (atual === t && !som.paused) return som.pause(); escolher(t); tocar(); });
    $('input', t).addEventListener('input', (e) => { const s = +e.target.value; escolher(t, s || 0.01); pintar(t, s); tocar(); });
  });
  const vizinha = (n) => { const l = $$('.trilha:not([hidden])'), i = l.indexOf(atual); const t = l[(i + n + l.length) % l.length]; if (t) { escolher(t, 0.01); tocar(); } };
  $('.tk-tocar', T).addEventListener('click', () => som.paused ? tocar() : som.pause());
  $('.tk-antes', T).addEventListener('click', () => som.currentTime > 4 ? escolher(atual, 0.01) : vizinha(-1)); $('.tk-depois', T).addEventListener('click', () => vizinha(1));
  $('input', T).addEventListener('input', (e) => { const s = +e.target.value; som.currentTime = s; pintar(atual, s); });
  $('#ouvir').addEventListener('click', () => { if (atual && !som.paused) return som.pause(); const m = document.getElementById(vista.meio()); if (m && m !== atual) escolher(m); else if (!atual) escolher($('.trilha:not([hidden])')); tocar(); });   // toca a capa que está no meio
  document.addEventListener('timeline-mix:abrir', () => som.pause());
  $('.trilhas-lista').addEventListener('click', (e) => { const b = e.target.closest('.partes button'); if (!b) return; const t = b.closest('.trilha'), s = +b.dataset.t; escolher(t, s || 0.01); pintar(t, s); partes(t, s); tocar(); });
  // ---- a mesma música em 45, 30 ou 15 segundos: já vem cortada, então troca e toca na hora
  const inteiras = new Map(), barras = (p) => p.map((v, i) => `<rect x="${i * 5}" y="${(100 - v) / 2}" width="3" height="${v}" rx="1.5"/>`).join('');
  function versao(t, L, toca = true) {
    if (!inteiras.has(t)) inteiras.set(t, { mp3: t.dataset.mp3, dur: t.dataset.dur, onda: $('.trilha-onda g', t).innerHTML, partes: $('.partes', t).innerHTML, compra: $('[data-comprar]', t)?.innerHTML, fala: $('[data-comprar]', t)?.getAttribute('aria-label') });
    const o = inteiras.get(t), v = L && window.VERSOES?.[t.id][L], c = $('[data-comprar]', t); if (atual === t) som.pause();
    t.dataset.versao = v ? L : ''; t.dataset.dur = v ? L : o.dur; t.dataset.mp3 = v ? o.mp3.replace('.mp3', `-${L}s.mp3`) : o.mp3; $('input', t).max = t.dataset.dur;
    $$('.trilha-onda g', t).forEach((g) => { g.innerHTML = v ? barras(v.pk) : o.onda; });
    if (v) { const p = $('.partes', t); p.textContent = ''; v.partes.forEach(([a, b, s]) => { const k = document.createElement('button'); k.type = 'button'; k.dataset.t = s; k.textContent = en ? b : a; p.append(k); }); } else $('.partes', t).innerHTML = o.partes;
    if (c) { c.innerHTML = v ? `<b>${X.noplano}</b>` : o.compra; c.setAttribute('aria-label', v ? `${nome(t)}, ${L} s: ${X.noplano}` : o.fala); }
    $$('.duracao button', t).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === (v ? String(L) : '')))); $('.trilha-nota', t).hidden = true;
    if (atual === t) { som.src = t.dataset.mp3; mostrar(t); } pintar(t, 0); partes(t, null); if (toca) { escolher(t, 0.01); tocar(); }
  }
  $('.trilhas-lista').addEventListener('click', (e) => { const b = e.target.closest('.duracao button'); if (b) versao(b.closest('.trilha'), +b.dataset.v || 0); });
  som.addEventListener('timeupdate', () => { if (atual) { pintar(atual, som.currentTime); if (!som.paused) partes(atual, som.currentTime); } });
  som.addEventListener('play', () => atual && botao(atual, true));
  som.addEventListener('pause', () => atual && botao(atual, false));
  som.addEventListener('ended', () => { if (atual) { pintar(atual, 0); partes(atual, null); } });
  // ---- achar: a pessoa escreve a cena com as palavras dela; os botões somam (dentro da linha vale um OU outro, entre linhas valem todos)
  const limpo = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const IDEIAS = Object.entries({
    'u:filme': 'filme cinema curta documentario cena drama historia personagem film movie documentary scene story',
    'u:marca': 'marca anuncio publicidade comercial propaganda institucional empresa produto tecnologia tech startup app loja campanha brand advert commercial corporate product company campaign',
    'u:viagem': 'viagem viajar estrada praia mar sol verao aventura hotel turismo natureza campo drone paisagem carro travel trip road beach sea summer sun nature landscape adventure car',
    'u:familia': 'familia crianca bebe casa cozinha receita comida cafe manha mae pai avo domingo casamento natal family kid child baby home kitchen recipe food coffee morning mother father sunday wedding christmas',
    'u:festa': 'festa danca dancar dancante balada carnaval bar amigos festival party dance dancing friends',
    'c:calma': 'calma calmo tranquila tranquilo suave relaxante relaxar paz lenta lento quieta serena meditacao calm quiet soft slow peaceful relax relaxing chill',
    'c:alegre': 'alegre alegria feliz felicidade divertida divertido engracada sorriso ensolarada happy fun funny cheerful joy smile sunny',
    'c:animada': 'animada animado agitada energia energetica ritmo rapida rapido esporte corrida treino groove balanco energetic energy upbeat fast sport running workout',
    'c:delicada': 'delicada delicado intima intimista minimalista sutil leve singela delicate intimate minimal subtle light gentle',
    'c:emocionante': 'emocionante emocao inspiradora inspirador inspiracao esperanca superacao romantica romantico amor saudade triste melancolica crescendo emotional moving inspiring hope love romantic sad nostalgic building',
    'c:moderna': 'moderna moderno atual jovem moda urbano urbana cidade contemporanea modern young fashion urban city contemporary',
    'c:elegante': 'elegante sofisticada luxo restaurante vinho noite charme elegant luxury restaurant wine night lounge classy',
    'c:quente': 'quente calor tropical calorosa warm hot tropical',
    'i:violao': 'violao violoes acustico acustica nylon acoustic', 'i:guitarra': 'guitarra guitarras electric',
    'i:piano': 'piano teclado teclas orgao keys keyboard organ', 'i:cordas': 'cordas violino violoncelo arco harpa strings violin cello harp',
    'i:sopros': 'sopro sopros metais trompete sax saxofone flauta brass trumpet flute horn horns winds', 'i:percussao': 'percussao tambor tambores congas marimba kalimba djembe cajon percussion',
    'i:bateria': 'bateria drums drum', 'e:latina': 'latina latino salsa merengue caribe cuba latin', 'e:jazz': 'jazz', 'e:reggae': 'reggae ska', 'e:funk': 'funk soul disco',
    'e:bossa': 'bossa samba', 'e:brasil': 'brasil brasileira brasileiro brazil brazilian', 'e:afro': 'afro africa africana african afropop', 'e:folk': 'folk country rural sertao caipira',
    'e:retro': 'retro vintage antiga sessenta anos sixties 60s oldies', 'e:indie': 'indie pop rock alternativa alternative', 'e:minimal': 'minimalismo ambiente ambient',
  }).map(([k, v]) => [k, v.split(' ')]);
  const VAZIAS = new Set('a o as os um uma uns umas de da do das dos com para pra pro por e em no na nos nas que algo alguma algum musica musicas trilha trilhas som sons tipo estilo quero preciso procuro meu minha mais bem muito video the an of with for and in on at to my some something music track tracks song songs sound i need want like style very bpm'.split(' '));
  const perto = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
  const igual = (a, b) => a === b || a + 's' === b || a === b + 's';
  const ideias = (p) => { let r = IDEIAS.filter(([, v]) => v.some((x) => igual(x, p))); if (!r.length && p.length > 4) r = IDEIAS.filter(([, v]) => v.some((x) => x.length > 4 && (perto(x, p) || x.startsWith(p)))); return r.map(([k]) => k); };
  const lista = $('.trilhas-lista'), todas = $$('.trilha'), campo = $('#busca');
  $$('.volta-inteira').forEach((b) => b.addEventListener('click', () => versao(b.closest('.trilha'), 0, false)));
  todas.forEach((t) => { t.palavras = limpo(t.dataset.w).split(/[^a-z0-9]+/).filter((p) => p && !VAZIAS.has(p)); t.marcas = new Set(['u', 'c', 'i', 'e'].flatMap((g) => t.dataset[g].split(' ').map((v) => `${g}:${v}`))); });
  const ler = (q) => {                                      // "viagem sem bateria, 100 bpm" → o que quer, o que não quer e o andamento
    const quer = [], nao = []; let nega = false, bpm = 0;
    limpo(q).split(/[^a-z0-9]+/).filter(Boolean).forEach((p) => {
      if (['sem', 'nao', 'without', 'not', 'no'].includes(p) && !(p === 'no' && !en)) { nega = true; return; }
      if (/^\d{2,3}$/.test(p) && +p >= 60 && +p <= 200) { bpm = +p; return; }
      if (VAZIAS.has(p)) return;
      const k = ideias(p), direto = todas.some((t) => t.palavras.some((x) => igual(x, p) || (p.length > 3 && x.startsWith(p))));
      if (en && igual(p, 'guitar')) k.push('i:violao', 'i:guitarra');
      if (k.length || direto) (nega ? nao : quer).push({ p, k }); nega = false;
    });
    return { quer, nao, bpm };
  };
  const vale = (t, { p, k }) => { const d = t.palavras.some((x) => igual(x, p) || (p.length > 3 && x.startsWith(p))); const m = k.some((x) => t.marcas.has(x)), clima = k.some((x) => /^[uc]:/.test(x)); return clima ? (m || d ? 2 : 0) : (d ? 3 : 0) + (m ? 2 : 0); };
  const escolhas = $$('.frase select'), marcados = () => escolhas.filter((e) => e.value);
  const frase = () => escolhas.forEach((e) => { $('span', e.parentElement).textContent = e.selectedOptions[0].textContent; e.parentElement.classList.toggle('sim', !!e.value); });
  function achar() {
    const q = campo.value.trim(), { quer, nao, bpm } = ler(q), g = {}; marcados().forEach((e) => { g[e.dataset.g] = [`${e.dataset.g}:${e.value}`]; });
    const passa = (t) => Object.values(g).every((l) => l.some((x) => t.marcas.has(x)));
    const cabe = todas.filter((t) => passa(t) && !nao.some((n) => vale(t, n)));
    const nota = new Map(cabe.map((t) => { const v = quer.map((x) => vale(t, x)); return [t, { n: v.filter(Boolean).length, s: v.reduce((a, b) => a + b, 0), d: bpm ? Math.abs(+t.dataset.bpm - bpm) : 0 }]; }));
    const mais = Math.max(0, ...[...nota.values()].map((x) => x.n)), topo = Math.max(0, ...[...nota.values()].filter((x) => x.n === mais).map((x) => x.s));
    let ficam = quer.length ? cabe.filter((t) => { const x = nota.get(t); return mais && x.n === mais && x.s >= topo * .6; }) : cabe; if (bpm) ficam = ficam.filter((t) => nota.get(t).d <= 14);
    if (quer.length || bpm) ficam.sort((a, b) => nota.get(b).s - nota.get(a).s || nota.get(a).d - nota.get(b).d);
    const entendi = quer.length || nao.length || bpm, perdida = q.length > 2 && !entendi, perto_ = quer.length > 1 && mais < quer.length;
    todas.forEach((t) => { t.hidden = !ficam.includes(t); $$('.partes button', t).forEach((b) => b.classList.toggle('achada', quer.some(({ p }) => limpo(b.textContent).split(' ').some((x) => igual(x, p))))); });
    [...ficam, ...todas.filter((t) => !ficam.includes(t))].forEach((t) => lista.append(t));
    const n = ficam.length, conta = !q && !marcados().length ? (en ? 'Tracks' : 'Trilhas') : en ? 'These fit' : 'Estas combinam';   // sem dizer quantas (pedido de 27/12)
    $('#achou').textContent = !n ? (en ? 'Nothing with all of that. Remove one of the choices.' : 'Nada com tudo isso junto. Tire uma das escolhas.')
      : perdida ? (en ? "I didn't get that. Try a place, a mood or an instrument." : 'Não entendi essa. Tente um lugar, um clima ou um instrumento.')
        : perto_ ? (en ? 'Nothing with all of that. These come closest' : 'Nada com tudo isso junto. Estas chegam mais perto') : conta;
    $('#limpar').hidden = !q && !marcados().length; vista.filtra(ficam.map((t) => t.id));
    return { ids: ficam.map((t) => t.id), perto: perto_, entendi: !!entendi };
  }
  const aLista = () => $('#trilhas').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  let espera; campo.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(achar, 160); });
  campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { achar(); campo.blur(); aLista(); } });
  $('#ir').addEventListener('click', () => { achar(); aLista(); });
  escolhas.forEach((e) => e.addEventListener('change', () => { frase(); achar(); }));
  $('#limpar').addEventListener('click', () => { campo.value = ''; escolhas.forEach((e) => { e.value = ''; }); frase(); todasNaOrdem.forEach((t) => lista.append(t)); achar(); campo.focus(); });
  const todasNaOrdem = [...todas]; frase(); achar();
  // o chat usa a mesma busca e o mesmo tocador
  window.Library = { ler, ideias, limpo, achar: (q) => { campo.value = q; escolhas.forEach((e) => { e.value = ''; }); frase(); if (!q) todasNaOrdem.forEach((t) => lista.append(t)); return achar(); },
    dados: (id) => { const t = document.getElementById(id); return { id, nome: nome(t), texto: $('.trilha-nome p', t).textContent, preco: t.dataset.preco, marcas: t.marcas, bpm: +t.dataset.bpm }; }, todas: todasNaOrdem.map((t) => t.id),
    tocar: (id, L) => { const t = document.getElementById(id); if (L != null && String(L || '') !== (t.dataset.versao || '')) return versao(t, L); if (atual === t && !som.paused) return som.pause(); escolher(t); tocar(); }, som, tocando: () => (atual && !som.paused ? atual.id : null) };
  document.dispatchEvent(new Event('library'));
  $$('[data-comprar]').forEach((b) => b.addEventListener('click', async () => {
    const dona = document.getElementById(b.dataset.comprar); if (dona.dataset.versao) { const a = $('.trilha-nota', dona); a.hidden = false; $('span', a).textContent = X.nota.replace('{s}', dona.dataset.versao); a.scrollIntoView({ block: 'nearest' }); return; }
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
    document.body.classList.add('entregando'); const c = $('#entrega'), h = document.createElement('h2'), p = document.createElement('p'); c.append(h, p); c.hidden = false; h.textContent = en ? 'Opening your purchase…' : 'Abrindo a sua compra…';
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
