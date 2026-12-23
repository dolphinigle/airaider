// E-0636 mock: a small made-up company that runs week after week, so the end-of-week screen has real causes to show.
// Not the game's rules or numbers (the engine is not used); only names, faces and icons are the game's.
(function (root) {
const WP = [
  { id: 'farm', n: 'Farm', good: 'grain', out: 8.4, skill: 'nature', cap: 72 },
  { id: 'kitchen', n: 'Kitchen', good: 'bread', out: 7.9, inp: ['grain', 1], skill: 'cooking', cap: 42 },
  { id: 'brewery', n: 'Brewery', good: 'beer', out: 5, inp: ['grain', 0.5], skill: 'alchemy', cap: 28 },
  { id: 'lodge', n: "Hunter's Lodge", good: 'hides', out: 2.7, skill: 'survival', cap: 15 },
  { id: 'tailor', n: 'Tailor', good: 'boots', out: 1.75, inp: ['hides', 1.5], skill: 'tailoring', cap: 10 },
  { id: 'mine', n: 'Mine', good: 'ore', out: 4.4, skill: 'mining', cap: 24 },
  { id: 'smithy', n: 'Smithy', good: 'iron tools', out: 2.1, inp: ['ore', 2], skill: 'smithing', cap: 12 },
  { id: 'lab', n: 'Alchemy Lab', good: 'soap', out: 4.3, skill: 'alchemy', cap: 14 },
  { id: 'yard', n: 'Work Yard', good: 'wood', out: 5.3, skill: 'crafting', cap: 30 },
  { id: 'atelier', n: 'Atelier', good: null, out: 2.4, skill: 'artistry' },
];
const U = (n, race, skill, lvl, star, job, thrall) => ({ n, id: n.toLowerCase(), race, skill, lvl, star, job, thrall: !!thrall });
const UNITS = () => [
  U('Nia', 'elf-woman', 'elemental-magic', 8, 4, 'quest'), U('Torv', 'wolfkin-man', 'polearm', 7, 2.5, 'quest'), U('Sigrid', 'northerner-woman', 'weapon-and-shield', 8, 3, 'quest'),
  U('Ama', 'southerner-woman', 'nature', 7, 2, 'farm'), U('Garrow', 'northerner-man', 'nature', 5, 1, 'farm'), U('Tova', 'easterner-woman', 'nature', 4, 1.5, 'farm'),
  U('Dagna', 'westerner-woman', 'cooking', 4, 2, 'kitchen', 1), U('Halla', 'northerner-woman', 'cooking', 5, 1, 'kitchen'),
  U('Brann', 'orc-man', 'alchemy', 5, 1.5, 'brewery'), U('Iska', 'catkin-woman', 'alchemy', 4, 2, 'brewery', 1),
  U('Sten', 'northerner-man', 'survival', 7, 3, 'lodge'), U('Rusk', 'wolfkin-man', 'survival', 8, 2, 'lodge'),
  U('Odo', 'westerner-man', 'tailoring', 6, 3, 'tailor'), U('Lene', 'westerner-woman', 'tailoring', 4, 1, 'tailor'),
  U('Kell', 'southerner-man', 'mining', 6, 1, 'mine'), U('Vosk', 'dragonkin-man', 'mining', 5, 2, 'mine', 1),
  U('Hesk', 'orc-man', 'smithing', 6, 1.5, 'smithy'), U('Marro', 'southerner-man', 'smithing', 4, 1, 'smithy'),
  U('Mira', 'easterner-woman', 'alchemy', 7, 2.5, 'lab'),
  U('Bram', 'westerner-man', 'crafting', 6, 1, 'yard'), U('Corr', 'catkin-man', 'crafting', 4, 1, 'yard', 1),
  U('Pell', 'elf-man', 'artistry', 5, 3, 'atelier'), U('Ysolde', 'elf-woman', 'artistry', 6, 2, 'atelier'),
  Object.assign(U('Wenna', 'southerner-woman', 'crafting', 3, 1, 'lesson'), { lesson: 1 }), Object.assign(U('Fenn', 'elf-man', 'nature', 3, 1.5, 'lesson'), { lesson: 5 }),
];
const LATER = [['Edda', 'northerner-woman', 'mining', 4, 3], ['Joss', 'westerner-man', 'cooking', 3, 1], ['Suri', 'easterner-woman', 'artistry', 5, 2], ['Drox', 'dragonkin-man', 'smithing', 5, 2],
  ['Lio', 'catkin-man', 'survival', 4, 1.5], ['Orla', 'orc-woman', 'nature', 4, 1], ['Kenji', 'easterner-man', 'tailoring', 5, 2.5], ['Zara', 'southerner-woman', 'alchemy', 4, 2]];
const NEED = { bread: { each: 0.6, morale: 2 }, beer: { each: 0.39, morale: 1 }, boots: { each: 0.14, morale: 1 }, soap: { each: 0.19, morale: 1 }, wood: { flat: 10 }, 'iron tools': { flat: 4 } };
const UPG = [['soap', 'The new Bathhouse tubs use more', 1.2], ['wood', 'The bigger kitchen fires burn more', 2], ['iron tools', 'The new workbenches wear out more', 0.8], ['beer', 'The Tavern opens every night now', 2], ['boots', 'The Watchtower patrols wear out more', 0.7]];
const SEASON = ['Winter', 'Spring', 'Summer', 'Autumn'];
const season = w => SEASON[Math.floor((w - 1) / 4) % 4];
const r1 = x => Math.round(x * 10) / 10, sum = a => a.reduce((x, y) => x + y, 0);

// The thrall company: the same workplaces, the thralls' own goods, Thrall masters, a Handler and captives (docs/design/captives.md, base.md "Terror").
const SWAP = { bread: 'gruel', boots: 'rags', soap: 'lye' }, sw = g => SWAP[g] || g, swk = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [sw(k), v]));
const THRALLS = () => [
  U('Rurik', 'northerner-man', 'weapon-and-shield', 8, 3, 'quest'), U('Kaya', 'catkin-woman', 'polearm', 7, 2.5, 'quest'), U('Ember', 'dragonkin-woman', 'elemental-magic', 8, 4, 'quest'),
  U('Grusk', 'orc-man', 'intimidation', 7, 2, 'master'), U('Yrsa', 'wolfkin-woman', 'intimidation', 7, 2.5, 'master'), U('Taro', 'easterner-man', 'intimidation', 6, 1.5, 'master'), U('Selene', 'elf-woman', 'intimidation', 7, 3, 'hall'),
  U('Olek', 'westerner-man', 'nature', 6, 2, 'farm', 1), U('Bera', 'orc-woman', 'nature', 5, 1, 'farm', 1), U('Finn', 'catkin-man', 'nature', 4, 1.5, 'farm', 1),
  U('Dagna', 'westerner-woman', 'cooking', 5, 2, 'kitchen', 1), U('Mako', 'southerner-man', 'cooking', 4, 1, 'kitchen', 1),
  U('Iska', 'catkin-woman', 'alchemy', 5, 2, 'brewery', 1), U('Drust', 'orc-man', 'alchemy', 4, 1.5, 'brewery', 1),
  U('Skadi', 'wolfkin-woman', 'survival', 7, 2.5, 'lodge', 1), U('Ulf', 'wolfkin-man', 'survival', 7, 1.5, 'lodge', 1),
  U('Lin', 'easterner-woman', 'tailoring', 5, 1, 'tailor', 1), U('Nerys', 'elf-woman', 'tailoring', 5, 3, 'tailor', 1),
  U('Vosk', 'dragonkin-man', 'mining', 6, 2, 'mine', 1), U('Goran', 'northerner-man', 'mining', 5, 1, 'mine', 1),
  U('Harl', 'southerner-man', 'smithing', 6, 1.5, 'smithy', 1), U('Aldo', 'westerner-man', 'smithing', 4, 1, 'smithy', 1),
  U('Hamid', 'southerner-man', 'alchemy', 7, 2.5, 'lab', 1), U('Corr', 'catkin-man', 'crafting', 5, 1, 'yard', 1), U('Runa', 'northerner-woman', 'crafting', 5, 2, 'yard', 1),
  U('Cassian', 'southerner-man', 'artistry', 5, 3, 'atelier', 1), U('Leander', 'westerner-man', 'artistry', 6, 2, 'atelier', 1),
];
const THRALLS_LATER = [['Gerda', 'northerner-woman', 'mining', 4, 2, 1], ['Bodil', 'northerner-woman', 'intimidation', 6, 2], ['Tomo', 'easterner-man', 'cooking', 3, 1, 1], ['Varn', 'wolfkin-man', 'smithing', 5, 2.5, 1],
  ['Kass', 'southerner-man', 'intimidation', 6, 2.5], ['Milo', 'catkin-man', 'survival', 4, 1.5, 1], ['Orsa', 'orc-woman', 'nature', 4, 1, 1], ['Hild', 'westerner-woman', 'alchemy', 4, 2, 1]];
const PENS = [['Rowan', 'westerner-man', 'crafting', 2.5], ['Vala', 'northerner-woman', 'survival', 3], ['Dorn', 'orc-man', 'mining', 2], ['Mei', 'easterner-woman', 'artistry', 3], ['Basil', 'elf-man', 'nature', 2.5], ['Mags', 'orc-woman', 'cooking', 1.5], ['Rell', 'wolfkin-man', 'smithing', 3], ['Tansy', 'catkin-woman', 'tailoring', 2.5], ['Korr', 'dragonkin-man', 'crafting', 2], ['Amira', 'southerner-woman', 'cooking', 3]];
const NAMES = 'Rowan Vala Dorn Mei Basil Mags Rell Tansy Korr Amira Wick Astrid Gorrak Yuna Faelan Urga Varg Mirri Zarak Nadia Tobin Freya Hurk Aiko Ilan Brugha Fenrik Sable Drazan Leila'.split(' '); // a captive's face is one of ten, its name one of thirty
const PRICE = { 1: 5, 1.5: 15, 2: 50, 2.5: 120, 3: 300 }; // a captive's price by its star; its training is a tenth of it in work (P.captives.price)
const DEFY = [0, 1, 1.52, 2.05, 2.6, 3.18, 3.85, 4.63, 5.52, 6.54, 7.7, 9, 10.42, 11.96, 13.71, 15.77, 18.27, 21.38, 25.08, 29.26, 33.8, 38.5], defy = l => DEFY[Math.min(21, l)]; // P.captives.defiance; a master's work gives 4 Control a point
const UPG_T = [['lye', 'The Discipline Yard is scrubbed twice a day now', 1.2], ['wood', 'The bigger kitchen fires burn more', 2], ['iron tools', 'The new irons in the Discipline Yard take more', 0.8], ['beer', 'The Thrall Mess serves beer every night now', 2], ['rags', 'Every cell got new bedding', 0.7]];
const KIND = { merc: { units: UNITS, later: LATER, upg: UPG, need: NEED, wp: WP }, thrall: { units: THRALLS, later: THRALLS_LATER, upg: UPG_T, need: swk(Object.fromEntries(Object.entries(NEED).map(([k, v]) => [k, v.each ? { ...v, each: v.each * 0.8 } : v]))), wp: WP.map(w => ({ ...w, good: w.good && sw(w.good) })) } };

// The Morale (a thrall's Terror) each level needs, the game's own tables (P.morale.forLevel, terrorForLevel). The mock reckons on a plain
// scale, 0.46 a level from 3.9, and shows the game's figure for it.
const MOR = [0, 0, 3, 6, 9, 12, 16, 20, 26, 32, 38, 45, 52, 59, 68, 77, 89, 102, 118, 137, 158, 181], TER = [0, 0, 3, 6, 9, 12, 16, 20, 24, 28, 32, 37, 42, 48, 55, 63, 71, 82, 95, 110, 126, 144];
const plain = l => 3.9 + 0.46 * l, shown = (m, th) => { const T = th ? TER : MOR, l = Math.max(1, Math.min(21, (m - 3.9) / 0.46)), i = Math.min(20, Math.floor(l)); return r1(T[i] + (T[i + 1] - T[i]) * (l - i)); };

// A unit's level is its highest skill (captives.md section 2). Most units have a second, lower skill that rises on its own: no level-up then.
const SECOND = ['athletics', 'leadership', 'lore', 'doctor', 'roguery', 'negotiation', 'animal-handling', 'spirit', 'cooking', 'survival', 'crafting', 'nature'];
const hash = k => { let x = 2166136261; for (const c of k) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; x ^= x >>> 15; return (Math.imul(x, 2246822519) >>> 0) / 4294967296; };
const second = u => { const l = SECOND.filter(k => k !== u.skill); return hash('has' + u.id) < 0.7 ? { skill: l[Math.floor(hash('sk' + u.id) * l.length)], lvl: Math.max(1, Math.round(u.lvl * (0.35 + 0.35 * hash('lv' + u.id)))), xp: 90 * hash('xp' + u.id) } : null; };

function create(seed, kind = 'merc') {
  const K = KIND[kind], WP = K.wp, NEED = K.need, own = kind === 'thrall', wp = id => WP.find(x => x.id === id);
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const s = { week: 13, gold: 900, prestige: 38, prize: 60, prizeN: 1, dorm: 0, extra: {}, extraWhy: {}, later: K.later.slice(), upg: K.upg.slice(), best: 0, run: [], ctl: 1.36, pens: [], penN: 0, last: null, orders: [], topLvl: 9,
    units: K.units(), stock: (own ? swk : x => x)({ grain: 46, bread: 30, beer: 22, hides: 13, boots: 9, ore: 15, 'iron tools': 8, soap: 9, wood: 24 }), hist: { gold: [610, 700, 660, 740, 810, 790, 860, 900], pre: [22, 26, 30, 34, 38] }, made: {}, report: null };
  for (const u of s.units) { u.xp = Math.floor(rnd() * 88); u.base = 6.9 + rnd() * 1.5; u.sick = 0; }

  const addCaptive = done => { const [f, race, skill, star] = PENS[s.penN % PENS.length], n = NAMES[s.penN++ % NAMES.length]; if (!s.pens.some(c => c.id === f.toLowerCase())) s.pens.push({ n, id: f.toLowerCase(), race, skill, star, price: PRICE[star], need: PRICE[star] / 10, done: done || 0 }); };
  if (own) { addCaptive(7); addCaptive(4); addCaptive(); }
  const workers = id => s.units.filter(u => u.job === id && !u.sick);
  const U0 = id => s.units.find(u => u.id === id);
  const rate = (u, w) => w.out * (1 + 0.028 * (u.lvl - 5)) * (u.skill === w.skill ? 1 : 0.7);
  const use = g => { const n = NEED[g]; return n ? (n.each ? n.each * s.units.length : n.flat) + (s.extra[g] || 0) : 0; };
  const toolsOut = () => s.stock['iron tools'] <= 0;
  const could = (id, ws) => { const w = wp(id); return sum((ws || workers(id)).map(u => rate(u, w))) * (id === 'farm' && season(s.week) === 'Winter' ? 0.45 : 1) * (toolsOut() && id !== 'smithy' ? 0.8 : 1); };
  // what a week asks of a good: its own need plus what the makers above it want
  const asked = g => use(g) + sum(WP.filter(w => w.inp && w.inp[0] === g).map(w => Math.min(could(w.id), use(w.good) * 1.15) * w.inp[1]));

  const order = o => { s.orders = s.orders.filter(x => x.key !== o.key).concat(o); };
  const cancel = key => { s.orders = s.orders.filter(x => x.key !== key); };

  /** Who should move to workplace `id`: a hand from the workplace with the most to spare. */
  function helper(id) {
    const taken = new Set(s.orders.map(o => o.unit)), w = wp(id);
    let best = null;
    for (const v of WP) {
      if (v.id === id) continue;
      const ws = workers(v.id).filter(u => !taken.has(u.id)); if (!ws.length || (v.good && ws.length < 2)) continue;
      const u = ws.sort((x, y) => rate(y, w) / rate(y, v) - rate(x, w) / rate(x, v))[0];
      const spare = v.good ? s.stock[v.good] / v.cap * 6 + (could(v.id) - rate(u, v) - asked(v.good)) / v.out * 3 : 1.6;
      if (!best || spare > best.spare) best = { u, spare };
    }
    return best && best.u;
  }

  function step() {
    const before = { stock: { ...s.stock }, made: { ...s.made }, gold: s.gold, use: {} };
    const orders = s.orders; s.orders = [];
    for (const o of orders) {
      if (o.t === 'move') { const u = s.units.find(x => x.id === o.unit); o.from = u.job; u.job = o.to; u.moved = s.week + 1; }
      if (o.t === 'dorm') { s.dorm += 0.8; s.gold -= 400; }
      if (o.t === 'ctl') { s.ctl *= 1.1; s.gold -= 300; }
    }
    for (const u of s.units) if (u.job === 'idle' && u.next) { u.job = u.next; u.next = null; }
    s.week++;
    const wk = s.week, news = {}, back = [], taught = [];
    for (const u of s.units) {
      if (u.sick) { u.sick--; if (!u.sick) back.push(u.id); }
      if (u.job === 'lesson') { u.lesson--; if (u.lesson <= 0) { u.job = 'idle'; u.why = 'lesson finished'; u.lvl++; taught.push(u); } }
    }
    if (rnd() < 0.36) { const c = s.units.filter(u => (WP.some(w => w.id === u.job) || u.job === 'master') && !u.sick); const u = c[Math.floor(rnd() * c.length)]; if (u) u.sick = 2 + Math.floor(rnd() * 2); }
    if (wk % 6 === 4 && s.later.length) { const [n, race, sk, lvl, star, th] = s.later.shift(); const u = U(n, race, sk, lvl, star, 'idle', th); u.xp = 20; u.base = 7.6; u.sick = 0; u.why = 'just joined'; s.units.push(u); news.grew = u.id; }
    if (wk % 5 === 0) { const up = s.upg.shift(), [g, why, n] = up; s.upg.push(up); s.extra[g] = (s.extra[g] || 0) + n; s.extraWhy[g] = { why, week: wk }; }

    // the week's work, raw goods first
    const made = {}, can = {}, lack = {}, used = {};
    for (const w of WP) {
      const c = could(w.id); can[w.id] = c; let m = c;
      if (w.good) m = Math.min(m, Math.max(0, w.cap - s.stock[w.good]) + asked(w.good));
      if (w.inp) { const want = m * w.inp[1], got = Math.min(want, Math.max(0, s.stock[w.inp[0]])); if (got < want - 0.05) lack[w.id] = w.inp[0]; m = got / w.inp[1]; s.stock[w.inp[0]] -= got; used[w.inp[0]] = (used[w.inp[0]] || 0) + got; }
      made[w.id] = m; if (w.good) s.stock[w.good] += m;
    }
    for (const g of Object.keys(NEED)) { const n = use(g), got = Math.min(n, s.stock[g]); s.stock[g] -= got; used[g] = (used[g] || 0) + n; if (s.stock[g] < 0.3) s.stock[g] = 0; }
    s.made = made;

    // gold
    const won = rnd() < 0.78, lvlQ = sum(s.units.filter(u => u.job === 'quest').map(u => u.lvl)) / 3;
    const squad = s.units.filter(u => u.job === 'quest'), rests = squad.some(u => u.hurt > 0), h = k => hash(`${seed}:${wk}:${k}`); // a squad with somebody hurt stays home
    const quest = rests ? 0 : won ? Math.round((own ? 1.18 : 1.65) * (230 + rnd() * 210) * (1 + (lvlQ - 7) * (own ? 0.05 : 0.16))) : 0;
    let trade = Math.round(70 + rnd() * 60 + (s.stock.wood > 24 ? 30 : 0));
    const wages = Math.round(sum(s.units.filter(u => !u.thrall).map(u => 4 + u.lvl * 1.15))), heal = s.units.filter(u => u.sick).length * 15, sold = [];
    let hallWork = 0;
    if (own) { // the Broker's Hall: a trained captive sells the week after; the least work left is trained first
      for (const c of s.pens.filter(x => x.done >= x.need)) if (rnd() < 0.75) sold.push(c); s.pens = s.pens.filter(c => !sold.includes(c));
      if (s.pens.length < 5 && rnd() < 0.42) addCaptive();
      for (const c of s.pens) c.gain = 0; hallWork = sum(s.units.filter(u => u.job === 'hall' && !u.sick).map(u => defy(u.lvl) * 1.7)); let left = hallWork;
      for (const c of s.pens.filter(x => x.done < x.need).sort((x, y) => (x.need - x.done) - (y.need - y.done))) { const g = Math.min(left, c.need - c.done); c.gain = g; c.done += g; if (c.need - c.done < 0.05) c.done = c.need; left -= g; if (left <= 0) break; }
    }
    const outing = rests ? null : { won, gold: quest, place: ['crypt', 'woods', 'snow'][Math.floor(h('place') * 3)], box: won && h('box') < 0.45 ? 1 : 0, squad: squad.map(u => ({ u: u.id, hurt: 0 })) }; if (outing) outing.mvp = squad[Math.floor(h('mvp') * squad.length)].id;
    for (const u of squad) if (u.hurt > 0) u.hurt--;
    if (outing && h('hurt') < (won ? 0.15 : 0.6)) { const x = outing.squad[Math.floor(h('who') * outing.squad.length)]; x.hurt = U0(x.u).hurt = h('long') < 0.6 ? 1 : 2; }
    // side quests: the Contracts Office's Supply offers and Merc loans, the Broker's Hall's captive requests (requests.md, captives.md)
    s.gave = []; const side = [], give = WP.filter(w => w.good && s.stock[w.good] > w.cap * 0.45).map(w => w.good);
    if (give.length && h('supply') < 0.4) { const g = give[Math.floor(h('good') * give.length)], n = Math.max(2, Math.round(s.stock[g] * 0.16)); s.stock[g] -= n; used[g] = (used[g] || 0) + n; side.push({ t: 'supply', good: g, n, gold: n * 5 + Math.round(h('pay') * 20) }); }
    const lend = s.units.filter(u => !u.thrall && !u.sick && u.job !== 'quest' && u.job !== 'hall' && u.job !== 'idle'); if (lend.length && h('loan') < 0.2) { const u = lend[Math.floor(h('lent') * lend.length)]; side.push({ t: 'loan', u: u.id, s: u.skill, gold: 30 + u.lvl * 8 }); }
    for (const c of sold.slice()) if (h('ask' + c.id) < 0.45) { sold.splice(sold.indexOf(c), 1); s.gave.push(c); side.push({ t: 'captive', id: c.id, gold: Math.round(c.price * 1.1) + 26 }); }
    const sideGold = sum(side.map(x => x.gold));
    const caps0 = sum(sold.map(c => c.price)), low0 = 150 - (s.gold + quest + sideGold + trade + caps0 - wages - heal); if (low0 > 0) trade += Math.round(low0); // short of money, it sells more stock
    const caps = caps0, run = quest + sideGold + trade + caps - wages - heal; s.run.push(run);
    let spent = sum(orders.map(o => (o.t === 'dorm' ? 400 : o.t === 'ctl' ? 300 : 0))); if (s.gold + run > 1500 && rnd() < 0.34) { const b = 300 + Math.round(rnd() * (s.gold + run) * 0.05) * 10; spent += b; s.gold -= b; } // the player builds something now and then
    s.gold += run; const net = s.gold - before.gold + 0; // `before.gold` was read before the orders were paid
    s.hist.gold.push(s.gold); s.hist.gold = s.hist.gold.slice(-10);
    // Prestige
    const pGain = made.atelier; s.prestige += pGain; s.hist.pre.push(s.prestige); s.hist.pre = s.hist.pre.slice(-6);
    let prize = null; if (s.prestige >= s.prize) { prize = s.prize; s.prizeN++; s.prize = Math.round(s.prize + 22 + s.prizeN * 4); }
    const pace = (s.hist.pre.at(-1) - s.hist.pre[0]) / (s.hist.pre.length - 1), prizeIn = Math.max(1, Math.ceil((s.prize - s.prestige) / Math.max(0.5, pace)));

    // people: a good that is out takes Morale from everybody
    const outs = Object.keys(NEED).filter(g => NEED[g].morale && s.stock[g] <= 0), pen = sum(outs.map(g => NEED[g].morale));
    const ups = taught.map(u => ({ u: u.id, lvl: u.lvl, skills: [{ s: u.skill, lvl: u.lvl }] })), stuck = [], skillUps = []; let moment = null, control = null;
    if (own) {
      const ms = s.units.filter(u => u.job === 'master'), now = 4 * s.ctl * sum(ms.filter(u => !u.sick).map(u => defy(u.lvl))), d = sum(s.units.filter(u => u.thrall).map(u => defy(u.lvl))), away = ms.find(u => u.sick);
      control = { now: Math.round(now), defiance: Math.round(d), ratio: Math.min(1, now / d), was: s.last || { now: Math.round(now), defiance: Math.round(d) }, away: away && away.id, weeks: away && away.sick, masters: ms.map(u => u.id) }; s.last = { now: control.now, defiance: control.defiance };
    }
    for (const u of s.units) {
      const m = u.base + s.dorm + 0.012 * (wk - 14), gain = u.job === 'idle' || u.sick ? 0 : 15 * Math.sqrt(5 / u.lvl) * (u.job === 'quest' ? 1.2 : 1); const hold = u.thrall && control ? control.ratio : 1; u.morale = (m - pen) * hold; u.need = plain(Math.min(21, u.lvl + 1));
      u.gain = Math.round(gain); u.xp = Math.min(100, u.xp + gain);
      if (u.xp >= 100) {
        if (u.morale >= u.need) { u.lvl++; u.xp = 0; ups.push({ u: u.id, lvl: u.lvl, skills: [{ s: u.skill, lvl: u.lvl }] }); if (u.lvl > s.topLvl && u.lvl % 5 === 0) { s.topLvl = u.lvl; moment = { u: u.id, lvl: u.lvl }; } }
        else stuck.push({ u: u.id, need: (u.thrall ? TER : MOR)[Math.min(21, u.lvl + 1)], has: shown(u.morale, u.thrall), why: hold < 1 && m - pen >= u.need ? 'control' : outs.length && m >= u.need ? outs.slice().sort((x, y) => NEED[y].morale - NEED[x].morale)[0] : 'beds' });
      }
    }

    for (const u of s.units) { // the second skill: shown on the level-up card when both rose, else on its own
      if (u.two === undefined) u.two = second(u); const t = u.two; if (!t || u.sick || u.job === 'idle' || t.lvl >= u.lvl - 1) continue;
      t.xp += 22 * Math.sqrt(5 / (t.lvl + 1)) * hash(`${seed}:${wk}:${u.id}`); if (t.xp < 100) continue;
      t.xp = 0; t.lvl++; const up = ups.find(x => x.u === u.id), k = { s: t.skill, lvl: t.lvl }; if (up) up.skills.push(k); else skillUps.push({ u: u.id, skills: [k] });
    }

    const soon = s.units.filter(u => u.xp >= 75 && u.xp < 100).sort((x, y) => y.xp - x.xp).map(u => ({ u: u.id, xp: Math.round(u.xp) }));

    // the mercs' average Morale and the thralls' average Terror, as on the top bar, each with the next level it will be enough for
    const wasT = s.tot || {}, tot = (s.tot = {}), mean = (key, us, T) => { if (!us.length) return null; const now = (tot[key] = r1(sum(us.map(u => shown(u.morale, u.thrall))) / us.length)), l = T.findIndex((x, i) => i > 1 && x > now); return { now, d: wasT[key] == null ? 0 : r1(now - wasT[key]), next: l < 0 ? null : T[l], lvl: l }; };
    const mood = { morale: mean('morale', s.units.filter(u => !u.thrall), MOR), terror: own ? mean('terror', s.units.filter(u => u.thrall), TER) : null };

    // the last ten weeks of each, for its graph; the company's weeks before the mock starts are filled in
    const past = (s.past ??= {}), keep = (k, v) => { const a = (past[k] ??= Array.from({ length: 6 }, (_, i) => r1(v * (0.72 + 0.045 * i + 0.03 * hash(k + i))))); a.push(v); if (a.length > 10) a.shift(); return a.slice(); };
    for (const k of ['morale', 'terror']) if (mood[k]) mood[k].hist = keep(k, mood[k].now);
    const preHist = keep('pre', r1(s.prestige));

    // trouble, by its root: a good running out, with why, what it does, and a fix
    const trouble = [], low = {};
    for (const w of WP) if (w.good) {
      const g = w.good, ask = (NEED[g] ? use(g) : 0) + sum(WP.filter(v => v.inp && v.inp[0] === g).map(v => Math.min(can[v.id], NEED[v.good] ? use(v.good) * 1.05 : 99) * v.inp[1])), mk = made[w.id], d = ask - mk;
      const left = s.stock[g] <= 0.3 ? 0 : d > 0.15 ? s.stock[g] / d : 99; low[g] = { left, ask: r1(ask), made: r1(mk), stock: Math.round(s.stock[g]) };
    }
    for (const w of WP) if (w.good && low[w.good].left <= 3) {
      const g = w.good, l = low[g], away = s.units.filter(u => u.job === w.id && u.sick), left = orders.find(o => o.t === 'move' && o.from === w.id);
      if (lack[w.id] && low[lack[w.id]].left <= 3) continue; // its input is the root; it shows there as an effect
      let why = { t: 'hands', at: workers(w.id).map(u => u.id), text: `Only ${workers(w.id).length} at work there` };
      if (w.id === 'farm' && season(wk) === 'Winter') why = { t: 'winter', text: 'Winter: the fields give half' };
      else if (away.length) why = { t: 'sick', weeks: away[0].sick, text: `${away[0].n} is in bed, ${away[0].sick} more ${away[0].sick > 1 ? 'weeks' : 'week'}`, unit: away[0].id };
      else if (left) why = { t: 'moved', to: left.to, text: `${s.units.find(u => u.id === left.unit).n} works at the ${wp(left.to).n} now`, unit: left.unit };
      else if (s.extraWhy[g] && wk - s.extraWhy[g].week < 5) why = { t: 'more', by: (own ? { lye: 'disciplineyard', wood: 'kitchen', 'iron tools': 'disciplineyard', beer: 'thrallmess', rags: 'captiveyard' } : { soap: 'bathhouse', wood: 'kitchen', 'iron tools': 'workshop', beer: 'tavern', boots: 'watchtower' })[g], text: s.extraWhy[g].why };
      else if (news.grew && NEED[g] && NEED[g].each) why = { t: 'grew', unit: news.grew, text: 'One more mouth in the company' };
      else if (toolsOut() && w.id !== 'smithy') why = { t: 'tools', text: 'No iron tools: every hand works slower' };
      const fx = [];
      for (const v of WP) if (v.inp && v.inp[0] === g && lack[v.id]) fx.push({ t: 'work', wp: v.id, good: v.good, made: r1(made[v.id]), can: r1(can[v.id]), left: low[v.good] ? low[v.good].left : 99 });
      const held = stuck.filter(x => x.why === g); if (l.left === 0 && NEED[g] && NEED[g].morale) fx.push({ t: 'morale', n: NEED[g].morale });
      if (held.length) fx.push({ t: 'stuck', units: held.map(x => x.u) });
      if (g === 'iron tools' && l.left === 0) fx.push({ t: 'slow' });
      const h = helper(w.id), fix = h ? { t: 'move', key: 'good:' + g, unit: h.id, to: w.id, good: g, from: h.job, gain: r1(l.made + rate(h, w) * (w.id === 'farm' && season(wk) === 'Winter' ? 0.45 : 1)), was: l.made,
        cost: wp(h.job) && wp(h.job).good ? { good: wp(h.job).good, was: r1(made[h.job]), to: r1(Math.max(0, Math.min(made[h.job], can[h.job] - rate(h, wp(h.job))))) } : wp(h.job) ? { pre: true, was: r1(made.atelier), to: r1(can.atelier - rate(h, wp('atelier'))) } : null } : null;
      trouble.push({ key: 'good:' + g, kind: 'good', good: g, wp: w.id, left: l.left, ...l, why, fx, fix, rank: (l.left === 0 ? 100 : 80 - l.left * 15) + fx.length * 6 });
    }
    for (const u of s.units.filter(x => x.job === 'idle')) {
      if (u.skill === 'intimidation') { u.next = 'master'; continue; }
      const w = WP.slice().filter(x => x.good).sort((x, y) => (low[x.good].left - (u.skill === x.skill ? 3 : 0)) - (low[y.good].left - (u.skill === y.skill ? 3 : 0)))[0], to = low[w.good].left > 8 && u.skill === 'artistry' ? wp('atelier') : u.skill && WP.find(x => x.skill === u.skill && low[w.good].left > 3) || w;
      u.next = to.id; // set in the End Week popup, so this screen never lists it
    }
    const beds = stuck.filter(x => x.why === 'beds');
    if (beds.length > 1) trouble.push({ key: 'beds', kind: 'beds', why: { t: 'beds', text: 'The Dormitory is too poor for their level' }, fx: [{ t: 'stuck', units: beds.map(x => x.u) }], fix: s.gold >= 400 ? { t: 'dorm', key: 'beds', gold: 400 } : null, rank: 30 + beds.length * 3 });
    const lr = s.run.slice(-3), falling = lr.length === 3 && lr.every(x => x < 0), perWeek = -sum(lr) / 3;
    if (falling) trouble.push({ key: 'gold', kind: 'gold', left: Math.floor(s.gold / perWeek), why: { t: 'gold' }, fx: [], fix: null, rank: 40 });
    trouble.sort((x, y) => y.rank - x.rank);

    const record = wk > 20 && net > s.best; if (net > s.best) s.best = net;
    s.report = { week: wk, season: season(wk), quest: outing, side, gold: { net, now: s.gold, quest: quest + sideGold, won, trade, caps, wages, heal, spent, hist: s.hist.gold.slice(), record }, prestige: { hist: preHist, now: Math.floor(s.prestige), gain: r1(pGain), next: s.prize, prizeIn, prize },
      ups, skillUps, soon, stuck, mood, trouble, control, captives: own ? { work: r1(hallWork), handler: s.units.find(u => u.job === 'hall').id, list: s.pens.map(c => ({ ...c })), sold } : null, low, made: Object.fromEntries(WP.map(w => [w.id, r1(made[w.id])])), last: Object.fromEntries(WP.map(w => [w.id, r1(before.made[w.id] || made[w.id])])), can: Object.fromEntries(WP.map(w => [w.id, r1(can[w.id])])), lack, moment };
    return s.report;
  }
  /** The mock's stand-in player for skipping ahead: takes most of the fixes. */
  const auto = () => { for (const t of s.report.trouble) if (t.fix && rnd() < 0.8 && !s.orders.some(o => o.unit && o.unit === t.fix.unit)) order(t.fix); if (own && s.report.control.ratio < 1 && rnd() < 0.7) order({ t: 'ctl', key: 'ctl' }); };
  step();
  return { s, kind, wp, step, order, cancel, auto, unit: id => s.units.find(u => u.id === id) || s.pens.find(c => c.id === id) || (s.gave || []).find(c => c.id === id) };
}
const CAST = [...UNITS(), ...THRALLS(), ...[...LATER, ...THRALLS_LATER].map(([n, race, sk, l, st, th]) => U(n, race, sk, l, st, '', th)), ...PENS.map(([n, race, sk, st]) => U(n, race, sk, 1, st, '', 1))];
root.Sim = { create, WP, CAST };
if (typeof module !== 'undefined') module.exports = root.Sim;
})(typeof window !== 'undefined' ? window : globalThis);
