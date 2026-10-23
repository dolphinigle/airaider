// E-0012 Q4 skin lab v2 (round 3). Designer: "the engine picks the threat budget, the ai just picks the flavors (eg fire xxx), the numbers are not left to the ai".
// Throwaway: imports the sim, owns no rules. 12 contexts from r5 (exp/r5-skin/contexts.json); one REGULAR pack each (bosses out: r5 showed they don't separate arms).
// Every arm gets the SAME pack per context: roles, stars, mods, slots and budget from the round-3 builder (roster 'bestiary', stars 'mix'); 6 contexts are
// hallway fights (3 bodies at 0.75 × budget), 6 are room fights (free fill at 1.0 ×), so packs of 2-4 bodies appear.
//   Arm F (fixed bestiary, DD's model): each foe is its family's fixed design (kit dealt once per family) with a name/look authored once (q4-skin/bestiary-F.json).
//   Arm N (engine kit, AI names only): each foe gets a fresh r3-dealer kit for its role, star and slot; the writer names it to the premise (prompt-N.md).
//   Arm C (engine numbers, AI flavors): the same dealt kit as N, but each slot is a menu of 3 equal-price flavor options (skin.mjs); the writer picks one per
//          slot and names it (prompt-C.md). Option 0 is N's card exactly, so N ≡ C when every pick is 0.
//   node exp/q4-skin.mjs roster                  → every family's bestiary design in plain words (for authoring bestiary-F.json)
//   node exp/q4-skin.mjs prep                    → q4-skin/packs.json (snapshot), prompt-N.md, prompt-C.md, out-F.json (from bestiary-F.json)
//   node exp/q4-skin.mjs check                   → validity of out-F/N/C, C menu compliance, name-word lint, repetition. Raw: raw/q4-check.txt
//   node exp/q4-skin.mjs price [m=40]            → re-price every arm's packs: frame threat, per-slot flavor price (C must equal the slot price), sim fights
//                                                  (m designed squads, paired seeds; HP lost from full, win from a 25% start). Raw: raw/q4-price.txt/.json
//   node exp/q4-skin.mjs names                   → raw/q4-names.txt: every arm's names next to their effects (manual fidelity read)
//   price options: force=1 (X1/X2: every slot option 1/2), flavors=1|only (Y0-Y6: every damage slot one flavor), tag=x (raw/q4-price-x.*)
//   node exp/q4-skin.mjs blind [seed=7]          → q4-skin/blind.md (36 packs P01-P36, plain effects, no arm) + key.json;
//                                                  q4-skin/blind-families.md (15 campaigns G01-G15 = one arm's packs of one family, no arm) + key-families.json
import fs from 'node:fs';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { ST } from '../sim/statuses.mjs';
import { heuristic } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, H, F, ROLES, FAMILIES, MODS, buildFoe, buildPack, bestiary, budgetFor, rng, isDmg } from '../sim/enemies.mjs';
import { kitShape, reprice, abPrice, flavored, FLAVORS } from '../sim/skin.mjs';
import { snap, fightMetrics, mean } from '../sim/metrics.mjs';

const ROOT = new URL('..', import.meta.url).pathname, DIR = ROOT + 'exp/q4-skin/', RAW = ROOT + 'raw/', REL = 'experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/q4-skin/';
const args = process.argv.slice(2), cmd = args[0] || 'help', opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const P = withParams({}), r1 = x => Math.round(x * 10) / 10, r3 = x => +x.toFixed(3), pc = x => Math.round(x * 100);
const sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const readJSON = p => { const t = fs.readFileSync(p, 'utf8'); try { return JSON.parse(t); } catch { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } };
const has = p => fs.existsSync(p);
const stuns = a => [...(a.statuses || []), ...(a.special?.onStatus?.statuses || [])].some(s => s.k === 'Stun');

// ---------- plain words (from exp/r5-skin.mjs; that script runs its CLI on import, so the helpers are copied)
const JOB = { Bruiser: 'heavy single hits from the front', Guard: 'protects its allies (guards, taunts, shields)', Skirmisher: 'fast and fragile, front or middle',
  Striker: 'shoots the back mercs from ranks 3-4', Caster: 'debuffs and light magic from the back', Horror: 'stress attacks', Marker: 'Marks a merc (the setup), light hits',
  Payoff: 'cashes in the Mark: a big hit on a Marked merc', Healer: 'heals its allies from the back', Summoner: 'calls weak minions into the fight', Fodder: 'weak filler',
  Brute: 'size 2 (fills 2 ranks): big slow hits' };
const STATUS_TEXT = {
  Bleed: 'takes the shown damage at the start of each of its turns, ignores defense', Poison: 'as Bleed (Chaos)', Burn: 'as Bleed (Fire)', Shocked: 'the next hit on it deals 30% more',
  Chilled: 'speed −2, deals 10% less', Stun: 'loses its next turn (then can\'t be stunned for 2 rounds)', Mark: 'a tag some attacks hunt (they deal more to a Marked merc)', Sundered: '−25 Physical defense',
  Exposed: 'takes 20% more', Staggered: 'acts last, takes 20% more', Weakened: 'deals 25% less', Slowed: 'speed −3', Haste: 'speed +3',
  Blinded: 'a merc\'s coins land heads less often; an enemy deals 25% less', Blessed: 'the opposite of Blinded', Emboldened: 'next attack deals 25% more', Raging: 'deals 40% more',
  Keen: 'next attack likelier to crit', Empowered: 'next action 60% stronger', Riposte: 'strikes back when hit', Regen: 'heals the shown amount at the start of each turn', Braced: 'takes 25% less',
  Taunting: 'single-target attacks must pick it', Guarded: 'its guard takes the single-target hits meant for it', Grappled: 'can\'t move or be moved', Hidden: 'single-target attacks skip it',
  Leech: 'heals 15% of the damage it deals', Steeled: 'gains no stress', Frostguard: 'attackers get Chilled', Vengeful: 'each hit taken adds an Emboldened attack', Lingering: 'next action\'s statuses last 1 longer', Echo: 'next ability fires twice' };
const rk = rs => (!rs || rs.length >= 4 ? 'any rank' : rs.length === 1 ? `rank ${rs[0]}` : `ranks ${rs[0]}-${rs.at(-1)}`);
const DOTS = new Set(['Bleed', 'Poison', 'Burn', 'Regen', 'Riposte']);
function stTxt(s) {
  const d = P.st[s.k] || {}, n = s.n ?? d.n, unit = ST[s.k]?.unit, mult = s.str ? P.strength[s.str] : 1;
  let t = (s.str ? s.str + ' ' : '') + s.k;
  if (s.pot != null && DOTS.has(s.k)) t += ` ${r1(s.pot * mult)}${s.k === 'Riposte' ? '' : '/turn'}`;
  if (n && unit && unit !== 'fight') t += ` ×${n} ${n > 1 ? unit : unit.replace(/s$/, '')}`;
  if (s.chance != null) t += ` (${pc(s.chance)}% to land)`;
  if (s.to === 'main') t += ' on the main target'; if (s.then) t += `, then ${s.then.map(stTxt).join(', ')}`;
  return t;
}
function who(t = {}) {
  if (t.side === 'self') return 'itself';
  if (t.side === 'ally') return t.withBehind ? 'itself and the ally behind it' : t.adjacent ? 'an adjacent ally' : t.area === 'all' ? (t.other ? 'every other ally' : 'every ally') : t.area === 'pair' ? 'two adjacent allies' : t.ranks ? `an ally in ${rk(t.ranks)}` : t.other ? 'another ally' : 'any ally (or itself)';
  if (t.pick === 'marked') return 'a Marked merc at any rank'; if (t.pick === 'lastAttacker') return 'the last merc that hit it'; if (t.pick === 'lowestHp') return `the lowest-HP merc in ${rk(t.ranks)}`;
  if (t.area === 'all') return t.ranks && t.ranks.length < 4 ? `every merc in ${rk(t.ranks)}` : 'every merc';
  if (t.area === 'pair') return 'two adjacent mercs'; if (t.area === 'arc') return `1 merc${t.ranks ? ' in ' + rk(t.ranks) : ''} and its neighbours`;
  if (t.area === 'chain') return '1 merc, then the next ones behind it'; if (t.area === 'bounce') return `1 merc in ${rk(t.ranks)}, bouncing to a neighbour`;
  return t.ranks && t.ranks.length < 4 ? `1 merc in ${rk(t.ranks)}` : '1 merc at any rank';
}
const plus = x => `+${pc(x)}%`, ADJ = { Mark: 'Marked', Bleed: 'Bleeding', Poison: 'Poisoned', Burn: 'Burning', Stun: 'Stunned' };
function spTxt(sp = {}) {
  const o = [];
  for (const [k, v] of Object.entries(sp)) {
    if (k === 'move') o.push(v === 1 ? 'steps forward 1 rank' : v === -1 ? 'steps back 1 rank' : v === 'any' ? '' : 'steps 1 rank forward or back');
    else if (k === 'moveFirst') o.push('first moves to any rank 1-3');
    else if (k === 'push') o.push(`pushes the target back ${v} rank${v > 1 ? 's' : ''}`); else if (k === 'pull') o.push(`pulls the target forward ${v} rank${v > 1 ? 's' : ''}`);
    else if (k === 'moreVs') o.push([].concat(v).map(m => `${plus(m.more)} vs a ${m.k === 'any' ? 'target with any status' : m.k === 'debuff' ? 'debuffed target' : (ADJ[m.k] || m.k) + ' target'}`).join(', '));
    else if (k === 'morePerDebuff') o.push(`${plus(v)} per debuff on the target${sp.consume ? ', then those debuffs end' : ''}`); else if (k === 'consume') continue;
    else if (k === 'execute') o.push(`up to ${plus(v)} the more HP the target has lost`); else if (k === 'executeBelow') o.push(`finishes a target under ${pc(v)}% HP`);
    else if (k === 'desperate') o.push(`up to ${plus(v)} the more HP it has lost`); else if (k === 'triage') o.push(`heals up to ${plus(v)} more the more HP the ally has lost`);
    else if (k === 'payback') o.push(`up to ${plus(v)} by the damage it took since its last turn`); else if (k === 'hidden') o.push('while Hidden: reaches any rank');
    else if (k === 'onKill') o.push('on a kill: ' + [v.heal ? `heals ${v.heal}` : '', v.self ? 'gains ' + v.self.map(stTxt).join(', ') : '', v.carry ? 'the hit carries to the next merc in reach' : '', v.stayHidden ? 'stays Hidden' : ''].filter(Boolean).join(', '));
    else if (k === 'burst') o.push(`the target takes all its remaining ${v} now (it ends)`);
    else if (k === 'cleanse') o.push(v === 'all' ? 'removes every negative status' : v === 'one' ? 'removes one negative status' : `removes ${[].concat(v).join(', ')}`);
    else if (k === 'cooldowns') o.push(`its other cooldowns drop by ${-v}`); else if (k === 'allyCooldowns') o.push(`the ally's cooldowns drop by ${-v}`);
    else if (k === 'extraTurn') o.push('the ally acts again right after'); else if (k === 'swap') o.push('the two allies swap places');
    else if (k === 'allyMove') o.push('the ally steps 1 rank' + (sp.onForward ? ` (forward: ${sp.onForward.map(stTxt).join(', ')}` : '') + (sp.onBack ? `; back: ${sp.onBack.map(stTxt).join(', ')})` : sp.onForward ? ')' : ''));
    else if (k === 'onForward' || k === 'onBack') continue;
    else if (k === 'byRank') o.push(Object.entries(v).map(([r, x]) => `from rank ${r}: ${[x.power ? `${pc(x.power)}% power` : '', x.special ? spTxt(x.special) : ''].filter(Boolean).join(', ')}`).join('; '));
    else if (k === 'shieldSelf') o.push(`it gains ${v} shield`); else if (k === 'healSelf') o.push(`it heals ${v}`);
    else if (k === 'summon') o.push(`calls a ${v.def?.role || 'minion'} (HP ${v.def?.hp}) if there is room`); else if (k === 'crit') o.push(`${plus(v)} crit chance`);
    else if (k === 'onStatus') o.push(`vs a ${v.k} target: also ${v.statuses.map(stTxt).join(', ')}${v.end ? ` and the ${v.k} ends` : ''}`);
    else if (k === 'cashIn') o.push(`removes ${v.k === 'debuff' ? 'every debuff' : v.k} from the targets; per one removed: ${[v.heal ? `heals ${v.heal}` : '', v.shield ? `${v.shield} shield` : '', v.shieldSelf ? `it gains ${v.shieldSelf} shield` : ''].filter(Boolean).join(', ')}`);
    else if (k === 'perSelf') o.push(`${plus(v.more)} per ${v.k} on itself${v.end ? ' (they end)' : ''}`); else if (k === 'spread') o.push(`the target's ${v} spreads to its neighbours`);
    else if (k === 'guardShield') o.push(`each hit it takes for its ward gives it ${v} shield`); else if (k === 'endSelf') o.push(`its ${[].concat(v).join(', ')} ends`);
    else if (k === 'anyElement') o.push('uses the element the target resists least'); else o.push(`${k}: ${JSON.stringify(v)}`);
  }
  return o.filter(Boolean);
}
// a converted (fixed-number) foe ability in plain words, split so menus can show the shared part once
function plainParts(a) {
  const parts = [], t = a.target || {};
  if (a.dmg) { let d = `${a.dmg} ${a.type || 'Physical'}`; if (a.hits > 1) d = `${a.hits} hits of ${a.dmg} ${a.type}`;
    if (t.area === 'arc') d += ` (${r1(a.dmg * (a.splash ?? 0.5))} to each neighbour)`; if (t.area === 'bounce') d += ` (${r1(a.dmg * (a.splash ?? 0.6))} to the neighbour)`;
    if (t.area === 'chain') d = `${(a.chain || [1, 0.5]).map(c => r1(a.dmg * c)).join(' / ')} ${a.type}`; if (t.area === 'all' || t.area === 'pair') d += ' each'; parts.push(d); }
  if (a.heal) parts.push(`heals ${a.heal}${t.area === 'all' ? ' each' : ''}`); if (a.shield) parts.push(`${a.shield} shield${t.area === 'all' ? ' each' : ''}`);
  if (a.stress) parts.push(`+${a.stress} stress${t.area === 'all' ? ' each' : ''}`);
  const toSelf = (a.statuses || []).filter(s => s.to === 'self'), toT = (a.statuses || []).filter(s => s.to !== 'self' && !(s.k === 'Mark' && !s.n && (a.statuses || []).some(x => x.k === 'Exposed')));
  const mark = (a.statuses || []).some(s => s.k === 'Mark');
  for (const s of toT) parts.push(mark && s.k === 'Exposed' ? 'Mark: ' + stTxt(s) : stTxt(s));
  parts.push(...spTxt(a.special));
  const self = [...toSelf, ...(a.self || [])]; if (self.length) parts.push('it gains ' + self.map(stTxt).join(', '));
  if (a.hpCost) parts.push(`costs it ${pc(a.hpCost)}% of its HP`); if (a.big) parts.push('shown in advance');
  const cost = [a.cd ? `cooldown ${a.cd}` : '', a.usesBattle ? `${a.usesBattle}× per fight` : ''].filter(Boolean).join(', ');
  return { head: `from ${rk(a.from)} → ${who(t)}`, parts, cost: cost ? ` [${cost}]` : '' };
}
const plain = a => { const p = plainParts(a); return `${p.head}${p.parts.length ? ': ' + p.parts.join('; ') : ''}${p.cost}`; };
const modTxt = nm => `${nm} (${MODS[nm]?.text || '?'})`;
function famTxt(name) {
  const f = FAMILIES[name], o = [];
  for (const [t, v] of Object.entries(f.def || {})) o.push(v < 0 ? `takes ${pc(-v)}% more from ${t}` : `${pc(v)}% ${t} defense`);
  for (const [k2, v] of Object.entries(f.resists || {})) o.push(`resists ${k2} ${pc(v)}%`);
  if (f.speed) o.push(`speed ${f.speed > 0 ? '+' : ''}${f.speed}`);
  return `${o.join(', ') || 'no resists'}; twist: ${f.twist}`;
}
const statusKeys = a => [...(a.statuses || []), ...(a.self || [])].map(s => s.k);

// ---------- the 12 contexts (r5's) and the shared packs
const CTX = readJSON(ROOT + 'exp/r5-skin/contexts.json').contexts.map(({ id, family, L, premise, i }) => ({ id, family, L, premise, i }));
const HALL = new Set(['C02', 'C04', 'C06', 'C08', 'C10', 'C11']);   // every family gets a hallway and a room fight
const seedPack = c => 1000 + c.i, seedKit = (c, j) => 3000 + 10 * c.i + j, seedMenu = (c, j) => 5000 + 10 * c.i + j;
const ARMS = ['F', 'N', 'C'], TYPES = ['Fire', 'Frost', 'Lightning', 'Chaos', 'Physical'], RIDERS = new Set(['Bleed', 'Burn', 'Poison', 'Weakened', 'Exposed', 'Shocked', 'Blinded', 'Chilled', 'Slowed']);
// a menu as the lab uses it: option 0 = the dealt card itself (so C with all-0 picks is N exactly); a debuff slot that carries a Mark is a function slot
// (its Exposed IS the Mark's meaning: swapping it would change the setup, not its flavor)
function labShape(def, seed) {
  const sh = kitShape(def, { seed }), src = def.kitSrc;
  sh.slots.forEach((sl, k) => { const card = src.find(a => a.name === sl.base);
    if (sl.kind === 'debuff' && (card.statuses || []).some(s => s.k === 'Mark')) { const tags = ['grim', 'wild', 'shadow']; sl.kind = 'function'; sl.options = tags.map((t, i) => ({ id: i, flavor: t, ab: { ...card, flavor: t } })); }
    sl.options[0] = { ...sl.options[0], ab: { ...card, flavor: sl.options[0].flavor } }; sl.card = card; sl.k = k;
    // an option the price model can't make equal (a rider worth more than the slot's whole damage: skin.mjs floors power at 0.15) is swapped for a plain
    // damage-type change at the same power, so every menu really is equal price
    if (sl.kind === 'damage') sl.options = sl.options.map((o, i) => { if (Math.abs(abPrice(o.ab) - sl.price) <= 0.01 * sl.price) return o;
      const t = TYPES.find(x => !sl.options.some(y => y.ab.type === x && !(y.ab.statuses || []).some(s => RIDERS.has(s.k) && s.to !== 'self')) && x !== card.type) || 'Physical';
      sl.options[i] = { id: i, flavor: t, ab: flavored(card, { type: t }, sl.price), swapped: true }; return sl.options[i]; }); });
  return sh;
}
// a merc-format card as this foe would use it (fixed numbers)
const asFoe = (d, ab) => buildFoe(d.level, d.role, { family: d.family, star: d.star, mods: [], kit: [ab], slot: d.slot, r: rng(1) }).abilities[0];
let BUILT = null;
function build() {
  if (BUILT) return BUILT;
  BUILT = CTX.map(c => {
    const hall = HALL.has(c.id), budget = budgetFor(4) * (hall ? 0.75 : 1);
    const p = buildPack(c.L, budget, rng(seedPack(c)), { family: c.family, roster: 'bestiary', stars: 'mix', bodies: hall ? 3 : 'free', mult: hall ? 0.75 : 1 });
    let at = 1, stun = 0;
    const foes = p.foes.map((dF, j) => {
      const slot = Array.from({ length: dF.size }, (_, q) => at + q); at += dF.size;
      const dN = buildFoe(c.L, dF.role, { family: c.family, star: dF.star, mods: dF.modNames, kits: 'dealt', r: rng(seedKit(c, j)), noStun: stun >= 1, rank: slot[0], slot, label: dF.role });
      if (dN.abilities.some(stuns)) stun++;
      return { id: `${c.id}.F${j + 1}`, j, role: dF.role, star: dF.star, mods: dF.modNames, slot, size: dF.size, hp: dF.hp, speed: dF.speed, design: dF.label, F: dF, N: dN, shape: labShape(dN, seedMenu(c, j)) };
    });
    return { ...c, hall, budget, line: p.line, threat: p.threat, familyText: famTxt(c.family), foes };
  });
  return BUILT;
}
const fingerprint = b => b.map(c => `${c.id}:` + c.foes.map(f => `${f.role}/${f.star}/${f.mods.join('+')}/${f.design}/${f.N.kitSrc.map(a => a.name).join('+')}`).join('|')).join('\n');
const kitOf = (f, arm) => (arm === 'F' ? f.F : f.N).abilities.filter(a => a.name !== 'Flail');

// ---------- writer outputs → foe defs per arm
const outs = () => Object.fromEntries(ARMS.map(a => [a, has(DIR + `out-${a}.json`) ? readJSON(DIR + `out-${a}.json`) : null]));
const wFoe = (out, c, f) => (out?.contexts || []).find(x => x.id === c.id)?.foes?.find(x => x.id === f.id) || {};
// arm C: the picks (invalid → option 0, flagged by check) and the repriced def
function picksC(outC, c, f) { const w = wFoe(outC, c, f);
  return f.shape.slots.map((sl, k) => { const x = (w.abilities || []).find(a => a.id === `${f.id}.a${k + 1}`), p = Number.isInteger(x?.pick) && sl.options[x.pick] ? x.pick : 0; return { k, pick: p, ok: p === x?.pick, ab: sl.options[p].ab, name: x?.name }; }); }
function defC(outC, c, f) { const pk = picksC(outC, c, f), rp = reprice(f.N, pk.map(x => x.ab), { shape: f.shape }); return { def: rp.def, check: rp.check, picks: pk }; }
// flavor arms (price only, flavors=1): Y<i> = every DAMAGE slot re-flavored to FLAVORS[i] at its slot price (other slots option 0). Prices each rider on its own
const YFL = FLAVORS.map(fl => fl.type + (fl.rider ? '+' + fl.rider : ''));
const defY = (i, f) => reprice(f.N, f.shape.slots.map(sl => (sl.kind === 'damage' ? flavored(sl.card, FLAVORS[i], sl.price) : sl.options[0].ab)), { shape: f.shape }).def;
const defOf = (arm, c, f, O) => (arm === 'F' ? f.F : arm === 'N' ? f.N : arm[0] === 'Y' ? defY(+arm.slice(1), f) : defC(O[arm], c, f).def);
// forced arms (price only, force=1): X1 / X2 = every slot takes option 1 / 2. A stress test of the price model itself, since the writer mostly kept option 0
const forcedOut = (b, k) => ({ arm: 'X' + k, contexts: b.map(c => ({ id: c.id, foes: c.foes.map(f => ({ id: f.id, abilities: f.shape.slots.map((_, j) => ({ id: `${f.id}.a${j + 1}`, pick: k })) })) })) });

// ---------- roster: the bestiary designs in plain words (Lv 5, 1★) for authoring
function roster() {
  for (const fam of Object.keys(FAMILIES)) { console.log(`\n## ${fam} (${FAMILIES[fam].kind}) · ${famTxt(fam)}`);
    for (const d of bestiary(fam)) { const def = buildFoe(5, d.role, { family: fam, star: 1, mods: [], kit: d.kit, slot: [d.home], label: d.name, r: rng(1) });
      console.log(`- ${d.name} · ${d.role} · ranks ${d.ranks.join('')} · HP ${def.hp}`); for (const a of def.abilities.filter(a => a.name !== 'Flail')) console.log(`    ${a.name}: ${plain(a)}`); } }
  const b = build(); console.log('\n## designs used by the 12 packs'); for (const c of b) console.log(`${c.id} ${c.hall ? 'hall' : 'room'} ${c.line}`);
}

// ---------- prompts
const VOICE = `## How to name
- **Names say what the thing does, in the premise's world.** A player reading only the name should guess the effect: a front-rank heavy hit, a back-row shot, a heal, a curse, a poison. One to three words.
- **A word for a damage type, status or area goes only on an ability that has it.** "Frost", "Burning", "Venom", "Sweep" or "Stunning" in a name promises that effect; an ability without it gets a word for how it hits instead (slash, bite, shot, slam).
- **One group.** All foes of a quest share the premise's material and motif, so the pack reads as one band or brood, and each foe's name shows its job (the healer reads as a healer, the shooter as a shooter). Two foes in one pack never share a name.
- **Look:** one line, at most 15 words, of what the player sees, hinting at its job and its abilities.
- Voice sample (a different premise: river pirates on a toll barge). A Guard with a strike, a brace and a guard-an-ally card: name "Barge Shieldman", look "a broad oarsman behind a door-sized hatch cover, chain wrapped round one fist", abilities "Hatch Shove", "Dig In", "Cover the Captain".`;
function glossary(b) {
  const used = new Set(b.flatMap(c => c.foes.flatMap(f => [...kitOf(f, 'N'), ...f.shape.slots.flatMap(sl => sl.options.map(o => o.ab))].flatMap(statusKeys))));
  ['Bleed', 'Burn', 'Poison', 'Chilled', 'Shocked', 'Weakened'].forEach(k => used.add(k));
  return `## How a fight works (read once)
- Two lines face each other: the player's squad of 4 **mercs** (ranks 1-4, rank 1 in front) and the **enemies** (ranks 1-4, rank 1 in front).
- Everyone acts once per round. Mercs flip coins to set their damage; enemies deal fixed numbers, so the enemy sheet is what the player reads to plan.
- An ability has: **from** = the ranks the enemy must stand in to use it; **target** = which mercs it can reach; **effect**. "cooldown N" = it then waits N rounds. A merc has about 30-45 HP.
- Damage types: Physical, Fire, Frost, Lightning, Chaos (Chaos = poison, rot, corruption). A **star** (1★-5★) is an enemy's rank of toughness; 3★ and up carry **mods** (one extra trait each). A Brute fills 2 ranks.
- Statuses: ${[...used].filter(k => STATUS_TEXT[k]).map(k => `**${k}** ${STATUS_TEXT[k]}`).join('; ')}. "(60% to land)" = the chance it sticks.`;
}
const foeHead = f => `**${f.id}** · ${f.role} ${f.star}★ (${JOB[f.role]}) · stands in ${rk(f.slot)} · HP ${f.hp}${f.mods.length ? ' · mods: ' + f.mods.map(modTxt).join('; ') : ''}`;
const ctxHead = c => `### ${c.id} · ${c.family}, level ${c.L} · premise: ${c.premise}\n${c.hall ? 'A hallway fight' : 'A room fight'}, ${c.foes.length} foes front to back. Family traits (every foe here): ${c.familyText}.`;
function optLine(f, sl) {   // the shared part of a slot once, then per option only what differs
  const ps = sl.options.map(o => plainParts(asFoe(f.N, o.ab))), common = ps[0].parts.filter(x => ps.every(p => p.parts.includes(x)));
  const head = `${ps[0].head}${common.length ? ': ' + common.join('; ') : ''}${ps[0].cost}`;
  if (sl.kind === 'function') return `${head}\n    flavor tags (change nothing in play): ${sl.options.map(o => `[${o.id}] ${o.flavor}`).join(' · ')}`;
  return `${head}\n    ${sl.options.map((o, i) => `[${o.id}] ${ps[i].parts.filter(x => !common.includes(x)).join('; ') || '(as above)'}`).join(' · ')}`;
}
function prep() {
  fs.mkdirSync(DIR, { recursive: true });
  const b = build();
  const snapJ = { made: 'node exp/q4-skin.mjs prep', K: { hp: K.hp, dmg: K.dmg, budget: K.budget, dealer: K.dealer }, fingerprint: fingerprint(b),
    contexts: b.map(c => ({ id: c.id, family: c.family, L: c.L, premise: c.premise, kind: c.hall ? 'hall' : 'room', budget: r3(c.budget), threat: r3(c.threat), line: c.line,
      foes: c.foes.map(f => ({ id: f.id, role: f.role, star: f.star, mods: f.mods, ranks: f.slot, hp: f.hp, design: f.design,
        F: kitOf(f, 'F').map(a => ({ base: a.name, text: plain(a) })), N: kitOf(f, 'N').map((a, k) => ({ id: `${f.id}.a${k + 1}`, base: a.name, text: plain(a) })),
        C: f.shape.slots.map((sl, k) => ({ id: `${f.id}.a${k + 1}`, slot: sl.slot, kind: sl.kind, base: sl.base, price: sl.price,
          options: sl.options.map(o => ({ id: o.id, flavor: o.flavor, text: plain(asFoe(f.N, o.ab)), price: r3(abPrice(o.ab)) })) })) })) })) };
  fs.writeFileSync(DIR + 'packs.json', JSON.stringify(snapJ, null, 1));
  // N and C share the kit, card for card, in slot order (C's slot k = N's ability k)
  for (const c of b) for (const f of c.foes) f.shape.slots.forEach((sl, k) => { if (sl.base !== kitOf(f, 'N')[k]?.name) throw new Error(`${f.id} slot ${k} ${sl.base} ≠ N ${kitOf(f, 'N')[k]?.name}`); });
  const intro = (arm, job) => `# Enemy ${arm === 'N' ? 'naming' : 'flavor and naming'} task (arm ${arm})

You are writing enemies for a turn-based squad combat game in the style of Darkest Dungeon. The game engine has already built every enemy below: its job (role), star, mods, where it stands, its HP and its abilities with exact numbers. ${job}

There are 12 quest contexts. Each has a premise (one line), an enemy family, a level and one regular enemy pack (the foes listed front to back). Write for all 12.

${glossary(b)}
`;
  const N = `${intro('N', '**Your job is the skin: a name for the group, and for each foe a name, a look and a name for each of its abilities. You never change a number, an effect, a role, a star or a mod.** The player sees your names next to the engine\'s effects in combat, so every name must match its effect.')}
## What the game does with your fields
- **groupName** (1-4 words): the title of the encounter ("You meet: …").
- **foe name**: shown on the foe's card and in the combat log every time it acts.
- **look**: one line shown when the player inspects the foe.
- **ability name**: shown with the ability's effect line whenever the foe uses it, and on the foe's card. The engine's working name ("base") is a placeholder: replace it.

How to read a sheet line: \`C01.F1.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 4 Physical each\` = ability id, the engine's working name, where the foe must stand, whom it reaches, what it does. Every enemy also has a weak fallback swing (not listed, no name needed).

${VOICE}

## Output
Write ONE JSON file to \`${REL}out-N.json\` with all 12 contexts, in this shape (ids exactly as in the sheets; every foe id and every ability id appears exactly once):
\`\`\`json
{ "arm": "N",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "id": "C01.F1", "name": "…", "look": "…", "abilities": [ { "id": "C01.F1.a1", "name": "…" } ] } ] } ] }
\`\`\`
Plain JSON only (no comments, no trailing commas).

## The 12 sheets
${b.map(c => `${ctxHead(c)}\n` + c.foes.map(f => `- ${foeHead(f)}\n` + kitOf(f, 'N').map((a, k) => `  - ${f.id}.a${k + 1} "${a.name}": ${plain(a)}`).join('\n')).join('\n')).join('\n\n')}
`;
  const C = `${intro('C', '**Your job is the flavor and the skin.** Each ability comes with a short menu of **flavors**: the same ability with a different damage type and side effect, all of equal strength (the engine has sized every number). **You pick one flavor per ability to fit the premise and the creature, then name everything.** You never change a number, a role, a star, a mod, where a foe stands or which abilities it has.')}
## What the game does with your fields
- **pick** (per ability): the flavor the game will use in combat. It sets the ability's damage type (which mercs resist it) and its side effect (Bleed, Burn, Poison, Chilled, Shocked, Weakened …). The engine keeps every number as listed in the option you pick.
- **groupName** (1-4 words): the title of the encounter ("You meet: …").
- **foe name**: shown on the foe's card and in the combat log every time it acts.
- **look**: one line shown when the player inspects the foe.
- **ability name**: shown with the effect of the flavor you picked whenever the foe uses it. The engine's working name ("base") is a placeholder: replace it.

## How to read a sheet
Each ability line: id, the slot (**main** = the foe's everyday attack; **secondary** = its other abilities), the engine's working name, then the part every option shares (where the foe stands → whom it reaches, and any shared effect), then the options:
\`C01.F1.a1 main "Slash": from ranks 1-2 → 1 merc in ranks 1-2\`
\`    [0] 6 Physical · [1] 4 Physical; Bleed 1.4/turn ×3 rounds (60% to land) · [2] 5.3 Frost; Chilled ×2 rounds (60% to land)\`
Here option 1 is a bleeding slash and option 2 a freezing one; each trades some upfront damage for its side effect, so all three are worth the same. Write the option number as \`pick\`.
Some abilities only heal, guard, buff, mark or summon: their effect is fixed, and the menu offers three **flavor tags** (e.g. grim · iron · storm) that change nothing in play. Pick the tag that fits, and let it steer the name.

## How to pick
- **Fit the premise and the creature first.** Fire for a burned mill or candle-cultists, Frost for a frozen keep, Chaos+Poison for plague and venom, Physical+Bleed for blades and claws, Lightning for storms and sparks, plain Physical for clubs, stones and fists.
- **Each foe reads as one creature.** Its abilities share one material or element unless the premise gives it two (a fire-priest may burn and curse; a stone guardian strikes Physical).
- **Different foes in a pack may differ**, so the pack shows its jobs: the shooter's poisoned bolts, the brute's plain slam.
- Then name each ability from the flavor you picked.

${VOICE}

## Output
Write ONE JSON file to \`${REL}out-C.json\` with all 12 contexts, in this shape (ids exactly as in the sheets; every foe id and every ability id appears exactly once; \`pick\` is the option number you chose, as a number):
\`\`\`json
{ "arm": "C",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "id": "C01.F1", "name": "…", "look": "…", "abilities": [ { "id": "C01.F1.a1", "pick": 1, "name": "…" } ] } ] } ] }
\`\`\`
Plain JSON only (no comments, no trailing commas).

## The 12 sheets
${b.map(c => `${ctxHead(c)}\n` + c.foes.map(f => `- ${foeHead(f)}\n` + f.shape.slots.map((sl, k) => `  - ${f.id}.a${k + 1} ${sl.slot} "${sl.base}": ${optLine(f, sl)}`).join('\n')).join('\n')).join('\n\n')}
`;
  fs.writeFileSync(DIR + 'prompt-N.md', N); fs.writeFileSync(DIR + 'prompt-C.md', C);
  // arm F: the authored bestiary expanded per context (same schema as N)
  let fNote = 'bestiary-F.json missing: out-F.json not written';
  if (has(DIR + 'bestiary-F.json')) { const BF = readJSON(DIR + 'bestiary-F.json'), miss = [];
    const outF = { arm: 'F', made: 'node exp/q4-skin.mjs prep (from bestiary-F.json)', contexts: b.map(c => { const fam = BF.families[c.family] || {};
      return { id: c.id, groupName: fam.groupName, foes: c.foes.map(f => { const d = fam.designs?.[f.design] || (miss.push(f.design), {});
        return { id: f.id, design: f.design, name: d.name, look: d.look, abilities: kitOf(f, 'F').map((a, k) => ({ id: `${f.id}.a${k + 1}`, base: a.name, name: d.abilities?.[a.name] ?? (miss.push(`${f.design}/${a.name}`), null) })) }; }) }; }) };
    fs.writeFileSync(DIR + 'out-F.json', JSON.stringify(outF, null, 1)); fNote = `out-F.json written${miss.length ? ' · MISSING ' + [...new Set(miss)].join(', ') : ''}`; }
  const wc = s => s.split(/\s+/).filter(Boolean).length;
  console.log(`wrote ${DIR}packs.json, prompt-N.md (${wc(N)} words), prompt-C.md (${wc(C)} words); ${fNote}`);
  for (const c of b) console.log(`${c.id} ${c.hall ? 'hall' : 'room'} ${c.line}`);
}

// ---------- check: validity, menu compliance, name lint, repetition
const LEX = [   // a name word → the effect it promises (a regex on the ability's own data)
  ['fire', /\b(fire|flame|burn|ember|scorch|blaze|cinder|sear|pyre|torch|candle|wax|ash(en)?)\b/i, a => a.type === 'Fire' || statusKeys(a).includes('Burn')],
  ['frost', /\b(frost|ice|icy|freez\w*|chill\w*|cold|rime|frozen|hoar|sleet|winter)\b/i, a => a.type === 'Frost' || statusKeys(a).includes('Chilled')],
  ['lightning', /\b(lightning|shock\w*|spark\w*|storm|thunder\w*|volt\w*|static|arc)\b/i, a => a.type === 'Lightning' || statusKeys(a).includes('Shocked')],
  ['poison', /\b(poison\w*|venom\w*|toxic|toxin|blight\w*|plague|rot\w*|acid|miasma)\b/i, a => statusKeys(a).includes('Poison')],
  ['bleed', /\b(bleed\w*|gash\w*|lacerat\w*|bloodlet\w*|hemorrh\w*|serrat\w*)\b/i, a => statusKeys(a).includes('Bleed')],
  ['stun', /\b(stun\w*|daz\w*|concuss\w*|knockout)\b/i, a => statusKeys(a).includes('Stun')],
  ['heal', /\b(heal\w*|mend\w*|cure|restor\w*|bandage|salve)\b/i, a => !!a.heal || statusKeys(a).includes('Regen') || !!a.special?.cleanse],
  ['area', /\b(sweep\w*|volley|wave|cleave|barrage|whirl\w*|spray|cloud|chorus|hail)\b/i, a => ['all', 'pair', 'arc', 'chain', 'bounce'].includes(a.target?.area)],
];
const lint = (name, a) => LEX.filter(([, re, ok]) => re.test(name || '') && !ok(a)).map(([k]) => k);
function check() {
  const b = build(), O = outs(), lines = [], log = s => { lines.push(s); console.log(s); }, bad = [];
  const flag = (arm, id, cat, msg) => { bad.push({ arm, id, cat }); log(`  ${arm} ${id} ${cat}: ${msg}`); };
  const wc = s => String(s || '').split(/\s+/).filter(Boolean).length, blank = x => !(x && String(x).trim());
  if (has(DIR + 'packs.json') && readJSON(DIR + 'packs.json').fingerprint !== fingerprint(b)) log('WARNING: the sim builds different packs than packs.json (sim drift since prep)');
  const lintN = { F: [0, 0], N: [0, 0], C: [0, 0] }, lintEx = { F: [], N: [], C: [] }, pickN = { C: {} }, flav = {};
  for (const arm of ARMS) { const out = O[arm]; log(`=== arm ${arm} (out-${arm}.json)`); if (!out) { log('  (missing)'); continue; }
    if (out.arm !== arm) flag(arm, '-', 'arm', `arm field ${out.arm}`);
    for (const c of b) { const w = (out.contexts || []).find(x => x.id === c.id); if (!w) { flag(arm, c.id, 'missing', 'context missing'); continue; }
      if (blank(w.groupName)) flag(arm, c.id, 'groupName', 'blank');
      const want = c.foes.map(f => f.id), got = (w.foes || []).map(f => f.id);
      for (const id of want) if (!got.includes(id)) flag(arm, c.id, 'foe-missing', id); for (const id of got) if (!want.includes(id)) flag(arm, c.id, 'foe-extra', id);
      const names = [];
      for (const f of c.foes) { const x = (w.foes || []).find(y => y.id === f.id); if (!x) continue; names.push(x.name);
        if (blank(x.name)) flag(arm, f.id, 'name', 'blank'); if (blank(x.look)) flag(arm, f.id, 'look', 'blank'); else if (wc(x.look) > 15) flag(arm, f.id, 'look-long', `${wc(x.look)} words`);
        const kit = arm === 'F' ? kitOf(f, 'F') : arm === 'N' ? kitOf(f, 'N') : defC(out, c, f).def.abilities.filter(a => a.name !== 'Flail');
        const ids = kit.map((_, k) => `${f.id}.a${k + 1}`), xs = x.abilities || [];
        for (const id of ids) { const n = xs.filter(a => a.id === id).length; if (n !== 1) flag(arm, id, n ? 'ab-dup' : 'ab-missing', ''); }
        for (const a of xs) { if (!ids.includes(a.id)) flag(arm, f.id, 'ab-extra', a.id); if (blank(a.name)) flag(arm, a.id, 'ab-name', 'blank');
          const extra = Object.keys(a).filter(k => !['id', 'name', 'pick', 'base'].includes(k)); if (extra.length) flag(arm, a.id, 'extra-field', extra.join(', ') + ' (ignored: numbers stay the engine\'s)'); }
        if (arm === 'C') { for (const [k, sl] of f.shape.slots.entries()) { const a = xs.find(y => y.id === `${f.id}.a${k + 1}`); if (!a) continue;
          if (!Number.isInteger(a.pick) || !sl.options[a.pick]) flag('C', a.id, 'pick', `${JSON.stringify(a.pick)} not in 0-${sl.options.length - 1} (option 0 used)`);
          else { const key = `${sl.kind}:${a.pick}`; pickN.C[key] = (pickN.C[key] || 0) + 1; flav[sl.options[a.pick].flavor] = (flav[sl.options[a.pick].flavor] || 0) + 1; } } }
        kit.forEach((a, k) => { const nm = xs.find(y => y.id === `${f.id}.a${k + 1}`)?.name, L = lint(nm, a); lintN[arm][1]++; if (L.length) { lintN[arm][0]++; lintEx[arm].push(`${nm} (${L.join('/')}; is ${a.type || '-'} ${statusKeys(a).join(' ') || ''})`); } });
      }
      const seen = {}; for (const n of names.filter(Boolean)) seen[n.toLowerCase()] = (seen[n.toLowerCase()] || 0) + 1;   // arm F: the same design twice shares its name (DD style)
      for (const [n, k] of Object.entries(seen)) if (k > 1 && !(arm === 'F' && new Set(c.foes.filter(f => wFoe(out, c, f).name?.toLowerCase() === n).map(f => f.design)).size === 1)) flag(arm, c.id, 'dup-name', `"${n}" ×${k}`); } }
  log(`\ninvalid entries: ${ARMS.map(a => `${a} ${O[a] ? bad.filter(x => x.arm === a).length : '-'}`).join(' · ')}`);
  // menus: every slot offers 3 options; equal price by construction
  const slots = b.flatMap(c => c.foes.flatMap(f => f.shape.slots)), short = slots.filter(sl => sl.options.length < 3);
  log(`menus: ${slots.length} slots (${['damage', 'debuff', 'function'].map(k => `${k} ${slots.filter(s => s.kind === k).length}`).join(', ')}); slots with < 3 options: ${short.length}${short.length ? ' (' + short.map(s => s.base).join(', ') + ')' : ''}`);
  const spread = slots.filter(sl => sl.kind !== 'function').map(sl => Math.max(...sl.options.map(o => Math.abs(abPrice(o.ab) - sl.price) / sl.price)));
  log(`menu price spread inside a damage/debuff slot: max ${(100 * Math.max(...spread)).toFixed(2)}% off the slot price (function slots: one mechanic, tags only)`);
  if (O.C) { log(`C picks (kind:option): ${Object.entries(pickN.C).sort().map(([k, n]) => `${k} ${n}`).join(', ')}`); log(`C flavors picked: ${Object.entries(flav).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`); }
  log(`\nname lint (a type/status/area word on an ability without that effect): ${ARMS.filter(a => O[a]).map(a => `${a} ${lintN[a][0]}/${lintN[a][1]}`).join(' · ')}`);
  for (const a of ARMS) if (lintEx[a].length) log(`  ${a}: ${lintEx[a].join('; ')}`);
  // repetition: distinct foe names and ability names per family across the campaign
  log('\nrepetition per family (distinct foe names / foes · distinct ability names / abilities):');
  for (const fam of Object.keys(FAMILIES)) { const cs = b.filter(c => c.family === fam); if (!cs.length) continue;
    log(`  ${fam.padEnd(10)} ` + ARMS.filter(a => O[a]).map(a => { const fs2 = cs.flatMap(c => c.foes.map(f => wFoe(O[a], c, f))), abn = fs2.flatMap(x => (x.abilities || []).map(y => y.name));
      return `${a} ${new Set(fs2.map(x => x.name)).size}/${fs2.length} · ${new Set(abn).size}/${abn.length}`; }).join('  |  ')); }
  fs.mkdirSync(RAW, { recursive: true }); fs.writeFileSync(RAW + 'q4-check.txt', lines.join('\n') + '\n'); console.log(`raw: ${RAW}q4-check.txt`);
}

// ---------- price: frame threat, per-slot flavor price, sim fights
const SQ = new Map(), sq = (s, L) => { const k = s + '|' + L; if (!SQ.has(k)) SQ.set(k, squad(s, L)); return SQ.get(k); };
function fightRec(L, s, foes, low) {
  const units = sq(s, L).map(d => { const u = E.mercUnit(d, P); if (low) u.hp = Math.max(1, Math.round(u.maxHp * 0.25)); return u; });
  const f = E.newFight({ mercs: units, foes, seed: s * 7919 + (low ? 2 : 1), params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, heuristic); const m = fightMetrics(f, s0);
  return { hp: m.hpLost, w: m.win ? 1 : 0, sp: m.spikes ? 1 : 0, rounds: m.rounds };
}
function price() {
  const b = build(), O = outs(), m = +(opt.m || 40), lines = [], log = s => { lines.push(s); console.log(s); }, J = { m, contexts: [] };
  if (has(DIR + 'packs.json') && readJSON(DIR + 'packs.json').fingerprint !== fingerprint(b)) log('WARNING: the sim builds different packs than packs.json (sim drift since prep)');
  const arms = ARMS.filter(a => a !== 'C' || O.C); if (!O.C) log('out-C.json missing: arm C skipped (F and N need no writer output to price)');
  if (opt.force) for (const k of [1, 2]) { O['X' + k] = forcedOut(b, k); arms.push('X' + k); }
  if (opt.flavors) { if (opt.flavors === 'only') arms.splice(0, arms.length, 'N'); YFL.forEach((nm, i) => { arms.push('Y' + i); const sl = b.flatMap(c => c.foes.flatMap(f => f.shape.slots.filter(x => x.kind === 'damage'))), off = sl.filter(x => Math.abs(abPrice(flavored(x.card, FLAVORS[i], x.price)) / x.price - 1) > 0.01);
    log(`Y${i} = every damage slot ${nm} · ${off.length}/${sl.length} slots off price > 1% (power floor 0.15)${off.length ? ': ' + off.map(x => `${x.base} +${pc(abPrice(flavored(x.card, FLAVORS[i], x.price)) / x.price - 1)}%`).join(', ') : ''}`); }); }
  // 1. frame threat: role × star × mods; equal across arms by construction
  log(`=== Q4 price · frame threat (role × star × mods) and per-slot flavor price (engine estimate, skin.mjs abPrice)`);
  let maxOffC = 0, nC = 0; const kitRatio = { F: [], C: [] };
  for (const c of b) { const thr = Object.fromEntries(arms.map(a => [a, c.foes.reduce((t, f) => t + defOf(a, c, f, O).threat, 0)]));
    const drift = arms.filter(a => Math.abs(thr[a] - thr.N) > 1e-6);
    log(`${c.id} ${c.family.padEnd(10)} L${String(c.L).padEnd(2)} ${c.hall ? 'hall' : 'room'} budget ${c.budget.toFixed(2)} · threat ${arms.map(a => `${a} ${thr[a].toFixed(2)}`).join(' ')} (${pc(thr.N / c.budget)}% of budget)${drift.length ? ' · DRIFT ' + drift.join(',') : ''}`);
    for (const f of c.foes) { const kp = arm => (arm === 'F' ? f.F.kitSrc : arm === 'N' ? f.N.kitSrc : defC(O.C, c, f).def.kitSrc).reduce((s, a) => s + abPrice(a), 0), base = kp('N');
      kitRatio.F.push(kp('F') / base); let note = `F/N kit ${(kp('F') / base).toFixed(2)}`;
      if (O.C) { const dc = defC(O.C, c, f); for (const ch of dc.check) { maxOffC = Math.max(maxOffC, Math.abs(ch.price - ch.slotPrice) / Math.max(ch.slotPrice, 0.05)); nC++; } kitRatio.C.push(kp('C') / base);
        note += ` · C/N kit ${(kp('C') / base).toFixed(3)} · C picks ${dc.picks.map(p => p.pick).join('')} (${dc.check.map(ch => ch.flavor).join(', ')})`; }
      log(`    ${f.id} ${f.role.padEnd(10)} ${f.star}★ ${f.mods.join('+').padEnd(16)} ${note}`); } }
  const q = (xs, p) => { const s = [...xs].sort((x, y) => x - y); return s[Math.max(0, Math.min(s.length - 1, Math.floor(p * (s.length - 1))))]; };
  log(`\nper-foe kit flavor price vs N (the engine's dealt kit): F p10 ${q(kitRatio.F, 0.1).toFixed(2)} · median ${q(kitRatio.F, 0.5).toFixed(2)} · p90 ${q(kitRatio.F, 0.9).toFixed(2)}`);
  if (O.C) log(`arm C: ${nC} slots, max |slot price drift| ${(100 * maxOffC).toFixed(2)}% of the slot price (must be ~0 by construction; function slots priced 0 count as absolute) · C/N kit median ${q(kitRatio.C, 0.5).toFixed(3)}, range ${Math.min(...kitRatio.C).toFixed(3)}-${Math.max(...kitRatio.C).toFixed(3)}`);
  // 2. sim: each arm's pack vs m designed squads (paired seeds); HP lost from full, win from a 25% start
  log(`\n=== sim · m=${m} designed squads per context, same seeds for every arm; HP lost from full (mean, % of squad HP), win from a 25% start, spikes; ± = 95% paired vs N`);
  const pooled = Object.fromEntries(arms.map(a => [a, { hp: [], w: [], d: [], dw: [] }]));
  for (const c of b) { const R = {};
    for (const a of arms) { const o = { hp: [], w: [], sp: [], rd: [] }; for (let s = 1; s <= m; s++) { const mk = () => c.foes.map(f => defOf(a, c, f, O)); const x = fightRec(c.L, s, mk(), false), y = fightRec(c.L, s, mk(), true);
        o.hp.push(x.hp); o.w.push(y.w); o.sp.push(x.sp); o.rd.push(x.rounds); } R[a] = o; }
    const row = arms.map(a => { const d = R[a].hp.map((x, i) => x - R.N.hp[i]), ci = 1.96 * sd(d) / Math.sqrt(m); pooled[a].hp.push(...R[a].hp); pooled[a].w.push(...R[a].w); pooled[a].d.push(...d); pooled[a].dw.push(...R[a].w.map((x, i) => x - R.N.w[i]));
      return `${a} ${pc(mean(R[a].hp))}%${a === 'N' ? '' : ` (${mean(d) >= 0 ? '+' : ''}${pc(mean(d))} ±${pc(ci)})`} win25 ${pc(mean(R[a].w))}% sp ${pc(mean(R[a].sp))}% rd ${mean(R[a].rd).toFixed(1)}`; });
    log(`${c.id} ${c.family.padEnd(10)} L${String(c.L).padEnd(2)} ${row.join(' · ')}`);
    J.contexts.push({ id: c.id, ...Object.fromEntries(arms.map(a => [a, { hp: r3(mean(R[a].hp)), win25: r3(mean(R[a].w)), spikes: r3(mean(R[a].sp)), rounds: r3(mean(R[a].rd)) }])) }); }
  log(`pooled (${b.length * m} squad-fights per arm): ` + arms.map(a => `${a} HP lost ${pc(mean(pooled[a].hp))}%${a === 'N' ? '' : ` (vs N ${mean(pooled[a].d) >= 0 ? '+' : ''}${(100 * mean(pooled[a].d)).toFixed(1)} ±${(196 * sd(pooled[a].d) / Math.sqrt(pooled[a].d.length)).toFixed(1)} pts)`} win25 ${pc(mean(pooled[a].w))}%${a === 'N' ? '' : ` (${(100 * mean(pooled[a].dw)).toFixed(1)} ±${(196 * sd(pooled[a].dw) / Math.sqrt(pooled[a].dw.length)).toFixed(1)})`}`).join(' · '));
  log('(pooled ± treats squad-fights as independent; contexts differ, so read per-context rows for drift)');
  const ctxD = a => J.contexts.map(x => x[a].hp - x.N.hp), cl = a => { const d = ctxD(a); return `${a} ${(100 * mean(d)) >= 0 ? '+' : ''}${(100 * mean(d)).toFixed(1)} ±${(100 * 2.2 * sd(d) / Math.sqrt(d.length)).toFixed(1)}`; };
  log(`clustered by context (12 context means, t(11) 95%): HP lost vs N, pts: ${arms.filter(a => a !== 'N').map(cl).join(' · ')}`);
  const clw = a => { const d = J.contexts.map(x => x[a].win25 - x.N.win25); return `${a} ${(100 * mean(d)).toFixed(1)} ±${(100 * 2.2 * sd(d) / Math.sqrt(d.length)).toFixed(1)}`; };
  log(`clustered by context: win25 vs N, pts: ${arms.filter(a => a !== 'N').map(clw).join(' · ')}`);
  fs.mkdirSync(RAW, { recursive: true }); const tag = opt.tag ? '-' + opt.tag : ''; fs.writeFileSync(RAW + `q4-price${tag}.txt`, lines.join('\n') + '\n'); fs.writeFileSync(RAW + `q4-price${tag}.json`, JSON.stringify(J, null, 1)); console.log(`raw: ${RAW}q4-price${tag}.txt/.json`);
}

// ---------- blind: 36 packs shuffled (no arm), and 15 family campaigns (no arm)
// looks are style-normalised for the blind (lower-case start, no closing period): the writers differed in casing, which would tell the arms apart
const normLook = t => t.replace(/^[A-Z](?=[a-z ])/, m => m.toLowerCase()).replace(/\.\s*$/, '');
function render(arm, c, O) {
  const out = O[arm], w = (out?.contexts || []).find(x => x.id === c.id) || {}, nm = (x, d = '(unnamed)') => (x && String(x).trim()) || d;
  const foes = c.foes.map(f => { const x = wFoe(out, c, f), kit = arm === 'F' ? kitOf(f, 'F') : arm === 'N' ? kitOf(f, 'N') : defC(out, c, f).def.abilities.filter(a => a.name !== 'Flail');
    return { name: nm(x.name), look: normLook(nm(x.look, '-')), role: f.role, star: f.star, ranks: f.slot, hp: f.hp, mods: f.mods, abilities: kit.map((a, k) => ({ name: nm((x.abilities || []).find(y => y.id === `${f.id}.a${k + 1}`)?.name), text: plain(a) })) }; });
  return { group: nm(w.groupName, '-'), foes };
}
function packMd(id, c, p, head = '##') {
  const md = [`\n${head} ${id}\n**Quest:** ${c.premise} (${c.family}, level ${c.L}). ${c.hall ? 'A hallway fight' : 'A room fight'}. **Family traits:** ${c.familyText}.  \n**Group:** ${p.group}\n`];
  p.foes.forEach((f, j) => { md.push(`${j + 1}. **${f.name}** · ${f.role} ${f.star}★ · ${rk(f.ranks)} · HP ${f.hp}${f.mods.length ? ' · ' + f.mods.map(modTxt).join('; ') : ''}  \n   *${f.look}*`); for (const a of f.abilities) md.push(`   - **${a.name}**: ${a.text}`); });
  return md.join('\n');
}
function blind() {
  const b = build(), O = outs(), seed = +(opt.seed || 7), missing = ARMS.filter(a => !O[a]);
  if (missing.length) { console.log(`missing out-${missing.join(', out-')}.json: blind needs all three arms`); return; }
  const used = new Set(b.flatMap(c => c.foes.flatMap(f => ARMS.flatMap(a => (a === 'C' ? defC(O.C, c, f).def : a === 'F' ? f.F : f.N).abilities.flatMap(statusKeys)))));
  const statusLine = `Statuses: ${Object.entries(STATUS_TEXT).filter(([k]) => used.has(k)).map(([k, v]) => `**${k}** ${v}`).join('; ')}. "(60% to land)" = the chance it sticks.`;
  const entries = shuffle(rng(seed), b.flatMap(c => ARMS.map(arm => ({ arm, c })))), key = { seed, made: 'node exp/q4-skin.mjs blind' };
  const md = [`# Q4 skin lab: blind packs (36)\n\nEach entry is one quest's regular enemy pack (front to back): the premise, the fight, the family's traits, and every foe with its role, star, rank, HP, mods, look and abilities. Effects are the game's own numbers in plain words. Every enemy also has a weak fallback swing (not listed). A merc has about 30-45 HP.\n\n${statusLine}\n`];
  entries.forEach((e, i) => { const id = `P${String(i + 1).padStart(2, '0')}`; key[id] = { arm: e.arm, context: e.c.id }; md.push(packMd(id, e.c, render(e.arm, e.c, O))); });
  fs.writeFileSync(DIR + 'blind.md', md.join('\n') + '\n'); fs.writeFileSync(DIR + 'key.json', JSON.stringify(key, null, 1));
  // campaigns: one arm's packs of one family, in level order (as a player would meet them); groups shuffled
  // families side by side (so a judge compares the three campaigns of one family), the arm order shuffled inside each family
  const fams = [...new Set(b.map(c => c.family))], rg = rng(seed + 1), groups = fams.flatMap(fam => shuffle(rg, ARMS).map(arm => ({ arm, fam }))), keyF = { seed: seed + 1, made: 'node exp/q4-skin.mjs blind' };
  const mf = [`# Q4 skin lab: blind family campaigns (${groups.length})\n\nEach campaign G01-G${groups.length} is the run of fights one player meets against ONE enemy family over a campaign, in the order met (level order). Rate how well a player could learn the family across its fights: do foes recur recognizably, can you predict a foe from its name, does the family read as one family? The three campaigns of each family stand side by side and come from different design methods (order shuffled). Effects are the game's own numbers in plain words; every enemy also has a weak fallback swing (not listed).\n\n${statusLine}\n`];
  groups.forEach((g, i) => { const id = `G${String(i + 1).padStart(2, '0')}`, cs = b.filter(c => c.family === g.fam).sort((x, y) => x.L - y.L || x.i - y.i); keyF[id] = { arm: g.arm, family: g.fam, contexts: cs.map(c => c.id) };
    mf.push(`\n## ${id} · ${g.fam} (${cs.length} fights)`); cs.forEach((c, k) => mf.push(packMd(`${id}.${k + 1}`, c, render(g.arm, c, O), '###'))); });
  fs.writeFileSync(DIR + 'blind-families.md', mf.join('\n') + '\n'); fs.writeFileSync(DIR + 'key-families.json', JSON.stringify(keyF, null, 1));
  console.log(`wrote ${DIR}blind.md (${entries.length} packs, seed ${seed}) + key.json; blind-families.md (${groups.length} campaigns, seed ${seed + 1}) + key-families.json`);
}

// names: every arm's names next to the effect they label (for the manual fidelity read). Raw: raw/q4-names.txt
function names() { const b = build(), O = outs(), L = [];
  for (const arm of ARMS) { L.push(`=== ${arm}`); for (const c of b) { const p = render(arm, c, O); L.push(`${c.id} ${c.family} "${p.group}" · ${c.premise}`);
    for (const f of p.foes) { L.push(`  ${f.name} [${f.role}] look: ${f.look}`); for (const a of f.abilities) L.push(`    ${a.name} = ${a.text.replace(/^from [^→]*→ /, '→ ')}`); } } }
  fs.mkdirSync(RAW, { recursive: true }); fs.writeFileSync(RAW + 'q4-names.txt', L.join('\n') + '\n'); console.log(`raw: ${RAW}q4-names.txt (${L.length} lines)`); }
if (cmd === 'names') names(); else if (cmd === 'roster') roster(); else if (cmd === 'prep') prep(); else if (cmd === 'check') check(); else if (cmd === 'price') price(); else if (cmd === 'blind') blind();
else console.log('usage: node exp/q4-skin.mjs roster | prep | check | price [m=40] | blind [seed=7]');
