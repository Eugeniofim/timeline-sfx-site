/* Timeline · os fios (27/12/2026): a música se abre, um fio de luz por instrumento, nas cores do Timeline.
   A largura de cada fio é o som de verdade (a onda da faixa). Desligou, o fio apaga; cortou, ele afina; tocando, vibra onde a música está. Sem biblioteca. */
(() => {
  const CORES = ['#f5c451', '#ff8f5a', '#ff6fae', '#a988ff', '#5f9dff', '#35d3b4'], N = 420, T = 512, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  const VS = `precision highp float;attribute vec2 p;uniform sampler2D e;uniform vec2 r,o;uniform float i,n,t,a,g,q,l,h,k,f0,f1,b;uniform vec3 m;varying vec2 v;varying float w,u,s,px;
float en(float x){return texture2D(e,vec2(clamp(x,.002,.998),(i+.5)/n)).r;}
void main(){u=p.x;v=vec2(u,p.y);float x=mix(o.x,1.,u),ab=smoothstep(0.,a,u);ab=mix(ab,sqrt(ab),.25);
float meio=mix(o.y,mix(f0,f1,(i+.5)/n),ab),d=u-q;
meio+=ab*(1.-.85*smoothstep(.55,.92,u))*b*(sin(u*5.1+i*1.9+t*.23)*.034+sin(u*9.3-i*1.3-t*.17)*.016);
float z=en(u)*l;meio+=k*en(q)*l*exp(-d*d*70.)*sin(u*190.-t*46.+i)*.010;
float mx=x-m.x;meio+=m.z*exp(-mx*mx*90.)*(m.y-meio)*exp(-(m.y-meio)*(m.y-meio)*26.)*.55;
w=(.0014+pow(z,1.5)*g)*(.12+.88*ab);s=z;float lado=w*r.y;px=lado;float gordo=h>.5?lado*1.5+26.:lado+1.;
gl_Position=vec4(x*2.-1.,1.-2.*(meio+p.y*gordo/r.y),0.,1.);v.y=p.y*gordo/max(lado,.6);}`;
  const FS = `precision highp float;uniform vec3 c;uniform float h,q,l,k,t,i,j;varying vec2 v;varying float w,u,s,px;
void main(){float y=v.y,d=u-q,foi=mix(1.,mix(.42,1.,smoothstep(.004,-.004,d)),j),luz=exp(-d*d*900.)*j;
if(h>.5){float g=exp(-y*y*.55);vec3 k3=c*g*(.05+.09*s)*foi*(.25+.75*l);gl_FragColor=vec4(k3,max(k3.r,max(k3.g,k3.b)));return;}
float a=smoothstep(1.,1.-1.4/max(px,1.4),abs(y)),fio=0.;float z=y+sin(u*13.+i*2.+t*.2)*.10*(1.-y*y);
float g1=smoothstep(7.,20.,px),g2=smoothstep(18.,42.,px);fio=mix(.30,pow(.5+.5*cos(z*15.),6.)*.85,g1)+pow(.5+.5*cos(z*37.+1.3),9.)*.42*g2;
float borda=smoothstep(1.-3.2/max(px,3.2),1.-1./max(px,1.6),abs(y))*mix(.35,.9,g1),corpo=.20+.26*(1.-y*y);
vec3 cor=mix(vec3(.36,.35,.42),c,smoothstep(0.,.35,l));float f=(corpo+fio+borda)*a*foi*(.35+.65*l);
vec3 k3=min(cor*f+vec3(1.)*(fio+borda+.25)*a*(luz*.55+.10*fio*l*foi),vec3(1.));gl_FragColor=vec4(k3,max(k3.r,max(k3.g,k3.b)));}`;
  function criar(tela, op = {}) {
    const gl = tela.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return null;
    const faz = (tp, s) => { const x = gl.createShader(tp); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const P = gl.createProgram(); gl.attachShader(P, faz(gl.VERTEX_SHADER, VS)); gl.attachShader(P, faz(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    const D = new Float32Array((N + 1) * 4); for (let i = 0; i <= N; i++) D.set([i / N, -1, i / N, 1], i * 4);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); const ap = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE); const U = {}, u = (n) => (U[n] ??= gl.getUniformLocation(P, n));
    let M = null, alvo = null, onda = null, nivel = [], quer = [], quadro = 0, antes = 0, tempo = op.tempo ?? 3, pos = 0, posQuer = 0, toca = 0, tocaQuer = 0, marca = 0, marcaQuer = 0, dedo = [0, 0, 0], dedoQuer = 0, vivo = true, aVista = true;
    const O = { origem: [0, .5], abre: .6, ganho: .075, faixa: [.12, .88], balanco: 1, k: 2, ...op }, quieto = matchMedia('(prefers-reduced-motion: reduce)');
    function dados(musica, mix) {                                     // a onda de cada faixa em 512 pontos, com os cortes da mix
      M = musica; const n = M.faixas.length, W = new Float32Array(T * n), G = window.TimelineMix?.regras.ganhoEm;
      M.faixas.forEach((f, i) => { const e = mix?.[f.id], max = f.max ??= Math.max(...f.onda, 1), c = new Float32Array(T);
        for (let j = 0; j < T; j++) { const a = Math.floor(j / T * f.onda.length), b = Math.max(a + 1, Math.floor((j + 1) / T * f.onda.length)); let s = 0; for (let x = a; x < b; x++) s = Math.max(s, f.onda[x]); c[j] = s / max * (e && G && G(e.cortes, (j + .5) / T * M.dur) < .5 ? 0 : 1); }
        for (let v = 0; v < (O.liso ?? 3); v++) for (let j = 1, a = c[0]; j < T - 1; j++) { const x = c[j]; c[j] = (a + x * 2 + c[j + 1]) / 4; a = x; }
        W.set(c, i * T); quer[i] = e ? (e.on ? 10 ** (e.vol / 20 * .6) : 0) : 1; });
      alvo = W; if (O.anima === false) { onda = W; nivel = quer.slice(0, n); return; } if (!onda || onda.length !== W.length) { onda = new Float32Array(W.length); nivel = quer.map(() => (O.nasce ? 0 : 1)); if (!O.nasce) onda.set(W); } pedir();
    }
    function pintar() {
      const w = tela.width, h = tela.height, n = M.faixas.length; if (!w || !h) return; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const B = new Uint8Array(T * n); for (let i = 0; i < B.length; i++) B[i] = cl(onda[i] * 230, 0, 255); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, T, n, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, B);
      gl.uniform2f(u('r'), w / O.kReal, h / O.kReal); gl.uniform2f(u('o'), O.origem[0], O.origem[1]); gl.uniform1f(u('n'), n); gl.uniform1f(u('t'), tempo); gl.uniform1f(u('a'), O.abre); gl.uniform1f(u('g'), O.ganho); gl.uniform1f(u('q'), pos); gl.uniform1f(u('k'), toca); gl.uniform1f(u('j'), marca); gl.uniform1f(u('f0'), O.faixa[0]); gl.uniform1f(u('f1'), O.faixa[1]); gl.uniform1f(u('b'), O.balanco); gl.uniform3f(u('m'), ...dedo);
      for (const halo of [1, 0]) M.faixas.forEach((_, i) => { gl.uniform1f(u('h'), halo); gl.uniform1f(u('i'), i); gl.uniform1f(u('l'), cl(nivel[i], 0, 1.35)); gl.uniform3f(u('c'), ...rgb(CORES[i % CORES.length])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); });
    }
    function medir(w = tela.clientWidth, h = tela.clientHeight, k = Math.min(O.k, devicePixelRatio || 1)) { O.kReal = k; const a = Math.round(w * k), b = Math.round(h * k); if (tela.width !== a || tela.height !== b) { tela.width = a; tela.height = b; } }
    function passo(agora) {
      quadro = 0; if (!vivo || !M || !aVista) return; const dt = Math.min(.25, (agora - antes) / 1000 || .016); antes = agora; const q = quieto.matches, vai = (a, b, v) => (q || Math.abs(b - a) < .0008 ? b : a + (b - a) * (1 - Math.exp(-dt * v)));
      if (!q) tempo += dt * (1 + toca * .8); let anda = false; for (let i = 0; i < onda.length; i++) if (onda[i] !== alvo[i]) { onda[i] = vai(onda[i], alvo[i], 5); anda = true; }
      nivel = nivel.map((x, i) => { const y = vai(x, quer[i], O.nasce && x < quer[i] ? 2.2 + i * .25 : 7); if (y !== x) anda = true; return y; }); pos = Math.abs(posQuer - pos) > .05 ? posQuer : vai(pos, posQuer, 22); toca = vai(toca, tocaQuer, 6); marca = vai(marca, marcaQuer, 5); dedo[2] = vai(dedo[2], dedoQuer, 6);
      medir(); pintar(); if (!q || anda || toca !== tocaQuer) pedir();
    }
    const pedir = () => { if (!quadro && vivo && O.anima !== false) quadro = requestAnimationFrame(passo); };
    if (O.anima !== false) { new IntersectionObserver(([e]) => { aVista = e.isIntersecting; pedir(); }).observe(tela); new ResizeObserver(pedir).observe(tela); }
    return { tela, opcoes: O, dados, pedir, medir, pintar: () => { pos = posQuer; pintar(); }, tocando: (x) => { tocaQuer = x ? 1 : 0; pedir(); }, onde: (x, m = 1) => { posQuer = x; marcaQuer = m; pedir(); }, puxa: (x, y, f = 1) => { if (f) { dedo[0] = x; dedo[1] = y; } dedoQuer = f; pedir(); }, niveis: (S) => { quer = quer.map((v, i) => S(i, v)); pedir(); }, fim: () => { vivo = false; cancelAnimationFrame(quadro); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
  }
  let F = null;                                                       // uma tela só, escondida, tira a foto de todas as mixes
  function foto(c, M, mix) {
    const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; F ??= criar(document.createElement('canvas'), { anima: false, origem: [-.02, .5], abre: .32, ganho: .10, faixa: [.1, .9], liso: 5 }); if (!F) return;
    F.medir(w, h, k); F.dados(M, mix); F.pintar(); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(F.tela, 0, 0);
  }
  // a onda em barrinhas (as da marca), cada uma na cor do instrumento que mais se destaca naquela hora
  function barras(c, onda, cores, p = 0) {
    const w = c.clientWidth, h = c.clientHeight, k = Math.min(3, devicePixelRatio || 1); if (!w) return; c.width = w * k; c.height = h * k; const z = c.getContext('2d'); z.scale(k, k); const passo = 7, n = Math.floor(w / passo);
    for (let j = 0; j < n; j++) { const a = Math.floor(j / n * onda.length), b = Math.max(a + 1, Math.floor((j + 1) / n * onda.length)); let v = 0; for (let x = a; x < b; x++) v = Math.max(v, onda[x]); const y = Math.max(4, (v / 100) ** 1.5 * h); z.globalAlpha = p > 0 && j / n > p ? .34 : 1; z.fillStyle = typeof cores === 'string' ? cores : cores[Math.floor(j / n * cores.length)]; z.beginPath(); z.roundRect(j * passo, (h - y) / 2, 4, y, 2); z.fill(); }
  }
  const mandam = (M, n = 90) => Array.from({ length: n }, (_, j) => { let q = 0, m = -1; M.faixas.forEach((f, i) => { const a = Math.floor(j / n * f.onda.length), b = Math.floor((j + 1) / n * f.onda.length); let s = 0; for (let x = a; x < b; x++) s += f.onda[x]; s /= f.media ??= f.onda.reduce((q, v) => q + v, 0) / f.onda.length || 1; if (s > m) { m = s; q = i; } }); return CORES[q % CORES.length]; });
  window.TimelineFios = { CORES, criar, foto, barras, mandam };
})();
