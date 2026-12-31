/* Um vídeo só para o SFX e a Library (30/12/2026). O vídeo que a pessoa escolheu fica guardado neste aparelho e passa de uma página para a
   outra: da música para os efeitos e dos efeitos para a música. Nada sobe para a internet aqui. */
(() => {
  'use strict';
  const en = document.documentElement.lang.startsWith('en'), T = en
    ? { efeitos: 'Add sound effects to this video', ouvir: 'Sound effects on', calar: 'Sound effects off', faixa: 'The video is here. Pick a track and tap “Open Your Track”.', tirar: 'Remove the video', volta: 'Back to the effects' }
    : { efeitos: 'Pôr efeitos neste vídeo', ouvir: 'Efeitos ligados', calar: 'Efeitos desligados', faixa: 'O vídeo está aqui. Escolha a música e toque em “Open Your Track”.', tirar: 'Tirar o vídeo', volta: 'Voltar aos efeitos' };
  const SFX = new URL(en ? 'en/' : '.', document.currentScript.src).href, VALE = 12 * 3600e3;
  const banco = (modo, fn) => new Promise((ok, ruim) => { const a = indexedDB.open('timeline-video', 1); a.onupgradeneeded = () => a.result.createObjectStore('v'); a.onerror = () => ruim(a.error); a.onsuccess = () => { const t = a.result.transaction('v', modo), r = fn(t.objectStore('v')); t.oncomplete = () => { a.result.close(); ok(r && r.result); }; t.onerror = t.onabort = () => ruim(t.error); }; });
  const guardar = (arq, mais = {}) => banco('readwrite', (s) => s.put({ arq, nome: arq.name || 'video.mp4', quando: Date.now(), ...mais }, 'v'));
  const largar = () => banco('readwrite', (s) => s.delete('v')).catch(() => {});
  async function pegar(para) {
    const g = await banco('readonly', (s) => s.get('v')).catch(() => null);
    if (g && Date.now() - g.quando > VALE) { largar(); return null; }
    if (!g || (para && g.para !== para)) return null;
    return { ...g, arq: g.arq instanceof File ? g.arq : new File([g.arq], g.nome, { type: g.arq.type || 'video/mp4' }) };
  }
  window.TLPonte = { guardar, pegar, largar };

  // ---------- na Library: a faixa que lembra do vídeo
  const css = document.createElement('style'); css.textContent = `.tl-ponte{position:fixed;z-index:60;left:50%;bottom:20px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;width:max-content;max-width:calc(100vw - 32px);padding:10px 10px 10px 22px;border-radius:28px;background:#0F0E0C;color:#F4F4F6;font:600 16px/1.3 'Instrument Sans','Helvetica Neue',Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.28)}
    .tl-ponte button,.tl-efeitos{min-height:44px;border:0;border-radius:22px;padding:0 20px;font:600 15px/1.2 'Instrument Sans','Helvetica Neue',Arial,sans-serif;cursor:pointer}.tl-ponte button{flex:none;background:rgba(244,244,246,.16);color:#F4F4F6}
    .tm-painel button.tl-efeitos{display:inline-flex;align-items:center;gap:10px;margin:10px 0 0;background:rgba(244,244,246,.14);color:#F4F4F6}.tm-painel button.tl-efeitos::before{content:'';width:10px;height:10px;border-radius:50%;background:#F5C451}.tm-painel button.tl-efeitos[aria-pressed=false]::before{background:rgba(244,244,246,.35)}.tl-ponte button:focus-visible,.tl-efeitos:focus-visible{outline:3px solid #F4F4F6;outline-offset:3px}`; document.head.append(css);
  const naMusica = !!window.TimelineMix, naLoja = /(trilhas|tracks)\.html$/.test(location.pathname);
  let aqui = null; const chegou = naMusica || naLoja ? pegar('musica').then((g) => (aqui = g)) : null;
  chegou?.then((g) => {
    if (!g) return; const f = document.createElement('div'); f.className = 'tl-ponte'; f.setAttribute('role', 'status'); f.innerHTML = `<span></span><button type="button"></button>`; f.firstChild.textContent = T.faixa; f.lastChild.textContent = T.tirar;
    f.lastChild.onclick = () => { aqui = null; largar(); f.remove(); }; document.body.append(f);
  });

  // ---------- na tela da música: o vídeo entra sozinho, e o botão dos efeitos aparece em cima dele
  if (!naMusica) return;
  let atual = null, comEfeito = false; const abrir = window.TimelineMix.abrir;
  window.TimelineMix.abrir = async (op) => { await chegou; if (!op.video && !op.projeto && aqui) op = { ...op, video: aqui.arq }; atual = op.video || null; comEfeito = !!(aqui && atual === aqui.arq); return abrir(op); };
  document.addEventListener('change', (e) => { if (e.target.matches?.('.tm-arq') && e.target.files[0]) { atual = e.target.files[0]; comEfeito = false; } }, true);
  const ligado = document.currentScript?.dataset.motor !== 'desligado';      // sem o motor no ar, não se promete efeito aqui
  const botao = () => {
    const t = document.querySelector('.com-video .tm-painel'), v = document.querySelector('.com-video .tm-tela video'); if (!t || !v || !atual || !t.childElementCount) return; let b = t.querySelector('.tl-efeitos');       // o painel se redesenha: o botão volta com ele
    if (b && b.de === atual) return; if (!ligado && !comEfeito) return; b?.remove(); b = document.createElement('button'); b.type = 'button'; b.className = 'tl-efeitos'; b.de = atual; t.append(b);
    if (comEfeito) { const pinta = () => { b.textContent = v.muted ? T.calar : T.ouvir; b.setAttribute('aria-pressed', !v.muted); }; if (v.de !== atual) { v.de = atual; v.muted = false; v.volume = 1; } pinta(); b.onclick = (e) => { e.stopPropagation(); v.muted = !v.muted; pinta(); }; return; }
    v.muted = true; if (!ligado) { b.remove(); return; } b.textContent = T.efeitos; b.onclick = async (e) => { e.stopPropagation(); b.disabled = true; try { await guardar(atual, { para: 'efeitos' }); } catch (_) { /* navegação privada: a pessoa escolhe o vídeo de novo lá */ } location.href = `${SFX}#video`; };
  };
  new MutationObserver(botao).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
})();
