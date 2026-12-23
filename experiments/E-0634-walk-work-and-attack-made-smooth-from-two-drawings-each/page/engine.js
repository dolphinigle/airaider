// E-0634: one engine for walk, work and attack. A sprite is a mesh; each body part is a segment that moves stiffly; the mesh follows the nearest parts.
// Frames sit on the cutter's canvas (640 x 512, the attack 1280 x 512, ground at y = 505).
const GROUND = 505, R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = { io: t => t * t * (3 - 2 * t), out: t => 1 - (1 - t) ** 3, in: t => t ** 3 };
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const turn = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const rot = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };

const glc = document.createElement('canvas'); glc.width = 1500; glc.height = 760;
const gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true });
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p,u;attribute float d;varying float e;varying vec2 v;uniform vec2 s;void main(){v=u;e=d;gl_Position=vec4(p.x/s.x*2.-1.,1.-p.y/s.y*2.,0,1);}'));
gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying float e;varying vec2 v;uniform sampler2D t;uniform float a,w;void main(){vec4 c=texture2D(t,v);c.rgb=mix(c.rgb,vec3(c.a),w)*(e<0.?mix(vec3(1.),vec3(.0,.0,.12),-e):vec3(1.+e)); c.rgb=min(c.rgb,vec3(c.a));gl_FragColor=c*a;}'));
gl.linkProgram(prog); gl.useProgram(prog); const L = n => gl.getUniformLocation(prog, n), uS = L('s'), uA = L('a'), uW = L('w');
const bp = gl.createBuffer(), bu = gl.createBuffer(), bi = gl.createBuffer(), ap = gl.getAttribLocation(prog, 'p'), au = gl.getAttribLocation(prog, 'u'), ad = gl.getAttribLocation(prog, 'd'), bd = gl.createBuffer();
gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(au); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

const STEP = 16;
function loadFrame(src, m) {
  return new Promise((ok, no) => { const im = new Image(); im.onerror = () => no(src); im.onload = () => {
    const w = im.naturalWidth, h = im.naturalHeight, nx = Math.ceil(w / STEP), ny = Math.ceil(h / STEP), v = [], uv = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = Math.min(w, i * STEP), y = Math.min(h, j * STEP); v.push([x, y]); uv.push(x / w, y / h); }
    // only cells that hold some of the picture; in columns, so that the left or the right leg can be drawn first
    const c = document.createElement('canvas'); c.width = nx; c.height = ny; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w / STEP, h / STEP);
    const d = g.getImageData(0, 0, nx, ny).data, full = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && d[(j * nx + i) * 4 + 3] > 0, cells = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { let k = false; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) k = k || full(i + a, j + b); if (k) cells.push([i, j]); }
    const idx = cs => { const o = []; for (const [i, j] of cs) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; o.push(a, b, e, b, f, e); } return new Uint16Array(o); };
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    ok({ w, h, v, uv: new Float32Array(uv), lr: idx(cells), rl: idx([...cells].reverse()), t, m, im });
  }; im.src = src; });
}
// ---- parts. seg: rest segment; core: half width that moves stiffly; soft: how far the pull fades
const segD = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, t = l ? clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l) : 0; return [Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y), t]; };
const PARTS = { head: ['neck', 'crown', 44, 22], armN: ['nearShoulder', 'nearHand', 16, 16], armF: ['farShoulder', 'farHand', 12, 14] };
function weights(F) {   // computed once per frame picture: weight of every part at every mesh point
  if (F.W) return F.W;
  const m = F.m, P = {}; for (const [k, [a, b, c, s]] of Object.entries(PARTS)) if (m[a] && m[b]) P[k] = { a: m[a], b: m[b], c, s };
  (m.tools || []).forEach((t, i) => { if (t.grip && t.tip) P['tool' + i] = { a: t.butt || t.grip, b: t.tip, g: t.grip, c: 14, s: 12, k: 1.6 }; });
  (m.loose || []).forEach((t, i) => { if (t.root && t.end) P['loose' + i] = { a: t.root, b: t.end, c: 10, s: 16, k: .8, flex: 1 }; });
  if (m.nearFoot) P.legN = { a: [m.belly[0] + 6, m.belly[1] + 12], b: m.nearFoot, c: 24, s: 18 }; if (m.farFoot) P.legF = { a: [m.belly[0] - 2, m.belly[1] + 12], b: m.farFoot, c: 20, s: 18 };
  (m.still || []).length && (P.pin = { pts: m.still, c: 26, s: 14, k: 3 });
  const names = Object.keys(P), W = F.v.map(p => names.map(n => { const q = P[n]; let d, t = 1;
    if (q.pts) { const xs = q.pts.map(z => z[0]), ys = q.pts.map(z => z[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); d = Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(y0 - p[1], 0, p[1] - y1)); return (q.k || 1) * Math.exp(-((d / q.s) ** 2)); }
    [d, t] = segD(p, q.a, q.b); let w = (q.k || 1) * Math.exp(-((Math.max(0, d - q.c) / q.s) ** 2)); if (n[0] === 'a') w *= clamp(t * 2.2 + .15); if (n[0] === 'l' && n[1] === 'e') w *= clamp((p[1] - q.a[1]) / 40 + .1); return w; }));
  return F.W = { P, names, W };
}
// T: {part: p => p'} ; body: p => p' for everything else. Returns the moved mesh.
function skin(F, T, body) {
  const { names, W } = weights(F), use = names.map((n, i) => [i, T[n]]).filter(z => z[1]), out = new Array(F.v.length);
  for (let k = 0; k < F.v.length; k++) { const p = F.v[k], b = body(p); let x = b[0] * .1, y = b[1] * .1, s = .1; const w = W[k];
    for (const [i, f] of use) if (w[i] > .004) { const q = f(p); x += q[0] * w[i]; y += q[1] * w[i]; s += w[i]; }
    out[k] = [x / s, y / s]; }
  return out;
}
let VW = 640, VH = 560;
function view(w, h, k) { VW = w; VH = h; const W = Math.round(w * k), H = Math.round(h * k); if (glc.width < W || glc.height < H) { glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, H); } gl.viewport(0, glc.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return [W, H]; }
function drawMesh(F, pts, { order = 'lr', alpha = 1, white = 0, at = p => p, shade = null } = {}) {
  const a = new Float32Array(pts.length * 2); pts.forEach((p, i) => { const q = at(p); a[i * 2] = q[0]; a[i * 2 + 1] = q[1]; });
  gl.uniform2f(uS, VW, VH); gl.uniform1f(uA, alpha); gl.uniform1f(uW, white); gl.bindTexture(gl.TEXTURE_2D, F.t);
  gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, F.uv, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
  if (shade) { gl.enableVertexAttribArray(ad); gl.bindBuffer(gl.ARRAY_BUFFER, bd); gl.bufferData(gl.ARRAY_BUFFER, shade, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(ad, 1, gl.FLOAT, false, 0, 0); } else { gl.disableVertexAttribArray(ad); gl.vertexAttrib1f(ad, 0); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, F[order], gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, F[order].length, gl.UNSIGNED_SHORT, 0);
}
// stiff move that takes segment a-b towards a2-b2 (turn and shift, no stretch)
const move = (a, b, a2, b2) => { const t = turn(ang(a2, b2) - ang(a, b)); return p => { const q = rot(p, a, t); return [q[0] + a2[0] - a[0], q[1] + a2[1] - a[1]]; }; };
// F bent by f towards G (f < 0: away from it). off: G's place minus F's place
function towards(F, G, f, off = [0, 0], breath = 0, lift = false) {
  const a = F.m, b = G.m, T = {}, B = p => p && [p[0] + off[0], p[1] + off[1]], go = (p, q) => q ? mix(p, B(q), f) : p, lim = 24 * R;
  const bel = go(a.belly, b.belly), tw = clamp(turn(ang(B(b.belly), B(b.neck)) - ang(a.belly, a.neck)) * f, -16 * R, 16 * R), up = p => clamp((a.belly[1] + 30 - p[1]) / 90);
  const body = p => { const q = rot(p, a.belly, tw * up(p)), k = clamp((GROUND - p[1]) / (GROUND - a.belly[1])); return [q[0] + (bel[0] - a.belly[0]) * k, q[1] + (bel[1] - a.belly[1]) * k - breath * up(p)]; };
  const nk = body(a.neck), ht = clamp(turn(ang(B(b.neck), B(b.crown)) - ang(a.neck, a.crown)) * f, -10 * R, 10 * R);
  T.head = p => { const q = rot(p, a.neck, ht + tw * .6); return [q[0] + nk[0] - a.neck[0], q[1] + nk[1] - a.neck[1]]; };
  // which hand and foot of G answers which of F's: the hand on the weapon to the hand on the weapon, the left foot of the picture to the left foot
  const holds = m => { const t = (m.tools || []).find(z => z.grip); if (!t) return 'near'; return !m.farHand || m.nearHand && dist(t.grip, m.nearHand) <= dist(t.grip, m.farHand) ? 'near' : 'far'; }, other = s => s === 'near' ? 'far' : 'near', same = holds(a) === holds(b), pairH = s => same ? s : other(s);
  const left = m => m.nearFoot && m.farFoot ? (m.nearFoot[0] < m.farFoot[0] ? 'near' : 'far') : null, la = left(a), lb = left(b), pairF = s => lift || !la || !lb || la === lb ? s : other(s);
  const hands = {};
  for (const s of ['near', 'far']) { const S = a[s + 'Shoulder'], H = a[s + 'Hand']; const HB = b[pairH(s) + 'Hand']; if (!S || !H || !HB) continue; const S2 = body(S), H2 = go(H, HB), base = move(S, H, S2, H2), l = dist(S, H), l2 = clamp(dist(S2, H2) / l, .72, 1.3), u = ang(S2, H2);
    const f2 = p => { const q = base(p), d = (q[0] - S2[0]) * Math.cos(u) + (q[1] - S2[1]) * Math.sin(u), e = d * (l2 - 1); return [q[0] + Math.cos(u) * e, q[1] + Math.sin(u) * e]; };
    T[s === 'near' ? 'armN' : 'armF'] = f2; hands[s] = f2(H); }
  (a.tools || []).forEach((t, i) => { if (!t.grip || !t.tip) return; const z = (b.tools || [])[i] || (b.tools || [])[0], n = a.nearHand && (!a.farHand || dist(t.grip, a.nearHand) <= dist(t.grip, a.farHand)) ? 'near' : 'far', H = a[n + 'Hand'], h2 = hands[n];
    const tt = z && z.grip && z.tip ? clamp(turn(ang(z.grip, z.tip) - ang(t.grip, t.tip)) * f, -lim, lim) : 0, sh = h2 ? [h2[0] - H[0], h2[1] - H[1]] : [0, 0]; T['tool' + i] = p => { const q = rot(p, t.grip, tt); return [q[0] + sh[0], q[1] + sh[1]]; }; });
  for (const s of ['near', 'far']) { const H = a[s + 'Foot']; const FB = b[pairF(s) + 'Foot']; if (!H || !FB) continue; const n = s === 'near' ? 'legN' : 'legF', hip = weights(F).P[n].a, h2 = body(hip), e2 = go(H, FB); if (!lift) e2[1] = H[1]; const mv = move(hip, H, h2, e2), l = dist(h2, e2) / dist(hip, H); T[n] = p => { const q = mv(p), u = ang(h2, e2), d = (q[0] - h2[0]) * Math.cos(u) + (q[1] - h2[1]) * Math.sin(u), e = d * (l - 1); return [q[0] + Math.cos(u) * e, q[1] + Math.sin(u) * e]; }; }
  T.pin = p => p;
  return { T, body };
}
const swing = (F, T, body, a) => (F.m.loose || []).forEach((l, i) => { if (!l.root || !l.end) return; const n = dist(l.root, l.end), base = l.root[1] < F.m.neck[1] + 12 && T.head || body, r2 = base(l.root); T['loose' + i] = p => { const t = clamp(dist(p, l.root) / n, 0, 1.2), q = base(p); return rot(q, r2, a * t); }; });

// the far leg in shadow, whichever way it was drawn. m.legs = brightness of the right-hand leg over the left-hand leg in the drawing (measured by code).
// far and near get the factors that make the far leg .64 as bright as the near one; e < 0 darkens, e > 0 lightens
function legShade(F, far, want = .64) {
  const key = 'shade-' + far; if (F[key]) return F[key]; const near = far === 'legF' ? 'legN' : 'legF', foot = l => F.m[l === 'legF' ? 'farFoot' : 'nearFoot'], { names, W } = weights(F), i = names.indexOf(far), j = names.indexOf(near), y0 = F.m.belly[1] + 25;
  const r = F.m.legs || 1, drawn = foot(far)[0] > foot(near)[0] ? r : 1 / r, k = Math.min(1, want / drawn), up = clamp(Math.sqrt(.62 / k), 1, 1.22), kf = Math.min(1, k * up);
  return F[key] = new Float32Array(F.v.map((p, q) => { if (i < 0 || j < 0) return 0; const z = clamp((p[1] - y0) / 40), li = W[q][i] + 1e-9, lj = W[q][j] + 1e-9, ot = W[q].reduce((a, b) => a + b, 0) - W[q][i] - W[q][j], own = clamp((li + lj) / (li + lj + ot) * 1.8 - .4) * z, a = clamp(li / (li + lj) * 2.4 - .7) * own, b = clamp(lj / (li + lj) * 2.4 - .7) * own; return a >= b ? -(1 - kf) * a : (up - 1) * b; }));
}
