// 29/12/2026: a área do cliente. Mostra o plano, os créditos, o instalador e o que cada parte do Timeline faz. Serve conta.html e en/account.html.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), en = document.documentElement.lang === 'en', tr = (a, b) => (en ? b : a), cfg = window.TSFX;
  const n0 = (n) => Math.floor(n + 1e-6).toLocaleString(en ? 'en-US' : 'pt-BR');
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseChave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
  const NUVEM = `${cfg.supabaseUrl}/functions/v1/sfx-ia`, NOMES = { Estudio: 'Timeline Studio' }, ABRE = { Estudio: ['sfx', 'music', 'plugins'] };      // igual ao conta.py do programa (DO_PLANO)
  let sessao = null, vez = 0;
  const avisar = (t) => { $('#aviso').textContent = t; $('#aviso').hidden = !t; };
  const dia = (d) => new Date(/^\d{4}-\d\d-\d\d$/.test(d) ? `${d}T12:00` : d).toLocaleDateString(en ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'long' });

  function selos(abertos) {
    for (const c of document.querySelectorAll('.mc-card')) {
      const s = c.querySelector('.mc-selo'), tem = abertos?.includes(c.dataset.modulo);
      s.hidden = !abertos; s.classList.toggle('aberto', !!tem); s.lastElementChild.textContent = tem ? tr('No seu plano', 'In your plan') : tr('No plano Studio', 'In the Studio plan');
    }
  }
  function mostrar(c) {
    const ativo = c.plano_ativo || null, usd = c.moeda === 'usd', cent = (x) => Math.max(0, +x || 0) * 100;
    const mes = usd ? +c.plano_creditos || 0 : cent(c.plano_saldo_usd), cheio = usd ? +c.plano_creditos_mes || 0 : cent(c.plano_usd_mes), extra = usd ? Math.max(0, (+c.creditos || 0) - 0) : cent(c.saldo_usd);
    $('#p-nome').textContent = c.livre ? tr('Conta do estúdio', 'Studio account') : ativo ? NOMES[ativo] || `Timeline SFX ${ativo}` : tr('Sem plano ativo', 'No active plan');
    $('#p-ate').textContent = c.livre ? '' : ativo && c.plano_renova ? tr(`Vale até ${dia(c.plano_renova)}.`, `Valid until ${dia(c.plano_renova)}.`) : ativo ? '' : tr('Teste grátis no programa, com 15 segundos do seu vídeo.', 'Try it free in the app, with 15 seconds of your video.');
    const tem = !c.livre && (ativo || mes + extra > 0); $('#p-cred').hidden = !tem;
    if (tem) {
      $('#p-n').textContent = n0((ativo ? mes : 0) + extra); const barra = $('.mc-barra'); barra.hidden = !(ativo && cheio); barra.firstElementChild.style.transform = `scaleX(${cheio ? Math.min(1, mes / cheio) : 0})`;
      $('#p-det').textContent = [ativo && cheio ? tr(`${n0(mes)} de ${n0(cheio)} do mês`, `${n0(mes)} of ${n0(cheio)} this month`) : '', extra >= 1 ? tr(`${n0(extra)} avulsos, que não vencem`, `${n0(extra)} extra, they never expire`) : ''].filter(Boolean).join(' · ');
    }
    $('#portal').hidden = !ativo || c.equipe?.papel === 'membro';
    selos(c.livre ? ABRE.Estudio : ativo ? ABRE[ativo] || ['sfx'] : null);
    const x = !en || ativo === 'Estudio' || c.livre ? cfg.studio : cfg; $('#b-link').href = x.dmg; $('#b-dados').textContent = `${x === cfg ? 'Timeline SFX' : 'Timeline Studio'} ${x.versao} · ${x.tamanho}`;
  }
  async function entrou(s) {
    sessao = s; const minha = ++vez, u = s?.user; $('#fora').hidden = !!u; $('#dentro').hidden = !u; if (!u) return selos(null);
    const nome = String(u.user_metadata?.full_name || u.user_metadata?.name || u.email || '').split(/[\s@]/)[0];
    $('#oi').textContent = tr(`Oi, ${nome}.`, `Hi, ${nome}.`); $('#quem').textContent = u.email || ''; const px = en ? cfg : cfg.studio; $('#b-link').href = px.dmg; $('#b-dados').textContent = `${en ? 'Timeline SFX' : 'Timeline Studio'} ${px.versao} · ${px.tamanho}`;
    try {
      const r = await fetch(`${NUVEM}/conta`, { headers: { authorization: `Bearer ${s.access_token}` } }), c = await r.json();
      if (minha !== vez) return; if (!r.ok) throw 0; mostrar(c);
    } catch { if (minha !== vez) return; $('#p-nome').textContent = tr('Não carregou', "Couldn't load"); $('#p-ate').textContent = tr('Recarregue a página para ver o seu plano.', 'Reload the page to see your plan.'); }
  }
  $('#google').addEventListener('click', async () => { avisar(''); const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }); if (error) avisar(tr('Não deu para abrir o login do Google. Tente de novo.', "Couldn't open the Google sign-in. Please try again.")); });
  $('#senha').addEventListener('submit', async (e) => { e.preventDefault(); const f = e.currentTarget, b = f.querySelector('button'); avisar(''); b.disabled = true; const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.senha.value }); b.disabled = false; if (error) avisar(tr('E-mail ou senha não conferem.', "That email and password don't match.")); else f.reset(); });
  $('#sair').addEventListener('click', () => sb.auth.signOut());
  $('#portal').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true; avisar('');
    try { const r = await fetch(`${NUVEM}/portal`, { method: 'POST', headers: { authorization: `Bearer ${sessao.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify({ moeda: en ? 'usd' : 'brl' }) }), j = await r.json().catch(() => ({})); if (!r.ok || !j.url) throw new Error(j.erro || tr('Não deu para abrir. Tente de novo.', "Couldn't open it. Please try again.")); location.href = j.url; }
    catch (x) { avisar(x.message); b.disabled = false; }
  });
  let quem; sb.auth.onAuthStateChange((_e, s) => { const id = s?.user?.id || null; if (id === quem) { sessao = s; return; } quem = id; entrou(s); });
  sb.auth.getSession().then(({ data }) => { if (quem === undefined) { quem = data.session?.user?.id || null; entrou(data.session); } });
  if (['127.0.0.1', 'localhost'].includes(location.hostname)) window.__conta = (c) => { quem = 'teste'; vez++; $('#fora').hidden = true; $('#dentro').hidden = false; $('#oi').textContent = tr('Oi, Ana.', 'Hi, Ana.'); $('#quem').textContent = 'ana@exemplo.com'; mostrar(c); };
})();
