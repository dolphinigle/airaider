/* E-0399 step 2: the Unit Effects System's stand-in renderer (docs/design/unit-effects-system.artifact.html, parts 3-9b and 11).
 * It draws the system from the REAL sheet reads (data.json, built by build.py from reads/<set>.fx.json). The looks are plain canvas 2D
 * stand-ins with additive glow, like particles.js; what is judged is the timing, the placement and which effect plays where.
 * Coordinates: each set's frames are in "data px" (the frame canvas scaled to ~300 px tall; every canvas of a set shares one
 * registration). A unit maps data px to stage px by its own scale k (its height in cm), its facing, the idle frame's ground x and
 * each frame's own ground y (so a crouch or a kneel stays on the walking line). */
(() => {
  'use strict';
  // ------------------------------------------------------------------ tables (the spec's, as data)
  const EL = { Physical: '#e8ecf2', Fire: '#ff7a2e', Frost: '#8fe0ff', Storm: '#2f4fc8', Dark: '#6a2a8a', Spirit: '#ffe7a0' };
  const RIM = { Physical: '#ffffff', Fire: '#ffd08a', Frost: '#e6fbff', Storm: '#9fb4ff', Dark: '#c58ae6', Spirit: '#fff7dc' }; // the hot core of a glow
  const COL = { buff: '#ffd24a', debuff: '#8a6fa8', heal: '#5fd47a', blood: '#b3121b', shield: '#bfe4ff', grey: '#8a8f99' };
  const END = { blade: 'tip', point: 'tip', flexible: 'tip', haft: 'head', launcher: 'emit', focus: 'emit', shield: 'face', thrown: 'emit', unarmed: 'strike', natural: 'strike', companion: 'strike' };
  const CONTACT = new Set(['blade', 'haft', 'point', 'flexible', 'unarmed', 'natural', 'companion']);
  const TELE = { light: 180, normal: 260, heavy: 380 }, REL = { light: 80, normal: 100, heavy: 120 }, STREAM = { light: 250, normal: 350, heavy: 500 };
  const WSCALE = { light: 0.75, normal: 1, heavy: 1.3 };
  const HOLD = { small: 120, medium: 320, big: 600 }, STOP = { small: 30, medium: 70, big: 120 }, SHAKE = { small: 2, medium: 5, big: 9 }, PUSH = { small: 0, medium: 0.03, big: 0.06 };
  const OUT = { // part 8's outcome table
    normal: { scale: 1, tier: 'small', dmg: 24 }, crit: { scale: 1.6, tier: 'medium', dmg: 41 }, weak: { scale: 1.8, tier: 'medium', dmg: 46, tag: 'WEAK', tagCol: '#ffd24a' },
    resist: { scale: 0.5, tier: 'small', dmg: 9, tag: 'RESISTS', tagCol: '#aab0bb', grey: true }, immune: { scale: 0, tier: 'small', dmg: 0, tag: 'IMMUNE', tagCol: '#aab0bb' },
    blocked: { scale: 0.7, tier: 'small', dmg: 4, tag: 'BLOCKED', tagCol: COL.shield }, ethereal: { scale: 0.5, tier: 'small', dmg: 12 }, kill: { scale: 1, tier: 'big', dmg: 31 },
  };
  // cast forms (D-1103 point 265): each drawn in every element's palette; the form comes from data (the ability or the caster), else the
  // element's default
  // an action is three independent parts (point 269): the unit's animation (the pose pair, a lunge, the trail), the projectile (the
  // travel) and the effect on the enemy (the impact's look); the projectile and the effect each come from data, else the element's default
  const FORM_DEFAULT = { Fire: 'orb', Frost: 'shards', Storm: 'lightning', Dark: 'beam', Spirit: 'none', Physical: 'beam' };
  const FORM_DEL = { beam: 'beam', orb: 'orb', shards: 'shards', stream: 'jet', none: 'ontarget', lightning: 'instant' };
  const EFFECT_DEFAULT = { Spirit: 'pillar' }; // every other element: the element's impact burst
  const SPEED = { arrow: 2400, bolt: 1500, bomb: 1100, wave: 1400, orb: 1150, shards: 2300 }; // stage px a second: a projectile crosses the stage in 150-300 ms
  const DOT_TYPE = { Physical: ['blood', COL.blood], Fire: ['embers', EL.Fire], Frost: ['rime', '#cdeeff'], Storm: ['arcs', '#4a6cf0'], Dark: ['hex', EL.Dark], Spirit: ['magic', EL.Spirit] };
  const GLOW_EMIT = { Fire: ['embers', EL.Fire], Frost: ['rime', '#cdeeff'], Storm: ['arcs', '#4a6cf0'], Dark: ['hex', '#8a3ab0'], Spirit: ['magic', EL.Spirit] };
  const WORK_MAT = { wood: 'wood chips', rock: 'rock chips', anvil: 'anvil sparks', steam: 'steam', paper: 'papers and ink' };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opts = { points: false };
  let DATA = null; const IMG = {};

  // ------------------------------------------------------------------ helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const easeIn = (t) => t * t, easeOut = (t) => 1 - (1 - t) * (1 - t), easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const glowCache = {};
  function glowSprite(color) {
    if (glowCache[color]) return glowCache[color];
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (glowCache[color] = c);
  }
  function glowAt(ctx, x, y, r, color, a) { if (r <= 0 || a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2); }
  const silCache = new Map();
  function silhouette(img, color) { // the sprite's alpha filled with one colour
    const key = img.src + color;
    if (silCache.has(key)) return silCache.get(key);
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    silCache.set(key, c); return c;
  }
  const scratchC = document.createElement('canvas'), scratch = scratchC.getContext('2d');
  function useScratch(w, h) { if (scratchC.width < w) scratchC.width = Math.ceil(w); if (scratchC.height < h) scratchC.height = Math.ceil(h); scratch.setTransform(1, 0, 0, 1, 0, 0); scratch.globalCompositeOperation = 'source-over'; scratch.globalAlpha = 1; scratch.clearRect(0, 0, scratchC.width, scratchC.height); return scratch; }
  function zig(ctx, x0, y0, x1, y1, jitter, n = 7) { ctx.beginPath(); ctx.moveTo(x0, y0); for (let j = 1; j < n; j++) { const q = j / n; ctx.lineTo(lerp(x0, x1, q) + rnd(-jitter, jitter), lerp(y0, y1, q) + rnd(-jitter, jitter)); } ctx.lineTo(x1, y1); ctx.stroke(); }

  // ------------------------------------------------------------------ the curve through a read arc (part 6), in data px
  function arcPoints(arc, shape, n = 28) {
    const p0 = arc.from, p2 = arc.to, pts = [];
    if (shape === 'point') { for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(p0[0], p2[0], t), lerp(p0[1], p2[1], t)]); } return pts; }
    if (arc.via) { // the quadratic through the three read points
      const v = arc.via, c = [2 * v[0] - (p0[0] + p2[0]) / 2, 2 * v[1] - (p0[1] + p2[1]) / 2];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]); }
      return pts;
    }
    const g = arc.pivot, r0 = Math.hypot(p0[0] - g[0], p0[1] - g[1]), r2 = Math.hypot(p2[0] - g[0], p2[1] - g[1]); // the fallback round the grip
    let a0 = Math.atan2(p0[1] - g[1], p0[0] - g[0]), a2 = Math.atan2(p2[1] - g[1], p2[0] - g[0]);
    if (a2 - a0 > Math.PI) a2 -= 2 * Math.PI; if (a0 - a2 > Math.PI) a2 += 2 * Math.PI;
    for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(a0, a2, t), r = lerp(r0, r2, t); pts.push([g[0] + r * Math.cos(a), g[1] + r * Math.sin(a)]); }
    return pts;
  }

  // the sweep band (D-1103 points 260, 262): the item turns as ONE RIGID PIECE from its wind-up pose (grip, base, tip) to its attack
  // pose: the grip moves straight, the item's angle turns, its length and base distance blend. Of the two ways round, it takes the one
  // that passes in front of the body (its halfway tip farther forward; the sprite faces right in data px), so a chop goes over the
  // top and an uppercut comes up from below. (The first band ran through the AI's guessed halfway point, which for the soldier sat on
  // the wrong side: "shouldnt the logic be simple? you trace where the tip before and new tip is, then where base before new base is".)
  // A haft's inner edge is halfway down to where its head starts, so a hammer's or pick's band is big enough. Null without the read's
  // grip and base at both ends (claws, fists and whips keep the ribbon through their read arc).
  function sweepBand(arc, shape, n = 28, scale = 1) {
    if (!arc.gripFrom || !arc.baseFrom || !['blade', 'haft', 'point'].includes(shape)) return null;
    const g0 = arc.gripFrom, g1 = arc.gripTo, ang = (g, q) => Math.atan2(q[1] - g[1], q[0] - g[0]), len = (g, q) => Math.hypot(q[0] - g[0], q[1] - g[1]);
    const a0 = ang(g0, arc.from), a1 = ang(g1, arc.to), L0 = len(g0, arc.from), L1 = len(g1, arc.to), k = shape === 'haft' ? 0.5 : 1;
    const B0 = len(g0, arc.baseFrom) * k * Math.sqrt(scale), B1 = len(g1, arc.baseTo) * k * Math.sqrt(scale); // a cleave's band is scaled out from the grip
    let d = a1 - a0; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
    const other = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
    const midX = (dd) => lerp(g0[0], g1[0], 0.5) + lerp(L0, L1, 0.5) * Math.cos(a0 + dd / 2);
    if (shape !== 'point' && midX(other) > midX(d) + 1) d = other; // the way round that passes in front of the body
    const tip = [], base = [], grip = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, g = [lerp(g0[0], g1[0], t), lerp(g0[1], g1[1], t)], a = a0 + d * t, L = lerp(L0, L1, t) * scale, B = Math.min(lerp(B0, B1, t), 0.85 * L);
      tip.push([g[0] + L * Math.cos(a), g[1] + L * Math.sin(a)]); base.push([g[0] + B * Math.cos(a), g[1] + B * Math.sin(a)]); grip.push(g);
    }
    return { tip, base, grip };
  }

  // ------------------------------------------------------------------ a unit on a stage
  class Unit {
    constructor(sc, setName, x, facing, pxPerCm, opt = {}) {
      this.sc = sc; this.S = DATA.sets[setName]; this.name = setName; this.x = x; this.f = facing;
      const idle = this.S.frames.idle; this.fh = idle.box[3] - idle.box[1];
      this.k = (this.S.cm * pxPerCm) / this.fh; this.gx0 = idle.points.ground[0]; this.H = idle.size[1];
      this.force = null; this.loop = opt.loop || { roles: ['idle', 'idle-b'], ms: 520 }; this.lt = Math.random() * 500; this.role = this.loop.roles[0];
      this.lunge = 0; this.kb = 0; this.alpha = 1; this.flash = 0; this.rime = 0; this.wash = -1; this.ghost = false; this.bubble = 0; this.crack = 0;
      this.st = { dot: null, stun: false, weak: false, mark: false, glow: null, look: 'aura', partial: false, aura: null, ring: null, sources: true };
      this.em = {}; this.anc = {}; this.dotEm = null; this.dotEl = null; this.glowEm = null; this.glowEl = null; this.tick = 0; this.t = 0; this.glowA = 0; this.bar = Math.random(); this.barJolt = 0;
      this.onFrame = opt.onFrame || null;
    }
    has(role) { return !!this.S.frames[role]; }
    fr(role = this.role) { return this.S.frames[role] || this.S.frames.idle; }
    ox() { return this.x + this.lunge - this.f * this.kb; }
    P(p, role = this.role, lunge = null) { const F = this.fr(role), ox = lunge === null ? this.ox() : this.x + lunge; return [ox + this.f * (p[0] - this.gx0) * this.k, this.sc.gy + (p[1] - F.points.ground[1]) * this.k]; }
    applyT(ctx, role = this.role) { const F = this.fr(role); ctx.translate(this.ox(), this.sc.gy); ctx.scale(this.f * this.k, this.k); ctx.translate(-this.gx0, -F.points.ground[1]); }
    figH() { return this.fh * this.k; }
    idleRoles() { return this.st.weak && this.has('kneel') ? ['kneel'] : this.loop.roles; }
    mainItem(F = this.fr()) { return F.items.find((i) => i.slot === 'main' && i.shape !== 'shield') || F.items.find((i) => i.shape !== 'shield') || null; }
    step(dt) {
      this.t += dt;
      const prev = this.role;
      if (this.force) this.role = this.force;
      else { this.lt += dt * 1000; const rs = this.idleRoles().filter((r) => this.has(r)); this.role = rs.length ? rs[Math.floor(this.lt / this.loop.ms) % rs.length] : 'idle'; }
      const changed = this.role !== prev;
      if (changed && this.onFrame) this.onFrame(this, this.role, prev);
      // the strike (wind-up -> attack, cast-windup -> cast) and the work down-stroke carry a ribbon; every other frame change eases
      const strike = changed && ((prev === 'windup' && this.role === 'attack') || (prev === 'cast-windup' && this.role === 'cast') || (prev === 'work' && this.role === 'work-b'));
      const F = this.fr();
      if (this.st.sources && F.sources.length) { (this.em[this.role] ||= Particles.emitters(F.sources)).step(dt); }
      this.flash = Math.max(0, this.flash - dt * 7); this.rime = Math.max(0, this.rime - dt * 1.2); this.crack = Math.max(0, this.crack - dt * 1.5);
      this.barJolt = Math.max(0, this.barJolt - dt * 3); this.bar = (this.bar + dt * 0.25) % 1;
      // the DoT emitter at the chest: anchored per frame, its particles in world space; a small pop on each tick
      if (this.st.dot) {
        if (this.dotEl !== this.st.dot) { const [type, color] = DOT_TYPE[this.st.dot]; this.dotEm = Particles.emitters([{ type, x: 0.5, y: 0.5, w: 0.06, h: 0.06, color }]); this.dotEl = this.st.dot; this.anc.dot = null; }
        const c = F.points.chest; this.moveEmitter('dot', this.dotEm, this.P(c), changed, strike, dt, DOT_TYPE[this.st.dot][1]); this.dotEm.step(dt);
        this.tick += dt; if (this.tick > 1) { this.tick = 0; const p = this.P(c); this.sc.fx.burst(this.st.dot, p[0], p[1], 0.25, { unit: this }); this.sc.fx.text(p[0], this.P(F.points.head)[1] - 0.12 * this.figH(), '3', EL[this.st.dot], 15); }
      } else this.dotEl = null;
      // the item glow follows the new frame at once; its emitter at the item's end eases to the new point (world-space particles)
      const it = this.mainItem(F), el = this.st.glow;
      const end = it && it[END[it.shape]];
      this.glowA = lerp(this.glowA, el && end && it.ok ? 1 : 0, Math.min(1, dt * 10));
      if (el && GLOW_EMIT[el]) {
        if (this.glowEl !== el) { const [type, color] = GLOW_EMIT[el]; this.glowEm = Particles.emitters([{ type, x: 0.5, y: 0.5, w: 0.03, h: 0.03, color, noHalo: true }]); this.glowEl = el; this.anc.glow = null; } // its source hops between the circles: no halo of its own, or a ball of light jumps along the blade
        const s0 = this.glowEm.sources[0];
        const circ = this.st.look !== 'line' && it && it.glow && it.glow.length ? it.glow : null;
        const c0 = circ ? [circ.reduce((a, c) => a + c[0] * c[2] * c[2], 0) / circ.reduce((a, c) => a + c[2] * c[2], 0), circ.reduce((a, c) => a + c[1] * c[2] * c[2], 0) / circ.reduce((a, c) => a + c[2] * c[2], 0)] : end;
        if (end && it.ok) {
          if (this.anc.glow && this.anc.glow.off) { this.anc.glow = null; s0.acc = 0; }
          this.moveEmitter('glow', this.glowEm, this.P(c0), changed, strike, dt, EL[el]);
          if (circ) { const q = Particles.pointInCircles(circ), S = this.H * this.k, a = this.P(q), b = this.P(c0); s0.x += (a[0] - b[0]) / S; s0.y += (a[1] - b[1]) / S; } // the particles rise from anywhere in the circles
        }
        else { s0.acc = -1; if (this.anc.glow) this.anc.glow.off = true; } // the anchor is hidden on this frame: no new particles
        this.glowEm.step(dt);
      } else this.glowEl = null;
    }
    // an attached emitter's source, in stage px: snaps on the strike, otherwise eases from the old frame's point to the new one over
    // ~80 ms, leaving a faint thin smear between the two spots (the designer, E-0399); the emitted particles stay where they were
    moveEmitter(key, em, target, changed, strike, dt, color) {
      let a = this.anc[key];
      if (!a) a = this.anc[key] = { pos: target.slice(), from: target.slice(), t: 1 };
      if (changed && !strike) { a.from = a.pos.slice(); a.t = 0; }
      if (changed && strike) { a.from = target.slice(); a.t = 1; }
      const old = a.pos.slice();
      if (a.t < 1) { a.t = Math.min(1, a.t + dt / 0.08); const k = easeOut(a.t); a.pos = [lerp(a.from[0], target[0], k), lerp(a.from[1], target[1], k)]; }
      else a.pos = target.slice();
      if (a.t < 1 || (changed && !strike)) { // the smear: thin faint motes along the way
        const d = Math.hypot(a.pos[0] - old[0], a.pos[1] - old[1]), n = Math.min(8, Math.ceil(d / 3));
        for (let i = 0; i < n; i++) { const q = (i + Math.random()) / n; this.sc.fx.p({ kind: 'dot', x: lerp(old[0], a.pos[0], q), y: lerp(old[1], a.pos[1], q), vx: rnd(-6, 6), vy: rnd(-14, -4), life: rnd(0.18, 0.3), color, size: 1.1, a: 0.45 }); }
      }
      const S = this.H * this.k; em.sources[0].x = a.pos[0] / S; em.sources[0].y = a.pos[1] / S;
    }
    drawShadow(ctx) {
      const F = this.fr(), g = this.P(F.points.ground), foot = F.foot, fh = this.fh;
      const hover = Math.max(0, (F.points.ground[1] - F.box[3]) / fh - 0.05); // a flying unit's shadow is smaller and fainter the higher it hovers
      const w = Math.max(20, (foot[1] - foot[0]) * this.k * 1.05) * Math.max(0.5, 1 - hover), cx = this.ox() + this.f * ((foot[0] + foot[1]) / 2 - this.gx0) * this.k;
      const a = 0.5 * Math.max(0.25, 1 - hover * 1.5) * this.alpha;
      ctx.save(); ctx.translate(cx, g[1]); ctx.scale(1, 0.16);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.6, `rgba(0,0,0,${a * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, w / 2, 0, 7); ctx.fill(); ctx.restore();
    }
    drawCastShadow(ctx, skew, sy, a) { // the sprite's silhouette flattened onto the ground, flipped toward the viewer (sy < 0) and skewed (part 9b)
      const F = this.fr(), img = IMG[F.src]; if (!img || a <= 0.005) return;
      const g = this.P(F.points.ground), k = this.k, gyf = F.points.ground[1];
      ctx.save(); ctx.globalAlpha = a * this.alpha;
      ctx.transform(this.f * k, 0, -skew * k, sy * k, g[0] - this.f * k * this.gx0 + skew * k * gyf, g[1] - sy * k * gyf);
      ctx.filter = 'blur(1.5px)'; ctx.drawImage(silhouette(img, '#000000'), 0, 0, F.size[0], F.size[1]); ctx.restore();
    }
    drawRing(ctx) {
      if (!this.st.ring) return;
      const F = this.fr(), g = this.P(F.points.ground), w = Math.max(40, (F.foot[1] - F.foot[0]) * this.k * 0.75), pul = 0.75 + 0.25 * Math.sin(this.t * 3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(g[0], g[1]); ctx.scale(1, 0.24);
      ctx.strokeStyle = rgba(this.st.ring, 0.75 * pul); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, w, 0, 7); ctx.stroke();
      ctx.strokeStyle = rgba(this.st.ring, 0.25 * pul); ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, w, 0, 7); ctx.stroke(); ctx.restore();
    }
    drawAura(ctx, F, img) {
      const it = this.mainItem(F), failed = this.st.glow && it && !it.ok; // a failed item gets a body aura in place of its glow (point 196)
      const kind = this.st.aura || (failed ? 'elite' : null); if (!kind) return;
      const col = kind === 'str' ? COL.buff : kind === 'boss' ? (this.st.glow ? EL[this.st.glow] : '#ffcf5a') : failed ? EL[this.st.glow] : this.st.glow ? EL[this.st.glow] : '#dfe6f5';
      const sil = silhouette(img, col), W = F.size[0], H = F.size[1];
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (kind === 'str') { // a gold aura pulsing upward
        for (let j = 0; j < 2; j++) { const p = (this.t * 0.8 + j * 0.5) % 1; ctx.globalAlpha = 0.45 * (1 - p); ctx.filter = `blur(${0.02 * H}px)`; ctx.drawImage(sil, 0, -p * 0.07 * H, W, H); }
      } else {
        const boss = kind === 'boss', a = boss ? 0.6 + 0.3 * Math.sin(this.t * Math.PI) : 0.32 + 0.08 * Math.sin(this.t * 2);
        ctx.globalAlpha = a; ctx.filter = `blur(${(boss ? 0.035 : 0.018) * H}px)`;
        const s = boss ? 1.03 : 1.012, cx = this.gx0, cy = F.points.ground[1];
        ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); ctx.drawImage(sil, 0, 0, W, H); if (boss) ctx.drawImage(sil, 0, 0, W, H);
      }
      ctx.restore();
    }
    drawItemGlow(ctx, F, img) {
      if (this.glowA < 0.02 || !this.st.glow) return;
      const it = this.mainItem(F); if (!it) return;
      const end = it[END[it.shape]]; if (!end) return;
      // the read's circles on the glowing part (points 257-259), drawn by the central particle system; 'line' is the old grip-to-end glow
      if (this.st.look !== 'line' && it.glow && it.glow.length) {
        Particles.itemGlow(ctx, img, F.size[0], F.size[1], it.glow, EL[this.st.glow], { look: this.st.look, t: this.t, a: this.glowA, from: it.grip, to: end });
        return;
      }
      const col = EL[this.st.glow], W = F.size[0], H = F.size[1], lw = 0.05 * this.fh;
      const g = useScratch(W, H); // a soft capsule along grip -> end (or the end alone), clipped to the sprite's alpha
      g.lineCap = 'round'; g.strokeStyle = col; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = lw;
      if (it.grip && !this.st.partial) { g.lineWidth = lw; g.beginPath(); g.moveTo(it.grip[0], it.grip[1]); g.lineTo(end[0], end[1]); g.stroke(); }
      g.beginPath(); g.arc(end[0], end[1], lw * 1.3, 0, 7); g.fill(); g.shadowBlur = 0;
      g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, W, H);
      const pul = 0.8 + 0.2 * Math.sin(this.t * 2.4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75 * this.glowA * pul; ctx.drawImage(scratchC, 0, 0, W, H, 0, 0, W, H);
      glowAt(ctx, end[0], end[1], lw * 2.6, col, 0.35 * this.glowA * pul); ctx.restore();
    }
    draw(ctx, env) {
      const F = this.fr(), img = IMG[F.src]; if (!img) return;
      ctx.save(); this.applyT(ctx);
      this.drawAura(ctx, F, img);
      ctx.globalAlpha = this.alpha * (this.ghost ? 0.55 : 1);
      if (this.st.weak) ctx.filter = 'grayscale(0.85) brightness(0.85)';
      ctx.drawImage(img, 0, 0, F.size[0], F.size[1]); ctx.filter = 'none';
      ctx.globalCompositeOperation = 'lighter';
      if (this.flash > 0) { ctx.globalAlpha = Math.min(1, this.flash) * 0.6; ctx.drawImage(silhouette(img, '#ffffff'), 0, 0, F.size[0], F.size[1]); }
      if (this.rime > 0) { ctx.globalAlpha = Math.min(1, this.rime) * 0.5; ctx.drawImage(silhouette(img, '#7fd6ff'), 0, 0, F.size[0], F.size[1]); }
      if (this.wash >= 0 && this.wash < 1) { // weaken's grey wash rolling down the figure
        const top = F.box[1] + (F.box[3] - F.box[1]) * (this.wash * 1.3 - 0.3), band = (F.box[3] - F.box[1]) * 0.3;
        ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.beginPath(); ctx.rect(0, top, F.size[0], band); ctx.clip();
        ctx.globalAlpha = 0.6; ctx.drawImage(silhouette(img, '#9aa0aa'), 0, 0, F.size[0], F.size[1]); ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      this.drawItemGlow(ctx, F, img);
      if (this.st.sources && this.em[this.role]) this.em[this.role].draw(ctx, { x: 0, y: 0, w: F.size[0], h: F.size[1] }, env);
      ctx.restore();
      // the attachments' emitters draw in world space (stage px): what they emitted stays where it was
      const S = this.H * this.k, wbox = { x: 0, y: 0, w: S, h: S };
      if (this.dotEm && this.st.dot) this.dotEm.draw(ctx, wbox, env);
      if (this.glowEm && this.st.glow) this.glowEm.draw(ctx, wbox, env);
      const head = this.P(F.points.head), fh = this.figH();
      if (this.st.stun) { // sparks circling the head
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 4; j++) { const a = this.t * 4 + j * Math.PI / 2, x = head[0] + Math.cos(a) * fh * 0.13, y = head[1] - fh * 0.08 + Math.sin(a) * fh * 0.04; glowAt(ctx, x, y, fh * 0.035, '#fff2a0', Math.sin(a) > 0 ? 1 : 0.5); }
        ctx.restore();
      }
      if (this.st.mark) this.drawBrand(ctx, head[0], head[1] - fh * 0.2, fh * 0.07, 1);
      if (this.bubble > 0) { // the shield bubble (blocked)
        const c = this.P(F.points.chest), r = fh * 0.55;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(c[0], c[1]); ctx.scale(0.72, 1);
        ctx.strokeStyle = rgba(COL.shield, 0.25 * this.bubble + 0.6 * this.crack); ctx.lineWidth = 3 + 4 * this.crack; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
        ctx.fillStyle = rgba(COL.shield, 0.05 * this.bubble + 0.15 * this.crack); ctx.fill();
        if (this.crack > 0) { ctx.strokeStyle = rgba('#ffffff', this.crack); ctx.lineWidth = 2; const sx = -this.f * r * 0.98; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(sx, (j - 1.5) * 8); ctx.lineTo(sx + this.f * rnd(15, 35), (j - 1.5) * 18 + rnd(-6, 6)); ctx.stroke(); } }
        ctx.restore();
      }
    }
    drawBrand(ctx, x, y, r, a) { // the Mark: a brand over the head
      const pul = 0.75 + 0.25 * Math.sin(this.t * 3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, x, y, r * 2.2, COL.debuff, 0.5 * a * pul);
      ctx.globalAlpha = a; ctx.strokeStyle = '#d9c2f0'; ctx.lineWidth = Math.max(2, r * 0.18); ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke(); ctx.restore();
    }
    drawPoints(ctx) { // the debug overlay: the read points, items and arcs on this frame
      const F = this.fr(), fb = F.points._fallback || [];
      ctx.save(); ctx.font = '600 10px "JetBrains Mono", monospace'; ctx.lineWidth = 3;
      const arcs = Object.entries(this.S.arcs).filter(([k]) => k.split(':')[0] === this.role);
      for (const [, a] of arcs) {
        const pts = arcPoints(a, a.shape).map((p) => this.P(p));
        ctx.strokeStyle = a.trail ? '#ff8a2e' : '#9aa0aa'; ctx.setLineDash(a.via ? [] : [6, 4]); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.setLineDash([]);
        for (const key of ['from', 'via', 'to', 'pivot']) if (a[key]) { const p = this.P(a[key]); ctx.fillStyle = '#ff8a2e'; ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill(); }
      }
      for (const it of F.items) {
        const e = it[END[it.shape]], col = it.ok ? '#3cdcff' : '#ff4040';
        if (it.grip && e) { const a = this.P(it.grip), b = this.P(e); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (const k of ['grip', 'tip', 'head', 'emit', 'face', 'rim', 'strike', 'swing']) if (it[k]) { const p = this.P(it[k]); ctx.fillStyle = k === 'swing' ? '#ffb000' : col; ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill(); }
        if (e) { const p = this.P(e); ctx.fillStyle = col; ctx.fillText(`${it.slot} ${it.shape}${it.ok ? '' : ' (failed)'}`, p[0] + 6, p[1] - 6); }
        for (const c of it.glow || []) { const p = this.P(c); ctx.strokeStyle = it.glowFrom === 'read' ? '#ff3fd0' : '#ffd23f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], c[2] * this.k, 0, 7); ctx.stroke(); ctx.lineWidth = 3; } // the glow circles (point 257): magenta read, yellow made by code
      }
      for (const [k, v] of Object.entries(F.points)) {
        if (k.startsWith('_')) continue; const p = this.P(v);
        ctx.fillStyle = fb.includes(k) ? '#ff5050' : '#ffd228'; ctx.strokeStyle = '#000'; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.strokeText(k, p[0] + 5, p[1] + 3); ctx.fillText(k, p[0] + 5, p[1] + 3);
      }
      const b = F.box, a0 = this.P([b[0], b[1]]), a1 = this.P([b[2], b[3]]); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.strokeRect(Math.min(a0[0], a1[0]), a0[1], Math.abs(a1[0] - a0[0]), a1[1] - a0[1]);
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------ the effect layers: particles, rings, decals, ribbons, projectiles, text
  class FX {
    constructor(sc) { this.sc = sc; this.parts = []; this.rings = []; this.decals = []; this.ribbons = []; this.projs = []; this.texts = []; this.zigs = []; this.waves = []; this.streams = []; this.glows = []; }
    // an elemental trail sheds a few particles from its outer edge while it sweeps and briefly after (D-1103 point 264)
    shed(r, dt) {
      if (!r.el || r.el === 'Physical' || r.age > r.sweep + Math.min(r.hold, 0.15) + 0.1) return;
      const path = r.tip || r.pts, N = path.length - 1, head = clamp(r.age / r.sweep, 0, 1) * N, n = Math.floor(dt * 90 + Math.random());
      for (let i = 0; i < n; i++) {
        const j = Math.min(N, Math.floor(Math.random() * (head + 1))), p0 = path[j], q = r.base ? Math.sqrt(Math.random()) * 0.7 + 0.3 : 1;
        const x = r.base ? lerp(r.base[j][0], p0[0], q) : p0[0] + rnd(-4, 4), y = r.base ? lerp(r.base[j][1], p0[1], q) : p0[1] + rnd(-4, 4), c = EL[r.el];
        if (r.el === 'Fire') this.p({ kind: 'glowp', x, y, vx: rnd(-30, 30), vy: rnd(-90, -30), life: rnd(0.35, 0.7), color: Math.random() < 0.35 ? RIM.Fire : c, size: rnd(4, 7) });
        else if (r.el === 'Frost') { if (Math.random() < 0.6) this.p({ kind: 'spark', x, y, vx: rnd(-25, 25), vy: rnd(-10, 30), life: rnd(0.3, 0.6), color: '#e6fbff', size: 1.5 }); else this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-10, 10), vy: rnd(-5, 15), life: 0.7, color: '#d8f4ff', size: 4, a: 0.22, grow: 1.6 }); }
        else if (r.el === 'Storm') { this.p({ kind: 'spark', x, y, vx: rnd(-120, 120), vy: rnd(-120, 120), life: rnd(0.08, 0.18), color: '#9fb4ff', size: 1.6 }); if (Math.random() < 0.12) this.zigs.push({ x0: x, y0: y, x1: x + rnd(-22, 22), y1: y + rnd(-22, 22), life: 0.07, age: 0, w: 1.5, jit: 5 }); }
        else if (r.el === 'Dark') this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-15, 15), vy: rnd(-35, -5), life: rnd(0.6, 0.9), color: EL.Dark, size: rnd(4, 7), a: 0.4, grow: 1.5 });
        else if (r.el === 'Spirit') this.p({ kind: 'dot', x, y, vx: rnd(-20, 20), vy: rnd(-45, -10), life: rnd(0.5, 0.9), color: Math.random() < 0.5 ? c : '#fff6d0', size: 1.5 });
      }
    }
    clear() { for (const k of ['parts', 'rings', 'decals', 'ribbons', 'projs', 'texts', 'zigs', 'waves', 'streams', 'glows']) this[k].length = 0; }
    p(o) { this.parts.push(Object.assign({ age: 0, vx: 0, vy: 0, g: 0, drag: 0, size: 3, add: true, rot: 0, vr: 0 }, o)); }
    ring(x, y, r0, r1, life, color, width = 3, squash = 1) { this.rings.push({ x, y, r0, r1, life, age: 0, color, width, squash }); }
    glow(x, y, r, color, life, a = 1) { this.glows.push({ x, y, r, color, life, age: 0, a }); }
    decal(x, y, rx, color, a, life = 4) { this.decals.push({ x, y, rx, color, a, life, age: 0 }); }
    text(x, y, s, color, size, tag = null, tagCol = null) { this.texts.push({ x, y, s, color, size, tag, tagCol, age: 0, life: 1.3 }); }
    // the element's burst (part 8): sc 1 = a normal hit; grey: a resisted fizzle
    burst(el, x, y, sc, o = {}) {
      if (sc <= 0) return;
      const grey = !!o.grey, c = grey ? COL.grey : EL[el], rim = grey ? '#c0c4cc' : RIM[el], n = (k) => Math.max(1, Math.round(k * sc)), U = 1;
      const dir = o.dir || 0; // -1 / +1: the hit's travel, sparks lean that way
      if (el === 'Physical' || grey) {
        for (let i = 0; i < n(16); i++) { const a = rnd(0, 6.283), v = rnd(250, 650) * Math.sqrt(sc); this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v + dir * 200, vy: Math.sin(a) * v, life: rnd(0.15, 0.32) * (grey ? 0.6 : 1), color: rim, size: 2.2, drag: 3 }); }
        this.ring(x, y, 4, 46 * sc, 0.22, rim, 3); this.glow(x, y, 40 * sc, c, 0.14);
      } else if (el === 'Fire') {
        this.glow(x, y, 70 * sc, c, 0.3, 1); this.glow(x, y, 34 * sc, rim, 0.16);
        for (let i = 0; i < n(18); i++) { const a = rnd(0, 6.283), v = rnd(60, 260) * sc; this.p({ kind: 'dot', x, y, vx: Math.cos(a) * v + dir * 60, vy: Math.sin(a) * v - 80, g: -60, drag: 1.5, life: rnd(0.6, 1.3), color: c, size: rnd(1.6, 3) }); }
        for (let i = 0; i < n(8); i++) { const a = rnd(0, 6.283), v = rnd(40, 140) * sc; this.p({ kind: 'glowp', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 3, life: rnd(0.2, 0.4), color: c, size: rnd(10, 18) * sc }); }
      } else if (el === 'Frost') {
        for (let i = 0; i < n(13); i++) { const a = rnd(0, 6.283), v = rnd(180, 480) * Math.sqrt(sc); this.p({ kind: 'shard', x, y, vx: Math.cos(a) * v + dir * 120, vy: Math.sin(a) * v - 60, g: 700, drag: 1, life: rnd(0.4, 0.7), color: rim, size: rnd(4, 8), rot: rnd(0, 6), vr: rnd(-12, 12) }); }
        for (let i = 0; i < n(7); i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-50, 50), vy: rnd(-40, 10), drag: 2, life: rnd(0.6, 1), color: '#d8f4ff', size: rnd(10, 18) * sc, a: 0.35 });
        this.glow(x, y, 50 * sc, c, 0.2); this.ring(x, y, 4, 36 * sc, 0.25, c, 2);
      } else if (el === 'Storm') {
        const u = o.unit, fh = u ? u.figH() : 120, cx = x, cy = y;
        for (let i = 0; i < n(6); i++) { const a = rnd(0, 6.283), r = rnd(0.1, 0.35) * fh; this.zigs.push({ x0: cx + rnd(-0.15, 0.15) * fh, y0: cy + rnd(-0.3, 0.3) * fh, x1: cx + Math.cos(a) * r, y1: cy + Math.sin(a) * r, life: rnd(0.15, 0.35), age: rnd(-0.12, 0), w: 2.5, jit: 7 }); }
        this.glow(x, y, 60 * sc, c, 0.25, 1.2); this.glow(x, y, 26 * sc, rim, 0.12);
      } else if (el === 'Dark') { // hex smoke drawn inward
        for (let i = 0; i < n(16); i++) { const a = rnd(0, 6.283), r = rnd(35, 70) * sc; this.p({ kind: 'smoke', add: false, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.8, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 1.8, drag: 2.5, life: rnd(0.45, 0.7), color: c, size: rnd(8, 15) * sc, a: 0.55 }); }
        this.glow(x, y, 48 * sc, '#9a4ac0', 0.3, 0.9); this.ring(x, y, 50 * sc, 6, 0.3, RIM.Dark, 2);
      } else if (el === 'Spirit') {
        this.glow(x, y, 75 * sc, c, 0.28, 1.1); this.glow(x, y, 30 * sc, '#ffffff', 0.12);
        for (let i = 0; i < n(16); i++) { const a = rnd(0, 6.283), v = rnd(40, 200) * sc; this.p({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, drag: 2.2, g: -20, life: rnd(0.7, 1.3), color: c, size: rnd(1.5, 2.6) }); }
      }
    }
    // the element's linger: a decal, rime, a crackle, a wisp, settling motes
    linger(el, x, y, gy, u, sc = 1) {
      if (el === 'Fire') { this.decal(x, gy, 34 * sc, '#1a0d06', 0.55); for (let i = 0; i < 4; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-12, 12), y, vx: rnd(-8, 8), vy: rnd(-40, -25), life: rnd(1.2, 1.8), color: '#6a6460', size: rnd(8, 12), a: 0.25, grow: 1.5 }); }
      if (el === 'Frost') { this.decal(x, gy, 34 * sc, '#bfe9ff', 0.4); if (u) u.rime = 1.1; }
      if (el === 'Storm') for (let i = 0; i < 3; i++) this.zigs.push({ x0: x + rnd(-20, 20), y0: y + rnd(-30, 30), x1: x + rnd(-30, 30), y1: y + rnd(-30, 30), life: 0.15, age: -0.15 - i * 0.18, w: 1.5, jit: 5 });
      if (el === 'Dark') for (let i = 0; i < 5; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-10, 10), y, vx: rnd(-6, 6), vy: rnd(-35, -20), life: rnd(1, 1.6), color: EL.Dark, size: rnd(7, 11), a: 0.45, grow: 1.2 });
      if (el === 'Spirit') for (let i = 0; i < 9; i++) this.p({ kind: 'dot', x: x + rnd(-30, 30), y: y + rnd(-40, 0), vx: rnd(-6, 6), vy: rnd(10, 30), life: rnd(1, 1.6), color: EL.Spirit, size: 1.6 });
    }
    // the target's material debris (part 8's material table); big = the death cue
    debris(mat, x, y, sc, dir, body, big = false) {
      const n = (k) => Math.max(1, Math.round(k * sc * (big ? 2.2 : 1))), v0 = big ? 1.3 : 1;
      if (mat === 'flesh') for (let i = 0; i < n(5); i++) this.p({ kind: 'drop', add: false, x, y, vx: dir * rnd(60, 220) * v0 + rnd(-40, 40), vy: rnd(-200, -40) * v0, g: 900, life: rnd(0.5, 0.8), color: COL.blood, size: rnd(1.8, 3) });
      if (mat === 'bone') { for (let i = 0; i < n(6); i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(60, 260) * v0 + rnd(-50, 50), vy: rnd(-260, -60) * v0, g: 900, life: rnd(0.5, 0.9), color: '#e8e0c8', size: rnd(3, 5), rot: rnd(0, 6), vr: rnd(-14, 14) }); for (let i = 0; i < n(4); i++) this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-40, 40), vy: rnd(-30, 0), drag: 2, life: rnd(0.6, 1), color: '#cbbfa6', size: rnd(8, 14), a: 0.35, grow: 1.4 }); }
      if (mat === 'stone') { for (let i = 0; i < n(9); i++) { const a = rnd(0, 6.283), v = rnd(200, 500) * v0; this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v + dir * 120, vy: Math.sin(a) * v, g: 500, drag: 2, life: rnd(0.2, 0.4), color: '#ffd9a0', size: 2 }); } for (let i = 0; i < n(6); i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(40, 200) + rnd(-40, 40), vy: rnd(-220, -40) * v0, g: 900, life: rnd(0.5, 0.9), color: '#8a8278', size: rnd(2, 4), rot: rnd(0, 6), vr: rnd(-10, 10) }); }
      if (mat === 'spirit') for (let i = 0; i < n(7); i++) this.p({ kind: 'glowp', x, y, vx: dir * rnd(30, 160) + rnd(-50, 50), vy: rnd(-120, -20), drag: 2.5, life: rnd(0.4, 0.8), color: '#bfe6ff', size: rnd(8, 14) }); // a ghost: wisps of pale light, no blood
      if (mat === 'plant') { for (let i = 0; i < n(6); i++) this.p({ kind: 'leaf', add: false, x, y, vx: dir * rnd(40, 180) + rnd(-50, 50), vy: rnd(-200, -60) * v0, g: 260, drag: 2, life: rnd(0.9, 1.4), color: '#6fae4a', size: rnd(4, 6), rot: rnd(0, 6), vr: rnd(-8, 8) }); for (let i = 0; i < n(4); i++) this.p({ kind: 'drop', add: false, x, y, vx: dir * rnd(40, 160), vy: rnd(-160, -40), g: 900, life: rnd(0.5, 0.8), color: '#c8d860', size: 2.2 }); }
      if (mat === 'slime') for (let i = 0; i < n(9); i++) this.p({ kind: 'blob', add: false, x, y, vx: dir * rnd(40, 240) * v0 + rnd(-60, 60), vy: rnd(-260, -60) * v0, g: 900, life: rnd(0.5, 0.9), color: body || '#7fd16a', size: rnd(3, 6) });
    }
    work(mat, x, y, dir) { // the work impact by the building's material (part 11)
      if (mat === 'wood') for (let i = 0; i < 9; i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(20, 200) + rnd(-60, 60), vy: rnd(-260, -80), g: 900, life: rnd(0.5, 0.8), color: i % 3 ? '#c8a06a' : '#8a6438', size: rnd(2.5, 4.5), rot: rnd(0, 6), vr: rnd(-14, 14) });
      if (mat === 'rock') { for (let i = 0; i < 8; i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(20, 200) + rnd(-60, 60), vy: rnd(-240, -60), g: 900, life: rnd(0.5, 0.8), color: i % 2 ? '#9a948a' : '#6e6a64', size: rnd(2, 4), rot: rnd(0, 6), vr: rnd(-12, 12) }); for (let i = 0; i < 3; i++) this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-30, 30), vy: rnd(-25, -5), drag: 2, life: rnd(0.6, 0.9), color: '#b8ada0', size: rnd(6, 10), a: 0.3, grow: 1.4 }); }
      if (mat === 'anvil') for (let i = 0; i < 16; i++) { const a = rnd(Math.PI, 2 * Math.PI), v = rnd(200, 520); this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, drag: 1, life: rnd(0.25, 0.5), color: i % 3 ? '#ffcf6a' : '#ffffff', size: 2 }); }
      // paperwork (the designer: "for work also add something appropriate for papers"): a few sheets lifting and fluttering down, a
      // fleck or two of ink, a little paper dust
      if (mat === 'paper') { for (let i = 0; i < 3; i++) this.p({ kind: 'leaf', add: false, x: x + rnd(-10, 10), y, vx: dir * rnd(10, 70) + rnd(-30, 30), vy: rnd(-150, -70), g: 160, drag: 2.2, life: rnd(1.1, 1.6), color: i % 2 ? '#f4efe2' : '#e8dcc0', size: rnd(6, 9), rot: rnd(0, 6), vr: rnd(-6, 6) });
        for (let i = 0; i < 3; i++) this.p({ kind: 'drop', add: false, x, y, vx: rnd(-60, 60), vy: rnd(-120, -40), g: 900, life: rnd(0.3, 0.5), color: '#1e2230', size: rnd(1.2, 2) });
        for (let i = 0; i < 3; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-6, 6), y, vx: rnd(-15, 15), vy: rnd(-25, -5), drag: 1.5, life: 0.6, color: '#efe8d8', size: rnd(3, 5), a: 0.3, grow: 1.5 }); }
      if (mat === 'steam') for (let i = 0; i < 6; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-8, 8), y, vx: rnd(-15, 15), vy: rnd(-70, -40), drag: 0.6, life: rnd(0.9, 1.4), color: '#f2f4f6', size: rnd(6, 10), a: 0.4, grow: 2 });
    }
    puff(x, y, dir) { for (let i = 0; i < 3; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-6, 6), y: y - 2, vx: -dir * rnd(10, 35), vy: rnd(-18, -6), drag: 1.5, life: rnd(0.45, 0.7), color: '#cdb89a', size: rnd(4, 7), a: 0.45, grow: 1.6 }); }
    step(dt) {
      for (const L of [this.parts, this.rings, this.decals, this.texts, this.zigs, this.glows]) for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.age += dt; if (o.age > o.life) L.splice(i, 1); }
      for (const p of this.parts) { p.vy += p.g * dt; if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.ground && p.y > p.ground) { p.y = p.ground; p.vy *= -0.2; p.vx *= 0.5; } }
      for (const pr of this.projs) pr.step(dt); this.projs = this.projs.filter((p) => !p.done);
      for (const s of this.streams) s.step(dt); this.streams = this.streams.filter((s) => !s.done);
      for (const w of this.waves) w.age += dt; this.waves = this.waves.filter((w) => w.age < w.life);
      for (const r of this.ribbons) { r.age += dt; this.shed(r, dt); } this.ribbons = this.ribbons.filter((r) => r.age < r.sweep + r.hold + r.fade);
    }
    drawUnder(ctx) {
      for (const d of this.decals) { const a = d.a * Math.min(1, (d.life - d.age) / 1.2) * Math.min(1, d.age * 6); ctx.save(); ctx.translate(d.x, d.y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, d.rx); g.addColorStop(0, rgba(d.color, a)); g.addColorStop(1, rgba(d.color, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, d.rx, 0, 7); ctx.fill(); ctx.restore(); }
      for (const w of this.waves) w.draw(ctx);
    }
    draw(ctx) {
      for (const r of this.ribbons) (r.tip ? drawBand : drawRibbon)(ctx, r);
      for (const s of this.streams) s.draw(ctx);
      for (const pr of this.projs) pr.draw(ctx);
      ctx.save();
      for (const g of this.glows) { ctx.globalCompositeOperation = 'lighter'; const t = g.age / g.life; glowAt(ctx, g.x, g.y, g.r * (0.6 + 0.6 * t), g.color, g.a * (1 - t)); }
      for (const p of this.parts) {
        const t = p.age / p.life, a = (p.a ?? 1) * (1 - t);
        ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; ctx.globalAlpha = Math.max(0, a);
        if (p.kind === 'spark') { ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); }
        else if (p.kind === 'dot') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); glowAt(ctx, p.x, p.y, p.size * 3, p.color, a * 0.4); }
        else if (p.kind === 'glowp') glowAt(ctx, p.x, p.y, p.size * (1 + t), p.color, a);
        else if (p.kind === 'smoke') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + t * (p.grow || 0.6)), 0, 7); ctx.fill(); }
        else if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.35, 0); ctx.lineTo(0, p.size); ctx.lineTo(-p.size * 0.35, 0); ctx.fill(); ctx.restore(); }
        else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); ctx.restore(); }
        else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x + Math.sin(p.age * 8) * 4, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
        else if (p.kind === 'drop') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.7, p.size, 0, 0, 7); ctx.fill(); }
        else if (p.kind === 'blob') { ctx.globalAlpha = Math.max(0, a) * 0.9; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); }
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const r of this.rings) { const t = r.age / r.life, rad = lerp(r.r0, r.r1, easeOut(t)); ctx.globalAlpha = 1 - t; ctx.strokeStyle = r.color; ctx.lineWidth = r.width * (1 - t * 0.5); ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * r.squash, 0, 0, 7); ctx.stroke(); }
      for (const z of this.zigs) { if (z.age < 0) continue; const t = z.age / z.life; ctx.globalAlpha = (1 - t) * (Math.random() < 0.8 ? 1 : 0.3); ctx.lineCap = 'round'; ctx.strokeStyle = EL.Storm; ctx.lineWidth = z.w * 3; zig(ctx, z.x0, z.y0, z.x1, z.y1, z.jit, 5); ctx.strokeStyle = RIM.Storm; ctx.lineWidth = z.w; zig(ctx, z.x0, z.y0, z.x1, z.y1, z.jit, 5); }
      ctx.restore();
    }
    drawTexts(ctx) {
      ctx.save(); ctx.textAlign = 'center';
      for (const t of this.texts) {
        const u = t.age / t.life, y = t.y - 40 * easeOut(Math.min(1, u * 2)), a = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, pop = 1 + 0.4 * Math.max(0, 1 - t.age * 8);
        ctx.globalAlpha = a; ctx.font = `700 ${Math.round(t.size * pop)}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.85)';
        if (t.s) { ctx.strokeText(t.s, t.x, y); ctx.fillStyle = t.color; ctx.fillText(t.s, t.x, y); }
        if (t.tag) { ctx.font = '700 15px "JetBrains Mono", monospace'; const w = ctx.measureText(t.tag).width + 14, ty = y - (t.s ? t.size * 0.95 : 0) - 4; ctx.fillStyle = 'rgba(10,12,18,.8)'; ctx.beginPath(); ctx.roundRect(t.x - w / 2, ty - 15, w, 21, 10); ctx.fill(); ctx.fillStyle = t.tagCol; ctx.fillText(t.tag, t.x, ty + 1); }
      }
      ctx.restore();
    }
  }

  // a swing ribbon through the read arc (part 6): sweeps in `sweep` s, wide at the leading edge, tapering behind; fades in the linger
  function drawRibbon(ctx, r) {
    const N = r.pts.length - 1, u = clamp(r.age / r.sweep, 0, 1), head = u * N;
    const fadeT = clamp((r.age - r.sweep - r.hold) / r.fade, 0, 1), a = r.alpha * Math.pow(1 - fadeT, 1.6);
    if (a <= 0.01 || head < 1) return;
    const tail = r.age < r.sweep ? 0 : lerp(0, head, fadeT * 0.35); // the whole path stays as an afterimage, shrinking a little as it fades
    const L = [], R = [];
    for (let i = Math.floor(tail); i <= Math.ceil(head); i++) {
      const j = clamp(i, 0, N), p = r.pts[j], q = r.pts[clamp(j + 1, 0, N)], o = r.pts[clamp(j - 1, 0, N)];
      let nx = -(q[1] - o[1]), ny = q[0] - o[0]; const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
      const f = clamp((j - tail) / Math.max(1, head - tail), 0, 1), w = r.width * (0.08 + 0.92 * f * f);
      let px = p[0], py = p[1];
      if (r.flex) { const lag = Math.sin(Math.PI * (1 - f)) * r.flex; px += nx * lag; py += ny * lag; } // a flexible shape's ribbon lags behind the tip
      L.push([px + nx * w / 2, py + ny * w / 2]); R.push([px - nx * w / 2, py - ny * w / 2]);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const path = () => { ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); };
    ctx.globalAlpha = a * 0.55; ctx.fillStyle = r.color; ctx.shadowColor = r.color; ctx.shadowBlur = r.width; path(); ctx.fill(); ctx.shadowBlur = 0;
    if (r.core) { ctx.globalAlpha = a * 0.8; ctx.strokeStyle = r.core; ctx.lineWidth = Math.max(1.5, r.width * 0.18); ctx.beginPath(); for (let i = 0; i < L.length; i++) { const x = (L[i][0] + R[i][0]) / 2, y = (L[i][1] + R[i][1]) / 2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
  }

  // the sweep band, drawn as ONE shape (no seams, even at a cleave's size): the band's outline filled with a radial gradient from
  // the grip (clear at the inner edge, through the colour, to the tip's edge colour), then faded along the sweep with a conic gradient
  // (the older part dimmer, the leading part brightest); it sweeps in with the release, holds, and fades as an afterimage
  const bandC = document.createElement('canvas'), bandG = bandC.getContext('2d');
  function drawBand(ctx, r) {
    const N = r.tip.length - 1, u = clamp(r.age / r.sweep, 0, 1), head = Math.max(1, Math.round(u * N));
    const fadeT = clamp((r.age - r.sweep - r.hold) / r.fade, 0, 1), a = r.alpha * Math.pow(1 - fadeT, 1.6); // the afterimage lingers, then goes
    if (a <= 0.01) return;
    const W = ctx.canvas.width, H = ctx.canvas.height; if (bandC.width !== W || bandC.height !== H) { bandC.width = W; bandC.height = H; }
    const g = bandG, m = Math.floor(head / 2), c = r.grip ? r.grip[m] : r.base[m];
    const R0 = Math.hypot(r.base[m][0] - c[0], r.base[m][1] - c[1]), R1 = Math.max(R0 + 1, Math.hypot(r.tip[m][0] - c[0], r.tip[m][1] - c[1]));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.setTransform(ctx.getTransform());
    g.beginPath(); for (let j = 0; j <= head; j++) (j ? g.lineTo(r.base[j][0], r.base[j][1]) : g.moveTo(r.base[j][0], r.base[j][1])); for (let j = head; j >= 0; j--) g.lineTo(r.tip[j][0], r.tip[j][1]); g.closePath();
    const rg = g.createRadialGradient(c[0], c[1], R0, c[0], c[1], R1 * 1.02);
    rg.addColorStop(0, rgba(r.color, 0)); rg.addColorStop(0.5, rgba(r.color, 0.32)); rg.addColorStop(0.86, rgba(r.color, 0.8)); rg.addColorStop(1, rgba(r.edge, 1));
    g.fillStyle = rg; g.fill();
    if (g.createConicGradient) { // the fade along the sweep: from the swing's start (dim) to its leading edge (bright)
      const ang = (q) => Math.atan2(q[1] - c[1], q[0] - c[0]), a0 = ang(r.tip[0]), aH = ang(r.tip[head]), aM = ang(r.tip[m]);
      let d = aM - a0; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI; // the sweep's turning direction
      let span = aH - a0; if (d >= 0) { while (span < 0) span += 2 * Math.PI; } else { while (span > 0) span -= 2 * Math.PI; }
      const frac = clamp(Math.abs(span) / (2 * Math.PI), 0.001, 0.999);
      const cg = g.createConicGradient(d >= 0 ? a0 : aH, c[0], c[1]);
      if (d >= 0) { cg.addColorStop(0, 'rgba(0,0,0,0.3)'); cg.addColorStop(frac, 'rgba(0,0,0,1)'); cg.addColorStop(Math.min(1, frac + 0.001), 'rgba(0,0,0,1)'); cg.addColorStop(1, 'rgba(0,0,0,0.3)'); }
      else { cg.addColorStop(0, 'rgba(0,0,0,1)'); cg.addColorStop(frac, 'rgba(0,0,0,0.3)'); cg.addColorStop(Math.min(1, frac + 0.001), 'rgba(0,0,0,0.3)'); cg.addColorStop(1, 'rgba(0,0,0,1)'); }
      g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.setTransform(ctx.getTransform()); g.fillStyle = cg; g.fill();
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(bandC, 0, 0); ctx.restore();
    // the bright outer edge along the tip's path
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = r.edge; ctx.lineWidth = r.edgeW; ctx.lineCap = 'round'; ctx.shadowColor = r.color; ctx.shadowBlur = r.edgeW * 3;
    ctx.beginPath(); for (let j = 0; j <= head; j++) (j ? ctx.lineTo(r.tip[j][0], r.tip[j][1]) : ctx.moveTo(r.tip[j][0], r.tip[j][1])); ctx.stroke();
    ctx.restore();
  }

  // projectiles (part 7): arrow, bomb, magic bolt by element; each lands at the hit point
  class Proj {
    constructor(fx, kind, el, from, to, dur, o = {}) { Object.assign(this, { fx, kind, el, from, to, dur, age: 0, done: false, arcH: o.arcH || 0, big: o.big ? 1.8 : 1, converted: el !== 'Physical', hist: [] }); }
    pos(u) { const x = lerp(this.from[0], this.to[0], u), y = lerp(this.from[1], this.to[1], u) - 4 * this.arcH * u * (1 - u); const wob = this.kind === 'bolt' ? (this.el === 'Spirit' ? Math.sin(u * Math.PI) * 30 : Math.sin(u * 20) * 3) : 0; return [x, y + wob]; }
    step(dt) {
      this.age += dt; const u = clamp(this.age / this.dur, 0, 1), p = this.pos(u); this.hist.push(p); if (this.hist.length > 18) this.hist.shift();
      if (u >= 1 && (this.kind !== 'shards' || this.age >= this.dur + 0.12)) { this.done = true; if (this.kind === 'arrow') this.fx.stuck = { x: p[0], y: p[1], ang: this.ang, age: 0 }; return; }
      const fx = this.fx, c = EL[this.el];
      if (this.kind === 'orb' || this.kind === 'shards') { // the path sheds the element's particles (point 264)
        const [o, , core] = TONES[this.el], n = this.kind === 'orb' ? 3 : 1;
        for (let k = 0; k < (this.kind === 'shards' ? 4 : 1); k++) { const q = this.kind === 'shards' ? this.shardPos(k) : p; if (!q) continue;
          for (let i = 0; i < n; i++) {
            const base = { x: q[0] + rnd(-4, 4), y: q[1] + rnd(-4, 4) };
            if (this.el === 'Fire') fx.p({ ...base, kind: 'glowp', vx: rnd(-30, 30), vy: rnd(-70, -20), life: rnd(0.25, 0.5), color: Math.random() < 0.3 ? core : o, size: rnd(6, 11) });
            else if (this.el === 'Frost') fx.p(Math.random() < 0.6 ? { ...base, kind: 'spark', vx: rnd(-30, 30), vy: rnd(-30, 30), life: 0.35, color: '#e6fbff', size: 1.5 } : { ...base, kind: 'smoke', add: false, vx: rnd(-10, 10), vy: rnd(-10, 10), life: 0.6, color: '#d8f4ff', size: 5, a: 0.25, grow: 1.6 });
            else if (this.el === 'Storm') { fx.p({ ...base, kind: 'spark', vx: rnd(-140, 140), vy: rnd(-140, 140), life: 0.12, color: '#9fb4ff', size: 1.6 }); if (Math.random() < 0.15) fx.zigs.push({ x0: q[0], y0: q[1], x1: q[0] + rnd(-25, 25), y1: q[1] + rnd(-25, 25), life: 0.06, age: 0, w: 1.5, jit: 5 }); }
            else if (this.el === 'Dark') fx.p({ ...base, kind: 'smoke', add: false, vx: rnd(-15, 15), vy: rnd(-25, 0), life: 0.7, color: EL.Dark, size: 6, a: 0.45, grow: 1.5 });
            else if (this.el === 'Spirit') fx.p({ ...base, kind: 'dot', vx: rnd(-25, 25), vy: rnd(-35, 5), life: rnd(0.4, 0.8), color: Math.random() < 0.5 ? o : '#ffffff', size: 1.6 });
            else fx.p({ ...base, kind: 'dot', vx: rnd(-15, 15), vy: rnd(-15, 15), life: 0.25, color: '#e8ecf2', size: 1.2, a: 0.6 });
          } }
      }
      if (this.kind === 'arrow' && this.converted) fx.p({ kind: this.el === 'Dark' || this.el === 'Frost' ? 'smoke' : 'dot', add: this.el !== 'Dark' && this.el !== 'Frost', x: p[0], y: p[1], vx: rnd(-20, 20), vy: rnd(-30, 10), life: 0.35, color: c, size: this.el === 'Dark' || this.el === 'Frost' ? 4 : 1.6, a: 0.6 });
      if (this.kind === 'bomb') { if (Math.random() < 0.9) fx.p({ kind: 'spark', x: p[0], y: p[1] - 11, vx: rnd(-90, 90), vy: rnd(-140, -20), g: 300, life: 0.25, color: '#ffd27a', size: 1.8 }); fx.p({ kind: 'smoke', add: false, x: p[0], y: p[1], vx: rnd(-10, 10), vy: rnd(-20, 0), life: 0.6, color: '#8a8278', size: 5, a: 0.3, grow: 1.6 }); }
      if (this.kind === 'bolt') {
        if (this.el === 'Fire') fx.p({ kind: 'glowp', x: p[0] + rnd(-3, 3), y: p[1] + rnd(-3, 3), vx: rnd(-20, 20), vy: rnd(-50, -10), life: 0.3, color: c, size: rnd(6, 10) });
        else if (this.el === 'Frost') fx.p({ kind: 'smoke', add: false, x: p[0], y: p[1], vx: rnd(-15, 15), vy: rnd(-15, 15), life: 0.5, color: '#d8f4ff', size: 5, a: 0.3, grow: 1.5 });
        else if (this.el === 'Dark') fx.p({ kind: 'smoke', add: false, x: p[0], y: p[1], vx: rnd(-15, 15), vy: rnd(-20, 0), life: 0.6, color: EL.Dark, size: 6, a: 0.5, grow: 1.4 });
        else if (this.el === 'Spirit') fx.p({ kind: 'dot', x: p[0], y: p[1], vx: rnd(-20, 20), vy: rnd(-20, 20), life: 0.6, color: c, size: 1.4 });
        else fx.p({ kind: 'dot', x: p[0], y: p[1], vx: rnd(-10, 10), vy: rnd(-10, 10), life: 0.2, color: RIM.Physical, size: 1, a: 0.4 });
      }
    }
    // a shard's place: four shards leave 40 ms apart in a small fan that closes on the target
    shardPos(k) { const u = clamp((this.age - k * 0.04) / this.dur, 0, 1); if (this.age < k * 0.04) return null; const x = lerp(this.from[0], this.to[0], u), y = lerp(this.from[1], this.to[1], u), dx = this.to[0] - this.from[0], dy = this.to[1] - this.from[1], L = Math.hypot(dx, dy) || 1, off = (k - 1.5) * 16 * (1 - u) * Math.sin(Math.PI * Math.min(1, u * 2)); return [x - dy / L * off, y + dx / L * off, u]; }
    draw(ctx) {
      const u = clamp(this.age / this.dur, 0, 1), p = this.pos(u), q = this.pos(Math.max(0, u - 0.03)), ang = Math.atan2(p[1] - q[1], p[0] - q[0]); this.ang = ang;
      const c = EL[this.el]; ctx.save();
      if (this.kind === 'orb' || this.kind === 'shards') { this.drawCast(ctx, p, ang); ctx.restore(); return; }
      if (this.kind === 'arrow') { // a solid arrow with a long tapered streak behind it (point 262: the old one looked flimsy)
        const sc2 = this.converted ? c : '#e8ecf2', H2 = this.hist;
        ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let i = 1; i < H2.length; i++) { const f = i / H2.length; ctx.globalAlpha = 0.55 * f; ctx.strokeStyle = sc2; ctx.lineWidth = 1 + 5 * f; ctx.beginPath(); ctx.moveTo(H2[i - 1][0], H2[i - 1][1]); ctx.lineTo(H2[i][0], H2[i][1]); ctx.stroke(); }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.translate(p[0], p[1]); ctx.rotate(ang);
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(0, 0); ctx.stroke();
        ctx.strokeStyle = '#d8b888'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = '#1e2228'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -6.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#eef2f8'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -4.5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 4.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c4473a'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-48, -8); ctx.lineTo(-44, 0); ctx.lineTo(-48, 8); ctx.closePath(); ctx.fill();
        if (this.converted) { ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, 0, 0, 22, c, 0.9); glowAt(ctx, 0, 0, 8, RIM[this.el], 0.9); }
      } else if (this.kind === 'bomb') {
        ctx.translate(p[0], p[1]); ctx.rotate(this.age * 9);
        ctx.fillStyle = '#14100e'; ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, 7); ctx.fill(); ctx.fillStyle = '#4a423c'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#8a8076'; ctx.beginPath(); ctx.arc(-3.5, -3.5, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#2a2420'; ctx.fillRect(-3, -15, 6, 5);
        ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, 0, -16, 16, '#ffb35c', 1); glowAt(ctx, 0, -16, 6, '#fff2c0', 1);
      } else if (this.kind === 'bolt') {
        ctx.globalCompositeOperation = 'lighter'; ctx.translate(p[0], p[1]);
        if (this.el === 'Fire') { glowAt(ctx, 0, 0, 30, c, 0.9); glowAt(ctx, 0, 0, 13, RIM.Fire, 1); }
        else if (this.el === 'Frost') { ctx.rotate(ang); glowAt(ctx, 0, 0, 22, c, 0.6); ctx.fillStyle = '#e6fbff'; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-6, -6); ctx.lineTo(-14, 0); ctx.lineTo(-6, 6); ctx.fill(); }
        else if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#2a0e3a'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = RIM.Dark; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.stroke(); glowAt(ctx, 0, 0, 24, '#8a3ab0', 0.7); }
        else if (this.el === 'Spirit') { glowAt(ctx, 0, 0, 26, c, 0.9); glowAt(ctx, 0, 0, 9, '#ffffff', 0.9); }
        else { ctx.rotate(ang); glowAt(ctx, 0, 0, 20, '#cfd6e6', 0.5); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-6, 0, 14, -1.1, 1.1); ctx.stroke(); } // a steel-white blade of force
      }
      ctx.restore();
    }
  }
  // a beam (D-1103 point 262: "i think you probably want EFFECTS instead of projectiles? eg laser beam, fire straem"): a cast shoots
  // a beam or stream from the hand, focus or item end to the target, holds through the hit, then fades as an afterimage. One body per
  // element: Fire a flame jet widening toward the target, Frost a crisp ice beam with crystals, Dark a dark core in a purple rim with
  // twisting strands and smoke, Spirit a gold beam with motes, Physical a steel force beam with pulses running along it (Storm keeps its
  // lightning). v5 stand-ins; the real game rebuilds them (point 236).
  // each element's three tones for a drawn body: outer, middle, core
  const TONES = { Fire: ['#ff6a1a', '#ffb347', '#fff0b0'], Frost: ['#5ab8ff', '#a8e4ff', '#ffffff'], Storm: ['#2f4fc8', '#6a86ff', '#e6ecff'], Dark: ['#8a3ab0', '#5a1a80', '#d6a8ff'], Spirit: ['#ffc93a', '#ffe48a', '#ffffff'], Physical: ['#8a9ab4', '#cfd8e6', '#ffffff'] };
  class Beam {
    constructor(fx, el, getFrom, to, dur, w, form = 'beam') { Object.assign(this, { fx, el, getFrom, to, dur, w, form, age: 0, done: false, grow: 0.09, fade: 0.6, seed: Math.random() * 10 }); }
    // where the beam ends: its target, or, for a beam sweeping across a group (point 266), a point moving along the targets 120 ms apart
    target() { if (!Array.isArray(this.to[0])) return this.to; const P = this.to, u = clamp((this.age - this.grow) / 0.12, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }
    k() { // 0..1 how far out the front is; the body's alpha and width
      const a = this.age, fadeT = clamp((a - this.grow - this.dur) / this.fade, 0, 1);
      return { front: clamp(a / this.grow, 0, 1), alpha: Math.pow(1 - fadeT, 1.5), wk: 1 - 0.5 * fadeT, live: a < this.grow + this.dur };
    }
    step(dt) {
      this.age += dt; if (this.age > this.grow + this.dur + this.fade) { this.done = true; return; }
      const K = this.k(); if (!K.live) return;
      const f = this.getFrom(), t = this.target(), c = EL[this.el], n = Math.round(dt * 120), W = this.w;
      for (let i = 0; i < n; i++) { // particles along the reached part of the beam
        const q = Math.random() * K.front, x = lerp(f[0], t[0], q), y = lerp(f[1], t[1], q);
        if (this.el === 'Fire') this.fx.p({ kind: 'glowp', x, y, vx: rnd(-30, 30) + (t[0] - f[0]) * 0.8, vy: rnd(-60, -10), life: rnd(0.15, 0.3), color: Math.random() < 0.3 ? RIM.Fire : c, size: rnd(8, 14) * (0.5 + q) * W / 12 });
        else if (this.el === 'Frost') { if (Math.random() < 0.5) this.fx.p({ kind: 'spark', x: x + rnd(-W, W), y: y + rnd(-W, W), vx: rnd(-20, 20), vy: rnd(-20, 20), life: rnd(0.2, 0.4), color: '#e6fbff', size: 1.6 }); else this.fx.p({ kind: 'smoke', add: false, x, y, vx: rnd(-15, 15), vy: rnd(-25, 5), life: 0.6, color: '#d8f4ff', size: W * 0.5, a: 0.18, grow: 1.6 }); }
        else if (this.el === 'Dark') this.fx.p({ kind: 'smoke', add: false, x: x + rnd(-W, W) * 0.6, y: y + rnd(-W, W) * 0.6, vx: rnd(-20, 20), vy: rnd(-30, 0), life: 0.7, color: EL.Dark, size: W * 0.6, a: 0.35, grow: 1.5 });
        else if (this.el === 'Spirit') this.fx.p({ kind: 'dot', x, y, vx: rnd(-40, 40), vy: rnd(-50, 10), life: rnd(0.4, 0.8), color: Math.random() < 0.5 ? c : '#ffffff', size: 1.6 });
        else if (Math.random() < 0.4) this.fx.p({ kind: 'dot', x, y, vx: rnd(-30, 30), vy: rnd(-30, 30), life: 0.25, color: '#e8ecf2', size: 1.2, a: 0.6 });
      }
      if (K.front >= 1 && Math.random() < dt * 30) { const a = rnd(0, 6.283), v = rnd(80, 220); this.fx.p({ kind: 'spark', x: t[0], y: t[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, life: rnd(0.15, 0.3), color: RIM[this.el], size: 1.8 }); } // the impact spray
    }
    draw(ctx) {
      const K = this.k(); if (K.alpha <= 0.01) return;
      const f = this.getFrom(), T = this.target(), t = [lerp(f[0], T[0], K.front), lerp(f[1], T[1], K.front)], c = EL[this.el], W = this.w * K.wk, now = this.age + this.seed;
      const dx = t[0] - f[0], dy = t[1] - f[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 24;
      // a polyline from source to front, with an offset (wobble) and a width profile per element
      const strip = (wf, off = () => 0) => { const Lp = [], Rp = []; for (let i = 0; i <= N; i++) { const q = i / N, x = f[0] + dx * q, y = f[1] + dy * q, o = off(q), w = wf(q) / 2; Lp.push([x + nx * (o + w), y + ny * (o + w)]); Rp.push([x + nx * (o - w), y + ny * (o - w)]); } ctx.beginPath(); Lp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); };
      const line = (off, lw, col, a) => { ctx.globalAlpha = a * K.alpha; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= N; i++) { const q = i / N, o = off(q), x = f[0] + dx * q + nx * o, y = f[1] + dy * q + ny * o; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const flick = 0.85 + 0.15 * Math.sin(now * 40);
      if (this.form === 'stream') { // a jet: narrow at the hand, wide at the target, licking edges, in the element's three tones
        const [o, m2, core] = TONES[this.el], wob = (q) => Math.sin(q * 11 - now * 30) * W * 0.5 * q;
        ctx.globalAlpha = 0.45 * K.alpha; ctx.fillStyle = o; ctx.shadowColor = o; ctx.shadowBlur = W * 2; strip((q) => W * (1 + 3.2 * q) * flick, wob); ctx.fill(); ctx.shadowBlur = 0;
        if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.8 * K.alpha; ctx.fillStyle = '#1a0626'; strip((q) => W * (0.5 + 1.5 * q), wob); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8 * K.alpha; ctx.strokeStyle = core; ctx.lineWidth = 2; strip((q) => W * (0.5 + 1.5 * q), wob); ctx.stroke(); }
        else { ctx.globalAlpha = 0.7 * K.alpha; ctx.fillStyle = m2; strip((q) => W * (0.6 + 1.9 * q) * flick, wob); ctx.fill(); ctx.globalAlpha = 0.9 * K.alpha; ctx.fillStyle = core; strip((q) => W * (0.25 + 0.8 * q), wob); ctx.fill(); }
      } else if (this.el === 'Fire') { // a fire beam: a hot rope of flame
        const wob = (q) => Math.sin(q * 20 - now * 40) * W * 0.15;
        line(wob, W * 2.4, c, 0.35); line(wob, W * 1.2, '#ffb347', 0.75); line(() => 0, W * 0.45, RIM.Fire, 1);
      } else if (this.el === 'Storm') { // a crackling blue beam: a core and zigzags round it
        line(() => 0, W * 2.2, '#2f4fc8', 0.4); line(() => 0, W * 0.9, '#6a86ff', 0.8); line(() => 0, W * 0.35, '#ffffff', 1);
        for (let j = 0; j < 2; j++) { ctx.globalAlpha = 0.9 * K.alpha; ctx.strokeStyle = '#cdd8ff'; ctx.lineWidth = 1.6; zig(ctx, f[0], f[1], t[0], t[1], W * 1.2, 12); }
      } else if (this.el === 'Frost') { // a crisp ice beam
        line(() => 0, W * 2.2, c, 0.3); line(() => 0, W * 1.1, c, 0.6); line(() => 0, W * 0.4, '#ffffff', 1);
        for (let j = 0; j < 6; j++) { const q = ((now * 0.9 + j / 6) % 1) * K.front, x = f[0] + dx * q, y = f[1] + dy * q, r = W * 0.7; ctx.globalAlpha = 0.9 * K.alpha; ctx.fillStyle = '#e6fbff'; ctx.save(); ctx.translate(x, y); ctx.rotate(now * 3 + j); ctx.fillRect(-r, -r * 0.15, r * 2, r * 0.3); ctx.fillRect(-r * 0.15, -r, r * 0.3, r * 2); ctx.restore(); }
      } else if (this.el === 'Dark') { // a dark core in a purple rim, two strands twisting round it
        line(() => 0, W * 2.4, '#8a3ab0', 0.35);
        ctx.globalCompositeOperation = 'source-over'; line(() => 0, W * 0.9, '#1a0626', 0.9); ctx.globalCompositeOperation = 'lighter';
        line((q) => Math.sin(q * 12 - now * 12) * W * 0.7, W * 0.22, RIM.Dark, 0.9); line((q) => -Math.sin(q * 12 - now * 12) * W * 0.7, W * 0.22, '#b070e0', 0.8);
      } else if (this.el === 'Spirit') { // a gold beam with a white core and soft rings along it
        line(() => 0, W * 2.6, c, 0.3); line(() => 0, W * 1.2, c, 0.7); line(() => 0, W * 0.45, '#ffffff', 1);
        for (let j = 0; j < 4; j++) { const q = ((now * 1.2 + j / 4) % 1) * K.front, x = f[0] + dx * q, y = f[1] + dy * q; ctx.globalAlpha = 0.6 * K.alpha; ctx.strokeStyle = '#fff2b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, W * 0.5, W * 1.3, Math.atan2(dy, dx), 0, 7); ctx.stroke(); }
      } else { // Physical: a steel force beam with pulses running along it
        line(() => 0, W * 1.8, '#9fb0c8', 0.3); line(() => 0, W * 0.7, '#e8ecf2', 0.75); line(() => 0, W * 0.25, '#ffffff', 1);
        for (let j = 0; j < 3; j++) { const q = ((now * 2.2 + j / 3) % 1) * K.front, x = f[0] + dx * q, y = f[1] + dy * q; ctx.globalAlpha = 0.8 * K.alpha; glowAt(ctx, x, y, W * 1.4, '#e8ecf2', 0.8 * K.alpha); }
      }
      // the flare at the source and the impact at the front
      glowAt(ctx, f[0], f[1], W * 2.4 * flick, c, 0.8 * K.alpha); glowAt(ctx, f[0], f[1], W * 1.1, '#ffffff', 0.7 * K.alpha);
      if (K.front >= 1) { glowAt(ctx, T[0], T[1], W * 3.2 * flick, c, 0.85 * K.alpha); glowAt(ctx, T[0], T[1], W * 1.4, RIM[this.el], 0.9 * K.alpha); }
      ctx.restore();
    }
  }

  // a pillar (point 265): a column striking down from above onto the target, held a moment, then fading; Storm a bolt from the sky
  class Pillar {
    constructor(fx, el, at, gy, w) { Object.assign(this, { fx, el, at, gy, w, age: 0, done: false, drop: 0.16, dur: 0.35, fade: 0.6 }); }
    step(dt) {
      this.age += dt; if (this.age > this.drop + this.dur + this.fade) { this.done = true; return; }
      if (this.age > this.drop && this.age < this.drop + this.dur) for (let i = 0; i < Math.round(dt * 80); i++) { const [o, , core] = TONES[this.el]; this.fx.p({ kind: this.el === 'Dark' ? 'smoke' : 'glowp', add: this.el !== 'Dark', x: this.at[0] + rnd(-this.w, this.w), y: this.gy - rnd(0, 6), vx: rnd(-60, 60), vy: rnd(-120, -30), life: rnd(0.3, 0.6), color: Math.random() < 0.4 ? core : o, size: rnd(5, 9), a: 0.6, grow: 1.4 }); }
    }
    draw(ctx) {
      const a0 = this.age, x = this.at[0], [o, m2, core] = TONES[this.el], W = this.w;
      const fall = clamp(a0 / this.drop, 0, 1), fadeT = clamp((a0 - this.drop - this.dur) / this.fade, 0, 1), A = Math.pow(1 - fadeT, 1.5), bot = lerp(-40, this.gy, fall * fall);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (this.el === 'Storm') { ctx.globalAlpha = A; ctx.strokeStyle = '#cdd8ff'; ctx.lineWidth = 4; zig(ctx, x + rnd(-20, 20), -40, x, bot, 22, 10); ctx.strokeStyle = '#6a86ff'; ctx.lineWidth = 10; ctx.globalAlpha = 0.35 * A; zig(ctx, x, -40, x, bot, 18, 10); }
      else {
        for (const [wk, col, al] of [[3, o, 0.3], [1.6, m2, 0.55], [0.6, core, 0.9]]) { const gr = ctx.createLinearGradient(0, -40, 0, bot); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.5, rgba(col, al)); gr.addColorStop(1, rgba(col, al)); ctx.globalAlpha = A; ctx.fillStyle = gr; ctx.fillRect(x - W * wk / 2, -40, W * wk, bot + 40); }
        if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.7 * A; ctx.fillStyle = '#1a0626'; ctx.fillRect(x - W * 0.35, -40, W * 0.7, bot + 40); ctx.globalCompositeOperation = 'lighter'; }
      }
      if (fall >= 1) { // the strike at the ground: a ring and a flare
        const k = clamp((a0 - this.drop) / 0.3, 0, 1); ctx.globalAlpha = (1 - k) * A; ctx.strokeStyle = core; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, this.gy, W * (1.5 + 4 * k), W * (0.4 + 1 * k), 0, 0, 7); ctx.stroke();
        glowAt(ctx, x, this.at[1], W * 3.5, o, 0.8 * A); glowAt(ctx, x, this.gy, W * 2.5, core, 0.6 * A);
      }
      ctx.restore();
    }
  }

  // the cast projectiles (point 265), in the element's tones: the orb (a fireball, an ice orb, a dark orb, a sun orb, ball lightning, a
  // force orb) with a glowing tail, and the shards (pointed, with a streak each)
  Proj.prototype.drawCast = function (ctx, p, ang) {
    const [o, m2, core] = TONES[this.el], t = this.age;
    ctx.globalCompositeOperation = 'lighter';
    if (this.kind === 'orb') {
      const B = this.big, H2 = this.hist; for (let i = 0; i < H2.length; i++) { const f = (i + 1) / H2.length; glowAt(ctx, H2[i][0], H2[i][1], 26 * f * B, o, 0.35 * f); }
      glowAt(ctx, p[0], p[1], 40 * B, o, 0.9); glowAt(ctx, p[0], p[1], 24 * B, m2, 0.9);
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1a0626'; ctx.beginPath(); ctx.arc(p[0], p[1], 12, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = core; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 13 + Math.sin(t * 20) * 1.5, 0, 7); ctx.stroke(); }
      else glowAt(ctx, p[0], p[1], 11, core, 1);
      if (this.el === 'Storm') { ctx.strokeStyle = '#cdd8ff'; ctx.lineWidth = 1.5; for (let j = 0; j < 3; j++) { const a = rnd(0, 6.283); zig(ctx, p[0], p[1], p[0] + Math.cos(a) * 26, p[1] + Math.sin(a) * 26, 5, 4); } }
      if (this.el === 'Frost') { ctx.fillStyle = '#ffffff'; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(t * 4); for (let j = 0; j < 3; j++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-15, -1.2, 30, 2.4); } ctx.restore(); }
    } else for (let k = 0; k < 4; k++) {
      const q = this.shardPos(k); if (!q || q[2] >= 1) continue;
      const back = this.shardPos(k) && [q[0] - Math.cos(ang) * 40, q[1] - Math.sin(ang) * 40];
      const gr = ctx.createLinearGradient(back[0], back[1], q[0], q[1]); gr.addColorStop(0, rgba(o, 0)); gr.addColorStop(1, rgba(m2, 0.8));
      ctx.strokeStyle = gr; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(back[0], back[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      glowAt(ctx, q[0], q[1], 16, o, 0.7);
      ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang);
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1a0626'; } else ctx.fillStyle = core;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-4, -4); ctx.lineTo(-10, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = core; ctx.lineWidth = 1.2; ctx.stroke(); }
      ctx.restore();
    }
  };

  // a stream (part 7): a jet from the mouth or emit point to the hit point, or a cone over several, held for the release
  class Stream {
    constructor(fx, el, getFrom, tos, dur) { Object.assign(this, { fx, el, getFrom, tos, dur, age: 0, done: false }); }
    step(dt) {
      this.age += dt; if (this.age > this.dur + 0.35) { this.done = true; return; }
      if (this.age > this.dur) return;
      const f = this.getFrom(), n = Math.round(dt * 260), c = EL[this.el];
      for (let i = 0; i < n; i++) {
        const to = this.tos[Math.floor(Math.random() * this.tos.length)], d = Math.hypot(to[0] - f[0], to[1] - f[1]), life = rnd(0.16, 0.24), sp = d / life * rnd(0.9, 1.15);
        const a = Math.atan2(to[1] - f[1], to[0] - f[0]) + rnd(-0.07, 0.07), base = { x: f[0], y: f[1], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life };
        if (this.el === 'Fire') this.fx.p({ ...base, kind: 'glowp', color: Math.random() < 0.3 ? RIM.Fire : c, size: rnd(7, 13) });
        else if (this.el === 'Frost') this.fx.p({ ...base, kind: 'smoke', add: false, color: '#d8f4ff', size: rnd(4, 8), a: 0.35, grow: 1.6 });
        else if (this.el === 'Dark') this.fx.p({ ...base, kind: 'smoke', add: false, color: EL.Dark, size: rnd(4, 8), a: 0.5, grow: 1.4 });
        else if (this.el === 'Storm') { this.fx.p({ ...base, kind: 'dot', color: '#6a86ff', size: 1.6 }); if (Math.random() < 0.06) this.fx.zigs.push({ x0: f[0], y0: f[1], x1: to[0], y1: to[1], life: 0.06, age: 0, w: 2, jit: 9 }); }
        else if (this.el === 'Spirit') this.fx.p({ ...base, kind: 'glowp', color: c, size: rnd(5, 9) });
        else this.fx.p({ ...base, kind: 'glowp', color: '#cfd6e6', size: rnd(4, 7), a: 0.6 });
      }
    }
    draw() {}
  }

  // ------------------------------------------------------------------ a stage: units, the effect layers, the beat, the camera
  class Scene {
    constructor(canvas, o = {}) {
      this.cv = canvas; this.ctx = canvas.getContext('2d'); this.W = canvas.width; this.H = canvas.height; this.gy = o.gy ?? this.H - 40;
      this.units = []; this.fx = new FX(this); this.beat = null; this.shake = 0; this.shakeA = 0; this.push = null; this.stop = 0; this.whiteA = 0; this.dark = o.dark ?? 0.55; this.bgFn = o.bg || null; this.speed = 1; this.t = 0;
      this.onStep = o.onStep || null; this.cast = o.cast || null; this.showBars = !!o.bars;
    }
    visible() { const r = this.cv.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50 && r.width > 0; }
    step(dtReal) {
      const dt = dtReal * this.speed; this.t += dt;
      this.shakeA = Math.max(0, this.shakeA - dtReal * this.shakeA * 6); this.whiteA = Math.max(0, this.whiteA - dtReal * 10);
      if (this.stop > 0) { this.stop -= dt * 1000; return; } // hit-stop: the world stands still a moment
      if (this.beat) this.beat.step(dt * 1000);
      for (const u of this.units) u.step(dt);
      this.fx.step(dt);
      if (this.fx.stuck) { this.fx.stuck.age += dt; if (this.fx.stuck.age > 0.5) this.fx.stuck = null; }
      if (this.onStep) this.onStep(dt);
    }
    draw() {
      const c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
      if (this.bgFn) this.bgFn(c, this); else stageBg(c, this.W, this.H, this.gy);
      if (this.shakeA > 0.2) c.translate(rnd(-1, 1) * this.shakeA, rnd(-1, 1) * this.shakeA);
      if (this.push && this.push.a > 0.001) { const p = this.push; c.translate(p.x, p.y); c.scale(1 + p.a, 1 + p.a); c.translate(-p.x, -p.y); }
      this.fx.drawUnder(c);
      if (this.cast) this.cast(c, this);
      for (const u of this.units) u.drawShadow(c);
      for (const u of this.units) u.drawRing(c);
      if (this.beat) this.beat.drawUnder(c);
      const order = [...this.units].sort((a, b) => (b.back || 0) - (a.back || 0));
      for (const u of order) u.draw(c, { dark: this.dark });
      if (this.beat) this.beat.draw(c);
      this.fx.draw(c);
      if (this.fx.stuck) { const s = this.fx.stuck; c.save(); c.globalAlpha = 1 - s.age / 0.5; c.translate(s.x, s.y); c.rotate(s.ang || 0); c.strokeStyle = '#d8c8a8'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-26, 0); c.lineTo(0, 0); c.stroke(); c.restore(); }
      if (this.showBars) for (const u of this.units) drawBar(c, u, this);
      this.fx.drawTexts(c);
      if (opts.points) for (const u of this.units) u.drawPoints(c);
      if (this.whiteA > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = this.whiteA; c.fillStyle = '#ffffff'; c.fillRect(0, 0, this.W, this.H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    }
  }
  function drawBar(c, u, sc) { // the attack bar (stun jolts it back)
    const F = u.fr(), g = u.P(F.points.ground), w = 60, x = u.x - w / 2 + (u.barJolt > 0 ? rnd(-3, 3) * u.barJolt : 0), y = sc.gy + 16;
    c.save(); c.globalAlpha = 0.8; c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, w, 4); c.fillStyle = u.barJolt > 0 ? '#ffffff' : '#8eaaf0'; c.fillRect(x, y, w * u.bar, 4); c.restore();
  }
  function stageBg(c, W, H, gy) {
    const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#0b0e14'); g.addColorStop(1, '#1a1f2a'); c.fillStyle = g; c.fillRect(0, 0, W, gy);
    const g2 = c.createLinearGradient(0, gy, 0, H); g2.addColorStop(0, '#2a2622'); g2.addColorStop(1, '#16130f'); c.fillStyle = g2; c.fillRect(0, gy, W, H - gy);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, gy, W, 1.5);
  }

  // ------------------------------------------------------------------ the beat (parts 3-5, 7, 8): one action on a timeline
  function itemEnd(it) { return it && it[END[it.shape]]; }
  function planBeat(sc, cfg) {
    const A = sc.att, Ts = sc.targets.slice(0, cfg.area), S = A.S, n = Ts.length;
    const hasCast = A.has('cast-windup') && A.has('cast'), cast = cfg.kind === 'cast';
    const rW = cast && hasCast ? 'cast-windup' : 'windup', rA = cast && hasCast ? 'cast' : 'attack';
    const FA = A.fr(rA), items = FA.items.filter((i) => i.shape !== 'shield');
    let item;
    // a cast uses the magic focus or the open hand (part 4); a thrown item held in the wind-up has left the hand on the release frame,
    // so it is thrown from that hand (the release frame's open hand, else its front hand)
    const heldThrown = cast && !items.some((i) => i.shape === 'focus') && A.fr(rW).items.find((i) => i.shape === 'thrown');
    if (heldThrown) { const hand = items.find((i) => i.shape === 'unarmed' || i.shape === 'thrown'); item = { slot: heldThrown.slot, shape: 'thrown', ok: heldThrown.ok, emit: (hand && (hand.strike || hand.emit)) || FA.points.handF || heldThrown.emit }; }
    else if (cast) item = items.find((i) => i.shape === 'focus') || items.find((i) => i.shape === 'unarmed') || items.find((i) => i.shape === 'natural') || items.find((i) => i.slot === 'main') || items[0];
    else item = items.find((i) => S.arcs[rA + ':' + i.shape]) || items.find((i) => i.slot === 'main') || items[0];
    item = item || FA.items[0] || null;
    const shape = item ? item.shape : 'unarmed', el = cfg.el, storm = el === 'Storm';
    let del;
    // a cast with no focus and no open hand leaves from the held item's end (an enchanted mace's head, a holy mirror's face; point 257)
    const fromItem = cast && ['blade', 'haft', 'point', 'flexible', 'shield'].includes(shape);
    const castish = fromItem || shape === 'focus' || (cast && shape === 'unarmed');
    if (fromItem) del = storm ? 'instant' : 'beam';
    else if (CONTACT.has(shape) || shape === 'shield') del = cast && shape === 'natural' ? 'stream' : cast && shape === 'unarmed' ? (storm ? 'instant' : 'beam') : 'contact';
    else if (shape === 'launcher') del = storm ? 'instant' : 'arrow';
    else if (shape === 'thrown') del = 'bomb';
    else del = storm ? 'instant' : 'beam'; // focus
    if (castish) del = FORM_DEL[cfg.form || FORM_DEFAULT[el]];
    let shown = del;
    // an area move (point 266): a swing is a cleave (a stomp, a fist or a foot, a ground wave); a cast takes its form
    if (n > 1) shown = { contact: ['blade', 'haft', 'point', 'flexible', 'natural', 'companion'].includes(shape) ? 'cleave' : 'wave', bolt: 'wave', beam: 'sweep', orb: 'blast', shards: 'shardfan', jet: 'cone', ontarget: 'ontarget', arrow: 'volley', instant: 'chain', stream: 'cone', bomb: 'bomb' }[del];
    const end = itemEnd(item);
    const reach = end || [FA.box[2], FA.points.chest[1]];
    const emit = (del === 'stream' ? FA.points.mouth || end : end) || FA.points.handF || FA.points.chest;
    const arc = item ? S.arcs[rA + ':' + shape] : null;
    const trailOn = (del === 'contact') && !!arc && (arc.trail || shown === 'cleave') && item.ok; // a cast's ranged move has no swing trail; a failed item loses its trail
    const T = TELE[cfg.weight], R = REL[cfg.weight], o = OUT[cfg.outcome], tier = cfg.outcome === 'weak' && cfg.kill ? 'big' : o.tier;
    // placement: a contact move lunges until its reach meets the target's front edge, overlapping it by 4% of the target's width
    let L = 0, lungeNote = '';
    const T0 = Ts[0], FT = T0.fr('idle'), frontX = T0.x + T0.f * (FT.box[2] - T0.gx0) * T0.k, widthT = (FT.box[2] - FT.box[0]) * T0.k;
    if (shown === 'contact' || shown === 'cleave') {
      const want = frontX + A.f * 0.04 * widthT, have = A.P(reach, rA, 0)[0]; L = want - have;
      lungeNote = `lunge ${Math.round(A.f * L)} px (reach ${end ? END[shape] : 'box front (no point)'} on ${rA})`;
    } else lungeNote = n > 1 ? 'area: no lunge' : 'stays in place';
    // the hit points
    const chestOf = (u, jit = true) => { const F = u.fr('hurt'), c = u.P(F.points.chest, 'hurt'), fh = u.figH(); return jit ? [c[0] + rnd(-0.04, 0.04) * fh, c[1] + rnd(-0.05, 0.05) * fh] : c; };
    const hits = Ts.map((u) => chestOf(u));
    if (shown === 'contact' || shown === 'cleave') { const r = A.P(reach, rA, L), F = T0.fr('idle'), top = T0.P(F.points.head, 'idle')[1], bot = T0.P(F.points.belt || F.points.chest, 'idle')[1]; hits[0] = [r[0], clamp(r[1], top, Math.max(top, bot))]; }
    const emitS = A.P(emit, rA, 0);
    const center = [hits.reduce((s, h) => s + h[0], 0) / n, hits.reduce((s, h) => s + h[1], 0) / n];
    // the contact times
    let tc = [], rel = R, flight = 0, kind = null;
    const oneShot = n > 1 && (del === 'bomb' || shown === 'blast'), fanned = shown === 'volley' || shown === 'shardfan'; // one blast over the group; one shot to each
    if (shown === 'contact') tc = [T + R];
    else if (shown === 'cleave') tc = Ts.map((_, i) => T + R * 0.7 + i * 45); // each target hit as the big band reaches it
    else if (shown === 'sweep') { rel = Math.max(STREAM[cfg.weight], 90 + 120 * (n - 1) + 150); tc = Ts.map((_, i) => T + 90 + i * 120); }
    else if (shown === 'instant') tc = [T + 30];
    else if (shown === 'chain') tc = Ts.map((_, i) => T + 30 + i * 50);
    else if (shown === 'stream' || shown === 'cone' || shown === 'beam' || shown === 'jet') { rel = STREAM[cfg.weight]; tc = Ts.map((_, i) => T + 90 + i * 50); }
    else if (shown === 'ontarget') tc = Ts.map((_, i) => T + 160 + i * 60); // no travel: the effect lands on the target
    else if (shown === 'wave') { const x0 = A.P(reach, rA, 0)[0]; tc = Ts.map((u) => T + R * 0.5 + (Math.abs(u.x - u.f * 0.25 * widthT - x0) / SPEED.wave) * 1000); }
    else { kind = shown === 'volley' ? 'arrow' : del === 'bomb' ? 'bomb' : del; const sp = SPEED[kind];
      const tgt = oneShot ? [center] : hits;
      flight = tgt.map((h) => Math.hypot(h[0] - emitS[0], h[1] - emitS[1]) / sp * 1000);
      tc = oneShot ? Ts.map((_, i) => T + R + flight[0] + i * 50) : Ts.map((_, i) => T + R + flight[i] + (fanned ? i * 30 : 0)); }
    const H = HOLD[tier], last = Math.max(...tc), endHold = Math.max(last + H, T + rel), total = endHold + 1000;
    return { castish, oneShot, fanned, A, Ts, n, rW, rA, item, shape, del, shown, el, cfg, o, tier, T, R, rel, L, lungeNote, hits, emit, emitS, center, tc, H, endHold, total, arc, trailOn, kind, flight, cast, hasCast, reach };
  }

  class Beat {
    constructor(sc, cfg) {
      this.sc = sc; this.p = planBeat(sc, cfg); this.t = 0; this.ev = []; this.done = false;
      const p = this.p, A = p.A, fx = sc.fx;
      for (const u of p.Ts) { u.st.dot = null; u.st.stun = false; u.st.weak = false; u.st.mark = false; u.ghost = cfg.outcome === 'ethereal'; u.bubble = cfg.outcome === 'blocked' ? 1 : 0; u.force = null; u.wash = -1; }
      const at = (t, fn) => { const i = this.ev.findIndex((e) => e.t > t); this.ev.splice(i < 0 ? this.ev.length : i, 0, { t, fn }); };
      const ws = WSCALE[cfg.weight], c = EL[p.el];
      // release: the attack frame; a launch flash at the emit point; the swing ribbon
      at(p.T, () => {
        if (p.shown !== 'contact' && p.shown !== 'wave') { const e = A.P(p.emit, p.rA); fx.glow(e[0], e[1], 34 * ws, c, 0.18, 1); fx.glow(e[0], e[1], 14 * ws, RIM[p.el], 0.1); }
        if (p.trailOn || (p.shown === 'wave' && p.arc && p.arc.trail && p.item.ok)) {
          const pts = arcPoints(p.arc, p.shape).map((q) => A.P(q, p.rA, p.shown === 'contact' || p.shown === 'cleave' ? p.L : 0));
          const toStage = (q) => A.P(q, p.rA, p.shown === 'contact' || p.shown === 'cleave' ? p.L : 0);
          // a cleave (point 266): the swing's band scaled out from the grip until its tip reaches past the farthest target
          let scale = 1;
          if (p.shown === 'cleave' && p.arc.gripTo) { const g = toStage(p.arc.gripTo), tp = toStage(p.arc.to), far = Math.max(...p.hits.map((h) => Math.hypot(h[0] - g[0], h[1] - g[1]))); scale = clamp((far + 30) / Math.max(20, Math.hypot(tp[0] - g[0], tp[1] - g[1])), 1, 4); }
          const phys = p.el === 'Physical', band = sweepBand(p.arc, p.shape, 28, scale);
          if (band) fx.ribbons.push({ tip: band.tip.map(toStage), base: band.base.map(toStage), grip: band.grip.map(toStage), age: 0, sweep: p.R / 1000, hold: (p.endHold - p.T - p.R) / 1000, fade: 0.9, color: phys ? '#9fb0c8' : c, edge: phys ? '#ffffff' : RIM[p.el], edgeW: 2.5 * ws * (A.figH() / 170), alpha: phys ? 0.85 : 1, el: p.el });
          else fx.ribbons.push({ pts, age: 0, sweep: p.R / 1000, hold: (p.endHold - p.T - p.R) / 1000, fade: 0.9, width: 26 * ws * (A.figH() / 170), color: phys ? '#e8ecf2' : c, core: phys ? null : RIM[p.el], alpha: phys ? 0.55 : 0.95, flex: p.shape === 'flexible' ? 0.08 * A.figH() : 0, el: p.el });
        }
        if (p.shown === 'instant' || p.shown === 'chain') p.Ts.forEach((u, i) => at(p.tc[i] - 30, () => this.lightning(A.P(p.emit, p.rA), p.hits[i])));
        if (p.shown === 'stream' || p.shown === 'cone') fx.streams.push(new Stream(fx, p.el, () => A.P(p.emit, p.rA), p.hits, p.rel / 1000));
        if (p.shown === 'sweep') fx.streams.push(new Beam(fx, p.el, () => A.P(p.emit, p.rA), p.hits, p.rel / 1000, 11 * ws * (A.figH() / 170), 'beam'));
        if (p.shown === 'beam' || p.shown === 'jet') fx.streams.push(new Beam(fx, p.el, () => A.P(p.emit, p.rA), p.hits[0], p.rel / 1000, 11 * ws * (A.figH() / 170), p.shown === 'jet' ? 'stream' : 'beam'));
        // the effect on the enemy (point 269), independent of the projectile: a pillar from above lands with the hit
        if ((p.cfg.effect || (p.castish ? EFFECT_DEFAULT[p.el] : null)) === 'pillar') p.Ts.forEach((u, i) => at(Math.max(p.T, p.tc[i] - 160), () => fx.streams.push(new Pillar(fx, p.el, p.hits[i], sc.gy, 13 * ws * (A.figH() / 170)))));
        if (p.shown === 'wave') { const x0 = A.P(p.reach, p.rA, 0)[0]; const far = Math.max(...p.Ts.map((u) => Math.abs(u.x - x0))) + 60; fx.waves.push(waveFx(x0, sc.gy, A.f, far, SPEED.wave, p.el, ws, p.R / 2000)); }
      });
      if (p.kind) { // projectiles leave mid-release and land at contact
        const launch = p.T + p.R * 0.5, tgts = p.oneShot ? [p.center] : p.hits;
        tgts.forEach((h, i) => at(launch + (p.fanned ? i * 30 : 0), () => { const e = A.P(p.emit, p.rA), d = Math.hypot(h[0] - e[0], h[1] - e[1]);
          fx.projs.push(new Proj(fx, p.kind, p.el, e, h, (p.tc[p.oneShot ? 0 : i] - launch - (p.fanned ? i * 30 : 0)) / 1000, { big: p.shown === 'blast', arcH: p.kind === 'bomb' ? d * 0.35 : p.kind === 'arrow' ? d * 0.06 : 0 })); }));
      }
      // contact: one impact (an area move: one big burst over the group), each target its flash, hurt frame and number
      const dir = A.f;
      if (p.n > 1) at(Math.min(...p.tc), () => this.impact(p.center, null, (1 + 0.45 * (p.n - 1)), dir, true));
      p.Ts.forEach((u, i) => at(p.tc[i], () => this.hitTarget(u, i, dir)));
      at(p.endHold, () => this.afterHold());
      sc.fx.clear();
    }
    lightning(from, to) {
      const fx = this.sc.fx; fx.zigs.push({ x0: from[0], y0: from[1], x1: to[0], y1: to[1], life: 0.07, age: 0, w: 4, jit: 16 }, { x0: from[0], y0: from[1], x1: to[0], y1: to[1], life: 0.07, age: -0.11, w: 4, jit: 16 }, { x0: from[0], y0: from[1], x1: to[0], y1: to[1], life: 0.35, age: -0.18, w: 1.5, jit: 5 });
    }
    impact(at, u, scale, dir, area = false) {
      const p = this.p, o = p.o, fx = this.sc.fx, ws = WSCALE[p.cfg.weight];
      if (p.cfg.outcome === 'immune') { fx.ring(at[0], at[1], 4, 22, 0.25, '#9aa0aa', 2); for (let i = 0; i < 4; i++) fx.p({ kind: 'spark', x: at[0], y: at[1], vx: -dir * rnd(120, 260), vy: rnd(-160, -40), g: 400, life: 0.2, color: '#9aa0aa', size: 1.6 }); return; }
      let x = at[0], y = at[1], s = o.scale * scale * ws;
      if (p.cfg.outcome === 'blocked' && u) { const c = u.P(u.fr().points.chest); x = c[0] - u.f * u.figH() * 0.55 * 0.72; y = c[1]; } // the burst stops at the bubble's surface
      if (p.cfg.outcome === 'ethereal') { fx.ring(x, y, 6, 60 * scale, 0.45, '#cfe6ff', 2, 1.3); x += dir * 30; } // a ripple; the burst passes through at half size
      fx.burst(p.el, x, y, s, { grey: o.grey, dir, unit: u });
      if (p.cfg.outcome === 'weak') fx.ring(x, y, 10, 80 * s / 1.8, 0.4, '#ffd24a', 3);
      if (!area || true) fx.linger(p.el, x, y, this.sc.gy, u, s);
    }
    hitTarget(u, i, dir) {
      const p = this.p, o = p.o, fx = this.sc.fx, sc = this.sc, ws = WSCALE[p.cfg.weight], h = p.hits[i], out = p.cfg.outcome;
      u.force = 'hurt'; u.flash = out === 'crit' ? 1.6 : out === 'immune' ? 0.4 : 1; u.kb = { small: 6, medium: 11, big: 16 }[p.tier] * ws; u.kbT = 0;
      if (p.n === 1) this.impact(h, u, 1, dir);
      if (out === 'blocked') u.crack = 1;
      if (out !== 'immune' && out !== 'blocked' && out !== 'ethereal') fx.debris(u.S.material, h[0], h[1], (OUT[out].scale || 0.5) * ws, dir, u.S.body);
      const head = u.P(u.fr('hurt').points.head, 'hurt')[1] - 0.12 * u.figH(), dmg = Math.round(o.dmg * ws);
      fx.text(u.x, head, out === 'immune' ? '' : String(dmg), out === 'crit' ? '#fff3b0' : out === 'resist' ? '#c0c4cc' : '#ffffff', out === 'crit' ? 44 : out === 'weak' ? 38 : 30, o.tag || null, o.tagCol || null);
      if (i === 0) { sc.stop = STOP[p.tier]; sc.shakeA = SHAKE[p.tier]; if (PUSH[p.tier]) sc.push = { x: h[0], y: h[1], a: PUSH[p.tier], a0: PUSH[p.tier] }; if (out === 'crit') sc.whiteA = 0.45; }
      // what the hit applies: its arrival now, its attachment in the linger
      const ap = p.cfg.applies; if (!ap || ap === 'none' || out === 'immune' || out === 'blocked' || out === 'kill') return;
      const c = u.P(u.fr('hurt').points.chest, 'hurt'), hd = u.P(u.fr('hurt').points.head, 'hurt'), fh = u.figH();
      if (ap === 'dot') { const [type] = DOT_TYPE[p.el]; if (p.el === 'Physical') fx.debris('flesh', c[0], c[1], 1.4, dir); else fx.burst(p.el, c[0], c[1], 0.45, { unit: u, dir }); if (type === 'embers') for (let k = 0; k < 6; k++) fx.p({ kind: 'glowp', x: c[0] + rnd(-15, 15), y: c[1] + rnd(-20, 20), vx: 0, vy: -50, life: 0.5, color: EL.Fire, size: 10 }); }
      if (ap === 'stun') { fx.ring(c[0], c[1], 10, fh * 0.6, 0.4, '#ffffff', 4); u.barJolt = 1; u.bar = Math.max(0, u.bar - 0.5); }
      if (ap === 'weaken') u.wash = 0;
      if (ap === 'mark') { u.markStamp = 0; }
    }
    afterHold() {
      const p = this.p, A = p.A, sc = this.sc;
      A.force = null;
      for (const u of p.Ts) {
        u.force = null;
        if (p.cfg.outcome === 'kill') { // the death cue: a burst by material, then the corpse (a downed merc lies hurt) with a pool or a scorch
          const c = u.P(u.fr('hurt').points.chest, 'hurt'); sc.fx.debris(u.S.material, c[0], c[1], 1, A.f, u.S.body, true);
          if (u.S.material === 'bone' || u.S.material === 'stone') for (let k = 0; k < 8; k++) sc.fx.p({ kind: 'smoke', add: false, x: c[0] + rnd(-30, 30), y: sc.gy - rnd(0, 30), vx: rnd(-40, 40), vy: rnd(-30, -5), drag: 1.5, life: rnd(0.8, 1.3), color: '#b8ada0', size: rnd(10, 16), a: 0.35, grow: 1.4 });
          u.force = u.has('corpse') ? 'corpse' : 'hurt';
          const pool = p.el === 'Fire' ? '#1a0d06' : { flesh: '#5a0a0e', bone: '#6a6050', stone: '#3a3632', plant: '#8a9a30', slime: u.S.body, spirit: '#1c2a36' }[u.S.material];
          sc.fx.decal(u.x, sc.gy, u.figH() * 0.45, pool, 0.75, 6);
          continue;
        }
        const ap = p.cfg.applies, out = p.cfg.outcome; if (out === 'immune' || out === 'blocked' || !ap || ap === 'none') continue;
        if (ap === 'dot') { u.st.dot = p.el; u.tick = 0; }
        if (ap === 'stun') u.st.stun = true;
        if (ap === 'weaken') u.st.weak = true;
        if (ap === 'mark') u.st.mark = true;
      }
    }
    step(dtms) {
      this.t += dtms; const p = this.p, A = p.A, t = this.t;
      while (this.ev.length && this.ev[0].t <= t) this.ev.shift().fn();
      // the attacker's frames and lunge (eases in on the wind-up, snaps on the release, returns in the linger)
      if (t < p.T) A.force = p.rW; else if (t < p.endHold) A.force = p.rA;
      const L = p.L;
      if (!L) A.lunge = 0;
      else if (t < p.T) A.lunge = L * 0.2 * easeIn(t / p.T);
      else if (t < p.T + p.R * 0.4) A.lunge = lerp(0.2 * L, L, easeOut((t - p.T) / (p.R * 0.4)));
      else if (t < p.endHold) A.lunge = L;
      else A.lunge = L * (1 - easeIO(clamp((t - p.endHold) / 280, 0, 1)));
      for (const u of p.Ts) {
        if (u.kb) { u.kbT = (u.kbT || 0) + dtms; u.kb = Math.max(0, u.kb * (1 - dtms / 250)); }
        if (u.wash >= 0 && u.wash < 1) u.wash += dtms / 450;
        if (u.markStamp !== undefined && u.markStamp < 1) u.markStamp += dtms / 300;
      }
      const sc = this.sc; if (sc.push) { sc.push.a = sc.push.a0 * (1 - clamp((t - Math.max(...p.tc)) / (p.H + 300), 0, 1)); }
      if (t > p.total) this.done = true;
    }
    drawUnder(c) { // the cast circle under a caster during the telegraph
      const p = this.p, A = p.A, t = this.t; if (!p.cast || t > p.T + p.rel) return;
      const g = A.P(A.fr().points.ground), a = clamp(t / p.T, 0, 1) * (t > p.T ? 1 - (t - p.T) / p.rel : 1), r = A.figH() * 0.42;
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(g[0], g[1]); c.scale(1, 0.22); c.rotate(t / 300);
      c.strokeStyle = rgba(EL[p.el] === EL.Storm ? '#4a6cf0' : EL[p.el], 0.8 * a); c.lineWidth = 4; c.setLineDash([18, 10]); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.setLineDash([]);
      c.strokeStyle = rgba(RIM[p.el], 0.5 * a); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * 0.75, 0, 7); c.stroke(); c.restore();
    }
    draw(c) {
      const p = this.p, A = p.A, t = this.t;
      // telegraph: the item charges at its end in the element's colour (a breath drawn in for a stream)
      if (t < p.T + 40) {
        const FW = A.fr(p.rW), itW = FW.items.find((i) => i.shape === p.shape) || null, e = itemEnd(itW) || (p.del === 'stream' ? FW.points.mouth : null) || itemEnd(p.item);
        if (e) { const q = A.P(e, p.rW), k = clamp(t / p.T, 0, 1), r = A.figH() * 0.09 * WSCALE[p.cfg.weight] * easeIn(k);
          c.save(); c.globalCompositeOperation = 'lighter'; glowAt(c, q[0], q[1], r * 2, EL[p.el] === EL.Storm ? '#4a6cf0' : EL[p.el], 0.7 * k); glowAt(c, q[0], q[1], r * 0.8, RIM[p.el], 0.8 * k); c.restore();
          if (p.del === 'stream' && Math.random() < 0.6) { const a = rnd(0, 6.283), d = A.figH() * 0.3; this.sc.fx.p({ kind: 'dot', x: q[0] + Math.cos(a) * d, y: q[1] + Math.sin(a) * d, vx: -Math.cos(a) * d * 4, vy: -Math.sin(a) * d * 4, life: 0.22, color: RIM[p.el], size: 1.4 }); } }
      }
      for (const u of p.Ts) if (u.st.mark === false && u.markStamp !== undefined && u.markStamp < 1) { const hd = u.P(u.fr().points.head), k = easeOut(clamp(u.markStamp, 0, 1)); u.drawBrand(c, hd[0], hd[1] - u.figH() * 0.2, u.figH() * 0.07 * (2.2 - 1.2 * k), k); }
    }
  }
  function waveFx(x0, gy, dir, far, speed, el, ws, delay) { // a front sweeping along the ground
    return { age: -delay, life: far / speed + 0.3 - 0 + delay, draw(c) {
      if (this.age < 0) return; const x = x0 + dir * speed * this.age, a = clamp(1 - (this.age - far / speed) / 0.3, 0, 1), col = el === 'Storm' ? '#4a6cf0' : EL[el];
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.8 * a; c.translate(x, gy); c.scale(1, 1);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 60 * ws); g.addColorStop(0, rgba(RIM[el], 0.9)); g.addColorStop(0.35, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g; c.beginPath(); c.ellipse(0, -10, 22 * ws, 60 * ws, 0, Math.PI, 2 * Math.PI); c.fill(); c.restore(); } };
  }

  // ------------------------------------------------------------------ the page
  const $ = (id) => document.getElementById(id);
  const scenes = [];
  function sel(id, options, value) { const s = $(id); s.innerHTML = options.map(([v, l]) => `<option value="${v}">${l}</option>`).join(''); if (value !== undefined) s.value = value; return s; }
  const setOpts = (filter) => Object.values(DATA.sets).filter(filter).map((s) => [s.name, s.label]);
  const sideOf = (s) => (s.kind === 'merc' ? 'L' : 'R');

  function buildFight(sc, attName, tgtName, area, pxPerCm, pos) {
    const as = DATA.sets[attName], ts = DATA.sets[tgtName];
    let aSide = sideOf(as), tSide = sideOf(ts); if (aSide === tSide) { aSide = 'L'; tSide = 'R'; }
    sc.units = [];
    const A = new Unit(sc, attName, aSide === 'L' ? pos.aL : pos.aR, aSide === 'L' ? 1 : -1, pxPerCm);
    const targets = [];
    for (let i = 0; i < area; i++) {
      const proto = new Unit(sc, tgtName, 0, tSide === 'L' ? 1 : -1, pxPerCm), w = (proto.fr('idle').box[2] - proto.fr('idle').box[0]) * proto.k, sp = clamp(0.6 * w, 90, 150);
      proto.x = tSide === 'R' ? pos.tR + i * sp : pos.tL - i * sp; proto.back = i; targets.push(proto);
    }
    sc.att = A; sc.targets = targets; sc.units = [A, ...targets];
  }

  // 1. the fight beat
  function initBeat() {
    const cv = $('beat-cv'), sc = new Scene(cv, { gy: 390, bars: true }); scenes.push(sc);
    sel('b-att', setOpts(() => true), 'm-dual'); sel('b-tgt', setOpts((s) => s.kind !== 'painted'), 'greenskins');
    sel('b-el', Object.keys(EL).map((k) => [k, k]), 'Physical'); sel('b-out', Object.keys(OUT).map((k) => [k, k]), 'normal');
    sel('b-ap', [['none', 'none'], ['dot', 'damage over time'], ['stun', 'stun'], ['weaken', 'weaken'], ['mark', 'mark']], 'none');
    sel('b-area', [['1', '1 target'], ['3', '3 targets (area)']], '1'); sel('b-w', [['light', 'light'], ['normal', 'normal'], ['heavy', 'heavy']], 'normal'); sel('b-kind', [['attack', 'attack'], ['cast', 'cast']], 'attack'); sel('b-form', [['', 'by element (the default)'], ['beam', 'beam'], ['orb', 'orb (fireball)'], ['shards', 'shards'], ['stream', 'stream'], ['none', 'none (lands on the target)'], ['lightning', 'lightning']], ''); sel('b-fx', [['', 'by element (the default)'], ['impact', 'the element\'s impact burst'], ['pillar', 'a pillar from above']], '');
    $('b-auto').checked = !reduceMotion;
    let gap = 0;
    const cfg = () => ({ el: $('b-el').value, outcome: $('b-out').value, applies: $('b-ap').value, area: +$('b-area').value, weight: $('b-w').value, kind: $('b-kind').value, form: $('b-form').value || null, effect: $('b-fx').value || null });
    const rebuild = () => { buildFight(sc, $('b-att').value, $('b-tgt').value, +$('b-area').value, 0.85, { aL: 250, aR: 860, tR: 700, tL: 400 }); sc.beat = null; sc.fx.clear(); play(); };
    const play = () => {
      for (const u of sc.units) { u.force = null; u.lunge = 0; u.st.dot = null; u.st.stun = false; u.st.weak = false; u.st.mark = false; u.markStamp = undefined; }
      sc.beat = new Beat(sc, cfg()); gap = 0; describe(sc.beat.p);
    };
    const describe = (p) => {
      const arcTxt = p.arc ? `${p.rA}:${p.shape} (${p.arc.via ? 'through the swing point' : 'fallback round the grip'}, travel ${p.arc.travel}, trail ${p.arc.trail ? 'on' : 'off'})` : 'none';
      $('b-desc').innerHTML = `<b>${p.shown}</b> from ${p.item ? `${p.item.slot} ${p.item.shape}${p.item.ok ? '' : ' (failed check)'}` : 'no item (unarmed fallback)'} on <code>${p.rW}</code> → <code>${p.rA}</code>${p.cast && !p.hasCast ? ' (no cast frames: the attack pair)' : ''} · arc ${arcTxt} · swing trail ${p.trailOn || (p.shown === 'wave' && p.arc && p.arc.trail) ? 'yes' : 'no'} · ${p.lungeNote}<br>`
        + `telegraph ${p.T} · release ${Math.round(p.rel)} · travel ${Math.round(Math.max(0, Math.max(...p.tc) - p.T - (p.shown === 'stream' || p.shown === 'cone' || p.shown === 'beam' || p.shown === 'jet' ? 90 : p.shown === 'pillar' ? 160 : p.shown.startsWith('inst') || p.shown === 'chain' ? 30 : p.R)))} · hold ${p.H} (${p.tier}) · linger 1000 ms · material ${p.Ts[0].S.material}`;
    };
    sc.onStep = (dt) => { if (sc.beat && sc.beat.done) { if ($('b-auto').checked) { gap += dt; if (gap > 0.4) play(); } } };
    for (const id of ['b-att', 'b-tgt', 'b-area']) $(id).addEventListener('change', rebuild);
    for (const id of ['b-el', 'b-out', 'b-ap', 'b-w', 'b-kind', 'b-form', 'b-fx']) $(id).addEventListener('change', play);
    $('b-play').addEventListener('click', play);
    for (const b of document.querySelectorAll('[data-speed]')) b.addEventListener('click', () => { for (const s of scenes) if (s.group === 'beat' || s === sc) s.speed = +b.dataset.speed; document.querySelectorAll('[data-speed]').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
    sc.group = 'beat'; rebuild();
    window.__trial.beat = { sc, play, rebuild };
  }

  // 2. attachments
  function initAttach() {
    const grid = $('att-grid'), list = Object.values(DATA.sets), tiles = [];
    sel('a-glow', [['', 'none'], ...Object.keys(EL).map((k) => [k, k])], 'Fire'); sel('a-gmode', [['aura', 'aura around the glowing part'], ['lit', 'the glowing part lit'], ['both', 'aura and lit'], ['line', 'the old line, grip to end']], 'aura');
    sel('a-aura', [['', 'none'], ['elite', 'elite'], ['boss', 'boss'], ['str', 'Strength buff']], ''); sel('a-dot', [['', 'none'], ...Object.keys(EL).map((k) => [k, k])], '');
    for (const s of list) {
      const d = document.createElement('div'); d.className = 'tile';
      d.innerHTML = `<canvas width="320" height="320"></canvas><div><b>${s.label}</b> <span class="note">${s.name} · ${s.material}${s.flags.length ? ` · ${s.flags.length} flags` : ''}</span></div>`;
      grid.appendChild(d);
      const sc = new Scene(d.querySelector('canvas'), { gy: 300 }); // every set at one figure height here
      const u = new Unit(sc, s.name, 160, 1, 1); u.k = 235 / u.fh; sc.units = [u]; sc.att = u; scenes.push(sc); tiles.push(u);
    }
    sel('a-pose', [['idle', 'idle ↔ idle-b'], ['windup', 'idle, into the wind-up and back']], 'windup');
    for (const b of document.querySelectorAll('[data-aspeed]')) b.addEventListener('click', () => { for (const u of tiles) u.sc.speed = +b.dataset.aspeed; document.querySelectorAll('[data-aspeed]').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
    const apply = () => { for (const u of tiles) u.loop = $('a-pose').value === 'windup' ? { roles: ['idle', 'idle-b', 'idle', 'windup'], ms: 520 } : { roles: ['idle', 'idle-b'], ms: 520 };
      for (const u of tiles) Object.assign(u.st, { glow: $('a-glow').value || null, look: $('a-gmode').value, partial: false, aura: $('a-aura').value || null, dot: $('a-dot').value || null, stun: $('a-stun').checked, weak: $('a-weak').checked, mark: $('a-mark').checked, ring: $('a-ring').checked ? COL.buff : null, sources: $('a-src').checked }); };
    for (const id of ['a-pose', 'a-glow', 'a-gmode', 'a-aura', 'a-dot', 'a-stun', 'a-weak', 'a-mark', 'a-ring', 'a-src']) $(id).addEventListener('change', apply);
    apply(); window.__trial.attach = { tiles, apply };
  }

  // 3. work and walking
  function initWork() {
    const grid = $('work-grid'), mercs = Object.values(DATA.sets).filter((s) => s.kind === 'merc'), units = [];
    sel('w-mat', Object.entries(WORK_MAT).map(([k, v]) => [k, v]), 'wood');
    for (const s of mercs) {
      const d = document.createElement('div'); d.className = 'tile wide';
      const arc = Object.entries(s.arcs).find(([k]) => k.startsWith('work-b:'));
      d.innerHTML = `<canvas width="560" height="300"></canvas><div><b>${s.label}</b> <span class="note">work ↔ work-b: ${arc ? `arc ${arc[0]}, travel ${arc[1].travel}, trail ${arc[1].trail ? 'yes' : 'no'}` : 'no work arc read'} · walk ↔ walk-b</span></div>`;
      grid.appendChild(d);
      const sc = new Scene(d.querySelector('canvas'), { gy: 280, bg: (c, sc) => { stageBg(c, sc.W, sc.H, sc.gy); c.fillStyle = 'rgba(255,255,255,.07)'; for (let x = -((sc.t * 160) % 40); x < sc.W; x += 40) if (x > sc.W / 2) c.fillRect(x, sc.gy + 8, 14, 2); } });
      const onWork = (u, role) => {
        if (role !== 'work-b') return;
        const F = u.fr('work-b'), it = u.mainItem(F), e = itemEnd(it) || F.points.handF || F.points.chest, a = it && u.S.arcs['work-b:' + it.shape];
        const band = a && a.trail && it.ok && sweepBand(a, a.shape), toW = (q) => u.P(q, 'work-b');
        if (band) sc.fx.ribbons.push({ tip: band.tip.map(toW), base: band.base.map(toW), grip: band.grip.map(toW), age: 0, sweep: 0.1, hold: 0.1, fade: 0.6, color: '#9fb0c8', edge: '#ffffff', edgeW: 1.8 * (u.figH() / 170), alpha: 0.5 });
        else if (a && a.trail && it.ok) sc.fx.ribbons.push({ pts: arcPoints(a, a.shape).map((q) => u.P(q, 'work-b')), age: 0, sweep: 0.1, hold: 0.1, fade: 0.3, width: 9 * (u.figH() / 170), color: '#e8ecf2', core: null, alpha: 0.35, flex: 0 });
        const q = u.P(e, 'work-b'); sc.fx.work($('w-mat').value, q[0], q[1], u.f);
      };
      const onWalk = (u) => { const g = u.P(u.fr().points.ground); sc.fx.puff(g[0], g[1], u.f); };
      const w = new Unit(sc, s.name, 140, 1, 1, { loop: { roles: ['work', 'work-b'], ms: 420 }, onFrame: onWork });
      const k = new Unit(sc, s.name, 420, 1, 1, { loop: { roles: ['walk', 'walk-b'], ms: 210 }, onFrame: onWalk });
      w.k = k.k = 220 / w.fh; sc.units = [w, k]; scenes.push(sc); units.push(w, k);
    }
    window.__trial.work = { units };
  }

  // 4. shadows
  function initShadows() {
    const cv = $('sh-cv'), names = ['m-heavy', 'greenskins', 'dragons', 'skeletons', 'slimes'].filter((n) => DATA.sets[n]);
    const sun = () => { const h = +$('sh-hour').value, th = Math.PI * (h - 6) / 12, e = Math.max(0, Math.sin(th)), day = h > 6 && h < 18; return { h, th, e, day }; };
    let castA = 0;
    const sc = new Scene(cv, { gy: 330, bg: (c, sc) => {
      const { e } = sun(), indoor = $('sh-in').checked;
      if (indoor) { c.fillStyle = '#231e1a'; c.fillRect(0, 0, sc.W, sc.gy); c.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 20; y < sc.gy; y += 46) for (let x = (y / 46 % 2) * 40; x < sc.W; x += 80) c.fillRect(x, y, 76, 42); }
      else { const g = c.createLinearGradient(0, 0, 0, sc.gy); g.addColorStop(0, `rgb(${20 + 110 * e},${28 + 140 * e},${55 + 160 * e})`); g.addColorStop(1, `rgb(${40 + 150 * e},${46 + 140 * e},${60 + 120 * e})`); c.fillStyle = g; c.fillRect(0, 0, sc.W, sc.gy);
        const { th } = sun(); if (e > 0) { const sx = sc.W * (0.5 - 0.45 * Math.cos(th)), sy = sc.gy - (sc.gy - 30) * e; c.globalCompositeOperation = 'lighter'; glowAt(c, sx, sy, 50, '#ffe7a0', 0.9); c.globalCompositeOperation = 'source-over'; } }
      const g2 = c.createLinearGradient(0, sc.gy, 0, sc.H); g2.addColorStop(0, indoor ? '#3a322a' : `rgb(${50 + 60 * e},${56 + 70 * e},${40 + 40 * e})`); g2.addColorStop(1, '#16130f'); c.fillStyle = g2; c.fillRect(0, sc.gy, sc.W, sc.H - sc.gy);
    }, cast: (c, sc) => {
      const { th, e, day } = sun(), want = !$('sh-in').checked && day ? clamp(e / 0.25, 0, 1) : 0; castA = lerp(castA, want, 0.15);
      // the sun is behind the scene (the designer: "sun is usually BEHIND the unit so shadow should drop to front not back"): the
      // silhouette is flipped down onto the ground in front, toward the viewer; short at noon, longer toward dusk, leaning a little
      // left or right as the sun crosses the sky
      const skew = clamp(Math.cos(th) * 0.7, -1, 1), sy = -(0.12 + 0.32 * (1 - e));
      for (const u of sc.units) u.drawCastShadow(c, skew, sy, 0.36 * castA);
    } });
    sc.units = names.map((n, i) => new Unit(sc, n, 120 + i * 190, i === 0 ? 1 : -1, 0.62)); sc.att = sc.units[0];
    scenes.push(sc);
    const label = () => { const { h, e, day } = sun(); const hh = Math.floor(h), mm = Math.round((h - hh) * 60); $('sh-v').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · ${!day ? 'night: no cast shadow' : $('sh-in').checked ? 'indoors: no cast shadow' : e > 0.85 ? 'noon: short cast shadow' : 'long cast shadow toward dusk'}`; sc.dark = day ? 0.15 * (1 - e) : 0.85; };
    $('sh-hour').addEventListener('input', label); $('sh-in').addEventListener('change', label); label();
    window.__trial.shadows = { sc };
  }

  // 5. the painted-arc question
  function initPainted() {
    const wrap = $('pa-rows'), groups = [];
    sel('p-tgt', setOpts((s) => s.kind !== 'painted'), 'm-shield'); sel('p-el', Object.keys(EL).map((k) => [k, k]), 'Physical');
    $('p-auto').checked = !reduceMotion;
    for (const base of ['greenskins', 'skeletons', 'dragons']) {
      const row = document.createElement('div'); row.className = 'pa-row';
      row.innerHTML = `<h3>${base}</h3><div class="pair">` + ['slight', 'clean'].map((v) => `<figure class="pa"><canvas width="720" height="380"></canvas><figcaption><b>${v === 'slight' ? 'slight painted arc' : 'no painted effect'}</b> <span class="note">p-${base}-${v}</span></figcaption><div class="plain"><img alt="${base} ${v} attack frame, as drawn" loading="lazy"></div><span class="note">the plain attack frame</span></figure>`).join('') + '</div>';
      wrap.appendChild(row);
      const figs = row.querySelectorAll('figure'), pair = [];
      ['slight', 'clean'].forEach((v, i) => {
        const name = `p-${base}-${v}`, S = DATA.sets[name]; if (!S) return;
        figs[i].querySelector('img').src = S.frames.attack.src;
        const sc = new Scene(figs[i].querySelector('canvas'), { gy: 350 }); sc.name = name; scenes.push(sc); pair.push(sc);
      });
      groups.push(pair);
    }
    let gap = 0;
    const cfg = () => ({ el: $('p-el').value, outcome: 'normal', applies: 'none', area: 1, weight: 'normal', kind: 'attack' });
    const play = () => { gap = 0; for (const pair of groups) for (const sc of pair) { for (const u of sc.units) { u.force = null; u.lunge = 0; } sc.beat = new Beat(sc, cfg()); } };
    const rebuild = () => { for (const pair of groups) for (const sc of pair) buildFight(sc, sc.name, $('p-tgt').value, 1, 0.75, { aL: 200, aR: 540, tR: 520, tL: 170 }); play(); };
    const first = groups[0][0]; first.onStep = (dt) => { if (first.beat && first.beat.done && $('p-auto').checked) { gap += dt; if (gap > 0.5) play(); } };
    $('p-tgt').addEventListener('change', rebuild); $('p-el').addEventListener('change', play); $('p-play').addEventListener('click', play);
    rebuild(); window.__trial.painted = { groups, play };
  }

  // ------------------------------------------------------------------ boot
  window.__trial = {};
  async function boot() {
    DATA = await (await fetch('data.json')).json();
    const srcs = []; for (const s of Object.values(DATA.sets)) for (const f of Object.values(s.frames)) srcs.push(f.src);
    await Promise.all(srcs.map((src) => new Promise((res) => { const im = new Image(); im.onload = () => { IMG[src] = im; res(); }; im.onerror = () => { console.error('frame failed to load', src); res(); }; im.src = src; })));
    initBeat(); initAttach(); initWork(); // E-0400: no shadows or painted sections in the merc sample
    $('points').addEventListener('change', (e) => { opts.points = e.target.checked; });
    $('loading').hidden = true;
    let last = performance.now();
    const frame = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; for (const s of scenes) { s.step(dt); if (s.visible()) s.draw(); } requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
    window.__trial.ready = true;
  }
  boot().catch((e) => { console.error(e); const l = $('loading'); if (l) l.textContent = 'Could not load the reads: ' + e.message; });
})();
