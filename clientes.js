// Só o estúdio: a tela dos clientes. Só mostra; nada aqui muda a conta de ninguém. Quem tranca é a nuvem (rota /clientes).
const $ = (s) => document.querySelector(s);
const cfg = window.TSFX, DOLAR = 6;
const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseChave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
let sessao = null, clientes = [];
const avisar = (t) => { $('#aviso').textContent = t; $('#aviso').hidden = !t; };
const data = (d) => new Date(d).toLocaleDateString('pt-BR');
const num = (x) => Math.round(+x || 0).toLocaleString('pt-BR');
const reais = (x, casas = 0) => (+x || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
const dolares = (x) => 'US$ ' + (+x || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const plural = (n, um, mais) => `${num(n)} ${n === 1 ? um : mais}`;
const SINAL = { ativa: 'Em dia', tolerancia: 'Pagamento atrasado', vencida: 'Vencido: bloqueado', teste: 'Em teste', 'sem-plano': 'Sem plano: bloqueado', estudio: 'Estúdio' };
const nome = (c) => (c.plano === 'Estudio' ? 'Timeline Studio' : c.plano ? `SFX ${c.plano}` : '');

function quando(d) {
  if (!d) return 'nunca usou';
  const min = (Date.now() - new Date(d)) / 60000;
  if (min < 2) return 'agora';
  if (min < 60) return `há ${Math.round(min)} min`;
  if (min < 1440) return `há ${plural(Math.round(min / 60), 'hora', 'horas')}`;
  const dias = Math.round(min / 1440);
  return dias < 31 ? `há ${plural(dias, 'dia', 'dias')}` : `em ${data(d)}`;
}
function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...filhos.filter((f) => f != null && f !== ''));      // texto entra como texto: nome de computador nunca vira HTML
  return e;
}
function prazo(c) {
  if (c.situacao === 'ativa') return `Vence em ${data(c.ate)} (${plural(c.dias, 'dia', 'dias')})`;
  if (c.situacao === 'tolerancia') return `Venceu em ${data(c.ate)}. Bloqueia em ${plural(c.dias, 'dia', 'dias')}`;
  if (c.situacao === 'vencida') return `Venceu em ${data(c.ate)}`;
  if (c.situacao === 'teste') return `Teste até ${data(c.ate)}`;
  return '';
}
function cartao(c) {
  const usou = Math.max(0, c.creditos_mes - c.creditos_sobram), parte = c.creditos_mes ? Math.min(100, usou / c.creditos_mes * 100) : 0;
  const creditos = el('div', {}, el('h3', {}, 'Créditos'));
  if (c.situacao === 'estudio') creditos.append(el('p', {}, 'Livre'));
  else if (c.creditos_mes) {
    const barra = el('div', { class: 'cl-barra', 'aria-hidden': 'true' }, el('i', { style: `width:${parte}%` }));
    creditos.append(el('p', {}, `Sobram ${num(c.creditos_sobram)} de ${num(c.creditos_mes)}`), barra);
  } else creditos.append(el('p', {}, c.avulsos ? '' : 'Nenhum'));
  if (c.avulsos && c.situacao !== 'estudio') creditos.append(el('small', {}, `${num(c.avulsos)} avulsos${c.creditos_mes ? '' : ', guardados até assinar'}`));
  const macs = el('ul', {}, ...c.macs.map((m) => el('li', {}, m.nome || 'Computador sem nome', el('small', {}, quando(m.visto)))));
  return el('article', { class: 'cl' },
    el('div', {}, el('h2', {}, c.email), el('span', { class: `cl-sinal ${c.situacao}` }, SINAL[c.situacao] || c.situacao),
      el('p', { style: 'margin-top:8px' }, [nome(c), c.mensalidade ? `${c.moeda === 'usd' ? dolares(c.mensalidade) : reais(c.mensalidade)} por mês` : ''].filter(Boolean).join(' · ')),
      el('small', {}, prazo(c)), el('small', {}, c.equipe_de ? `Na equipe de ${c.equipe_de}` : ''), el('small', {}, c.cupom ? `Usou o cupom ${c.cupom}` : ''),
      el('small', {}, c.teste ? `Fez o teste de 15 segundos no ${c.teste.app === 'studio' ? 'Studio' : 'SFX'} em ${data(c.teste.criado)}` : '')),
    creditos,
    el('div', {}, el('h3', {}, 'IA neste mês'), el('p', {}, reais(c.ia_mes_usd * DOLAR, 2)), el('small', {}, plural(c.pedidos_mes, 'pedido', 'pedidos')), el('small', {}, `Último uso: ${quando(c.ultimo)}`)),
    el('div', {}, el('h3', {}, c.situacao === 'estudio' ? 'Computadores' : `Computadores (${c.macs.length} de ${c.macs_max})`), c.macs.length ? macs : el('p', {}, 'Nenhum')));
}
function lista() {
  const q = $('#busca').value.trim().toLowerCase();
  const l = clientes.filter((c) => !q || `${c.email} ${c.macs.map((m) => m.nome).join(' ')}`.toLowerCase().includes(q));
  $('#lista').replaceChildren(...(l.length ? l.map(cartao) : [el('p', {}, q ? 'Ninguém com esse nome. Apague a busca para ver todos.' : 'Nenhum cliente ainda.')]));
}
function mostrar() {
  const fora = clientes.filter((c) => c.situacao !== 'estudio'), pagam = fora.filter((c) => c.situacao === 'ativa');
  const soma = (m) => pagam.filter((c) => c.moeda === m).reduce((s, c) => s + c.mensalidade, 0), usd = soma('usd');
  const logo = pagam.filter((c) => c.dias <= 7).length, atrasados = fora.filter((c) => c.situacao === 'tolerancia').length;
  const caixa = (v, t) => el('div', {}, el('b', {}, v), el('span', {}, t));
  $('#resumo').replaceChildren(caixa(num(pagam.length), pagam.length === 1 ? 'cliente em dia' : 'clientes em dia'),
    caixa(reais(soma('brl')) + (usd ? ` + ${dolares(usd)}` : ''), 'em assinaturas por mês'),
    caixa(reais(fora.reduce((s, c) => s + c.ia_mes_usd, 0) * DOLAR), 'de IA dos clientes neste mês'),
    caixa(num(atrasados), atrasados === 1 ? 'pagamento atrasado' : 'pagamentos atrasados'), caixa(num(logo), logo === 1 ? 'vence em 7 dias' : 'vencem em 7 dias'));
  for (const i of ['#resumo', '#busca-caixa', '#nota', '#atualizar', '#cupons']) $(i).hidden = false;
  lista();
}
async function carregar() {
  const b = $('#atualizar'); b.disabled = true;
  try {
    const r = await fetch(`${cfg.supabaseUrl}/functions/v1/sfx-ia/clientes`, { headers: { authorization: `Bearer ${sessao.access_token}` } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 403 ? 'Esta página é só da conta do estúdio. Entre com o e-mail do estúdio.' : j.erro || 'Não deu para ler os clientes. Clique em Atualizar.');
    clientes = j.clientes || []; avisar(''); mostrar();
  } catch (e) { avisar(e.message); $('#entrar').hidden = clientes.length > 0; b.hidden = false; }
  b.disabled = false;
}
$('#busca').addEventListener('input', lista);
$('#atualizar').addEventListener('click', carregar);
$('#entrar').addEventListener('click', () => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }));
let deQuem = null;
function conta(s) {
  sessao = s;
  $('#conta-texto').textContent = s?.user?.email ? `Conta: ${s.user.email}` : 'Entre com a conta do estúdio.';
  $('#entrar').hidden = !!s;
  if (s && deQuem !== s.user.id) { deQuem = s.user.id; carregar(); }      // renovar o login não recarrega a tela
}
sb.auth.onAuthStateChange((_e, s) => conta(s));
sb.auth.getSession().then(({ data: d }) => conta(d.session));
