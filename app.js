// Rolagem, vídeo com som, cena 3D e o login para baixar o app.
import { criarVoz } from './voz.js?v=2';

const $ = (s) => document.querySelector(s);
const FAIXAS = [[0, 0.24], [0.24, 0.54], [0.56, 0.82], [0.85, 1.01]];   // em que parte da cena 3D cada passo aparece
let voz = null;
// 29/11: a mesma página serve o português (/) e o inglês (/en/); os textos que o código escreve vêm daqui
const INGLES = document.documentElement.lang === 'en';
const tr = (pt, en) => (INGLES ? en : pt);
const perto = (arq) => new URL(arq, import.meta.url).href;   // mídia ao lado deste arquivo, em / e em /en/
const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const temWebGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
gsap.registerPlugin(ScrollTrigger);

// ---- rolagem suave
let lenis = null;
if (!parado) {
  lenis = new Lenis({ lerp: 0.09, prevent: () => false });   // sem o prevent esta versão dá erro a cada giro do mouse e a rolagem suave não entra
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
for (const a of document.querySelectorAll('a[href^="#"]')) {
  a.addEventListener('click', (e) => {
    const alvo = document.querySelector(a.getAttribute('href'));
    if (!alvo) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(alvo, { offset: a.getAttribute('href') === '#inicio' ? -200 : -70 });
    else alvo.scrollIntoView();
  });
}

// ---- o vídeo: toca mudo; o som só com o clique da pessoa
const demo = $('#demo'), som = $('#som');
// 02/01: quem pediu menos movimento ou economia de dados não recebe o filme tocando sozinho: ele fica parado, com os controles
if (demo && (parado || navigator.connection?.saveData)) { demo.removeAttribute('autoplay'); demo.pause(); demo.controls = true; }
function ligarSom(ligar, doComeco) {
  demo.muted = !ligar;
  if (ligar && doComeco) demo.currentTime = 0;
  if (ligar) { demo.play().catch(() => {}); voz?.desligar(); }
  som.setAttribute('aria-pressed', String(ligar));
  som.querySelector('span').textContent = ligar ? tr('Desligar o som', 'Turn sound off') : tr('Ligar o som', 'Turn sound on');
}
som.addEventListener('click', () => ligarSom(demo.muted, true));
$('[data-ligar-som]')?.addEventListener('click', () => {
  ligarSom(true, true);
  if (lenis) lenis.scrollTo('#palco-video', { offset: -90 }); else $('#palco-video').scrollIntoView();
});
new IntersectionObserver(([e]) => { if (!e.isIntersecting && !demo.muted) ligarSom(false); }, { threshold: 0.15 }).observe(demo);

// ---- os vídeos (23/12): os da seção Em vídeo e o do botão do palco tocam no mesmo diálogo
const dlg = $('#d-review'), review = $('#review'), studio = $('#video-studio'), mao = $('#video-mao');
function abrirVideo(src, capa, nome) {
  ligarSom(false);
  studio?.pause();
  mao?.pause();
  voz?.pausar(true);
  lenis?.stop();
  if (review.getAttribute('src') !== src) { review.poster = capa || ''; review.src = src; }
  dlg.setAttribute('aria-label', nome);
  dlg.showModal();
  review.play().catch(() => {});
}
for (const b of document.querySelectorAll('[data-video]')) b.addEventListener('click', () => abrirVideo(b.dataset.video, b.dataset.capa, b.dataset.nome));
// o evento "close" pode atrasar: o áudio tem que parar na hora, em qualquer jeito de fechar
const parouReview = () => { review.pause(); lenis?.start(); voz?.pausar(false); };
const fecharReview = () => { dlg.close(); parouReview(); };
$('#fechar-review').addEventListener('click', fecharReview);
dlg.addEventListener('cancel', parouReview);
dlg.addEventListener('close', () => { if (!dlg.open) parouReview(); });   // atrasado, ele calaria o vídeo aberto em seguida
dlg.addEventListener('click', (e) => { if (e.target === dlg) fecharReview(); });

// ---- o vídeo do Hand Control (26/12): só na página em português; cala os outros quando toca
if (mao) {
  mao.addEventListener('play', () => { ligarSom(false); studio?.pause(); voz?.pausar(true); });
  for (const ev of ['pause', 'ended']) mao.addEventListener(ev, () => { if (!dlg.open && (!studio || studio.paused)) voz?.pausar(false); });
  studio?.addEventListener('play', () => mao.pause());
  som.addEventListener('click', () => mao.pause());
}

// ---- o vídeo do Timeline Studio (21/12): toca na própria página, na língua da página; só um som por vez
if (studio) {
  studio.addEventListener('play', () => { ligarSom(false); voz?.pausar(true); });
  for (const ev of ['pause', 'ended']) studio.addEventListener(ev, () => { if (!dlg.open) voz?.pausar(false); });
  $('[data-ligar-som]')?.addEventListener('click', () => studio.pause());
  som.addEventListener('click', () => studio.pause());
}

// ---- movimento
const passos = [...document.querySelectorAll('.passo')];
voz = criarVoz({ passos, faixas: FAIXAS, aoLigar: () => ligarSom(false) });
if (parado || !temWebGL) {
  document.documentElement.classList.add('sem-movimento');
} else {
  // o vídeo vem deitado e assenta com a rolagem
  gsap.fromTo('#palco-video', { rotationX: 15, scale: 0.93 }, {
    rotationX: 0, scale: 1, ease: 'none',
    scrollTrigger: { start: 0, end: () => Math.min(620, window.innerHeight * 0.75), scrub: true },
  });

  // e acompanha o mouse de leve, como um objeto na mão
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const giro = gsap.quickTo('#palco-video', 'rotationY', { duration: 0.9, ease: 'power3.out' });
    const cena = $('.video-cena');
    cena.addEventListener('pointermove', (e) => {
      const r = cena.getBoundingClientRect();
      giro(((e.clientX - r.left) / r.width - 0.5) * 5);
    });
    cena.addEventListener('pointerleave', () => giro(0));
  }

  // o manifesto acende palavra por palavra
  const texto = $('#manifesto');
  if (texto) {
    const palavras = texto.textContent.trim().split(/\s+/);
    texto.setAttribute('aria-label', texto.textContent.trim());
    texto.innerHTML = palavras.map((p) => `<span aria-hidden="true">${p}</span>`).join(' ');
    gsap.fromTo(texto.children, { opacity: 0.16 }, {
      opacity: 1, stagger: 0.5, ease: 'none',
      scrollTrigger: { trigger: texto, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  }

  const iniciar = async () => {
    const { criarCena } = await import('./cena3d.js');
    const cena = await criarCena($('#cena3d'), $('#cena-palco'), $('#rotulos'));
    const fixa = document.querySelector('.cena-fixa'), barra = $('#cena-progresso');
    const atualizar = (p) => {
      cena.progresso(p);
      barra.style.transform = `scaleX(${p})`;
      // o palco abre até encostar nas bordas
      const k = Math.min(1, p / 0.05);
      const base = window.innerWidth <= 680 ? 10 : 20, raio = window.innerWidth <= 680 ? 28 : 40;
      fixa.style.setProperty('--inset', `${base * (1 - k)}px`);
      fixa.style.setProperty('--raio-cena', `${raio * (1 - k)}px`);
      passos.forEach((el, i) => {
        const [a, b] = FAIXAS[i];
        const entra = i === 0 ? 1 : gsap.utils.clamp(0, 1, (p - a) / 0.04);
        const sai = i === 3 ? 0 : gsap.utils.clamp(0, 1, (p - (b - 0.04)) / 0.04);
        el.style.opacity = String(entra * (1 - sai));
        el.style.transform = `translateY(${(1 - entra) * 26 - sai * 26}px)`;
      });
    };
    atualizar(0);
    ScrollTrigger.create({ trigger: '.cena', start: 'top top', end: 'bottom bottom', onUpdate: (s) => atualizar(s.progress) });
    // o 3D ocupa a tela inteira: o menu sai e volta quando a cena termina
    ScrollTrigger.create({ trigger: '.cena', start: 'top 72px', end: 'bottom bottom', toggleClass: { targets: '.topo', className: 'topo--fora' } });
  };
  // só carrega o 3D quando a rolagem chega perto
  const vigia = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    vigia.disconnect();
    iniciar().catch(() => document.documentElement.classList.add('sem-movimento'));
  }, { rootMargin: '60% 0px' });
  vigia.observe($('.cena'));
}

// ---- conta e download: a mesma conta do app
const cfg = window.TSFX;
const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseChave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
const VOLTOU = 'tsfx-volta-baixar';

// 11/11: Mac e Windows. O botão do sistema de quem visita vem amarelo e na frente; clicar no outro troca os passos.
const WINDOWS = Boolean(cfg.windows?.aberto && cfg.windows?.exe);      // 23/12: por enquanto só Mac (config.js, aberto: false)
const SISTEMA = /Windows/i.test(navigator.userAgent) ? 'windows' : 'mac';
let EMAIL = '';
// 29/12: um programa só. Em português, o Mac baixa o Timeline Studio, que já traz o SFX; em inglês segue o Timeline SFX, até o Studio falar inglês
const NO_MAC = cfg.studio && !/^en/i.test(document.documentElement.lang) ? { ...cfg.studio, nome: 'Timeline Studio' } : { ...cfg, nome: 'Timeline SFX' };
// 29/12: no celular, o programa não instala e o login do Google não abre dentro do Instagram. Em vez dele, o link vai para o Mac da pessoa.
let LINK_ANTES = Boolean(window.TLMedir?.celular);
if (WINDOWS && SISTEMA === 'windows') $('.baixar-botoes').prepend($('#link-exe'));
function escolherSistema(sistema) {
  for (const a of document.querySelectorAll('.baixar-botoes .botao')) {
    a.classList.toggle('botao--amarelo', a.dataset.sistema === sistema);
    a.classList.toggle('botao--branco', a.dataset.sistema !== sistema);
  }
  for (const ol of document.querySelectorAll('.baixar-passos[data-sistema]')) ol.hidden = ol.dataset.sistema !== sistema;
  const w = cfg.windows || {};
  const versao = tr('versão', 'version');
  const qual = sistema === 'windows' ? `Windows · ${versao} ${w.versao} · ${w.tamanho}` : `${NO_MAC.nome} · Mac · ${versao} ${NO_MAC.versao} · ${NO_MAC.tamanho}`;
  // o instalador é do computador: no celular, avisa antes de gastar a internet da pessoa
  const noCelular = /iPhone|iPad|Android/i.test(navigator.userAgent);
  $('#dmg-dados').textContent = `${qual} · ${EMAIL}${noCelular ? tr(' · abra este site no seu computador para instalar', ' · open this site on your computer to install') : ''}`;
}
for (const a of document.querySelectorAll('.baixar-botoes .botao')) a.addEventListener('click', () => escolherSistema(a.dataset.sistema));

function mostrarConta(sessao) {
  const u = sessao?.user;
  window.TLMedir?.conta(sessao);
  $('#caixa-entrar').hidden = !!u || LINK_ANTES;
  $('#mandar-link').hidden = !!u || !LINK_ANTES;
  $('#caixa-baixar').hidden = !u;
  if (!u) return;
  const nome = u.user_metadata?.full_name || u.user_metadata?.name || u.email;
  $('#quem').textContent = String(nome).split(/\s+/)[0];
  $('#link-dmg').href = NO_MAC.dmg;
  $('#link-exe').href = cfg.windows?.exe || '#';
  $('#link-exe').hidden = !WINDOWS;
  EMAIL = u.email;
  escolherSistema(WINDOWS ? SISTEMA : 'mac');
}

sb.auth.onAuthStateChange((_ev, sessao) => {
  mostrarConta(sessao);
  if (sessao && sessionStorage.getItem(VOLTOU)) {
    sessionStorage.removeItem(VOLTOU);
    setTimeout(() => { if (lenis) lenis.scrollTo('#baixar', { offset: -70, immediate: true }); else $('#baixar').scrollIntoView(); }, 300);
  }
});
sb.auth.getSession().then(({ data }) => mostrarConta(data.session));

$('#entrar-google').addEventListener('click', async () => {
  $('#aviso-entrar').textContent = '';
  sessionStorage.setItem(VOLTOU, '1');
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } },
  });
  if (error) $('#aviso-entrar').textContent = tr('Não deu para abrir o login do Google. Tente de novo.', "Couldn't open the Google sign-in. Please try again.");
});
$('#sair').addEventListener('click', () => sb.auth.signOut());

// ---- mande o link para o meu Mac (só no celular)
$('#mandar-link').addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = $('#mandar-link [type=submit]'), aviso = $('#aviso-link'), campo = $('#mandar-email');
  const falhou = tr('Não deu para mandar agora. No seu Mac, abra timelinesfx.com', "We couldn't send it now. On your Mac, open timelinesfx.com");
  b.disabled = true; aviso.textContent = tr('Mandando…', 'Sending…');
  try {
    const r = await window.TLMedir.link(campo.value.trim());
    aviso.textContent = r.ok ? tr('Pronto. Abra o seu e-mail no Mac. Se não chegar, olhe no spam.', "Done. Open your email on your Mac. If it isn't there, check spam.") : r.erro || falhou;
    if (r.ok) campo.value = '';
  } catch { aviso.textContent = falhou; }
  b.disabled = false;
});
$('#mandar-partilha').hidden = !navigator.share;
$('#mandar-partilha').addEventListener('click', () => navigator.share({ title: 'Timeline SFX', url: `${location.origin}${location.pathname}#baixar` }).catch(() => {}));
$('#entrar-aqui').addEventListener('click', () => { LINK_ANTES = false; $('#mandar-link').hidden = true; $('#caixa-entrar').hidden = false; });

// só na máquina de teste: ver o estado "logado" sem passar pelo Google
if (['127.0.0.1', 'localhost'].includes(location.hostname)) window.__tsfxConta = mostrarConta;
