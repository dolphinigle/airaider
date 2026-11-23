// E-0395 mock: the board, the places, the run (two real fights from the sim replayed with the proposed effects), coming home.
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + Math.random() * (b - a);
const HAS_PLACES = typeof window.Places === 'object' && typeof window.Places.draw === 'function';

// ------------------------------------------------------------------ the cast
const MERC = {
  brann: { name: 'Brann', cls: 'Melee', type: 'Fire', move: 'Kindling Cleave', mech: 'Slow Cleave', mc: 'var(--c-brann)', hex: '#ff8a3d', melee: true, aura: 'aura-fire' },
  lyse: { name: 'Lyse', cls: 'Ranged', type: 'Physical', move: 'Hamstring Shot', mech: 'Weaken', mc: 'var(--c-lyse)', hex: '#7fd6a0', shot: 'arrow' },
  mira: { name: 'Mira', cls: 'Spirit', type: 'Spirit', move: 'Sun Bulwark', mech: 'Shield Wall', mc: 'var(--c-mira)', hex: '#ffd970', shot: 'orb' },
  ines: { name: 'Ines', cls: 'Melee', type: 'Physical', mc: 'var(--c-ines)', hex: '#e07a6a' },
  sela: { name: 'Sela', cls: 'Ranged', type: 'Frost', mc: 'var(--c-sela)', hex: '#8fdcff' },
};
const SIMID = { m7: 'brann', m8: 'lyse', m9: 'mira' };
const mid = id => SIMID[id] || id;
const FOE_LABEL = { 'Support Mage': 'Orc Shaman', Paladin: 'Orc Paladin', Rogue: 'Goblin Rogue', Thrower: 'Goblin Thrower', Witch: 'Orc Witch', Heavyweight: 'Ogre Heavyweight', 'Animal Master': 'Gorruk', Alchemist: 'Goblin Alchemist' };
const CASTS = new Set(['selfheal', 'guard', 'area', 'areadot', 'heal', 'ward', 'rally', 'inspire', 'empower']);
const STATUS = { weak: ['⬇', 'Weakened', 'st-weak'], poison: ['☠', 'Poisoned', 'st-poison'], stun: ['💫', 'Stunned', 'st-stun'] };
const ABIL_LABEL = { heal: 'Heal', selfheal: 'Self Heal', guard: 'Guard', area: 'Area Attack', areadot: 'Area DoT', dot: 'Poison Strike', heavy: 'Heavy Attack', stun: 'Stun', rally: 'Rally', empower: 'Empower' };
const EL = { // particle palettes by damage type
  Fire: ['#fff3b0', '#ffc35a', '#ff7a2b', '#e0381a'], Physical: ['#ffffff', '#f1ead6', '#cfc6ae'], Spirit: ['#fffbe0', '#ffe68a', '#f2c443'],
  Frost: ['#effcff', '#a8e8ff', '#5ab8f0'], Poison: ['#e8ffd0', '#9be86a', '#4fa83a'], Foe: ['#ffffff', '#ffd0c4', '#ff6a55'],
};

// ------------------------------------------------------------------ a stage: painted layers (canvas), sprites (DOM), particles (canvas), HUD
function makeStage(root) {
  root.innerHTML = '<div class="cam"><canvas class="bg"></canvas><div class="world"></div><canvas class="fxc"></canvas></div><div class="dim"></div><div class="vig"></div><div class="hud"></div>';
  const S = {
    root, cam: $('.cam', root), bgc: $('.bg', root), world: $('.world', root), fxc: $('.fxc', root), hud: $('.hud', root), dimEl: $('.dim', root), vigEl: $('.vig', root),
    place: { terrain: 'ford', time: .35, weather: 'clear', dressing: 'none', dressingAt: 0, layers: null },
    scroll: 0, units: {}, parts: [], speed: 1, juice: true, active: false, W: 0, H: 0, dpr: Math.min(2, window.devicePixelRatio || 1),
    V: 0, timers: [], freezeUntil: 0, slowUntil: 0, shakeA: 0, shakeT: 0, zoom: 1, zoomTo: 1, zx: .5, zy: .7, gen: 0, onTick: null, last: 0,
  };
  S.bg = S.bgc.getContext('2d'); S.fx = S.fxc.getContext('2d');
  S.resize = () => {
    const r = root.getBoundingClientRect(); if (!r.width) return;
    S.W = r.width; S.H = r.height;
    for (const c of [S.bgc, S.fxc]) { c.width = Math.round(S.W * S.dpr); c.height = Math.round(S.H * S.dpr); }
    Object.values(S.units).forEach(u => S.placeU(u));
  };
  new ResizeObserver(S.resize).observe(root);
  // ---- clocks: V is the visual clock (frozen in a hit-stop, slowed in a slow-motion); every delay below runs on it
  S.rate = now => (now < S.freezeUntil ? 0 : now < S.slowUntil ? .3 : 1) * S.speed;
  S.sleep = (ms) => { const g = S.gen; return new Promise((res, rej) => S.timers.push({ t: S.V + ms / 1000, fn: () => (g === S.gen ? res() : rej('stale')) })); };
  S.after = (ms, fn) => { const g = S.gen; S.timers.push({ t: S.V + ms / 1000, fn: () => { if (g === S.gen) fn(); } }); };
  S.reset = () => { S.gen++; S.timers.length = 0; S.parts.length = 0; S.freezeUntil = S.slowUntil = 0; S.onTick = null; S.zoomTo = 1; S.shakeA = 0; S.dimEl.classList.remove('on'); S.vigEl.classList.remove('on'); S.world.innerHTML = ''; S.hud.innerHTML = ''; S.units = {}; };
  S.hitstop = ms => { if (!S.juice) return; S.freezeUntil = Math.max(S.freezeUntil, performance.now() + ms); };
  S.slowmo = ms => { if (!S.juice) return; S.slowUntil = Math.max(S.slowUntil, performance.now() + ms); };
  S.shake = (a, ms = 260) => { if (!S.juice) return; S.shakeA = Math.max(S.shakeA, a); S.shakeT = ms / 1000; S.shakeT0 = S.shakeT; };
  S.punch = (z, x, y, ms = 420) => { if (!S.juice) return; S.zoomTo = z; S.zx = x; S.zy = y; S.after(ms, () => { S.zoomTo = 1; }); };
  // ---- the frame loop
  const loop = now => {
    requestAnimationFrame(loop);
    if (!S.active || !S.W) { S.last = now; return; }
    const dtR = Math.min(.05, (now - (S.last || now)) / 1000); S.last = now;
    const dt = dtR * S.rate(now);
    S.V += dt;
    for (let i = 0; i < S.timers.length; i++) { const t = S.timers[i]; if (t.t <= S.V) { S.timers.splice(i--, 1); t.fn(); } }
    if (S.onTick) S.onTick(dt, dtR);
    // camera: shake decays, zoom eases
    let sx = 0, sy = 0;
    if (S.shakeT > 0) { S.shakeT -= dtR; const k = Math.max(0, S.shakeT / S.shakeT0); sx = rnd(-1, 1) * S.shakeA * k; sy = rnd(-1, 1) * S.shakeA * k * .6; } else S.shakeA = 0;
    S.zoom = lerp(S.zoom, S.zoomTo, 1 - Math.pow(.0005, dtR));
    S.cam.style.transformOrigin = `${S.zx * 100}% ${S.zy * 100}%`;
    S.cam.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) scale(${S.zoom.toFixed(4)})`;
    drawBg(S, now);
    stepParts(S, dt); drawParts(S);
  };
  requestAnimationFrame(loop);
  // ---- units
  S.uh = () => S.H * (S.H / S.W > .5 ? .36 : .45);
  S.sx = u => (u.anchor ? u.wx - (S.scroll * (u.par ?? 1)) / S.W : u.x);
  S.placeU = u => {
    const uh = S.uh(), k = u.scale || 1, h = uh * (u.foe ? 1.5 : 1) * k, nw = 1.25 * uh * k, wide = u.wide, w = wide ? nw * 2 : nw, cx = S.sx(u) * S.W;
    u.el.style.height = h + 'px'; u.el.style.width = w + 'px'; u.el.style.setProperty('--nw', nw + 'px');
    const left = (u.foe || u.flip) ? (wide ? cx + nw / 2 - w : cx - nw / 2) : cx - nw / 2;
    u.el.style.left = left + 'px'; u.el.style.bottom = (u.bottom ?? 5) + '%';
    u.cx = cx; u.cy = S.H * (1 - (u.bottom ?? 5) / 100) - h * (u.foe ? .36 : .45); u.top = S.H * (1 - (u.bottom ?? 5) / 100) - h * (u.foe ? .78 : .9);
    if (u.bar) { u.bar.style.left = cx + 'px'; u.bar.style.width = Math.max(44, nw * .42) + 'px'; u.bar.style.bottom = Math.max(1, (u.bottom ?? 5) - 3.2) + '%'; }
    if (u.tagEl) u.tagEl.style.left = cx + 'px';
    if (u.stx) { u.stx.style.left = cx + 'px'; u.stx.style.bottom = ((u.bottom ?? 5) + .6) + '%'; }
  };
  S.add = (id, art, o = {}) => {
    const u = { id, art, x: o.x ?? .5, wx: o.wx, anchor: o.wx != null, par: o.par, foe: !!o.foe, flip: !!o.flip, scale: o.scale, hp: o.hp ?? 100, max: o.max ?? o.hp ?? 100, name: o.name || '', bottom: o.bottom, f: '' };
    u.el = el('div', `u${u.foe ? ' foe' : ''}${u.flip ? ' flipped' : ''}${o.cls ? ' ' + o.cls : ''}`); u.bd = el('div', 'bd'); u.img = el('img'); u.img.alt = u.name; u.bd.appendChild(u.img); u.el.appendChild(u.bd);
    if (o.z) u.el.style.zIndex = o.z;
    S.world.appendChild(u.el);
    if (o.bar) { u.bar = el('div', `hpb${u.foe ? ' foe' : ''}`, '<s></s><i></i><span class="ward"></span><b></b>'); S.world.appendChild(u.bar); u.stx = el('div', 'stx'); S.world.appendChild(u.stx); }
    S.units[id] = u; S.frame(u, o.frame || 'idle'); if (u.bar) S.setHp(u, u.hp, true);
    return u;
  };
  S.frame = (u, f) => { const key = `${u.art}-${f}`; if (!A[key]) return; u.f = f; u.img.src = A[key]; u.wide = (f === 'attack' || f === 'cast') && !/^(skeletons|cultists|beasts|bandits)/.test(u.art); S.placeU(u); };
  S.setHp = (u, hp, now) => {
    u.hp = clamp(hp, 0, u.max); if (!u.bar) return;
    const p = (100 * u.hp / u.max) + '%'; $('i', u.bar).style.width = p; if (now) $('s', u.bar).style.width = p; else requestAnimationFrame(() => { $('s', u.bar).style.width = p; });
    $('b', u.bar).textContent = `${u.name && S.W > 640 ? u.name + ' ' : ''}${Math.ceil(u.hp)}`;
  };
  // D-1103 point 187: the rest pose. A foe weakened or poisoned idles in its injured (kneeling) frame; hurt stays the flinch when hit
  S.rest = u => { if (u.hp <= 0) return; S.frame(u, u.injured && A[`${u.art}-kneel`] ? 'kneel' : 'idle'); };
  S.setStatus = (u, set) => {
    const key = [...set].sort().join(','); if (u.stKey === key) return; u.stKey = key;
    if (u.stx) u.stx.innerHTML = [...set].map(k => `<span class="${STATUS[k][2]}">${STATUS[k][0]} ${STATUS[k][1]}</span>`).join('');
    const inj = u.foe && (set.has('weak') || set.has('poison'));
    if (inj !== !!u.injured) { u.injured = inj; if (u.f === 'idle' || u.f === 'idle-b' || u.f === 'kneel') S.rest(u); }
    u.el.classList.toggle('poison', set.has('poison'));
  };
  S.tag = (u, text, cls = '') => { u.tagEl?.remove(); const t = el('div', `tagd ${cls}`, text); t.style.bottom = (u.foe ? 82 : 70) + '%'; S.world.appendChild(t); u.tagEl = t; S.placeU(u); return t; };
  S.say = (u, text, ms = 2200) => {
    $$('.say', S.hud).forEach(s => s.remove()); const s = el('div', 'say', text);
    s.style.left = clamp(S.sx(u), .08, .8) * 100 + '%'; s.style.bottom = (u.foe ? 80 : 66) + '%'; S.hud.appendChild(s);
    S.after(ms, () => s.remove()); return s;
  };
  S.num = (u, text, o = {}) => {
    const n = el('div', `num${o.badge ? ' hasb' : ''}`, `${o.badge ? `<span class="bws">${o.badge}</span>` : ''}${text}${o.word ? `<span class="w">${o.word}</span>` : ''}`);
    n.style.setProperty('--fs', (o.size || 18) + 'px'); n.style.setProperty('--c', o.color || '#fff'); n.style.setProperty('--dur', (o.dur || 1.05) + 's'); n.style.setProperty('--dx', (o.dx ?? rnd(-16, 16)) + 'px');
    const now = performance.now(); u.numAt = (u.numAt || []).filter(x => now - x < 450); const stack = u.numAt.length; u.numAt.push(now); // numbers landing together stack, not overlap
    n.style.left = (u.cx / S.W * 100 + (o.ox || 0) + stack * 2.2) + '%'; n.style.top = ((u.top - 6) / S.H * 100 + (o.oy || 0) - stack * 7) + '%';
    S.hud.appendChild(n); setTimeout(() => n.remove(), (o.dur || 1.05) * 1000 / S.speed + 400); return n;
  };
  S.label = (u, text, sub, foe) => {
    const n = el('div', `ulabel${foe ? ' foe' : ''}`, `${text}${sub ? `<small>${sub}</small>` : ''}`);
    n.style.left = (u.cx / S.W * 100) + '%'; n.style.top = Math.max(1, (u.top - 34) / S.H * 100) + '%'; S.hud.appendChild(n); setTimeout(() => n.remove(), 1300); return n;
  };
  S.banner = (html, cls = '', ms = 1600) => { const b = el('div', `banner ${cls}`, html); S.hud.appendChild(b); if (ms) S.after(ms, () => { b.classList.add('out'); S.after(450, () => b.remove()); }); return b; };
  S.flash = (u, ms = 70) => { if (!S.juice) return; u.el.classList.add('flash'); setTimeout(() => u.el.classList.remove('flash'), ms); };
  S.lunge = (u, dx, ms = 230) => { if (!S.juice) return; u.bd.style.transform = `translateX(${dx}px)`; S.after(ms, () => { u.bd.style.transform = ''; }); };
  S.knock = (u, dx) => { if (!S.juice) return; u.bd.style.transition = 'transform .06s'; u.bd.style.transform = `translateX(${dx}px)`; S.after(110, () => { u.bd.style.transition = ''; u.bd.style.transform = ''; }); };
  return S;
}

// ------------------------------------------------------------------ the background: Places.draw (code-drawn stand-ins for painted layers)
function drawBg(S, now) {
  const c = S.bg; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  if (HAS_PLACES) {
    try { Places.draw(c, S.W, S.H, { ...S.place, scroll: S.scroll, now, groundY: .95 }); return; } catch (e) { console.error(e); }
  }
  const g = c.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, '#6b8bb0'); g.addColorStop(.7, '#c9b48a'); g.addColorStop(.72, '#4d5a33'); g.addColorStop(1, '#2a2f1c');
  c.fillStyle = g; c.fillRect(0, 0, S.W, S.H);
}

// ------------------------------------------------------------------ particles (one small system: sparks, embers, rings, slashes, shards, motes, projectiles)
function burst(S, kind, x, y, n, o = {}) {
  if (!S.juice) return;
  const pal = EL[o.el || 'Physical'] || EL.Physical, P = S.parts, s = o.size || 1;
  for (let i = 0; i < n; i++) {
    const a = o.dir != null ? o.dir + rnd(-o.spread || -.9, o.spread || .9) : rnd(0, Math.PI * 2), v = rnd(.35, 1) * (o.v || 380) * s;
    const col = pal[(Math.random() * pal.length) | 0];
    if (kind === 'spark') P.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 600, life: rnd(.18, .4), t: 0, col, w: rnd(1.5, 3) * s });
    if (kind === 'ember') P.push({ k: 'ember', x: x + rnd(-14, 14) * s, y: y + rnd(-10, 10) * s, vx: rnd(-60, 60) * s, vy: -rnd(40, 170) * s, g: -40, life: rnd(.5, 1.1), t: 0, col, r: rnd(2, 4.5) * s });
    if (kind === 'mote') P.push({ k: 'ember', x: x + rnd(-26, 26) * s, y: y + rnd(-30, 20) * s, vx: rnd(-20, 20), vy: -rnd(20, 80) * s, g: -10, life: rnd(.6, 1.2), t: 0, col, r: rnd(2, 4) * s });
    if (kind === 'shard') P.push({ k: 'shard', x, y, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v * .8 - 120, g: 900, life: rnd(.35, .7), t: 0, col, r: rnd(4, 8) * s, rot: rnd(0, 6), vr: rnd(-12, 12) });
    if (kind === 'drop') P.push({ k: 'shard', x, y, vx: Math.cos(a) * v * .5, vy: Math.sin(a) * v * .5 - 140, g: 1100, life: rnd(.3, .55), t: 0, col, r: rnd(2, 4) * s, rot: 0, vr: 0 });
  }
}
const ring = (S, x, y, col, r = 60, w = 4, life = .32) => S.juice && S.parts.push({ k: 'ring', x, y, col, r0: 6, r1: r, w, life, t: 0 });
const slash = (S, x, y, col, size = 1, dir = 1) => S.juice && S.parts.push({ k: 'slash', x, y, col, s: size, dir, life: .24, t: 0 });
const proj = (S, kind, x0, y0, x1, y1, col, dur) => S.juice && S.parts.push({ k: 'proj', kind, x0, y0, x1, y1, col, life: dur, t: 0, trail: [] });
function stepParts(S, dt) {
  const P = S.parts;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; }
    if (p.vx != null) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt; }
    if (p.k === 'proj') { const k = p.t / p.life, x = lerp(p.x0, p.x1, k), y = lerp(p.y0, p.y1, k) - Math.sin(k * Math.PI) * (p.kind === 'arrow' ? 26 : 10); p.trail.push([x, y]); if (p.trail.length > 9) p.trail.shift(); p.cx = x; p.cy = y; }
  }
}
function drawParts(S) {
  const c = S.fx; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, S.W, S.H);
  for (const p of S.parts) {
    const k = p.t / p.life, a = 1 - k;
    if (p.k === 'shard') { c.globalCompositeOperation = 'source-over'; c.globalAlpha = a; c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); c.moveTo(0, -p.r); c.lineTo(p.r * .5, p.r * .6); c.lineTo(-p.r * .5, p.r * .6); c.closePath(); c.fill(); c.restore(); continue; }
    c.globalCompositeOperation = 'lighter';
    if (p.k === 'spark') { c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = p.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); c.stroke(); }
    else if (p.k === 'ember') { c.globalAlpha = a * (.7 + .3 * Math.sin(p.t * 30)); const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3); gr.addColorStop(0, p.col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.r * 3, 0, 7); c.fill(); }
    else if (p.k === 'ring') { c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = p.w * a + .5; c.beginPath(); c.arc(p.x, p.y, lerp(p.r0, p.r1, 1 - Math.pow(1 - k, 2)), 0, 7); c.stroke(); }
    else if (p.k === 'slash') {
      const R = 70 * p.s, st = -1.2 + k * 1.6;
      c.globalAlpha = a; c.lineCap = 'round';
      for (let j = 0; j < 3; j++) { c.strokeStyle = j === 2 ? '#fff' : p.col; c.lineWidth = (14 - j * 5) * p.s * a + 1; c.beginPath(); c.arc(p.x - 20 * p.dir, p.y + 6, R - j * 4, st - .9, st + .5); c.stroke(); }
    } else if (p.k === 'proj' && p.cx != null) {
      c.globalAlpha = 1; c.strokeStyle = p.col; c.lineCap = 'round';
      for (let j = 1; j < p.trail.length; j++) { c.globalAlpha = j / p.trail.length * .8; c.lineWidth = (p.kind === 'orb' ? 9 : 3) * j / p.trail.length; c.beginPath(); c.moveTo(p.trail[j - 1][0], p.trail[j - 1][1]); c.lineTo(p.trail[j][0], p.trail[j][1]); c.stroke(); }
      c.globalAlpha = 1;
      if (p.kind === 'orb') { const gr = c.createRadialGradient(p.cx, p.cy, 0, p.cx, p.cy, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, p.col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.cx, p.cy, 16, 0, 7); c.fill(); }
      else { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.cx, p.cy, 3, 0, 7); c.fill(); }
    }
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

// ------------------------------------------------------------------ loot on the stage (E-0394's approved pop, then into the HUD bag)
const sparks = () => Array.from({ length: 7 }, (_, k) => `<span class="sp" style="--a:${k * 51 + 10}deg;--d:${(k * 170) % 1000}ms">✦</span>`).join('');
function bagHud(S, bag) {
  let b = $('.bagh', S.hud); if (!b) { b = el('div', 'bagh'); S.hud.appendChild(b); }
  b.innerHTML = `<span class="ic">🎒</span><span>🪙 ${bag.gold}</span><span class="items">${bag.items.map(x => (x.ic ? `<img src="${x.ic}" alt="">` : `<span class="em">${x.unk ? '❔' : x.em}</span>`)).join('')}</span>`;
  return b;
}
async function lootShow(S, items, from, bag, claim) {
  const box = el('div', 'lootshow'); S.hud.appendChild(box);
  const nodes = items.map(x => { const d = el('div', `li ${x.r || ''}`, `<div class="art"><div class="rays"></div><div class="glow"></div>${x.unk ? '<div class="unk">?</div>' : x.ic ? `<img src="${x.ic}" alt="">` : `<span class="em">${x.em}</span>`}${sparks()}</div><span class="nm">${x.label}</span>`); box.appendChild(d); return d; });
  const sr = S.root.getBoundingClientRect();
  nodes.forEach((d, k) => { const src = items[k].from || from, r = d.getBoundingClientRect(); d.style.transition = 'none'; d.style.opacity = '0'; d.style.transform = `translate(${sr.left + src.x * sr.width - (r.left + r.width / 2)}px, ${sr.bottom - src.b / 100 * sr.height - (r.top + r.height / 2)}px) scale(.2)`; });
  void box.offsetWidth;
  for (const d of nodes) { await S.sleep(220); SFX.coin(nodes.indexOf(d)); d.style.transition = ''; d.style.opacity = '1'; d.style.transform = ''; burst(S, 'mote', d.getBoundingClientRect().left - sr.left + 40, 90, 8, { el: 'Spirit' }); }
  await (claim ? claim() : S.sleep(1600)); // auto: held to be read; click mode: waits for Claim
  const hb = bagHud(S, bag.before || bag); SFX.claim();
  nodes.forEach((d, k) => setTimeout(() => {
    const art = $('.art', d), r = art.getBoundingClientRect(), t = hb.getBoundingClientRect();
    const f = el('div', 'flyer', $('img, .em, .unk', art).outerHTML); Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(f); d.style.opacity = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(f.style, { left: (t.left + 10) + 'px', top: (t.top) + 'px', transform: 'scale(.3)', opacity: '0' })));
    setTimeout(() => f.remove(), 950);
  }, k * 150));
  await S.sleep(150 * items.length + 700);
  box.remove(); const b2 = bagHud(S, bag); b2.classList.remove('bump'); void b2.offsetWidth; b2.classList.add('bump');
}

// ------------------------------------------------------------------ the fight replay: the sim's events, drawn
const tierOf = (h, t, isLastKill, killsBig) => {
  const share = h.amount / Math.max(1, t.max), crit = h.tags.includes('crit'), weak = h.tags.some(x => x.startsWith('weak to'));
  if (h.hp === 0 && (isLastKill || killsBig)) return 3;
  if (share >= .3 || (crit && weak)) return 3;
  if (crit || weak || h.hp === 0 || share >= .15) return 2;
  return 1;
};
function playFight(S, fight, o) {
  const ev = fight.events, units = S.units, start = ev[0];
  const big = new Set(fight.foes.filter(f => f.ver !== 'normal').map(f => f.id));
  const lastDownAt = Math.max(...ev.filter(e => e.t === 'down' && e.side === 'foe').map(e => e.at));
  const st = o.stats; // live tallies, kept across fights
  const nextAt = {}, lastAt = {};
  for (const u of start.units) { nextAt[mid(u.id)] = u.first; lastAt[mid(u.id)] = 0; }
  const killer = {};
  let lastCut = -9, T = 0;
  const win = {}, addW = (id, k, a, b) => (win[mid(id)] ??= []).push({ k, a, b });
  const cdOf = Object.fromEntries(start.units.map(u => [u.id, u.cooldown])), abOf = Object.fromEntries(start.units.map(u => [u.id, u.ability]));
  const lastTick = (id, from) => { let at = from; for (const x of ev) if (x.t === 'hurt' && x.unit === id && x.cause === 'DoT' && x.at > at && x.at - at <= 1.3) at = x.at; return at; };
  for (const e of ev) if (e.t === 'act') {
    for (const h of e.hits) { if (abOf[e.unit] === 'weaken' && h.amount > 0) addW(h.to, 'weak', e.at, e.at + (cdOf[e.unit] || 2)); if (h.tags.includes('DoT')) addW(h.to, 'poison', e.at, lastTick(h.to, e.at) + .3); }
    for (const h of e.help || []) if (h.kind === 'push') addW(h.to, 'stun', e.at, e.at + .9);
  }
  const statusTick = () => { for (const [id, ws] of Object.entries(win)) { const u = units[id]; if (!u || u.hp <= 0) { if (u) S.setStatus(u, new Set()); continue; } S.setStatus(u, S.juice ? new Set(ws.filter(w => T >= w.a && T < w.b).map(w => w.k)) : new Set()); } };
  const Q = [];
  for (const e of ev) {
    if (e.t === 'act') {
      const atk = units[mid(e.unit)], merc = e.side === 'merc';
      const maxTier = Math.max(1, ...e.hits.map(h => { const t = units[mid(h.to)]; return t ? tierOf(h, t, h.hp === 0 && e.at === lastDownAt && !merc ? false : (h.hp === 0 && e.at === lastDownAt), big.has(h.to)) : 1; }));
      Q.push({ t: Math.max(0, e.at - .34), k: 'wind', e, atk, merc, maxTier });
      if (merc && (MERC[mid(e.unit)]?.shot)) Q.push({ t: Math.max(0, e.at - .16), k: 'shoot', e, atk });
      if (merc && MERC[mid(e.unit)]?.melee) Q.push({ t: Math.max(0, e.at - .1), k: 'lunge', e, atk });
      Q.push({ t: e.at, k: 'act', e, atk, merc, maxTier });
    } else Q.push({ t: e.at, k: e.t, e });
  }
  Q.sort((a, b) => a.t - b.t || (a.k === 'down' ? 1 : 0) - (b.k === 'down' ? 1 : 0));
  return new Promise((resolve, reject) => {
    const g = S.gen;
    S.onTick = (dt) => {
      if (g !== S.gen) { reject('stale'); return; }
      T += dt;
      while (Q.length && Q[0].t <= T) {
        const q = Q.shift();
        try { handle(q); } catch (err) { console.error(err); }
        if (q.k === 'fightEnd') { for (const u of Object.values(units)) if (u.stx) S.setStatus(u, new Set()); S.onTick = null; o.strip && o.strip(T, nextAt, lastAt, true); resolve(q.e); return; }
        if (S.rate(performance.now()) === 0) break; // a hit-stop began: the rest waits
      }
      statusTick();
      o.strip && o.strip(T, nextAt, lastAt);
      if (o.clock) o.clock.textContent = `${T.toFixed(1)} s`;
    };
  });
  function handle(q) {
    const e = q.e, J = S.juice;
    if (q.k === 'wind') {
      if (!q.atk || q.atk.hp <= 0) return;
      if (J) S.frame(q.atk, q.merc ? 'windup' : CASTS.has(abilOf(e.unit)) ? 'cast-windup' : 'windup');
      // a big moment is announced before it lands: the merc's cut-in holds the fight (the anticipation)
      if (J && q.merc && q.maxTier >= 3 && T - lastCut > 2.5) { lastCut = T; cutin(S, mid(e.unit)); SFX.swish(); S.hitstop(480); }
      return;
    }
    if (q.k === 'shoot') { const m = MERC[mid(e.unit)], t = units[mid(e.hits[0]?.to)]; if (t && q.atk && S.juice) SFX.shot(); if (t && q.atk) proj(S, m.shot, q.atk.cx + 30, q.atk.cy - 10, t.cx, t.cy, m.shot === 'orb' ? m.hex : '#fff', .16); return; }
    if (q.k === 'lunge') { const t = units[mid(e.hits[0]?.to)]; if (t && q.atk) S.lunge(q.atk, Math.max(0, (t.cx - q.atk.cx) - S.uh() * .55), 260); return; }
    if (q.k === 'act') return act(q);
    if (q.k === 'hurt') { const u = units[mid(e.unit)]; if (!u) return; S.setHp(u, e.hp); if (e.amount >= 2) S.num(u, `−${fmt(e.amount)}`, { size: 13, color: '#b8f08a', dur: .8 }); if (u.foe === false && st[mid(e.unit)]) st[mid(e.unit)].taken += e.amount; return; }
    if (q.k === 'down') return down(e);
    if (q.k === 'heal') return;
  }
  function abilOf(id) { return fight.foes.find(f => f.id === id)?.ability; }
  function act(q) {
    const e = q.e, a = q.atk, J = S.juice, merc = q.merc;
    if (!a || a.hp <= 0) return;
    const id = mid(e.unit), M = MERC[id], cast = !merc && CASTS.has(abilOf(e.unit));
    S.frame(a, merc ? 'attack' : cast ? 'cast' : 'attack');
    S.after(merc ? 380 : 320, () => { if (a.hp > 0 && (a.f === 'attack' || a.f === 'cast')) S.rest(a); });
    if (merc) { lastAt[id] = e.at; nextAt[id] = e.next; o.pulse && o.pulse(id); }
    else { lastAt[e.unit] = e.at; nextAt[e.unit] = e.next; }
    // the ability's name over the user, the rule that touched it under it (Lumbering +15%, Slow Start +2%)
    if (J) {
      const rule = (e.tags || []).filter(t => /%/.test(t)).join(' · ');
      if (merc) S.label(a, M.move, rule || null);
      else if (cast) S.label(a, ABIL_LABEL[abilOf(e.unit)] || e.move, null, true);
    }
    if (merc && J && M.melee) SFX.slash();
    if (merc && J && M.melee) slash(S, (units[mid(e.hits[0]?.to)] || a).cx, (units[mid(e.hits[0]?.to)] || a).cy - 10, EL[M.type][2], 1 + (q.maxTier - 1) * .25);
    let worst = 0, anyWeak = false, anyCrit = false;
    e.hits.forEach((h, i) => {
      const t = units[mid(h.to)]; if (!t) return;
      const tier = tierOf(h, t, h.hp === 0 && e.at === lastDownAt, big.has(h.to)); worst = Math.max(worst, tier);
      const blocked = h.tags.find(x => x.startsWith('block')), weak = h.tags.some(x => x.startsWith('weak to')), crit = h.tags.includes('crit'), dot = h.tags.includes('DoT'); if (weak) anyWeak = true; if (crit) anyCrit = true;
      const type = merc ? (M.type === 'Fire' && !h.tags.some(x => x.startsWith('weak to')) && !(e.tags || []).includes('to Fire') ? 'Physical' : M.type) : dot ? 'Poison' : 'Foe';
      S.setHp(t, h.hp);
      if (merc && st[id]) { st[id].dealt += h.amount; if (weak) st[id].weak++; if (crit) st[id].crits++; if (h.amount > st[id].best.amount) st[id].best = { amount: h.amount, on: t.name, weak, crit, move: M.move }; }
      if (!merc && st[mid(h.to)]) st[mid(h.to)].taken += h.amount;
      if (h.hp === 0 && merc) killer[h.to] = id;
      // the impact
      if (h.amount > 0.05) { S.flash(t, tier >= 2 ? 90 : 55); if (t.hp > 0 && tier >= 2 && t.f !== 'hurt') { S.frame(t, 'hurt'); S.after(260, () => { if (t.hp > 0 && t.f === 'hurt') S.rest(t); }); } }
      S.knock(t, (t.foe ? 1 : -1) * (tier * 5));
      const sz = J ? [0, 15, 22, 32][tier] : 16;
      const col = !J ? '#fff' : weak ? 'var(--fire)' : crit ? '#ffe066' : merc ? '#fff' : '#ffb0a0';
      const EICON = { Fire: '🔥', Frost: '❄️', Spirit: '✨', Storm: '⚡', Dark: '🌑' };
      const badge = J ? [weak ? `<b class="bw weak">${EICON[M?.type] || ''}WEAK</b>` : '', crit ? '<b class="bw crit">💥CRIT</b>' : ''].join('') : '';
      const weakened = h.tags.find(x => /^weak −/.test(x));
      const word = J ? (badge ? null : weakened ? `⬇ ${weakened.replace('weak ', '')}` : blocked ? `🛡 ${blocked.replace('block ', '')}` : null) : (h.tags.filter(x => !x.startsWith('cleave') && x !== 'DoT')[0] || null);
      if (h.amount >= 1 || tier >= 2) S.after(i * 70, () => S.num(t, fmt(h.amount), { size: sz, color: col, word, badge, dur: badge ? 1.5 : tier >= 3 ? 1.35 : 1.05 }));
      else if (blocked && J) S.num(t, '🛡', { size: 14, color: 'var(--ward)', dur: .7 });
      if (J) {
        const pe = EL[type] ? type : 'Physical', n = [0, 6, 14, 26][tier];
        burst(S, 'spark', t.cx, t.cy, n, { el: pe, dir: t.foe ? 0 : Math.PI, spread: 1.1, v: 420 });
        if (type === 'Fire') { burst(S, 'ember', t.cx, t.cy, n + 6, { el: 'Fire', size: 1 + tier * .2 }); ring(S, t.cx, t.cy, '#ff9a4a', 40 + tier * 22, 3 + tier); }
        if (type === 'Spirit') { burst(S, 'mote', t.cx, t.cy, n, { el: 'Spirit' }); ring(S, t.cx, t.cy, '#ffe68a', 36 + tier * 18, 3); }
        if (type === 'Poison') burst(S, 'mote', t.cx, t.cy, 8, { el: 'Poison' });
        if (!merc) burst(S, 'drop', t.cx, t.cy, 4 + tier * 3, { el: 'Foe', v: 260 });
        if (tier >= 2) ring(S, t.cx, t.cy, '#fff', 30 + tier * 14, 2);
      }
      
    });
    if (J && worst) { SFX.hit(merc ? (anyWeak ? M.type : M.type === 'Fire' ? 'Physical' : M.type) : e.hits.some(h => h.tags.includes('DoT')) ? 'Poison' : 'Foe', worst); if (anyWeak) SFX.weak(); if (anyCrit) SFX.crit(); }
    if (J) {
      if (worst === 2) { S.hitstop(70); S.shake(4, 180); }
      if (worst >= 3) { S.hitstop(150); S.shake(10, 320); const t = units[mid(e.hits.find(h => h.amount > 0)?.to)]; if (t) S.punch(1.06, t.cx / S.W, t.cy / S.H, 480); }
    }
    for (const h of e.help || []) {
      const t = units[mid(h.to)]; if (!t) continue;
      if (h.kind === 'ward') { if (merc && st[id]) st[id].warded += h.amount; const w = $('.ward', t.bar); if (w) { w.classList.add('on'); S.after(1600, () => w.classList.remove('on')); } if (J && merc) { SFX.ward(); ring(S, t.cx, t.cy, '#7fb8ff', 70, 5, .45); S.num(t, `+${fmt(h.amount)}`, { size: 14, color: 'var(--ward)', word: 'WARD', oy: 4 }); } }
      if (h.kind === 'heal') { S.setHp(t, h.hp); S.num(t, `+${fmt(h.amount)}`, { size: 15, color: 'var(--ok-l)' }); if (J) burst(S, 'mote', t.cx, t.cy, 10, { el: 'Poison' }); }
      if (h.kind === 'push') { nextAt[mid(h.to)] = h.next; if (J) S.num(t, 'STUNNED', { size: 13, color: '#d9b8ff', oy: -4, dur: .9 }); }
      if (h.kind === 'rally') { if (J) { t.el.classList.add('rallied'); S.after(700, () => t.el.classList.remove('rallied')); } nextAt[h.to] = h.next; }
    }
  }
  function down(e) {
    const u = units[mid(e.unit)]; if (!u) return; const J = S.juice;
    if (e.side === 'foe') {
      const last = e.at === lastDownAt && ev.filter(x => x.t === 'down' && x.side === 'foe' && x.at === lastDownAt).pop() === e;
      const bigOne = big.has(e.unit) || last;
      const k = killer[e.unit];
      S.flash(u, 140); S.knock(u, bigOne ? 34 : 18); if (J) SFX.kill(bigOne);
      S.after(J ? 150 : 0, () => { S.frame(u, 'corpse'); u.el.classList.remove('aura-boss', 'aura-elite'); if (u.bar) u.bar.style.opacity = '0'; });
      if (J) { burst(S, 'spark', u.cx, u.cy, bigOne ? 30 : 12, { el: 'Foe', v: 300 }); burst(S, 'drop', u.cx, u.cy + 20, 10, { el: 'Foe' }); }
      if (bigOne) { S.slowmo(last ? 900 : 600); S.punch(last ? 1.08 : 1.05, u.cx / S.W, u.cy / S.H, 900); }
      if (k && st[k]) { st[k].kills++; o.credit && o.credit(k, u); }
      if (u.foe && fight.foes.find(f => f.id === e.unit)?.ver === 'boss') o.onBoss && o.onBoss(u);
    } else {
      const id = mid(e.unit); S.frame(u, 'hurt'); u.el.classList.add('down'); if (u.bar) u.bar.style.opacity = '.5'; S.tag(u, 'Down');
      if (st[id]) st[id].down = true;
      if (J) { SFX.down(); S.vigEl.classList.add('on'); S.after(900, () => S.vigEl.classList.remove('on')); S.slowmo(700); S.shake(8, 300); }
      o.onMercDown && o.onMercDown(id);
    }
  }
}

// ------------------------------------------------------------------ sound (D-1103 point 185): stand-ins synthesized in the browser, no files
const SFX = (() => {
  let ac = null, master = null, nbuf = null, on = true;
  const ctx = () => {
    if (!on) return null;
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .45; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch { return null; }
    return ac;
  };
  const buf = a => { if (nbuf) return nbuf; nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nbuf; };
  function noise(dur, type, f0, f1, g = .5, delay = 0) {
    const a = ctx(); if (!a) return; const t = a.currentTime + delay, s = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain();
    s.buffer = buf(a); fl.type = type; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl).connect(gn).connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function tone(f0, f1, dur, type = 'sine', g = .4, delay = 0) {
    const a = ctx(); if (!a) return; const t = a.currentTime + delay, o = a.createOscillator(), gn = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .006); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn).connect(master); o.start(t); o.stop(t + dur + .02);
  }
  return {
    set on(v) { on = v; }, get on() { return on; }, unlock: ctx,
    hit(el, tier) { const k = [0, .3, .5, .8][tier] || .3; tone(150, 48, .1 + .05 * tier, 'sine', k); noise(.07 + .03 * tier, 'lowpass', 2600, 300, k * .7); if (el === 'Fire') noise(.32, 'bandpass', 700, 2600, k * .55); if (el === 'Spirit') tone(880, 1320, .22, 'triangle', k * .25); if (el === 'Poison') noise(.22, 'highpass', 3200, 1500, .12); },
    slash() { noise(.13, 'bandpass', 1500, 5200, .22); },
    shot() { noise(.09, 'highpass', 4200, 2000, .16); tone(900, 480, .08, 'triangle', .07); },
    weak() { tone(520, 820, .16, 'sawtooth', .09); noise(.28, 'bandpass', 600, 2200, .28); },
    crit() { tone(1600, 1600, .14, 'square', .06); tone(2400, 2350, .24, 'sine', .12, .02); },
    swish() { noise(.26, 'bandpass', 500, 4200, .32); tone(240, 120, .26, 'sawtooth', .06); },
    kill(big) { tone(110, 38, big ? .6 : .28, 'sine', big ? .9 : .5); noise(big ? .55 : .22, 'lowpass', 1300, 80, big ? .55 : .3); },
    down() { tone(196, 98, .5, 'sawtooth', .14); tone(233, 110, .5, 'sawtooth', .11); tone(70, 38, .45, 'sine', .55); },
    ward() { tone(620, 930, .26, 'sine', .1); },
    coin(i = 0) { tone(1318, 1318, .1, 'triangle', .15, i * .08); tone(1975, 1975, .16, 'triangle', .1, i * .08 + .05); },
    claim() { [784, 988, 1175].forEach((f, i) => tone(f, f, .15, 'triangle', .13, i * .05)); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, i === 3 ? .5 : .22, 'square', .06, i * .1)); },
    drum() { tone(92, 38, .8, 'sine', 1); noise(.7, 'lowpass', 900, 60, .55); tone(62, 30, 1.1, 'sine', .7, .32); noise(.5, 'lowpass', 500, 60, .4, .32); },
    lvl() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, .22, 'triangle', .13, i * .08)); },
    step() { noise(.045, 'lowpass', 520, 180, .07); },
  };
})();
const fmt = n => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10).toString();
function cutin(S, id) {
  const M = MERC[id], c = el('div', 'cutin', `<img src="${A[id + '-face-serious'] || A[id + '-face']}" alt=""><div class="t"><span>${M.name} · ${M.cls}${M.type !== 'Physical' && M.type !== 'Spirit' ? ' · ' + M.type : ''}</span><b>${M.move}</b></div>`);
  c.style.setProperty('--cc', M.hex); S.hud.appendChild(c); S.dimEl.classList.add('on');
  setTimeout(() => { S.dimEl.classList.remove('on'); }, 450 / S.speed); setTimeout(() => c.remove(), 720 / S.speed);
}

// ------------------------------------------------------------------ the squad strip and the live meter (the run view)
const freshStats = ids => Object.fromEntries(ids.map(id => [id, { dealt: 0, taken: 0, warded: 0, kills: 0, weak: 0, crits: 0, best: { amount: 0 }, down: false }]));
function buildStrip(ids) {
  const strip = $('#rn-strip'); strip.innerHTML = '';
  for (const id of ids) {
    const M = MERC[id], d = el('div', 'sm', `<div class="fc"><img alt="" src="${A[id + '-face']}"></div><div class="nm">${M.name}<span>${M.cls}${M.type !== M.cls && M.type !== 'Physical' && M.type !== 'Spirit' ? ' · ' + M.type : ''}</span></div><div class="mv">${M.move} <span class="dt" style="color:var(--dark-muted)">(${M.mech})</span></div><div class="bars"><div class="bar hp" title="HP"><i></i></div><div class="bar cd" title="Ability"><i></i></div></div><span class="kills"></span>`);
    d.style.setProperty('--mc', M.hex); d.dataset.id = id; strip.appendChild(d);
  }
}

// ================================================================== view: the run
const RUN = (() => {
  const S = makeStage($('#st-run'));
  const IDS = ['brann', 'lyse', 'mira'];
  const POS = { brann: .34, mira: .225, lyse: .11 };
  const W1 = 1.7; // stage widths walked between stops
  const SC = { start: 0, f1: W1, chest: W1 * 2, boss: W1 * 3 };
  const TOD = { start: .3, f1: .36, chest: .5, boss: .74 };
  const LOCKBOX = [
    { ic: A['good-iron'], label: 'Iron ×6', r: 'r-green' }, { ic: A['good-magic-scrolls'], label: 'Magic scrolls ×2', r: 'r-blue' }, { em: '🪙', label: '14 gold', gold: 14, r: 'r-gold' }];
  const HOARD = [{ em: '🪙', label: '120 gold', gold: 120, r: 'r-gold' }, { ic: A['good-hides'], label: 'Hides ×6', r: 'r-green' }, { ic: A['good-gems'], label: 'Gems ×2', r: 'r-blue' }, { unk: true, label: 'Unknown recruit 2★', r: 'r-purple', from: { x: .83, b: 28 } }];
  let stats, bag, hp, playing = false, adv = 'auto';
  // D-1103 point 182: two ways to watch. Auto runs on its own; Click waits for the player before each fight and on each claim.
  function gate(label, sub) {
    if (adv !== 'click') return Promise.resolve();
    const g = S.gen, b = el('button', 'gate', `${label}${sub ? `<small>${sub}</small>` : ''}`); b.type = 'button'; S.hud.appendChild(b);
    return new Promise(res => { b.onclick = () => { if (g !== S.gen) return; b.remove(); res(); }; });
  }
  const claim = () => (adv === 'click' ? gate('✋ Claim', 'into the bag') : S.sleep(1600));
  const MAXHP = {}; for (const u of FIGHTS[0].events[0].units) if (u.side === 'merc') MAXHP[mid(u.id)] = u.maxHp;
  const NODES = [{ k: 'start', ic: '🏕️', lab: 'Setting out' }, { k: 'f1', ic: '⚔️', lab: 'Ambush at the ford' }, { k: 'chest', ic: '🔒', lab: 'Locked chest' }, { k: 'boss', ic: '👑', lab: 'The toll-house' }];
  const SKY = t => (t < .2 ? '🌅' : t < .6 ? '☀️' : t < .85 ? '🌇' : '🌙');
  function drawRoute(now, done) {
    $('#rn-route').innerHTML = NODES.map(n => `<div class="rn${done.includes(n.k) ? ' done' : ''}${now === n.k ? ' now' : ''}"><div class="dot">${n.ic}</div><div class="lab">${n.lab}</div><div class="sky">${SKY(TOD[n.k])}</div></div>`).join('');
  }
  function cap(title, what, log) { $('#rn-cap').innerHTML = `<h3>${title}</h3>${what ? `<p class="what">${what}</p>` : ''}${log ? `<div class="log">${log}</div>` : ''}`; }
  function share() {
    const tot = IDS.reduce((a, id) => a + stats[id].dealt, 0) || 1;
    $('#rn-share').innerHTML = IDS.map(id => `<i style="width:${100 * stats[id].dealt / tot}%;background:${MERC[id].hex}"><span>${stats[id].dealt > tot * .12 ? MERC[id].name + ' ' + Math.round(stats[id].dealt) : ''}</span></i>`).join('');
    $('#rn-total').textContent = `${Math.round(tot === 1 ? 0 : tot)} dealt`;
  }
  function stripTick(T, nextAt, lastAt) {
    for (const d of $$('#rn-strip .sm')) {
      const id = d.dataset.id, u = S.units[id]; if (!u) continue;
      $('.bar.hp i', d).style.width = (100 * u.hp / u.max) + '%';
      const k = u.hp <= 0 ? 0 : clamp((T - (lastAt[id] ?? 0)) / Math.max(.1, (nextAt[id] ?? 1) - (lastAt[id] ?? 0)), 0, 1);
      $('.bar.cd i', d).style.width = (S.juice ? k * 100 : 0) + '%'; $('.bar.cd', d).classList.toggle('full', k > .92);
      $('.kills', d).textContent = S.juice ? '☠'.repeat(stats[id].kills) : '';
      d.classList.toggle('downd', u.hp <= 0);
    }
    if (S.juice) share();
  }
  function pulse(id) { const d = $(`#rn-strip .sm[data-id="${id}"]`); if (!d || !S.juice) return; d.classList.add('act'); setTimeout(() => d.classList.remove('act'), 450); }
  function credit(id, u) {
    if (!S.juice) return;
    const d = $(`#rn-strip .sm[data-id="${id}"] .kills`), sr = S.root.getBoundingClientRect(); if (!d) return;
    const c = el('div', 'credit', `☠ ${MERC[id].name}`); c.style.left = (sr.left + u.cx) + 'px'; c.style.top = (sr.top + u.top) + 'px'; c.style.position = 'fixed'; document.body.appendChild(c);
    setTimeout(() => { const t = d.getBoundingClientRect(); c.style.left = (t.left - 10) + 'px'; c.style.top = (t.top - 6) + 'px'; c.style.opacity = '0'; c.style.transform = 'scale(.6)'; }, 450 / S.speed);
    setTimeout(() => c.remove(), 1300);
  }
  function squad(frame = 'idle') {
    for (const id of IDS) {
      const u = S.add(id, id, { x: POS[id], hp: hp[id], max: MAXHP[id], name: MERC[id].name, bar: true, frame: hp[id] > 0 ? frame : 'hurt', cls: id === 'brann' && S.juice ? 'aura-fire' : '' });
      if (hp[id] <= 0) { u.el.classList.add('down'); S.tag(u, 'Down'); }
    }
  }
  function foes(fight, at) {
    const n = fight.foes.length, xs = n === 4 ? [.6, .7, .8, .9] : n === 2 ? [.66, .84] : [.62, .75, .88];
    fight.foes.forEach((f, i) => {
      const u0 = fight.events[0].units.find(x => x.id === f.id);
      const u = S.add(f.id, 'orc', { wx: at + xs[i], foe: true, hp: u0.hp, max: u0.maxHp, name: f.ver === 'boss' ? 'Gorruk' : FOE_LABEL[f.arch] || f.arch, bar: true, scale: f.ver === 'boss' ? 1.28 : f.ver === 'elite' ? 1.1 : 1, cls: S.juice ? (f.ver === 'boss' ? 'aura-boss' : f.ver === 'elite' ? 'aura-elite' : '') : '', z: 2 });
      u.idleK = i;
    });
  }
  function idleBob(on) { // the idle breath: base-1 and base-2 alternate (point 174)
    clearInterval(idleBob.t); if (!on) return;
    let k = 0; idleBob.t = setInterval(() => { k++; for (const u of Object.values(S.units)) if (u.hp > 0 && !u.injured && (u.f === 'idle' || u.f === 'idle-b') && !u.walking) S.frame(u, (k + (u.idleK || 0)) % 2 ? 'idle-b' : 'idle'); }, 520);
  }
  async function walk(to, ms, t0, t1) {
    const s0 = S.scroll, s1 = to * S.W, V0 = S.V;
    for (const id of IDS) if (S.units[id]) S.units[id].walking = true;
    let k = 0;
    await new Promise((res, rej) => {
      const g = S.gen; let w = 0;
      const tick = () => {
        if (g !== S.gen) return rej('stale');
        k = clamp((S.V - V0) / (ms / 1000), 0, 1);
        const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        S.scroll = lerp(s0, s1, e); if (k > .35 && S.place.time !== t1) S.place.time = t1; // one light change a walk (each change rebuilds the layer cache)
        const step = Math.floor((S.V - V0) / .2);
        if (step !== w) { w = step; if (S.juice) SFX.step(); for (const id of IDS) { const u = S.units[id]; if (u && u.hp > 0) S.frame(u, step % 2 ? 'walk' : 'walk-b'); } }
        Object.values(S.units).forEach(u => u.anchor && S.placeU(u));
        if (k >= 1) return res();
        requestAnimationFrame(tick);
      };
      tick();
    });
    for (const id of IDS) { const u = S.units[id]; if (u) { u.walking = false; if (u.hp > 0) S.frame(u, 'idle'); } }
  }
  function report(title, fs, extra = '') {
    const tot = IDS.reduce((a, id) => a + fs[id].dealt, 0) || 1, mvp = IDS.slice().sort((a, b) => score(fs[b]) - score(fs[a]))[0];
    const mx = Math.max(...IDS.map(id => Math.max(fs[id].dealt, fs[id].taken, fs[id].warded)), 1);
    const best = IDS.map(id => ({ id, ...fs[id].best })).sort((a, b) => b.amount - a.amount)[0];
    const hi = [];
    if (best?.amount) hi.push(`💥 Biggest hit: ${MERC[best.id].name}'s ${best.move} ${Math.round(best.amount)}${best.weak ? ' (WEAK)' : best.crit ? ' (CRIT)' : ''}`);
    const kl = IDS.slice().sort((a, b) => fs[b].kills - fs[a].kills)[0]; if (fs[kl].kills) hi.push(`☠ Most kills: ${MERC[kl].name} ×${fs[kl].kills}`);
    const wd = IDS.slice().sort((a, b) => fs[b].warded - fs[a].warded)[0]; if (fs[wd].warded) hi.push(`🛡 Warded ${Math.round(fs[wd].warded)}: ${MERC[wd].name}`);
    const r = el('div', 'report', `<h4>${title}</h4>${IDS.map(id => `<div class="rrow" style="--mc:${MERC[id].hex}"><img src="${A[id + (id === mvp ? '-face-happy' : fs[id].down ? '-face-shocked' : '-face')]}" alt=""><b>${id === mvp ? '<span class="crown">👑</span> ' : ''}${MERC[id].name}</b><div class="rb">
      <div>dealt<span class="bar"><i class="dl" style="width:${100 * fs[id].dealt / mx}%"></i></span>${Math.round(fs[id].dealt)}</div>
      <div>taken<span class="bar"><i class="tk" style="width:${100 * fs[id].taken / mx}%"></i></span>${Math.round(fs[id].taken)}</div>
      ${fs[id].warded ? `<div>warded<span class="bar"><i class="wd" style="width:${100 * fs[id].warded / mx}%"></i></span>${Math.round(fs[id].warded)}</div>` : ''}</div><span>${'☠'.repeat(fs[id].kills)}${fs[id].down ? ' 🩹' : ''}</span></div>`).join('')}<div class="rhigh">${hi.map(h => `<span>${h}</span>`).join('')}</div>${extra}`);
    S.hud.appendChild(r); return r;
  }
  const score = s => s.dealt + s.warded * .8 + s.kills * 8;
  const delta = (a, b) => Object.fromEntries(IDS.map(id => [id, { dealt: a[id].dealt - b[id].dealt, taken: a[id].taken - b[id].taken, warded: a[id].warded - b[id].warded, kills: a[id].kills - b[id].kills, best: a[id].best, down: a[id].down }]));
  const snap = () => structuredClone(stats);
  function hoard(scroll, open) {
    const par = .55, wx = .47 + scroll * par;
    const ch = S.add('hoard', 'prop', { wx, par, cls: 'far', bottom: 33, z: 0 }); ch.img.src = A[open ? 'prop-chest-open' : 'prop-chest']; ch.scale = .5; S.placeU(ch);
    const pr = S.add('prisoner', 'prisoner', { wx: wx + .07, par, cls: 'ghost', bottom: 31, z: 0, frame: 'rest' }); pr.scale = .55; S.placeU(pr);
    return { ch, pr };
  }

  // ---- the beats
  const STEPS = {};
  async function run(from = 'start') {
    S.reset(); playing = true; idleBob(true);
    stats = freshStats(IDS); bag = { gold: 0, items: [] }; hp = { ...MAXHP };
    buildStrip(IDS); share();
    const order = ['start', 'f1', 'chest', 'boss'];
    // jumping: the state the earlier beats leave (their fights' real results)
    if (order.indexOf(from) > 1) { applyFight(0); bag.gold += 38; }
    if (order.indexOf(from) > 2) { bag.items.push(...LOCKBOX.filter(x => !x.gold)); bag.gold += 14; }
    S.place = { terrain: 'ford', time: TOD[from], weather: 'clear', dressing: 'none', dressingAt: 0 };
    S.scroll = SC[from] * S.W;
    bagHud(S, bag);
    try {
      for (const k of order.slice(order.indexOf(from))) await STEPS[k]();
      playing = false;
    } catch (e) { if (e !== 'stale') console.error(e); }
  }
  function applyFight(i) {
    const end = FIGHTS[i].events.at(-1);
    for (const r of FIGHTS[i].result.mercs) hp[mid(r.id)] = r.downed ? 0 : r.hp;
    for (const s of end.stats || []) { const id = mid(s.id); stats[id].dealt += s.dealt; stats[id].taken += s.taken; }
    for (const id of IDS) if (hp[id] > 0) hp[id] = Math.min(MAXHP[id], Math.round(hp[id] + .15 * MAXHP[id]));
  }
  STEPS.start = async () => {
    drawRoute('start', []); squad();
    cap('Setting out', 'The squad leaves camp at morning. The route is above: a fight, the reward check, and the toll-house where the boss guards the hoard.', 'The squad sets out: Toll at the River Ford.');
    await S.sleep(500); S.say(S.units.brann, 'Ford\'s ahead. Orc smoke past it.'); await S.sleep(1700);
  };
  STEPS.f1 = async () => {
    drawRoute('f1', ['start']);
    S.place.dressing = 'greenskins'; S.place.dressingAt = SC.f1 * S.W;
    if (!S.units.brann) squad();
    foes(FIGHTS[0], SC.f1);
    cap('Walking to the ford', 'The world scrolls past in layers while the squad walks; the light moves on. The foes stand in their camp before the fight starts.', '');
    await walk(SC.f1, 2600, S.place.time, TOD.f1);
    cap('Fight: ambush at the ford', 'An Ogre, an elite Orc Shaman and an Orc Shaman. Lyse\'s shots weaken the front foe: it drops to its knees while it lasts.', 'Fight 1: Brann, Lyse, Mira against an Ogre Heavyweight, an elite Orc Shaman, an Orc Shaman.');
    for (const k of Object.keys(S.units)) if (k.startsWith('f0-')) { const u = S.units[k]; S.frame(u, 'cry'); S.after(1100, () => S.rest(u)); }
    if (S.juice) {
      const m = el('div', 'matchup', `<img src="${A['brann-face-serious']}" alt="Brann"><span class="el">🔥</span><span class="arr">➜</span><img src="${A['orc-face']}" alt="Greenskins"><b class="bw weak">WEAK</b>`);
      S.hud.appendChild(m); await S.sleep(2300); m.classList.add('out'); S.after(500, () => m.remove());
    } else await S.sleep(600);
    await gate('⚔ Fight!', 'the squad engages');
    const before = snap();
    await playFight(S, FIGHTS[0], { stats, strip: stripTick, pulse, credit, clock: null });
    for (const r of FIGHTS[0].result.mercs) hp[mid(r.id)] = r.downed ? 0 : r.hp;
    await S.sleep(500);
    S.banner('Victory', '', 1400); if (S.juice) SFX.fanfare();
    for (const id of IDS) if (S.units[id].hp > 0) S.frame(S.units[id], 'celebrate');
    await S.sleep(900);
    await S.sleep(1300); // no recap here: the stats show once, on the quest's reward screen (point 186)
    cap('Won: gold from the fallen', 'Fights pay gold only; it pops out of the fallen, then into the bag. Everyone patches up 15% of max HP.', 'Fight 1 won: +38 gold. Patched up after it.');
    bag = { ...bag, gold: bag.gold + 38 };
    await lootShow(S, [{ em: '🪙', label: '38 gold', gold: 38, r: 'r-gold' }], { x: .78, b: 16 }, bag, claim);
    for (const id of IDS) { const u = S.units[id]; if (u.hp > 0) { const add = Math.round(.15 * MAXHP[id]); const nh = Math.min(MAXHP[id], u.hp + add); if (nh > u.hp) { S.num(u, `+${nh - u.hp}`, { size: 16, color: 'var(--ok-l)' }); S.setHp(u, nh); } hp[id] = nh; S.frame(u, 'idle'); } }
    await S.sleep(900);
  };
  STEPS.chest = async () => {
    drawRoute('chest', ['start', 'f1']);
    if (!S.units.brann) squad();
    const ch = S.add('chest', 'prop', { wx: SC.chest + .72, bottom: 5, z: 1 }); ch.img.src = A['prop-chest']; ch.scale = .62; S.placeU(ch);
    cap('On to the locked chest', 'The fallen stay where they fell and scroll away behind. The sun is high now.', '');
    const mid1 = S.after(1300, () => { S.place.dressing = 'none'; });
    await walk(SC.chest, 2600, S.place.time, TOD.chest);
    for (const k of Object.keys(S.units)) if (k.startsWith('f0-')) { S.units[k].el.remove(); S.units[k].bar?.remove(); delete S.units[k]; }
    // the reward check: the checker steps forward (Lyse, the squad's best at Roguery)
    const L = S.units.lyse; L.el.style.zIndex = 3; L.x = .5; L.el.classList.add('walk-in'); S.placeU(L); S.frame(L, 'walk');
    await S.sleep(1400); L.el.classList.remove('walk-in'); S.frame(L, 'work');
    S.say(L, 'Old lock. Give me a breath.', 1800);
    const card = el('div', 'ckcard', `<div class="face"><img src="${A['lyse-face-serious']}" alt=""></div><div class="who"><b>Lyse tries the lock</b><span>Roguery 12 against a Lv 11 quest · the squad's best</span><span class="st">At stake: Iron-bound lockbox (pass: it's yours; fail: it stays shut)</span></div><div class="meter"><div class="pass" style="width:76%"></div><span class="pct">76% to pass</span><div class="needle" style="--land:41%"></div><span class="res"></span></div>`);
    S.hud.appendChild(card);
    cap('Reward check: the locked chest', 'The quest\'s best piece is in this chest (point 154). The stake shows before the roll, the needle decides it on the stage.', 'Locked chest (Roguery): Lyse tries it, 76% to pass. Inside: Iron-bound lockbox.');
    await S.sleep(1500); $('.needle', card).classList.add('go'); await S.sleep(1400);
    $('.res', card).innerHTML = '<span style="color:var(--ok-l)">PASSED</span>'; $('.face img', card).src = A['lyse-face-happy'];
    ch.img.src = A['prop-chest-open']; burst(S, 'mote', ch.cx, ch.cy, 22, { el: 'Spirit' }); ring(S, ch.cx, ch.cy, '#ffe68a', 90, 4, .5); S.frame(L, 'celebrate');
    await S.sleep(700); card.remove();
    bag = { gold: bag.gold + 14, items: [...bag.items, ...LOCKBOX.filter(x => !x.gold)] };
    await lootShow(S, LOCKBOX, { x: .72, b: 20 }, bag, claim);
    L.x = POS.lyse; L.el.classList.add('walk-in'); S.placeU(L); S.frame(L, 'walk'); await S.sleep(1300); L.el.classList.remove('walk-in'); S.frame(L, 'idle');
  };
  STEPS.boss = async () => {
    drawRoute('boss', ['start', 'f1', 'chest']);
    if (!S.units.brann) squad();
    S.place.dressingAt = SC.boss * S.W;
    S.after(900, () => { S.place.dressing = 'greenskins'; });
    for (const k of ['chest']) if (S.units[k]) S.after(2600, () => { S.units[k]?.el.remove(); });
    foes(FIGHTS[1], SC.boss);
    const H = hoard(SC.boss);
    cap('To the toll-house at dusk', 'The light goes warm. The hoard is in sight before the fight: a chest in the background, and someone in chains.', '');
    await walk(SC.boss, 3000, S.place.time, TOD.boss);
    const gtag = el('div', 'tagd guard', '🛡️ Guarded'); gtag.style.left = (S.sx(H.ch) * 100 + 3) + '%'; gtag.style.bottom = '58%'; S.world.appendChild(gtag);
    const boss = S.units['f1-1'];
    S.say(S.units.lyse, 'There\'s the chest. And someone in chains.', 2000);
    await S.sleep(1400);
    // the boss's full-screen intro (D-1103 point 184): its splash, name, ability and every mod with its effect in small
    const bf = FIGHTS[1].foes.find(f => f.ver === 'boss');
    const MODFX = { Potent: '+10% damage on every hit', Keen: '+10% crit chance', Heavy: 'hits 1.68× as hard, 1.5× as slow', Quick: 'acts 9% faster', Guarded: 'blocks part of the next hit', Tough: 'takes less damage', Poisonous: 'its hits poison' };
    const ABFX = { dot: 'Poison Strike: a hit that poisons, ticking each second', stun: 'Stun: a hit that pushes your merc\'s next action back', heavy: 'Heavy Attack: one slow, huge hit' };
    const intro = el('div', 'bossintro', `<div class="bi-art"><img src="${A['orc-idle']}" alt="Gorruk"><span class="bi-note">splash art to come (point 184); the sprite stands in</span></div>
      <div class="bi-txt"><span class="bi-eye">☠ Boss · Greenskins · Lv 11</span><b>Gorruk the Tollkeeper</b><span class="bi-arch">${bf.arch}</span>
      <div class="bi-ab">${ABFX[bf.ability] || bf.ability}</div>
      <ul class="bi-mods">${bf.mods.map(m => `<li><b>${m}</b><small>${MODFX[m] || ''}</small></li>`).join('')}${(bf.starred || []).map(s => `<li><b>${s.mod} ${s.star}★</b><small>${MODFX[s.mod] || ''}</small></li>`).join('')}</ul>
      <div class="bi-wr"><span>Weak <b>🔥 Fire</b></span><span>Resists <b>❄️ Frost</b></span></div></div>`);
    S.hud.appendChild(intro); S.shake(6, 320); for (const k of Object.keys(S.units)) if (k.startsWith('f1-')) { const u = S.units[k]; S.frame(u, 'cry'); S.after(1600, () => S.rest(u)); } if (S.juice) SFX.drum();
    if (adv === 'click') await gate('⚔ Fight the boss!', 'Gorruk guards the hoard'); else await S.sleep(3200);
    intro.classList.add('out'); await S.sleep(450); intro.remove();
    cap('The boss guards the hoard', 'Gorruk the Tollkeeper and a Goblin Thrower. What the fight is for is on screen from its first second.', 'Fight 2 (boss): Gorruk the Tollkeeper, a Goblin Thrower. Guarding: the toll chest and a prisoner.');
    const before = snap();
    cap('Fight: the boss', 'Gorruk poisons, and his Keen crits. Watch the statuses over the bars: Weakened, Poisoned, Stunned.', 'Fight 2: the squad against Gorruk the Tollkeeper.');
    await playFight(S, FIGHTS[1], {
      stats, strip: stripTick, pulse, credit,
      onMercDown: id => { const other = id === 'brann' ? S.units.mira : S.units.brann; if (other && S.juice) S.after(400, () => S.say(other, 'Brann! Stay down, I\'ve got him!', 1800)); },
      onBoss: u => { S.banner('Gorruk falls', '', 1500); if (S.juice) SFX.fanfare(); },
    });
    for (const r of FIGHTS[1].result.mercs) hp[mid(r.id)] = r.downed ? 0 : r.hp;
    gtag.remove();
    await S.sleep(600);
    for (const id of IDS) if (S.units[id].hp > 0) S.frame(S.units[id], 'celebrate');
    await S.sleep(1300);
    bag = { ...bag, gold: bag.gold + 46 };
    cap('Won: the boss falls', 'Gold from the fallen, then the guard is gone: the fallen fade and the hoard comes forward into their place (point 178).', 'Fight 2 won (Gorruk the Tollkeeper): +46 gold. Brann goes down: Cracked ribs.');
    await lootShow(S, [{ em: '🪙', label: '46 gold', gold: 46, r: 'r-gold' }], { x: .78, b: 16 }, bag, claim);
    for (const k of Object.keys(S.units)) if (k.startsWith('f1-')) { S.units[k].el.classList.add('fade'); S.units[k].bar?.remove(); }
    await S.sleep(800);
    // the hoard comes forward
    for (const [u, x, sc] of [[H.ch, .66, .75], [H.pr, .84, 1]]) { u.anchor = false; u.x = S.sx(u); u.el.style.transition = 'left 1.2s cubic-bezier(.3,.1,.2,1), bottom 1.2s, width 1.2s, height 1.2s'; u.el.classList.remove('far'); u.x = x; u.bottom = 5; u.scale = sc; S.placeU(u); }
    await S.sleep(1300);
    H.ch.img.src = A['prop-chest-open']; S.frame(H.pr, 'idle'); burst(S, 'mote', H.ch.cx, H.ch.cy, 26, { el: 'Spirit' }); ring(S, H.ch.cx, H.ch.cy, '#ffe68a', 110, 5, .55);
    const nb = { gold: bag.gold + 120, items: [...bag.items, ...HOARD.filter(x => !x.gold)] };
    await lootShow(S, HOARD, { x: .66, b: 18 }, nb, claim); bag = nb;
    // the quest's reward screen: the haul and the run's combat stats, shown once (point 186)
    await S.sleep(600);
    const haul = `<div class="rhaul"><span class="rh-l">The haul</span><span>🪙 ${bag.gold} gold</span>${bag.items.map(x => `<span>${x.ic ? `<img src="${x.ic}" alt="">` : x.unk ? '❔' : x.em} ${x.label}</span>`).join('')}</div>`;
    report('Quest complete · Toll at the River Ford', stats, haul); if (S.juice) SFX.fanfare();
    cap('Quest complete', 'Next: the squad comes home (tab 5).', `Quest complete. Banked: ${bag.gold} gold, Iron ×6, Magic scrolls ×2, Hides ×6, Gems ×2, an Unknown recruit (2★). Brann: Cracked ribs.`);
    drawRoute(null, ['start', 'f1', 'chest', 'boss']);
    RUN.final = structuredClone(stats);
  };
  // controls
  $('#rn-play').onclick = () => { SFX.unlock(); run('start'); };
  seg($('#rn-sound'), v => { SFX.on = v === 'on'; });
  const jump = $('#rn-jump'); jump.innerHTML = [['f1', 'Fight 1'], ['chest', 'The chest'], ['boss', 'The boss']].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="false">${l}</button>`).join('');
  jump.onclick = e => { const b = e.target.closest('button'); if (b) { SFX.unlock(); run(b.dataset.v); } };
  seg($('#rn-speed'), v => { S.speed = +v; });
  seg($('#rn-adv'), v => { adv = v; });
  seg($('#rn-juice'), v => { S.juice = v === 'on'; if (playing) run('start'); });
  // a still before play
  S.reset(); stats = freshStats(IDS); hp = { ...MAXHP }; bag = { gold: 0, items: [] }; buildStrip(IDS); share();
  S.place = { terrain: 'ford', time: TOD.start, weather: 'clear', dressing: 'none', dressingAt: 0 }; squad(); drawRoute('start', []); bagHud(S, bag); idleBob(true);
  return { S, get stats() { return stats; }, final: null };
})();

// ================================================================== view: the board
const BOARD = (() => {
  const S = makeStage($('#st-brief'));
  const Q = [
    { id: 'ford', title: 'Toll at the River Ford', diff: 'Medium', skulls: 2, place: 'ford', placeName: 'the river ford', time: .35, foe: 'orc', foes: 3, fam: 'Greenskins', weak: 'Fire', resist: 'Frost', size: 3, target: 30, gold: 98, route: ['⚔️', '🔒', '👑'], prize: 'chest', dressing: 'greenskins' },
    { id: 'chapel', title: 'Bones under the Sunken Chapel', diff: 'Easy', skulls: 1, place: 'chapel', placeName: 'the sunken chapel', time: .82, foe: 'skeletons', foes: 2, fam: 'Skeletons', weak: 'Spirit', resist: 'Physical', size: 2, target: 16, gold: 34, route: ['🔒', '⚔️'], prize: 'chest', dressing: 'undead' },
    { id: 'mill', title: 'The Old Mill Burns', diff: 'Hard', skulls: 3, place: 'mill', placeName: 'the old mill', time: .68, foe: 'bandits', foes: 3, fam: 'Bandits', weak: null, resist: null, size: 3, target: 38, gold: 160, route: ['⚔️', '⚠️', '🔒', '👑'], prize: 'prisoner', dressing: 'bandits' },
    { id: 'ash', title: 'Rites in the Ash Woods', diff: 'Nightmare', skulls: 4, place: 'ashwoods', placeName: 'the ash woods', time: .97, foe: 'cultists', foes: 3, fam: 'Cultists', weak: 'Physical', resist: 'Fire', size: 3, target: 52, gold: 260, route: ['⚔️', '⚠️', '⚔️', '🔒', '👑'], prize: 'chest', dressing: 'cultists', weather: 'embers' },
  ];
  const POW = { brann: 12, lyse: 11, mira: 10, ines: 9, sela: 8 };
  const ROSTER = ['brann', 'lyse', 'mira', 'ines', 'sela'];
  let cur = Q[0], picked = ['brann', 'lyse', 'mira'], sent = {};
  const SLOT = [.34, .225, .11];
  const board = $('#board');
  board.innerHTML = Q.map(q => `<button type="button" class="poster" data-id="${q.id}" aria-pressed="${q === cur}"><div class="win"><canvas></canvas>
      ${q.prize === 'prisoner' ? `<span class="pf hoard" style="left:44%;bottom:22%;height:34%"><img src="${A['prisoner-rest']}" alt="" style="filter:brightness(.25) drop-shadow(0 0 6px #c08cf0)"></span>` : `<span class="pf hoard" style="left:46%;bottom:24%;height:18%"><img src="${A['prop-chest']}" alt=""></span>`}
      ${Array.from({ length: q.foes }, (_, i) => `<span class="pf${i === q.foes - 1 && q.diff !== 'Easy' ? ' boss' : ''}" style="left:${58 + i * 13}%;${i === q.foes - 1 && q.diff !== 'Easy' ? 'height:74%' : ''}"><img src="${A[q.foe + '-idle']}" alt=""></span>`).join('')}
      <span class="diff">${'☠'.repeat(q.skulls)} ${q.diff}</span><span class="placen">${q.placeName}</span></div>
      <div class="txt"><b>${q.title}</b><span class="route">${q.route.map((r, i) => (i ? '<i></i>' : '') + r).join('')}<span style="font:600 12px/1 var(--body);color:var(--dark-muted);margin-left:6px">${q.fam}${q.weak ? ` · weak to ${q.weak}` : ''}</span></span>
      <span class="foot"><span class="gold">🪙 ${q.gold}</span><span class="tgt">👤${q.size} · target Power ${q.target}</span></span></div></button>`).join('');
  // the posters' windows: the place's own layers, drawn once
  let postersDrawn = false;
  const drawPosters = () => {
    if (postersDrawn || !board.getBoundingClientRect().width) return; postersDrawn = true;
    $$('.poster', board).forEach((p, i) => {
      const c = $('canvas', p), r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), q = Q[i];
      c.width = r.width * dpr; c.height = r.height * dpr; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (HAS_PLACES) Places.draw(x, r.width, r.height, { terrain: q.place, time: q.time, weather: q.weather || 'clear', dressing: q.dressing, dressingAt: 0, scroll: 0, now: 0, groundY: .96 });
    });
  };
  board.onclick = e => { const b = e.target.closest('.poster'); if (!b) return; cur = Q.find(q => q.id === b.dataset.id); picked = picked.slice(0, cur.size); $$('.poster', board).forEach(p => p.setAttribute('aria-pressed', String(p === b))); brief(true); };
  const roster = $('#roster');
  function drawRoster() {
    roster.innerHTML = ROSTER.map(id => `<button type="button" class="rc" data-id="${id}" aria-pressed="${picked.includes(id)}" style="--mc:${MERC[id].hex}"><img src="${A[id + '-face']}" alt="">${MERC[id].name}<span class="pw">⚔ ${POW[id]}</span>${picked.includes(id) ? `<span class="chk">${picked.indexOf(id) === 0 ? '🛡️' : '✔️'}</span>` : ''}</button>`).join('');
  }
  roster.onclick = e => {
    const b = e.target.closest('.rc'); if (!b || sent[cur.id]) return; const id = b.dataset.id;
    if (picked.includes(id)) picked = picked.filter(x => x !== id); else if (picked.length < cur.size) picked = [...picked, id]; else return;
    brief(false, id);
  };
  function matchup(id) {
    const M = MERC[id];
    if (cur.weak && M.type === cur.weak) return `<div><span class="good">✔ ${M.name}: ${M.type}</span> hits their weakness: bigger hits, a <b>WEAK!</b> on each.</div>`;
    if (cur.resist && M.type === cur.resist) return `<div><span class="meh">✖ ${M.name}: ${M.type}</span> is resisted: smaller hits.</div>`;
    return `<div>${M.name}: ${M.type === 'Spirit' ? 'Spirit, neutral' : M.type}</div>`;
  }
  function side() {
    const P = picked.reduce((a, id) => a + POW[id], 0), odds = clamp(Math.round(50 + (P - cur.target) * 5.5), 5, 97), mx = Math.max(cur.target * 1.35, P);
    let x = 0;
    $('#briefside').innerHTML = `<div class="eyebrow">${'☠'.repeat(cur.skulls)} ${cur.diff} · ${cur.fam}</div><h3>${cur.title}</h3>
      <div class="power"><div class="meterline"><div class="lab"><span>Power sent</span><span></span></div></div>
      <div class="pbar"><div class="fill" style="width:${100 * P / mx}%"></div>${picked.map(id => { x += POW[id]; return `<span class="seg2" style="left:0;width:${100 * x / mx}%;border-color:${MERC[id].hex}"></span>`; }).join('')}<span class="tgt" style="left:${100 * cur.target / mx}%"><span>target ${cur.target}</span></span><span class="val">${P}</span></div></div>
      <div class="odds"><span class="ring" style="--p:${odds}"><span>${odds}%</span></span><span>to clear the quest<br><small class="muted">example numbers; the game's odds come from the real fight</small></span></div>
      <div class="mlist">${cur.weak ? `<div class="muted">${cur.fam}: weak to <b>${cur.weak}</b>${cur.resist ? `, resist <b>${cur.resist}</b>` : ''}</div>` : `<div class="muted">${cur.fam}: no weakness</div>`}${picked.map(matchup).join('')}</div>
      <button type="button" class="btn go big" id="send" ${picked.length && !sent[cur.id] ? '' : 'disabled'}>${sent[cur.id] ? 'Sent' : 'Send the squad ▸'}</button>`;
    $('#send').onclick = sendOff;
  }
  function stageFor(fresh, added) {
    S.reset(); S.active = true;
    S.place = { terrain: cur.place, time: cur.time, weather: cur.weather || 'clear', dressing: cur.dressing, dressingAt: 0 }; S.scroll = 0;
    const xs = cur.foes === 3 ? [.66, .78, .9] : [.7, .84];
    for (let i = 0; i < cur.foes; i++) { const boss = i === cur.foes - 1 && cur.diff !== 'Easy'; S.add('foe' + i, cur.foe, { x: xs[i], foe: true, scale: cur.foe === 'orc' ? (boss ? 1.25 : 1) : (boss ? 1.35 : 1.1) * 1.4, cls: boss ? 'aura-boss' : '', z: 2 }); }
    if (cur.prize === 'prisoner') { const p = S.add('pr', 'prisoner', { x: .5, cls: 'ghost', bottom: 30, frame: 'rest' }); p.scale = .55; S.placeU(p); }
    else { const c = S.add('ch', 'prop', { x: .5, cls: 'far', bottom: 32 }); c.img.src = A['prop-chest']; c.scale = .5; S.placeU(c); }
    picked.forEach((id, i) => {
      const u = S.add(id, A[id + '-idle'] ? id : id, { x: id === added ? -.15 : SLOT[i], name: MERC[id].name, frame: 'idle' });
      if (id === added) { u.el.classList.add('walk-in'); S.frame(u, 'walk'); requestAnimationFrame(() => requestAnimationFrame(() => { u.x = SLOT[i]; S.placeU(u); })); setTimeout(() => { u.el.classList.remove('walk-in'); S.frame(u, 'idle'); }, 1400); }
    });
    if (picked[0]) { const t = el('div', 'tagd guard', '🛡️ Front'); t.style.left = SLOT[0] * 100 + '%'; t.style.bottom = '72%'; S.world.appendChild(t); }
  }
  function brief(fresh, added) { drawRoster(); side(); stageFor(fresh, added); }
  async function sendOff() {
    if (!picked.length || sent[cur.id]) return; sent[cur.id] = true; side();
    const us = picked.map(id => S.units[id]);
    S.say(us[0], cur.id === 'ford' ? 'Packs on. We move!' : 'Move out!', 1500);
    for (const u of us) { S.frame(u, A[u.art + '-celebrate'] ? 'celebrate' : 'idle'); burst(S, 'mote', u.cx, u.cy, 8, { el: 'Spirit' }); }
    S.shake(3, 200); SFX.drum();
    await S.sleep(1100);
    let w = 0; const step = setInterval(() => { w++; for (const u of us) S.frame(u, w % 2 ? 'walk' : 'walk-b'); }, 200);
    for (const u of us) { u.el.style.transition = 'left 2s ease-in'; u.x += 1.1; S.placeU(u); }
    const s0 = S.scroll, V0 = S.V; const t = setInterval(() => { S.scroll = s0 + (S.V - V0) * 140; }, 16);
    await S.sleep(2100); clearInterval(step); clearInterval(t);
    const win = $(`.poster[data-id="${cur.id}"] .win`); win.appendChild(el('span', 'stamp', 'SENT'));
    S.banner('The squad sets out<small>back at End week: you watch the run then</small>', '', 0);
  }
  return { S, show() { S.active = true; brief(true); requestAnimationFrame(drawPosters); }, hide() { S.active = false; } };
})();

// ================================================================== view: the places
const PLACES = (() => {
  const S = makeStage($('#st-places'));
  const T = HAS_PLACES ? Places.TERRAINS : [{ key: 'ford', name: 'the river ford' }];
  const D = HAS_PLACES ? Places.DRESSINGS : [{ key: 'none', name: 'none' }];
  const LAY = ['sky', 'far', 'mid', 'ground', 'fore', 'props', 'dressing'];
  const st = { terrain: 'ford', time: .35, weather: 'clear', dressing: 'greenskins', layers: Object.fromEntries(LAY.map(k => [k, true])), walking: false };
  const dress = $('#pl-dress'); dress.innerHTML = D.map(d => `<button type="button" data-v="${d.key}" aria-pressed="${d.key === st.dressing}">${d.name}</button>`).join('');
  seg(dress, v => { st.dressing = v; apply(); });
  const wx = $('#pl-weather'); wx.innerHTML = ['clear', 'fog', 'rain', 'snow', 'embers'].map(w => `<button type="button" data-v="${w}" aria-pressed="${w === st.weather}">${w}</button>`).join('');
  seg(wx, v => { st.weather = v; apply(); });
  const tl = $('#pl-time'), tlab = $('#pl-tlab');
  const tname = t => (t < .12 ? 'dawn' : t < .4 ? 'morning' : t < .6 ? 'noon' : t < .82 ? 'dusk' : 'night');
  tl.oninput = () => { st.time = tl.value / 100; apply(); };
  $('#pl-layers').innerHTML = LAY.map(k => `<label><input type="checkbox" data-k="${k}" checked> ${k}</label>`).join('');
  $('#pl-layers').onchange = e => { const k = e.target.dataset.k; if (k) { st.layers[k] = e.target.checked; apply(); } };
  const walkBtn = $('#pl-walk');
  let walkT = null;
  walkBtn.onclick = () => {
    st.walking = !st.walking; walkBtn.textContent = st.walking ? 'Stop ■' : 'Walk ▶';
    clearInterval(walkT); let w = 0;
    if (st.walking) walkT = setInterval(() => { w++; for (const id of ['brann', 'mira', 'lyse']) S.frame(S.units[id], w % 2 ? 'walk' : 'walk-b'); }, 200);
    else for (const id of ['brann', 'mira', 'lyse']) S.frame(S.units[id], 'idle');
  };
  S.onTick = (dt, dtR) => { if (st.walking) S.scroll += dtR * S.W * .16; };
  function apply() {
    S.place = { terrain: st.terrain, time: st.time, weather: st.weather, dressing: st.dressing, dressingAt: S.scroll, layers: st.layers };
    tlab.textContent = tname(st.time);
    $$('.thumb', $('#pl-thumbs')).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === st.terrain)));
  }
  S.add('brann', 'brann', { x: .36 }); S.add('mira', 'mira', { x: .24 }); S.add('lyse', 'lyse', { x: .12 });
  const th = $('#pl-thumbs'); th.innerHTML = T.map(t => `<button type="button" class="thumb" data-k="${t.key}" aria-pressed="${t.key === st.terrain}"><canvas></canvas><span>${t.name}</span></button>`).join('');
  th.onclick = e => { const b = e.target.closest('.thumb'); if (!b) return; st.terrain = b.dataset.k; apply(); };
  let drawn = false;
  function thumbs() {
    if (drawn || !HAS_PLACES || !th.getBoundingClientRect().width) return; drawn = true;
    $$('.thumb', th).forEach(b => { const c = $('canvas', b), r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); c.width = r.width * dpr; c.height = r.height * dpr; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); Places.draw(x, r.width, r.height, { terrain: b.dataset.k, time: .4, weather: 'clear', dressing: 'none', scroll: 0, now: 0, groundY: .95 }); });
  }
  apply();
  return { S, show() { S.active = true; requestAnimationFrame(thumbs); }, hide() { S.active = false; } };
})();

// ================================================================== view: coming home
const HOME = (() => {
  const S = makeStage($('#st-home'));
  const IDS = ['brann', 'lyse', 'mira'];
  function totals() {
    if (RUN.final) return RUN.final;
    // the two fights' real totals, read from their events (the same tallies the run keeps)
    const st = freshStats(IDS);
    for (const f of FIGHTS) {
      const last = {};
      for (const e of f.events) {
        if (e.t === 'act' && e.side === 'merc') { const id = mid(e.unit); for (const h of e.hits) { st[id].dealt += h.amount; if (h.tags.some(t => t.startsWith('weak to'))) st[id].weak++; if (h.tags.includes('crit')) st[id].crits++; if (h.hp === 0) last[h.to] = id; if (h.amount > st[id].best.amount) st[id].best = { amount: h.amount, move: MERC[id].move, weak: h.tags.some(t => t.startsWith('weak to')), crit: h.tags.includes('crit') }; } for (const h of e.help || []) if (h.kind === 'ward') st[id].warded += h.amount; }
        if (e.t === 'act' && e.side === 'foe') for (const h of e.hits) if (st[mid(h.to)]) st[mid(h.to)].taken += h.amount;
        if (e.t === 'down' && e.side === 'foe' && last[e.unit]) st[last[e.unit]].kills++;
        if (e.t === 'down' && e.side === 'merc') st[mid(e.unit)].down = true;
      }
    }
    return st;
  }
  const XP = { brann: [62, 81, 0], lyse: [78, 100, 1], mira: [40, 58, 0] };
  const QUOTE = { brann: 'Ribs will mend. Eat first, then the healer.', lyse: 'Kept their knees bent. You\'re welcome.', mira: 'Last blow was mine. Somebody tell Brann.' };
  async function play() {
    S.reset(); S.active = true;
    S.place = { terrain: 'fort', time: .8, weather: 'clear', dressing: 'none', dressingAt: 0 }; S.scroll = 0;
    const st = totals(), mvp = IDS.slice().sort((a, b) => (st[b].dealt + st[b].warded * .8 + st[b].kills * 8) - (st[a].dealt + st[a].warded * .8 + st[a].kills * 8))[0];
    const pos = { brann: .46, mira: .34, lyse: .22 };
    for (const id of IDS) { const u = S.add(id, id, { x: -.2 - (pos.brann - pos[id]), frame: 'walk' }); u.el.classList.add('walk-in'); u.el.style.transition = 'left 2.6s linear'; }
    const cards = $('#hm-cards'); cards.innerHTML = '';
    let w = 0; const step = setInterval(() => { w++; for (const id of IDS) S.frame(S.units[id], id === 'brann' ? (w % 2 ? 'hurt' : 'walk-b') : w % 2 ? 'walk' : 'walk-b'); }, 220);
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const id of IDS) { S.units[id].x = pos[id]; S.placeU(S.units[id]); } }));
    await S.sleep(2700); clearInterval(step);
    for (const id of IDS) S.frame(S.units[id], id === 'brann' ? 'hurt' : 'celebrate');
    const pile = S.add('pile', 'prop', { x: .7, bottom: 5 }); pile.img.src = A['prop-chest-open']; pile.scale = .7; S.placeU(pile);
    burst(S, 'mote', pile.cx, pile.cy, 24, { el: 'Spirit' });
    S.banner('Home<small>Toll at the River Ford · 218 gold and the haul</small>', '', 0);
    for (const id of IDS) {
      const s = st[id], M = MERC[id], [x0, x1, up] = XP[id];
      const badge = (id === mvp ? '<span class="badge">👑 MVP</span>' : '') + (s.down ? '<span class="badge inj">🩹 Cracked ribs</span>' : '') + (id !== mvp && s.warded > 20 ? '<span class="badge anchor">🛡 The anchor</span>' : '');
      const role = id === 'lyse' ? 'Kept the front foe weakened all quest' : id === 'brann' ? `Burned through the line: ${s.weak} weak-spot hits` : `Warded ${Math.round(s.warded)} and landed the boss's last blow`;
      const c = el('div', `hc${id === mvp ? ' mvp' : ''}`, `<div class="fc"><img src="${A[id + (s.down ? '-face-shocked' : id === mvp ? '-face-happy' : '-face')]}" alt=""></div><div style="display:grid;gap:5px;align-content:start;min-width:0"><b>${M.name}</b>${badge}<span style="font-size:13px;color:var(--dark-muted)">${role}</span></div>
        <div class="stats"><div>${Math.round(s.dealt)}<small>dealt</small></div><div>${s.kills}<small>kills</small></div><div>${Math.round(s.taken)}<small>taken</small></div><div>${Math.round(s.warded)}<small>warded</small></div></div>
        <div class="xp"><div class="lab"><span>${M.cls} XP</span><span>${up ? 'Lv 11 → 12' : 'Lv 11'}</span></div><div class="bar"><i style="width:${x0}%"></i></div></div><div class="quote">“${QUOTE[id]}”</div>`);
      c.style.setProperty('--mc', M.hex); cards.appendChild(c);
      await S.sleep(350);
      $('.xp .bar i', c).style.width = x1 + '%';
      if (up) setTimeout(() => { $('.xp .bar i', c).style.width = '100%'; c.appendChild(el('span', 'lvup', 'LEVEL UP!')); SFX.lvl(); const u = S.units[id]; burst(S, 'mote', u.cx, u.cy, 26, { el: 'Spirit' }); ring(S, u.cx, u.cy, '#ffe68a', 90, 5, .6); S.num(u, 'Lv 12!', { size: 26, color: 'var(--gold-l)', dur: 1.8 }); }, 1300);
      await S.sleep(500);
    }
  }
  $('#hm-play').onclick = () => { SFX.unlock(); play(); };
  return { S, show() { S.active = true; if (!S.world.children.length) play(); }, hide() { S.active = false; } };
})();

// ------------------------------------------------------------------ small helpers, routing
function seg(box, fn) { box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(b.dataset.v); }); }
const VIEWS = { goal: null, board: BOARD, places: PLACES, run: RUN, home: HOME, plan: null };
function route() {
  const v = (location.hash || '#goal').slice(1), key = VIEWS.hasOwnProperty(v) ? v : 'goal';
  $$('.view').forEach(s => { s.hidden = s.dataset.view !== key; });
  $$('.tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + key ? 'page' : 'false'));
  for (const [k, o] of Object.entries(VIEWS)) if (o) { if (k === key) { o.show ? o.show() : (o.S.active = true); } else { o.hide ? o.hide() : (o.S.active = false); } }
}
window.addEventListener('hashchange', route);
if (typeof SHOTS === 'object') { $('#shot-board').src = SHOTS.board; $('#shot-stage').src = SHOTS.stage; }
route();
})();
