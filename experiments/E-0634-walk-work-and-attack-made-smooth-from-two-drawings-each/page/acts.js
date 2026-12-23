// what each demo shows at time t (seconds); every function draws one moment
const id = p => p, add = (p, x, y) => [p[0] + x, p[1] + y], sin = Math.sin, PI = Math.PI;
const bone = (h, e, h2, e2) => { const mv = move(h, e, h2, e2), u = ang(h2, e2), l = dist(h2, e2) / dist(h, e); return p => { const q = mv(p), d = (q[0] - h2[0]) * Math.cos(u) + (q[1] - h2[1]) * sin(u), x = d * (l - 1); return [q[0] + Math.cos(u) * x, q[1] + sin(u) * x]; }; };
const mid = m => [(m.head[0] + m.neck[0] + m.belly[0]) / 3, (m.neck[1] + m.belly[1]) / 2], gap = (a, b) => { const p = mid(a), q = mid(b); return [p[0] - q[0], 0]; };
const whole = (sx, sy, a = 0, dx = 0, dy = 0, c = [320, GROUND]) => p => { const q = rot([c[0] + (p[0] - c[0]) * sx, c[1] + (p[1] - c[1]) * sy], c, a); return [q[0] + dx, q[1] + dy]; };

// ---- the stage: a wall, a plank floor that scrolls, the sprite, effects in front
function stage(cv, w, h, scroll, sprite, fx, shake = [0, 0]) {
  const k = cv.width / w, g = cv.getContext('2d'), H = cv.height, y0 = (h - 44) * k; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#cfd9e6'; g.fillRect(0, 0, cv.width, H); g.fillStyle = '#b9c6d8'; const pw = 150; for (let x = -((scroll * .5) % (pw * 2)) - pw * 2; x < w; x += pw * 2) g.fillRect(x * k, 0, pw * k, y0);
  g.fillStyle = '#7b5a3c'; g.fillRect(0, y0, cv.width, H); g.fillStyle = '#5f432b'; g.fillRect(0, y0, cv.width, 4 * k); for (let x = -(scroll % 90) - 90; x < w + 90; x += 90) g.fillRect(x * k, y0, 4 * k, H);
  const [W2, H2] = view(w, h, k); sprite(); g.drawImage(glc, 0, 0, W2, H2, Math.round(shake[0] * k), Math.round(shake[1] * k), W2, H2); g.setTransform(k, 0, 0, k, 0, 0); fx && fx(g);
}
const puff = (g, x, y, u, s = 1) => { if (u < 0 || u > 1) return; g.fillStyle = `rgba(240,226,200,${.75 * (1 - u)})`; for (const [a, r] of [[-1, 9], [-.35, 12], [.5, 8]]) { g.beginPath(); g.arc(x + a * 26 * s * (0.4 + u), y - 5 - 12 * u * s, r * s * (.5 + u), 0, 7); g.fill(); } };
const burst = (g, x, y, u, s = 1, c = '#fff3c4') => { if (u < 0 || u > 1) return; g.save(); g.translate(x, y); g.globalAlpha = 1 - u * u; g.fillStyle = c; g.strokeStyle = '#7a3b10'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 16; i++) { const r = (i % 2 ? 16 : 46 + (i * 37 % 19)) * s * (.5 + .7 * ease.out(u)), a = i / 16 * 2 * PI + .3; g.lineTo(Math.cos(a) * r, sin(a) * r); } g.closePath(); if (u < .45) { g.stroke(); g.fill(); } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (30 + 80 * ease.out(u) * (.6 + (i * 29 % 10) / 14)) * s; g.fillStyle = i % 2 ? '#ffb23e' : '#fff'; g.beginPath(); g.arc(Math.cos(a) * r, sin(a) * r + 50 * u * u, 5 * s * (1 - u), 0, 7); g.fill(); } g.restore(); };
// the crescent behind a swung weapon: from share g0 to share g1 of the swing
function crescent(g, c, a, b, g0, g1, alpha, col = '255,246,214') {
  if (alpha <= 0 || g1 - g0 < .01) return; const A = ang(c, a), D = turn(ang(c, b) - A), ra = dist(c, a), rb = dist(c, b), N = 18, at = (s, k) => { const t = lerp(g0, g1, s), r = lerp(ra, rb, t) * k; return [c[0] + Math.cos(A + D * t) * r, c[1] + sin(A + D * t) * r]; };
  for (let i = 0; i < N; i++) { const s = i / N, e = (i + 1) / N, w = q => 1 - .36 * q ** .7; g.fillStyle = `rgba(${col},${alpha * e * e})`; g.beginPath(); for (const p of [at(s, 1), at(Math.min(1, e + .02), 1), at(Math.min(1, e + .02), w(e)), at(s, w(s))]) g.lineTo(...p); g.closePath(); g.fill(); }
}
// a picture on its way to the next: G stands at +off
function between(F, G, off, g, { k = .66, breath = 0, sw = 0, at = id, lift = false, white = 0 } = {}) {
  // a big movement bends less and swaps more: no hand is dragged further than 42 px from where it was drawn
  const hs = ['nearHand', 'farHand'].filter(h => F.m[h] && G.m[h]).map(h => Math.abs(dist(add(G.m[h], ...off), F.m[h]))), tr = Math.max(1, ...hs); k = Math.min(k, 84 / tr);
  const first = g < .5, X = first ? F : G, Y = first ? G : F, f = first ? g * k : (g - 1) * -k, o = first ? off : [-off[0], -off[1]], s = first ? [0, 0] : off;
  const { T, body } = towards(X, Y, f, o, breath, lift); if (sw) swing(X, T, body, sw); drawMesh(X, skin(X, T, body), { at: p => at(add(p, ...s)), white });
}
const still = (F, at = id, o = {}) => drawMesh(F, F.v, { at, ...o });
const breathe = (F, t, at = id, o = {}) => { const { T, body } = towards(F, F, 0, [0, 0], 4.5 * (1 - Math.cos(t * 1.9))); swing(F, T, body, .05 * sin(t * 1.9 - 1)); drawMesh(F, skin(F, T, body), { at, ...o }); };

// ---- WALK. S: the sprite's frames
const STEP_T = .44, footX = (m, k) => m[k + 'Foot'][0];
const strideOf = m => Math.abs(footX(m, 'near') - footX(m, 'far'));
function legs(F, lead, m, up, bob, p) {      // F: a drawn step; lead: its front leg; m: 1 legs as drawn, 0 legs together; up: [leg that is in the air, how high]
  const M = F.m, { P } = weights(F), T = {}, mx = (footX(M, 'near') + footX(M, 'far')) / 2, close = 1 - m, lean = .02;
  const upk = q => clamp((M.belly[1] + 30 - q[1]) / 90), body = q => { const z = rot(q, M.belly, lean * upk(q)); return [z[0], z[1] + bob * clamp((GROUND - q[1]) / 120)]; };
  const nk = body(M.neck); T.head = q => { const z = rot(q, M.neck, lean + .02 * sin(2 * PI * p - .8)); return [z[0] + nk[0] - M.neck[0], z[1] + nk[1] - M.neck[1]]; };
  for (const s of ['near', 'far']) { const n = s === 'near' ? 'legN' : 'legF', h = P[n].a, e = M[s + 'Foot'], e2 = [mx + (e[0] - mx) * m, e[1] - (up[0] === s ? up[1] : 0)]; T[n] = bone(h, e, body(h), e2);
    const S = M[s + 'Shoulder'], Hn = M[s + 'Hand']; if (!S || !Hn) continue; const tool = (M.tools || []).some(t => t.grip && dist(t.grip, Hn) < 45), a = turn(PI / 2 - ang(S, Hn)) * close * (tool ? .22 : .5), S2 = body(S), arm = q => { const z = rot(q, S, a); return [z[0] + S2[0] - S[0], z[1] + S2[1] - S[1]]; };
    T[s === 'near' ? 'armN' : 'armF'] = arm; if (tool) M.tools.forEach((t, i) => { if (t.grip && dist(t.grip, Hn) < 45) { const z = arm(t.grip); T['tool' + i] = q => add(rot(q, t.grip, .03 * sin(2 * PI * p)), z[0] - t.grip[0], z[1] - t.grip[1]); } }); }
  swing(F, T, body, .11 * sin(2 * PI * p - 1.3)); return skin(F, T, body);
}
function walk(cv, S, mode, t) {
  const w = 470, h = 520, x0 = -85, at0 = p => [p[0] + x0, p[1] + h - 44 - GROUND + 14], old = mode === 'swap' || mode === 'bounce', A = old ? S.walk : S.w1, B = old ? S['walk-b'] : S.w3, T = STEP_T, n = Math.floor(t / T), p = t / T - n, L = strideOf(A.m), scroll = t / T * L * .9;
  let draw, dust = [];
  if (mode === 'swap') draw = () => still(Math.floor(t / .21) % 2 ? B : A, at0);
  else if (mode === 'bounce') { const g = (1 - Math.cos(2 * PI * p)) / 2, up = -9 * g, off = gap(A.m, B.m), sq = 1 - .03 * Math.exp(-p * 9), at = q => at0(whole(2 - sq, sq, .02, 0, up)(q)); draw = () => between(A, B, off, g, { at, sw: .1 * sin(2 * PI * p - 1.3), lift: true }); dust = [p]; }
  else if (mode === 'four') { const F = [S.w1, S.w2, S.w3, S.w4][(n % 2) * 2 + (p >= .5 ? 1 : 0)], up = -8 * sin(PI * p), off = gap(S.w1.m, F.m); draw = () => still(F, q => at0(add(q, off[0], up))); dust = [p]; }
  else { const odd = n % 2, sh = mode === 'shade', first = p < .5, F = first !== !!odd ? A : B, lead = F === A ? 'near' : 'far', trail = F === A ? 'far' : 'near', m = first ? 1 - 1.5 * p : 1 - 1.5 * (1 - p), off = gap(A.m, F.m), air = [first ? trail : lead, 26 * sin(PI * p)], bob = -10 * sin(PI * p) + 5 * Math.exp(-(((p - .1) / .09) ** 2));
    draw = () => drawMesh(F, legs(F, lead, m, air, bob, (n + p) / 1), { order: F === A ? 'lr' : 'rl', at: q => at0(add(q, off[0], 0)), shade: sh ? legShade(F, 'legF') : null }); dust = [p]; }
  stage(cv, w, h, scroll, draw, g => { if (mode !== 'swap') { const x = Math.max(footX(A.m, 'near'), footX(A.m, 'far')) + x0; puff(g, x - p * L * .9, h - 34, p * 1.6, .8); } });
}

// ---- WORK. kind: strike (a blow) or slow (stir, wring)
function workG(kind, t) {     // share of the way from picture A to picture B, seconds since the blow
  if (kind === 'strike') { const C = 1.5, u = t % C; if (u < .42) return [-.1 * ease.io(u / .42), -1]; if (u < .52) return [lerp(-.1, 1, ease.in((u - .42) / .1)), -1]; if (u < .6) return [1, u - .52]; if (u < .95) { const q = (u - .6) / .35; return [1 + .1 * sin(q * 9) * Math.exp(-q * 4), u - .52]; } return [1 - ease.io(ease.io(clamp((u - .95) / .36))), u - .52]; }
  const C = 2.1, u = t % C, a = .55; if (u < a) return [ease.io(u / a), -1]; if (u < 1.05) return [1 + .05 * sin((u - a) / .5 * PI), -1]; if (u < 1.05 + a) return [1 - ease.io((u - 1.05) / a), -1]; return [-.05 * sin((u - 1.6) / .5 * PI), -1];
}
function work(cv, S, mode, t) {
  const w = 520, h = 560, A = S.work, B = S['work-b'], at0 = p => [p[0] - 100, p[1] + h - 44 - GROUND + 14], c = z => { const xs = z.still.map(q => q[0]); return (Math.min(...xs) + Math.max(...xs)) / 2; }, off = [S.workOff ?? c(A.m) - c(B.m), 0];
  if (mode === 'swap') return stage(cv, w, h, 0, () => Math.floor(t / .42) % 2 ? still(B, p => at0(add(p, ...off))) : still(A, at0));
  const [g, hit] = workG(S.kind, t), strike = S.kind === 'strike', sk = strike && hit >= 0 && hit < .16 ? [5 * sin(hit * 130) * (1 - hit / .16), 4 * Math.cos(hit * 110) * (1 - hit / .16)] : [0, 0];
  const tp = strike && S.tipA, hitAt = tp && at0(add(S.tipB, ...off));
  const fx = gg => { if (!tp) return; const u = t % 1.5; if (u > .42 && u < .68) crescent(gg, at0(A.m.neck), at0(S.tipA), hitAt, u < .52 ? 0 : clamp((u - .52) / .16), clamp(g), .85 * (1 - clamp((u - .52) / .16))); burst(gg, hitAt[0], hitAt[1], hit / .34, .72); if (hit >= 0) puff(gg, hitAt[0], h - 34, hit / .5, 1.2); };
  if (mode === 'whole') { const F = g < .5 ? A : B, o = g < .5 ? [0, 0] : off, sy = strike ? (g < .5 ? 1 + .035 * clamp(-g * 10) : 1 - .06 * Math.exp(-Math.max(0, hit) * 14)) : 1 + .012 * sin(t * 3), a = strike && g < .5 ? .03 * g * 10 * .3 : 0; return stage(cv, w, h, 0, () => still(F, p => at0(whole(2 - sy, sy, a)(add(p, ...o)))), fx, sk); }
  stage(cv, w, h, 0, () => between(A, B, off, g, { breath: strike ? 0 : 3 * sin(t * 2), sw: .08 * sin(t * 5) }), fx, sk);
  function noop() {}
}
// `between` in WORK draws through at0 as well
const _between = between; between = function (F, G, off, g, o = {}) { return _between(F, G, off, g, o.at ? o : { ...o, at: p => [p[0] - 100, p[1] + 560 - 44 - GROUND + 14] }); };

// ---- ATTACK
const rear = m => Math.min(footX(m, 'near'), (m.farFoot || m.nearFoot)[0]);
function attack(cv, S, foe, mode, t) {
  const w = 1160, h = 640, C = 2.5, u = t % C, I = S.idle, U = S.windup, X = S.attack, x0 = -30, at0 = p => [p[0] + x0, p[1] + h - 44 - GROUND + 14];
  const o1 = [rear(I.m) - rear(U.m), 0], o2 = [o1[0] + rear(U.m) - rear(X.m), 0], rel = [o2[0] - o1[0], 0], foeX = S.reach + o2[0] + 60, simple = mode === 'swap', bend = mode === 'bend';
  const tHit = simple ? .63 : 1.02, hit = u - tHit, back = simple ? 1.6 : 1.72;
  // the foe, mirrored: stands, is hit, stands again
  const hurt = hit >= 0 && u < back + .1, kb = simple || !hurt ? 0 : 34 * ease.out(clamp(hit / .12)) * (1 - ease.io(clamp((hit - .35) / .4))), fA = p => at0([foeX + (320 - p[0]) * 1 + kb, p[1]]), sq = hurt && !simple ? 1 - .08 * Math.exp(-hit * 12) : 1;
  const drawFoe = () => { const F = hurt ? foe.hurt : foe.idle, white = hurt && !simple && hit < .09 ? .85 : 0; if (simple) still(F, fA); else if (hurt) still(F, p => fA(whole(2 - sq, sq)(p)), { white }); else breathe(F, t, fA); };
  const lunge = simple ? 0 : u < .95 ? -10 * ease.out(clamp((u - .45) / .3)) : lerp(-10, 44, ease.out(clamp((u - .95) / .09))) * (1 - ease.io(clamp((u - 1.5) / .32))), at = p => at0(add(p, lunge, 0));
  const put = (F, o, tr = id) => still(F, p => at(tr(add(p, ...o))));
  const me = () => {
    if (simple) return u < .49 ? put(I, [0, 0]) : u < .63 ? put(U, o1) : u < 1.6 ? put(X, o2) : put(I, [0, 0]);
    const g1 = clamp((u - .45) / .17), g2 = (u - .95) / .08, g3 = clamp((u - 1.5) / .28), W1 = p => at(add(p, ...o1));
    if (!bend) { if (u < .5) return put(I, [0, 0], whole(1, 1 + .008 * sin(t * 3))); if (u < .97) { const c = clamp((u - .5) / .4); return put(U, o1, whole(1 + .02 * c, 1 - .045 * c, -.035 * c)); } if (u < 1.6) { const e = Math.exp(-Math.max(0, u - 1.12) * 10), x = u < 1.12 ? 1 : e; return put(X, o2, whole(1 + .05 * x, 1 - .035 * x, .015 * x, 0, 0, [rear(U.m) + o1[0], GROUND])); } return put(I, [0, 0]); }
    if (u < .45) return breathe(I, t, at); if (u < .62) return _between(I, U, o1, ease.out(g1), { at, sw: -.2 * g1 });
    if (u < .95) { const c = ease.out((u - .62) / .33); return _between(U, X, rel, -.16 * c, { at: W1, k: 1, sw: -.2 + .1 * c }); }
    if (u < 1.03) return _between(U, X, rel, lerp(-.16, 1, ease.in(g2) * .3 + g2 * .7), { at: W1, sw: .3 });
    if (u < 1.5) { const v = Math.max(0, u - 1.13); return _between(U, X, rel, 1 + .1 * Math.exp(-v * 7) * Math.cos(v * 16) * (u < 1.13 ? 1 : 1), { at: W1, k: .5, sw: .34 * Math.exp(-v * 5) * Math.cos(v * 14) }); }
    if (u < 1.78) return _between(X, I, [-o2[0], 0], ease.io(g3), { at: p => at(add(p, ...o2)), sw: .1, k: .3 }); return breathe(I, t, at);
  };
  const sk = !simple && hit >= 0 && hit < .2 ? [9 * sin(hit * 120) * (1 - hit / .2), 5 * Math.cos(hit * 95) * (1 - hit / .2)] : [0, 0];
  stage(cv, w, h, 0, () => { drawFoe(); me(); }, g => { if (simple) return; const c = at(add(U.m.neck, ...o1)); S.trails.forEach(([a, b]) => { const p = at(add(a, ...o1)), q = at(add(b, ...o2)); if (u > .99 && u < 1.24) crescent(g, c, p, q, u < 1.04 ? 0 : clamp((u - 1.06) / .18), clamp((u - .95) / .08), .9 * (1 - clamp((u - 1.06) / .18))); });
    const z = at0([foeX - 48, S.hitY]); burst(g, z[0], z[1], hit / .36, 1.15); if (u > 1 && u < 1.6) puff(g, at0([X.m.nearFoot[0] + o2[0] + 40, 0])[0], h - 34, (u - 1.02) / .45, 1.3); }, sk);
}
