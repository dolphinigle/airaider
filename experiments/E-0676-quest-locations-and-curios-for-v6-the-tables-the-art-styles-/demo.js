// E-0676 round 10: a curio check as the game would show it. A battle skill plays the merc's own attack (its swing, landing and element); a trade plays its work with small bits of the thing.
// Every effect starts at the point Haiku read once from the curio's picture (points.py). Plain canvas stand-ins; the real game draws them at E-0397's quality.
(() => {
  const cv = document.getElementById('demo'); if (!cv) return;
  const D = JSON.parse(document.getElementById('demo-data').textContent), g = cv.getContext('2d'), W = 1600, H = 900, F = H * .92, MH = H * .45;
  const img = {}, load = (n) => img[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(img['_' + n] = i); i.onerror = no; i.src = 'pilot/' + n + '.webp'; });
  let ac, buf = {}, snd = true, run = 0, P = [], shake = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const audio = async () => { if (ac) return; ac = new AudioContext(); const j = await (await fetch('pilot/sounds.json')).json(); await Promise.all(Object.entries(j).map(async ([k, v]) => { buf[k] = await ac.decodeAudioData(Uint8Array.from(atob(v), (c) => c.charCodeAt(0)).buffer); })); };
  const play = (n, v = .8) => { if (!snd || !buf[n]) return; const s = ac.createBufferSource(), k = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = .96 + Math.random() * .08; k.gain.value = v; s.connect(k).connect(ac.destination); s.start(); };
  const R = (a, b) => a + Math.random() * (b - a);
  const soft = (() => { const c = {}; return (col) => c[col] ??= (() => { const o = document.createElement('canvas'); o.width = o.height = 64; const x = o.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, col); r.addColorStop(1, col + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return o; })(); })();
  const add = (n, o) => { for (let i = 0; i < n; i++) P.push(Object.fromEntries(Object.entries({ age: 0, vx: 0, vy: 0, gr: 0, rot: 0, vr: 0, ...o }).map(([k, v]) => [k, Array.isArray(v) && k !== 'cols' ? R(v[0], v[1]) : v]))); };
  // the pieces: silk threads, wood splinters, sparks of iron, flames, smoke, a flash
  const silk = (x, y, n, f = 1) => add(n, { kind: 'thread', x: [x - 20, x + 20], y: [y - 30, y + 30], vx: [-260 * f, 320 * f], vy: [-420 * f, 40], gr: 520, drag: 1.6, life: [.7, 1.5], size: [22, 64], rot: [0, 6.3], vr: [-7, 7], col: '#f4f3ee' });
  const wood = (x, y, n) => add(n, { kind: 'chip', x: [x - 10, x + 10], y: [y - 10, y + 10], vx: [-300, 340], vy: [-520, -60], gr: 1300, drag: .4, life: [.5, 1], size: [8, 20], rot: [0, 6.3], vr: [-14, 14], col: '#8a5a2e' });
  const spark = (x, y, n, col = '#ffc65c') => add(n, { kind: 'spark', x, y, vx: [-620, 620], vy: [-620, 260], gr: 900, drag: 1.2, life: [.18, .5], size: [2, 5], col });
  const fire = (x, y, n, s = 1, f = 1) => { add(n, { kind: 'glow', x: [x - 40 * s, x + 40 * s], y: [y - 40 * s, y + 40 * s], vx: [-120 * f, 120 * f], vy: [-330 * f, -40], drag: .8, life: [.3, .8], size: [40 * s, 110 * s], dim: .42, col: '#ff7a1e' }); add(n, { kind: 'spark', x, y, vx: [-300 * f, 300 * f], vy: [-520 * f, -40], gr: -80, drag: .8, life: [.4, 1.1], size: [2, 5], col: '#ffd27a' }); };
  const smoke = (x, y, n) => add(n, { kind: 'smoke', x: [x - 70, x + 70], y: [y - 60, y + 60], vx: [-40, 40], vy: [-120, -40], drag: .3, life: [.9, 1.8], size: [60, 130], col: '#6a6470' });
  const flash = (x, y, col, s = 260) => add(1, { kind: 'glow', x, y, life: .16, size: s, col }), slash = (x, y, up) => add(1, { kind: 'arc', x, y, life: .24, size: 190, rot: up ? -.5 : .5, col: '#fff6dc' });
  const step = (dt) => { P = P.filter((p) => (p.age += dt) < p.life); for (const p of P) { const k = Math.exp(-(p.drag || 0) * dt); p.vx *= k; p.vy = p.vy * k + p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.y > F && p.gr > 0) { p.y = F; p.vx *= .5; p.vy = 0; p.vr = 0; } } };
  const drawP = () => { for (const p of P) { const u = p.age / p.life, a = 1 - u; g.save(); g.translate(p.x, p.y);
    if (p.kind === 'glow') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (p.dim || .8); const s = p.size * (1 + u * .5); g.drawImage(soft(p.col), -s, -s, 2 * s, 2 * s); }
    else if (p.kind === 'smoke') { g.globalAlpha = .2 * Math.min(1, u * 4) * a; const s = p.size * (1 + u); g.drawImage(soft(p.col), -s, -s, 2 * s, 2 * s); }
    else if (p.kind === 'spark') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.strokeStyle = p.col; g.lineWidth = p.size; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-p.vx * .035, -p.vy * .035); g.stroke(); }
    else if (p.kind === 'thread') { g.globalAlpha = Math.min(1, a * 2); g.rotate(p.rot); g.lineCap = 'round'; g.beginPath(); g.moveTo(-p.size / 2, 0); g.quadraticCurveTo(0, p.size * .35 * Math.sin(p.rot * 2), p.size / 2, 0); g.strokeStyle = '#2b2735'; g.lineWidth = 9; g.stroke(); g.strokeStyle = p.col; g.lineWidth = 5; g.stroke(); }
    else if (p.kind === 'chip') { g.globalAlpha = Math.min(1, a * 3); g.rotate(p.rot); g.fillStyle = p.col; g.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3); }
    else if (p.kind === 'puff') { g.globalAlpha = .28 * Math.sin(u * 3.14); const s = p.size * (1 + u); g.drawImage(soft('#ffffff'), -s, -s, 2 * s, 2 * s); }
    else if (p.kind === 'arc') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.rotate(p.rot); g.scale(1, .8); const s = p.size, e = -1.5 + 2.9 * Math.min(1, u * 2.2); g.beginPath(); g.arc(-s * .8, 0, s, -1.5, e); g.arc(-s * .98, 0, s * .93, e, -1.5, true); g.closePath(); g.fillStyle = p.col; g.shadowColor = '#ffd98a'; g.shadowBlur = 26; g.fill(); }
    g.restore(); } };
  const merc = (n, pose, x, idleH) => { const i = img[`_spr-${n}-${pose}`], k = MH / D.idle[n]; if (!i) return; g.save(); g.globalAlpha = .35; g.fillStyle = '#14101e'; g.beginPath(); g.ellipse(x, F, 90, 13, 0, 0, 7); g.fill(); g.restore(); g.drawImage(i, x - 320 * k, F - 506 * k, i.width * k, i.height * k); };
  async function go(id) {
    const S = D.scenes[id], me = ++run; P = []; shake = 0; document.querySelectorAll('[data-demo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.demo === id));
    const poses = S.pose === 'work' ? ['idle', 'walk', 'walk-b', 'work', 'work-b', 'celebrate'] : ['idle', 'walk', 'walk-b', 'windup', 'attack', 'celebrate'];
    await Promise.all([load(S.room), load(S.cur + '-a'), load(S.cur + '-b'), ...poses.map((p) => load(`spr-${S.act}-${p}`)), ...S.squad.map(([n]) => load(`spr-${n}-idle`))]); if (me !== run) return;
    const A = img['_' + S.cur + '-a'], ck = MH * S.h / A.height, cx = Math.min(W - A.width * ck, W * S.x - A.width * ck / 2), cy = F - A.height * ck + 6, hx = cx + S.hit[0] * A.width * ck, hy = cy + S.hit[1] * A.height * ck;
    const k = MH / D.idle[S.act], end = S.far ? W * S.at : S.pose === 'work' ? cx - 50 : hx - (S.reach - 320) * k + 25, from = W * S.at - 170, hits = S.pose === 'work' ? 4 : S.far ? 1 : 3, beat = S.far ? .9 : .62, T0 = .8; let t = 0, last = performance.now(), done = -1, open = false, breath = 0, ball = null;
    const strike = (n) => { if (S.pose === 'work') { play('cut' + (1 + n % 2)); silk(hx, hy + R(-20, 20), 10, .55); }
      else if (S.far) { play('cast'); flash(S.hand[0] * k + end - 320 * k, F + (S.hand[1] - 506) * k, '#ff7a1e', 200); ball = { t: 0, x: end + (S.hand[0] - 320) * k, y: F + (S.hand[1] - 506) * k }; }
      else { play('swing-' + S.arm); setTimeout(() => me === run && (play('land-' + S.arm), S.made === 'wood' ? (wood(hx, hy, 12), spark(hx, hy, 16)) : 0, spark(hx, hy, 14, '#fff0c0'), silk(hx, hy, 24), slash(hx + 30, hy, n % 2), flash(hx, hy, '#ffe2a8', 150), shake = 1), 70); } };
    const finish = () => { open = true; done = t; play(S.made === 'wood' ? 'open-wood' : 'open-cloth'); setTimeout(() => me === run && play('pass', .5), 250); if (S.far) { fire(hx, hy, 22, 1.2, 1.7); smoke(hx, hy, 9); } silk(hx, hy, S.far ? 24 : S.pose === 'work' ? 34 : 70, 1.4); if (S.made === 'wood') { wood(hx, hy, 34); spark(hx, hy, 40); } S.pose !== 'work' && flash(hx, hy, '#fff0c8', 260); };
    const frame = (now) => { if (me !== run) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const t0 = t; t += dt;
      const hitT = (n) => T0 + n * beat + (S.pose === 'work' ? .3 : .34); for (let n = 0; n < hits; n++) if (t0 < hitT(n) && t >= hitT(n)) strike(n);
      if (ball) { ball.t += dt / .38; const u = Math.min(1, ball.t); ball.cx = ball.x + (hx - ball.x) * u; ball.cy = ball.y + (hy - ball.y) * u - 60 * Math.sin(u * 3.14); fire(ball.cx, ball.cy, 2, .5, .4); if (u >= 1) { ball = null; play('land-fire'); shake = 1.6; finish(); } }
      if (!S.far && !open && t > hitT(hits - 1) + .16) finish();
      if (S.breath && (breath += dt) > 2.2) { breath = 0; add(3, { kind: 'puff', x: cx + S.breath[0] * A.width * ck - 6, y: cy + S.breath[1] * A.height * ck, vx: [-40, -20], vy: [-16, -4], life: [1, 1.5], size: [10, 18] }); }
      step(dt); shake = Math.max(0, shake - dt * 4);
      g.clearRect(0, 0, W, H); g.drawImage(img['_' + S.room], 0, 0, W, H);
      const c = img['_' + S.cur + (open ? '-b' : '-a')]; g.save(); g.globalAlpha = .35; g.fillStyle = '#14101e'; g.beginPath(); g.ellipse(cx + c.width * ck / 2, F, c.width * ck * .48, 14, 0, 0, 7); g.fill(); g.restore(); g.drawImage(c, cx + Math.sin(t * 70) * 7 * shake, F - c.height * ck + 6, c.width * ck, c.height * ck);
      for (const [n, x] of S.squad) merc(n, 'idle', W * x);
      const ph = t < T0 ? 'walk' : open ? 'celebrate' : (t - T0) % beat < .3 ? (S.pose === 'work' ? 'work' : 'windup') : S.pose === 'work' ? 'work-b' : 'attack', w = Math.min(1, t / T0), x = from + (end - from) * w;
      merc(S.act, ph === 'walk' ? (Math.floor(t * 7) % 2 ? 'walk-b' : 'walk') : S.far && t > T0 + beat && !open ? 'attack' : ph, x);
      if (ball) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(soft('#ff8a2a'), ball.cx - 60, ball.cy - 60, 120, 120); g.restore(); }
      drawP(); cv.dataset.t = t.toFixed(2); cv.dataset.open = open; if (done < 0 || t < done + 6) requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }
  document.querySelectorAll('[data-demo]').forEach((b) => b.onclick = async () => { try { await audio(); ac.resume(); } catch (e) { console.warn('no sound', e); } go(b.dataset.demo); });
  const m = document.getElementById('demo-mute'); m.onclick = () => { snd = !snd; m.setAttribute('aria-pressed', !snd); };
  const poster = async () => { const S = D.scenes[Object.keys(D.scenes)[0]]; const i = new Image(); i.onload = () => { if (!run) g.drawImage(i, 0, 0, W, H); }; i.src = 'pilot/scene-3a.webp'; }; poster();
})();
