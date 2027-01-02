// A Timeline Library (27/12/2026): um tocador só para a página toda, a vitrine, a busca, a compra e a entrega.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const X = JSON.parse($('#textos').textContent), en = document.documentElement.lang === 'en';
  const LOJA = `${window.TSFX.supabaseUrl}/functions/v1/trilhas`;
  const som = new Audio(); som.preload = 'none';
  const min = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let atual = null;
  const T = $('#tocador'), vista = Vitrine({ arco: $('#arco'), tela: $('#luz'), base: en ? '../' : '', tempo: () => som.currentTime, aoEscolher: (id) => { const t = document.getElementById(id); if (atual === t && !som.paused) return som.pause(); escolher(t); tocar(); } });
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
    if (!inteiras.has(t)) inteiras.set(t, { mp3: t.dataset.mp3, dur: t.dataset.dur, onda: $('.trilha-onda g', t).innerHTML, partes: $('.partes', t).innerHTML });
    const o = inteiras.get(t), v = L && window.VERSOES?.[t.id]?.[L]; if (atual === t) som.pause();
    t.dataset.versao = v ? L : ''; t.dataset.dur = v ? L : o.dur; t.dataset.mp3 = v ? o.mp3.replace('.mp3', `-${L}s.mp3`) : o.mp3; $('input', t).max = t.dataset.dur;
    $$('.trilha-onda g', t).forEach((g) => { g.innerHTML = v ? barras(v.pk) : o.onda; });
    if (v) { const p = $('.partes', t); p.textContent = ''; v.partes.forEach(([a, b, s]) => { const k = document.createElement('button'); k.type = 'button'; k.dataset.t = s; k.textContent = en ? b : a; p.append(k); }); } else $('.partes', t).innerHTML = o.partes;
    $$('.duracao button', t).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === (v ? String(L) : ''))));
    if (atual === t) { som.src = t.dataset.mp3; mostrar(t); } pintar(t, 0); partes(t, null); if (toca) { escolher(t, 0.01); tocar(); }
  }
  $('.trilhas-lista').addEventListener('click', (e) => { const b = e.target.closest('.duracao button'); if (b) versao(b.closest('.trilha'), +b.dataset.v || 0); });
  som.addEventListener('timeupdate', () => { if (atual) { pintar(atual, som.currentTime); if (!som.paused) partes(atual, som.currentTime); } });
  const marcaPack = () => $$('.pack').forEach((p) => p.classList.toggle('toca', !som.paused && !!pack && p.dataset.pack === pack.k && pack.ids.includes(atual?.id)));
  som.addEventListener('play', () => { if (atual) botao(atual, true); marcaPack(); });
  som.addEventListener('pause', () => { if (atual) botao(atual, false); marcaPack(); });
  som.addEventListener('ended', () => { if (atual) { pintar(atual, 0); partes(atual, null); } const i = pack ? pack.ids.indexOf(atual?.id) : -1; if (i >= 0 && i < pack.ids.length - 1) { escolher(document.getElementById(pack.ids[i + 1]), 0.01); tocar(); } });   // no pack, uma emenda na outra
  // ---- achar: quem entende o pedido é o busca.js; aqui a página mostra o resultado e explica
  const lista = $('.trilhas-lista'), todas = $$('.trilha'), campo = $('#busca');
  const FICHAS = todas.map((t) => ({ id: t.id, t, nomes: [nome(t), t.dataset.antes.replace(/ v\d+$/, '')], n: +t.dataset.n, bpm: +t.dataset.bpm, marcas: new Set([...['u', 'c', 'i', 'e'].flatMap((g) => t.dataset[g].split(' ').map((v) => `${g}:${v}`)), ...t.dataset.r.split(' ')].filter(Boolean)) }));
  const { ler, limpo, achar: procura } = BuscaDaLibrary(FICHAS, en), ficha = (id) => FICHAS.find((f) => f.id === id);
  const escolhas = $$('.frase select'), marcados = () => escolhas.filter((e) => e.value);
  const frase = () => escolhas.forEach((e) => { $('span', e.parentElement).textContent = e.selectedOptions[0].textContent.split(',')[0]; e.parentElement.classList.toggle('sim', !!e.value); });
  const serve = (f, g, v) => (g === 'n' ? v.split(' ').includes(String(f.n)) : g === 'v' ? f.bpm >= +v.split(' ')[0] && f.bpm <= +v.split(' ')[1] : f.marcas.has(`${g}:${v}`));
  let pack = null;                                          // um pack é só uma coleção: mostra as músicas dele na lista
  const juntar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${en ? 'or' : 'ou'} ${l.at(-1)}`);
  function explica(r) {                                     // a frase embaixo do título: o que a loja não tem, o que ficou de fora e a palavra que ela não conhece
    const d = [], com = (x) => (/[isr]/.test(x.g) ? (en ? `track with ${x.nome}` : `trilha com ${x.nome}`) : en ? `${x.nome} track` : `trilha ${x.nome}`);
    if (r.semNaLoja.length) d.push(en ? `We don't have a ${juntar(r.semNaLoja.map(com))} yet. ${r.ids.length ? 'These come closest.' : ''}` : `Ainda não temos uma ${juntar(r.semNaLoja.map(com))}. ${r.ids.length ? 'Estas chegam mais perto.' : ''}`);
    else if (r.modo === 'perto') d.push(r.faltou.length ? (en ? `None of them has all of that. Left out: ${r.faltou.join(', ')}.` : `Nenhuma tem tudo isso junto. Ficou de fora: ${r.faltou.join(', ')}.`) : en ? 'None of them has all of that. These come closest.' : 'Nenhuma tem tudo isso junto. Estas chegam mais perto.');
    else if (r.modo === 'nada') d.push(en ? 'Remove one of the choices to see more.' : 'Tire uma das escolhas para ver mais.');
    if (r.dur) d.push(en ? (r.ids.some((id) => window.VERSOES?.[id]) ? `Also available in ${r.dur === 60 ? '1 minute' : `${r.dur} seconds`}.` : 'This one only comes in full.') : r.ids.some((id) => window.VERSOES?.[id]) ? `Também em ${r.dur === 60 ? '1 minuto' : `${r.dur} segundos`}.` : 'Esta só tem a versão inteira.');
    const n = r.fora.slice(0, 3).join(', '), so = !r.quer.length && !r.nao.length && !r.bpm;
    if (n) d.push((en ? `I don't know "${n}".` : `Não conheço "${n}".`) + (so ? (en ? ' Try a style, a mood or an instrument.' : ' Tente um estilo, um clima ou um instrumento.') : ''));
    return d.join(' ').replace(/  +/g, ' ').trim();
  }
  const tira = (p, nao) => { const f = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[^\\p{L}\\p{N}]+'); campo.value = campo.value.replace(new RegExp(`${nao ? '(?:(?:sem|não|nao|nada|nem|menos|without|not|no)\\s+(?:\\p{L}{1,3}\\s+)?)?' : ''}(?<![\\p{L}\\p{N}])${f}(?![\\p{L}\\p{N}])`, 'iu'), ' ').replace(/\s*,\s*(?=,|$)|^\s*,/g, '').replace(/\s+/g, ' ').trim(); achar(); };
  const E = $('#entendi');
  function mostra(r, calado) {                              // as etiquetas do que ela entendeu: tocar tira
    const l = $('ul', E); l.textContent = ''; const et = (txt, fn) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = txt[0].toUpperCase() + txt.slice(1); b.setAttribute('aria-label', `${en ? 'Remove' : 'Tirar'}: ${txt}`); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>'); b.addEventListener('click', fn); li.append(b); l.append(li); };
    r.quer.forEach((x) => et(x.quase ? x.p : x.nome, () => tira(x.p))); r.nao.forEach((x) => et(`${en ? 'no' : 'sem'} ${x.nome}`, () => tira(x.p, true)));
    if (r.bpm) et(Array.isArray(r.bpm) ? (r.bpm[1] >= 250 ? `${r.bpm[0]}+ BPM` : r.bpm[0] ? `${r.bpm[0]} ${en ? 'to' : 'a'} ${r.bpm[1]} BPM` : `${en ? 'up to' : 'até'} ${r.bpm[1]} BPM`) : `${r.bpm} BPM`, () => { campo.value = campo.value.replace(/((entre|between|acima de|mais de|abaixo de|menos de|over|above|under|below)\s*)?\d{2,3}(\s*(a|até|e|to|and|-)\s*\d{2,3})?\s*(bpm)?/i, ' ').trim(); achar(); });
    const d = calado ? '' : explica(r); $('p', E).textContent = d; $('p', E).hidden = !d; $('#dica').textContent = d; $('#dica').hidden = !d; E.hidden = !d && !l.children.length;
  }
  function achar(calado) {
    const q = campo.value.trim(), M = marcados(), passa = (f, fora) => (!pack || pack.ids.includes(f.id)) && M.every((e) => e === fora || serve(f, e.dataset.g, e.value));
    const r = procura(q, (f) => passa(f)), temDur = (id) => !!window.VERSOES?.[id]?.[r.dur]; if (r.dur && r.ids.some(temDur)) r.ids = r.ids.filter(temDur); const ficam = r.ids.map((id) => document.getElementById(id));   // pediu 30 s: sai a música que só tem a inteira
    const alvo = new Set([...r.quer.flatMap((x) => x.k), ...M.map((e) => `${e.dataset.g}:${e.value}`)]);
    todas.forEach((t) => { t.hidden = !ficam.includes(t); $$('.partes button', t).forEach((b) => b.classList.toggle('achada', r.quer.some((x) => limpo(b.textContent).split(' ').includes(limpo(x.p))))); $$('.trilha-dados span[data-m]', t).forEach((s) => s.classList.toggle('bate', s.dataset.m.split(' ').some((m) => alvo.has(m)))); });
    [...ficam, ...todas.filter((t) => !ficam.includes(t))].forEach((t) => lista.append(t));
    if (pack && !q && !M.length) pack.ids.forEach((id) => lista.append(document.getElementById(id)));
    escolhas.forEach((e) => { const l = FICHAS.filter((f) => passa(f, e) && (!q || !r.quer.length || r.ids.includes(f.id) || e.value)); [...e.options].forEach((o) => { o.disabled = !!o.value && !l.some((f) => serve(f, e.dataset.g, o.value)); }); });   // uma escolha que não daria nada fica apagada
    $('#achou').textContent = !ficam.length ? (en ? 'Nothing with all of that' : 'Nada com tudo isso junto') : r.modo === 'nada-entendi' && !calado ? (en ? "I didn't get that" : 'Não entendi essa') : r.modo === 'nao-temos' || r.modo === 'perto' ? (en ? 'The closest ones' : 'As mais parecidas')
      : pack && !q && !M.length ? pack.nome : r.modo === 'todas' && !M.length || r.modo === 'nada-entendi' ? (en ? 'Tracks' : 'Trilhas') : ficam.length === 1 ? (en ? 'This one fits' : 'Esta combina') : en ? 'These fit' : 'Estas combinam';   // sem dizer quantas (pedido de 27/12)
    mostra(ficam.length ? r : { ...r, modo: 'nada' }, calado);
    $('#limpar').hidden = !q && !M.length && !pack; $$('.pack').forEach((p) => p.classList.toggle('escolhido', !!pack && p.dataset.pack === pack.k)); vista.filtra(ficam.map((t) => t.id));
    return { ...r, perto: r.modo === 'perto' || r.modo === 'nao-temos', diz: explica(r) };
  }
  const aLista = () => $('#trilhas').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  let espera, certeza; campo.addEventListener('input', () => { pack = null; clearTimeout(espera); clearTimeout(certeza); espera = setTimeout(() => achar(true), 220); certeza = setTimeout(() => achar(), 1300); });   // enquanto a pessoa escreve, não reclama de palavra pela metade
  campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(espera); clearTimeout(certeza); achar(); campo.blur(); aLista(); } });
  $('#ir').addEventListener('click', () => { achar(); aLista(); });
  escolhas.forEach((e) => e.addEventListener('change', () => { pack = null; frase(); achar(); }));
  const abrirPack = (p) => { pack = { k: p.dataset.pack, ids: p.dataset.ids.split(' '), nome: $('.pack-nome', p).textContent }; campo.value = ''; escolhas.forEach((e) => { e.value = ''; }); frase(); todasNaOrdem.forEach((t) => lista.append(t)); achar(); };
  const fita = $('.packs-fita');
  fita.addEventListener('click', (e) => {
    const p = e.target.closest('.pack'); if (!p || fita.dataset.solto) return;
    if (e.target.closest('.pack-ouvir')) { if (pack?.k === p.dataset.pack && atual && !som.paused && pack.ids.includes(atual.id)) return som.pause(); const volta = pack?.k === p.dataset.pack && atual && pack.ids.includes(atual.id); abrirPack(p); if (!volta) escolher(document.getElementById(pack.ids[0]), 0.01); tocar(); return; }
    if (e.target.closest('.pack-abre')) { abrirPack(p); aLista(); }
  });
  $('#limpar').addEventListener('click', () => { pack = null; campo.value = ''; escolhas.forEach((e) => { e.value = ''; }); frase(); todasNaOrdem.forEach((t) => lista.append(t)); achar(); });
  const todasNaOrdem = [...todas]; frase(); achar();
  // ---- a fita dos packs: rolagem normal (dedo, trackpad, setas), que também anda sozinha e gira as capas conforme passam
  (() => {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)'), pausa = $('[data-anda="0"]'), originais = [...fita.children]; let parado = calmo.matches, dentro = false, visivel = false, quadro = 0, antes = 0, x = 0, mexeu = 0, ultimoY = scrollY, volta = 0;
    originais.forEach((p) => { const c = p.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('button', c).forEach((b) => { b.tabIndex = -1; }); fita.append(c); });
    const medir = () => { volta = fita.children[originais.length].offsetLeft - fita.children[0].offsetLeft; };
    const girar = () => { const L = fita.clientWidth / 2; [...fita.children].forEach((p) => { const d = Math.max(-1.3, Math.min(1.3, (p.offsetLeft + p.offsetWidth / 2 - fita.scrollLeft - L) / L)); p.style.setProperty('--d', d.toFixed(3)); }); };
    const rotulo = () => { pausa.setAttribute('aria-pressed', String(parado)); pausa.setAttribute('aria-label', parado ? pausa.dataset.andar : pausa.dataset.parar); };
    function passo(t) {
      const dt = Math.min(.1, (t - antes) / 1000); antes = t; const y = scrollY, dy = y - ultimoY; ultimoY = y;
      if (!calmo.matches && !dentro && t - mexeu > 1800) { if (Math.abs(fita.scrollLeft - x) > 2) x = fita.scrollLeft; x += (parado ? 0 : 34 * dt) + (parado ? 0 : dy * .22); if (x >= volta) x -= volta; if (x < 0) x += volta; fita.scrollLeft = x; } else x = fita.scrollLeft;
      if (dentro && fita.scrollLeft >= volta) { fita.scrollLeft -= volta; x = fita.scrollLeft; }
      girar(); quadro = visivel && !document.hidden ? requestAnimationFrame(passo) : 0;
    }
    const acorda = () => { if (!quadro && visivel) { antes = performance.now(); ultimoY = scrollY; quadro = requestAnimationFrame(passo); } };
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; $('#packs').classList.toggle('chegou', visivel || $('#packs').classList.contains('chegou')); acorda(); }, { rootMargin: '80px' }).observe(fita); document.addEventListener('visibilitychange', acorda);
    fita.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dentro = true; }); fita.addEventListener('pointerleave', () => { dentro = false; }); fita.addEventListener('focusin', () => { if ($(':focus-visible', fita)) dentro = true; }); fita.addEventListener('focusout', () => { dentro = false; });
    ['touchstart', 'touchmove', 'wheel'].forEach((k) => fita.addEventListener(k, () => { mexeu = performance.now(); }, { passive: true }));
    $$('[data-anda]').forEach((b) => b.addEventListener('click', () => { const n = +b.dataset.anda; if (!n) { parado = !parado; rotulo(); return; } mexeu = performance.now(); if (n < 0 && fita.scrollLeft < 40) fita.scrollLeft += volta; fita.scrollBy({ left: n * fita.children[0].offsetWidth * 1.06, behavior: calmo.matches ? 'auto' : 'smooth' }); }));
    new ResizeObserver(() => { medir(); girar(); }).observe(fita); medir(); girar(); rotulo();
  })();
  // o chat usa a mesma busca e o mesmo tocador
  window.Library = { ler, limpo, achar: (q) => { pack = null; campo.value = q; escolhas.forEach((e) => { e.value = ''; }); frase(); if (!q) todasNaOrdem.forEach((t) => lista.append(t)); return achar(); },
    dados: (id) => { const t = document.getElementById(id); return { id, nome: nome(t), texto: $('.trilha-nome p', t).textContent, preco: t.dataset.preco, marcas: ficha(id).marcas, n: ficha(id).n, bpm: +t.dataset.bpm }; }, todas: todasNaOrdem.map((t) => t.id), curta: (id) => !!window.VERSOES?.[id],
    tocar: (id, L) => { const t = document.getElementById(id); if (L != null && String(L || '') !== (t.dataset.versao || '')) return versao(t, L); if (atual === t && !som.paused) return som.pause(); escolher(t); tocar(); }, som, tocando: () => (atual && !som.paused ? atual.id : null) };
  document.dispatchEvent(new Event('library'));
  // ---- a assinatura: a chave fica neste aparelho; quem confere se está valendo é o servidor
  const CHAVE = 'timeline-library-chave', guardada = () => { try { return localStorage.getItem(CHAVE); } catch { return memoria; } }; let memoria = null;
  const guardar = (k) => { memoria = k; try { k ? localStorage.setItem(CHAVE, k) : localStorage.removeItem(CHAVE); } catch { /* navegação privada: vale até fechar a página */ } };
  const pede = async (rota, corpo) => { const r = await fetch(`${LOJA}/${rota}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
  const A = $('#assino'), diz = (t) => { $('.assino-diz', A).textContent = t || ''; }, naoFoi = () => (en ? "That didn't work. Try again, or write to contato@eugeniofim.com." : 'Não deu certo. Tente de novo ou escreva para contato@eugeniofim.com.');
  const rotulos = new Map();
  function assinante(f) {
    const on = !!f?.ativa; document.body.classList.toggle('assinante', on); $('.assino-abre', A).hidden = on; if (on) $('form', A).hidden = true; $('.assino-vale', A).hidden = !on; $('[data-assinar]')?.toggleAttribute('hidden', on);
    if (on) { const quando = f.ate ? new Date(f.ate * 1000).toLocaleDateString(en ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'long' }) : ''; $$('[data-portal]', A).forEach((b) => { b.hidden = !!f.studio; }); $('.assino-vale span', A).textContent = f.studio ? (en ? 'Included with your Timeline Studio plan.' : 'Vem junto com o seu plano do Timeline Studio.') : !quando ? '' : f.cancela ? (en ? `Canceled. You can download until ${quando}.` : `Cancelada. Você baixa até ${quando}.`) : (en ? `Renews on ${quando}.` : `Renova em ${quando}.`); $('[data-portal="cancelar"]', A).hidden = !!f.studio || f.cancela; }
    $$('[data-comprar]').forEach((b) => { if (!rotulos.has(b)) rotulos.set(b, b.getAttribute('aria-label')); $$('b', b).forEach((x) => { x.hidden = on; }); if (b.closest('.trilha')) b.setAttribute('aria-label', on ? `${X.baixar}: ${nome(b.closest('.trilha'))}` : rotulos.get(b)); });
  }
  const conferir = async (corpo) => { const j = await pede('assinante', corpo); if (j.status === 200 && j.chave) { guardar(j.chave); assinante(j); return true; } if ([401, 402].includes(j.status)) { if (!corpo.k) guardar(null); assinante(null); } return false; };
  const mostrarArquivos = (titulo, arquivos) => { const d = $('#arquivos'), g = $('.entrega-arquivos', d); $('h2', d).textContent = titulo; g.textContent = ''; botoesDe(g, titulo, arquivos); d.showModal(); };
  const botoesDe = (g, titulo, arquivos) => arquivos.forEach((a) => { const l = document.createElement('a'), q = !a.dur ? X.inteira : a.dur === 60 ? X.min : X.seg.replace('{s}', a.dur); l.className = 'botao botao--g'; l.href = a.url; l.textContent = arquivos.length > 1 ? q : X.baixar; l.setAttribute('aria-label', `${X.baixar}: ${titulo}, ${q}`); g.append(l); });
  $('#arquivos .chat-fechar').addEventListener('click', () => $('#arquivos').close()); $('#arquivos').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $('[data-assinar]')?.addEventListener('click', async (e) => {
    const b = e.currentTarget; b.setAttribute('aria-busy', 'true'); diz('');
    try { const j = await pede('assinar', { en }); if (!/^https:\/\/checkout\.stripe\.com\//.test(j.url || '')) throw new Error(j.erro || j.status); window.TLMedir?.marcar('library-pagar'); location.href = j.url; } catch (x) { console.error(x); diz(naoFoi()); b.removeAttribute('aria-busy'); }
  });
  $('.assino-abre', A).addEventListener('click', (e) => { const f = $('form', A); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('input', f).focus(); });
  $('form', A).addEventListener('submit', async (e) => { e.preventDefault(); const b = $('[type=submit]', A); b.setAttribute('aria-busy', 'true'); try { const j = await pede('entrar', { email: $('input', A).value, en }); diz(j.ok ? (en ? 'If this email has a subscription, the link is on its way. It works for 30 minutes.' : 'Se este e-mail tem assinatura, o link já foi. Ele vale por 30 minutos.') : j.erro === 'email' ? (en ? 'Check the email address.' : 'Confira o e-mail.') : naoFoi()); } catch { diz(naoFoi()); } b.removeAttribute('aria-busy'); });
  $$('[data-portal]', A).forEach((b) => b.addEventListener('click', async () => { b.setAttribute('aria-busy', 'true'); try { const j = await pede('portal', { chave: guardada(), en, o: b.dataset.portal }); if (!/^https:\/\/billing\.stripe\.com\//.test(j.url || '')) throw new Error(j.erro || j.status); location.href = j.url; } catch (x) { console.error(x); diz(naoFoi()); b.removeAttribute('aria-busy'); } }));
  $('[data-sair]', A).addEventListener('click', () => { guardar(null); assinante(null); diz(en ? 'Signed out on this device. The subscription is still active.' : 'Você saiu neste aparelho. A assinatura continua valendo.'); });
  $$('[data-comprar]').forEach((b) => b.addEventListener('click', async () => {
    if (document.body.classList.contains('assinante')) {
      b.setAttribute('aria-busy', 'true'); avisar('');
      try { const j = await pede('baixar', { chave: guardada(), id: b.dataset.comprar }); if (j.arquivos) mostrarArquivos(j.titulo, j.arquivos); else if ([401, 402].includes(j.status)) { guardar(null); assinante(null); avisar(en ? 'Your subscription is not active on this device. Use "I already subscribe" under the prices.' : 'A assinatura não está valendo neste aparelho. Use "Já assino", embaixo dos preços.'); } else if (j.erro === 'limite') { const q = new Date(j.volta * 1000).toLocaleString(en ? 'en-US' : 'pt-BR', { weekday: 'long', hour: 'numeric', minute: '2-digit' }); avisar(en ? `You have downloaded ${j.limite} tracks in the last 24 hours, the daily limit. The next one opens on ${q}. Tracks you already downloaded today still work.` : `Você já baixou ${j.limite} trilhas nas últimas 24 horas, o limite do dia. A próxima libera ${q}. As que você já baixou hoje continuam abertas.`); } else throw new Error(j.erro || j.status); } catch (e) { console.error(e); avisar(naoFoi()); }
      b.removeAttribute('aria-busy'); return;
    }
    b.setAttribute('aria-busy', 'true'); avisar('');
    try {
      const r = await fetch(`${LOJA}/comprar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: b.dataset.comprar, en }) });
      const j = await r.json(); if (!r.ok || !/^https:\/\/checkout\.stripe\.com\//.test(j.url || '')) throw new Error(j.erro || r.status);
      window.TLMedir?.marcar('library-pagar'); location.href = j.url;
    } catch (e) { console.error(e); avisar(en ? "The payment page didn't open. Try again, or write to contato@eugeniofim.com." : 'A página de pagamento não abriu. Tente de novo ou escreva para contato@eugeniofim.com.'); b.removeAttribute('aria-busy'); }
  }));
  addEventListener('pageshow', () => $$('[aria-busy]').forEach((b) => b.removeAttribute('aria-busy')));
  // voltou do pagamento, ou abriu o link do e-mail
  const voltou = new URLSearchParams(location.search).get('a'), carta = /^#k=(.+)$/.exec(location.hash)?.[1];
  if (voltou || carta) (async () => {
    history.replaceState(null, '', location.pathname); const c = $('#entrega'), h = document.createElement('h2'), p = document.createElement('p'); c.append(h, p); c.hidden = false; document.body.classList.add('entregando'); h.textContent = en ? 'Opening your subscription…' : 'Abrindo a sua assinatura…';
    try {
      let vale = false; if (carta) vale = await conferir({ k: decodeURIComponent(carta) }); else { const r = await fetch(`${LOJA}/assinante?s=${encodeURIComponent(voltou)}`), j = await r.json(); if (r.ok && j.chave) { guardar(j.chave); assinante(j); vale = true; window.TLMedir?.marcar('library-assinou', { ref: voltou }); } }
      if (vale) { h.textContent = en ? 'Your subscription is active.' : 'A sua assinatura está valendo.'; p.textContent = en ? 'Pick any track below and tap Download. No extra charge.' : 'Escolha qualquer música aqui embaixo e toque em Baixar. Não paga mais nada.'; }
      else { h.textContent = carta ? (en ? 'This link has expired.' : 'Este link já venceu.') : (en ? 'The payment has not cleared yet.' : 'O pagamento ainda não caiu.'); p.textContent = en ? 'Use "I already subscribe", under the prices, to get a new link by email.' : 'Use "Já assino", embaixo dos preços, para receber um link novo por e-mail.'; }
    } catch (e) { console.error(e); h.textContent = en ? "We couldn't open your subscription." : 'Não consegui abrir a sua assinatura.'; p.textContent = en ? 'Reload the page, or write to contato@eugeniofim.com.' : 'Recarregue a página ou escreva para contato@eugeniofim.com.'; }
  })(); else if (guardada()) conferir({ chave: guardada() }).catch(() => {});
  const s = new URLSearchParams(location.search).get('s');
  if (s) (async () => {
    document.body.classList.add('entregando'); const c = $('#entrega'), h = document.createElement('h2'), p = document.createElement('p'); c.append(h, p); c.hidden = false; h.textContent = en ? 'Opening your purchase…' : 'Abrindo a sua compra…';
    try {
      const r = await fetch(`${LOJA}/entrega?s=${encodeURIComponent(s)}`), j = await r.json();
      if (r.status === 402) { h.textContent = en ? 'The payment has not cleared yet.' : 'O pagamento ainda não caiu.'; p.textContent = en ? 'Reload this page in a minute.' : 'Recarregue esta página em um minuto.'; return; }
      if (!r.ok) throw Object.assign(new Error(j.erro), { devolvida: r.status === 410 });
      window.TLMedir?.marcar('library-pago', { ref: s });
      h.textContent = X.pronta; p.textContent = `${j.titulo}. ${X.guarde}`;
      const g = document.createElement('div'); g.className = 'entrega-arquivos'; c.append(g);
      botoesDe(g, j.titulo, j.arquivos);
    } catch (e) {
      h.textContent = e.devolvida ? (en ? 'This purchase was refunded.' : 'Esta compra foi devolvida.') : (en ? "We couldn't open this purchase." : 'Não consegui abrir esta compra.');
      p.textContent = en ? 'Write to contato@eugeniofim.com and we will send your track.' : 'Escreva para contato@eugeniofim.com que mandamos a sua trilha.';
      if (e.devolvida) p.textContent = '';
    }
  })();
})();
