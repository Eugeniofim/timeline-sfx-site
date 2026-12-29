// O painel dos anúncios (29/12/2026). Só mostra números; quem decide quem pode ver é a nuvem (função medir, rota /painel).
const $ = (s) => document.querySelector(s);
const cfg = window.TSFX, NUVEM = `${cfg.supabaseUrl}/functions/v1/medir`;
const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseChave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
const num = (x) => Math.round(+x || 0).toLocaleString('pt-BR');
const reais = (x) => (+x || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const avisar = (t) => { $('#aviso').textContent = t; $('#aviso').hidden = !t; };
const soma = (l, c) => l.reduce((s, x) => s + (+x[c] || 0), 0);
const FUSO = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });        // sai AAAA-MM-DD
const hoje = () => FUSO.format(new Date());
const mais = (d, n) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const br = (d) => d.split('-').reverse().slice(0, 2).join('/');
const NOMES = { direto: 'Direto, sem anúncio', 'sem origem': 'Conta de antes da medição', instagram: 'Instagram', facebook: 'Facebook', google: 'Google', youtube: 'YouTube', linkedin: 'LinkedIn', tiktok: 'TikTok', whatsapp: 'WhatsApp', chatgpt: 'ChatGPT', bing: 'Bing' };
const origem = (o) => NOMES[o] || o;
const titulo = (l) => l.anuncio || l.campanha || origem(l.origem);
const detalhe = (l) => (l.anuncio || l.campanha ? [origem(l.origem), l.anuncio && l.campanha].filter(Boolean).join(' · ') : '');
let sessao = null, periodo = '7', linhas = [], pedido = 0;

function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...filhos.filter((f) => f != null && f !== ''));           // texto entra como texto: nome de anúncio nunca vira HTML
  return e;
}
function datas() {
  const h = hoje();
  if (periodo === 'semana') { const s = (new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7; return [mais(h, -s - 7), mais(h, -s - 1)]; }    // segunda a domingo
  return periodo === 'tudo' ? ['2026-12-01', h] : [mais(h, 1 - +periodo), h];
}
async function nuvem(rota, corpo) {
  const r = await fetch(`${NUVEM}/${rota}`, { method: corpo ? 'POST' : 'GET', headers: { authorization: `Bearer ${sessao.access_token}`, 'content-type': 'application/json' }, body: corpo && JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.erro || 'Não deu para ler os números. Recarregue a página.'), { status: r.status });
  return j;
}
const linha = (l, celulas) => el('tr', {}, el('th', { scope: 'row' }, titulo(l), detalhe(l) && el('small', {}, detalhe(l))), ...celulas.map(([nome, v]) => el('td', { 'data-nome': nome }, v)));
const vazio = (texto, colunas) => el('tr', {}, el('th', { colspan: colunas, scope: 'row' }, texto));

function mostrar(j) {
  linhas = j.linhas;
  const [de, ate] = datas(), pagos = linhas.filter((l) => l.gasto > 0), gasto = soma(pagos, 'gasto'), visitas = soma(pagos, 'visitas'), assinPagos = soma(pagos, 'assinaram');
  const assinaram = soma(linhas, 'assinaram'), total = soma(linhas, 'assinantes_total');
  $('#datas').textContent = `De ${br(de)} a ${br(ate)}. Gasto anotado: ${reais(gasto)}.`;
  const caixa = (v, t) => el('div', {}, el('b', {}, v), el('span', {}, t));
  $('#resumo').replaceChildren(
    caixa(gasto && visitas ? reais(gasto / visitas) : '–', 'custou cada visita de anúncio'),
    caixa(num(soma(linhas, 'baixaram')), 'baixaram ou pediram o link'),
    caixa(num(soma(linhas, 'testaram')), 'terminaram o teste'),
    caixa(num(assinaram), assinPagos ? `assinaram · ${reais(gasto / assinPagos)} por assinante de anúncio` : 'assinaram'),
    caixa(`${num(soma(linhas, 'pagando'))} de ${num(total)}`, 'continuam pagando'));
  const sfx = linhas.filter((l) => l.visitas + l.baixaram + l.testaram + l.assinaram + l.gasto > 0);
  $('#linhas').replaceChildren(...(sfx.length ? sfx.map((l) => linha(l, [['Gasto', l.gasto ? reais(l.gasto) : '–'], ['Visitas', num(l.visitas)], ['Baixaram', num(l.baixaram)], ['Testaram', num(l.testaram)], ['Assinaram', num(l.assinaram)],
    ['Custo por assinante', l.gasto && l.assinaram ? reais(l.gasto / l.assinaram) : '–']])) : [vazio('Nada neste período ainda.', 7)]));
  const lib = linhas.filter((l) => l.lib_abriram + l.lib_pagaram > 0);
  $('#library').replaceChildren(...(lib.length ? lib.map((l) => linha(l, [['Foram para o pagamento', num(l.lib_abriram)], ['Pagaram', num(l.lib_pagaram)]])) : [vazio('Nada neste período ainda.', 3)]));
  const opcoes = linhas.filter((l) => l.origem !== 'direto' && l.origem !== 'sem origem'), S = $('#gasto [name=qual]');
  S.replaceChildren(...(opcoes.length ? opcoes.map((l) => el('option', { value: JSON.stringify([l.origem, l.campanha, l.anuncio]) }, [titulo(l), detalhe(l)].filter(Boolean).join(' · '))) : [el('option', { value: '' }, 'O anúncio aparece aqui depois da primeira visita')]));
  $('#gastos').replaceChildren(...j.verba.map((v) => { const b = el('button', { type: 'button', 'aria-label': `Apagar o gasto de ${reais(v.valor)} em ${titulo(v)}` }, 'Apagar'); b.addEventListener('click', () => mudar(b, { apagar: v.id })); return el('li', {}, el('span', {}, `${br(v.dia)} · ${titulo(v)} · ${reais(v.valor)}`), b); }));
  $('#painel').hidden = false;
}
async function carregar() {
  const n = ++pedido;
  for (const b of document.querySelectorAll('#periodo button')) b.setAttribute('aria-pressed', String(b.dataset.p === periodo));
  try {
    const [de, ate] = datas(), j = await nuvem(`painel?de=${de}&ate=${ate}`);
    if (n === pedido) { avisar(''); mostrar(j); }                        // clicou em outro período antes de chegar: vale o último
  } catch (e) { if (n === pedido) { avisar(e.message); if ([401, 403].includes(e.status)) { $('#painel').hidden = true; $('#entrar').hidden = false; } } }
}
async function mudar(botao, corpo) {
  botao.disabled = true;
  try { await nuvem('verba', corpo); await carregar(); return true; } catch (e) { avisar(e.message); $('#aviso').scrollIntoView({ block: 'center' }); return false; } finally { botao.disabled = false; }
}
$('#periodo').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { periodo = b.dataset.p; carregar(); } });
$('#gasto [name=dia]').value = hoje();
$('#gasto').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget, q = f.elements.qual.value;
  if (!q) return avisar('Primeiro crie o link do anúncio e abra ele uma vez. Depois o anúncio aparece na lista.');
  const [o, campanha, anuncio] = JSON.parse(q), v = f.elements.valor.value.replace(/[^\d.,]/g, '');
  const valor = +(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v);       // 1.500,00 · 1500 · 150.50
  if (await mudar(f.querySelector('[type=submit]'), { dia: f.elements.dia.value, origem: o, campanha, anuncio, valor })) f.elements.valor.value = '';
});
const nome = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
$('#link').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.currentTarget.elements, campanha = nome(f.campanha.value), anuncio = nome(f.anuncio.value);
  if (!campanha || !anuncio) return avisar('Escreva a campanha e o nome do vídeo com letras ou números.');
  avisar('');
  $('#link-pronto input').value = `https://www.timelinesfx.com/${f.pagina.value}?${new URLSearchParams({ utm_source: f.origem.value, utm_campaign: campanha, utm_content: anuncio })}`;
  $('#link-pronto').hidden = false;
  $('#link-pronto button').textContent = 'Copiar';
});
$('#link-pronto button').addEventListener('click', async (e) => { const b = e.currentTarget; $('#link-pronto input').select(); try { await navigator.clipboard.writeText($('#link-pronto input').value); b.textContent = 'Copiado'; } catch { b.textContent = 'Copie acima'; } });

$('#entrar').addEventListener('click', () => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }));
let deQuem = null;
function conta(s) {
  sessao = s;
  $('#conta-texto').textContent = s?.user?.email ? `Conta: ${s.user.email}` : 'Entre com a sua conta.';
  $('#entrar').hidden = !!s;
  if (!s) $('#painel').hidden = true;
  if (s && deQuem !== s.user.id) { deQuem = s.user.id; carregar(); }      // renovar o login não recarrega a tela
}
sb.auth.onAuthStateChange((_e, s) => conta(s));
sb.auth.getSession().then(({ data }) => conta(data.session));
if (['127.0.0.1', 'localhost'].includes(location.hostname)) window.__conta = conta;      // só na máquina de teste
