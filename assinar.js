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

function avisar(texto) {
  $('#aviso').textContent = texto;
  $('#aviso').hidden = !texto;
  if (texto) $('#aviso').scrollIntoView({ block: 'center' });
}
function mostrarConta(s) {
  sessao = s;
  const email = s?.user?.email;
  $('#conta-texto').textContent = email ? tr(`Conta: ${email}. É esta conta que será liberada.`, `Account: ${email}. This is the account that will be unlocked.`)
                                       : tr('Entre com a mesma conta que você usa no app.', 'Sign in with the same account you use in the app.');
  $('#entrar').hidden = !!email;
  $('#sair').hidden = !email;
  $('#portal').hidden = !email;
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
  if (botao) irPara(botao, 'checkout', p);
}
const parametros = new URLSearchParams(location.search);
if (parametros.has('pago')) avisar(tr('Pagamento enviado. Assim que ele cair, o plano libera sozinho e você recebe os dados no seu e-mail. Para usar, baixe o app na página inicial e entre com esta mesma conta.',
  "Payment sent. As soon as it goes through, your plan unlocks on its own and you'll get the details by email. To use it, download the app from the home page and sign in with this same account."));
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
    location.href = await pedir(rota, corpo);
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
    irPara(b, 'checkout', { tipo, plano, valor, forma });
  });
}
// voltou do Stripe pela seta do navegador: a página não pode ficar presa em "Abrindo…"
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
sb.auth.onAuthStateChange((_ev, s) => mostrarConta(s));
sb.auth.getSession().then(({ data }) => mostrarConta(data.session));
