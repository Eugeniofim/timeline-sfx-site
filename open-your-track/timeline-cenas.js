/* Timeline · cenas (27/12/2026): acha os cortes do vídeo no próprio aparelho e escolhe onde cada parte da música entra.
   O vídeo não sai daqui. Daqui saem só números: em que segundo da música e do vídeo cada marca cai. */
(() => {
  // ---------- achar os cortes: passa o filme depressa olhando os quadros e, onde mudou de vez, procura o quadro exato
  async function cortes(url, avisar = () => {}, vivo = () => true, casa = document.body) {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; casa.append(v); v.src = url;
    try {
      await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('video')); setTimeout(() => no(new Error('video')), 20000); });
      const D = v.duration; if (!isFinite(D) || !v.videoWidth) throw new Error('video');
      const W = 32, H = 18, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), z = c.getContext('2d', { willReadFrequently: true }), fotos = [], lf = Math.min(214, Math.round(120 * v.videoWidth / v.videoHeight));
      const ver = (t, img = v) => { z.drawImage(img, 0, 0, W, H); const p = z.getImageData(0, 0, W, H).data, h = new Float32Array(48); for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) h[k * 16 + (p[i + k] >> 4)]++; return { t, p, h }; };
      const foto = (t, img = v) => { if (fotos.length && t - fotos.at(-1).t < Math.max(.25, D / 300)) return; const g = Object.assign(document.createElement('canvas'), { width: lf, height: 120 }); g.getContext('2d').drawImage(img, 0, 0, lf, 120); fotos.push({ t, g }); };
      const ir = (t) => new Promise((ok) => { let foi = 0; const f = (e) => { if (!foi++) ok(!!e); }; v.onseeked = f; setTimeout(f, 6000); v.currentTime = Math.min(D - .02, Math.max(0, t)); });
      const olhar = async (t) => { const chegou = await ir(t); return chegou ? ver(t) : null; };      // aparelho lento: espera o quadro chegar de verdade; se não veio, não inventa
      const dif = (a, b) => { let s = 0, h = 0; for (let i = 0; i < a.p.length; i += 4) s += Math.abs(a.p[i] - b.p[i]) + Math.abs(a.p[i + 1] - b.p[i + 1]) + Math.abs(a.p[i + 2] - b.p[i + 2]); for (let i = 0; i < 48; i++) h += Math.abs(a.h[i] - b.h[i]); return .5 * s / (W * H * 765) * 2.2 + .5 * h / (W * H * 6); };
      const A = [ver(0)]; foto(0);
      if (v.requestVideoFrameCallback) await new Promise((ok) => {    // depressa: o navegador entrega os quadros em fila
        const pressa = D > 70 ? 6 : Math.min(4, Math.max(2, D / 7)); let ult = performance.now(), fim = false, tropeco = -9, quedas = 0; const sair = () => { if (!fim) { fim = true; clearInterval(vigia); v.pause(); ok(); } }, vigia = setInterval(() => { if (!vivo() || v.ended || performance.now() - ult > (A.length > 1 ? 1200 : 4000)) sair(); }, 150);
        const q = (_, m) => { if (fim) return; let t = m?.mediaTime ?? 0, img = v; if (window.VideoFrame) try { img = new VideoFrame(v); t = img.timestamp / 1e6; } catch { img = v; }      // o quadro e a hora dele, juntos
          if (img !== v && t === visto) { img.close(); return prox(); } visto = t; ult = performance.now();
          if (t - A.at(-1).t > .4 && v.playbackRate > 1) { const aqui = A.at(-1).t; if (aqui - tropeco < 2.5) { v.playbackRate = Math.max(1, v.playbackRate / 2); quedas++; } tropeco = aqui; v.currentTime = A.at(-1).t; if (img !== v) img.close(); return prox(); }      // perdeu quadros: volta; perdeu de novo no mesmo lugar: passa mais devagar
          if (quedas === 1 && v.playbackRate < pressa && t - tropeco > 5) v.playbackRate = pressa;
          if (t > A.at(-1).t + .001) { A.push(ver(t, img)); foto(t, img); avisar(t / D * .85); } if (img !== v) img.close(); if (t > D - .06) sair(); else prox(); };
        const prox = () => window.VideoFrame ? setTimeout(q, 8) : v.requestVideoFrameCallback(q); let visto = -1; prox(); v.playbackRate = pressa; v.play().catch(sair);
      });
      if (!vivo()) return null; v.pause(); v.playbackRate = 1;
      const passo = D > 90 ? .4 : .25; for (let t = A.at(-1).t + passo; t < D - .05; t += passo) { if (!vivo()) return null; const x = await olhar(t); if (!x) continue; A.push(x); foto(t); avisar(t / D * .85); }      // o que faltou, um a um
      const d = A.slice(1).map((x, i) => dif(A[i], x)), med = [...d].sort((a, b) => a - b)[d.length >> 1], piso = Math.max(.09, med * 2.2), achados = [];
      const cand = d.map((x, i) => i).filter((i) => d[i] >= piso && Math.min(d[i - 1] ?? 0, d[i + 1] ?? 0) <= d[i] * .5).sort((x, y) => d[y] - d[x]), t0 = performance.now();      // chuvisco, câmera correndo: tudo muda o tempo todo, não é corte
      for (let k = 0; k < cand.length; k++) {                         // os mais fortes primeiro; vídeo pesado para em 25 s e fica com o meio do intervalo (erro de até um quadro)
        const i = cand[k]; let a = A[i], b = A[i + 1], f = d[i]; if (!vivo()) return null;
        while (b.t - a.t > .03 && performance.now() - t0 < 25000) { const m = await olhar((a.t + b.t) / 2); if (!m) break; if (dif(a, m) > dif(m, b)) b = m; else a = m; f = dif(a, b); }
        if (f > .07 && f > d[i] * .5) achados.push({ t: b.t - a.t > .045 ? (a.t + b.t) / 2 : b.t, f: Math.min(1, .45 + f * 2) }); avisar(.85 + k / cand.length * .15);
      }
      achados.sort((x, y) => x.t - y.t); for (let i = achados.length - 1; i >= 0; i--) if (achados[i].t < .3 || achados[i].t > D - .2 || (i && achados[i].t - achados[i - 1].t < .25 && achados[i].f <= achados[i - 1].f) || (achados[i + 1] && achados[i + 1].t - achados[i].t < .25)) achados.splice(i, 1);
      const ini = [0, ...achados.map((x) => x.t)], cenas = ini.map((x, i) => { const ate = ini[i + 1] ?? D, alvo = x + (ate - x) * .4, f = fotos.reduce((m, y) => { const fora = y.t < x || y.t >= ate; return Math.abs(y.t - alvo) + (fora ? 99 : 0) < m.d ? { d: Math.abs(y.t - alvo) + (fora ? 99 : 0), y } : m; }, { d: Infinity }).y; return { de: x, ate, foto: f.g.toDataURL('image/jpeg', .72) }; });
      avisar(1); return { dur: D, cortes: achados, cenas };
    } finally { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }
  }

  // ---------- pôr no tempo das cenas
  // M = a música (partes, batidas, fim); V = duração do vídeo; C = cortes. UM andamento para a música toda, até 5 BPM para cada lado (regra dele, 27/12).
  // Procura três coisas juntas: o andamento, o instante em que a música entra e que compassos inteiros tocam, para as viradas caírem nos cortes.
  const PERTO = .06, TETO = 5;                                      // até um quadro e meio de diferença, o olho vê junto
  function planejar(M, V, C) {
    const B0 = 60 / M.bpm * M.compasso, tot = Math.round(M.fim / B0), P = M.partes.map((p, i) => ({ i, c: Math.round(p.t / B0) })), ini = new Set(P.map((p) => p.c)), ult = P.at(-1).c, POUSOS = [...P.map((p) => ({ c: p.c, a: 0 })), ...Array.from({ length: Math.max(0, tot - ult - 1) }, (_, i) => ({ c: ult + 1 + i, a: (i + 1) % 2 ? 2.2 : 1 }))];      // onde um salto pode cair: começo de parte; só o final aceita entrar no meio, para caber em vídeo curto
    const sons = Array.from({ length: tot }, (_, c) => M.faixas.filter((f) => f.companhia).map((f) => f.toca[c * M.compasso + 1] === '1')), MU = sons.map((a) => sons.map((b) => a.filter((x, i) => x !== b[i]).length)), CO = sons.map((a) => a.filter(Boolean).length), PD = sons.map((_, c) => P.findLast((y) => y.c <= c).c), muda = (a, b) => MU[a][b], conta = (c) => CO[c];
    // 1) andamento e entrada: quantos cortes caem na batida, e quantos no começo de um compasso
    const L = [];
    for (let k = -TETO * 10; k <= TETO * 10; k++) for (let e = 0; e <= 110; e++) {
      const bpm = M.bpm + k / 10, q = 60 / bpm, B = q * M.compasso, o = e * .02; let v = -.12 * Math.abs(k / 10) - (e ? .35 + .5 * o : 0);
      for (const c of C) { if (c.t < o - PERTO) continue; const x = c.t - o, db = Math.abs(x - Math.round(x / B) * B), dq = Math.abs(x - Math.round(x / q) * q); if (dq <= PERTO) v += c.f * (db <= PERTO ? 1.6 : 1) * (1 - .25 * dq / PERTO); }
      if (e && C.some((c) => Math.abs(c.t - o) <= PERTO)) v += .5;   // entrar junto com uma cena
      for (let N = Math.max(2, Math.ceil((V - 2.8 - o) / B)); o + N * B <= V - .7; N++) { const f = o + N * B; L.push({ v: v + (C.some((c) => Math.abs(c.t - f) <= PERTO) ? 1.4 : 0), bpm, B, o, N }); }
    }
    if (!L.length) return null; L.sort((a, b) => b.v - a.v); const casas = new Map(); for (const x of L) { const k = `${Math.round(x.bpm)} ${Math.round(x.o * 5)} ${x.N}`; if (!casas.has(k)) { casas.set(k, x); if (casas.size >= 36) break; } }
    // 2) os compassos: começa no começo, termina no fim; no meio pode saltar de parte, de preferência em cima de um corte
    let melhor = null;
    for (const x of casas.values()) {
      let T = new Map([[0, { v: 0, de: null, c: 0 }]]); 
      for (let k = 1; k < x.N; k++) {
        const t = x.o + k * x.B, d = Math.min(9, ...C.map((c) => Math.abs(c.t - t))), virada = (m) => !m ? 0 : d <= PERTO ? .75 * Math.min(3, m) : d < .6 ? -.3 * Math.min(3, m) : -.06 * m, N = new Map();
        const por = (c, v, de) => { const u = N.get(c); if (!u || v > u.v) N.set(c, { v, de, c }); };
        for (const s of T.values()) {
          if (s.c + 1 < tot) por(s.c + 1, s.v + virada(muda(s.c, s.c + 1)), s);
          const p = PD[s.c], dentro = s.c + 1 - p, custo = dentro % 4 === 0 ? .9 : dentro % 2 === 0 ? 1.7 : 4.2;
          for (const y of POUSOS) if (y.c !== s.c + 1) por(y.c, s.v - custo - y.a - (y.c <= s.c ? .8 : 0) - (y.c === p ? .5 : 0) + virada(muda(s.c, y.c)) + (t < V * .8 ? .22 * (conta(y.c) - conta(s.c)) : 0) - .1 * Math.abs(y.c / tot - k / x.N) * 4, s);
        } T = N;
      }
      const f = T.get(tot - 1); if (f && (!melhor || f.v + x.v > melhor.v)) melhor = { v: f.v + x.v, x, f };
    }
    if (!melhor) return null; const { x } = melhor, l = []; for (let s = melhor.f; s; s = s.de) l.unshift(s.c);
    const voltas = [], partes = []; let a = 0; for (let k = 1; k <= l.length; k++) if (k === l.length || l[k] !== l[k - 1] + 1) { voltas.push([[l[a] * B0, x.o + a * x.B], [(l[k - 1] + 1) * B0, x.o + k * x.B]]); a = k; }
    l.forEach((c, k) => { if (ini.has(c) || !k || l[k - 1] !== c - 1) partes.push({ i: P.findLast((p) => p.c <= c).i, t: +(x.o + k * x.B).toFixed(4) }); });
    return { dur: V, voltas, partes, bpm: +x.bpm.toFixed(1), entra: x.o };
  }
  function noVideo(voltas, t) { for (const v of voltas) for (let i = 1; i < v.length; i++) if (t >= v[i - 1][0] - 1e-6 && t <= v[i][0] + 1e-6) return v[i - 1][1] + (t - v[i - 1][0]) / (v[i][0] - v[i - 1][0]) * (v[i][1] - v[i - 1][1]); return null; }
  // os trechos tirados na música inteira, levados para o vídeo
  const levar = (voltas, L) => L.flatMap(([a, b]) => voltas.flatMap((v) => { const x = Math.max(a, v[0][0]), y = Math.min(b, v.at(-1)[0]); return y > x + .01 ? [[noVideo([v], x), noVideo([v], y)]] : []; }));
  // quantos cortes caem em batida, e quantas partes entram junto com um corte
  function medir(C, batidas, partes) { const junto = (t, l, p = PERTO) => l.some((x) => Math.abs(x - t) <= p); return { total: C.length, batida: C.filter((c) => junto(c.t, batidas)).length, parte: partes.filter((p) => p.t > .1 && C.some((c) => Math.abs(c.t - p.t) <= PERTO)).length, partes: partes.filter((p) => p.t > .1).length }; }
  window.TimelineCenas = { cortes, planejar, noVideo, levar, medir };
})();
