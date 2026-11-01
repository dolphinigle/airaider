// E-0038 paper walk: a seeded, coarse weekly model of a sensible player over 240 weeks.
// Not the engine: one fungible goods pool in WP, expected-ish combat (win odds by difficulty),
// a greedy wish-list player. Reads the ported ledger and research data.
// Run: node walk.mjs [--iter N] [--seeds N] [--table] [--set key=value ...]
import fs from 'node:fs';
const here = new URL('.', import.meta.url);
const L = JSON.parse(fs.readFileSync(new URL('../../v5/src/engine/data/ledger.json', here)));
const RS = JSON.parse(fs.readFileSync(new URL('../../v5/src/engine/data/research.json', here)));

// ---------------------------------------------------------------- params (balance.md mirrors these)
const P0 = {
  peg: 10,                                   // gold per WP
  W: (s) => 1 + 0.35 * (s - 1),              // D-0302 worker output
  wage: (l) => 2 + l,                        // gold/week per merc
  xpNeed: (l) => 20 + 10 * (l - 1) + 2 * (l - 1) ** 2, // merc XP for l -> l+1
  xpHome: 10, xpQuest: { easy: 20, medium: 30, hard: 45 }, xpQuestPerLvl: 0.1, xpTrainee: 10,
  // Morale needed to reach level l (index = l). Anchors: all-T1 ~ Lv9, all-T2 ~ Lv14, all-T3 ~ Lv18, all-T4 ~ Lv20 (D-0300)
  moraleNeed: [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 14, 20, 27, 35, 44, 56, 68, 80, 92, 125, 165],
  Q: 0.5, foodPenalty: -2, servicePerWP: 4, durable: 0.25,
  value: { 1: 1, 2: 2, 3: 4, 4: 8 },         // WP per unit by good tier (D-0302)
  eff1: 0.05, effTier: 0.15, effToggle: 0.08, // building mods
  toggleInput: 0.5,                          // a toggle eats half the extra output it adds
  // research (mock): Morale a+b*n, Prestige a+b*n, others c + d*depth + n
  resMorale: [6, 5], resPrestige: [15, 5], resOther: [3, 3, 1],
  // upgrade Prestige (mock): tier 6, slot 2 (+1 a copy), other 3; by node tier multiplier
  upP: { tier: 6, slot: 2, other: 3, room: 2 }, upPTierMul: { 1: 1, 2: 1, 3: 1, 4: 1 }, upPNode: null, upPStep: null,
  // goods (WP) and gold costs by node tier: build, tier step, other node, slot/room copy
  costG: { build: [0, 3, 8, 20, 50], tier: [0, 0, 12, 30, 75], node: [0, 2, 4, 10, 25], slot: [0, 2, 4, 8, 16] },
  costGold: { build: [0, 20, 60, 150, 375], tier: [0, 0, 60, 150, 375], node: [0, 10, 20, 50, 125], slot: [0, 10, 20, 40, 80] },
  slotGrow: 0.5,                             // each further copy of a repeatable costs +50% goods/gold
  seedUnits: 3, marketMarkup: 2,
  // Prestige sources
  prPerBuilding: 1, prPerUpgrade: 1, prPerRelic: 1, prRate: 9, prPerTier: 0, prPerRelicStar: 0, marketRelics: 0, planner: false, maxBuys: 8, marketGoods: false, prestigePer: 5,  // Prestige per WP of a Prestige building, / max slots
  // quests (v4 formula as start)
  budget: (lvl, diff, size, star) => 100 * (1 + 0.25 * (lvl - 1)) * [0.6, 0.8, 1, 1.25, 1.5][star - 1] * 0.25 * ({ easy: 3, medium: 4, hard: 5 })[diff],
  budgetInGold: true,
  winP: { easy: 0.92, medium: 0.78, hard: 0.55 }, injP: { easy: 0.05, medium: 0.15, hard: 0.3 }, injLoss: 0.3,
  drops: { easy: 1, medium: 2, hard: 3 }, goodsDropShare: 0.25, goodsDropBudget: 0.2, goodsDiscount: 0.5,
  unk: (star, lvl) => 2.5 * 1.686 ** ((star - 1) * 2) * (1 + 0.1 * (lvl - 1)), // gold, v4 R
  unkKinds: { recruit: 0.3, captive: 0.2, relic: 0.25, material: 0.25 },
  captiveSell: 1.5, forgeCost: (lvl, star) => 0.3 * 100 * (1 + 0.25 * (lvl - 1)) * 1.3 ** (star - 1),
  healWP: (l) => 10 * l,
  squadSize: (top) => (top < 4 ? 1 : top < 10 ? 2 : 3),
  keep: (wk) => 0.5 / (1 + wk / 40),         // share of Strangers worth hiring (junk rises with the roster)
  skillCap: [9, 15], gearPerStar: 0.3,       // job skill = min(level, cap(week)) + gear
  startGold: 60, startStock: 6, startRooms: 4, startCells: 2, roomCap: [0, 6, 10, 14, 18], cellCap: [0, 3, 6, 9, 12],
  captivesFrom: 2,                           // need tier the base reaches before captive buildings are wanted
  reserveWeeks: 3, buildMatLag: 0, matLag: 0, prReserve: 0,
};

// ---------------------------------------------------------------- data views
const B = {}; for (const b of L.buildings) B[b.name] = b;
const goodTier = {}; for (const g of L.goods) goodTier[g.name] = g.tier;
const goodSrc = {}; for (const g of L.goods) goodSrc[g.name] = g.sources;
const DURABLE = new Set(['woodenware', 'pottery', 'glassware', 'iron tools', 'steel tools']);
const NEED_B = { Food: 'Mess Hall', Drink: 'Tavern', Hygiene: 'Bathhouse', Clothing: 'Laundry', Medicine: 'Infirmary', Entertainment: 'Common Room' };
const DREAD_B = { Keep: "Captives' Yard", Discipline: 'Torture Chamber' };
const PRESTIGE = L.buildings.filter((b) => b.category === 'Prestige').map((b) => b.name);
const PROD = L.buildings.filter((b) => b.category === 'Gatherers' || b.category === 'Workshops').map((b) => b.name);
const MAT = { 1: ['wood'], 2: ['planks', 'stone'], 3: ['iron', 'clay'], 4: ['steel', 'glassware'] };
const resNode = {}; for (const s of RS.sections) s.nodes.forEach((n) => { resNode[n.id] = { ...n, section: s.name, ramp: s.ramp }; });
const depth = (id) => { let d = 0, n = resNode[id]; while (n && n.parents.length) { d++; n = resNode[n.parents[0]]; } return d; };
function introTier(name) {
  const b = B[name];
  if (b.category === 'Captives') return 2;
  if (['Market', 'Training Ground', 'Training Pit', 'Colosseum'].includes(name)) return 2;
  if (name === 'Smithy') return 3;
  if (PROD.includes(name)) return Math.max(1, Math.min(...b.base.goods.map((g) => goodTier[g] || 1)));
  return 1;
}
const maxSlots = (name) => { const j = B[name].jobs[0]; return j ? (j.slots ?? 99) : 0; };

// ---------------------------------------------------------------- rng
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- one walk
export function walk(P, seed = 1, weeks = 240, log = null) {
  const R = rng(seed);
  const S = {
    gold: P.startGold, stock: P.startStock, prHeld: 0, prUse: 0, rooms: P.startRooms, cells: P.startCells,
    owned: new Set(RS.sections.flatMap((s) => s.nodes.filter((n) => n.start).map((n) => n.id)).concat(['Library'])),
    bld: {}, mercs: [], caps: [], relics: 0, relicStars: 0, relicSlots: false, forged: 0, resBought: { Morale: 0, Prestige: 0, Captives: 0, Production: 0, Quest: 0 },
    stats: { noProg: 0, streak: 0, maxStreak: 0, bigGap: 0, maxBigGap: 0, walls: { xp: 0, morale: 0, prestige: 0, gold: 0, goods: 0, mat: 0 }, xpShare: 0, mShare: 0, lvlUps: 0, buys: 0, deaths: 0 },
  };
  for (const n of ['Dormitory', 'Farm', 'Work Yard', 'War Room', 'Inn']) S.bld[n] = newB();
  const newMerc = (fighter) => ({ lvl: 1, xp: 0, fighter, inj: 0, gear: 0 });
  S.mercs.push(newMerc(true), newMerc(true), newMerc(false));
  function newB() { return { tier: 1, eff1: false, ups: new Set(), slots: 1, workers: 0, wsum: 0 }; }
  const cap = (wk) => P.skillCap[0] + (P.skillCap[1] - P.skillCap[0]) * Math.min(1, wk / 200);
  const rows = [];
  let prevMorale = 0, prevPr = 0;

  for (let wk = 1; wk <= weeks; wk++) {
    const ev = [];
    // ---- available goods (fixpoint over built buildings, base goods + yields)
    const made = (bn, g) => S.bld[bn] && (B[bn].base.goods.includes(g) || S.bld[bn].ups.has('y:' + g));
    const avail = new Set();
    for (let changed = true; changed;) {
      changed = false;
      for (const g of L.goods) if (!avail.has(g.name)) {
        for (const s of g.sources) if (made(s.building, g.name) && (s.recipes.length === 0 || s.recipes.some((r) => r.every((i) => avail.has(i))))) { avail.add(g.name); changed = true; break; }
      }
    }
    const matOK = (t) => t <= 0 || MAT[t].some((m) => avail.has(m));
    // ---- served need items per need (building built + staffed later)
    const items = (table, need, bn) => {
      if (!S.bld[bn]) return [];
      return table[need].filter((r, i) => (r.tier === 1 || S.bld[bn].ups.has('t:' + r.label)) && (r.goods.length === 0 || r.goods.some((g) => avail.has(g))));
    };
    // ---- quest (chosen first; the squad is away)
    const fighters = S.mercs.filter((m) => m.fighter).sort((a, b) => b.lvl - a.lvl);
    const top = fighters[0]?.lvl ?? 1;
    const size = Math.min(P.squadSize(top), fighters.length);
    const squad = (fighters.filter((m) => m.inj < 2).length >= size ? fighters.filter((m) => m.inj < 2) : fighters.filter((m) => m.inj < 3)).slice(0, size);
    let quest = null;
    if (squad.length) {
      const qL = Math.round(squad.reduce((a, m) => a + m.lvl, 0) / squad.length);
      const injured = squad.some((m) => m.inj >= 2);
      const diff = injured ? 'easy' : wk % 3 === 0 ? 'hard' : 'medium';
      const lvl = Math.max(1, qL + { easy: -1, medium: 0, hard: 2 }[diff]);
      const wr = S.bld['War Room'] ? S.bld['War Room'].tier : 1;
      const star = Math.min(5, 1 + (R() < 0.15 * (wr - 1) + 0.05 ? 1 : 0) + (wr >= 3 && R() < 0.2 ? 1 : 0));
      quest = { diff, lvl, star, squad };
    }
    const away = new Set(quest ? quest.squad : []);
    // ---- jobs: servers, producers to cover demand, Inn, Prestige, trainer, rest to production
    const home = S.mercs.filter((m) => !away.has(m)).concat(S.caps);
    const skill = (m) => Math.min(m.lvl, cap(wk)) + m.gear;
    home.sort((a, b) => skill(b) - skill(a));
    for (const n in S.bld) { S.bld[n].workers = 0; S.bld[n].wsum = 0; }
    const assign = (bn, n) => { const b = S.bld[bn]; if (!b) return 0; let k = 0; while (k < n && home.length && b.workers < (maxSlots(bn) === 99 ? b.slots : Math.min(b.slots, maxSlots(bn)))) { const m = home.shift(); b.workers++; b.wsum += P.W(skill(m)); m.job = bn; k++; } return k; };
    for (const m of S.mercs.concat(S.caps)) m.job = null;
    assign('Mess Hall', 1);
    if (S.mercs.some((m) => m.inj >= 2)) assign('Infirmary', 1);
    if (S.mercs.length < S.rooms) assign('Inn', 1);
    if (S.bld.Library) assign('Library', 2);
    for (const bn of PRESTIGE) if (bn !== 'Library' && bn !== 'Colosseum') assign(bn, 1);
    if (S.gold > 20 * S.mercs.reduce((a, m) => a + P.wage(m.lvl), 0)) assign('Market', 1);
    // demand estimate (every built need building assumed served)
    const servingNeed = (need) => !!S.bld[NEED_B[need]];
    const basket = (its) => { const gs = its.filter((r) => r.goods.length); if (!gs.length) return 0; return gs.reduce((a, r) => { const g = r.goods.find((x) => avail.has(x)); return a + P.value[goodTier[g]] * (DURABLE.has(g) ? P.durable : 1); }, 0) / gs.length; };
    let demand = 0;
    const needItems = {};
    for (const need in NEED_B) { needItems[need] = servingNeed(need) ? items(L.needs, need, NEED_B[need]) : []; demand += S.mercs.length * P.Q * basket(needItems[need]); }
    const dreadItems = {};
    for (const d in DREAD_B) { const bn = DREAD_B[d]; const on = S.bld[bn] && (bn === "Captives' Yard" || S.bld[bn].workers > 0); dreadItems[d] = on ? items(L.dreads, d, bn) : []; demand += S.caps.length * 2 * P.Q * basket(dreadItems[d]); }
    // toggles running (production + Prestige buildings) consume half their extra output
    const prodUsed = PROD.filter((bn) => S.bld[bn] && [...avail].some((g) => made(bn, g)));
    const prodEff = (bn) => { const b = S.bld[bn]; return 1 + (b.eff1 ? P.eff1 : 0) + P.effTier * (b.tier - 1) + P.effToggle * [...b.ups].filter((u) => u.startsWith('t:')).length; };
    const basketGoods = new Set(Object.values(needItems).concat(Object.values(dreadItems)).flat().flatMap((r) => r.goods.filter((g) => avail.has(g))));
    const feeds = prodUsed.filter((bn) => [...basketGoods].some((g) => made(bn, g) || L.goods.some((x) => basketGoods.has(x.name) && x.sources.some((s2) => made(s2.building, x.name) && s2.recipes.some((r) => r.some((i) => made(bn, i)))))));
    const slotsOf = (bn) => (maxSlots(bn) === 99 ? S.bld[bn].slots : Math.min(S.bld[bn].slots, maxSlots(bn)));
    for (const bn of feeds) assign(bn, 1);
    const prodOut = () => prodUsed.reduce((a, bn) => a + S.bld[bn].wsum * prodEff(bn), 0);
    let guard = 0;
    while (prodOut() < demand * 1.25 && home.length && guard++ < 50) { const bn = (feeds.length ? feeds : prodUsed).find((n) => S.bld[n].workers < slotsOf(n)); if (!bn) break; assign(bn, 1); }
    for (const need in NEED_B) assign(NEED_B[need], 1);
    assign('Torture Chamber', 1);
    if (S.mercs.length < S.rooms || P.innAlways) assign('Inn', 1);
    if (S.bld.Colosseum) { const c = S.caps.filter((m) => !m.job); S.bld.Colosseum.workers = Math.min(c.length, S.bld.Colosseum.slots); }
    if (S.bld['Training Ground']) assign('Training Ground', 1);
    if (S.bld.Market) assign('Market', 1);
    const spare = home.length;
    assign('Common Room', 3); assign('Torture Chamber', 3);
    while (home.length && guard++ < 200) { const bn = prodUsed.find((n) => S.bld[n].workers < slotsOf(n)); if (!bn) break; assign(bn, 1); }
    const idle = home.length;
    for (const need in NEED_B) if (S.bld[NEED_B[need]] && !S.bld[NEED_B[need]].workers) needItems[need] = [];
    const servingNow = (need) => S.bld[NEED_B[need]] && S.bld[NEED_B[need]].workers > 0;
    // ---- home work
    let supply = prodOut();
    // toggles' input
    let toggleCost = 0;
    for (const bn of [...prodUsed, ...PRESTIGE]) if (S.bld[bn]) { const nt = [...S.bld[bn].ups].filter((u) => u.startsWith('t:')).length; toggleCost += P.toggleInput * P.effToggle * nt * S.bld[bn].wsum; }
    S.stock += supply - toggleCost;
    // ---- consumption; shortage cuts all baskets proportionally (coarse)
    const served = Math.min(1, S.stock / Math.max(demand, 1e-9));
    S.stock -= demand * served;
    // ---- Morale and Terror
    const svc = (bn) => (S.bld[bn] ? S.bld[bn].wsum * prodEffAny(bn) / P.servicePerWP : 0);
    function prodEffAny(bn) { const b = S.bld[bn]; return 1 + (b.eff1 ? P.eff1 : 0) + P.effTier * (b.tier - 1); }
    let morale = 0;
    for (const need in NEED_B) if (servingNow(need)) morale += needItems[need].reduce((a, r) => a + r.tier, 0) * served + svc(NEED_B[need]);
    if (!servingNow('Food')) morale += P.foodPenalty;
    let terror = 0;
    for (const d in DREAD_B) terror += 2 * dreadItems[d].reduce((a, r) => a + r.tier, 0) * served + (DREAD_B[d] === "Captives' Yard" ? (S.bld[DREAD_B[d]] ? prodEffAny(DREAD_B[d]) : 0) : svc(DREAD_B[d]));
    // ---- Prestige held (small sources + Prestige buildings)
    let pr = 0;
    for (const bn in S.bld) { pr += P.prPerBuilding + P.prPerUpgrade * (S.bld[bn].ups.size + (S.bld[bn].tier - 1) + (S.bld[bn].eff1 ? 1 : 0) + Math.max(0, S.bld[bn].slots - 1)); }
    pr += P.prPerUpgrade * (S.rooms - P.startRooms + (S.bld['Captive Quarters'] ? S.cells - P.startCells : 0));
    pr += P.prPerRelic * S.relics + P.prPerRelicStar * S.relicStars;
    for (const bn of PRESTIGE) if (S.bld[bn]) { const b = S.bld[bn]; const out = bn === 'Colosseum' ? b.workers * P.W(Math.min(4, cap(wk))) : b.wsum; pr += out > 0 ? P.prRate / maxSlots(bn) * out * prodEff(bn) + P.prPerTier * b.tier : 0; }
    S.prHeld = Math.floor(pr);
    // ---- quest resolves
    if (quest) {
      const { diff, lvl, star, squad } = quest;
      let budget = P.budget(lvl, diff, squad.length, star); if (!P.budgetInGold) budget *= P.peg;
      const win = R() < P.winP[diff];
      const frac = win ? 1 : 0.4;
      let gold = budget;
      const nd = win ? P.drops[diff] : Math.floor(P.drops[diff] / 2);
      for (let i = 0; i < nd; i++) {
        if (R() < P.goodsDropShare) { const v = budget * P.goodsDropBudget; gold -= v; S.stock += v / P.peg / P.goodsDiscount; ev.push('goods'); continue; }
        const st = 1 + (R() < 0.25 + 0.1 * (star - 1) ? 0.5 : 0) + (R() < 0.05 * star ? 0.5 : 0);
        const v = P.unk(st, lvl); gold -= v;
        const r = R(); let kind = 'recruit', acc = 0; for (const k in P.unkKinds) { acc += P.unkKinds[k]; if (r < acc) { kind = k; break; } }
        ev.push('unknown');
        if (kind === 'recruit') stranger(st);
        else if (kind === 'captive') { if (S.bld['Captive Quarters'] && S.caps.length < S.cells) { S.caps.push({ lvl: 1, xp: 0, gear: 0 }); ev.push('BIG captive'); } else S.gold += v * P.captiveSell; }
        else if (kind === 'relic') { if (S.relicSlots && S.relics < Object.keys(S.bld).length + S.rooms) { S.relics++; S.relicStars += relicStar(lvl, st); ev.push('relic'); } else S.gold += v; }
        else { if (S.bld.Smithy && S.gold > P.forgeCost(lvl, st) + reserve()) { S.gold -= P.forgeCost(lvl, st); const m = S.mercs[Math.floor(R() * S.mercs.length)]; const g = P.gearPerStar * (st + 0.5); if (g > m.gear) m.gear = g; S.forged++; ev.push('gear'); } else S.gold += v; }
      }
      S.gold += Math.max(0, gold) * frac;
      const qx = P.xpQuest[diff] * (1 + P.xpQuestPerLvl * (lvl - 1));
      for (const m of squad) { m.xp += qx; if (R() < P.injP[diff] + (win ? 0 : P.injLoss)) { m.inj++; if (m.inj >= 4) { S.mercs.splice(S.mercs.indexOf(m), 1); S.stats.deaths++; ev.push('DEATH'); } } }
    }
    function reserve() { return P.reserveWeeks * S.mercs.reduce((a, m) => a + P.wage(m.lvl), 0); }
    function stranger(st) {
      if (R() < P.keep(wk) * (1 + 0.3 * (st - 1))) {
        if (S.mercs.length < S.rooms) { S.mercs.push(newMerc(R() < 0.5)); ev.push('BIG recruit'); }
        else { const worst = S.mercs.reduce((a, m) => (m.lvl < a.lvl ? m : a)); if (worst.lvl <= 3) { Object.assign(worst, newMerc(R() < 0.5)); ev.push('BIG recruit'); } }
      }
    }
    function relicStar(lvl, st) { return Math.min(st + 0.5 * R() * 2, 1 + Math.floor((Math.min(lvl, 20) - 1) / 2) * 0.5 + 0.5); }
    // Market: buy relic Unknowns with idle gold (2x value), place them
    if (P.marketRelics && S.bld.Market && S.bld.Market.workers && S.relicSlots) {
      const ml = Math.round(S.mercs.reduce((a, m) => a + m.lvl, 0) / S.mercs.length);
      for (let i = 0; i < P.marketRelics; i++) { const price = P.marketMarkup * P.unk(1.5, ml); if (S.gold < price + 10 * reserve() / P.reserveWeeks) break;
        S.gold -= price; const rs = relicStar(ml, 1.5);
        if (S.relics < Object.keys(S.bld).length + S.rooms) { S.relics++; S.relicStars += rs; ev.push('relic'); }
        else if (rs > S.relicStars / S.relics + 0.25) { S.relicStars += rs - S.relicStars / S.relics; ev.push('relic'); } }
    }
    // Inn
    if (S.bld.Inn && S.bld.Inn.workers) stranger(1 + 0.5 * (S.bld.Inn.tier - 1) * 0.5);
    // healing
    if (S.bld.Infirmary && S.bld.Infirmary.workers) { let wp = S.bld.Infirmary.wsum * prodEffAny('Infirmary'); for (const m of S.mercs.filter((x) => x.inj).slice(0, 2)) { m.heal = (m.heal || 0) + wp / 2; if (m.heal >= P.healWP(m.lvl)) { m.heal = 0; m.inj--; } } }
    // wages
    S.gold -= S.mercs.reduce((a, m) => a + P.wage(m.lvl), 0);
    // XP and level-up clicks
    for (const m of S.mercs) if (!away.has(m)) m.xp += m.job === 'Training Ground' ? P.xpTrainee * 2 : P.xpHome;
    for (const c of S.caps) c.xp += P.xpHome;
    let mWalled = 0, xWalled = 0;
    for (const m of S.mercs) {
      while (m.lvl < 20 && m.xp >= P.xpNeed(m.lvl) && morale >= P.moraleNeed[m.lvl + 1]) { m.xp -= P.xpNeed(m.lvl); m.lvl++; S.stats.lvlUps++; ev.push('BIG lvl'); }
      if (m.lvl < 20) { if (m.xp >= P.xpNeed(m.lvl)) mWalled++; else xWalled++; }
    }
    for (const c of S.caps) while (c.lvl < 20 && c.xp >= P.xpNeed(c.lvl) && terror >= P.moraleNeed[c.lvl + 1]) { c.xp -= P.xpNeed(c.lvl); c.lvl++; ev.push('BIG cap lvl'); }
    // ---- spending: the wish list, greedy in priority order
    const needTier = Math.max(0, ...Object.values(needItems).flat().map((r) => r.tier));
    let matWant = 0, blocked = null;
    if (!P.planner) {
    let cands = wishList(false);
    { const first = cands.find((c) => c.pri <= 3 && shortOf(c)); if (first && shortOf(first) === 'prestige') cands = wishList(true); if (first && shortOf(first) === 'mat') { matWant = first.mat; cands = wishList(false); } }
    const saving = new Set();
    for (const c of cands) {
      if ((saving.has('prestige') && c.pr > 0) || (saving.has('gold') && c.gold > 0) || (saving.has('goods') && c.goods > 0)) continue;
      if (c.pri > 3 && saving.has('mat') && c.pr > 0) continue;
      const short = shortOf(c);
      if (!short) { pay(c); ev.push('BIG ' + c.kind + ':' + c.b); S.stats.buys++; }
      else { if (!blocked && c.pri <= 2) blocked = { c, short }; if (c.pri <= 3) saving.add(short); }
    }
    } else blocked = plan();
    if (blocked) S.stats.walls[blocked.short] = (S.stats.walls[blocked.short] || 0) + 1;
    S.stats.walls.morale += mWalled > 0 ? 1 : 0;
    { const n = S.mercs.filter((m) => m.lvl < 20).length || 1; S.stats.mShare += mWalled / n / weeks; S.stats.xpShare += xWalled / n / weeks; }
    function shortOf(c) {
      if (c.pr > 0 && S.prHeld - S.prUse < c.pr + (c.pri >= 4 ? Math.min(10, P.prReserve * S.prHeld) : 0)) return 'prestige';
      if (!matOK(c.mat)) return 'mat';
      if (S.stock < c.goods + demand) return 'goods';
      if (S.gold < c.gold + reserve()) return 'gold';
      return null;
    }
    function pay(c) {
      S.prUse += c.pr; S.stock -= c.goods; S.gold -= c.gold; c.apply();
    }
    function wishList(promote) {
      const out = [];
      const add = (pri, kind, b, t, pr, apply, extraGold = 0) => out.push({ pri, kind, b, t, pr: Math.round(pr), goods: kind === 'research' ? 0 : costOf(kind, t).g, gold: (kind === 'research' ? 0 : costOf(kind, t).gold) + extraGold, mat: kind === 'research' ? 0 : Math.max(1, t - (kind === 'build' ? P.buildMatLag : P.matLag)), apply });
      function costOf(kind, t) { const k = kind === 'build' ? 'build' : kind === 'tier' ? 'tier' : kind === 'slot' || kind === 'room' ? 'slot' : 'node'; return { g: P.costG[k][t], gold: P.costGold[k][t] }; }
      const workersFree = spare;
      // research
      for (const id in resNode) if (!S.owned.has(id) && resNode[id].parents.every((p) => S.owned.has(p))) {
        const n = resNode[id];
        const cost = n.section === 'Morale' ? P.resMorale[0] + P.resMorale[1] * S.resBought.Morale : n.section === 'Prestige' ? P.resPrestige[0] + P.resPrestige[1] * S.resBought.Prestige : P.resOther[0] + P.resOther[1] * depth(id) + P.resOther[2] * S.resBought[n.section];
        let pri = 6;
        if (id === 'Mess Hall') pri = 0;
        else if (n.section === 'Morale') pri = workersFree >= 1 ? 3 : 7;
        else if (n.section === 'Prestige') pri = PRESTIGE.filter((x) => S.bld[x]).length < 1 + Math.floor(S.mercs.length / 4) ? 0.8 : workersFree >= 1 ? 4 : 7;
        else if (n.section === 'Production') pri = wantedBy(id) ? (spare >= 1 ? 2 : 6) : 6;
        else if (n.section === 'Captives') pri = needTier >= P.captivesFrom ? (maxSlots(id) === 0 ? 2 : spare >= 1 ? 5 : 7) : 9;
        else pri = spare >= 1 ? 5 : 7;
        add(pri, 'research', id, 0, cost, () => { S.owned.add(id); S.resBought[n.section]++; });
      }
      // builds
      for (const id of S.owned) if (!S.bld[id] && B[id]) {
        const t = introTier(id);
        let pri = id === 'Library' || id === 'Mess Hall' ? 0 : NEED_B_INV[id] ? 1 : PROD.includes(id) ? 2 : PRESTIGE.includes(id) ? 4 : 5;
        if (PRESTIGE.includes(id)) pri = 0.8; else if (pri > 0 && maxSlots(id) > 0 && spare < 1) pri = 7;
        add(pri, 'build', id, t, 0, () => { S.bld[id] = newB(); if (id === 'Captive Quarters') S.cells = P.startCells; });
      }
      // upgrades on owned buildings
      for (const bn in S.bld) {
        const b = S.bld[bn], card = B[bn]; if (!card) continue;
        const isNeed = !!NEED_B_INV[bn] || !!DREAD_B_INV[bn];
        if (!b.eff1 && bn !== 'Dormitory' && bn !== 'Captive Quarters') add(6, 'eff1', bn, 1, P.upPNode ? P.upPNode[1] : P.upP.other * P.upPTierMul[1], () => { b.eff1 = true; });
        if (b.tier < 4) {
          const t = b.tier + 1;
          let pri = 6;
          if (isNeed) pri = card.upgrades.some((u) => u.tier === t && u.kind === 'toggle' && rowGoodsOK(bn, u.name)) ? 1 : 6;
          else if (PROD.includes(bn) && (b.workers > 0 || card.upgrades.some((u) => u.kind === 'yield' && u.tier === t && wantedGood(u.good)))) pri = 2;
          else if (PRESTIGE.includes(bn) && b.workers > 0) pri = 4;
          else if (bn === 'Dormitory' && S.rooms >= P.roomCap[b.tier] && S.mercs.length >= S.rooms - 1) pri = 0.9;
          else if (bn === 'Captive Quarters' && S.cells >= P.cellCap[b.tier]) pri = 1.5;
          add(pri, 'tier', bn, t, P.upPStep ? P.upPStep[t] : P.upP.tier * P.upPTierMul[t], () => { b.tier = t; });
        }
        for (const u of card.upgrades) {
          if (u.tier > b.tier || u.kind === 'special') continue;
          const key = (u.kind === 'yield' ? 'y:' + u.good : 't:' + u.name); if (b.ups.has(key)) continue;
          let pri = 6, extra = 0;
          if (isNeed) { if (!rowGoodsOK(bn, u.name)) continue; pri = 1; }
          else if (u.kind === 'yield') { pri = wantedGood(u.good) ? 2 : 6; const g = L.goods.find((x) => x.name === u.good); if (g && g.raw && u.tier > 0) extra = P.seedUnits * P.value[g.tier] * P.peg * P.marketMarkup; }
          else if (PROD.includes(bn)) pri = b.workers > 0 ? 5 : 8;
          else if (PRESTIGE.includes(bn)) pri = b.workers > 0 ? 4 : 8;
          add(pri, 'up', bn, u.tier, P.upPNode ? P.upPNode[u.tier] : P.upP.other * P.upPTierMul[u.tier], () => { b.ups.add(key); }, extra);
        }
        // relic slots: one research-like node once any building is tier 2
        // job slots
        const ms = maxSlots(bn);
        if (ms > 1 && b.slots < ms && (ms === 99 || slotOpen(bn, b))) {
          const k = b.slots; const t = Math.min(4, Math.max(1, b.tier));
          const pri = ms === 99 ? (b.workers >= b.slots && idle > 0 ? 2 : 8) : (bn === 'Common Room' || bn === 'Torture Chamber' ? 5 : 4);
          const c = { pri, kind: 'slot', b: bn, t, pr: P.upP.slot + (k - 1), goods: P.costG.slot[t] * (1 + P.slotGrow * (k - 1)), gold: P.costGold.slot[t] * (1 + P.slotGrow * (k - 1)), mat: Math.max(1, t - P.matLag), apply: () => { b.slots++; } };
          out.push(c);
        }
      }
      if (S.bld.Dormitory && S.rooms < P.roomCap[S.bld.Dormitory.tier]) { const k = S.rooms - P.startRooms; const t = S.bld.Dormitory.tier; out.push({ pri: S.mercs.length >= S.rooms - 1 ? 0.9 : 6, kind: 'room', b: 'Dormitory', t, pr: P.upP.room + k, goods: P.costG.slot[t] * (1 + P.slotGrow * k * 0.5), gold: P.costGold.slot[t] * (1 + P.slotGrow * k * 0.5), mat: Math.max(1, t - P.matLag), apply: () => { S.rooms++; } }); }
      if (S.bld['Captive Quarters'] && S.cells < P.cellCap[S.bld['Captive Quarters'].tier]) { const k = S.cells - P.startCells; const t = Math.max(2, S.bld['Captive Quarters'].tier); out.push({ pri: S.caps.length >= S.cells - 1 ? 1.5 : 6, kind: 'cell', b: 'Captive Quarters', t, pr: P.upP.room + k, goods: P.costG.slot[t] * (1 + P.slotGrow * k * 0.5), gold: P.costGold.slot[t] * (1 + P.slotGrow * k * 0.5), mat: Math.max(1, t - P.matLag), apply: () => { S.cells++; } }); }
      if (!S.relicSlots && Object.values(S.bld).some((b) => b.tier >= 2)) out.push({ pri: 4, kind: 'relicslot', b: '-', t: 2, pr: P.upP.tier, goods: P.costG.node[2], gold: P.costGold.node[2], mat: Math.max(1, 2 - P.matLag), apply: () => { S.relicSlots = true; } });
      if (promote) for (const c of out) if (PRESTIGE.includes(c.b) && c.kind !== 'eff1') c.pri = 0.5;
      if (matWant) for (const c of out) { const mk = MAT[matWant]; const makes = (bn) => B[bn] && (B[bn].base.goods.some((g) => mk.includes(g)) || B[bn].upgrades.some((u) => u.kind === 'yield' && mk.includes(u.good)));
        if (makes(c.b) && (c.kind === 'research' || c.kind === 'build' || c.kind === 'tier' || (c.kind === 'up' && mk.some((g) => c.b && B[c.b].upgrades.some((u) => u.good === g && u.tier === c.t))))) c.pri = 0.85; }
      if (S.mercs.some((m) => m.inj >= 2)) for (const c of out) if (c.b === 'Infirmary' && (c.kind === 'research' || c.kind === 'build')) c.pri = 0.5;
      out.sort((a, b) => a.pri - b.pri || (a.pr + a.goods + a.gold / P.peg) - (b.pr + b.goods + b.gold / P.peg));
      return out.filter((c) => c.pri <= 6);
    }
    function slotOpen(bn, b) { const note = B[bn].jobs[0].note || ''; const m = [...note.matchAll(/slot (\d) at T(\d)/g)]; for (const x of m) if (+x[1] === b.slots + 1) return b.tier >= +x[2]; return true; }
    function rowGoodsOK(bn, label) {
      const tbl = DREAD_B_INV[bn] ? L.dreads[DREAD_B_INV[bn]] : L.needs[NEED_B_INV[bn]]; if (!tbl) return true;
      const r = tbl.find((x) => x.label === label); return !r || r.goods.length === 0 || r.goods.some((g) => avail.has(g));
    }
    function wantedGood(g) {
      // a good used by an item in an opened need/dread up to its next tier, or a material for next-tier costs
      for (const [need, bn] of Object.entries(NEED_B)) if (S.bld[bn]) for (const r of L.needs[need]) if (r.tier <= S.bld[bn].tier + 1 && r.goods.includes(g)) return true;
      for (const [d, bn] of Object.entries(DREAD_B)) if (S.bld[bn]) for (const r of L.dreads[d]) if (r.tier <= S.bld[bn].tier + 1 && r.goods.includes(g)) return true;
      const tmax = Math.max(...Object.values(S.bld).map((b) => b.tier)) + 1;
      for (let t = 1; t <= Math.min(4, tmax); t++) if (MAT[t].includes(g)) return true;
      // or an input of a wanted good
      return false;
    }
    function wantedBy(id) { return B[id] && (B[id].base.goods.some(wantedGood) || B[id].upgrades.some((u) => u.kind === 'yield' && wantedGood(u.good)) || inputOfWanted(id)); }
    function inputOfWanted(id) { const goods = [...B[id].base.goods, ...B[id].upgrades.filter((u) => u.kind === 'yield').map((u) => u.good)]; return L.goods.some((g) => wantedGood(g.name) && !avail.has(g.name) && g.sources.some((s) => s.recipes.some((r) => r.some((i) => goods.includes(i))))); }
    // ---- the planner: a sensible player's goal list, phase by phase, dependencies resolved
    function plan() {
      const res = (id) => { const n = resNode[id]; const cost = n.section === 'Morale' ? P.resMorale[0] + P.resMorale[1] * S.resBought.Morale : n.section === 'Prestige' ? P.resPrestige[0] + P.resPrestige[1] * S.resBought.Prestige : P.resOther[0] + P.resOther[1] * depth(id) + P.resOther[2] * S.resBought[n.section];
        return { kind: 'research', b: id, pr: cost, goods: 0, gold: 0, mat: 0, apply: () => { S.owned.add(id); S.resBought[n.section]++; } }; };
      const ml = (t) => Math.max(1, t - P.matLag);
      const nodeP = (t) => (P.upPNode ? P.upPNode[t] : P.upP.other);
      const stepP = (t) => (P.upPStep ? P.upPStep[t] : P.upP.tier);
      const firstJob = new Set(['Mess Hall', 'Library']);
      // resolvers return: null (met), 'skip' (not now), or a step
      function bld(id) {
        if (S.bld[id]) return null;
        if (maxSlots(id) > 0 && spare < 1 && !forceBuild && !firstJob.has(id) && !(PRESTIGE.includes(id) && PRESTIGE.filter((x) => S.bld[x]).length < 1 + Math.floor((S.mercs.length + S.caps.length) / P.prestigePer))) return 'skip';
        if (!S.owned.has(id)) { const n = resNode[id]; for (const p2 of n.parents) { const r = bld(p2); if (r) return r; } return res(id); }
        const t = introTier(id); const m = Math.max(1, t - P.buildMatLag); if (!matOK(m)) return mat(m);
        return { kind: 'build', b: id, pr: 0, goods: P.costG.build[t], gold: P.costGold.build[t], mat: m, apply: () => { S.bld[id] = newB(); } };
      }
      function tier(id, t) {
        const r = bld(id); if (r) return r; const b = S.bld[id]; if (b.tier >= t) return null;
        const nt = b.tier + 1; if (!matOK(ml(nt))) return mat(ml(nt));
        return { kind: 'tier', b: id, pr: stepP(nt), goods: P.costG.tier[nt], gold: P.costGold.tier[nt], mat: ml(nt), apply: () => { b.tier = nt; } };
      }
      function up(id, u) {
        const key = u.kind === 'yield' ? 'y:' + u.good : 't:' + u.name;
        if (S.bld[id] && S.bld[id].ups.has(key)) return null;
        const r = tier(id, u.tier); if (r) return r; if (!matOK(ml(u.tier))) return mat(ml(u.tier));
        let extra = 0; const g = u.kind === 'yield' && L.goods.find((x) => x.name === u.good); if (g && g.raw) extra = P.seedUnits * P.value[g.tier] * P.peg * P.marketMarkup;
        return { kind: 'up', b: id, pr: nodeP(u.tier), goods: P.costG.node[u.tier], gold: P.costGold.node[u.tier] + extra, mat: ml(u.tier), apply: () => { S.bld[id].ups.add(key); } };
      }
      const seen = new Set();
      function good(g) {
        if (avail.has(g)) return null; if (seen.has(g)) return 'skip'; seen.add(g);
        try {
          const srcs = goodSrc[g].slice().sort((a, b) => (S.bld[b.building] ? 1 : 0) - (S.bld[a.building] ? 1 : 0));
          for (const sr of srcs) {
            const isBase = B[sr.building].base.goods.includes(g);
            const u = B[sr.building].upgrades.find((x) => x.kind === 'yield' && x.good === g);
            let r = isBase ? bld(sr.building) : u ? up(sr.building, u) : 'skip';
            if (r === 'skip') continue; if (r) return r;
            if (sr.recipes.length) { const rec = sr.recipes.find((x) => x.every((i) => avail.has(i))) || sr.recipes[0]; for (const i of rec) { r = good(i); if (r) return r; } }
            return null;
          }
          return 'skip';
        } finally { seen.delete(g); }
      }
      let forceBuild = false;
      function mat(t) { if (matOK(t)) return null; const was = forceBuild; forceBuild = true; try { for (const g of MAT[t]) { const r = good(g); if (r !== 'skip') return r; } return 'skip'; } finally { forceBuild = was; } }
      function item(table, key, bn, row) {
        if (row.tier > 1 && S.bld[bn] && S.bld[bn].ups.has('t:' + row.label) && (row.goods.length === 0 || row.goods.some((g) => avail.has(g)))) return null;
        let r = bld(bn); if (r) return r;
        if (row.tier === 1 && (row.goods.length === 0 || row.goods.some((g) => avail.has(g)))) return null;
        if (row.goods.length && !row.goods.some((g) => avail.has(g))) { for (const g of row.goods) { r = good(g); if (r !== 'skip') break; } if (r) return r; }
        if (row.tier === 1) return null;
        const u = B[bn].upgrades.find((x) => x.kind === 'toggle' && x.name === row.label); if (!u) return null;
        return up(bn, u);
      }
      function rooms(n) { if (S.rooms >= n || S.mercs.length < S.rooms - 1) return null; const d = S.bld.Dormitory; const cap2 = P.roomCap[d.tier];
        if (S.rooms >= cap2) return tier('Dormitory', d.tier + 1); const k = S.rooms - P.startRooms; const t = d.tier;
        return { kind: 'room', b: 'Dormitory', pr: P.upP.room + k, goods: P.costG.slot[t] * (1 + P.slotGrow * k * 0.5), gold: P.costGold.slot[t] * (1 + P.slotGrow * k * 0.5), mat: ml(t), apply: () => { S.rooms++; } }; }
      function cells(n) { let r = bld('Captive Quarters'); if (r) return r; if (S.cells >= n || S.caps.length < S.cells - 1) return null; const d = S.bld['Captive Quarters'];
        if (S.cells >= P.cellCap[d.tier]) return tier('Captive Quarters', d.tier + 1); const k = S.cells - P.startCells; const t = Math.max(2, d.tier);
        return { kind: 'cell', b: 'Captive Quarters', pr: P.upP.room + k, goods: P.costG.slot[t] * (1 + P.slotGrow * k * 0.5), gold: P.costGold.slot[t] * (1 + P.slotGrow * k * 0.5), mat: ml(t), apply: () => { S.cells++; } }; }
      function relicSlot() { if (S.relicSlots) return null; return { kind: 'relicslot', b: '-', pr: stepP(2), goods: P.costG.node[2], gold: P.costGold.node[2], mat: ml(2), apply: () => { S.relicSlots = true; } }; }
      function slot(id) { const b = S.bld[id]; if (!b) return null; const ms = maxSlots(id); if (ms <= 1 || b.slots >= ms || !slotOpen(id, b) || spare < 1) return null; const k = b.slots; const t = Math.max(1, b.tier);
        return { kind: 'slot', b: id, pr: P.upP.slot + (k - 1), goods: P.costG.slot[t] * (1 + P.slotGrow * (k - 1)), gold: P.costGold.slot[t] * (1 + P.slotGrow * (k - 1)), mat: ml(t), apply: () => { b.slots++; } }; }
      // the goal list
      const goals = [];
      const NEEDS = ['Food', 'Drink', 'Medicine', 'Hygiene', 'Clothing', 'Entertainment'];
      const PRB = [['Garden'], ['Guild Hall', 'Museum'], ['Armory', 'Salon'], ['Zoo', 'Colosseum']];
      if (S.mercs.some((m) => m.inj >= 2)) { const was = forceBuild; goals.push(() => { forceBuild = true; const r = bld('Infirmary'); forceBuild = was; return r; }); }
      goals.push(() => bld('Library'), () => bld('Mess Hall'));
      for (let N = 1; N <= 4; N++) {
        goals.push(() => rooms(P.roomCap[N]));
        for (const pb of PRB[N - 1]) goals.push(() => bld(pb));
        if (N === 2) goals.push(relicSlot, () => bld('Market'));
        for (const pb of PRESTIGE) { goals.push(() => (S.bld[pb] ? tier(pb, N) : null)); for (const u of B[pb].upgrades) if (u.tier === N) goals.push(() => (S.bld[pb] ? up(pb, u) : null)); goals.push(() => slot(pb)); }
        for (const need of NEEDS) goals.push(() => bld(NEED_B[need]));
        for (const need of NEEDS) for (const row of L.needs[need]) if (row.tier === N) goals.push(() => (S.bld[NEED_B[need]] ? item(L.needs, need, NEED_B[need], row) : null));
        if (N >= P.captivesFrom) { goals.push(() => cells(P.cellCap[N])); goals.push(() => bld("Captives' Yard"));
          for (const row of L.dreads.Keep) if (row.tier === N) goals.push(() => (S.bld["Captives' Yard"] ? item(L.dreads, 'Keep', "Captives' Yard", row) : null)); }
        if (N >= 3) { goals.push(() => bld('Torture Chamber')); for (const row of L.dreads.Discipline) if (row.tier <= N) goals.push(() => (S.bld['Torture Chamber'] ? item(L.dreads, 'Discipline', 'Torture Chamber', row) : null)); }
        if (N === 2) goals.push(() => tier('War Room', 2), () => bld('Infirmary'));
        if (N >= 3) goals.push(() => tier('War Room', N), () => tier('Inn', N - 1), () => bld('Training Ground'));
        for (const pb of PROD) goals.push(() => (S.bld[pb] && S.bld[pb].workers ? tier(pb, N) : null));
        goals.push(() => slot('Common Room'), () => slot('Torture Chamber'));
      }
      // walk the list; a blocked step saves its currency, later steps may use the others
      let first = null; const saving = new Set(); let buys = 0;
      if (process.env.DBG && +process.env.DBG === wk) { console.log('mat2', JSON.stringify(mat(2)), 'planks', JSON.stringify(good('planks')), 'stone', JSON.stringify(good('stone')), 'ws', JSON.stringify(bld('Workshop')), 'owned', S.owned.has('Workshop'), 'spare', spare); }
      if (process.env.DBG && +process.env.DBG === wk) for (const gfn of goals) { const r = gfn(); if (r) console.log('goal', typeof r === 'string' ? r : r.kind + ':' + r.b + ' ' + shortOf({ ...r, pri: 1 }), gfn.toString().slice(6, 60)); }
      for (const gfn of goals) {
        for (let k = 0; k < 6 && buys < P.maxBuys; k++) {
          const st = gfn(); if (!st || st === 'skip') break;
          let short = shortOf({ ...st, pri: 1 });
          if (short === 'goods' && P.marketGoods && S.bld.Market && S.bld.Market.workers) { const need2 = st.goods + demand - S.stock; const price = need2 * P.value[1] * P.peg * P.marketMarkup;
            if (S.gold >= price + st.gold + reserve()) { S.gold -= price; S.stock += need2; S.stats.mktGoods = (S.stats.mktGoods || 0) + price; short = shortOf({ ...st, pri: 1 }); } }
          if (short) { if (!first) first = { c: st, short }; saving.add(short === 'mat' ? 'goods' : short); break; }
          if ((saving.has('prestige') && st.pr > 0) || (saving.has('gold') && st.gold > 0) || (saving.has('goods') && st.goods > 0)) break;
          pay(st); buys++; ev.push('BIG ' + st.kind + ':' + st.b); S.stats.buys++;
          if (['build', 'up'].includes(st.kind)) recomputeAvail();
        }
      }
      return first;
    }
    function recomputeAvail() { for (let changed = true; changed;) { changed = false; for (const g of L.goods) if (!avail.has(g.name)) for (const s2 of g.sources) if (made(s2.building, g.name) && (s2.recipes.length === 0 || s2.recipes.some((r) => r.every((i) => avail.has(i))))) { avail.add(g.name); changed = true; break; } } }
    // ---- progress bookkeeping
    const small = ev.length > 0 || S.prHeld > prevPr || morale > prevMorale;
    const big = ev.some((e) => e.startsWith('BIG'));
    if (!small) { S.stats.noProg++; S.stats.streak++; S.stats.maxStreak = Math.max(S.stats.maxStreak, S.stats.streak); } else S.stats.streak = 0;
    if (!big) { S.stats.bigGap++; S.stats.maxBigGap = Math.max(S.stats.maxBigGap, S.stats.bigGap); } else S.stats.bigGap = 0;
    S.stats.walls.xp += xWalled === S.mercs.filter((m) => m.lvl < 20).length && xWalled > 0 ? 1 : 0;
    prevMorale = morale; prevPr = S.prHeld;
    const lv = S.mercs.map((m) => m.lvl);
    rows.push({ wk, mercs: S.mercs.length, rooms: S.rooms, caps: S.caps.length, top: Math.max(...lv), mean: +(lv.reduce((a, b) => a + b, 0) / lv.length).toFixed(1), morale: +morale.toFixed(1), nextNeed: P.moraleNeed[Math.min(20, Math.max(...lv) + 1)], mWalled, terror: +terror.toFixed(1), pr: S.prHeld, prUse: S.prUse, gold: Math.round(S.gold), stock: +S.stock.toFixed(1), supply: +supply.toFixed(1), demand: +demand.toFixed(1), needTier, nBld: Object.keys(S.bld).length, idle, quest: quest ? `${quest.diff[0]}${quest.lvl}x${quest.squad.length}` : '-', blocked: blocked ? `${blocked.c.kind}:${blocked.c.b}(${blocked.short})` : '', ev: ev.filter((e) => e.startsWith('BIG')).map((e) => e.slice(4)).join(' ') });
  }
  return { rows, stats: S.stats, S };
}
const NEED_B_INV = Object.fromEntries(Object.entries(NEED_B).map(([k, v]) => [v, k]));
const DREAD_B_INV = Object.fromEntries(Object.entries(DREAD_B).map(([k, v]) => [v, k]));

// ---------------------------------------------------------------- iterations (each a patch on the last)
export const ITER = [
  {},                                                                       // 1: sketches as written
  { prPerTier: 5 },                                                         // 2: Prestige trap at the start -> a Prestige building's tiers hold Prestige
  { prPerTier: 4, prRate: 8, resMorale: [4, 4], resPrestige: [8, 6], resOther: [2, 2, 1],   // 3: still trapped: early costs too dear for early Prestige;
    upPNode: { 1: 1, 2: 2, 3: 4, 4: 6 }, upPStep: { 2: 3, 3: 6, 4: 10 }, upP: { tier: 6, slot: 1, other: 3, room: 1 },  //    Prestige prices now rise with node tier
    moraleNeed: [0, 0, 0, 1, 1, 2, 3, 4, 5, 7, 12, 18, 25, 34, 44, 55, 67, 80, 95, 125, 165] },
  { buildMatLag: 1 },                                                       // 4: Workshop and Mine needed planks/stone to build: Build takes materials a tier below
  { Q: 0.15, healWP: (l) => 2 + l,                                          // 5: overhead Jobs (servers, scribe, Recruiter) leave one producer: smaller baskets;
    costG: { build: [0, 2, 5, 15, 40], tier: [0, 0, 6, 20, 50], node: [0, 1, 3, 8, 20], slot: [0, 1, 2, 5, 12] },          //    early costs sized to early slack;
    costGold: { build: [0, 20, 50, 150, 400], tier: [0, 0, 60, 200, 500], node: [0, 10, 30, 80, 200], slot: [0, 10, 20, 50, 120] },
    budget: (lvl, diff, size, star) => size * ({ easy: 2, medium: 3, hard: 5 })[diff] * (1 + 0.35 * (Math.min(lvl, 15) - 1)) * (1 + 0.04 * (lvl - 1)) * (1 + 0.15 * (star - 1)),
    budgetInGold: false,                                                    //    quest budget = a multiple of the squad's home work (WP);
    unk: (star, lvl) => 10 * 2 * 1.6 ** ((star - 1) * 2) * (1 + 0.15 * (lvl - 1)),
    forgeCost: (lvl, star) => 10 * 3 * (1 + 0.15 * (lvl - 1)) * 1.3 ** (star - 1) },  //    injuries healed in weeks, not months
  { prPerTier: 8, prRate: 12, squadSize: (top) => (top < 6 ? 1 : top < 12 ? 2 : 3) },  // 6: Prestige still the lone wall at ~24; squads of 2 too early for 5 mercs
  { matLag: 1 },                                                            // 7: planks/stone come from tier-2 nodes that cost planks/stone: every tier-N cost takes tier N-1 materials
  { wage: (l) => Math.round(2 * (1 + 0.35 * (l - 1))) },                    // 8: wages ate 60-90% of a one-merc quest's gold: wage = 2 x W(level)
  { prPerBuilding: 2, resPrestige: [5, 5], resMorale: [4, 3] },             // 9: Morale caps levels -> skill -> Prestige -> research: a closed loop at Lv 5; building out must pay Prestige
  { prReserve: 0.15, prRate: 15 },                                          // 10: stall at Lv 9 / Prestige 150 with 29k gold idle: Prestige the lone wall
  { planner: true },                                                        // 11: the greedy wish list kept deadlocking on its own order: a phase goal list with dependencies
  { marketRelics: 2, prPerRelic: 0, prPerRelicStar: 1,                      // 12: 53k gold idle while Prestige walls: the Market sells relics, a placed relic holds its stars in Prestige;
    costG: { build: [0, 2, 5, 20, 60], tier: [0, 0, 6, 25, 80], node: [0, 1, 3, 10, 30], slot: [0, 1, 2, 6, 15] },                //    late costs up (goods and gold both piled)
    costGold: { build: [0, 20, 50, 300, 1200], tier: [0, 0, 60, 400, 1600], node: [0, 10, 30, 150, 600], slot: [0, 10, 20, 100, 300] } },
  { marketGoods: true,                                                      // 13: gold piles (13-19k) while goods wall 100 weeks: the player buys the shortfall at the Market (2x);
    costGold: { build: [0, 25, 120, 400, 1200], tier: [0, 0, 150, 500, 1600], node: [0, 15, 60, 200, 600], slot: [0, 10, 40, 120, 300] } },  // T2-T3 gold costs up
  { budget: (lvl, diff, size, star) => size * ({ easy: 2.5, medium: 3.5, hard: 5 })[diff] * (1 + 0.35 * (Math.min(lvl, 15) - 1)) * (1 + 0.04 * (lvl - 1)) * (1 + 0.15 * (star - 1)) },
  // 14: a seed with both fighters injured sat in debt for 200 weeks (easy quests paid only wages); manpower locked the Workshop that makes the rooms' planks.
  //     Easy and medium pay more; the player pulls a worker for the material chain and builds the Infirmary first once a merc has 2 injuries.
  { marketRelics: 4 },                                                      // 15: 3 of 12 seeds stall ~100 weeks on Prestige at Lv 9-12 with 15-60k gold idle:
                                                                            //     relic slots and the Market come first in tier 2, and the player buys up to 4 relics a week
  {},                                                                       // 16: gold still idle mid-game: the player staffs the Trader whenever gold tops 20 weeks of wages
  { prRate: 12, moraleNeed: [0, 0, 0, 1, 1, 1.5, 2, 3, 4, 5, 12, 18, 25, 34, 44, 55, 67, 80, 95, 125, 165] },
  // 17: Prestige never binds (free 15-40% of held): rate 15 -> 12. Weeks 10-30 Morale was the lone wall at Lv 4-5
  //     (6 mercs can't staff 6 need buildings): Lv 5-9 cheaper; all-T1 still stops at Lv 9.
];
export function params(n) { let P = { ...P0 }; for (let i = 0; i < n; i++) P = { ...P, ...ITER[i] }; return P; }

// ---------------------------------------------------------------- cli
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
if (import.meta.url === `file://${process.argv[1]}`) {
  const it = +opt('--iter', ITER.length); const seeds = +opt('--seeds', 1);
  const P = params(it);
  const all = [];
  for (let s = 1; s <= seeds; s++) all.push(walk(P, s));
  if (args.includes('--table')) {
    const r = all[0].rows; const pick = r.filter((x) => x.wk <= 12 || x.wk % 10 === 0);
    console.log('wk mercs/rooms caps top mean morale(next) mW terror pr/use gold stock sup/dem tier bld idle quest | blocked | events');
    for (const x of pick) console.log(`${x.wk} ${x.mercs}/${x.rooms} ${x.caps} ${x.top} ${x.mean} ${x.morale}(${x.nextNeed}) ${x.mWalled} ${x.terror} ${x.pr}/${x.prUse} ${x.gold} ${x.stock} ${x.supply}/${x.demand} T${x.needTier} ${x.nBld} ${x.idle} ${x.quest} | ${x.blocked} | ${x.ev}`);
  }
  const agg = (f) => (all.reduce((a, w) => a + f(w), 0) / all.length).toFixed(1);
  console.log(`iter ${it}, ${seeds} seeds: noProgress ${agg((w) => w.stats.noProg)} maxStreak ${agg((w) => w.stats.maxStreak)} maxBigGap ${agg((w) => w.stats.maxBigGap)} lvlUps ${agg((w) => w.stats.lvlUps)} buys ${agg((w) => w.stats.buys)} deaths ${agg((w) => w.stats.deaths)}`);
  console.log(`wall shares: morale-walled mercs ${agg((w) => 100 * w.stats.mShare)}% xp-short mercs ${agg((w) => 100 * w.stats.xpShare)}%`);
  console.log('walls (weeks):', Object.keys(all[0].stats.walls).map((k) => `${k} ${agg((w) => w.stats.walls[k])}`).join(', '));
  for (const wk of [10, 30, 60, 90, 120, 170, 240]) console.log(`w${wk}: top ${agg((w) => w.rows[wk - 1].top)} mean ${agg((w) => w.rows[wk - 1].mean)} mercs ${agg((w) => w.rows[wk - 1].mercs)} caps ${agg((w) => w.rows[wk - 1].caps)} morale ${agg((w) => w.rows[wk - 1].morale)} pr ${agg((w) => w.rows[wk - 1].pr)} gold ${agg((w) => w.rows[wk - 1].gold)} stock ${agg((w) => w.rows[wk - 1].stock)} tier ${agg((w) => w.rows[wk - 1].needTier)} bld ${agg((w) => w.rows[wk - 1].nBld)}`);
}
if (process.argv.includes('--dump')) {
  const wk = +opt('--dump', 100); const w = walk(params(+opt('--iter', ITER.length)), 1, wk);
  for (const [n, b] of Object.entries(w.S.bld)) console.log(n.padEnd(18), 'T' + b.tier, 'w' + b.workers + '/' + b.slots, [...b.ups].join(','));
  console.log('mercs', w.S.mercs.map((m) => m.lvl + (m.fighter ? 'f' : '') + (m.inj ? 'i' + m.inj : '')).join(' '), 'caps', w.S.caps.length, 'owned', [...w.S.owned].filter((x) => !w.S.bld[x]).join(','));
}
