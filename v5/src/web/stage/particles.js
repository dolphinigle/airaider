/* The central particle system (D-1103 points 228-229, 231): built once, used by every image the game shows
 * (rooms, curios, merc sprites, later buildings). Three parts:
 *   1. TYPES: the particle types, each one code effect (glowing or not, a point or an area);
 *   2. READ_PROMPT: what the cheap vision model (Haiku) is asked, once per image. ALWAYS A CHEAP MODEL (D-1103 point 233): Haiku now
 *      ($0.0037 a read at API rates, measured), the provider's cheapest vision model in the shipped game; never the model that writes
 *      quest texts or any premium one; its answer is saved with the image
 *      (`<image>.particles.json`: { sources: [{ type, x, y, w, h, color }] }, x/y the centre and w/h the size, all as
 *      fractions of the image) and checked by code (tools/particles-read.mjs);
 *   3. the renderer: Particles.emitters(sources, { rate, max }) -> { step(dt, env), draw(ctx, box, env) }, env.dark 0 (noon) .. 1 (night).
 * THE ONE SOURCE (D-1115): this file lives in the game's stage module (v5/src/web/stage/, whose package.json keeps it CommonJS so the
 * tools can require it); the Particle System page (tools/build-particles-page.py), tools/particles-read.mjs, tools/fx-read.py and
 * v5/scripts/port-locations.mjs all read it here. Never copy it into a second list.
 * THE TYPE LIST IS THE GAME'S WHOLE LIST (D-1103 point 236): every kind of source any room, curio, sprite or building will show.
 * When an image needs a kind that is not here, add a type here (one row and one effect); never fork a second list.
 * THE EFFECTS HERE ARE STAND-INS: plain canvas 2D with additive glow, to judge placement and timing. When the real game is built,
 * REBUILD THE EFFECTS (how each type looks) at the proper particle system's quality (E-0397's WebGL mock: textured GPU particles,
 * bloom, trails), but KEEP THE SYSTEM: the type list, the read and its prompt, the saved .particles.json sources and the
 * emitters(sources) -> step / draw(box, { dark }) interface, the strength (faint, normal, bright) and the item glow (itemGlow: circles
 * on the glowing part of a held item, never its handle; points 257-259).
 * DRAW ORDER (D-1103 point 241): an image's particles draw right above that image's own layer, under anything in front of it:
 *   a room's particles behind the units and curios, a curio's on the curio, a sprite's on the sprite.
 * TWO KINDS (D-1103 point 247): TYPES are SOURCES IN AN IMAGE, found by the cheap vision model and saved with that image (a torch,
 *   snow blown off a ledge, a gold hoard); WEATHER is the quest's weather (point 192), ONE a quest, drawn by the stage's code (each kind with an effect for
 *   outdoor, sheltered and indoor rooms, points 248-249), chosen per quest, never read by the model and never in READ_PROMPT. A kind that is weather goes in WEATHER, not TYPES.
 * Works in a page (window.Particles) and in Node (require).
 */
(function (root) {
  const TYPES = {
    flame:     { glow: true,  area: false, color: '#ffb35c', label: 'Flame',     sources: 'a torch, candle, lantern, brazier, campfire, chandelier', effect: 'a flicker and a warm glow, strongest at night' },
    embers:    { glow: true,  area: false, color: '#ff7a2e', label: 'Embers',    sources: 'a big fire, glowing coals, a forge, a charcoal vent',     effect: 'sparks rising and fading' },
    window:    { glow: true,  area: true,  color: '#ffc874', label: 'Window',    sources: 'a window or doorway lit from inside, a lantern-lit cave mouth', effect: 'a steady warm glow at dusk and night' },
    magic:     { glow: true,  area: false, color: '#8fd3ff', label: 'Magic',     sources: 'a crystal, a glowing relic, arcane runes or a sigil of no clear element (dark, storm and frost ones are hex, arcs, rime)', effect: 'a cool, slow pulse with orbiting motes' },
    fungi:     { glow: true,  area: true,  color: '#7dffcf', label: 'Fungi',     sources: 'glowing mushrooms or moss',                                effect: 'a soft pulse and drifting spores' },
    wisps:     { glow: true,  area: true,  color: '#c8f0ff', label: 'Wisps',     sources: 'spirit lights, will-o\'-the-wisps',                         effect: 'glowing orbs drifting about the area' },
    fireflies: { glow: true,  area: true,  color: '#e6ff7a', label: 'Fireflies', sources: 'grass, reeds, brambles, a meadow at dusk',                 effect: 'tiny blinking points, dusk and night' },
    smoke:     { glow: false, area: false, color: '#9a9a9a', label: 'Smoke',     sources: 'a chimney, a smouldering mound, a fire, a ruin, a cauldron over a fire, incense, a censer',           effect: 'a slow plume rising and spreading' },
    leaves:    { glow: false, area: true,  color: '#9bb35a', label: 'Leaves',    sources: 'a tree canopy, branches overhead',                         effect: 'leaves falling and drifting' },
    motes:     { glow: false, area: true,  color: '#fff3d0', label: 'Motes',     sources: 'a shaft of light through a canopy, window or roof',        effect: 'dust floating in the light, by day' },
    mist:      { glow: false, area: true,  color: '#dfe8f0', label: 'Mist',      sources: 'low ground, a gully, water, a bog',                        effect: 'a low band drifting slowly' },
    water:     { glow: false, area: true,  color: '#e8f6ff', label: 'Water',     sources: 'a stream, a pool, a ford, a wet wall',                     effect: 'glints and sparkles on the surface' },
    flow:      { glow: false, area: true,  color: '#eaf6ff', label: 'Flow',      sources: 'water that runs: a river, a sewer channel, a millrace, the face of a waterfall (its box along the current)', effect: 'pale streaks and ripples sliding along with the current' }, // point 248
    ash:       { glow: false, area: true,  color: '#b8aca4', label: 'Ash',       sources: 'a burning or burned place',                                effect: 'cinders drifting down' },
    // point 236: the rest of the game's list (all ten location types, the 22 enemy types, curios, sprites, buildings)
    lava:      { glow: true,  area: true,  color: '#ff6a1a', label: 'Lava',      sources: 'molten rock, a lava pool or crack, a smelting crucible',   effect: 'a breathing red-orange glow, blobs welling up' },
    sparks:    { glow: true,  area: false, color: '#cfefff', label: 'Sparks',    sources: 'a broken machine, a lightning rod, a grinding wheel, live runes', effect: 'short bright bursts of sparks' },
    rays:      { glow: true,  area: true,  color: '#fff1c4', label: 'Rays',      sources: 'light through a window, a roof hole, stained glass, a holy altar', effect: 'slanted beams of light, gently breathing' },
    frost:     { glow: false, area: true,  color: '#e9f7ff', label: 'Frost',     sources: 'ice, frozen walls, icicles, a frozen lake',                effect: 'cold glints twinkling' },
    glint:     { glow: true,  area: true,  color: '#fff4c2', label: 'Glint',     sources: 'only where treasure is the point: a gold hoard, a heap or chest of coins, a big gem, a gilded relic; never plain metal, buckles, armour or tools (sparingly)', effect: 'a few small star twinkles flashing on the treasure, brightest by day' }, // D-1103 point 246: treasure had no effect; "dont overuse it, but do make it properly used when it matters"
    steam:     { glow: false, area: false, color: '#f2f4f6', label: 'Steam',     sources: 'a vent, a hot spring, a kettle, a quenching trough, pipes', effect: 'white puffs rising fast and fading' },
    petals:    { glow: false, area: true,  color: '#f4a9c8', label: 'Petals',    sources: 'blossoming trees, giant blooms, a fey garden',             effect: 'petals drifting down' },
    spores:    { glow: false, area: true,  color: '#d7e38a', label: 'Spores',    sources: 'puffballs, rot, a spore cloud, a giant plant',             effect: 'motes drifting slowly upward' },
    fumes:     { glow: false, area: false, color: '#b6d46a', label: 'Fumes',     sources: 'a fouled well, a toxic vat, a bog pot, a plague pit, a poisoned trough', effect: 'a sickly green or yellow vapour curling up and spreading low' }, // point 247
    swarm:     { glow: false, area: false, color: '#2a2622', label: 'Swarm',     sources: 'a hornet or wasp nest, flies over rot or a carcass, a vermin heap, an ant mound', effect: 'tiny dark dots buzzing in a tight cloud' }, // point 247
    blood:     { glow: false, area: false, color: '#7a0e12', label: 'Blood',     sources: 'a fresh kill, a butcher\'s block, a blood basin, a dripping hook, a bleeding wound', effect: 'slow dark-red drops falling (small and slow, never a spray)' }, // point 247
    debris:    { glow: false, area: false, color: '#8a7f72', label: 'Debris',    sources: 'a cracked ceiling, a leaning wall, a loose rock heap, a sagging beam', effect: 'a few pebbles and grit trickling down now and then' }, // point 247
    haze:      { glow: false, area: true,  color: '#fff1d8', label: 'Haze',      sources: 'the air over lava, a desert at noon, a furnace, a fire pit', effect: 'a faint wavering heat shimmer over the hot spot, by day' }, // point 247
    dust:      { glow: false, area: true,  color: '#cdb89a', label: 'Dust',      sources: 'a crumbling wall or ceiling, a sand slope, a dusty road',  effect: 'grit trickling down or blowing across' },
    drips:     { glow: false, area: false, color: '#bfe3ff', label: 'Drips',     sources: 'a wet cave roof, a sewer pipe, slime',    effect: 'drops falling and splashing' },
    spray:     { glow: false, area: true,  color: '#ffffff', label: 'Spray',     sources: 'a waterfall\'s foot, surf on rocks, a fountain',            effect: 'white droplets thrown up and falling' },
    bubbles:   { glow: false, area: true,  color: '#c6f0c0', label: 'Bubbles',   sources: 'a bog, a slime pool, a cauldron, an alchemist\'s flask',   effect: 'bubbles rising and popping' },
    snow:      { glow: false, area: true,  color: '#ffffff', label: 'Snow',      sources: 'snow blown off a ledge, a drift, a snowy roof (a source in the image; falling snow is WEATHER)',            effect: 'flakes blowing off and drifting' },
    shadow:    { glow: false, area: true,  color: '#2a1838', label: 'Shadow',    sources: 'a rift, a dark altar, an eldritch growth, a cursed corpse (what seeps darkness; a binding or controlling spell is hex)', effect: 'dark wisps curling upward' },
    hex:       { glow: false, area: false, color: '#3a1a4a', label: 'Hex',       sources: 'a dark spell that binds or controls: an ensorcelment sigil, a puppeteer\'s circle, a bound thrall\'s glowing collar, a hex circle, a cursed idol', effect: 'dark purple smoke spiralling round a point, slowly drawn inward' }, // D-1103 point 248: magic for the elements
    arcs:      { glow: true,  area: false, color: '#3a5cff', label: 'Arcs',      sources: 'storm magic: storm runes, a charged coil or orb, a lightning-struck stone, a conductor rod', effect: 'small lightning arcs crackling between points' }, // point 248
    rime:      { glow: false, area: false, color: '#cdeeff', label: 'Rime',      sources: 'frost magic: frost runes, an ice relic, a frozen sigil, a cold font (plain ice is frost)', effect: 'cold blue vapour curling off, tiny ice crystals circling' }, // point 248
    sleep:     { glow: false, unlit: true, area: false, color: '#f4f6ff', label: 'Sleep',     sources: 'the head of someone asleep: a dozing guard, a sleeping beast', effect: 'Z letters floating up and fading' },
    breath:    { glow: false, area: false, color: '#ffffff', label: 'Breath',    sources: 'the mouth or nose of a sleeper, or of anyone in the cold', effect: 'a small puff, slow and regular, like breathing' },
    flock:     { glow: false, area: true,  color: '#1f1f26', label: 'Flock',     sources: 'bats under a roof, crows over a ruin, gulls by the sea',   effect: 'small dark shapes flitting about' },
  };

  // BRIGHTNESS (D-1103 point 259: "yes it should have brightness"): every source has a strength, read with it: 1 faint, 2 normal, 3
  // bright. The size box already makes a big source glow wider; the strength says how hard it glows or how thick it is, so a small
  // cursed gem at the centre of a room can blaze while a big brazier smoulders. It scales the glow's opacity and reach and the number of
  // particles (a missing strength is 2, so older reads still work).
  const STRENGTH = { 1: { label: 'faint', glow: 0.45, reach: 0.75, rate: 0.5 }, 2: { label: 'normal', glow: 1, reach: 1, rate: 1 }, 3: { label: 'bright', glow: 1.7, reach: 1.35, rate: 1.8 } };
  const strengthOf = (s) => STRENGTH[s && s.strength] || STRENGTH[2];

  const READ_PROMPT = (kind) => [
    `This image is a ${kind} from a 2D side-view fantasy game, drawn in daylight. The game adds animated particle effects on top of it, and needs to know where they come from.`,
    'A labelled grid is drawn over the image: lines every tenth of the width and height, numbered 0 to 10 from the left and from the top. Use it to place things.',
    'List every place in the image that is a clear source of one of these effects (only what is really drawn there; many images have none, and then the list is empty):',
    ...Object.entries(TYPES).map(([k, t]) => `- ${k}: ${t.sources} (${t.effect})`),
    'A living person or creature in the image always gets a slight breath source at the mouth or nose (point 238); one asleep also gets sleep at the head.',
    'For each source give: type (one of the names above), x and y (its centre) and w and h (its size), all as fractions of the image\'s width and height between 0 and 1 (5 on the grid is 0.5), color: the colour its light or particles should have, as a hex code, and strength: how strongly it glows or how thick its effect is, 1 faint (a dim ember, a faint rune, a thin wisp of smoke, a few motes), 2 normal (most sources), 3 bright (a roaring bonfire, a blazing relic or crystal that is the centre of the scene, thick billowing smoke). A point source (a torch, a lantern) is small: its box covers only the flame or the lit part. An area source (fireflies over reeds, mist in a gully, leaves under a canopy) covers that area. One source per torch or lantern, at most 12 sources.',
    'Answer with only JSON, no other text: {"sources":[{"type":"flame","x":0.42,"y":0.31,"w":0.02,"h":0.03,"color":"#ffb35c","strength":2}]}',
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

  // o.rate scales every source's particle count (the stage's graphics setting, D-1115: Low 0.35, Medium 0.7, High 1); o.max caps the live
  // particles (default 900)
  function emitters(sources, o = {}) {
    const RATE_K = o.rate ?? 1, MAX = o.max ?? 900;
    const live = []; // { s, kind, x, y, vx, vy, age, life, size, seed }
    let t = 0, n = 0;
    const src = (sources || []).filter((s) => TYPES[s.type]).map((s, i) => ({ ...s, color: s.color || TYPES[s.type].color, i, acc: 0 }));
    // area types keep a fixed population of members; point types spawn
    for (const s of src) {
      const pop = { swarm: 14, haze: 5, fireflies: 16, wisps: 4, water: 22, mist: 5, motes: 18, fungi: 7, frost: 18, rays: 3, flock: 6, lava: 6, glint: 9, flow: 14 }[s.type] || 0;
      const popN = Math.round(pop * Math.min(1.5, strengthOf(s).rate) * RATE_K);
      for (let k = 0; k < popN; k++) live.push({ s, x: s.x + (hash(k + s.i * 31) - 0.5) * s.w, y: s.y + (hash(k * 7 + s.i) - 0.5) * s.h, seed: hash(k * 13 + s.i * 3) * 100, age: 0, life: Infinity, fixed: true });
    }
    const RATE = { fumes: 2.2, swarm: 0, blood: 0.6, debris: 0.5, flame: 10, embers: 7, smoke: 2.5, leaves: 0.5, ash: 2, magic: 2, fungi: 0.6, sparks: 6, steam: 4, petals: 0.6, spores: 1.2, dust: 8, drips: 2, spray: 14, bubbles: 2, snow: 3, shadow: 2.5, hex: 5, arcs: 3, rime: 3, lava: 1, sleep: 0.7, breath: 0.45 };
    function spawn(s) {
      const r = hash(++n), r2 = hash(n * 3.1);
      const p = { s, x: s.x + (r - 0.5) * s.w, y: s.y + (r2 - 0.5) * s.h, age: 0, seed: r * 100 };
      const sizeK = Math.sqrt(strengthOf(s).reach); // a bright source's particles are a little bigger, a faint one's smaller
      if (s.type === 'flame') Object.assign(p, { y: s.y + s.h * 0.2, vx: (r2 - 0.5) * 0.004, vy: -0.03 - r * 0.02, life: 0.35 + r * 0.25, size: 0.6 + r2 * 0.6 });
      if (s.type === 'embers') Object.assign(p, { vx: (r2 - 0.5) * 0.02, vy: -0.05 - r * 0.05, life: 1.2 + r * 1.2, size: 0.4 + r2 * 0.4 });
      if (s.type === 'smoke') Object.assign(p, { y: s.y - s.h * 0.3, vx: 0.004 + (r2 - 0.5) * 0.006, vy: -0.018 - r * 0.01, life: 4 + r * 2, size: 1 });
      if (s.type === 'leaves') Object.assign(p, { y: s.y - s.h / 2, vx: 0.03 + (r2 - 0.5) * 0.04, vy: 0.08 + r * 0.05, life: 9, size: 0.8 + r2 * 0.7 });
      if (s.type === 'ash') Object.assign(p, { y: s.y - s.h / 2, vx: 0.01 + (r2 - 0.5) * 0.02, vy: 0.05 + r * 0.04, life: 9, size: 0.6 + r2 * 0.6 });
      if (s.type === 'magic') Object.assign(p, { vx: 0, vy: -0.01, life: 2 + r, size: 0.5 });
      if (s.type === 'sparks') Object.assign(p, { x: s.x, y: s.y, vx: (r - 0.5) * 0.25, vy: (r2 - 0.8) * 0.2, life: 0.25 + r * 0.25, size: 0.5 });
      if (s.type === 'steam') Object.assign(p, { y: s.y - s.h * 0.3, vx: (r2 - 0.5) * 0.01, vy: -0.06 - r * 0.03, life: 1.4 + r, size: 1 });
      if (s.type === 'petals') Object.assign(p, { y: s.y - s.h / 2, vx: 0.02 + (r2 - 0.5) * 0.03, vy: 0.05 + r * 0.03, life: 10, size: 0.7 + r2 * 0.4 });
      if (s.type === 'spores') Object.assign(p, { vx: (r2 - 0.5) * 0.008, vy: -0.01 - r * 0.01, life: 5 + r * 3, size: 0.5 });
      if (s.type === 'dust') Object.assign(p, s.w > s.h * 2 ? { vx: 0.06 + r * 0.04, vy: (r2 - 0.5) * 0.01, life: 4, size: 0.4 } : { y: s.y - s.h / 2, vx: (r2 - 0.5) * 0.004, vy: 0.08 + r * 0.06, life: 3, size: 0.35 });
      if (s.type === 'drips') Object.assign(p, { x: s.x + (r - 0.5) * s.w, y: s.y, vx: 0, vy: 0.25, life: 0.6 + r * 0.3, size: 0.4 });
      if (s.type === 'spray') Object.assign(p, { y: s.y + s.h * 0.3, vx: (r2 - 0.5) * 0.08, vy: -0.08 - r * 0.08, life: 0.9, size: 0.5, g: 0.25 });
      if (s.type === 'bubbles') Object.assign(p, { vx: 0, vy: -0.015 - r * 0.01, life: 1.2 + r, size: 0.4 + r2 * 0.5 });
      if (s.type === 'snow') Object.assign(p, { vx: 0.05 + r2 * 0.04, vy: 0.03 + r * 0.03, life: 6, size: 0.4 + r2 * 0.4 });
      if (s.type === 'shadow') Object.assign(p, { vx: (r2 - 0.5) * 0.01, vy: -0.025 - r * 0.015, life: 2.5 + r, size: 1 });
      if (s.type === 'sleep') Object.assign(p, { x: s.x, y: s.y - s.h * 0.4, vx: -0.03, vy: -0.08, life: 2.6, size: 0.8 + r * 0.4 });
      if (s.type === 'breath') Object.assign(p, { x: s.x, y: s.y, vx: -0.02, vy: -0.006, life: 1.6, size: 1 });
      if (s.type === 'lava') Object.assign(p, { y: s.y + s.h * 0.2, vx: 0, vy: -0.02, life: 0.8 + r * 0.6, size: 0.6 + r2 * 0.6 });
      if (s.type === 'fumes') Object.assign(p, { y: s.y + s.h * 0.2, vx: (r2 - 0.5) * 0.012, vy: -0.012 - r * 0.008, life: 3 + r * 2, size: 1 });
      if (s.type === 'blood') Object.assign(p, { x: s.x + (r - 0.5) * s.w * 0.6, y: s.y + s.h * 0.3, vx: 0, vy: 0.12, life: 0.7 + r * 0.3, size: 0.4 });
      if (s.type === 'debris') Object.assign(p, { x: s.x + (r - 0.5) * s.w, y: s.y, vx: (r2 - 0.5) * 0.01, vy: 0.05, life: 1.2, size: 0.3 + r2 * 0.5, g: 0.5 });
      if (s.type === 'hex') { const a = r * 6.283; Object.assign(p, { x: s.x, y: s.y, a, rad: 0.5 + r2 * 0.5, life: 2.4 + r, size: 1 }); }
      if (s.type === 'arcs') Object.assign(p, { x: s.x + (r - 0.5) * s.w, y: s.y + (r2 - 0.5) * s.h, x2: s.x + (hash(n * 5.7) - 0.5) * s.w, y2: s.y + (hash(n * 9.3) - 0.5) * s.h, life: 0.12 + r * 0.1, size: 1 });
      if (s.type === 'rime') Object.assign(p, r < 0.5 ? { vx: (r2 - 0.5) * 0.008, vy: -0.008, life: 3 + r * 2, size: 1, vap: true } : { x: s.x, y: s.y, a: r2 * 6.283, rad: 0.6 + r * 0.6, life: 2.5, size: 0.4 });
      if (s.type === 'fungi') Object.assign(p, { vx: (r2 - 0.5) * 0.006, vy: -0.008 - r * 0.006, life: 3 + r * 2, size: 0.4 });
      if (p.size) p.size *= sizeK;
      live.push(p);
    }
    return {
      sources: src,
      step(dt) {
        t += dt;
        for (const s of src) { const r = RATE[s.type]; if (!r) continue; s.acc += dt * r * RATE_K * strengthOf(s).rate * (s.type === 'flame' ? 1 : Math.max(1, Math.sqrt((s.w * s.h) / 0.004))); while (s.acc > 1) { s.acc--; spawn(s); } }
        for (let i = live.length - 1; i >= 0; i--) {
          const p = live[i]; p.age += dt;
          if (p.fixed) continue;
          if (p.s.type === 'leaves') p.vx += Math.sin(t * 2 + p.seed) * 0.0004;
          if (p.g) p.vy += p.g * dt;
          p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
          if (p.age > p.life) live.splice(i, 1);
        }
        if (live.length > MAX) live.splice(0, live.length - MAX);
      },
      // box: where the image is drawn on ctx { x, y, w, h } in canvas pixels; env.dark 0..1
      draw(ctx, box, env = {}) {
        const dark = env.dark ?? 0, X = (fx) => box.x + fx * box.w, Y = (fy) => box.y + fy * box.h, U = box.h / 100; // U: 1% of the image height
        ctx.save();
        // 1. the steady glows under everything (additive)
        ctx.globalCompositeOperation = 'lighter';
        for (const s of src) {
          const T = TYPES[s.type]; if (!T.glow || s.type === 'fungi' || s.noHalo) continue; // noHalo: particles only (an item glow's emitter, whose light is the item glow itself)
          const flick = s.type === 'flame' ? 0.85 + 0.15 * Math.sin(t * 17 + s.i) * Math.sin(t * 7.3 + s.i * 2) : s.type === 'magic' || s.type === 'fungi' ? 0.75 + 0.25 * Math.sin(t * 1.6 + s.i) : 1;
          const a = ({ flame: 0.25 + 0.75 * dark, embers: 0.15 + 0.6 * dark, window: 0.9 * dark, magic: 0.3 + 0.6 * dark, fungi: 0.15 + 0.75 * dark, lava: (0.45 + 0.55 * dark) * (0.8 + 0.2 * Math.sin(t * 1.1 + s.i)), sparks: 0.15 + 0.4 * dark, arcs: (0.2 + 0.45 * dark) * (0.6 + 0.4 * Math.abs(Math.sin(t * 9 + s.i))) }[s.type] ?? 0) * flick;
          const S = strengthOf(s), aS = a * S.glow;
          if (aS <= 0.01) continue;
          // the light hugs the source's own shape: an ellipse over its box, reaching past it by its size times k (a torch lights well
          // past its flame) but by at most a tenth of the image, so a long or big source (a sword painted in flames, half the sprite
          // tall; a bonfire) does not flood the scene (E-0399: one flaming sword's glow was one and a half figures wide)
          const k = s.type === 'window' ? 1.2 : T.area ? 0.75 : 3.2, ext = (d) => Math.min(d * k, d + 0.1 * box.h) + 4 * U * (s.type === 'flame' ? 1 : 0.5);
          const Rx = ext(s.w * box.w) * S.reach, Ry = ext(s.h * box.h) * S.reach, sp = glowSprite(s.color);
          ctx.globalAlpha = Math.min(1, aS);
          if (sp) ctx.drawImage(sp, X(s.x) - Rx, Y(s.y) - Ry, Rx * 2, Ry * 2);
          if (aS > 1 && sp) { ctx.globalAlpha = Math.min(1, aS - 1); ctx.drawImage(sp, X(s.x) - Rx * 0.6, Y(s.y) - Ry * 0.6, Rx * 1.2, Ry * 1.2); } // a bright source's hot core
        }
        // 2. the particles
        for (const p of live) {
          const s0 = p.s, k = s0.type, T = TYPES[k], x = X(p.x), y = Y(p.y), s = T.glow || T.unlit ? s0 : { ...s0, color: lit(s0.color, dark) }; // unlit: a readable cue (sleep), never dimmed by the hour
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
          else if (k === 'sparks') { ctx.globalAlpha = life; ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = U * 0.35; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (p.vx || 0) * box.w * 0.12, y - (p.vy || 0) * box.h * 0.12); ctx.stroke(); }
          else if (k === 'lava') { if (p.fixed) continue; ctx.globalAlpha = life * 0.8; const sp = glowSprite(s.color), r = U * 2 * p.size; if (sp) ctx.drawImage(sp, x - r, y - r, r * 2, r * 2); }
          else if (k === 'rays') { if (!p.fixed) continue; const a = (0.18 + 0.1 * Math.sin(t * 0.5 + p.seed)) * (0.5 + 0.5 * Math.max(1 - dark, dark * 0.8)); const bx = X(s.x - s.w / 2) + (p.seed % 1) * s.w * box.w, top = Y(s.y - s.h / 2), bot = Y(s.y + s.h / 2), wd = s.w * box.w * 0.18;
            const gr = ctx.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, rgba(s.color, a)); gr.addColorStop(1, rgba(s.color, 0)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx + wd, top); ctx.lineTo(bx + wd * 2.2, bot); ctx.lineTo(bx + wd * 1.2, bot); ctx.fill(); }
          else if (k === 'fumes') { ctx.globalAlpha = 0.22 * life; ctx.fillStyle = rgba(s.color, 1); const r = U * (1 + (1 - life) * 3.5); ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 0.9 + p.seed) * U, y, r * 1.5, r, 0, 0, 7); ctx.fill(); }
          else if (k === 'swarm') { const jx = x + Math.sin(t * 7 + p.seed * 3) * s.w * box.w * 0.5 + Math.sin(t * 13 + p.seed) * U * 0.6, jy = y + Math.cos(t * 6 + p.seed * 5) * s.h * box.h * 0.5; ctx.globalAlpha = 0.85; ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(jx, jy, U * 0.35, U * 0.35); }
          else if (k === 'blood') { ctx.globalAlpha = 0.9; ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.ellipse(x, y, U * 0.35, U * 0.6, 0, 0, 7); ctx.fill(); }
          else if (k === 'debris') { ctx.globalAlpha = Math.min(1, life * 3) * 0.9; ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(x, y, U * 0.6 * p.size, U * 0.5 * p.size); }
          else if (k === 'haze') { const a = (1 - dark) * 0.07 * (0.6 + 0.4 * Math.sin(t * 1.7 + p.seed)); if (a < 0.01) continue; ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); const jx = x + Math.sin(t * 2.3 + p.seed * 2) * U * 1.2; ctx.beginPath(); ctx.ellipse(jx, y + Math.sin(t * 0.8 + p.seed) * U, s.w * box.w * 0.18, U * 0.6, 0, 0, 7); ctx.fill(); }
          else if (k === 'glint') { const b = Math.max(0, Math.sin(t * 1.3 + p.seed * 5)); const a = Math.pow(b, 8) * (0.95 - 0.45 * dark); if (a < 0.03) continue; ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); const r = U * 1.6 * (0.6 + 0.4 * b);
            ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.18, y - r * 0.18); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.18, y + r * 0.18); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.18, y + r * 0.18); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.18, y - r * 0.18); ctx.fill(); }
          else if (k === 'frost') { const b = Math.max(0, Math.sin(t * 1.7 + p.seed * 4)); const a = Math.pow(b, 5) * 0.95; if (a < 0.03) continue; ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(x - U * 1.4, y - U * 0.15, U * 2.8, U * 0.3); ctx.fillRect(x - U * 0.15, y - U * 1.4, U * 0.3, U * 2.8); }
          else if (k === 'steam' || k === 'shadow') { ctx.globalAlpha = (k === 'steam' ? 0.3 : 0.35) * life; ctx.fillStyle = rgba(s.color, 1); const r = U * (1 + (1 - life) * (k === 'steam' ? 3 : 2)); ctx.beginPath(); ctx.arc(x + (k === 'shadow' ? Math.sin(t * 2 + p.seed) * U : 0), y, r, 0, 7); ctx.fill(); }
          else if (k === 'petals') { ctx.globalAlpha = Math.min(1, life * 3) * 0.9; ctx.fillStyle = rgba(s.color, 1); ctx.save(); ctx.translate(x + Math.sin(t * 1.3 + p.seed) * U, y); ctx.rotate(t * 2 + p.seed); ctx.beginPath(); ctx.ellipse(0, 0, U * 1.4 * p.size, U * 0.8 * p.size, 0, 0, 7); ctx.fill(); ctx.restore(); }
          else if (k === 'spores' || k === 'dust' || k === 'snow') { ctx.globalAlpha = Math.min(1, life * 2) * (k === 'dust' ? 0.6 : 0.85); ctx.fillStyle = rgba(s.color, 1); const r = U * (k === 'snow' ? 0.5 : 0.5) * (p.size + 0.5); ctx.beginPath(); ctx.arc(x + (k === 'snow' ? Math.sin(t * 1.5 + p.seed) * U * 0.8 : 0), y, r, 0, 7); ctx.fill(); }
          else if (k === 'drips') { ctx.globalAlpha = 0.9; ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.ellipse(x, y, U * 0.45, U * 0.8, 0, 0, 7); ctx.fill(); }
          else if (k === 'spray') { ctx.globalAlpha = life * 0.85; ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.arc(x, y, U * 0.6, 0, 7); ctx.fill(); }
          else if (k === 'bubbles') { ctx.globalAlpha = life < 0.12 ? life * 6 : 0.75; ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = U * 0.3; ctx.beginPath(); ctx.arc(x, y, U * 1.4 * p.size * (life < 0.12 ? 1.6 : 1), 0, 7); ctx.stroke(); }
          else if (k === 'flock') { const jx = x + Math.sin(t * 0.6 + p.seed) * s.w * box.w * 0.45, jy = y + Math.sin(t * 1.1 + p.seed * 3) * s.h * box.h * 0.35, f = Math.sin(t * 12 + p.seed * 9) * U * 0.5;
            ctx.globalAlpha = 0.9; ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = U * 0.45; ctx.beginPath(); ctx.moveTo(jx - U * 2.4, jy - f * 2.4); ctx.lineTo(jx, jy); ctx.lineTo(jx + U * 2.4, jy - f * 2.4); ctx.stroke(); }
          else if (k === 'sleep') { const age = 1 - life; ctx.globalAlpha = Math.min(1, life * 2.5) * 0.95; ctx.fillStyle = rgba(s.color, 1); ctx.strokeStyle = 'rgba(30,34,60,.6)'; ctx.lineWidth = U * 0.6;
            ctx.font = `800 ${Math.round(U * (5 + age * 6) * p.size)}px system-ui, sans-serif`; const zx = x + Math.sin(t * 2 + p.seed) * U * 0.8; ctx.strokeText('z', zx, y); ctx.fillText('z', zx, y); }
          else if (k === 'breath') { const age = 1 - life; ctx.globalAlpha = 0.45 * life; ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.arc(x, y, U * (0.6 + age * 1.6), 0, 7); ctx.fill(); }
          else if (k === 'hex') { const f = 1 - life, ang = p.a + f * 5, rr = p.rad * (1 - f) * Math.max(s.w * box.w, s.h * box.h) * 0.9 + U; ctx.globalAlpha = 0.4 * Math.min(1, life * 2) * Math.min(1, f * 4); ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.arc(X(s.x) + Math.cos(ang) * rr, Y(s.y) + Math.sin(ang) * rr * 0.6, U * (0.8 + life * 1.4), 0, 7); ctx.fill(); }
          else if (k === 'arcs') { ctx.globalAlpha = 0.6 + 0.4 * life * (0.5 + 0.5 * dark); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = U * 0.3; const x2 = X(p.x2), y2 = Y(p.y2); ctx.beginPath(); ctx.moveTo(x, y); for (let j = 1; j < 5; j++) { const q = j / 5; ctx.lineTo(x + (x2 - x) * q + (hash(p.seed + j) - 0.5) * U * 2.5, y + (y2 - y) * q + (hash(p.seed * 2 + j) - 0.5) * U * 2.5); } ctx.lineTo(x2, y2); ctx.stroke(); }
          else if (k === 'rime') { if (p.vap) { ctx.globalAlpha = 0.25 * life; ctx.fillStyle = rgba(s.color, 1); ctx.beginPath(); ctx.arc(x + Math.sin(t + p.seed) * U, y, U * (1 + (1 - life) * 2.5), 0, 7); ctx.fill(); } else { const ang = p.a + t * 1.2, rr = p.rad * Math.max(s.w * box.w, s.h * box.h) * 0.7 + U; const cx = X(s.x) + Math.cos(ang) * rr, cy = Y(s.y) + Math.sin(ang) * rr * 0.5; ctx.globalAlpha = 0.9 * Math.min(1, life * 2); ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(cx - U * 0.6, cy - U * 0.1, U * 1.2, U * 0.2); ctx.fillRect(cx - U * 0.1, cy - U * 0.6, U * 0.2, U * 1.2); } }
          else if (k === 'flow') { const dir = s.w >= s.h, span = dir ? s.w : s.h, ph = ((t * 0.12 + p.seed) % 1); const fx = dir ? s.x - s.w / 2 + ph * s.w : p.x, fy = dir ? p.y : s.y - s.h / 2 + ph * s.h; const a = Math.sin(ph * 3.1416) * 0.55 * (1 - 0.4 * dark); ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); const L = U * 3; if (dir) ctx.fillRect(X(fx) - L / 2, Y(fy) - U * 0.12, L, U * 0.24); else ctx.fillRect(X(fx) - U * 0.15, Y(fy) - L / 2, U * 0.3, L); }
          else if (k === 'water') { const b = Math.max(0, Math.sin(t * 3 + p.seed * 5)); const a = Math.pow(b, 4) * (1 - 0.4 * dark); if (a < 0.03) continue; ctx.globalAlpha = a; ctx.fillStyle = rgba(s.color, 1); ctx.fillRect(x - U * 0.8, y - U * 0.1, U * 1.6, U * 0.2); ctx.fillRect(x - U * 0.1, y - U * 0.5, U * 0.2, U * 1); }
        }
        ctx.restore();
      },
    };
  }

  // THE ITEM GLOW (D-1103 points 257-259): an enchanted or element-converted weapon, tool or focus glows on its glowing part only (the
  // blade, the axe or hammer head, the spearhead or the trident's prongs, the orb; never the handle, the shaft, the hilt or the hand:
  // "the axe ones look really weird because the handle also glows"). The sprite read (tools/fx-read.py) gives that part per frame as
  // circles [x, y, r] in the frame's px (an axe: one big circle on the head; a sword: a row of dots along the blade), and the glow is
  // the sprite's own pixels inside the circles. Two looks, for the designer to pick (point 258: "they glow either: AROUND the swords
  // (like aura but only on the sword), or if thats hard just make the blade have effects"):
  //   aura: those pixels in the colour, thickened and blurred, with the part's own pixels cut out: the light hangs around the
  //         blade only and the blade keeps its own painted look (E-0399: drawn additively over the blade, a sword already painted in
  //         flames, the inquisitor's and the demon's, went blinding white; drawn behind the sprite, a blade across the body was hidden);
  //   lit:  those pixels recoloured in the colour (the 'color' blend keeps each pixel's own lightness, so painted fire cannot blow
  //         out), with a soft shimmer running along the blade from the grip side to the end;
  //   both: the two together.
  // The element's particles rise from inside the circles (pointInCircles). The strength (faint, normal, bright) scales it like a source.
  // ctx is set so that the frame draws at (0, 0, W, H); draw it right after the sprite.
  const ITEM_GLOW_LOOKS = { aura: 'an aura around the glowing part only', lit: 'the glowing part itself lit, a shimmer running along it', both: 'the aura and the lit part together' };
  // The halo, the part and the lit part do not change while a frame shows: they are made once per (frame, circles, colour, strength) and
  // cached (D-1115: built every frame, the blur filters and the 'color' blend cost 10-30 ms a frame on a software canvas); a frame only
  // draws them with the pulse's alpha, plus the shimmer.
  const glowStore = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  let gS = null;
  function glowParts(img, W, H, circles, color, S) {
    const key = `${W}x${H}|${color}|${S.reach}|${circles.map((c) => c.map((v) => Math.round(v)).join(',')).join(';')}`;
    let per = glowStore && glowStore.get(img); if (!per) { per = new Map(); if (glowStore) glowStore.set(img, per); }
    const hit = per.get(key); if (hit) return hit;
    const pad = Math.ceil(0.2 * H), cw = Math.ceil(W + 2 * pad), ch = Math.ceil(H + 2 * pad), mk = () => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c; };
    const gA = mk(), m = gA.getContext('2d');
    // the glowing part: the sprite's own pixels inside the circles, filled with the colour
    // each circle soft-edged (full to 70% of its radius, fading out by 125%), so the glow fades toward the hilt or the handle instead
    // of stopping in a hard line where a circle ends across the blade (the designer: "the circle somehow has a wierd cut on the base")
    m.translate(pad, pad);
    for (const [x, y, r] of circles) { const gr = m.createRadialGradient(x, y, 0, x, y, r * 1.25); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.56, '#ffffff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = gr; m.fillRect(x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5); }
    // a row of dots is one line: neighbouring circles are joined (only the sprite's own pixels between them light up)
    m.strokeStyle = '#ffffff'; m.lineCap = 'round';
    for (let i = 1; i < circles.length; i++) { const [xa, ya, ra] = circles[i - 1], [xb, yb, rb] = circles[i]; if (Math.hypot(xb - xa, yb - ya) > 4 * Math.max(ra, rb)) continue; m.lineWidth = 2 * Math.min(ra, rb); m.beginPath(); m.moveTo(xa, ya); m.lineTo(xb, yb); m.stroke(); } m.globalCompositeOperation = 'destination-in'; m.drawImage(img, 0, 0, W, H);
    m.globalCompositeOperation = 'source-in'; m.fillStyle = color; m.fillRect(-pad, -pad, W + 2 * pad, H + 2 * pad);
    // the halo: the part thickened a little and blurred (a tight rim, so a thin blade's or prong's light shows, and a wide soft
    // glow), then the part's own pixels cut out of it, so the light falls AROUND the part, over whatever is behind it (a leg, a
    // cape), and never brightens the part itself (E-0399: drawn over the blade, a sword already painted in flames blew out white;
    // drawn behind the sprite, a sword crossing the body was hidden by it)
    const gB = mk(), g = gB.getContext('2d'), d = 0.012 * H * S.reach;
    g.filter = `blur(${(0.014 * H).toFixed(1)}px)`;
    for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; g.drawImage(gA, Math.cos(an) * d, Math.sin(an) * d); }
    g.filter = `blur(${(0.05 * H * S.reach).toFixed(1)}px)`; g.globalAlpha = 0.8; g.drawImage(gA, 0, 0); g.drawImage(gA, 0, 0);
    g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(gA, 0, 0);
    // the lit part: the sprite's own part recoloured by the 'color' blend (each pixel keeps its lightness, so painted fire cannot
    // blow out), cut to the part's soft mask; drawn over the sprite at the pulse's alpha
    const gL = mk(), l = gL.getContext('2d');
    l.drawImage(img, pad, pad, W, H); l.globalCompositeOperation = 'color'; l.drawImage(gA, 0, 0); l.globalCompositeOperation = 'destination-in'; l.drawImage(gA, 0, 0);
    const out = { part: gA, halo: gB, lit: gL, pad };
    if (per.size > 24) per.clear();
    per.set(key, out); return out;
  }
  function itemGlow(ctx, img, W, H, circles, color, o = {}) {
    if (!circles || !circles.length || typeof document === 'undefined') return;
    const look = o.look || 'aura', t = o.t || 0, S = strengthOf(o), A = (o.a ?? 1) * S.glow;
    const { part, halo, lit, pad } = glowParts(img, W, H, circles, color, S);
    const pul = 0.85 + 0.15 * Math.sin(t * 2.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (look === 'aura' || look === 'both') {
      ctx.globalAlpha = Math.min(1, A * pul); ctx.drawImage(halo, -pad, -pad);
      if (A * pul > 1) { ctx.globalAlpha = Math.min(1, A * pul - 1); ctx.drawImage(halo, -pad, -pad); }
      if (look === 'aura') { ctx.globalAlpha = Math.min(1, 0.12 * A * pul); ctx.drawImage(part, -pad, -pad); } // a faint tint, so the blade belongs to its light
    }
    if (look === 'lit' || look === 'both') {
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, (look === 'both' ? 0.5 : 0.75) * A * pul); ctx.drawImage(lit, -pad, -pad);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, 0.12 * A * pul); ctx.drawImage(part, -pad, -pad);
      // the shimmer: a bright band sweeping along the part, from the grip side (o.from) to the end (o.to)
      if (!gS) gS = document.createElement('canvas');
      if (gS.width < part.width) gS.width = part.width; if (gS.height < part.height) gS.height = part.height;
      const g = gS.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, gS.width, gS.height);
      const c0 = circles[0], c1 = circles[circles.length - 1];
      const [x0, y0] = o.from || (circles.length > 1 ? c0 : [c0[0] - c0[2], c0[1]]), [x1, y1] = o.to || (circles.length > 1 ? c1 : [c0[0] + c0[2], c0[1]]);
      const ph = ((t * 0.6) % 1.4) - 0.2, gr = g.createLinearGradient(x0 + pad, y0 + pad, x1 + pad, y1 + pad), cl = (v) => Math.max(0, Math.min(1, v));
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(cl(ph - 0.18), 'rgba(255,255,255,0)'); gr.addColorStop(cl(ph), 'rgba(255,255,255,0.95)'); gr.addColorStop(cl(ph + 0.18), 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, part.width, part.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(part, 0, 0);
      ctx.globalAlpha = Math.min(1, 0.45 * A); ctx.drawImage(gS, 0, 0, part.width, part.height, -pad, -pad, part.width, part.height);
    }
    ctx.restore();
  }
  // a random point inside the circles, a bigger circle picked more often: where the glow's particles start
  function pointInCircles(circles, r1 = Math.random(), r2 = Math.random(), r3 = Math.random()) {
    const tot = circles.reduce((a, c) => a + c[2] * c[2], 0); let u = r1 * tot, c = circles[0];
    for (const q of circles) { u -= q[2] * q[2]; if (u <= 0) { c = q; break; } }
    const a = r2 * 6.283, d = Math.sqrt(r3) * c[2] * 0.8; return [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
  }

  // the quest's weather (points 192, 247-249): code-drawn by the stage, never read by the vision model. Today's stand-ins live in the
  // slice page's stage (rain, fog). A QUEST HAS ONE WEATHER (point 248: "a quest should get ONE weather. a weather can have
  // indoor/outdoor effects. clear is one weather"), the one weather over the whole location (point 249: for quest mods "we probably
  // want to make a \"global weather\" on taht location"). Every room is outdoor, sheltered or indoor (rooms[].cover in the LOCATION
  // file; point 249: "classify locations to outdoors, indoors, and sheltered. the drips etc is for sheltered. indoors should not have
  // the rain, just the outdoors (magenta thing)"), and each kind says what it does under each cover: outdoor over the whole scene;
  // sheltered (a roof or rock that lets the weather in: a holed roof, a cave mouth, a porch) the drips and what blows in; indoor the
  // weather only through the windows and openings (the keyed sky layer), plus what hangs in a room's own air (gloom, dust, smoke).
  // Each kind lists the location types it comes on (point 247); clear is a kind like the others, on every type.
  const ALL = ['Wilderness', 'Mountains / Frozen North', 'Caves / Undercity', 'Waterside', 'Wastes', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum', 'Otherworld'];
  const SKY = 'only through the windows (the sky layer)';
  const WEATHER = {
    clear:     { label: 'Clear',     outdoor: 'nothing added', sheltered: 'nothing added', indoor: 'nothing added', where: ALL },
    rain:      { label: 'Rain',      outdoor: 'slanted streaks over the scene, a darker grade', sheltered: 'drips from the roof, rain falling past the openings, a cool grade', indoor: SKY, where: ['Wilderness', 'Waterside', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum', 'Caves / Undercity'] },
    storm:     { label: 'Storm',     outdoor: 'heavy rain with lightning flashes on the sky layer', sheltered: 'drips from the roof, lightning flashes lighting the room, a darker grade', indoor: SKY + ', lightning flashing in', where: ['Wilderness', 'Mountains / Frozen North', 'Waterside', 'Ruins', 'Settlement', 'Stronghold'] },
    snowfall:  { label: 'Snowfall',  outdoor: 'flakes drifting down over the scene, a cold grade', sheltered: 'flakes blowing in at the openings, every breath showing, a cold grade', indoor: SKY + ', a cold grade', where: ['Mountains / Frozen North', 'Wilderness', 'Settlement', 'Stronghold', 'Ruins'] },
    fog:       { label: 'Fog',       outdoor: 'a pale veil, thicker toward the back', sheltered: 'mist drifting in low along the ground', indoor: SKY, where: ['Wilderness', 'Waterside', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum', 'Mountains / Frozen North', 'Otherworld'] },
    sandstorm: { label: 'Sandstorm', outdoor: 'blown sand streaming sideways, an ochre grade', sheltered: 'sand blowing in, dust in the air, an ochre grade', indoor: SKY + ', an ochre grade', where: ['Wastes'] },
    ashfall:   { label: 'Ashfall',   outdoor: 'grey ash drifting down, a smoky grade', sheltered: 'ash sifting in from above, a smoky grade', indoor: SKY + ', a smoky grade', where: ['Wastes', 'Otherworld'] },
    gloom:     { label: 'Gloom',     outdoor: 'a dark mist creeping low over the ground, a darker grade', sheltered: 'ominous dark smoke creeping along the floor, a darker grade', indoor: 'ominous dark smoke creeping along the floor, a darker grade', where: ['Caves / Undercity', 'Ruins', 'Stronghold', 'Sanctum', 'Otherworld', 'Settlement'] }, // point 248: "ominous smokes"
    dusty:     { label: 'Dust',      outdoor: 'dust blowing low across the ground, a dry grade', sheltered: 'dust drifting in, catching the light, a dry grade', indoor: 'dust hanging in the air, catching any light, a dry grade', where: ['Ruins', 'Wastes', 'Settlement', 'Stronghold', 'Sanctum', 'Caves / Undercity', 'Mountains / Frozen North'] },
    smoky:     { label: 'Smoke',     outdoor: 'smoke from fires nearby drifting across the sky, a warm grade', sheltered: 'smoke hanging under the roof, a warm grade', indoor: 'hearth or torch smoke hanging under the ceiling, a warm grade', where: ['Settlement', 'Stronghold', 'Wilderness', 'Mountains / Frozen North', 'Wastes', 'Waterside', 'Caves / Undercity'] },
    cold:      { label: 'Cold snap', outdoor: 'rime glinting on everything, every breath showing, a cold grade', sheltered: 'frost creeping on the edges, every breath showing, a cold grade', indoor: 'every breath showing, a cold grade', where: ['Mountains / Frozen North', 'Wilderness', 'Ruins', 'Settlement', 'Stronghold', 'Otherworld'] },
  };
  const COVERS = ['outdoor', 'sheltered', 'indoor'];
  for (const w of Object.values(WEATHER)) w.where = w.where.filter((t) => ALL.includes(t));
  // the weather a location type allows
  const weatherFor = (locationType) => Object.keys(WEATHER).filter((k) => WEATHER[k].where.includes(locationType));
  // ONE weather a quest, dealt AT RANDOM (point 247: "weather should be random yea? to make the same place varies"; point 192): one of
  // the location type's kinds, evenly, clear among them. rand: the quest's seeded 0..1. Each room then shows the part for its cover.
  // A quest mod can set the weather (point 248: "when we add quest mods, it can affect the \"weather\". for example, an AMBUSH mod can
  // guarntee smoky"): its kind, when given, wins over the deal.
  const dealWeather = (locationType, rand, modWeather = null) => { if (modWeather && WEATHER[modWeather]) return modWeather; const k = weatherFor(locationType); return k[Math.min(k.length - 1, Math.floor(rand * k.length))]; };
  const Particles = { TYPES, WEATHER, COVERS, weatherFor, dealWeather, READ_PROMPT, STRENGTH, emitters, ITEM_GLOW_LOOKS, itemGlow, pointInCircles };
  if (typeof module !== 'undefined' && module.exports) module.exports = Particles;
  root.Particles = Particles;
})(typeof window !== 'undefined' ? window : globalThis);
