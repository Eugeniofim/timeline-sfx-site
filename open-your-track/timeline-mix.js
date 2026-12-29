/* Timeline · Open your track, na loja (28/12/2026)
   A pessoa liga e desliga sons, apaga trechos com o dedo e põe a música no tempo do vídeo dela. O navegador só recebe MISTURAS prontas: nenhum som chega sozinho. O vídeo não sai do aparelho.
   Uso: TimelineMix.abrir({ musica, base: 'previa/', estica: 'estica.js', lingua: 'pt', capa, preco: (mexeu) => 12, comprar: async (mix) => {},
     assinante: () => false, assinar: () => {}, baixar: async (mix) => ({ url, nome }), salvar?: async (retrato) => ({ id, nome }), projeto? }) */
(() => {
  const TX = {
    pt: { fechar: 'Fechar', tocar: 'Tocar', parar: 'Pausar', dica: 'Passe o dedo na onda para escolher um trecho. Depois toque em Apagar.', dicaMouse: 'Arraste na onda para escolher um trecho. Depois clique em Apagar.',
      apagar: 'Apagar trecho', devolver: 'Devolver trecho', largar: 'Cancelar', vai: (a, b) => `${a} a ${b}`, escolheu: (f) => `${f}: trecho escolhido. Arraste as pontas para ajustar.`, eraCorte: (f) => `${f}: este trecho está apagado.`,
      salvar: 'Salvar', salvando: 'Salvando…', salvo: 'Salvo', sPronto: 'Guardada em Minhas músicas. Daqui para a frente, salva sozinha.', sErro: 'Não salvou. Toque em Salvar para tentar de novo.', sSemVideo: (n) => `O vídeo não fica guardado. Para continuar com ele, escolha “${n}” de novo.`,
      desfazer: 'Desfazer', original: 'Original', perto: 'Aproximar', exportar: 'Exportar', ligada: 'ligado', volume: 'Volume', partes: 'Partes da música', sons: 'Sons da música', solo: (f) => `Solo: ouvir ${f}`, soloOn: (f, n) => n > 1 ? `Solo: ${f}. É só para ouvir, o WAV não muda.` : `Solo: ${f} na frente, o resto bem baixo. É só para ouvir, o WAV não muda.`, soloOff: 'Solo desligado.', cSolo: 'O solo é só para ouvir. O WAV leva a mix inteira.',
      abrindo: 'Abrindo os sons', falhou: 'Os sons não abriram. Confira a internet e tente de novo.', denovo: 'Tentar de novo', tirou: (f, a, b) => `${f}: apagado de ${a} a ${b}. Toque no trecho para devolver.`, devolveu: (f) => `${f}: trecho de volta.`,
      sozinho: (f) => `Aqui não dá: sobraria só ${f}. A mix leva sempre dois sons juntos.`,
sobrou: (f, a, b) => `Apaguei só uma parte. De ${a} a ${b}, sobraria só ${f}.`, desligou: (f) => `${f}: desligado.`, meio: (f, l) => `${f}: desligado onde dá. Continua ${l.length > 2 ? `em ${l.length} trechos` : l.map(([a, b]) => `de ${a} a ${b}`).join(' e ')}, para a mix ter sempre dois sons.`, ligou: (f) => `${f} de volta.`,
      voltou: 'Voltou ao original. Desfazer traz a sua mix de volta.', desfez: 'Desfeito.', toda: 'Música toda à vista.', parte: (p) => `Só a parte “${p}”, de perto.`,
      onda: (f, t, c) => `${f}, ${t}, ${c ? 'trecho apagado' : 'tocando'}`, ajuda: 'Setas andam. Shift com seta escolhe. Enter apaga ou devolve. Espaço toca.',
      cTitulo: 'Levar a sua mix', cOrig: 'Levar a música', cIgual: 'Você ainda não mexeu em nada: esta é a música original.', cSem: (x) => `Sem ${x}`, cCortes: (n) => `${n} ${n === 1 ? 'trecho apagado' : 'trechos apagados'}`, cComeca: (t) => `Começa em ${t}, onde entra o primeiro som.`,
      cVem: 'Em WAV 24 bits. A música original vem junto: inteira, 1 minuto, 45, 30 e 15 segundos.', cVemO: 'Em WAV 24 bits: inteira, 1 minuto, 45, 30 e 15 segundos.', cVemV: 'Em WAV 24 bits. Ele começa junto com o seu vídeo: é só pôr embaixo da imagem.', cPaga: (v) => `Comprar por US$ ${v}`, cAssina: 'Assinar por US$ 19,90 por mês', cIndo: 'Abrindo o pagamento…', cNota: 'O pagamento é pelo Stripe. A sua mix fica guardada neste aparelho.', cNotaV: 'Baixar no tempo do vídeo faz parte da assinatura, com todas as músicas. A página abre em outra aba e a sua mix continua aqui.', cVolta: 'Voltar para a mix', cErro: 'O pagamento não abriu. Nada foi cobrado. Tente de novo.',
      cBaixa: 'Baixar o WAV', cFaz: 'Fazendo o WAV', cArq: 'no tempo do vídeo', cErroB: 'O WAV não saiu. Tente de novo.', cLimite: 'Você já baixou 5 trilhas nas últimas 24 horas, o limite do dia. A sua mix fica como está: volte amanhã.', cSemAss: 'Não achei a sua assinatura. Entre de novo pela página de preços.', trava: 'A internet demorou. Toque em Tocar para continuar.',
      video: 'Sincronizar com o meu vídeo', videoCurto: 'Sincronizar no vídeo', videoSobe: 'Suba o seu vídeo', vTirar: 'Tirar o vídeo', vCenas: 'Cenas', vProcura: 'Procurando os cortes', vFica: 'O vídeo não sai do seu aparelho.', vAchou: (n) => `${n} ${n === 1 ? 'corte' : 'cortes'} no vídeo`, vBate: (a, n) => a ? `${a} de ${n} ${a === 1 ? 'cai' : 'caem'} na batida.` : 'Nenhum cai na batida.', vAntes: (a) => a ? `Antes ${a === 1 ? 'era 1' : `eram ${a}`}.` : 'Antes, nenhum.', vPor: 'Resync com as cenas', vPorQ: 'O Resync acerta a música com os cortes.', vMonta: 'Montando a música',
      vSem: 'Este vídeo não tem cortes', vSemQ: 'Posso deixar a música do tamanho dele.', vTam: 'Pôr no tamanho do vídeo', vTamOk: 'A música termina junto com o vídeo.', vEra: 'Como era', vNovo: 'No tempo das cenas', vNovoTam: 'Do tamanho do vídeo', vPronto: 'A música segue os cortes', vBpm: (a, b) => a === b ? `Andamento original, ${a} BPM.` : `De ${a} para ${b} BPM na música toda.`, vRuim: 'Não consegui abrir este vídeo. Tente em MP4 ou MOV.', vDur: 'O vídeo precisa ter entre 6 segundos e 3 minutos.', vErro: 'A música não saiu. Tente de novo.', vVer: 'Cenas do vídeo. Setas pulam de corte em corte.', eCenas: 'No tempo das cenas do seu vídeo', eTam: 'Do tamanho do seu vídeo', e: ' e ' },
    en: { fechar: 'Close', tocar: 'Play', parar: 'Pause', dica: 'Swipe across a wave to select a section. Then tap Delete.', dicaMouse: 'Drag across a wave to select a section. Then click Delete.',
      apagar: 'Delete section', devolver: 'Bring it back', largar: 'Cancel', vai: (a, b) => `${a} to ${b}`, escolheu: (f) => `${f}: section selected. Drag its ends to adjust.`, eraCorte: (f) => `${f}: this section is deleted.`,
      salvar: 'Save', salvando: 'Saving…', salvo: 'Saved', sPronto: 'Kept in My tracks. From now on it saves by itself.', sErro: "It didn't save. Tap Save to try again.", sSemVideo: (n) => `We don't keep your video. To go on with it, choose “${n}” again.`,
      desfazer: 'Undo', original: 'Original', perto: 'Zoom in', exportar: 'Export', ligada: 'on', volume: 'Volume', partes: 'Parts of the track', sons: 'Sounds in the track', solo: (f) => `Solo: hear ${f}`, soloOn: (f, n) => n > 1 ? `Solo: ${f}. Just for listening, the WAV stays the same.` : `Solo: ${f} up front, the rest very low. Just for listening, the WAV stays the same.`, soloOff: 'Solo is off.', cSolo: 'Solo is just for listening. The WAV has your whole mix.',
      abrindo: 'Opening the sounds', falhou: "The sounds didn't open. Check your connection and try again.", denovo: 'Try again', tirou: (f, a, b) => `${f}: deleted from ${a} to ${b}. Tap the section to bring it back.`, devolveu: (f) => `${f}: section restored.`,
      sozinho: (f) => `Not here: ${f} would be left alone. A mix always keeps two sounds together.`,
sobrou: (f, a, b) => `Deleted only part of it. From ${a} to ${b}, ${f} would be left alone.`, desligou: (f) => `${f} is off.`, meio: (f, l) => `${f} is off where it can be. It stays ${l.length > 2 ? `in ${l.length} sections` : l.map(([a, b]) => `from ${a} to ${b}`).join(' and ')}, so the mix always has two sounds.`, ligou: (f) => `${f} is back.`,
      voltou: 'Back to the original. Undo brings your mix back.', desfez: 'Undone.', toda: 'Showing the whole track.', parte: (p) => `Close-up of “${p}”.`,
      onda: (f, t, c) => `${f}, ${t}, ${c ? 'deleted section' : 'playing'}`, ajuda: 'Arrows move. Shift and arrows select. Enter deletes or restores. Space plays.',
      cTitulo: 'Get your mix', cOrig: 'Get the track', cIgual: "You haven't changed anything yet: this is the original track.", cSem: (x) => `Without ${x}`, cCortes: (n) => `${n} ${n === 1 ? 'section deleted' : 'sections deleted'}`, cComeca: (t) => `Starts at ${t}, where the first sound comes in.`,
      cVem: 'As a 24-bit WAV. The original comes with it: full, 1 minute, 45, 30 and 15 seconds.', cVemO: 'As 24-bit WAV: full, 1 minute, 45, 30 and 15 seconds.', cVemV: 'As a 24-bit WAV that starts together with your video: just place it under the picture.', cPaga: (v) => `Buy for US$ ${v}`, cAssina: 'Subscribe for US$ 19.90 a month', cIndo: 'Opening the payment…', cNota: 'Payment is handled by Stripe. Your mix stays on this device.', cNotaV: 'Downloads fitted to your video are part of the subscription, along with every track. The page opens in another tab and your mix stays here.', cVolta: 'Back to the mix', cErro: "The payment page didn't open. You haven't been charged. Try again.",
      cBaixa: 'Download the WAV', cFaz: 'Making the WAV', cArq: 'fit to video', cErroB: "The WAV didn't come out. Try again.", cLimite: 'You have downloaded 5 tracks in the last 24 hours, the daily limit. Your mix stays as it is: come back tomorrow.', cSemAss: "We couldn't find your subscription. Sign in again on the pricing page.", trava: 'The connection is slow. Tap Play to go on.',
      video: 'Sync to my video', videoCurto: 'Sync to video', videoSobe: 'Upload your video', vTirar: 'Remove the video', vCenas: 'Scenes', vProcura: 'Looking for the cuts', vFica: 'Your video never leaves this device.', vAchou: (n) => `${n} ${n === 1 ? 'cut' : 'cuts'} in the video`, vBate: (a, n) => a ? `${a} of ${n} ${a === 1 ? 'lands' : 'land'} on the beat.` : 'None land on the beat.', vAntes: (a) => a ? `Before, ${a} did.` : 'Before, none did.', vPor: 'Resync to the scenes', vPorQ: 'Resync lines the music up with the cuts.', vMonta: 'Building the music',
      vSem: 'This video has no cuts', vSemQ: 'I can make the music as long as the video.', vTam: 'Fit to the video length', vTamOk: 'The music ends with the video.', vEra: 'As it was', vNovo: 'On the scenes', vNovoTam: 'Fit to length', vPronto: 'The music follows the cuts', vBpm: (a, b) => a === b ? `Original tempo, ${a} BPM.` : `From ${a} to ${b} BPM throughout.`, vRuim: "This video didn't open. Try an MP4 or MOV.", vDur: 'The video needs to be between 6 seconds and 3 minutes long.', vErro: "The music didn't come out. Try again.", vVer: 'Video scenes. Arrows jump from cut to cut.', eCenas: 'Fit to the scenes of your video', eTam: 'Fit to the length of your video', e: ' and ' },
  };
  const IC = {
    lixo: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10.300 11v5M13.700 11v5"/>', guarda: '<path d="M6.500 4.500h11V20L12 16l-5.500 4z"/>', certo: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', volta: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -3)"/>', orig: '<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M5 4v4.5h4.5"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>', filme: '<rect x="3.5" y="5.500" width="17" height="13" rx="2.500"/><path d="M10 9.300v5.400l4.500-2.700z"/>', sai: '<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/>',
  };
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const rel = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60 + 1e-6)).padStart(2, '0')}`;
  const PASSA = .02;                                           // cada emenda leva 20 ms e termina em cima da batida (o WAV faz igual)
  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));

  const barra = (z, x, y, w, h) => { if (!z.roundRect) return z.fillRect(x, y, w, h); z.beginPath(); z.roundRect(x, y, w, h, w / 2); z.fill(); };

  // ---------- cortes: listas de [de, até] em segundos, em ordem e sem encostar
  const juntar = (l) => { const r = []; l.filter(([a, b]) => b - a > .01).sort((x, y) => x[0] - y[0]).forEach(([a, b]) => { const u = r.at(-1); if (u && a <= u[1] + .005) u[1] = Math.max(u[1], b); else r.push([a, b]); }); return r; };
  const menos = (l, a, b) => juntar(l.flatMap(([x, y]) => [[x, Math.min(y, a)], [Math.max(x, b), y]].filter(([p, q]) => q > p)));
  const cortadoEm = (cortes, t) => cortes.some(([a, b]) => t >= a && t < b);

  // ---------- a regra da licença: onde a música tem dois sons ou mais, nunca sobra um sozinho (o servidor confere a mesma coisa)
  const bs = (M) => M.b ||= [...M.batidas, M.dur];                 // quando cada batida cai (no vídeo, elas não são todas iguais)
  function soando(M, E, n) {
    const a = bs(M)[n], q = bs(M)[n + 1] - a, r = [];
    M.faixas.forEach((f) => { const e = E[f.id]; if (f.toca[n] !== '1' || !e.on) return; let fora = 0; for (const [x, y] of e.cortes) fora += Math.max(0, Math.min(y, a + q) - Math.max(x, a)); if (fora <= q / 2) r.push(f); });
    return r;
  }
  function sozinhos(M, E) {
    const r = []; for (let n = 0; n < M.faixas[0].toca.length; n++) {
      const era = M.faixas.filter((f) => f.companhia && f.toca[n] === '1').length; if (era < 2) continue;
      const s = soando(M, E, n), c = s.filter((f) => f.companhia); if (s.length && c.length < 2) r.push({ n, f: c[0] || s[0] });
    } return r;
  }
  const comeco = (M, E) => { for (let n = 0; n < M.faixas[0].toca.length; n++) if (soando(M, E, n).length) return bs(M)[n]; return 0; };
  const novo = (M) => Object.fromEntries(M.faixas.map((f) => [f.id, { on: true, cortes: [] }]));

  // ---------- a mix vira uma letra por batida: quais sons tocam ali (1 + 2 + 4 + 8 + 16 + 32). É isso que vai para a compra
  const bits = (M, n) => (M.bits ||= M.faixas[0].toca.split('').map((_, k) => M.faixas.reduce((s, f, i) => s | (f.toca[k] === '1' ? 1 << i : 0), 0)))[n], um = (v) => { let n = 0; for (; v; v &= v - 1) n++; return n; };
  const mascaras = (M, E) => M.batidas.map((a, n) => { const q = bs(M)[n + 1] - a; return M.faixas.reduce((s, f, i) => { const e = E[f.id]; if (!e.on) return s; let fora = 0; for (const [x, y] of e.cortes) fora += Math.max(0, Math.min(y, a + q) - Math.max(x, a)); return fora <= q / 2 ? s | 1 << i : s; }, 0); });
  const letras = (M, E) => mascaras(M, E).map((m) => LETRAS[m]).join('') + (M.ordem ? '.' + M.ordem.map(([a, b]) => `${a}-${b}`).join('.') : '');      // no Resync vai junto a ordem das batidas
  function trechos(M, E) {                                          // pedaços seguidos da mesma mistura (a função da loja faz a mesma conta)
    const O = M.raiz || M, veio = (n) => M.veio ? M.veio[n] : n, l = [], v = mascaras(M, E), comp = M.faixas.reduce((s, f, i) => s | (f.companhia ? 1 << i : 0), 0), tem = new Set(O.prontas);
    v.forEach((m, n) => {
      const o = veio(n), p = O.de.findLastIndex((x) => x <= o), soa = m & bits(M, n), e = m & O.tem[p], so = soa && um(bits(M, n) & comp) >= 2 && um(soa & comp) < 2; let k = e && !so && (soa || e === O.tem[p]) ? `${p}-${e}` : null; if (k && !tem.has(k)) k = null;
      const u = l.at(-1); if (u && u.k === k && (!k || (u.p === p && veio(n - 1) === o - 1))) u.ate = bs(M)[n + 1]; else l.push({ k, p, de: bs(M)[n], ate: bs(M)[n + 1], m: bs(O)[o] });      // m = o segundo da música em que ele começa
    });
    return l;
  }

  // ---------- solo: só para ouvir, nunca vai para a compra. Dois sons ou mais tocam puros; um só vem na frente do resto, bem baixo (mistura pronta `<parte>-s<som>`): nenhum chega sozinho
  function trechosSolo(M, E, so, resto) {
    const O = M.raiz || M, veio = (n) => M.veio ? M.veio[n] : n, l = [], comp = M.faixas.reduce((s, f, i) => s | (f.companhia ? 1 << i : 0), 0), tem = new Set(O.prontas), S = M.faixas.reduce((s, f, i) => s | (so.has(f.id) ? 1 << i : 0), 0), fundo = Math.min(...M.faixas.map((f, i) => S >> i & 1 ? resto[i] : 1));
    const v = mascaras(M, Object.fromEntries(M.faixas.map((f) => [f.id, { on: so.has(f.id), cortes: E[f.id].cortes }])));      // o corte vale no solo; a chave desligada, não
    v.forEach((m, n) => {
      const o = veio(n), p = O.de.findLastIndex((x) => x <= o), T = O.tem[p], soa = m & bits(M, n), e = m & T; let k = T ? `${p}-${T}` : null, g = fundo;
      if (soa) { const junto = so.size > 1 && (um(bits(M, n) & comp) < 2 || um(soa & comp) >= 2); if (junto && tem.has(`${p}-${e}`)) { k = `${p}-${e}`; g = 1; } else { const i = [...M.faixas.keys()].filter((i) => soa >> i & 1).sort((a, b) => (comp >> b & 1) - (comp >> a & 1))[0]; k = T === 1 << i ? `${p}-${T}` : `${p}-s${i}`; g = 1; } }
      if (k && !k.includes('s') && !tem.has(k)) k = null;
      const u = l.at(-1); if (u && u.k === k && u.g === g && (!k || (u.p === p && veio(n - 1) === o - 1))) u.ate = bs(M)[n + 1]; else l.push({ k, g, p, de: bs(M)[n], ate: bs(M)[n + 1], m: bs(O)[o] });
    });
    return l;
  }

  // ---------- Resync: a mesma música com os compassos na ordem do vídeo e UM andamento só. Aqui muda só o desenho; quem muda o som é o motor
  function arranjar(O, V, P) {
    const q = 60 / O.bpm, [a, b] = [P.voltas[0][0], P.voltas[0].at(-1)], r = (b[1] - a[1]) / (b[0] - a[0]), ordem = P.voltas.map((v) => [Math.round(v[0][0] / q), Math.round(v.at(-1)[0] / q)]), veio = ordem.flatMap(([x, y]) => Array.from({ length: y - x }, (_, i) => x + i)), entra = a[1], fim = entra + veio.length * q * r;
    for (let n = ordem.at(-1)[1]; n < O.batidas.length && entra + veio.length * q * r < V - .05; n++) { veio.push(n); ordem.at(-1)[1]++; }      // o fim da música soa até onde o vídeo deixa
    const batidas = veio.map((_, i) => entra + i * q * r), antes = (t) => { const i = Math.floor((t - entra) / (q * r)); return i < 0 || i >= veio.length ? -1 : (veio[i] + (t - entra) / (q * r) - i) * q; };
    return { ...O, b: 0, bits: 0, raiz: O, r, entra, ordem, veio, batidas, fim, dur: V, bpm: O.bpm / r, partes: P.partes.map((p) => ({ ...O.partes[p.i], t: p.t })),
      faixas: O.faixas.map((f) => ({ ...f, toca: veio.map((n) => f.toca[n]).join(''), onda: Array.from({ length: Math.ceil(V * O.ops) }, (_, j) => { const t = antes(j / O.ops); return t < 0 ? 0 : f.onda[Math.floor(t * O.ops)] || 0; }) })) };
  }

  const CORES_T = ['#f5c451', '#ff8f5a', '#ff6fae', '#a988ff', '#5f9dff', '#35d3b4'], misturar = (c) => `rgb(${[1, 3, 5].map((i, j) => Math.round(parseInt(c.slice(i, i + 2), 16) * .64 + [16, 15, 21][j] * .36)).join(' ')})`;      // as cores do Timeline, uma por instrumento
  let aberta = null;
  async function abrir(op) {
    if (aberta) aberta.fechar(); document.dispatchEvent(new CustomEvent('timeline-mix:abrir', { detail: { musica: op.musica } }));      // a página que toca música para a dela
    const lg = op.lingua === 'en' ? 'en' : 'pt', T = TX[lg], base = op.base || 'dados/', guarda = `timeline-mix:${op.musica}`, tinha = document.activeElement;
    const Ctx = window.AudioContext || window.webkitAudioContext; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* iPhone antigo */ }
    const ac = new Ctx({ latencyHint: 'interactive' }); ac.resume?.();                                             // nasce no toque de quem abriu
    const MO = await (await fetch(`${base}${op.musica}.json`)).json(); let M = MO;
    let E = novo(M), H = [], pos = 0, tocando = false, vista = [0, M.dur], perto = false, pronto = false, so = new Set(), t0 = 0, quadro = 0, vivo = true, escolhido = null;
    let proj = op.projeto || null; if (proj && M.faixas.every((f) => proj.mix[f.id]?.cortes) && !sozinhos(M, proj.mix).length) E = JSON.parse(JSON.stringify(proj.mix)); else try { const g = JSON.parse(localStorage.getItem(guarda)); if (g && M.faixas.every((f) => g[f.id]?.cortes) && !sozinhos(M, g).length) E = g; } catch { /* sem gaveta */ }
    const nome = (f) => f[lg], parteEm = (t) => M.partes.findLastIndex((p) => p.t <= t + .03);
    const limites = (i) => [M.partes[i].t, M.partes[i + 1]?.t ?? ate()];
    let filme = null, modo = 'solta'; const ver = {}, ate = () => filme ? filme.dur : M.dur, entrada = () => filme ? 0 : comeco(M, E);      // com vídeo, a régua é a do vídeo
    const iDe = (t) => { const b = bs(M); let i = b.findLastIndex((x) => x <= t + 1e-6); i = cl(i, 0, b.length - 2); return i + (t - b[i]) / Math.max(.05, b[i + 1] - b[i]); }, tDe = (x) => { const b = bs(M), i = cl(Math.floor(x), 0, b.length - 1); return i >= b.length - 1 ? M.dur : b[i] + (x - i) * (b[i + 1] - b[i]); };

    // ---------- a janela
    const D = document.createElement('dialog'); D.className = 'tm'; D.lang = lg === 'en' ? 'en' : 'pt-BR'; D.setAttribute('aria-label', `Open your track: ${M[lg]}`);
    const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, dica = mouse ? T.dicaMouse : T.dica;
    D.innerHTML = `<div class="tm-corpo"><div class="tm-topo"><canvas class="tm-fios" aria-hidden="true"></canvas><header class="tm-alto"><div>${op.capa ? `<img class="tm-capa" src="${op.capa}" alt="" width="76" height="76">` : ''}<h2>${M[lg]}</h2><p class="tm-tempo"><em><span class="tl-barras" aria-hidden="true"><i></i><i></i><i></i></span>Open your track</em><span>0:00</span> / <span>${rel(M.dur)}</span></p></div><span>${op.salvar ? `<button class="tm-meu tm-salvar" type="button" data-a="salvar">${svg(IC.guarda)}<span>${T.salvar}</span></button>` : ''}${!op.estica ? '' : `<button class="tm-meu tm-sinc" type="button" data-a="video" title="${T.vFica}">${svg(IC.filme)}<b><span>${T.video}</span><span class="curto">${T.videoCurto}</span><small>${T.videoSobe}</small></b></button><input class="tm-arq" type="file" accept="video/*" tabindex="-1" aria-label="${T.video}">`}<button class="tm-x" type="button" data-a="fechar" aria-label="${T.fechar}">${svg(IC.x)}</button></span></header></div>
      <div class="tm-partes" role="group" aria-label="${T.partes}">${M.partes.map((p, i) => `<button type="button" data-i="${i}">${p[lg]}</button>`).join('')}</div>
      <section class="tm-filme" hidden><div class="tm-tela"><video muted playsinline preload="auto"></video><button class="tm-x" type="button" data-a="semVideo" aria-label="${T.vTirar}">${svg(IC.x)}</button></div><div class="tm-painel" aria-live="polite"></div></section>
      <div class="tm-linha"><p class="tm-recado" role="status">${dica}</p></div>
      <div class="tm-faixa tm-fila" hidden><p>${T.vCenas}</p><div class="tm-cenas" tabindex="0" role="slider" aria-label="${T.vVer}" aria-valuemin="0"><div></div><b class="tm-agora"></b></div></div>
      <div class="tm-faixas" role="group" aria-label="${T.sons}">${M.faixas.map((f, i) => `<div class="tm-faixa" data-id="${f.id}" style="--cor:${CORES_T[i % 6]}">
        <button class="tm-liga" type="button" role="switch" aria-checked="true"><i></i><span>${nome(f)}</span></button>${op.solo ? `<button class="tm-so" type="button" aria-pressed="false" aria-label="${T.solo(nome(f))}" title="${T.solo(nome(f))}">S</button>` : ''}
        <div class="tm-onda" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="${Math.floor(M.dur)}" title=""><canvas></canvas><canvas class="cheia"></canvas><b class="tm-agora"></b><span class="tm-buracos"></span><b class="tm-escolha" hidden></b></div></div>`).join('')}</div>
      <footer class="tm-pe"><div class="tm-ferramentas"><button type="button" data-a="desfazer" disabled>${svg(IC.volta)}<span>${T.desfazer}</span></button><button type="button" data-a="original" disabled>${svg(IC.orig)}<span>${T.original}</span></button><button type="button" data-a="perto" aria-pressed="false">${svg(IC.lupa)}<span>${T.perto}</span></button></div>
      <div class="tm-toca"><button class="tm-play" type="button" aria-label="${T.tocar}" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ir" d="M7 4l13 8-13 8z"/><path class="pausa" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><svg class="anel" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" pathLength="100"/></svg></button><button class="tm-exportar" type="button">${svg(IC.sai)}<span>${T.exportar}</span></button></div></footer>
      <div class="tm-acoes" role="toolbar" hidden><span></span><button type="button" data-a="apagar"></button><button type="button" data-a="largar" aria-label="${T.largar}">${svg(IC.x)}</button></div></div>`;
    document.body.append(D);
    const $ = (s) => D.querySelector(s), $$ = (s) => [...D.querySelectorAll(s)], acao = (a) => $(`[data-a="${a}"]`);
    const linhas = M.faixas.map((f, i) => { const cor = CORES_T[i % 6], el = $(`.tm-faixa[data-id="${f.id}"]`); return { f, el, cor, fraca: misturar(cor), onda: el.querySelector('.tm-onda'), c: [...el.querySelectorAll('canvas')], esc: el.querySelector('.tm-escolha'), buracos: el.querySelector('.tm-buracos'), liga: el.querySelector('.tm-liga'), so: el.querySelector('.tm-so') }; });
    let volta; const recado = (m, fica) => { const r = $('.tm-recado'); clearTimeout(volta); r.textContent = m; r.classList.toggle('forte', m !== dica); if (m !== dica && !fica) volta = setTimeout(() => recado(dica), 6500); };

    // ---------- os fios: um por instrumento, com a largura do som dele. Desligou, apaga; cortou, afina; tocando, vibra onde a música está
    const quieto = matchMedia('(prefers-reduced-motion: reduce)'), ceu = $('.tm-fios'), fios = window.TimelineFios?.criar(ceu, { origem: [-.02, .78], abre: .16, ganho: .062, faixa: [.5, .99], balanco: .7, nasce: true, liso: 2 });
    function pedir() { if (filme || !fios) return; fios.onde(cl(pos / ate(), 0, 1), pos > entrada() + .05 || tocando ? 1 : 0); fios.tocando(D.classList.contains('toca')); }
    function tecer() { if (!fios || filme) return; fios.dados(M, { ...Object.fromEntries(M.faixas.map((f) => [f.id, { vol: 0, ...E[f.id], ...(so.size && { on: so.has(f.id) }) }])) }); }
    ceu.onclick = (e) => { const r = ceu.getBoundingClientRect(); ir((e.clientX - r.left) / r.width * ate()); };

    // ---------- desenho
    const passo = () => { const px = linhas[0].onda.clientWidth / (vista[1] - vista[0]) * 60 / M.bpm; return [1, 2, 4].find((k) => k * px >= 8) || M.compasso; };      // em batidas
    function pintarFaixa(l) {
      const w = l.onda.clientWidth, h = l.onda.clientHeight, k = Math.min(3, devicePixelRatio || 1), e = E[l.f.id]; if (!w) return;
      const [a, b] = vista, n = Math.floor(w / 5), alto = .84, por = (b - a) / n;
      l.c.forEach((c, i) => {
        c.width = w * k; c.height = h * k; const z = c.getContext('2d'); z.scale(k, k);
        if (!i) { z.fillStyle = '#34313f'; if (perto) M.batidas.forEach((t, s) => { if (t < a - .001 || t >= b) return; z.globalAlpha = s % M.compasso ? .45 : 1; z.fillRect((t - a) / (b - a) * w, 0, 1, h); }); else if (!filme) M.partes.forEach((p) => p.t && z.fillRect(Math.round(p.t / M.dur * w), 0, 1, h));
          z.globalAlpha = 1; filme?.cortes.forEach((c) => { if (c.t <= a || c.t >= b) return; z.fillStyle = c.bate ? '#8a7440' : '#474356'; z.fillRect(Math.round((c.t - a) / (b - a) * w), 0, 1, h); }); }
        z.fillStyle = l.cor; const mudo = so.size ? !so.has(l.f.id) : !e.on; if (mudo) z.fillStyle = i ? '#66617a' : '#474356'; else if (!i) z.fillStyle = l.fraca;
        for (let j = 0; j < n; j++) {
          const s = a + j * por; if (s >= M.dur) break; const d = s + por, o0 = Math.floor(s * M.ops), o1 = Math.max(o0 + 1, Math.floor(d * M.ops)); let v = 0; for (let o = o0; o < o1; o++) v = Math.max(v, l.f.onda[o] || 0);
          const cortado = cortadoEm(e.cortes, s + por / 2), y = Math.max(3, Math.min(1, v / 99 * alto) * h);
          if (!cortado) barra(z, j * 5 + 1, (h - y) / 2, 3, y); else if (!i) { const f = z.fillStyle; z.fillStyle = '#2b2834'; barra(z, j * 5 + 1, (h - y) / 2, 3, y); z.fillStyle = f; }
        }
      });
    }
    function pintarBuracos(l) {                                       // o trecho apagado fica marcado, com a seta de devolver
      const [a, b] = vista, w = l.onda.clientWidth, fim = Math.min(M.dur, b), h = E[l.f.id].cortes.filter(([x, y]) => y > a && x < fim).map(([x, y]) => { const p = Math.max(0, (x - a) / (b - a)), q = Math.min(1, (Math.min(y, fim) - a) / (b - a)); return `<i style="left:${p * 100}%;width:${(q - p) * 100}%">${(q - p) * w > 30 ? svg(IC.orig) : ''}</i>`; }).join('');
      if (l.antes !== h) l.buracos.innerHTML = l.antes = h;
    }
    const pintar = () => { linhas.forEach((l) => { pintarFaixa(l); pintarBuracos(l); }); filme?.pintar(); if (escolhido) porAcoes(); };
    function agora() {
      const [a, b] = vista, p = (pos - a) / (b - a); D.style.setProperty('--p', `${cl(p, 0, 1) * 100}%`); D.classList.toggle('fora', p < 0 || p > 1);
      $('.tm-tempo > span').textContent = rel(pos); const i = parteEm(pos);
      if (!filme) $$('.tm-partes button').forEach((x, j) => { const on = j === i; if (on !== x.classList.contains('on')) { x.classList.toggle('on', on); x.toggleAttribute('aria-current', on); if (on) { const c = x.parentElement; c.scrollTo({ left: x.offsetLeft - c.clientWidth / 2 + x.offsetWidth / 2, behavior: 'smooth' }); } } });
      if (filme) filme.seguir(); else pedir();
      if (perto && i >= 0 && Math.abs(limites(i)[0] - a) > .01 && !gesto && !escolhido) { vista = limites(i); pintar(); agora(); }
    }
    function mostrar() {                                              // estado → tela
      largar();
      linhas.forEach((l) => { const e = E[l.f.id]; l.el.classList.toggle('muda', !e.on); l.liga.setAttribute('aria-checked', e.on); l.el.classList.toggle('longe', so.size > 0 && !so.has(l.f.id)); l.so?.setAttribute('aria-pressed', so.has(l.f.id)); });
      acao('desfazer').disabled = !H.length; acao('original').disabled = JSON.stringify(E) === JSON.stringify(novo(M)); tecer(); pintar(); agora(); trocar();
      marcar();
      if (modo === 'solta' && !proj) try { localStorage.setItem(guarda, JSON.stringify(E)); } catch { /* sem gaveta */ }
    }
    const mudar = (N, m) => { H.push(JSON.stringify(E)); if (H.length > 200) H.shift(); E = N; mostrar(); if (m) recado(m); };
    const copia = () => JSON.parse(JSON.stringify(E));

    // ---------- som: o navegador só tem misturas prontas. Toca uma de cada vez e passa para a outra no mesmo ponto, em 20 ms
    const mestre = ac.createGain(), Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = new Off(2, 1, 48000), crus = new Map(), abertos = new Map(); mestre.gain.value = .9; mestre.connect(ac.destination);
    let trs = [], prox = 0, vozes = [], relogio = 0, vez = 0, esperando = false, ultima = 0;
    const onde = () => tocando ? cl(ac.currentTime - t0, 0, ate()) : pos, iEm = (l, t) => { const i = l.findIndex((x) => t < x.ate - .045); return i < 0 ? l.length - 1 : i; }, fimDe = (l) => l.findLast((x) => x.k)?.ate ?? 0, fimT = (l) => filme ? ate() : fimDe(l);
    function pegar(k) { let p = crus.get(k); if (!p) { p = fetch(`${base}${M.id}/${k}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); crus.set(k, p); p.catch(() => crus.delete(k)); } return p; }
    function abrirSom(k) {                                           // guarda abertos só os últimos: a memória fica baixa no celular
      let o = abertos.get(k); if (o) { abertos.delete(k); abertos.set(k, o); return o.p; } o = { som: null, pulo: 0 }; abertos.set(k, o);
      o.p = pegar(k).then((b) => off.decodeAudioData(b.slice(0))).then((som) => { const p = +k.split('-')[0]; o.pulo = som.length % 1152 === 0 && som.length > ((MO.partes[p + 1]?.t ?? MO.dur) - MO.partes[p].t + MO.antes + MO.depois) * 48000 + 900 ? 1105 / 48000 : 0; o.som = som; }); o.p.catch(() => abertos.delete(k));
      const usa = new Set(trs.slice(Math.max(0, prox - 1), prox + 2).map((x) => x.k)); for (const c of [...abertos.keys()]) { if (abertos.size <= 16) break; if (c !== k && !usa.has(c) && abertos.get(c).som) abertos.delete(c); } return o.p;
    }
    const faltam = (l, i, t) => [l[i], l[i + 1]?.de < t + .5 ? l[i + 1] : null].filter((x) => x?.k && !abertos.get(x.k)?.som).map((x) => x.k), tentar = async (l) => { for (let n = 0; ; n++) try { return await Promise.all(l.map(abrirSom)); } catch (e) { if (n > 1 || !vivo) throw e; await new Promise((ok) => setTimeout(ok, 400 * (n + 1))); } };
    const solta = (s, sai) => { const v = { s, sai }; vozes.push(v); s.onended = () => { vozes = vozes.filter((y) => y !== v); }; };
    const ouvindo = () => so.size ? trechosSolo(M, E, so, op.solo) : trechos(M, E);      // o que toca agora. A compra e o Salvar usam sempre a mix inteira
    function voz(l, i, de, fade) {
      const x = l[i], o = x.k && abertos.get(x.k); if (!o?.som || de >= x.ate) return; const s = ac.createBufferSource(), g = ac.createGain(), sai = ac.createGain(), u = t0 + de, V = x.g ?? 1; s.buffer = o.som; s.connect(g).connect(sai).connect(mestre);
      g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(V, u + fade); if (x.ate < M.dur - .01) { g.gain.setValueAtTime(V, t0 + x.ate - PASSA); g.gain.linearRampToValueAtTime(0, t0 + x.ate); }
      s.start(u, Math.max(0, de - M.partes[x.p].t + M.antes) + o.pulo); s.stop(t0 + x.ate + .01); solta(s, sai);
    }
    const calar = (u = ac.currentTime, d = .012) => { vozes.forEach(({ s, sai }) => { sai.gain.setValueAtTime(1, u); sai.gain.linearRampToValueAtTime(0, u + d); try { s.stop(u + d + .01); } catch { /* já parou */ } }); vozes = []; };

    // Resync: as misturas são emendadas no andamento original e o fio inteiro passa por UM esticador, num Worker. O WAV pago faz a mesma conta.
    const HZ = 48000, RABO = 240, FIO = Math.round(PASSA * HZ), trabalhar = () => { const w = new Worker(op.estica); return w; }; let obreiro = null, fluxo = null, nv = 0;
    const naMusica = (X, t) => Math.round((t - X.entra) / X.r * HZ);      // segundo do vídeo → amostra do fio
    function peca(f, a, n) {                                         // amostras [a, a + n) do fio, com as mesmas passagens de 20 ms do WAV
      const X = f.X, L = new Float32Array(n), R = new Float32Array(n), falta = [];
      f.l.forEach((x, j) => {
        if (!x.k) return; const i0 = naMusica(X, x.de), i1 = naMusica(X, x.ate); if (i1 <= a || i0 - FIO >= a + n) return; prox = Math.max(prox, j); const o = abertos.get(x.k); if (!o?.som) { falta.push(x.k); return; }
        const V = x.g ?? 1, s = o.som, c = s.getChannelData(0), d = s.getChannelData(s.numberOfChannels - 1), b = Math.round((x.m - MO.partes[x.p].t + MO.antes + o.pulo) * HZ) - i0, ult = x.ate >= X.dur - .01;
        for (let i = Math.max(a, i0 - FIO), z = Math.min(a + n, i1); i < z; i++) { const g = V * (i < i0 ? (i - i0 + FIO) / FIO : 1) * (!ult && i >= i1 - FIO ? (i1 - i) / FIO : 1), y = i + b; if (y >= 0 && y < c.length) { L[i - a] += c[y] * g; R[i - a] += d[y] * g; } }
      });
      return { L, R, falta };
    }
    function abrirFluxo(l, de) {                                     // começa a esticar a partir do segundo `de` do vídeo
      if (!obreiro) { obreiro = trabalhar(); obreiro.onmessage = ({ data: d }) => { const f = fluxo; if (!f || d.v !== f.v) return; if (d.de !== undefined) { f.a = d.de; fluir(); } else if (f.espera) { f.guarda.push(d); f.ok(); } else pedaco(f, d); }; obreiro.onerror = (e) => { console.error(e); obreiro = null; fluxo?.nao(new Error('estica')); }; }
      const X = M, f = fluxo = { v: ++nv, X, l, a: null, t: de, n: naMusica(X, X.dur), espera: true, guarda: [], rabo: null, entrou: false }; f.veio = new Promise((ok, nao) => { f.ok = ok; f.nao = nao; }); f.veio.catch(() => {});
      obreiro.postMessage({ novo: f.v, r: X.r, u0: Math.max(0, Math.round((de - X.entra) * HZ)), u1: Math.round((X.dur - X.entra) * HZ), bloco: 9600, some: 12000 }); return f;
    }
    function fluir() {
      const f = fluxo; if (!f || f.a === null) return; const t = (a) => f.X.entra + a * f.X.r / HZ, base = Math.max(f.espera ? f.t : onde(), f.X.entra);      // conta da entrada da música: se ela demora a entrar, o começo já vai pronto
      while (f.a < f.n && t(f.a) < base + 2.4) {
        const n = Math.min(12000, f.n - f.a), x = peca(f, f.a, n); if (x.falta.length) { x.falta.forEach((k) => abrirSom(k).then(() => { if (fluxo === f) fluir(); }, () => {})); if (!f.espera && t(f.a) < base + .3) tocar(onde()); return; }
        obreiro.postMessage({ v: f.v, a: f.a, L: x.L, R: x.R, acabou: f.a + n >= f.n }, [x.L.buffer, x.R.buffer]); f.a += n;
      }
      for (const x of f.l.slice(prox, prox + 3)) if (x.k && !abertos.has(x.k)) { abrirSom(x.k).catch(() => {}); break; }
    }
    function pedaco(f, d) {                                          // os pedaços se cruzam em 5 ms iguais: a emenda não se ouve em nenhuma placa de som
      const r = f.rabo ? RABO : 0, n = r + d.L.length, b = ac.createBuffer(2, n, HZ), g = ac.createGain(), sai = ac.createGain(), s = ac.createBufferSource(); [d.L, d.R].forEach((x, c) => { const y = b.getChannelData(c); if (r) y.set(f.rabo[c]); y.set(x, r); }); f.rabo = [d.L.slice(-RABO), d.R.slice(-RABO)];
      const ini = t0 + f.X.entra + (d.u - r) / HZ, fim = ini + n / HZ, u = Math.max(ini, f.entrou ? 0 : t0 + f.t, ac.currentTime + .004); if (u >= fim - .03) return; const fade = f.entrou ? RABO / HZ : f.fade;
      if (!f.entrou) { f.entrou = true; ultima = u - t0; calar(u, fade); } s.buffer = b; s.connect(g).connect(sai).connect(mestre);
      if (r || u > ini || f.fade > .002) { g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(1, u + fade); } if (!d.fim) { g.gain.setValueAtTime(1, fim - RABO / HZ); g.gain.linearRampToValueAtTime(0, fim); } s.start(u, u - ini); solta(s, sai);
    }
    const entrar = (f, de, fade) => { f.t = de; f.fade = fade; f.espera = false; f.guarda.forEach((d) => pedaco(f, d)); f.guarda = []; };

    function agendar() {
      if (M.r) return fluir();
      const t = ac.currentTime - t0; for (; prox < trs.length && trs[prox].de - PASSA < t + 1.6; prox++) { const x = trs[prox], de = x.de - PASSA; if (x.k && !abertos.get(x.k)?.som) { abrirSom(x.k).catch(() => {}); if (de < t + .1) tocar(onde()); return; } if (de > t + .005) voz(trs, prox, de, PASSA); else voz(trs, prox, t + .01, .01); }
      for (const x of trs.slice(prox, prox + 2)) if (x.k && !abertos.has(x.k)) { abrirSom(x.k).catch(() => {}); break; }
    }
    const roda = (on) => { esperando = on; D.classList.toggle('abrindo', on); if (on) D.style.setProperty('--c', 25); };
    async function tocar(de = pos) {
      if (!pronto) { pos = de; agora(); return; } const eu = ++vez, l = ouvindo(), ini = entrada(), fim = fimT(l); if (de < ini - .05 || de >= fim - .1) de = ini; const i = iEm(l, de), quer = faltam(l, i, de);
      if (ac.state !== 'running') await ac.resume(); if (!vivo || eu !== vez) return;
      if (quer.length) { if (tocando) { calar(); tocando = false; clearInterval(relogio); cancelAnimationFrame(quadro); } pos = de; trs = l; prox = i; D.classList.add('toca'); roda(true); agora(); try { await tentar(quer); } catch { if (vivo && eu === vez) { pausar(); recado(T.trava); } return; } if (!vivo || eu !== vez) return; }
      let f = null; if (M.r) { prox = i; f = abrirFluxo(l, de); try { await f.veio; } catch { if (vivo && eu === vez) { pausar(); recado(T.trava); } return; } if (!vivo || eu !== vez) return; } else fluxo = null;
      roda(false); calar(); clearInterval(relogio); trs = l; tocando = true; pos = de; const t = ac.currentTime + .04; t0 = t - de; if (f) entrar(f, de, de > .05 ? .006 : .001); else { voz(l, i, Math.max(de, l[i].k ? de : l[i].de), de > .05 ? .006 : .001); prox = i + 1; } agendar(); if (eu !== vez) return; relogio = setInterval(agendar, 80);
      D.classList.add('toca'); $('.tm-play').setAttribute('aria-label', T.parar); cancelAnimationFrame(quadro); andar(); vizinhas();
    }
    async function trocar() {                                        // mexeu na mix: a mistura nova entra no mesmo ponto, sem parar
      if (!pronto) return; if (esperando) return tocar(pos); const l = ouvindo(); if (!tocando) { trs = l; vizinhas(); return; } const eu = ++vez;
      for (;;) { const p = onde() + .04, i = iEm(l, p), quer = faltam(l, i, p); if (quer.length) { try { await tentar(quer); } catch { if (vivo && eu === vez) { pausar(); recado(T.trava); } return; } if (!vivo || eu !== vez || !tocando) return; continue; }
        if (M.r) { prox = i; const f = abrirFluxo(l, p + .1); try { await f.veio; } catch { if (vivo && eu === vez) pausar(); return; } if (!vivo || eu !== vez || !tocando) return; trs = l; entrar(f, f.t, PASSA); break; }
        trs = l; ultima = p; calar(t0 + p, PASSA); if (l[i].k) voz(l, i, Math.max(p, l[i].de - PASSA), PASSA); prox = i + 1; agendar(); break; }
      vizinhas();
    }
    let ocio = 0; function vizinhas() {                              // já abre as misturas a um toque de distância daqui
      clearTimeout(ocio); ocio = setTimeout(async () => { const x = trs[iEm(trs, pos)]; if (!x) return; const p = x.p, m = M.faixas.reduce((s, f, i) => (E[f.id].on ? s | 1 << i : s), 0) & M.tem[p], k = [m, ...M.faixas.map((_, i) => m ^ 1 << i)].map((y) => `${p}-${y & M.tem[p]}`).filter((y) => M.prontas.includes(y) && !abertos.has(y)); for (const y of k) { if (!vivo) return; await abrirSom(y).catch(() => {}); } }, 350);
    }
    function pausar() { if (!tocando && !esperando) return; pos = onde(); vez++; roda(false); calar(); fluxo = null; tocando = false; clearInterval(relogio); cancelAnimationFrame(quadro); D.classList.remove('toca'); $('.tm-play').setAttribute('aria-label', T.tocar); agora(); }
    let parteV = -1; function andar() { pos = cl(onde() - (ac.outputLatency || 0), 0, ate()); if (ac.currentTime - t0 >= fimT(trs)) { pausar(); pos = entrada(); agora(); return; } const p = parteEm(pos); if (p !== parteV) { parteV = p; vizinhas(); } agora(); quadro = requestAnimationFrame(andar); }
    const ir = (t) => { pos = cl(t, 0, ate() - .05); if (tocando || esperando) tocar(pos); else { agora(); vizinhas(); } };
    async function carregar() {                                      // abre só o começo: o resto vem enquanto toca
      const play = $('.tm-play'); play.disabled = true; D.classList.add('abrindo'); D.style.setProperty('--c', 10); recado(`${T.abrindo}…`, true);
      try {
        trs = ouvindo(); const i = iEm(trs, comeco(M, E) + .01); prox = i; await abrirSom(trs[i].k); if (!vivo) return; pronto = true; play.disabled = false; D.classList.remove('abrindo'); recado(dica); filme?.painel(); ensinar(); vizinhas(); if (document.activeElement === D || document.activeElement === document.body) play.focus({ preventScroll: true });
        const seg = trs[i + 1]; if (seg?.k) abrirSom(seg.k).catch(() => {}); reabrir();
      } catch (e) { if (!vivo) return; console.error(e); D.classList.remove('abrindo'); recado(`${T.falhou} `, true); const b = document.createElement('button'); b.type = 'button'; b.textContent = T.denovo; b.onclick = carregar; $('.tm-recado').append(b); }
    }

    // o WAV do Resync: chega a mix no andamento original, em 24 bits, e sai no andamento do vídeo, começando junto com ele. Tudo neste aparelho
    async function noTempo(resposta, X, avisar) {
      const w = trabalhar(), saem = [], cru = resposta.body.getReader(), tam = +resposta.headers.get('content-length') || X.dur / X.r * HZ * 6, n = naMusica(X, X.dur), u1 = Math.round((X.dur - X.entra) * HZ); let resto = new Uint8Array(0), a = 0, lidos = 0, topo = 0;
      try {
        await new Promise((ok, nao) => {
          w.onerror = () => nao(new Error('estica')); w.onmessage = async ({ data: d }) => {
            if (d.de === undefined) { for (const c of [d.L, d.R]) for (let i = 0; i < c.length; i++) topo = Math.max(topo, Math.abs(c[i])); saem.push([d.L, d.R]); avisar(cl((d.u + d.L.length) / u1, 0, 1)); if (d.fim) ok(); return; }
            try {
              const manda = (b, acabou) => { const k = Math.floor(b.length / 6), L = new Float32Array(k), R = new Float32Array(k); for (let i = 0, o = 0; i < k; i++, o += 6) { L[i] = (b[o] | b[o + 1] << 8 | b[o + 2] << 24 >> 8) / 8388608; R[i] = (b[o + 3] | b[o + 4] << 8 | b[o + 5] << 24 >> 8) / 8388608; } w.postMessage({ v: 1, a, L, R, acabou }, [L.buffer, R.buffer]); a += k; return b.slice(k * 6); };
              let pula = 44; for (;;) { const { done, value } = await cru.read(); if (done) break; lidos += value.length; let b = value; if (pula) { const c = Math.min(pula, b.length); b = b.subarray(c); pula -= c; } if (!b.length) continue; const j = new Uint8Array(resto.length + b.length); j.set(resto); j.set(b, resto.length); resto = j.length > 288000 ? manda(j) : j; }
              if (lidos < tam) throw new Error('som incompleto'); manda(resto, true);
            } catch (e) { nao(e); }
          }; w.postMessage({ novo: 1, r: X.r, u0: 0, u1, bloco: 48000, some: 12000 });
        });
      } finally { w.terminate(); }
      const g = Math.min(1, 10 ** (-1 / 20) / topo), mudo = Math.round(X.entra * HZ), total = (mudo + u1) * 6, cab = new Uint8Array(44), v = new DataView(cab.buffer), t = (o, s) => { for (let i = 0; i < s.length; i++) cab[o + i] = s.charCodeAt(i); };
      t(0, 'RIFF'); v.setUint32(4, 36 + total, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, HZ, true); v.setUint32(28, HZ * 6, true); v.setUint16(32, 6, true); v.setUint16(34, 24, true); t(36, 'data'); v.setUint32(40, total, true);
      return new Blob([cab, new Uint8Array(mudo * 6), ...saem.map(([L, R]) => { const b = new Uint8Array(L.length * 6); for (let i = 0, o = 0; i < L.length; i++) for (const c of [L, R]) { const x = Math.round(cl(c[i] * g, -1, .9999998) * 8388607); b[o++] = x; b[o++] = x >> 8; b[o++] = x >> 16; } return b; })], { type: 'audio/wav' });
    }

    function ensinar() {                                              // só até a pessoa apagar o primeiro trecho
      try { if (localStorage.getItem('timeline-mix:sabe') || proj) return; } catch { return; } if (quieto.matches) return;
      const b = document.createElement('b'); b.className = 'tm-mostra'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; linhas[0].onda.append(b); b.onanimationend = (e) => { if (e.target === b) b.remove(); };
    }

    // ---------- salvar: a página guarda (op.salvar), a janela só entrega o retrato
    let ultimo = '', espera = 0, salvando = null;
    const retrato = () => { const mix = modo === 'solta' ? E : ver.solta.E, cenas = modo === 'cenas' ? E : ver.cenas?.E, X = modo === 'solta' ? M : ver.solta.M, l = trechos(X, mix), igual = l.every((x) => x.k === `${x.p}-${X.tem[x.p]}`), v = filme?.aberto ? filme : null; return JSON.parse(JSON.stringify({ id: proj?.id, nome: proj?.nome, v: 1, musica: MO.id, mix, letras: igual ? '' : letras(X, mix), dur: +(ate() - entrada()).toFixed(3), ...(v ? { video: { nome: v.arq.name, dur: v.dur, cortes: v.cortes.map((c) => ({ t: c.t, f: c.f })), ...(cenas && { arranjo: { bpm: v.bpm, voltas: v.pedido.voltas, partes: v.pedido.partes, mix: cenas, modo } }) } } : proj?.video ? { video: proj.video } : {}) })); };
    const cara = (k) => { const b = acao('salvar'); if (!b) return; b.dataset.k = k; b.innerHTML = `${svg(k === 'salvo' ? IC.certo : IC.guarda)}<span>${T[k]}</span>`; b.setAttribute('aria-label', T[k]); };
    function marcar() { if (!op.salvar || !proj?.id || !pronto || abrindo) return; const j = JSON.stringify(retrato()); if (j === ultimo) return cara('salvo'); cara('salvar'); clearTimeout(espera); espera = setTimeout(() => guardar(), 900); }
    async function guardar(pedido) {
      clearTimeout(espera); espera = 0; if (salvando) await salvando; const r = retrato(), j = JSON.stringify(r); if (!pedido && j === ultimo) return; const novo = !proj?.id; if (vivo) cara('salvando');
      salvando = (async () => { try {
        const g = await op.salvar(r); if (!g) { if (vivo) cara('salvar'); return; }      // desistiu de entrar
        proj = { ...r, id: g.id, nome: g.nome }; { const { id, nome: _, ...resto } = r; ultimo = JSON.stringify({ id: g.id, nome: g.nome, ...resto }); } if (!vivo) return; cara('salvo'); if (novo) { try { localStorage.removeItem(guarda); } catch { /* sem gaveta */ } } if (novo) recado(T.sPronto);
      } catch (e) { console.error(e); if (vivo) { cara('salvar'); recado(T.sErro); } } })(); await salvando; salvando = null; if (vivo) marcar();
    }
    if (op.salvar) { acao('salvar').onclick = () => guardar(true); if (proj?.id) cara('salvo'); }
    let abrindo = !!proj;
    function reabrir() {                                              // projeto salvo: a mix volta já; o vídeo a pessoa escolhe de novo, e aí o Resync volta igual
      if (!abrindo) return; abrindo = false; H = []; mostrar(); ultimo = JSON.stringify(retrato()); cara('salvo'); if (proj.video) recado(T.sSemVideo(proj.video.nome), true);
    }

    // ---------- cortar
    function aplicar(l, a, b, devolver) {
      [a, b] = [cl(a, 0, M.dur), cl(b, 0, M.dur)]; if (b >= M.dur - 60 / M.bpm) b = M.dur; const id = l.f.id, N = copia();
      if (devolver) { N[id].cortes = menos(N[id].cortes, a, b); if (JSON.stringify(N) !== JSON.stringify(E)) mudar(N, T.devolveu(nome(l.f))); return; }
      const antes = new Set(sozinhos(M, E).map((x) => x.n)); N[id].cortes = juntar([...N[id].cortes, [a, b]]);
      const ruins = sozinhos(M, N).filter((x) => !antes.has(x.n)); let fica = null;
      if (ruins.length) { ruins.forEach(({ n }) => { N[id].cortes = menos(N[id].cortes, bs(M)[n], bs(M)[n + 1]); }); E[id].cortes.forEach((c) => N[id].cortes.push([...c])); N[id].cortes = juntar(N[id].cortes); fica = [bs(M)[ruins[0].n], bs(M)[ruins.at(-1).n + 1]]; }
      if (JSON.stringify(N) === JSON.stringify(E)) { if (ruins.length) recado(T.sozinho(nome(ruins[0].f))); return; }
      mudar(N, fica ? T.sobrou(nome(ruins[0].f), rel(fica[0]), rel(fica[1])) : T.tirou(nome(l.f), rel(a), rel(b)));
    }
    const corteEm = (l, t) => E[l.f.id].cortes.find(([a, b]) => t >= a && t < b);
    let gesto = null;
    const caixa = $('.tm-acoes'), corpo = $('.tm-corpo');
    function porAcoes() {                                             // o botão fica logo acima do trecho escolhido
      const { l, a, b, dev } = escolhido; mostrarEscolha(l, a, b, dev); caixa.hidden = false; const o = l.onda.getBoundingClientRect(), c = corpo.getBoundingClientRect(), f = $('.tm-faixas').getBoundingClientRect(); if (o.bottom < f.top + 8 || o.top > f.bottom - 8) { caixa.hidden = true; return; }
      const [x, y] = vista, meio = o.left - c.left + (cl((a + b) / 2, x, y) - x) / (y - x) * o.width, m = caixa.offsetWidth / 2; caixa.style.left = `${cl(meio, m + 12, c.width - m - 12)}px`; caixa.style.top = `${o.top - c.top - caixa.offsetHeight - 10}px`;
    }
    function escolher(l, a, b, dev) {
      if (escolhido && escolhido.l !== l) largar(); escolhido = { l, a, b, dev }; l.esc.classList.add('fixa'); caixa.classList.toggle('devolve', dev); caixa.firstElementChild.textContent = T.vai(rel(a), rel(b)); acao('apagar').innerHTML = `${svg(dev ? IC.orig : IC.lixo)}${dev ? T.devolver : T.apagar}`; porAcoes(); recado(dev ? T.eraCorte(nome(l.f)) : T.escolheu(nome(l.f)), true);
    }
    function largar() { if (!escolhido) return; const { l } = escolhido; escolhido = null; l.esc.hidden = true; l.esc.classList.remove('fixa'); caixa.hidden = true; recado(dica); }
    acao('largar').onclick = largar; acao('apagar').onclick = () => { const x = escolhido; if (!x) return; largar(); aplicar(x.l, x.a, x.b, x.dev); x.l.onda.focus({ preventScroll: true }); if (!x.dev) try { localStorage.setItem('timeline-mix:sabe', 1); } catch { /* sem gaveta */ } };
    $('.tm-faixas').addEventListener('scroll', () => { if (escolhido) porAcoes(); }, { passive: true });
    D.addEventListener('keydown', (e) => { if (!escolhido || e.target.closest('button, input')) return; if (['Enter', 'Delete', 'Backspace'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); acao('apagar').click(); } else if (e.key.startsWith('Arrow')) largar(); }, true);
    const mostrarEscolha = (l, a, b, dev) => { const [x, y] = vista, w = y - x; a = cl(a, x, y); b = cl(b, x, y); l.esc.hidden = false; l.esc.classList.toggle('devolve', !!dev); l.esc.style.left = `${(a - x) / w * 100}%`; l.esc.style.width = `${(b - a) / w * 100}%`; };
    linhas.forEach((l) => {
      const o = l.onda, tempo = (x) => { const r = o.getBoundingClientRect(); return cl(vista[0] + (x - r.left) / r.width * (vista[1] - vista[0]), vista[0], vista[1]); };
      const faixa = (g) => { let [a, b] = [Math.min(g.t, g.fim), Math.max(g.t, g.fim)]; const u = passo(); if (u) { const i = Math.floor(iDe(a) / u + .3); b = tDe(Math.max(i + 1, Math.ceil(iDe(b) / u - .3)) * u); a = tDe(i * u); } return [cl(a, 0, M.dur), cl(b, 0, M.dur)]; };
      const ponta = (x) => { if (escolhido?.l !== l) return ''; const r = o.getBoundingClientRect(), d = (t) => Math.abs(x - r.left - (t - vista[0]) / (vista[1] - vista[0]) * r.width), p = d(escolhido.a), q = d(escolhido.b); return Math.min(p, q) > (mouse ? 12 : 24) ? '' : p < q ? 'a' : 'b'; };
      o.addEventListener('pointerdown', (e) => { if (e.button || gesto) return; $('.tm-mostra')?.remove(); const t = tempo(e.clientX), p = ponta(e.clientX);
        if (p) { const x = escolhido; gesto = { l, id: e.pointerId, t: p === 'a' ? x.b : x.a, fim: p === 'a' ? x.a : x.b, dev: x.dev, anda: true }; o.setPointerCapture(e.pointerId); caixa.hidden = true; return; } gesto = { l, id: e.pointerId, x: e.clientX, y: e.clientY, t, fim: t, dev: !!corteEm(l, t) }; });
      o.addEventListener('pointermove', (e) => {
        const g = gesto; if (!g && mouse) o.classList.toggle('puxa', !!ponta(e.clientX)); if (!g || g.l !== l || g.id !== e.pointerId) return;
        if (!g.anda) { if (Math.abs(e.clientX - g.x) < 6 || Math.abs(e.clientX - g.x) < Math.abs(e.clientY - g.y)) return; g.anda = true; largar(); o.setPointerCapture(e.pointerId); }
        g.fim = tempo(e.clientX); const [a, b] = faixa(g); mostrarEscolha(l, a, b, g.dev);
      });
      const soltar = (e, vale) => { const g = gesto; if (!g || g.id !== e.pointerId) return; gesto = null; g.l.esc.hidden = true; if (!vale) return largar(); if (g.anda) { const [a, b] = faixa(g); escolher(l, a, b, g.dev); } else { const c = corteEm(l, g.t); if (c) escolher(l, c[0], c[1], true); else { largar(); ir(g.t); } } l.cur = g.fim; rotulo(l); };
      o.addEventListener('pointerup', (e) => soltar(e, true)); o.addEventListener('pointercancel', (e) => soltar(e, false));
      // teclado: a seta anda, com Shift escolhe, Enter tira ou devolve
      const rotulo = (x) => { const t = x.cur ?? pos; x.onda.setAttribute('aria-valuenow', Math.round(t)); x.onda.setAttribute('aria-valuetext', T.onda(nome(x.f), rel(t), corteEm(x, t))); };
      l.rotulo = () => rotulo(l); o.setAttribute('aria-label', nome(l.f)); rotulo(l);
      const grade = (t) => { const u = passo() || 1; return tDe(Math.round(iDe(t) / u) * u); }, anda = (t, n) => tDe(cl(iDe(t) + n, 0, bs(M).length - 2));
      const cursor = () => { const a = Math.min(l.cur, l.anc ?? l.cur), u = passo() || 1, b = l.anc == null || l.anc === l.cur ? anda(l.cur, u) : Math.max(l.cur, l.anc); mostrarEscolha(l, a, Math.min(b, M.dur), !!corteEm(l, a + .01)); return [a, b]; };
      o.addEventListener('focus', () => { if (!o.matches(':focus-visible')) return; l.cur = grade(cl(pos, vista[0], vista[1] - .4)); l.anc = null; cursor(); rotulo(l); recado(T.ajuda); });
      o.addEventListener('blur', () => { if (escolhido?.l !== l) l.esc.hidden = true; l.anc = null; });
      o.addEventListener('keydown', (e) => {
        const u = passo() || 1, d = { ArrowRight: u, ArrowLeft: -u, PageDown: M.compasso, PageUp: -M.compasso }[e.key];
        if (d) { e.preventDefault(); l.cur ??= grade(pos); if (e.shiftKey) l.anc ??= l.cur; else l.anc = null; l.cur = grade(anda(l.cur, d)); if (l.cur < vista[0] - .01 || l.cur >= vista[1] - .01) { pos = l.cur; agora(); } cursor(); rotulo(l); }
        else if (['Enter', 'Delete', 'Backspace'].includes(e.key)) { e.preventDefault(); l.cur ??= grade(pos); const [a, b] = cursor(), c = corteEm(l, a + .01); if (c && l.anc == null) aplicar(l, c[0], c[1], true); else aplicar(l, a, b, !!c); l.anc = null; cursor(); rotulo(l); }
      });
      l.liga.addEventListener('click', () => {
        const id = l.f.id, N = copia(), e = N[id]; e.on = !e.on; const antes = new Set(sozinhos(M, E).map((x) => x.n)), ruins = sozinhos(M, N).filter((x) => !antes.has(x.n));
        if (!ruins.length) return mudar(N, e.on ? T.ligou(nome(l.f)) : T.desligou(nome(l.f)));
        const B = bs(M), fica = juntar(ruins.map(({ n }) => [B[n], B[n + 1]])); if (e.on) fica.forEach((c) => e.cortes.push(c)); else { e.on = true; let c = [[0, M.dur]]; fica.forEach(([a, b]) => { c = menos(c, a, b); }); e.cortes.push(...c); } e.cortes = juntar(e.cortes);
        const vale = (X) => M.faixas.some((f, i) => f.id === id && B.slice(0, -1).some((b, n) => M.faixas[i].toca[n] === '1' && X[id].on && !cortadoEm(X[id].cortes, (b + B[n + 1]) / 2) && !(N[id].on && !cortadoEm(N[id].cortes, (b + B[n + 1]) / 2))));
        if (sozinhos(M, N).some((x) => !antes.has(x.n)) || E[id].on && !vale(E)) {      // nada mais para tirar: volta inteiro, ou explica
          if (E[id].on && E[id].cortes.length) { const V = copia(); V[id].cortes = []; return mudar(V, T.ligou(nome(l.f))); }
          recado(T.sozinho(nome(ruins[0].f))); l.el.classList.remove('nega'); void l.el.offsetWidth; l.el.classList.add('nega'); return;
        }
        mudar(N, E[id].on ? T.meio(nome(l.f), fica.map(([a, b]) => [rel(a), rel(Math.max(b, a + 1))])) : T.ligou(nome(l.f)));
      });
      l.so?.addEventListener('click', () => { const id = l.f.id; if (!so.delete(id)) so.add(id); mostrar(); const n = M.faixas.filter((f) => so.has(f.id)).map(nome); recado(n.length ? T.soloOn(new Intl.ListFormat(lg === 'pt' ? 'pt-BR' : 'en').format(n), n.length) : T.soloOff, n.length > 0); });
    });

    // ---------- botões
    $('.tm-play').onclick = () => tocando || esperando ? pausar() : tocar();
    $('.tm-partes').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const t = M.partes[b.dataset.i].t; if (perto) { largar(); vista = limites(+b.dataset.i); pintar(); } pos = t; tocar(t); };
    acao('desfazer').onclick = () => { if (!H.length) return; E = JSON.parse(H.pop()); mostrar(); recado(T.desfez); };
    acao('original').onclick = () => mudar(novo(M), T.voltou);
    acao('perto').onclick = (e) => { largar(); perto = !perto; e.currentTarget.setAttribute('aria-pressed', perto); const i = Math.max(0, parteEm(pos)); vista = perto ? limites(i) : [0, ate()]; pintar(); agora(); recado(perto ? T.parte(M.partes[i][lg]) : T.toda); };
    D.addEventListener('keydown', (e) => {
      if (e.target.closest('.tm-folha')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); acao('desfazer').click(); }
      else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); $('.tm-play').click(); }
    });

    // ---------- levar a mix: aqui aparece o preço. Avulsa abre o pagamento do Stripe; quem assina baixa direto; o tempo do vídeo é da assinatura
    $('.tm-exportar').onclick = () => {
      pausar(); const F = document.createElement('dialog'); F.className = 'tm-folha'; const cenas = modo === 'cenas', sem = M.faixas.filter((f) => !E[f.id].on).map((f) => nome(f).toLowerCase()), nc = M.faixas.filter((f) => E[f.id].on).reduce((s, f) => s + E[f.id].cortes.length, 0), ini = comeco(M, E), tr = trechos(M, E), fim = cenas ? ate() : fimDe(tr), l = [];
      const mexeu = cenas || !tr.every((x) => x.k === `${x.p}-${M.tem[x.p]}`), v = op.preco(mexeu), dele = () => !!op.assinante?.(); if (cenas) l.push(filme.cortes.length ? T.eCenas : T.eTam); if (sem.length) l.push(T.cSem(new Intl.ListFormat(lg === 'pt' ? 'pt-BR' : 'en').format(sem))); if (nc) l.push(T.cCortes(nc)); if (!mexeu) l.push(T.cIgual); if (ini > .01 && !cenas) l.push(T.cComeca(rel(ini))); if (so.size) l.push(T.cSolo);
      F.setAttribute('aria-label', mexeu ? T.cTitulo : T.cOrig); F.innerHTML = `<h3>${mexeu ? T.cTitulo : T.cOrig}</h3><p class="tm-qual">${M[lg]}, ${rel(cenas ? fim : fim - ini)}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul><p>${cenas ? T.cVemV : mexeu ? T.cVem : T.cVemO}</p><p class="tm-erro" role="alert" hidden></p><div><button class="tm-fazer" type="button"></button><button class="tm-outra" type="button">${T.cVolta}</button></div><p class="tm-nota"></p>`;
      D.append(F); F.showModal(); const f = F.querySelector('.tm-fazer'), nota = F.querySelector('.tm-nota'), erro = (m) => { const e = F.querySelector('.tm-erro'); e.textContent = m || ''; e.hidden = !m; }, rotulo = () => { f.textContent = dele() ? T.cBaixa : cenas ? T.cAssina : T.cPaga(v); nota.textContent = dele() ? '' : cenas ? T.cNotaV : T.cNota; }, livre = () => { f.removeAttribute('aria-busy'); rotulo(); }; rotulo();
      const chegou = () => { if (!f.isConnected) return removeEventListener('storage', chegou); if (f.getAttribute('aria-busy') !== 'true' && f.tagName === 'BUTTON') { erro(); rotulo(); } }; addEventListener('storage', chegou);      // assinou na outra aba: o botão daqui já muda
      const sair = () => { if (F.dataset.url) setTimeout((u) => URL.revokeObjectURL(u), 60000, F.dataset.url); removeEventListener('storage', chegou); F.close(); F.remove(); $('.tm-exportar').focus(); }; F.querySelector('.tm-outra').onclick = sair; F.addEventListener('cancel', (e) => { e.preventDefault(); e.stopPropagation(); sair(); }); F.addEventListener('click', (e) => { if (e.target === F) sair(); });
      f.onclick = async () => {
        if (f.getAttribute('aria-busy') === 'true') return; erro(); if (!dele() && cenas) return op.assinar(); f.setAttribute('aria-busy', 'true');
        try {
          if (!dele()) { f.textContent = T.cIndo; await op.comprar(mexeu ? letras(M, E) : ''); return livre(); }
          f.textContent = `${T.cFaz}…`; const g = await op.baixar(mexeu ? letras(M, E) : ''); let url = g.url, arq = g.nome;
          if (cenas) { const X = M, r = await fetch(g.url); if (!r.ok) throw new Error(r.status); url = F.dataset.url = URL.createObjectURL(await noTempo(r, X, (c) => { if (f.isConnected) f.textContent = `${T.cFaz}… ${Math.round(c * 100)}%`; })); arq = `${M.en} - ${T.cArq} - Timeline.wav`; }
          if (!f.isConnected) return; const a = document.createElement('a'); a.className = 'tm-fazer'; a.href = url; a.download = arq; a.textContent = T.cBaixa; f.replaceWith(a); a.focus(); a.click();
        } catch (e) { console.error(e); if (!f.isConnected) return; livre(); erro(e.message === 'assinatura' ? T.cSemAss : e.message === 'limite' ? T.cLimite : dele() ? T.cErroB : T.cErro); }
      };
    };

    // ---------- o vídeo da pessoa: fica no aparelho; daqui só saem os tempos dos cortes
    const tela = $('video'), fila = $('.tm-cenas');
    function usar(k) {                                                // troca entre "como era" e "no tempo das cenas", no mesmo ponto do vídeo
      if (k === modo) return; const ia = tocando, p = onde(); if (ia) pausar(); ver[modo] = { M, E, H }; const de = E; modo = k; ({ M, E, H } = ver[k]); fluxo = null;
      const N = copia(); M.faixas.forEach((f) => { N[f.id].on = de[f.id].on; }); if (!sozinhos(M, N).length) E = N;
      linhas.forEach((l) => { l.f = M.faixas.find((f) => f.id === l.f.id); l.cur = l.anc = null; }); regua(); pos = cl(p, 0, ate() - .05); mostrar(); if (ia) tocar(pos);
    }
    function regua() { if (perto) acao('perto').click(); vista = [0, ate()]; $('.tm-tempo > span:last-child').textContent = rel(ate()); linhas.forEach((l) => l.onda.setAttribute('aria-valuemax', Math.floor(ate()))); if (filme) { fila.setAttribute('aria-valuemax', Math.floor(ate())); const b = bs(M); filme.cortes.forEach((c) => { c.bate = b.some((x) => Math.abs(x - c.t) <= .06); }); } }
    function semVideo() { if (!filme) return; pausar(); filme.vale = false; if (modo === 'cenas') usar('solta'); delete ver.cenas; URL.revokeObjectURL(filme.url); tela.removeAttribute('src'); tela.load(); filme = null; D.classList.remove('com-video', 'em-pe'); $('.tm-filme').hidden = $('.tm-fila').hidden = true; pos = 0; regua(); mostrar(); }
    async function comVideo(arq) {
      semVideo(); pausar(); const F = filme = { arq, url: URL.createObjectURL(arq), dur: M.dur, cortes: [], cenas: [], vale: true, passo: 'procura', c: 0, erro: '' }, C = window.TimelineCenas;
      const P = $('.tm-painel'), escreve = (h, p, b = '') => { P.innerHTML = `<h3>${h}</h3>${p ? `<p>${p}</p>` : ''}${b}`; };
      const vir = (x) => String(+x.toFixed(1)).replace('.', lg === 'pt' ? ',' : '.'), bpmTxt = () => T.vBpm(vir(MO.bpm), vir(F.bpm));
      F.painel = () => {
        const n = F.cortes.length;
        if (F.passo === 'procura') return escreve(`${T.vProcura}… <span class="tm-pc"></span>`, T.vFica);
        if (F.passo === 'pronto') { const m = C.medir(F.cortes, bs(M), M.partes); escreve(n ? T.vPronto : T.vTamOk, n ? (modo === 'cenas' ? `${T.vBate(F.depois, n)} ${T.vAntes(F.antes)}` : T.vBate(m.batida, n)) + (modo === 'cenas' ? ` ${bpmTxt()}` : '') : modo === 'cenas' ? bpmTxt() : '', `<div class="tm-dois" role="group"><button type="button" data-v="solta" aria-pressed="${modo === 'solta'}">${T.vEra}</button><button type="button" data-v="cenas" aria-pressed="${modo === 'cenas'}">${n ? T.vNovo : T.vNovoTam}</button></div>`); if (modo === 'solta') P.querySelector('h3').textContent = T.vEra; return; }
        const monta = F.passo === 'monta'; escreve(n ? T.vAchou(n) : T.vSem, F.erro || (n ? `${T.vBate(F.antes, n)} ${T.vPorQ}` : T.vSemQ), `<button class="tm-fazer" type="button" ${pronto ? '' : 'disabled'} ${monta ? 'aria-busy="true"' : ''}>${monta ? T.vMonta + '…' : n ? T.vPor : T.vTam}</button>`);
      };
      F.pintar = () => { const [a, b] = vista; fila.firstElementChild.innerHTML = F.cenas.map((c, i) => { const x = cl((c.de - a) / (b - a), 0, 1) * 100, y = cl((c.ate - a) / (b - a), 0, 1) * 100; return y > x ? `<i class="${i && F.cortes[i - 1].bate ? 'bate' : ''}" style="left:${x}%;width:${y - x}%"><s style="background-image:url(${c.foto})"></s></i>` : ''; }).join(''); };
      F.seguir = () => {                                              // a imagem corre atrás do som, nunca o contrário
        if (!F.aberto) return; const alvo = cl(pos, 0, F.dur - .04), d = tela.currentTime - alvo; fila.setAttribute('aria-valuenow', Math.round(pos)); fila.setAttribute('aria-valuetext', rel(pos));
        if (tocando) { if (tela.paused) { tela.currentTime = alvo; tela.play().catch(() => {}); } else if (Math.abs(d) > .25 && !tela.seeking) tela.currentTime = alvo + .03; else tela.playbackRate = Math.abs(d) > .03 ? cl(1 - d, .85, 1.15) : 1; }
        else { if (!tela.paused) tela.pause(); if (Math.abs(d) > .02 && !tela.seeking) tela.currentTime = alvo; }
      };
      tela.onseeked = () => { if (!tocando && F.vale) F.seguir(); };
      D.classList.add('com-video'); $('.tm-filme').hidden = $('.tm-fila').hidden = false; F.painel(); fila.firstElementChild.innerHTML = ''; tela.src = F.url;
      try {
        await new Promise((ok, no) => { tela.onloadeddata = ok; tela.onerror = no; setTimeout(no, 20000); }); if (!F.vale || !vivo) return; if (!tela.videoWidth) throw 0;
        if (!(tela.duration >= 6 && tela.duration <= 180)) { semVideo(); recado(T.vDur); return; }
        F.dur = tela.duration; F.aberto = true; D.style.setProperty('--prop', tela.videoWidth / tela.videoHeight); D.classList.toggle('em-pe', tela.videoWidth < tela.videoHeight); pos = 0; regua(); mostrar();
        const s = proj?.video && Math.abs(proj.video.dur - F.dur) < .2 ? proj.video : null, r = await C.cortes(F.url, (c) => { const x = P.querySelector('.tm-pc'); if (x) x.textContent = `${Math.round(c * 100)}%`; }, () => F.vale && vivo, $('.tm-tela')); if (!r) return;
        F.cortes = s ? s.cortes.map((c) => ({ ...c })) : r.cortes; F.cenas = r.cenas; F.passo = 'achou'; F.antes = C.medir(F.cortes, bs(MO), MO.partes).batida; regua(); mostrar(); F.painel(); if (s?.arranjo) await montar(s.arranjo);
      } catch (e) { if (!F.vale || !vivo) return; console.error(e); semVideo(); recado(T.vRuim); }
    }
    async function montar(salvo) {
      const F = filme, C = window.TimelineCenas; if (!F || F.passo !== 'achou' || !pronto) return; F.passo = 'monta'; F.erro = ''; F.painel();
      try {
        const p = salvo || C.planejar(MO, F.dur, F.cortes); if (!p) throw new Error('sem plano'); F.pedido = { voltas: p.voltas, partes: p.partes }; const X = arranjar(MO, F.dur, p), N = salvo?.mix ? JSON.parse(JSON.stringify(salvo.mix)) : copia(); if (!salvo?.mix) X.faixas.forEach((f) => { N[f.id].cortes = juntar(C.levar(p.voltas, N[f.id].cortes)); }); sozinhos(X, N).forEach(({ n }) => X.faixas.forEach((f) => { N[f.id].cortes = menos(N[f.id].cortes, bs(X)[n], bs(X)[n + 1]); }));
        ver.cenas = { M: X, E: N, H: [] }; F.bpm = p.bpm; F.passo = 'pronto'; usar('cenas'); F.depois = C.medir(F.cortes, bs(X), X.partes).batida; F.painel(); if (salvo) { if (salvo.mix) { E = N; mostrar(); } if (salvo.modo === 'solta') { usar('solta'); F.painel(); } return; } tocar(0); marcar();
      } catch (e) { if (!F.vale || !vivo) return; console.error(e); F.passo = 'achou'; F.erro = T.vErro; F.painel(); }
    }
    if (acao('video')) acao('video').onclick = () => $('.tm-arq').click(); if ($('.tm-arq')) $('.tm-arq').onchange = (e) => { const a = e.target.files[0]; e.target.value = ''; if (a) comVideo(a); };
    acao('semVideo').onclick = () => { semVideo(); acao('video').focus(); }; tela.onclick = () => $('.tm-play').click();
    $('.tm-painel').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (!b.dataset.v) { montar(); return; } usar(b.dataset.v); filme.painel(); $(`[data-v="${b.dataset.v}"]`).focus(); };
    const pular = (t) => { ir(t); if (perto) agora(); };
    fila.onclick = (e) => { const r = fila.getBoundingClientRect(), t = vista[0] + (e.clientX - r.left) / r.width * (vista[1] - vista[0]), c = filme.cenas.findLast((x) => x.de <= t); pular(c ? c.de : t); };
    fila.onkeydown = (e) => { const l = [0, ...filme.cortes.map((c) => c.t)], t = { ArrowRight: l.find((x) => x > pos + .05), ArrowLeft: l.findLast((x) => x < pos - .05), Home: 0 }[e.key]; if (t != null) { e.preventDefault(); pular(t); } };

    // ---------- abre, mede, fecha
    const ro = new ResizeObserver(() => { pintar(); agora(); }); linhas.forEach((l) => ro.observe(l.onda));
    function fechar() { if (!vivo) return; const falta = espera ? guardar() : salvando; vivo = false; calar(); clearInterval(relogio); vez++; fluxo = null; obreiro?.terminate(); cancelAnimationFrame(quadro); fios?.fim(); clearTimeout(volta); clearTimeout(ocio); ro.disconnect(); if (filme) { filme.vale = false; tela.pause(); tela.removeAttribute('src'); URL.revokeObjectURL(filme.url); } setTimeout(() => ac.close(), 60); crus.clear(); abertos.clear(); D.close(); D.remove(); document.documentElement.classList.remove('tm-aberta'); aberta = null; tinha?.focus?.(); Promise.resolve(falta).then(() => document.dispatchEvent(new CustomEvent('timeline-mix:fechar', { detail: { musica: op.musica } }))); }
    D.addEventListener('cancel', (e) => { if (e.target !== D) return; e.preventDefault(); if (escolhido) largar(); else fechar(); }); acao('fechar').onclick = fechar; D.addEventListener('click', (e) => { if (e.target === D) fechar(); });
    aberta = { fechar, teste: { tocarDe: tocar, pausar, get M() { return M; }, estado: () => E, sozinhos: () => sozinhos(M, E), tocando: () => tocando, pos: () => onde(), ac, mestre, abertos, crus, mix: () => letras(M, E), plano: () => trs, ultima: () => ultima, filme: () => filme, tela, usar, comVideo, noTempo, retrato, modo: () => modo } };
    document.documentElement.classList.add('tm-aberta'); D.showModal(); mostrar(); carregar(); if (op.video) comVideo(op.video); return aberta;
  }
  window.TimelineMix = { abrir, regras: { juntar, menos, sozinhos, comeco, novo, letras, trechos, arranjar } };
})();
