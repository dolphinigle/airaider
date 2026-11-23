/* The central particle system (D-1103 points 228-229, 231): built once, used by every image the game shows
 * (rooms, curios, merc sprites, later buildings). Three parts:
 *   1. TYPES: the particle types, each one code effect (glowing or not, a point or an area);
 *   2. READ_PROMPT: what the cheap vision model (Haiku) is asked, once per image. ALWAYS A CHEAP MODEL (D-1103 point 233): Haiku now
 *      ($0.0037 a read at API rates, measured), the provider's cheapest vision model in the shipped game; never the model that writes
 *      quest texts or any premium one; its answer is saved with the image
 *      (`<image>.particles.json`: { sources: [{ type, x, y, w, h, color }] }, x/y the centre and w/h the size, all as
 *      fractions of the image) and checked by code (tools/particles-read.mjs);
 *   3. the renderer: Particles.emitters(sources) -> { step(dt, env), draw(ctx, box, env) }, env.dark 0 (noon) .. 1 (night).
 * Plain canvas 2D with additive glow; the shipped renderer (WebGL, bloom: E-0397) takes the same sources and env.
 * Works in a page (window.Particles) and in Node (require).
 */
(function (root) {
  const TYPES = {
    flame:     { glow: true,  area: false, color: '#ffb35c', label: 'Flame',     sources: 'a torch, candle, lantern, brazier, campfire, chandelier', effect: 'a flicker and a warm glow, strongest at night' },
    embers:    { glow: true,  area: false, color: '#ff7a2e', label: 'Embers',    sources: 'a big fire, glowing coals, a forge, a charcoal vent',     effect: 'sparks rising and fading' },
    window:    { glow: true,  area: true,  color: '#ffc874', label: 'Window',    sources: 'a window or doorway lit from inside, a lantern-lit cave mouth', effect: 'a steady warm glow at dusk and night' },
    magic:     { glow: true,  area: false, color: '#8fd3ff', label: 'Magic',     sources: 'a crystal, sigil, rift, runes, a glowing relic',          effect: 'a cool, slow pulse with orbiting motes' },
    fungi:     { glow: true,  area: true,  color: '#7dffcf', label: 'Fungi',     sources: 'glowing mushrooms or moss',                                effect: 'a soft pulse and drifting spores' },
    wisps:     { glow: true,  area: true,  color: '#c8f0ff', label: 'Wisps',     sources: 'spirit lights, will-o\'-the-wisps',                         effect: 'glowing orbs drifting about the area' },
    fireflies: { glow: true,  area: true,  color: '#e6ff7a', label: 'Fireflies', sources: 'grass, reeds, brambles, a meadow at dusk',                 effect: 'tiny blinking points, dusk and night' },
    smoke:     { glow: false, area: false, color: '#9a9a9a', label: 'Smoke',     sources: 'a chimney, a smouldering mound, a fire, a ruin',           effect: 'a slow plume rising and spreading' },
    leaves:    { glow: false, area: true,  color: '#9bb35a', label: 'Leaves',    sources: 'a tree canopy, branches overhead',                         effect: 'leaves falling and drifting' },
    motes:     { glow: false, area: true,  color: '#fff3d0', label: 'Motes',     sources: 'a shaft of light through a canopy, window or roof',        effect: 'dust floating in the light, by day' },
    mist:      { glow: false, area: true,  color: '#dfe8f0', label: 'Mist',      sources: 'low ground, a gully, water, a bog',                        effect: 'a low band drifting slowly' },
    water:     { glow: false, area: true,  color: '#e8f6ff', label: 'Water',     sources: 'a stream, a pool, a ford, a wet wall',                     effect: 'glints and sparkles on the surface' },
    ash:       { glow: false, area: true,  color: '#b8aca4', label: 'Ash',       sources: 'a burning or burned place',                                effect: 'cinders drifting down' },
  };

  const READ_PROMPT = (kind) => [
    `This image is a ${kind} from a 2D side-view fantasy game, drawn in daylight. The game adds animated particle effects on top of it, and needs to know where they come from.`,
    'A labelled grid is drawn over the image: lines every tenth of the width and height, numbered 0 to 10 from the left and from the top. Use it to place things.',
    'List every place in the image that is a clear source of one of these effects (only what is really drawn there; many images have none, and then the list is empty):',
    ...Object.entries(TYPES).map(([k, t]) => `- ${k}: ${t.sources} (${t.effect})`),
    'For each source give: type (one of the names above), x and y (its centre) and w and h (its size), all as fractions of the image\'s width and height between 0 and 1 (5 on the grid is 0.5), and color: the colour its light or particles should have, as a hex code. A point source (a torch, a lantern) is small: its box covers only the flame or the lit part. An area source (fireflies over reeds, mist in a gully, leaves under a canopy) covers that area. One source per torch or lantern, at most 12 sources.',
    'Answer with only JSON, no other text: {"sources":[{"type":"flame","x":0.42,"y":0.31,"w":0.02,"h":0.03,"color":"#ffb35c"}]}',
  ].join('\n');

  // ---------- the renderer ----------
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const glowCache = {};
  function glowSprite(color) { // a soft white-to-color radial sprite, cached per color
    if (glowCache[color]) return glowCache[color];
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (glowCache[color] = c);
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  // a non-glowing particle takes the hour's light like the painting under it: dimmed and cooled toward night
  const lit = (hex, dark) => { const n = parseInt(hex.slice(1), 16), k = 1 - 0.72 * dark; return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map((v, i) => Math.round(v * k * (i === 2 ? 1 + 0.25 * dark : 1)) | 0).map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join(''); };

  function emitters(sources) {
    const live = []; // { s, kind, x, y, vx, vy, age, life, size, seed }
    let t = 0, n = 0;
    const src = (sources || []).filter((s) => TYPES[s.type]).map((s, i) => ({ ...s, color: s.color || TYPES[s.type].color, i, acc: 0 }));
    // area types keep a fixed population of members; point types spawn
    for (const s of src) {
      const pop = { fireflies: 16, wisps: 4, water: 22, mist: 5, motes: 18, fungi: 7 }[s.type] || 0;
      for (let k = 0; k < pop; k++) live.push({ s, x: s.x + (hash(k + s.i * 31) - 0.5) * s.w, y: s.y + (hash(k * 7 + s.i) - 0.5) * s.h, seed: hash(k * 13 + s.i * 3) * 100, age: 0, life: Infinity, fixed: true });
    }
    const RATE = { flame: 10, embers: 7, smoke: 2.5, leaves: 0.5, ash: 2, magic: 2, fungi: 0.6 };
    function spawn(s) {
      const r = hash(++n), r2 = hash(n * 3.1);
      const p = { s, x: s.x + (r - 0.5) * s.w, y: s.y + (r2 - 0.5) * s.h, age: 0, seed: r * 100 };
      if (s.type === 'flame') Object.assign(p, { y: s.y + s.h * 0.2, vx: (r2 - 0.5) * 0.004, vy: -0.03 - r * 0.02, life: 0.35 + r * 0.25, size: 0.6 + r2 * 0.6 });
      if (s.type === 'embers') Object.assign(p, { vx: (r2 - 0.5) * 0.02, vy: -0.05 - r * 0.05, life: 1.2 + r * 1.2, size: 0.4 + r2 * 0.4 });
      if (s.type === 'smoke') Object.assign(p, { y: s.y - s.h * 0.3, vx: 0.004 + (r2 - 0.5) * 0.006, vy: -0.018 - r * 0.01, life: 4 + r * 2, size: 1 });
      if (s.type === 'leaves') Object.assign(p, { y: s.y - s.h / 2, vx: 0.03 + (r2 - 0.5) * 0.04, vy: 0.08 + r * 0.05, life: 9, size: 0.8 + r2 * 0.7 });
      if (s.type === 'ash') Object.assign(p, { y: s.y - s.h / 2, vx: 0.01 + (r2 - 0.5) * 0.02, vy: 0.05 + r * 0.04, life: 9, size: 0.6 + r2 * 0.6 });
      if (s.type === 'magic') Object.assign(p, { vx: 0, vy: -0.01, life: 2 + r, size: 0.5 });
      if (s.type === 'fungi') Object.assign(p, { vx: (r2 - 0.5) * 0.006, vy: -0.008 - r * 0.006, life: 3 + r * 2, size: 0.4 });
      live.push(p);
    }
    return {
      sources: src,
      step(dt) {
        t += dt;
        for (const s of src) { const r = RATE[s.type]; if (!r) continue; s.acc += dt * r * (s.type === 'flame' ? 1 : Math.max(1, Math.sqrt((s.w * s.h) / 0.004))); while (s.acc > 1) { s.acc--; spawn(s); } }
        for (let i = live.length - 1; i >= 0; i--) {
          const p = live[i]; p.age += dt;
          if (p.fixed) continue;
          if (p.s.type === 'leaves') p.vx += Math.sin(t * 2 + p.seed) * 0.0004;
          p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
          if (p.age > p.life) live.splice(i, 1);
        }
        if (live.length > 900) live.splice(0, live.length - 900);
      },
      // box: where the image is drawn on ctx { x, y, w, h } in canvas pixels; env.dark 0..1
      draw(ctx, box, env = {}) {
        const dark = env.dark ?? 0, X = (fx) => box.x + fx * box.w, Y = (fy) => box.y + fy * box.h, U = box.h / 100; // U: 1% of the image height
        ctx.save();
        // 1. the steady glows under everything (additive)
        ctx.globalCompositeOperation = 'lighter';
        for (const s of src) {
          const T = TYPES[s.type]; if (!T.glow || s.type === 'fungi') continue;
          const flick = s.type === 'flame' ? 0.85 + 0.15 * Math.sin(t * 17 + s.i) * Math.sin(t * 7.3 + s.i * 2) : s.type === 'magic' || s.type === 'fungi' ? 0.75 + 0.25 * Math.sin(t * 1.6 + s.i) : 1;
          const a = { flame: 0.25 + 0.75 * dark, embers: 0.15 + 0.6 * dark, window: 0.9 * dark, magic: 0.3 + 0.6 * dark, fungi: 0.15 + 0.75 * dark, wisps: 0, fireflies: 0 }[s.type] * flick;
          if (a <= 0.01) continue;
          const sp = glowSprite(s.color), R = Math.max(s.w * box.w, s.h * box.h) * (s.type === 'window' ? 1.2 : 3.2) + 4 * U * (s.type === 'flame' ? 1 : 0.5);
          ctx.globalAlpha = Math.min(1, a);
          if (sp) ctx.drawImage(sp, X(s.x) - R, Y(s.y) - R, R * 2, R * 2);
        }
        // 2. the particles
        for (const p of live) {
          const s0 = p.s, k = s0.type, T = TYPES[k], x = X(p.x), y = Y(p.y), s = T.glow ? s0 : { ...s0, color: lit(s0.color, dark) };
          const life = p.life === Infinity ? 1 : 1 - p.age / p.life;
          ctx.globalCompositeOperation = T.glow ? 'lighter' : 'source-over';
          if (k === 'flame') { ctx.globalAlpha = life * 0.9; const sp = glowSprite(s.color), r = U * 0.9 * p.size * (0.5 + life); if (sp) ctx.drawImage(sp, x - r, y - r, r * 2, r * 2); }
          else if (k === 'fungi' && p.fixed) { ctx.globalAlpha = (0.2 + 0.7 * dark) * (0.7 + 0.3 * Math.sin(t * 1.3 + p.seed)); const sp = glowSprite(s.color), r = U * 3; if (sp) ctx.drawImage(sp, x - r, y - r, r * 2, r * 2); }
          else if (k === 'embers' || k === 'magic' || k === 'fungi') { ctx.globalAlpha = life * (0.5 + 0.5 * dark) * (k === 'magic' ? 0.8 : 1); const r = U * 0.35 * (p.size || 0.5); ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.arc(x + (k === 'magic' ? Math.cos(t * 2 + p.seed) * U * 2 : 0), y, r, 0, 7); ctx.fill(); }
          else if (k === 'fireflies') { const b = Math.max(0, Math.sin(t * 2.2 + p.seed * 3)); const a = b * b * (0.15 + 0.85 * dark); if (a < 0.02) continue; ctx.globalAlpha = a; const jx = x + Math.sin(t * 0.7 + p.seed) * U * 2, jy = y + Math.cos(t * 0.9 + p.seed * 1.7) * U * 1.5, sp = glowSprite(s.color), r = U * 1.6; if (sp) ctx.drawImage(sp, jx - r, jy - r, r * 2, r * 2); }
          else if (k === 'wisps') { ctx.globalAlpha = 0.35 + 0.55 * dark; const jx = x + Math.sin(t * 0.4 + p.seed) * s.w * box.w * 0.4, jy = y + Math.sin(t * 0.6 + p.seed * 2) * s.h * box.h * 0.3, sp = glowSprite(s.color), r = U * (2.2 + Math.sin(t * 2 + p.seed)); if (sp) ctx.drawImage(sp, jx - r, jy - r, r * 2, r * 2); }
          else if (k === 'smoke') { ctx.globalAlpha = 0.16 * life; ctx.fillStyle = rgba(s.color, 1); const r = U * (1.2 + (1 - life) * 4); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
          else if (k === 'leaves') { ctx.globalAlpha = Math.min(1, life * 3) * 0.9; ctx.fillStyle = rgba(s.color, 1); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5 + p.seed); ctx.beginPath(); ctx.ellipse(0, 0, U * 1.3 * p.size, U * 0.55 * p.size, 0, 0, 7); ctx.fill(); ctx.restore(); }
          else if (k === 'ash') { ctx.globalAlpha = Math.min(1, life * 3) * 0.7; ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(x, y, U * 0.5 * p.size, U * 0.5 * p.size); }
          else if (k === 'motes') { const a = (1 - dark) * 0.55 * (0.5 + 0.5 * Math.sin(t * 0.8 + p.seed)); if (a < 0.02) continue; ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); const jx = x + Math.sin(t * 0.3 + p.seed) * U * 1.5, jy = y + Math.cos(t * 0.25 + p.seed) * U * 1.5; ctx.fillRect(jx, jy, U * 0.18, U * 0.18); }
          else if (k === 'mist') { ctx.globalAlpha = 0.12 + 0.06 * dark; const jx = x + Math.sin(t * 0.08 + p.seed) * s.w * box.w * 0.3, r = s.h * box.h * 0.7 + U * 2; ctx.save(); ctx.translate(jx, y); ctx.scale(2.2, 1); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(s.color, 0.9)); g.addColorStop(1, rgba(s.color, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore(); }
          else if (k === 'water') { const b = Math.max(0, Math.sin(t * 3 + p.seed * 5)); const a = Math.pow(b, 4) * (1 - 0.4 * dark); if (a < 0.03) continue; ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(x - U * 0.8, y - U * 0.1, U * 1.6, U * 0.2); ctx.fillRect(x - U * 0.1, y - U * 0.5, U * 0.2, U * 1); }
        }
        ctx.restore();
      },
    };
  }

  const Particles = { TYPES, READ_PROMPT, emitters };
  if (typeof module !== 'undefined' && module.exports) module.exports = Particles;
  root.Particles = Particles;
})(typeof window !== 'undefined' ? window : globalThis);
