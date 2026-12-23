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
  U('Tamsin', 'catkin-woman', 'survival', 7, 3, 'lodge'), U('Rusk', 'wolfkin-man', 'survival', 8, 2, 'lodge'),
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
const wp = id => WP.find(x => x.id === id), maker = g => WP.find(x => x.good === g);
const r1 = x => Math.round(x * 10) / 10, sum = a => a.reduce((x, y) => x + y, 0);

function create(seed) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const s = { week: 13, gold: 900, prestige: 38, prize: 60, prizeN: 1, dorm: 0, extra: {}, extraWhy: {}, later: LATER.slice(), upg: UPG.slice(), best: 0, orders: [], topLvl: 9,
    units: UNITS(), stock: { grain: 46, bread: 30, beer: 22, hides: 13, boots: 9, ore: 15, 'iron tools': 8, soap: 9, wood: 24 }, hist: { gold: [610, 700, 660, 740, 810, 790, 860, 900], pre: [22, 26, 30, 34, 38] }, made: {}, report: null };
  for (const u of s.units) { u.xp = Math.floor(rnd() * 88); u.base = 6.9 + rnd() * 1.5; u.sick = 0; }

  const workers = id => s.units.filter(u => u.job === id && !u.sick);
  const rate = (u, w) => w.out * (1 + 0.028 * (u.lvl - 5)) * (u.skill === w.skill ? 1 : 0.7);
  const use = g => { const n = NEED[g]; return n ? (n.each ? n.each * s.units.length : n.flat) + (s.extra[g] || 0) : 0; };
  const toolsOut = () => s.stock['iron tools'] <= 0;
  const could = (id, ws) => { const w = wp(id); return sum((ws || workers(id)).map(u => rate(u, w))) * (id === 'farm' && season(s.week) === 'Winter' ? 0.45 : 1) * (toolsOut() && id !== 'smithy' ? 0.8 : 1); };
  // what a week asks of a good: its own need plus what the makers above it want
  const asked = g => use(g) + sum(WP.filter(w => w.inp && w.inp[0] === g).map(w => Math.min(could(w.id), use(w.good) * 1.15) * w.inp[1]));

  const order = o => { s.orders = s.orders.filter(x => x.key !== o.key).concat(o); };
  const cancel = key => { s.orders = s.orders.filter(x => x.key !== key); };

  /** Who should move to workplace `id`: someone with no job first, else a hand from the workplace with the most to spare. */
  function helper(id) {
    const taken = new Set(s.orders.map(o => o.unit)), w = wp(id), free = s.units.filter(u => u.job === 'idle' && !u.sick && !taken.has(u.id));
    if (free.length) return free.sort((x, y) => rate(y, w) - rate(x, w))[0];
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
    }
    s.week++;
    const wk = s.week, news = {}, back = [];
    for (const u of s.units) {
      if (u.sick) { u.sick--; if (!u.sick) back.push(u.id); }
      if (u.job === 'lesson') { u.lesson--; if (u.lesson <= 0) { u.job = 'idle'; u.why = 'lesson finished'; u.lvl++; } }
    }
    if (rnd() < 0.36) { const c = s.units.filter(u => WP.some(w => w.id === u.job) && !u.sick); const u = c[Math.floor(rnd() * c.length)]; if (u) u.sick = 2 + Math.floor(rnd() * 2); }
    if (wk % 6 === 4 && s.later.length) { const [n, race, sk, lvl, star] = s.later.shift(); const u = U(n, race, sk, lvl, star, 'idle'); u.xp = 20; u.base = 7.6; u.sick = 0; u.why = 'just joined'; s.units.push(u); news.grew = true; }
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
    const quest = won ? Math.round((230 + rnd() * 210) * (1 + (lvlQ - 7) * 0.08)) : 0, trade = Math.round(70 + rnd() * 60 + (s.stock.wood > 24 ? 30 : 0));
    const wages = Math.round(sum(s.units.filter(u => !u.thrall).map(u => 4 + u.lvl * 1.15))), heal = s.units.filter(u => u.sick).length * 15, spent = orders.some(o => o.t === 'dorm') ? 400 : 0;
    s.gold += quest + trade - wages - heal; const net = s.gold - before.gold + 0; // `before.gold` was read before the orders were paid
    s.hist.gold.push(s.gold); s.hist.gold = s.hist.gold.slice(-10);
    // Prestige
    const pGain = made.atelier; s.prestige += pGain; s.hist.pre.push(s.prestige); s.hist.pre = s.hist.pre.slice(-6);
    let prize = null; if (s.prestige >= s.prize) { prize = s.prize; s.prizeN++; s.prize = Math.round(s.prize + 22 + s.prizeN * 4); }
    const pace = (s.hist.pre.at(-1) - s.hist.pre[0]) / (s.hist.pre.length - 1), prizeIn = Math.max(1, Math.ceil((s.prize - s.prestige) / Math.max(0.5, pace)));

    // people: a good that is out takes Morale from everybody
    const outs = Object.keys(NEED).filter(g => NEED[g].morale && s.stock[g] <= 0), pen = sum(outs.map(g => NEED[g].morale));
    const ups = [], soon = [], stuck = []; let moment = null;
    for (const u of s.units) {
      const m = Math.min(10, u.base + s.dorm + 0.012 * (wk - 14)), gain = u.job === 'idle' || u.sick ? 0 : 15 * Math.sqrt(5 / u.lvl) * (u.job === 'quest' ? 1.2 : 1); u.morale = r1(m - pen); u.need = r1(Math.min(9.6, 3.9 + 0.46 * (u.lvl + 1)));
      u.gain = Math.round(gain); u.xp = Math.min(100, u.xp + gain);
      if (u.xp >= 100) {
        if (u.morale >= u.need) { u.lvl++; u.xp = 0; ups.push({ u: u.id, lvl: u.lvl }); if (u.lvl > s.topLvl && u.lvl % 5 === 0) { s.topLvl = u.lvl; moment = { u: u.id, lvl: u.lvl }; } }
        else stuck.push({ u: u.id, need: u.need, has: u.morale, why: outs.length && m >= u.need ? outs.slice().sort((x, y) => NEED[y].morale - NEED[x].morale)[0] : 'beds' });
      } else if (u.xp + gain >= 100) soon.push(u.id);
    }

    // trouble, by its root: a good running out, with why, what it does, and a fix
    const trouble = [], low = {};
    for (const w of WP) if (w.good) {
      const g = w.good, ask = (NEED[g] ? use(g) : 0) + sum(WP.filter(v => v.inp && v.inp[0] === g).map(v => Math.min(can[v.id], NEED[v.good] ? use(v.good) * 1.05 : 99) * v.inp[1])), mk = made[w.id], d = ask - mk;
      const left = s.stock[g] <= 0.3 ? 0 : d > 0.15 ? s.stock[g] / d : 99; low[g] = { left, ask: r1(ask), made: r1(mk), stock: Math.round(s.stock[g]) };
    }
    for (const w of WP) if (w.good && low[w.good].left <= 3) {
      const g = w.good, l = low[g], away = s.units.filter(u => u.job === w.id && u.sick), left = orders.find(o => o.t === 'move' && o.from === w.id);
      if (lack[w.id] && low[lack[w.id]].left <= 3) continue; // its input is the root; it shows there as an effect
      let why = { t: 'hands', text: `Only ${workers(w.id).length} at work there` };
      if (w.id === 'farm' && season(wk) === 'Winter') why = { t: 'winter', text: 'Winter: the fields give half' };
      else if (away.length) why = { t: 'sick', text: `${away[0].n} is in bed, ${away[0].sick} more ${away[0].sick > 1 ? 'weeks' : 'week'}`, unit: away[0].id };
      else if (left) why = { t: 'moved', text: `You moved ${s.units.find(u => u.id === left.unit).n} away`, unit: left.unit };
      else if (s.extraWhy[g] && wk - s.extraWhy[g].week < 5) why = { t: 'more', text: s.extraWhy[g].why };
      else if (news.grew && NEED[g] && NEED[g].each) why = { t: 'grew', text: 'One more mouth in the company' };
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
      const w = WP.slice().filter(x => x.good).sort((x, y) => (low[x.good].left - (u.skill === x.skill ? 3 : 0)) - (low[y.good].left - (u.skill === y.skill ? 3 : 0)))[0], to = low[w.good].left > 8 && u.skill === 'artistry' ? wp('atelier') : u.skill && WP.find(x => x.skill === u.skill && low[w.good].left > 3) || w;
      trouble.push({ key: 'idle:' + u.id, kind: 'idle', unit: u.id, why: { t: u.why, text: u.why || 'no job' }, fx: [], fix: { t: 'move', key: 'idle:' + u.id, unit: u.id, to: to.id, good: to.good, from: 'idle', was: r1(made[to.id]), gain: r1(can[to.id] + rate(u, to)), cost: null }, rank: 46 });
    }
    const beds = stuck.filter(x => x.why === 'beds');
    if (beds.length > 1) trouble.push({ key: 'beds', kind: 'beds', why: { t: 'beds', text: 'The Dormitory is too poor for their level' }, fx: [{ t: 'stuck', units: beds.map(x => x.u) }], fix: s.gold >= 400 ? { t: 'dorm', key: 'beds', gold: 400 } : null, rank: 30 + beds.length * 3 });
    const gh = s.hist.gold.slice(-4), falling = gh.length === 4 && gh[3] < gh[2] && gh[2] < gh[1] && gh[1] < gh[0], perWeek = falling ? (gh[0] - gh[3]) / 3 : 0;
    if (falling) trouble.push({ key: 'gold', kind: 'gold', left: Math.floor(s.gold / perWeek), why: { t: 'gold', text: won ? 'Wages are higher than what we earn' : 'The quest was lost, and wages still go out' }, fx: [], fix: null, rank: 40 + (s.gold / perWeek < 5 ? 40 : 0) });
    trouble.sort((x, y) => y.rank - x.rank);

    // did last week's changes work?
    const changes = orders.map(o => {
      if (o.t === 'dorm') return { t: 'dorm', freed: ups.length, stuck: beds.length, ok: beds.length < (s.report ? s.report.stuck.length : 0) };
      const w = wp(o.to), u = s.units.find(x => x.id === o.unit), was = before.made[o.to] || 0, now = made[o.to], l = w.good ? low[w.good].left : 99, prev = s.report && w.good ? s.report.low[w.good].left : 99;
      return { t: 'move', unit: u.id, to: o.to, good: w.good, was: r1(was), now: r1(now), left: l, prev, ok: now > was + 0.2 && l > 3, sick: u.sick };
    });
    for (const w of WP) if (w.good && s.report && s.report.low[w.good].left <= 3 && low[w.good].left > 3 && !changes.some(c => c.good === w.good)) changes.push({ t: 'over', good: w.good, left: low[w.good].left, ok: true, back: back.find(id => s.units.find(u => u.id === id).job === w.id) });

    const record = wk > 20 && net > s.best; if (net > s.best) s.best = net;
    s.report = { week: wk, season: season(wk), gold: { net, now: s.gold, quest, won, trade, wages, heal, spent, hist: s.hist.gold.slice(), record }, prestige: { now: Math.floor(s.prestige), gain: r1(pGain), next: s.prize, prizeIn, prize },
      ups, soon, stuck, trouble, changes, low, made: Object.fromEntries(WP.map(w => [w.id, r1(made[w.id])])), last: Object.fromEntries(WP.map(w => [w.id, r1(before.made[w.id] || made[w.id])])), can: Object.fromEntries(WP.map(w => [w.id, r1(can[w.id])])), lack, moment };
    return s.report;
  }
  /** The mock's stand-in player for skipping ahead: takes most of the fixes. */
  const auto = () => { for (const t of s.report.trouble) if (t.fix && rnd() < 0.8 && !s.orders.some(o => o.unit && o.unit === t.fix.unit)) order(t.fix); };
  step();
  return { s, step, order, cancel, auto, unit: id => s.units.find(u => u.id === id) };
}
root.Sim = { create, WP, wp, maker };
if (typeof module !== 'undefined') module.exports = root.Sim;
})(typeof window !== 'undefined' ? window : globalThis);
