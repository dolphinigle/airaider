// The opening simulation (D-1144, D-1103 point 612; balance.md section 5 "The opening simulation"): T1 written week by week as a sensible
// player's plan, every step read from the ENGINE'S RULES (E-0414's rule sheets), never a played week. The designer, verbatim: "yes. paper
// only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and
// staff library with work yard, week 2 build inn, week 3 hire and xxx, etc".
// The squad's week is the table's (R1, D-1100 points 10 and 23, D-1103 point 614): its 1x part counts as goods (hands on the makers), its
// surplus over 1x is gold; the Market is the player's own gap filler, never bought from here.
// Expectation values, whole people: each merc is named, its skills and their levels grow by the engine's XP rule.
import { T } from './tunables.mjs';

const sum = xs => xs.reduce((a, x) => a + x, 0);
const r2 = x => Math.round(x * 100) / 100;

/** The engine's facts the plan stands on that the content dump does not carry (E-0414 samples/engine-rules.md, read from the code). */
export const ENGINE = {
  // roster/index.ts starters(): the founder a Guaranteed 4★ battle lean; Lore 2★, Cooking 1½★ and Leadership 2★ handed to the starters that
  // lack them (order: non-fighters first, then fighters from the last, so the founder gets Leadership); every merc Nature and Athletics 1★
  founder: { battle: 4, Leadership: 2 }, scribe: { Lore: 2 }, third: { Cooking: 1.5 },
  // the third starter's battle skill (the 2nd fighter of the easy squad of 2, quest/board.ts squadSize): a non-founder starter fights
  // at 50% (P.roster.battleCount [50, 35, 15]), so one of the two does at 75%: the plan's case; its star the curve's 2★ (Claude's)
  thirdBattle: 2,
  // quest/board.ts: the T1 board deals 3 easy cards; the player picks the one whose reward check its squad answers
  easyCards: 3,
  // data/locations.json, the read agent's count: the share of locations whose gold curio carries a given battle skill (Melee 6%, Ranged 0%,
  // Magic 8%, Spirit 13%): the founder's class among Melee / Ranged / Magic, the third starter's any of four; and the share where the squad
  // holds some skill of the curio at all (its battle skill, two work skills, the common skills): about 42% a merc
  battleOnCurio: { founder: (0.06 + 0 + 0.08) / 3, third: (0.06 + 0 + 0.08 + 0.13) / 4 }, anySkillOnCurio: 0.42,
};

/** A specific skill's share of a fresh recruit (roster newMerc: about P.roster.starredCount's mean slots less the battle ones, over the 17
 *  work skills; the wild pick and the deal both from them): the plan's n-th recruit holds a skill once n x this reaches one half. */
export function specificShare(P) {
  const sc = P.roster.starredCount, mean = sum(sc.map(([n, w]) => n * w)) / sum(sc.map(([, w]) => w));
  const bc = P.roster.battleCount, battle = sum(bc.map((w, n) => n * w)) / sum(bc);
  return (mean - battle) / 17;
}

// a run is a pure function of its inputs; the derivation's outer fixed point calls it once a pass, so its runs are cached by their inputs
const CACHE = new Map();
export function simulate(x) {
  const key = JSON.stringify([x.linen, x.forLevel, x.rungs, x.priceT1, x.priceT15, x.treePer, x.treePer15, x.held1, x.holdShare, x.pools, x.mixT15, x.t1Bound, x.X1, x.stock0, x.gold0, x.bio, x.endWeek, x.lowUntil, x.stepT1, x.stepPrice, x.mixT1, x.atOdds, x.wagePerW, x.roomCost, x.manpowerBase, Array.from({ length: 8 }, (_, i) => [x.row(i + 1).m, x.row(i + 1).side, x.weeksAt(i + 1)])]);
  if (!CACHE.has(key)) { if (CACHE.size > 5000) CACHE.clear(); CACHE.set(key, simulate1(x)); }
  return structuredClone(CACHE.get(key));
}
function simulate1(x) {
  // linen (R80, D-1103 point 977): a Tailor hand's WP makes perHand WP of linen (its value over its work a unit), which draws flax WP at
  // flax of each linen WP (its inputs' share); was a 1.05 WP hand and a flax a 2.1 WP linen (D-1055)
  const { linen = { perHand: 2.1, flax: 1 / 2.1 }, stepT1 = { share: 0, mix: {} }, stepPrice, mixT1 = {}, mixT15 = mixT1, priceT15 = priceT1, treePer15 = treePer, t1Bound = T.TIER_MID[0] + 1, pools = [Infinity, Infinity], C, row, X1, forLevel, rungs, manpowerBase, priceT1, placeT1, weeksAt, treePer, held1 = 1, holdShare = [1, 1], val, needGood, needBuilding, matsAt, wagePerW, roomCost = [], stock0 = {}, gold0 = 0, bio = {}, endWeek, lowUntil = endWeek, atOdds = false } = x; // atOdds: the reward check at the engine's odds (R101 books it passed: "luck thing should not be budgeted"), shown apart // lowUntil: the opening holds T1's lows (the T2 walkthrough takes the rest)
  const P = C.P, W = L => 1 + T.INCREMENT * (Math.max(1, L) - 1);
  const cal = P.calendar, isHalt = w => { let y = ((((w - 1 + cal.startAt - 1) % cal.yearWeeks) + cal.yearWeeks) % cal.yearWeeks) + 1; for (const s of cal.seasons) { if (y <= s.weeks) return s.halt; y -= s.weeks; } return false; };
  const haltAhead = w => { if (isHalt(w)) return 0; for (let d = 1; d <= cal.forecastWeeks; d++) if (isHalt(w + d)) { let n = 0; while (isHalt(w + d + n)) n++; return n; } return 0; };
  const FOOD = new Set(C.foodGoods ?? []), haltB = new Set(cal.haltBuildings);
  const cap = star => (star >= 5 ? T.MAX_LEVEL : Math.max(P.roster.starCap.floor, Math.round(P.roster.starCap.perStar * star + P.roster.starCap.plus)));
  const rate = (star, lv) => { const past = lv - cap(star), c = P.roster.pastCapXp; return past >= 0 ? c[Math.min(past, c.length - 1)] : 1; }; // D-1103 points 1318, 1442, 1597
  const need = lv => C.skillXpNeed[lv - 1] ?? Infinity, lw = L => weeksAt(L);
  const support = m => { let s = 1; for (let L = 2; L < forLevel.length; L++) if (m + 1e-9 >= forLevel[L]) s = L; return s; };
  const p1 = specificShare(P), nth = Math.ceil(0.5 / p1 - 1e-9); // the recruit that brings a specific skill, on expectation
  // ---- the company
  const mk = (id, skills, job, joined) => ({ id, joined, job, sk: Object.fromEntries(Object.entries({ Nature: 1, Athletics: 1, ...skills }).map(([k, star]) => [k, { star, lv: 1, xp: 0 }])) });
  const lvl = m => Math.max(...Object.values(m.sk).map(s => s.lv));
  const mercs = [mk('F (founder)', ENGINE.founder, 'quest', 1), mk('A', ENGINE.scribe, 'Library', 1), mk('B', { ...ENGINE.third, battle: ENGINE.thirdBattle }, 'Work Yard', 1)];
  let recruits = 0, pair = false; // pair: the easy squad's one-off switch to 2 (point 925)
  const recruit = w => { recruits++; const sk = recruits === nth ? { Survival: 1.5 } : recruits === nth + 1 ? { Tailoring: 1.5 } : {};
    // a specific skill's Job first (the Hunter's Lodge, the Tailor), then the Garden's place (a second Prestige staff), then the gatherers
    const job = sk.Survival ? "Hunter's Lodge" : sk.Tailoring ? 'Tailor' : mercs.filter(m => m.job === 'Work Yard').length <= mercs.filter(m => m.job === 'Farm').length ? 'Work Yard' : 'Farm';
    const m = mk(`R${recruits}`, sk, job, w); mercs.push(m); return m; };
  // ---- the base
  const standing = new Set(['Dormitory', 'Work Yard', 'War Room']), researched = new Set(['Dormitory', 'Work Yard', 'Library', 'War Room']), yields = new Set();
  const tiles = { 'Work Yard': P.base.tile.start ?? 2 }, tilesBought = {};
  const H = P.base.housing; let slots = 0; // D-1200: the Dormitory's hold slots of H.beds, the first with the build; the k-th bought at H.step x k gold (point 1535; was point 933's list)
  let rooms = H.beds, gold = gold0, held = T.GATE_PRESTIGE[0], inUse = 0, bought = 0, limitAdd = 0, paidRungs = 0, tickets = 0, grace = P.prestige.grace?.weeks ?? 0, graceSpent = 0, innNext = 0;
  const st = { ...stock0 }, lo = {}, out = [];
  const goodsOf = b => ({ 'Work Yard': ['wood', ...(yields.has('water') ? ['water'] : []), ...(yields.has('clay') ? ['clay'] : [])], Farm: ['vegetables', ...(yields.has('flax') ? ['flax'] : [])], "Hunter's Lodge": ['herbs'], Tailor: yields.has('flax') ? ['linen'] : [] })[b] ?? [];
  // D-1165: a build, a yield and a room are T1 purchases (TX: wood); the tree's other purchases are T1 at Lv 1-3 and T1.5 at Lv 4-6 (its
  // rows: clay, stone, hides, wood), the T1 ones left first; the plan makes wood and, from its clay yield, clay; stone and hides the stall sells
  const t1Mats = matsAt('Library', 0), HOME = new Set(['wood', 'clay']), mats15 = Object.keys(mixT15);
  const pool = [...pools]; let rateSum = 0, leadAt = 1, leadSince = 1; // D-1103 point 669: the T1 / T1.5 boundary as a level (Lv L begins at L), the lead's level by its weeks there
  // the named plan (Claude's sensible player, D-1144): each need building with its maker as the walkthrough's order allows (Food, Drink, Hygiene;
  // Medicine once a Survival merc can work the Hunter's Lodge, D-1080; Clothing once a Tailoring merc can work the Tailor), the Contracts
  // Office (side incomes), the Inn (D-1100 point 31: "yes inn is the main early hiring source"), the Garden (a second Prestige staff), the Market
  const hasSkill = k => mercs.some(m => m.sk[k]);
  const plan = [['build', 'Library'], ['research', 'Mess Hall'], ['build', 'Mess Hall'], ['research', 'Farm'], ['build', 'Farm'], ...([...t1Mats, ...mats15].includes('clay') ? [['yield', 'Work Yard', 'clay']] : []),
    ['research', 'Tavern'], ['build', 'Tavern'], ['yield', 'Work Yard', 'water'], ['research', 'Bathhouse'], ['build', 'Bathhouse'], ['research', 'Contracts Office'], ['build', 'Contracts Office'],
    ['research', 'Inn'], ['build', 'Inn'], ['research', 'Garden'], ['build', 'Garden'], ['research', 'Market'], ['build', 'Market'],
    ['research', "Hunter's Lodge", 'Survival'], ['build', "Hunter's Lodge", 'Survival'], ['research', 'Infirmary', 'Survival'], ['build', 'Infirmary', 'Survival'],
    ['research', 'Tailor', 'Tailoring'], ['build', 'Tailor', 'Tailoring'], ['yield', 'Farm', 'flax', 'Tailoring'], ['research', 'Laundry', 'Tailoring'], ['build', 'Laundry', 'Tailoring']]
    .map(([kind, b, g, skill]) => ({ kind, b, g: kind === 'yield' ? g : null, skill: kind === 'yield' ? skill : g, done: false,
      need: { 'Mess Hall': 'Food', Farm: 'Food', Tavern: 'Drink', water: 'Drink', Bathhouse: 'Hygiene', "Hunter's Lodge": 'Medicine', Infirmary: 'Medicine', Tailor: 'Clothing', flax: 'Clothing', Laundry: 'Clothing' }[kind === 'yield' ? g : b] ?? null }));
  // a need building and its maker are bought ahead of the tree's rate while the next level's Morale waits on them (the old walkthrough's
  // "its named purchases when they are more than the tree's rate", D-1139): the served needs the next level's threshold asks
  const ORDER = ['Food', 'Drink', 'Hygiene', 'Medicine', 'Clothing']; // the plan's need order: what the company can make first (D-1144)
  const servedFor = M => { for (let k = 0; k <= 7; k++) if (T.POINTS_PER_WP * X1 * k - (k >= 5 ? 0 : T.POINTS_PER_WP * X1 * (T.UNMET_ITEMS.Clothing ?? 0)) + 1e-9 >= M) return k; return 7; };
  const matsFor = b => { const ms = matsAt(b, 0); return Object.fromEntries(ms.map(g => [g, priceT1[0] / ms.length])); };
  const pay = (goldG, mats, w) => { gold -= goldG; for (const [g, wp] of Object.entries(mats)) st[g] = (st[g] ?? 0) - wp; };
  for (const w of ['vegetables', 'water', 'wood', 'herbs', 'linen', 'flax', ...new Set([...t1Mats, ...mats15].filter(g => HOME.has(g)))]) { st[w] = st[w] ?? 0; lo[w] = Math.min(0, st[w]); }
  const W1 = endWeek; let stallGold = 0; // the gold the stall took after the Market stood (the cushion)
  for (let w = 1; w <= W1; w++) {
    const acts = [], lead = Math.max(...mercs.map(lvl)), limit = manpowerBase + limitAdd, st0 = { ...st }, gStart = gold; // D-1158 (R118): the week's buys' goods and its spend
    // ---- hires: this week's tickets (last week's Inn, the ladder's recruit prizes), a room bought for each past the Dormitory's (T1's cap)
    tickets += innNext; innNext = 0;
    while (tickets > 0 && mercs.length < limit) {
      if (mercs.length >= rooms) { // a slot of beds at the designer's gold, its goods part cost.room's share of it (the engine's nodeCost 'room')
        const g = H.step * (slots + 1), rc = roomCost[Math.min(slots, roomCost.length - 1)], f = rc && rc[1] ? (rc[0] / rc[1]) * g / priceT1[0] : 1;
        rooms += H.beds; slots++; bought++; pool[0]--; pay(g, Object.fromEntries(Object.entries(matsFor('Dormitory')).map(([k, v]) => [k, v * f])), w); acts.push(`room slot ${slots + 1} (${rooms} beds)`); }
      tickets--; const m = recruit(w); acts.push(`hire ${m.id}${Object.keys(m.sk).filter(k => !['Nature', 'Athletics'].includes(k)).map(k => ` (${k})`).join('')} → ${m.job}`); }
    // ---- purchases: the named plan first, then the tree's other T1 purchases, at the tree's rate (D.treePer, R51) and the engine's gates
    // (research and nodes need a Prestige building standing and their Prestige free, actions.ts; held counts at End week: nothing in week 1)
    if (lead !== leadAt) { leadAt = lead; leadSince = w; }
    const half = lead + Math.min(1, (w - leadSince) / Math.max(1e-9, weeksAt(lead))) >= t1Bound - 1e-9 ? 1 : 0; rateSum += half ? treePer15 : treePer; // D-1165: the half's rate this week (point 669: past the boundary, T1.5)
    const capBuys = Math.max(1, Math.floor(rateSum + 1e-9));
    const free = () => held - inUse;
    for (const it of plan) {
      if (it.done || (it.skill && !hasSkill(it.skill))) continue;
      const urgent = !!it.need || it.b === 'Inn'; // the Inn: the hires the next level's manpower row asks (R41) // Morale is the level's gate and a need building is a T1 price: each is bought as soon as the engine allows
      if (bought >= capBuys && !urgent) continue;
      if (it.kind === 'build' && !researched.has(it.b)) continue;
      const pr = it.kind === 'build' ? 0 : held1; // a research or a production yield holds the T1 purchase's Prestige (derive.mjs section 8)
      if (pr && (free() < pr || ![...standing].some(b => b !== 'Gate' && C.buildings.find(x => x.name === b)?.prestige))) continue;
      if (it.kind === 'yield' && !standing.has(it.b)) continue;
      if (it.kind === 'research') { researched.add(it.b); inUse += pr; acts.push(`research ${it.b}`); }
      else if (it.kind === 'build') { standing.add(it.b); pay(priceT1[1], matsFor(it.b), w); if (goodsOf(it.b).length) tiles[it.b] = P.base.tile.start ?? 2; acts.push(`build ${it.b}`); }
      else { yields.add(it.g); inUse += pr; pay(priceT1[1], matsFor(it.b), w); acts.push(`${it.b} ${it.g} yield`); }
      it.done = true; if (it.kind !== 'research') { bought++; pool[0]--; } // a research and its Build are one purchase (the tree's count, derive.mjs), a T1 one
    }
    // the tree's other T1 purchases (D-1165): at Lv 1-3 T1 ones (the T1 price, D.matMix[0]: wood); from Lv 4 the T1 ones left, then T1.5
    // ones at the T1.5 price and mix (D.matMix[1]), a tier step among them at the tree's share at the T1 peak row's price (D-1103 point 620:
    // "it should be the final upgrade purchased for that"); a material the plan makes (wood, clay) from the stock, the rest (stone, hides)
    // bought at the stall (D-1087 point 2: the purchases' materials, at the T1 markup)
    const gen = [0, 0], s1 = stepT1.share;
    const spendMats = (wp, mix) => { for (const [g, sh] of Object.entries(mix)) { if (HOME.has(g)) st[g] = (st[g] ?? 0) - wp * sh; else gold -= wp * sh * T.GOODS_MARKUP[0] * T.WP_TO_GOLD; } };
    while (bought < capBuys) {
      const h = pool[0] > 1e-9 ? 0 : half && pool[1] > 1e-9 ? 1 : -1;
      if (h < 0 || free() < held1 * holdShare[h] - 1e-9) break; // the engine's gate: the purchase's own Prestige free (was free() >= 1, right only while a T1 purchase held 1; point 1310)
      inUse += held1 * holdShare[h]; gen[h]++; bought++; pool[h]--; // the half's holding share: the people buildings' purchases hold none (D-1103 point 1267)
      if (h === 0) { gold -= priceT1[1]; spendMats(priceT1[0], mixT1); }
      else { gold -= (1 - s1) * priceT15[1] + s1 * stepPrice[1]; spendMats((1 - s1) * priceT15[0] + s1 * stepPrice[0], mixT15); } }
    if (gen[0] + gen[1]) acts.push(`${gen[0] + gen[1]} other T1 purchase${gen[0] + gen[1] > 1 ? 's' : ''} (${gen[0]} T1, ${gen[1]} T1.5: ${Math.round(s1 * 100)}% of the T1.5 ones tier steps; stone and hides from the stall)`);
    const bought0 = Object.fromEntries(Object.keys(st0).map(g => [g, Math.max(0, (st0[g] ?? 0) - (st[g] ?? 0))])); // the goods the week's purchases took
    // ---- staffing: the Librarian (Lore) always; the founder and the 2nd fighter quest (squad 2 for good once the company's manpower in use
    // reaches SQUAD_MANPOWER, D-1103 point 925: the mercs, no thralls in T1 here); an Inn week
    // (the founder, the one Leadership merc, recruits; no quest) while the company is under the next level's manpower row
    const target = row(Math.min(T.MAX_LEVEL, lead + 1)).m, inn = standing.has('Inn') && mercs.length + tickets < Math.min(limit, target);
    if (mercs.length >= T.SQUAD_MANPOWER) pair = true;
    const F = mercs[0], B = mercs[2], squad = inn ? [] : pair ? [F, B] : [F];
    // the Garden is staffed once Prestige binds (Claude's sensible player): the free Prestige under a week's purchases, or the next rung's
    // manpower wanted (the company at its limit, the next row asking more); its Gardener works the Farm or the Work Yard before that
    const nextRung = rungs[paidRungs], wantP = free() < 2 * treePer || (mercs.length + tickets >= limit && target > limit && nextRung && nextRung[1] > 0);
    if (standing.has('Garden') && wantP && !mercs.some(m => m.job === 'Garden')) { const g = mercs.slice(3).find(m => m.job === 'Farm' || m.job === 'Work Yard'); if (g) { g.job = 'Garden'; acts.push(`${g.id} → Garden (Prestige)`); } }
    for (const m of mercs) m.now = m.job;
    F.now = inn ? 'Inn' : 'quest'; B.now = squad.includes(B) ? 'quest' : 'Work Yard';
    for (const m of mercs) if (m.now === 'Garden' && !standing.has('Garden')) m.now = 'Work Yard';
    for (const m of mercs) if ((m.now === "Hunter's Lodge" || m.now === 'Tailor') && !standing.has(m.now)) m.now = 'Work Yard';
    for (const m of mercs) if (m.now === 'Farm' && isHalt(w) && !yields.has('flax')) m.now = 'Work Yard'; // a winter week: the Farm's hand to the Work Yard (R104)
    if (inn) acts.push('Inn week: F recruits, no quest');
    // ---- the week's work: home workers at their Job skill's level (base/wp.ts), on tiles (a tile takes 1 WP; tiles bought as needed, D-1066)
    const skillOf = { 'Work Yard': 'Athletics', Farm: 'Nature', Garden: 'Nature', Library: 'Lore', Inn: 'Leadership', "Hunter's Lodge": 'Survival', Tailor: 'Tailoring', quest: 'battle' };
    const work = {};
    for (const m of mercs) if (m.now !== 'quest' && m.now !== 'Inn') work[m.now] = (work[m.now] ?? 0) + W(m.sk[skillOf[m.now]].lv);
    for (const b of Object.keys(work)) if (tiles[b] != null) while (work[b] > tiles[b] + 1e-9) { const k = tilesBought[b] ?? 0; gold -= P.base.tile.goldBase + P.base.tile.goldStep * k; tilesBought[b] = k + 1; tiles[b]++; acts.push(`tile ${tiles[b]} at ${b}`); }
    // the squad's 1x part as goods (R1): its WP at the card's level, hands on any standing maker
    const Lc = squad.length ? Math.max(1, Math.round(sum(squad.map(m => m.sk.battle.lv)) / squad.length)) : 0;
    const squadWp = squad.length * W(Lc);
    const merced = mercs.length, drawn = {};
    for (const [n, g] of Object.entries(needGood)) {
      if (g === 'herbs' || g === 'linen') {
        if (!standing.has(needBuilding[n])) continue;
        const canSupply = (st[g] ?? 0) > 1e-9 || (g === 'herbs'
          ? standing.has("Hunter's Lodge") && goodsOf("Hunter's Lodge").includes(g)
          : standing.has('Tailor') && yields.has('flax'));
        if (!canSupply) continue;
      }
      drawn[g] = merced * X1;
    }
    const fore = haltAhead(w), halt = isHalt(w), made = {};
    const canMake = (b, g) => standing.has(b) && goodsOf(b).includes(g) && !(halt && haltB.has(b) && FOOD.has(g));
    const buyWp = half ? treePer15 * ((1 - s1) * priceT15[0] + s1 * stepPrice[0]) : treePer * priceT1[0], buyMix = half ? mixT15 : mixT1; // D-1165: the week's half's purchases' goods
    const net = g => (drawn[g] ?? 0) + (g === 'flax' && standing.has('Tailor') ? (drawn.linen ?? 0) * linen.flax : 0) + (HOME.has(g) ? buyWp * (buyMix[g] ?? 0) : 0);
    // the hands follow the draw (the old level ledger's rule, "in proportion to its draw", D-1050), a good the coming winter stops by its
    // forecast weeks more (R104: stocked on the forecast, spread over the forecast's weeks); a good with no opening stock (herbs, linen) first
    const want = g => net(g) * (1 + (FOOD.has(g) && fore ? fore / cal.forecastWeeks : 0));
    const add = (g, wp, b) => { made[g] = (made[g] ?? 0) + wp * (g === 'linen' ? linen.perHand : 1) * (bio[b] ?? 1); };
    const give = (wp, pairs) => { let left = wp; for (const [b, g] of pairs.filter(([, g]) => g === 'herbs' || g === 'linen')) { const rate = (g === 'linen' ? linen.perHand : 1) * (bio[b] ?? 1), x = Math.min(left, Math.max(0, want(g) - (made[g] ?? 0)) / rate); add(g, x, b); left -= x; } // the hands the shortfall needs at the good's rate (E-0447 audit: was the shortfall's WP)
      // the rest by the weeks of draw each good holds (a sensible player staffs what runs short; the old weekly ledger's rule, D-1054),
      // a good the coming winter stops counting its halt weeks fewer (R104)
      const rest = pairs.filter(([, g]) => g !== 'herbs' && g !== 'linen' && net(g) > 0), score = g => ((st[g] ?? 0) + (made[g] ?? 0) - (FOOD.has(g) ? fore * net(g) : 0)) / net(g);
      for (let k = 0; k < Math.round(left * 20) && rest.length; k++) { const p = rest.reduce((a, c) => (score(c[1]) < score(a[1]) ? c : a)); add(p[1], 0.05, p[0]); } };
    for (const [b, wp] of Object.entries(work)) { const gs = goodsOf(b).filter(g => canMake(b, g)); if (gs.length) give(wp, gs.map(g => [b, g])); }
    give(squadWp, ['Work Yard', 'Farm', "Hunter's Lodge", 'Tailor'].flatMap(b => goodsOf(b).filter(g => canMake(b, g)).map(g => [b, g])));
    if (made.linen) { made.linen = Math.min(made.linen, Math.max(0, (st.flax ?? 0) + (made.flax ?? 0)) / linen.flax); made.flax = (made.flax ?? 0) - made.linen * linen.flax; } // a linen takes its inputs' share in flax (R80)
    for (const g of ['herbs', 'linen']) if (drawn[g] != null) drawn[g] = Math.min(drawn[g], Math.max(0, (st[g] ?? 0) + (made[g] ?? 0))); // no opening stock: drawn as made
    // D-1103 points 623 and 625 (the designer: "we have gold to "cushion" them right???" / "can you just write for v5 balancing starting rss
    // just do that heuristic?"): the starting goods last until the Market stands; from then a good that would run under 0 is bought at the
    // stall with gold (the cushion), at its value x the T1 markup (D-1138: the stall's goods only, any amount; linen waits on its family)
    const mkt = standing.has('Market'), stallSells = g => g !== 'linen' && g !== 'flax';
    for (const g of Object.keys(st)) { st[g] += (made[g] ?? 0) - (drawn[g] ?? 0); if (st[g] > 0) st[g] *= 1 - (FOOD.has(g) ? P.base.decay.perishable : P.base.decay.goods);
      if (mkt && st[g] < 0 && stallSells(g)) { const buy = -st[g]; gold -= buy * T.GOODS_MARKUP[0] * T.WP_TO_GOLD; st[g] = 0; stallGold += buy * T.GOODS_MARKUP[0] * T.WP_TO_GOLD; }
      if (!mkt && w <= lowUntil) lo[g] = Math.min(lo[g] ?? 0, st[g]); }
    // ---- Morale: a served T1 item 10 x X1 (base/week.ts), Clothing unmet with no linen (morale.unmetPenalty)
    const served = Object.keys(needGood).filter(n => standing.has(needBuilding[n]) && (drawn[needGood[n]] ?? 0) > 0).length;
    const morale = T.POINTS_PER_WP * X1 * served - (drawn.linen ? 0 : T.POINTS_PER_WP * X1 * (T.UNMET_ITEMS.Clothing ?? 0));
    const sup = support(morale);
    // ---- Prestige (base/week.ts recount): held = floor(the staff's work x 10); in use never over it (the gate). D-1103 point 1189: the unique
    // bonus counts in the table at T4 only (derive.mjs presBonus), so T1's opening counts none
    const libW = mercs.some(m => m.now === 'Library') ? W(mercs.find(m => m.now === 'Library').sk.Lore.lv) : 0, garW = mercs.some(m => m.now === 'Garden') ? W(mercs.find(m => m.now === 'Garden').sk.Nature.lv) : 0;
    held = Math.floor(10 * (libW + garW) + T.GATE_PRESTIGE[0] + 1e-9); // the Gate's first Prestige (D-1103 point 1826)
    if (w % (P.prestige.grace?.refillWeeks ?? 12) === 0) grace = Math.min(P.prestige.grace?.weeks ?? 0, grace + 1); // the engine refills, then spends
    if (inUse > held) { if (grace > 0) { grace--; graceSpent++; acts.push('Prestige short: a grace week'); } }
    while (paidRungs < rungs.length && held >= rungs[paidRungs][0]) { const k = paidRungs++; limitAdd += rungs[k][1]; const kind = C.rungKinds[k];
      if (kind === 'recruit' || kind === 'captive') { tickets++; acts.push(`rung ${k} (◆${rungs[k][0]}): a recruit`); } else acts.push(`rung ${k} (◆${rungs[k][0]})${rungs[k][1] ? `: limit +${rungs[k][1]}` : ''}`); }
    if (inn) innNext = 1;
    // ---- XP (roster/index.ts weeklyXp, gainSkillXp): the worked skill gains need(its level) / levelWeeks(its level), each level it fills at
    // its rate: cut past its star cap, else D-1158's boost (D-1103 point 644: x1 with the skill's level cap, min(Morale's support, its star
    // cap), at most one level up, x (1 + perLevel x (h - 1)) further under it, at most max); up to Morale's support, one bar banked there
    const hr = P.roster.xpHeadroom ?? { perLevel: 0, max: 1 }, boostAt = h => (h <= 1 ? 1 : Math.min(hr.max, 1 + hr.perLevel * (h - 1)));
    for (const m of mercs) { const k = m.now === 'quest' ? 'battle' : skillOf[m.now], s = m.sk[k]; if (!s || s.lv > sup) continue;
      const lcap = Math.min(sup, cap(s.star)), r = lv => (rate(s.star, lv) < 1 ? rate(s.star, lv) : boostAt(lcap - lv));
      let raw = need(s.lv) / lw(s.lv);
      while (raw > 1e-12 && s.lv < sup) { const c = r(s.lv), n = need(s.lv) - s.xp; if (raw * c + 1e-9 < n) { s.xp += raw * c; raw = 0; } else { raw -= n / c; s.xp = 0; s.lv++; } }
      if (raw > 1e-12) s.xp = Math.min(need(s.lv), s.xp + raw * r(s.lv)); }
    // ---- gold: the quest's expected pay over its 1x part (R45; the reward check at the engine's odds, run.ts), the side incomes (the
    // Contracts Office, R46), the wages (roster wage()), the gold's decay (base/decay.ts)
    let qGold = 0, qPass = 1, qGoldPassed = 0;
    if (squad.length) {
      const budget = squad.length * W(Lc) * T.QUEST.easy.mult * T.WP_TO_GOLD, ps = P.quest.prizeGold, odds = T.QUEST.easy.odds;
      const qA = 1 - (1 - ENGINE.battleOnCurio.founder - (squad.length > 1 ? ENGINE.battleOnCurio.third : 0)) ** ENGINE.easyCards, qB = 1 - (1 - ENGINE.anySkillOnCurio) ** ENGINE.easyCards;
      const at = x => Math.min(P.quest.checkClamp[1], Math.max(P.quest.checkClamp[0], P.quest.checkAt + P.quest.checkSlope * (x - 1)));
      qPass = qA * at(1) + Math.max(0, qB - qA) * at(1 / Lc) + (1 - qB) * P.quest.checkClamp[0];
      qGold = budget * (odds * (1 - ps) + ps * qPass) - budget / T.QUEST.easy.mult; qGoldPassed = budget * (odds * (1 - ps) + ps) - budget / T.QUEST.easy.mult; }
    const side = standing.has('Contracts Office') ? row(Math.min(T.TIER_PEAK[0], Math.max(1, Lc || lead))).side * T.WP_TO_GOLD : 0; // the T1 board (easy), whatever the squad's level
    const wages = sum(mercs.map(m => Math.round(wagePerW * W(lvl(m)))));
    const spent = gStart - gold + wages; // the week's gold out: purchases, rooms, tiles, the stall, wages (R118's pile in weeks of spend)
    gold += (atOdds ? qGold : qGoldPassed) + side - wages; if (gold > 0) gold -= Math.floor(P.base.decay.gold * gold);
    if (w <= lowUntil) lo.gold = Math.min(lo.gold ?? 0, gold);
    out.push({ week: w, L: lead, acts, use: Object.fromEntries([...new Set([...Object.keys(drawn), ...Object.keys(bought0)])].map(g => [g, (drawn[g] ?? 0) + (bought0[g] ?? 0)])), spent, skillSum: Object.fromEntries(mercs.map(m => [m.id, [sum(Object.values(m.sk).map(x => x.lv)), Object.keys(m.sk).length]])), squad: squad.map(m => m.id), Lc, mercs: mercs.map(m => ({ id: m.id, L: lvl(m), job: m.now, skill: m.now === 'quest' ? m.sk.battle.lv : m.sk[skillOf[m.now]]?.lv })),
      m: mercs.length, limit: manpowerBase + limitAdd, rooms, held, inUse, grace, served, morale, next: forLevel[Math.min(forLevel.length - 1, lead + 1)], sup,
      work: Object.fromEntries(Object.entries({ ...work, ...(squadWp ? { squad: squadWp } : {}) }).map(([k, v]) => [k, r2(v)])), made, stock: { ...st }, gold, qGold, qGoldPassed, qPass, side, wages, halt, stallGold: Math.round(stallGold) });
  }
  return { weeks: out, lo, graceSpent, nth, p1, t2Week: out.find(o => o.L >= T.TIER_START[1])?.week ?? null };
}

/**
 * R118 (D-1158, D-1103 point 652: "the main goal ISNT the number of weeks requirement, but rather, that there should be PROGRESS each week but
 * you never feels like you have too much rss"): over T1's weeks (the leading merc under `t2Level`), the weeks with no progress (no purchase:
 * a build, research, yield, room, tile or other T1 purchase; no merc's skill level up, a hire's counted from its Lv 1 skills) and each good's
 * and the gold's largest stock in weeks of use (a good: its stock over the week's draw and the purchases' goods; gold: over T1's mean weekly spend).
 */
export function progressAndPiles(sim, t2Level) {
  const weeks = sim.weeks.filter(w => w.L < t2Level), BUY = /^(build |research |room |tile |\d+ other T1 purchase|.* yield$)/;
  const none = [], pile = {};
  let prev = {};
  for (const w of weeks) {
    const up = Object.entries(w.skillSum ?? {}).some(([id, [n, k]]) => n > (prev[id] ?? k));
    if (!up && !w.acts.some(a => BUY.test(a))) none.push(w.week);
    prev = Object.fromEntries(Object.entries(w.skillSum ?? {}).map(([id, [n]]) => [id, n]));
    for (const [g, x] of Object.entries(w.stock)) { const u = w.use?.[g] ?? 0; if (u > 1e-9 && x > 0) { const r = x / u; if (!pile[g] || r > pile[g].weeks) pile[g] = { weeks: r, week: w.week }; } }
  }
  const spend = weeks.reduce((a, w) => a + Math.max(0, w.spent ?? 0), 0) / Math.max(1, weeks.length); // gold: over T1's mean weekly spend (a week's own spend swings with its buys)
  for (const w of weeks) if (spend > 1e-9 && w.gold > 0) { const r = w.gold / spend; if (!pile.gold || r > pile.gold.weeks) pile.gold = { weeks: r, week: w.week }; }
  pile.gold && (pile.gold.spend = spend);
  return { weeks: weeks.length, none, pile };
}
