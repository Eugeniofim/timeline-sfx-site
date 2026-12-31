'use strict';
const $ = (s, r = document) => r.querySelector(s);
const relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const EN = document.documentElement.lang.startsWith('en'), t = (pt, en) => (EN ? en : pt), AQUI = new URL('.', document.currentScript.src).href;      // a mesma página nas duas línguas; AQUI = a pasta /testar/
const SONS = { 'O lugar': 'The room', 'A bolinha': 'The marble', 'Os dominós': 'The dominoes', 'Botão e lâmpadas': 'Button and bulbs', 'O alto-falante': 'The speaker', 'Trava de latão': 'Brass latch', 'Bola vermelha': 'Red ball', 'Bolinha rola no trilho': 'Marble rolls down the rail', 'Ponta do trilho': 'End of the rail', 'Quique 1': 'Bounce 1', 'Quique 2': 'Bounce 2', 'Quique 3': 'Bounce 3', 'Quique 4': 'Bounce 4', 'Bate no dominó': 'Hits the domino', 'Dominós caindo': 'Dominoes falling', 'Último dominó': 'Last domino', 'Botão vermelho': 'Red button', 'Primeira lâmpada': 'First bulb', 'Segunda lâmpada': 'Second bulb', 'Terceira lâmpada': 'Third bulb', 'Bolinhas tremem': 'Beads shake', 'A câmera avança': 'Camera moves in', 'O alto-falante bate': 'Speaker thumps', 'Bolinhas caem': 'Beads drop', 'Chuva de bolinhas': 'Shower of beads' };
const nomeDoSom = (n) => (EN && SONS[n]) || n;
const API = (document.querySelector('meta[name="timeline-api"]')?.content || '').replace(/\/$/, '');      // o endereço do motor; vazio = o mesmo da página
const JUNTO = { credentials: 'include' };
let AC = null;                                              // um só para a página: o celular limita quantos existem
const contexto = () => (AC ||= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }));
const PARAR = new Set();
const saida = () => Math.min(.4, AC.outputLatency || AC.baseLatency || 0);        // quanto a caixa ou o fone demora (Bluetooth passa de 0,1 s)

/* O vídeo com as camadas de som. O relógio é o do vídeo; as camadas tocam juntas no WebAudio e se acertam por ele. */
async function toca(el, { filme, capa, base }) {
  const d = await (await fetch(`${base}camadas.json`, JUNTO)).json();
  el.innerHTML = `<div class="tela"><video playsinline muted loop preload="auto" ${capa ? `poster="${capa}"` : ''} src="${filme}"></video>
    <button type="button" class="play" aria-label="${t('Tocar', 'Play')}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500v17l14-8.500z"/></svg></span></button></div>
    <div class="regua"><div class="mudo" role="group" aria-label="${t('Som do vídeo', 'Video sound')}"><button type="button" aria-pressed="false">${t('Mudo', 'Muted')}</button><button type="button" aria-pressed="true">${t('Com som', 'With sound')}</button></div><div class="agora" aria-hidden="true"></div></div>
    <div class="pistas"><div class="agulha"></div></div>`;
  const v = $('video', el), pistas = $('.pistas', el), agulha = $('.agulha', el), agora = $('.agora', el), [bMudo, bSom] = el.querySelectorAll('.mudo button');
  let mudo = false, fontes = [], t0 = 0, p0 = 0, carregando = null, mestre = null, raf = 0, lat = 0;
  const cams = d.camadas.map((c) => {
    const p = document.createElement('div'); p.className = 'pista';
    p.innerHTML = '<button type="button" class="liga" aria-pressed="true"><i></i><span></span></button><div class="onda"><canvas aria-hidden="true"></canvas></div>';
    $('.liga span', p).textContent = nomeDoSom(c.nome); pistas.insertBefore(p, agulha);
    const o = { ...c, p, ligada: true, ganho: null, som: null };
    $('.liga', p).onclick = (e) => { o.ligada = !o.ligada; e.currentTarget.setAttribute('aria-pressed', o.ligada); p.classList.toggle('fora', !o.ligada); if (o.ligada && mudo) trocar(false); volumes(); };
    const ir = (e) => { const r = $('.onda', p).getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(.999, (e.clientX - r.left) / r.width)) * d.dur; };
    $('.onda', p).onclick = ir;
    return o;
  });
  const volumes = () => cams.forEach((c) => c.ganho && c.ganho.gain.setTargetAtTime(!mudo && c.ligada ? 1 : 0, AC.currentTime, .012));
  const trocar = (m) => { mudo = m; bMudo.setAttribute('aria-pressed', m); bSom.setAttribute('aria-pressed', !m); pistas.style.opacity = m ? .45 : 1; volumes(); };
  bMudo.onclick = () => trocar(true); bSom.onclick = () => trocar(false);
  const desenhar = () => cams.forEach((c) => {
    const cv = $('canvas', c.p), w = cv.clientWidth, h = cv.clientHeight, k = Math.min(3, devicePixelRatio || 1); if (!w) return;
    cv.width = w * k; cv.height = h * k; const g = cv.getContext('2d'); g.scale(k, k); g.fillStyle = 'rgba(244,244,246,.62)';
    const passo = Math.max(1, Math.ceil(c.picos.length / (w / 4))), n = Math.ceil(c.picos.length / passo), l = w / n;
    for (let i = 0; i < n; i++) { const y = Math.max(2, Math.max(...c.picos.slice(i * passo, (i + 1) * passo)) * h); g.beginPath(); g.roundRect ? g.roundRect(i * l, (h - y) / 2, Math.max(1.5, l - 1.5), y, 1.5) : g.rect(i * l, (h - y) / 2, l - 1.5, y); g.fill(); }
    g.fillStyle = '#F5C451'; for (const m of c.marcas) g.fillRect(m.t / d.dur * w - 1, 0, 2, h);
  });
  new ResizeObserver(desenhar).observe(pistas); desenhar();
  const carregar = () => (carregando ||= (async () => {
    const ac = contexto(); mestre = ac.createGain(); mestre.gain.value = d.ganho || 1;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08; mestre.connect(lim).connect(ac.destination);
    await Promise.all(cams.map(async (c) => { const r = await fetch(`${base}${c.id}.m4a`, JUNTO); if (!r.ok) throw new Error('som'); c.som = await ac.decodeAudioData(await r.arrayBuffer()); c.ganho = ac.createGain(); c.ganho.connect(mestre); }));
    volumes();
  })().catch((e) => { carregando = null; throw e; }));
  const calar = () => { fontes.forEach((f) => { try { f.stop(); } catch (_) { /* já parou */ } f.disconnect(); }); fontes = []; };
  const soar = () => {
    calar(); if (v.paused || !mestre) return;
    t0 = AC.currentTime + .03; p0 = v.currentTime + .03 + (lat = saida());
    for (const c of cams) { if (p0 >= c.som.duration) continue; const f = AC.createBufferSource(); f.buffer = c.som; f.connect(c.ganho); f.start(t0, p0); fontes.push(f); }
  };
  const passo = () => {
    const agr = v.currentTime, o = $('.onda', cams[0].p), a = o.offsetLeft; agulha.style.transform = `translateX(${Math.min(1, agr / d.dur) * o.clientWidth}px)`; agulha.style.left = `${a}px`;
    let m = null; for (const c of cams) if (c.ligada) for (const x of c.marcas) if (x.t <= agr && agr - x.t < 1.2 && (!m || x.t > m.t)) m = x;
    agora.textContent = !mudo && m ? nomeDoSom(m.nome) : `${relogio(agr)} / ${relogio(d.dur)}`;
    if (!v.paused && fontes.length && !v.seeking && Math.abs(AC.currentTime - t0 + p0 - lat - agr) + Math.abs(saida() - lat) > .06) soar();       // andou diferente do vídeo: acerta
    if (!v.paused) raf = requestAnimationFrame(passo);
  };
  const parar = () => v.pause(); PARAR.add(parar);
  $('.play', el).onclick = async () => {
    if (!v.paused) return v.pause();
    PARAR.forEach((f) => f !== parar && f());
    contexto().resume();                                     // no toque da pessoa: o celular só libera o som assim
    try { await carregar(); await v.play(); } catch (_) { agora.textContent = t('O som não carregou. Toque de novo.', 'The sound did not load. Tap again.'); }
  };
  v.addEventListener('playing', () => { el.classList.add('tocando'); $('.play', el).setAttribute('aria-label', t('Pausar', 'Pause')); soar(); cancelAnimationFrame(raf); passo(); });
  v.addEventListener('pause', () => { el.classList.remove('tocando'); $('.play', el).setAttribute('aria-label', t('Tocar', 'Play')); calar(); passo(); });
  v.addEventListener('waiting', calar); v.addEventListener('seeking', calar); v.addEventListener('seeked', () => { v.paused ? passo() : soar(); });
  passo();
  return { video: v, camadas: cams, estado: () => ({ fontes: fontes.length, atraso: fontes.length ? AC.currentTime - t0 + p0 - lat - v.currentTime : null }) };
}
toca($('#exemplo'), { filme: `${AQUI}filme.mp4`, capa: `${AQUI}capa.jpg`, base: `${AQUI}som/` }).then((x) => { window.EXEMPLO = x; });

/* ---------------------------------------------------------------- a música: o vídeo (já com os efeitos) vai junto para a Library */
const CAPAS = [['clarao', 'Glow'], ['folego', 'Second Wind'], ['agua-clara', 'Clear Water'], ['casa-de-campo', 'Country House']];
document.querySelectorAll('.capas').forEach((c) => {
  c.innerHTML = CAPAS.map(([id, n]) => `<button type="button" data-id="${id}"><img src="${AQUI}../open-your-track/midia/${id}.webp" width="240" height="240" alt="" loading="lazy"><span lang="en">${n}</span></button>`).join('') + `<button type="button" class="todas" data-id=""><span>${t('Ver todas', 'See all')}</span></button>`;
  c.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; c.setAttribute('aria-busy', 'true');
    try { const r = await fetch(c.dataset.video === 'exemplo' ? `${AQUI}filme-com-som.mp4` : $('#baixar').getAttribute('href').replace('?baixar', ''), JUNTO); if (r.ok) await TLPonte.guardar(new File([await r.blob()], t('video-com-efeitos.mp4', 'video-with-sound.mp4'), { type: 'video/mp4' }), { para: 'musica' }); } catch (_) { /* sem guardar, a pessoa escolhe o vídeo lá */ }
    location.href = b.dataset.id ? `${AQUI}../open-your-track/${EN ? 'en/' : ''}#${b.dataset.id}` : `${AQUI}../${EN ? 'en/tracks' : 'trilhas'}.html`;
  };
});

/* ---------------------------------------------------------------- o vídeo da pessoa */
const tela = (n) => document.querySelectorAll('[data-tela]').forEach((x) => { x.hidden = x.dataset.tela !== n; });
const pedir = async (rota, corpo) => { const r = await fetch(API + rota, corpo === undefined ? JUNTO : { ...JUNTO, method: 'POST', body: JSON.stringify(corpo), headers: { 'Content-Type': 'application/json' } }); const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.erro || t('Algo falhou. Tente de novo.', 'Something went wrong. Try again.')), { st: r.status }); return j; };
const andar = (texto, pct) => { tela('andando'); $('#etapa').textContent = texto; $('#barra').setAttribute('aria-valuenow', Math.round(pct)); $('#barra i').style.transform = `scaleX(${pct / 100})`; };
const falhou = (msg, { planos = false, tentar = !planos } = {}) => { tela('erro'); $('#erro').textContent = msg; $('#planos').hidden = !planos; $('#de-novo').hidden = !tentar; };
let EU = null, ARQ = null, SLUG = null, SEG = 15;

/* o login sai da página: o vídeo escolhido fica guardado no aparelho (ponte.js) e volta junto */
const previa = $('#previa'), inicio = $('#inicio');
function faixa() { const i = +inicio.value; $('#faixa').textContent = `${relogio(i)} ${t('a', 'to')} ${relogio(Math.min(previa.duration, i + SEG))}`; }
function escolher(arq, i = 0) {
  if (!arq) return;
  if (!/\.(mp4|mov|m4v)$/i.test(arq.name)) return falhou(t('Mande um vídeo .mp4 ou .mov.', 'Please use an .mp4 or .mov video.'));
  if (arq.size > 300 * 1048576) return falhou(t('Este vídeo passa de 300 MB. Mande um trecho menor.', 'This video is over 300 MB. Please use a shorter clip.'));
  ARQ = arq; tela('trecho'); if (previa.src) URL.revokeObjectURL(previa.src); previa.src = URL.createObjectURL(arq); $('#escolha').hidden = true;
  $('#nota-entrar').textContent = EU && EU.entrou ? '' : t('Você entra com o Google só agora, e o vídeo continua aqui.', 'You sign in with Google now, and your video stays here.');
  previa.onloadedmetadata = () => { const longo = previa.duration > SEG + .5; $('#escolha').hidden = !longo; inicio.max = Math.max(0, previa.duration - SEG).toFixed(1); inicio.value = i; if (longo) faixa(); previa.currentTime = i || .01; };
}
inicio.oninput = () => { faixa(); previa.currentTime = +inicio.value; };
$('#arquivo').onchange = (e) => { escolher(e.target.files[0]); e.target.value = ''; };
const zona = $('#soltar'); for (const n of ['dragenter', 'dragover']) zona.addEventListener(n, (e) => { e.preventDefault(); zona.classList.add('sobre'); }); for (const n of ['dragleave', 'drop']) zona.addEventListener(n, (e) => { e.preventDefault(); zona.classList.remove('sobre'); if (n === 'drop') escolher(e.dataTransfer.files[0]); });
for (const n of ['dragover', 'drop']) addEventListener(n, (e) => e.preventDefault());       // errou a caixa: o navegador não troca a página pelo vídeo
$('#outro').onclick = () => { ARQ = null; tela('soltar'); };
$('#de-novo').onclick = () => (SLUG ? fazer() : ARQ ? escolher(ARQ, +inicio.value) : tela('soltar'));
$('#sair').onclick = async () => { await pedir('/online/sair', {}); location.href = location.pathname; };

$('#fazer').onclick = async () => {
  if (!EU || !EU.entrou) {
    try { await TLPonte.guardar(ARQ, { para: 'efeitos', inicio: +inicio.value, fazer: true }); } catch (_) { /* navegação privada: a pessoa escolhe de novo */ }
    location.href = `${API}/entrar`; return;
  }
  SLUG = null; fazer();
};
function enviar(arq) {
  return new Promise((ok, ruim) => { const x = new XMLHttpRequest(); x.open('POST', `${API}/api/novo-video`); x.withCredentials = true; x.setRequestHeader('X-Nome', encodeURIComponent(arq.name)); x.responseType = 'json';
    x.upload.onprogress = (e) => e.lengthComputable && andar(t('Enviando o seu vídeo', 'Uploading your video'), e.loaded / e.total * 4); x.onload = () => (x.status === 200 ? ok(x.response.slug) : ruim(new Error((x.response || {}).erro || t('O vídeo não chegou inteiro. Tente de novo.', 'The video did not arrive complete. Try again.')))); x.onerror = () => ruim(new Error(t('A internet caiu no envio. Tente de novo.', 'The connection dropped during the upload. Try again.'))); x.send(arq); });
}
async function fazer() {
  try {
    if (!SLUG) { andar(t('Enviando o seu vídeo', 'Uploading your video'), 0); SLUG = await enviar(ARQ); }
    await pedir('/online/fazer', { slug: SLUG, inicio: +inicio.value }); await acompanhar();
  } catch (e) { if (e.st === 401) { location.href = `${API}/entrar`; return; } falhou(e.message); }
}
async function acompanhar() {
  for (let quedas = 0; ;) {
    let e; try { e = await pedir(`/online/estado/${SLUG}`); quedas = 0; } catch (x) { if (x.st === 401 || ++quedas > 20) throw x; await new Promise((o) => setTimeout(o, 3000)); continue; }
    if (e.fase === 'pronto') return mostrar(e.resultado);
    if (e.fase === 'erro') return falhou(e.erro, { planos: !!e.planos, tentar: !!e.tentar || !e.planos });
    if (e.fase === 'nada') return tela('soltar');
    andar(e.fase === 'fila' ? t(`Na fila: ${e.lugar === 1 ? 'você é o próximo' : `${e.lugar}º lugar`}`, `In line: ${e.lugar === 1 ? 'you are next' : `number ${e.lugar}`}`) : e.texto, e.pct || 3);
    await new Promise((o) => setTimeout(o, 1500));
  }
}
async function mostrar(slug) { tela('pronto'); $('#baixar').href = `${API}/online/resultado/${slug}/video.mp4?baixar`; window.RESULTADO = await toca($('#resultado'), { filme: `${API}/online/filme/${slug}`, base: `${API}/online/resultado/${slug}/` }); }

(async () => {
  if (API === 'desligado') return tela('fechado');            // o site sem o motor ligado: o exemplo e a música
  try { const r = await fetch(`${API}/online/eu`, JUNTO); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw r; EU = await r.json(); } catch (_) { return tela('fechado'); }      // a página sem o motor atrás: só o exemplo
  const veio = location.hash; if (/^#(entr|video)/.test(veio)) history.replaceState(null, '', location.pathname);
  if (veio === '#entrar-falhou') falhou(t('O login não terminou. Tente de novo.', 'The sign-in did not finish. Try again.'));
  if (!EU.entrou) { const g = await TLPonte.pegar('efeitos'); if (g) { if (veio === '#entrar-falhou') ARQ = g.arq; else { document.body.classList.add('tenho'); escolher(g.arq, g.inicio || 0); } } return; }
  $('#quem').hidden = false; $('#email').textContent = EU.email; if (EU.teste && EU.teste.segundos) SEG = +EU.teste.segundos;
  const g = await TLPonte.pegar('efeitos'), f = (EU.feitos || []).at(-1);
  if (g) { await TLPonte.largar(); document.body.classList.add('tenho'); escolher(g.arq, g.inicio || 0); if (g.fazer && veio === '#entrou') { previa.addEventListener('loadeddata', () => { SLUG = null; fazer(); }, { once: true }); } return; }
  if (f) { document.body.classList.add('tenho'); SLUG = f.slug; if (f.fase === 'pronto') return mostrar(f.resultado); if (f.fase === 'erro') return falhou(f.erro, { planos: !!f.planos, tentar: !!f.tentar }); acompanhar().catch((e) => falhou(e.message)); return; }
  if (!EU.no_teste || (EU.teste || {}).som === 'pronto') { const ja = !EU.plano; if (ja) falhou(EU.mensagem || t('O teste grátis desta conta já foi feito.', 'The free test for this account has already been used.'), { planos: true }); }
})();
