// A página de assinar: entra com a mesma conta do app e abre o pagamento do Stripe (cartão ou Pix).
const $ = (s) => document.querySelector(s);
// 29/11: a mesma lógica serve /assinar.html e /en/subscribe.html
const INGLES = document.documentElement.lang === 'en';
const tr = (pt, en) => (INGLES ? en : pt);
const LOCAL = INGLES ? 'en-US' : 'pt-BR';
const cfg = window.TSFX;
const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseChave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
const FUNCAO = `${cfg.supabaseUrl}/functions/v1/sfx-ia`;
const PENDENTE = 'tsfx-pagar';     // o que a pessoa clicou antes de entrar: depois do login o pagamento segue sozinho
let sessao = null;
// 26/12: antes de pagar, o resumo do que a pessoa está comprando e o aceite dos termos. A versão e o resumo vão junto e ficam guardados.
const TERMOS_VERSAO = '2026-12-26';
// 29/12: os pacotes para marcar junto com o plano. Os cartões de crédito desta página são a única tabela: preço e nota saem deles
const valorEm = (t) => +(/([\d.,]+)/.exec(t || '')?.[1] || '0').replace(INGLES ? /,/g : /\./g, '').replace(',', '.');
const dinheiro = (n) => (INGLES ? `US$ ${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 })}` : `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0 })}`);
const DESCONTO = INGLES ? { Premium: .1, Studio: .15, Full: .2 } : {};
function pacotesPara(botao, p) {
  const f = $('#levar'), l = $('#levar-lista'), total = $('#levar-total'), base = valorEm(botao.closest('.plano')?.querySelector('.plano-preco')?.textContent);
  const itens = p.tipo !== 'plano' ? [] : [...document.querySelectorAll('.credito')].map((c) => ({ valor: c.querySelector('[data-valor]')?.dataset.valor, nota: c.querySelector('.credito-nota')?.textContent.trim() })).filter((x) => x.valor);
  f.hidden = !itens.length; l.replaceChildren(); const escolhidos = () => [...l.querySelectorAll('input:checked')].map((i) => ({ valor: i.value, preco: +i.dataset.preco, nota: i.dataset.nota }));
  const somar = () => { const e = escolhidos(), s = e.reduce((a, x) => a + x.preco, 0);
    total.textContent = e.length ? tr(`Hoje: ${dinheiro(base + s)}.${p.forma === 'pix' ? '' : ` Nos outros meses, só o plano: ${dinheiro(base)}.`}`, `Today: ${dinheiro(base + s)}. After that, just the plan: ${dinheiro(base)} a month.`) : tr(`Hoje: ${dinheiro(base)}.`, `Today: ${dinheiro(base)}.`); };
  for (const x of itens) {
    const preco = Math.round(+x.valor * 100 * (1 - (DESCONTO[p.plano] || 0))) / 100, r = document.createElement('label'), i = document.createElement('input'), t = document.createElement('span'), b = document.createElement('b');
    i.type = 'checkbox'; i.value = x.valor; i.dataset.preco = preco; i.dataset.nota = x.nota; i.onchange = somar; b.textContent = dinheiro(preco); t.textContent = x.nota; r.append(i, t, b); l.append(r);
  }
  if (itens.length) somar();
  return escolhidos;
}
function perguntar(titulo, linhas, sim, comAceite) {
  const d = $('#aceite'), li = $('#aceite-li'), ok = $('#aceite-sim');
  if (!comAceite) $('#levar').hidden = true;
  $('#aceite-titulo').textContent = titulo;
  $('#aceite-resumo').replaceChildren(...linhas.map((x) => { const e = document.createElement('li'); e.textContent = x; return e; }));
  $('#aceite-linha').hidden = !comAceite;
  li.checked = false; li.onchange = () => { ok.disabled = !li.checked; };
  ok.textContent = sim; ok.disabled = comAceite;
  d.returnValue = '';
  d.showModal();
  return new Promise((r) => { d.onclose = () => r(d.returnValue === 'sim' && (!comAceite || li.checked)); });
}
function resumoDaCompra(botao, { tipo, forma }) {
  const caixa = botao.closest('.plano, .credito'), preco = caixa?.querySelector('.plano-preco, .credito-valor')?.textContent.trim() || 'R$ 1';
  const nota = caixa?.querySelector('.plano-nota, .credito-nota')?.textContent.trim();
  const nome = tipo === 'plano' ? caixa.querySelector('h3').textContent.trim() : tipo === 'creditos' ? tr('Créditos avulsos', 'Pay-as-you-go credits') : tr('Teste de pagamento', 'Payment test');
  const l = [`${nome}: ${preco}${forma === 'pix' ? tr(', no Pix', ', by Pix') : tr(', no cartão', ', by card')}.`];
  if (nota) l.push(nota.replace(/\.?$/, '.'));
  if (tipo === 'plano') l.push(forma === 'pix' ? tr('Vale um mês e não renova sozinho.', 'Valid for one month. It does not renew by itself.')
    : tr('Renova sozinho todo mês, pelo preço do plano, até você cancelar nesta página. Sem multa.', 'Renews by itself every month, at the plan price, until you cancel on this page. No fee.'));
  if (tipo === 'plano') l.push(tr('Os créditos do mês não passam para o mês seguinte. Sem plano ativo, você não faz som novo nem exporta.', "The month's credits don't roll over. Without an active plan, you can't make new sound or export."));
  if (tipo === 'creditos') l.push(tr('Não vencem, mas só podem ser usados com um plano ativo.', 'They never expire, but can only be used with an active plan.'));
  l.push(tr('Você pode desistir em até 7 dias e receber todo o dinheiro de volta.', 'You can change your mind within 7 days and get the full amount back.'));
  return l;
}
async function comprar(botao, p) {
  const linhas = resumoDaCompra(botao, p), escolhidos = pacotesPara(botao, p);
  if (!await perguntar(tr('Confira antes de pagar', 'Check before you pay'), linhas, tr('Aceitar e ir para o pagamento', 'Accept and go to payment'), true)) return;
  const junto = escolhidos();
  for (const x of junto) linhas.push(tr(`Levando junto: ${x.nota}, por ${dinheiro(x.preco)}, cobrado uma vez só. Não vence, mas só pode ser usado com um plano ativo.`, `Also buying: ${x.nota}, for ${dinheiro(x.preco)}, charged once. It never expires, but can only be used with an active plan.`));
  irPara(botao, 'checkout', { ...p, ...(junto.length ? { levar: junto.map((x) => x.valor) } : {}), aceite: { versao: TERMOS_VERSAO, resumo: linhas.join('\n') } });
}

function avisar(texto) {
  $('#aviso').textContent = texto;
  $('#aviso').hidden = !texto;
  if (texto) $('#aviso').scrollIntoView({ block: 'center' });
}
function mostrarConta(s) {
  sessao = s;
  window.TLMedir?.conta(s);
  const email = s?.user?.email;
  $('#conta-texto').textContent = email ? tr(`Conta: ${email}. É esta conta que será liberada.`, `Account: ${email}. This is the account that will be unlocked.`)
                                       : tr('Entre com o Google para assinar. Já usa o app? Use a mesma conta.', 'Sign in with Google to subscribe. Already use the app? Use the same account.');
  $('#entrar').hidden = !!email;
  $('#sair').hidden = !email;
  $('#portal').hidden = !email; $('#minha-conta').hidden = !email;
  if (email) {
    let c = null;
    try { c = sessionStorage.getItem(CUPOM_PENDENTE); sessionStorage.removeItem(CUPOM_PENDENTE); } catch { /* sem storage */ }
    if (c) usarCupom(c); else retomar();
  }
}
function retomar() {
  let p = null;
  try { p = JSON.parse(sessionStorage.getItem(PENDENTE)); sessionStorage.removeItem(PENDENTE); } catch { /* sem storage: a pessoa clica de novo */ }
  if (!p) return;
  const botao = [...document.querySelectorAll('[data-pagar]')].find((b) => b.dataset.tipo === p.tipo && b.dataset.forma === p.forma && (b.dataset.plano || '') === (p.plano || '') && (b.dataset.valor || '') === (p.valor || ''));
  if (botao) comprar(botao, p);
}
const parametros = new URLSearchParams(location.search);
if (parametros.has('pago')) avisar(tr('Pagamento enviado. Assim que ele cair, o plano libera sozinho e você recebe os dados no seu e-mail. Falta só baixar o app e entrar com esta mesma conta: o botão de baixar fica no fim da página inicial.',
  "Payment sent. As soon as it goes through, your plan unlocks on its own and you'll get the details by email. All that's left is to download the app and sign in with this same account: the download button is at the end of the home page."));
if (parametros.has('teste')) $('#teste').hidden = false;
if (parametros.has('cancelou')) avisar(tr('O pagamento não foi concluído. Nada foi cobrado.', "The payment wasn't completed. You haven't been charged."));
let escolhido = parametros.get('plano');
if (!INGLES && escolhido === 'Studio') escolhido = 'Estudio';      // em real, o Timeline Studio; 'Studio' em dólar é outro plano, do SFX
if (escolhido && /^(Pro|Premium|Studio|Full|Estudio)$/.test(escolhido) && document.querySelector(`#plano-${escolhido}`)) {
  $(`#plano-${escolhido}`).classList.add('plano--escolhido');
  $(`#plano-${escolhido}`).scrollIntoView({ block: 'center' });
}

async function entrar() {
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + location.pathname + location.search, queryParams: { prompt: 'select_account' } },
  });
  if (error) avisar(tr('Não deu para abrir o login do Google. Tente de novo.', "Couldn't open the Google sign-in. Please try again."));
}
async function pedir(rota, corpo) {
  const r = await fetch(`${FUNCAO}/${rota}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${sessao.access_token}`, 'content-type': 'application/json' },
    // 29/11: a página diz a moeda (o /en/ cobra em dólar; o Pix de teste é sempre em real)
    body: JSON.stringify({ ...corpo, moeda: INGLES && corpo.tipo !== 'teste' ? 'usd' : 'brl' }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.url) throw new Error(j.erro || j.error?.message || tr('Não deu para abrir o pagamento. Tente de novo.', "Couldn't open the payment. Please try again."));
  return j.url;
}
async function irPara(botao, rota, corpo) {
  const texto = botao.textContent;
  botao.disabled = true;
  botao.textContent = tr('Abrindo…', 'Opening…');
  try {
    const url = await pedir(rota, corpo);
    if (rota === 'checkout' && corpo.tipo === 'plano') window.TLMedir?.marcar('pagar', { produto: corpo.plano === 'Estudio' ? 'studio' : 'sfx' });
    location.href = url;
  } catch (e) {
    avisar(e.message);
    botao.disabled = false;
    botao.textContent = texto;
  }
}
// cupom de testador: os créditos entram na conta e o ElevenLabs do estúdio fica liberado por alguns dias
const CUPOM_PENDENTE = 'tsfx-cupom';
const data = (d) => new Date(d).toLocaleDateString(LOCAL);
async function usarCupom(codigo) {
  const b = $('#cupom button');
  b.disabled = true;
  try {
    const r = await fetch(`${FUNCAO}/cupom`, { method: 'POST', headers: { authorization: `Bearer ${sessao.access_token}`, 'content-type': 'application/json' },
                                              body: JSON.stringify({ codigo }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || tr('Não deu para usar o cupom agora. Tente de novo.', "Couldn't use the coupon right now. Please try again."));
    const creditos = j.creditos.toLocaleString(LOCAL), ate = data(j.testador_ate || j.ate);
    if (j.minutos) {                                    // 21/12: o cupom de minutos no melhor
      const m = (+j.minutos).toLocaleString(LOCAL), um = +j.minutos === 1;
      avisar(tr(`Pronto: você ganhou ${m} ${um ? 'minuto' : 'minutos'} de filme na melhor qualidade, com a nossa IA, até ${ate}. Baixe o app na página inicial e entre com esta mesma conta: o melhor já vem marcado.`,
                `Done: you got ${m} ${um ? 'minute' : 'minutes'} of film in the best quality, with our AI, until ${ate}. Download the app from the home page and sign in with this same account: the best is already selected.`));
    } else
    avisar(tr(`Pronto: ${creditos} créditos de IA na sua conta. Até ${ate}, você também gera sons pelo ElevenLabs do estúdio, sem chave nenhuma. Baixe o app na página inicial e entre com esta mesma conta.`,
              `Done: ${creditos} AI credits are in your account. Until ${ate}, you can also generate sounds with the studio's ElevenLabs, no key needed. Download the app from the home page and sign in with this same account.`));
    $('#cupom-codigo').value = '';
  } catch (e) { avisar(e.message); }
  b.disabled = false;
}
$('#cupom').addEventListener('submit', (e) => {
  e.preventDefault();
  const codigo = $('#cupom-codigo').value.trim();
  if (!codigo) return;
  if (!sessao) { try { sessionStorage.setItem(CUPOM_PENDENTE, codigo); } catch { /* sem storage */ } entrar(); return; }
  usarCupom(codigo);
});
if (parametros.get('cupom')) $('#cupom-codigo').value = parametros.get('cupom').slice(0, 40);
$('#entrar').addEventListener('click', entrar);
$('#sair').addEventListener('click', async () => { await sb.auth.signOut(); entrar(); });
$('#portal').addEventListener('click', (e) => irPara(e.currentTarget, 'portal', {}));
for (const b of document.querySelectorAll('[data-pagar]')) {
  b.addEventListener('click', () => {
    const { tipo, plano, valor, forma } = b.dataset;
    if (!sessao) {
      try { sessionStorage.setItem(PENDENTE, JSON.stringify({ tipo, plano, valor, forma })); } catch { /* sem storage */ }
      entrar();
      return;
    }
    comprar(b, { tipo, plano, valor, forma });
  });
}
// 26/12: desistir em até 7 dias, na mesma página em que comprou. O pedido fica registrado e a confirmação sai por e-mail na hora.
$('#pedir-desistir').addEventListener('click', async (ev) => {
  const b = ev.currentTarget;
  if (!sessao) { avisar(tr('Entre primeiro com a conta que fez a compra.', 'Sign in first with the account that made the purchase.')); return; }
  if (!await perguntar(tr('Desistir da compra', 'Cancel a purchase'), [
    tr(`Conta: ${sessao.user.email}.`, `Account: ${sessao.user.email}.`),
    tr('Vale para compras feitas nos últimos 7 dias.', 'For purchases made in the last 7 days.'),
    tr('Devolvemos o valor inteiro e retiramos o plano ou os créditos dessa compra.', 'We return the full amount and remove the plan or credits from that purchase.'),
  ], tr('Pedir a devolução', 'Ask for a refund'), false)) return;
  b.disabled = true;
  try {
    const r = await fetch(`${FUNCAO}/desistir`, { method: 'POST', headers: { authorization: `Bearer ${sessao.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify({ lingua: INGLES ? 'en' : 'pt' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro);
    avisar(tr('Pedido recebido. A confirmação foi para o seu e-mail, e nós cuidamos da devolução.', "Request received. We've emailed you a confirmation, and we'll take care of the refund."));
  } catch (e) { avisar(e.message || tr('Não deu para registrar o pedido agora. Escreva para contato@eugeniofim.com.', "Couldn't record the request right now. Write to contato@eugeniofim.com.")); }
  b.disabled = false;
});
// voltou do Stripe pela seta do navegador: a página não pode ficar presa em "Abrindo…"
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
sb.auth.onAuthStateChange((_ev, s) => mostrarConta(s));
sb.auth.getSession().then(({ data }) => mostrarConta(data.session));
