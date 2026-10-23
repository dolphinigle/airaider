// E-0012 R5 skin lab (round2-brief R5; designer: "a fixed list of designs the AI skins, or not? Find out by experiment"). Throwaway: imports the sim, owns no rules.
// Arm A: the engine deals every foe (buildPack, dealt kits, stars 'mix') and the boss frame; the writer only names, describes and renames abilities.
// Arm B: the writer composes each foe from the parts list (role, 2-4 vocabulary abilities, mods up to its star) for the same contexts, foe counts and stars.
//   node exp/r5-skin.mjs prep               → r5-skin/contexts.json (12 contexts, arm A packs + bosses as plain sheets), r5-skin/prompt-A.md, r5-skin/prompt-B.md
//   node exp/r5-skin.mjs price [m=40 K=12 b=path raw=path]  → reads r5-skin/out-B.json: rule checks, mod picks, and sim prices (each composed foe vs K engine-dealt versions of the same
//        role/level/star/family; each composed pack vs the same roles/stars dealt and vs arm A's pack). Probe = x67's: 2 copies + 1 fixed companion, m designed squads
//        (paired seeds), from full HP and from a 25% start. Raw: raw/r5-price.txt + .json
//   node exp/r5-skin.mjs check               → validates out-A.json (ids, coverage, names, looks) and out-B.json's skin fields (boss bases, adds); repetition B vs A. Raw: raw/r5-check.txt
//   price probe=ranks: back-rank roles start in their own ranks (x67's probe puts one copy in rank 2)
//   node exp/r5-skin.mjs blind [seed=5 a= b= outdir=]  → merges out-A.json + out-B.json into r5-skin/blind.md (24 packs shuffled, P01-P24, plain effects) + r5-skin/key.json
import fs from 'node:fs';
import { withParams, P as P0 } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { ST } from '../sim/statuses.mjs';
import { heuristic } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { ABILITIES, REPORT } from '../sim/abilities.mjs';
import { K, H, F, ROLES, FAMILIES, MODS, FOE_SKILLS, buildFoe, buildPack, buildBoss, foeAbility, threatOf, budgetFor, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, mean } from '../sim/metrics.mjs';

const ROOT = new URL('..', import.meta.url).pathname, DIR = ROOT + 'exp/r5-skin/', RAW = ROOT + 'raw/';
const args = process.argv.slice(2), cmd = args[0] || 'prep', opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const P = withParams({}), r1 = x => Math.round(x * 10) / 10, pc = x => Math.round(x * 100), sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const readJSON = p => { const t = fs.readFileSync(p, 'utf8'); try { return JSON.parse(t); } catch { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } };

// ---------- the 12 contexts (fixed ids; families × levels 1-10; one-line premise each)
export const CONTEXTS = [
  ['C01', 'Bandits', 1, 'smugglers holding a flooded lighthouse'],
  ['C02', 'Undead', 1, 'drowned sailors climbing out of a sunken chapel crypt'],
  ['C03', 'Beasts', 2, 'a wolf pack denning in a burned-out mill'],
  ['C04', 'Cult', 3, 'candle-cultists who seized a village granary'],
  ['C05', 'Constructs', 4, "clockwork sentries guarding a dead alchemist's vault"],
  ['C06', 'Bandits', 5, 'toll-takers fortifying a ruined bridge fort'],
  ['C07', 'Undead', 6, 'a plague pit beneath a city hospital'],
  ['C08', 'Beasts', 7, 'giant marsh insects nesting in a peat bog'],
  ['C09', 'Cult', 8, 'a choir singing to something beneath the salt mine'],
  ['C10', 'Constructs', 9, 'stone guardians waking in a mountain tomb'],
  ['C11', 'Bandits', 10, 'army deserters taxing caravans at a mountain pass'],
  ['C12', 'Undead', 10, "a frozen keep where a dead king's honour guard still drills"],
].map(([id, family, L, premise], i) => ({ id, family, L, premise, i }));
const MECH7 = ['countdown', 'summoner', 'core', 'phase', 'crew', 'breaker', 'hostage'];   // mirror/super/regular left out: no single readable rule to skin
const seedA = c => 1000 + c.i, seedBoss = c => 2000 + c.i;
const mechA = shuffle(rng(77), [...MECH7, ...MECH7]).slice(0, 12);   // the engine deals arm A's boss mechanics (each of the 7 at least once)

// ---------- plain words
const JOB = { Bruiser: 'heavy single hits from the front, a two-foe cleave', Guard: 'protects allies with guards, taunts and shields; a limited stun', Skirmisher: 'fast and fragile; bleeds, steps',
  Striker: 'reaches the back mercs in ranks 2-4', Caster: 'debuffs like Weakened, Exposed, Blinded, Slowed; light area damage', Horror: 'stress attacks', Marker: 'Marks a merc, light hits: the setup',
  Payoff: 'cashes in the Mark: a big hit on a Marked merc', Healer: 'heals or buffs allies', Summoner: 'calls weak Fodder into the fight', Fodder: 'weak filler', Brute: 'size 2: big slow hits, a slam on the front' };
export const STATUS_TEXT = {
  Bleed: 'takes the shown damage at the start of each of its turns, ignores defense', Poison: 'as Bleed (Chaos)', Burn: 'as Bleed (Fire)', Shocked: 'the next hit on it deals 30% more',
  Chilled: 'speed −2, deals 10% less', Stun: 'loses its next turn (then can\'t be stunned for 2 rounds)', Mark: 'takes 30% more; some attacks hunt Marked targets', Sundered: '−25 Physical defense',
  Exposed: 'takes 20% more', Staggered: 'acts last, takes 20% more', Weakened: 'deals 25% less', Slowed: 'speed −3', Haste: 'speed +3',
  Blinded: 'a merc\'s coins land heads less often; an enemy deals 25% less', Blessed: 'the opposite of Blinded', Emboldened: 'next attack deals 25% more', Raging: 'deals 40% more',
  Keen: 'next attack likelier to crit', Empowered: 'next action 60% stronger', Riposte: 'strikes back when hit', Regen: 'heals the shown amount at the start of each turn', Braced: 'takes 25% less',
  Taunting: 'single-target attacks must pick it', Guarded: 'its guard takes the single-target hits meant for it', Grappled: 'can\'t move or be moved', Hidden: 'single-target attacks skip it',
  Leech: 'heals 15% of the damage it deals', Steeled: 'gains no stress', Frostguard: 'attackers get Chilled', Vengeful: 'each hit taken adds an Emboldened attack', Lingering: 'next action\'s statuses last 1 longer', Echo: 'next ability fires twice' };
const rk = rs => (!rs || rs.length >= 4 ? 'any rank' : rs.length === 1 ? `rank ${rs[0]}` : `ranks ${rs[0]}-${rs.at(-1)}`);
const DOT = new Set(['Bleed', 'Poison', 'Burn', 'Regen', 'Riposte']);
function stTxt(s) {
  const d = P.st[s.k] || {}, n = s.n ?? d.n, unit = ST[s.k]?.unit, mult = s.str ? P.strength[s.str] : 1;
  let t = (s.str ? s.str + ' ' : '') + s.k;
  if (s.pot != null && DOT.has(s.k)) t += ` ${r1(s.pot * mult)}${s.k === 'Riposte' ? '' : '/turn'}`;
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
// a converted (fixed-number) foe ability in plain words
export function plain(a) {
  const parts = [], t = a.target || {}, hostile = t.side === 'foe';
  if (a.dmg) { let d = `${a.dmg} ${a.type || 'Physical'}`; if (a.hits > 1) d = `${a.hits} hits of ${a.dmg} ${a.type}`;
    if (t.area === 'arc') d += ` (${r1(a.dmg * (a.splash ?? 0.5))} to each neighbour)`; if (t.area === 'bounce') d += ` (${r1(a.dmg * (a.splash ?? 0.6))} to the neighbour)`;
    if (t.area === 'chain') d = `${(a.chain || [1, 0.5]).map(c => r1(a.dmg * c)).join(' / ')} ${a.type}`; if (t.area === 'all' || t.area === 'pair') d += ' each'; parts.push(d); }
  if (a.heal) parts.push(`heals ${a.heal}${t.area === 'all' ? ' each' : ''}`); if (a.shield) parts.push(`${a.shield} shield${t.area === 'all' ? ' each' : ''}`);
  if (a.stress) parts.push(`+${a.stress} stress${t.area === 'all' ? ' each' : ''}`);
  const toSelf = (a.statuses || []).filter(s => s.to === 'self'), toT = (a.statuses || []).filter(s => s.to !== 'self');
  if (toT.length) parts.push(toT.map(stTxt).join(', ')); parts.push(...spTxt(a.special));
  const self = [...toSelf, ...(a.self || [])]; if (self.length) parts.push('it gains ' + self.map(stTxt).join(', '));
  if (a.hpCost) parts.push(`costs it ${pc(a.hpCost)}% of its HP`); if (a.big) parts.push('shown in advance');
  const cost = [a.cd ? `cooldown ${a.cd}` : '', a.usesBattle ? `${a.usesBattle}× per fight` : ''].filter(Boolean).join(', ');
  return `from ${rk(a.from)} → ${who(t)}${parts.length ? ': ' + parts.join('; ') : ''}${cost ? ` [${cost}]` : ''}`;
}
const modTxt = nm => `${nm} (${MODS[nm]?.text || '?'})`;
function famTxt(name) {
  const f = FAMILIES[name], o = [];
  for (const [t, v] of Object.entries(f.def || {})) o.push(v < 0 ? `takes ${pc(-v)}% more from ${t}` : `${pc(v)}% ${t} defense`);
  for (const [k2, v] of Object.entries(f.resists || {})) o.push(`resists ${k2} ${pc(v)}%`);
  if (f.speed) o.push(`speed ${f.speed > 0 ? '+' : ''}${f.speed}`);
  return `${o.join(', ') || 'no resists'}; twist: ${f.twist}`;
}
const BIG = { countdown: K.ult, crew: K.ult * 1.1 };
const MECH_TEXT = {
  countdown: L => `every ${K.doomEvery} rounds it unleashes a blow on every merc (${r1(K.ult * F(L))} each), shown in advance with a countdown; stunning it while the blow is shown interrupts it`,
  summoner: () => 'calls a minion each round there is room; its minions crumble when it dies',
  core: () => `stands in ranks 3-4 behind two walls (Guards); each round a wall guards it (takes its single-target hits); a fallen wall is rebuilt weaker every ${K.wallEvery} rounds while fewer than 2 stand`,
  phase: L => `at 66% and 33% HP it changes phase: its negative statuses end and it rages (deals 20%, then 35% more); from phase 2 it also sweeps (${r1(0.6 * F(L))} to every merc in ranks 1-3)`,
  crew: L => `stands in ranks 3-4 behind two crew; each living crew member adds 1 load per round; at 4 load it fires a shown Big Shot on every merc (${r1(K.ult * 1.1 * F(L))} each); every 3 rounds it calls fresh crew while fewer than 2 remain`,
  breaker: () => 'breaks the line: one move pulls a back merc (rank 3-4) forward 2 ranks, another pushes the front merc back 2 ranks',
  hostage: () => 'from round 2 it can seize a merc (one at a time): that merc is out of the fight (can\'t act or be hurt) until the squad deals 20% of the boss\'s HP, 3 rounds pass, or the boss falls',
};
const MECH_MOVES = { countdown: ['Doom'], summoner: ['Raise Minions'], core: [], phase: ['Frenzied Sweep'], crew: ['Big Shot'], breaker: ['Upheaval', 'Shove'], hostage: ['Seize'] };
const MECH_ADDS = { summoner: 'its minions', core: 'its two walls', crew: 'its crew' };
const BOSS_FRAME = L => `size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~${Math.round(K.bossHp * 4 * H(L))} HP`;

// ---------- arm A: the engine builds pack + boss; the sheet in plain words
function packA(c) { return buildPack(c.L, undefined, rng(seedA(c)), { family: c.family, stars: 'mix', kits: 'dealt' }); }
function sheetFoes(foes, pre) {
  let at = 1; return foes.map((d, j) => { const ranks = Array.from({ length: d.size }, (_, q) => at + q); at += d.size; const id = `${pre}.F${j + 1}`;
    return { id, role: d.role, star: d.star, ranks, size: d.size, hp: d.hp, speed: d.speed, mods: d.modNames, threat: +d.threat.toFixed(3),
      abilities: d.abilities.filter(a => a.name !== 'Flail').map((a, q) => ({ id: `${id}.a${q + 1}`, base: a.name, skill: a.skill, text: plain(a) })) }; });
}
function bossSheet(L, family, mech, seed, pre) {
  const { foes, boss } = buildBoss(L, mech, { family, r: rng(seed) });
  const ab = boss.abilities.filter(a => a.name !== 'Flail').map((a, q) => ({ id: `${pre}.B.a${q + 1}`, base: a.name, text: plain(a) }));
  let adds = null; const add = mech === 'summoner' ? boss.abilities.find(a => a.special?.summon)?.special.summon.def : mech === 'core' ? foes.find(d => d.role === 'Guard') : mech === 'crew' ? foes.find(d => d.crew) : null;
  if (add) adds = { what: MECH_ADDS[mech], role: add.role, hp: add.hp, text: add.abilities.filter(a => a.name !== 'Flail').map(plain).join(' | ') };
  return { mech, mechText: MECH_TEXT[mech](L), frame: BOSS_FRAME(L), hp: boss.hp, speed: boss.speed, abilities: ab, adds };
}
const fingerprint = foes => foes.map(d => `${d.role}/${d.star}/${d.hp}/${d.modNames.join('+')}/${d.abilities.map(a => a.name).join('+')}`).join(' | ');

// ---------- shared prompt text
const GLOSSARY = () => `## How a fight works (read once)
- Two lines face each other: the player's squad of 4 **mercs** (ranks 1-4, rank 1 in front) and the **enemies** (ranks 1-4, rank 1 in front). Enemies are the "foes" of the mercs, and mercs are the "foes" of the enemies.
- Everyone acts once per round (bosses twice). Mercs flip coins to set their damage; enemies deal fixed numbers, so they are the readable half of the fight.
- An ability has: **from** = the ranks the user must stand in to use it; **target** = whom it can reach; **effect**. "cooldown N" = it then waits N rounds.
- A merc has about ${Math.round(P.mercHpBase)}-45 HP. Stress is a second, mental health bar for mercs (0-100).
- Damage types: Physical, Fire, Frost, Lightning, Chaos. A **star** (1★-5★) is an enemy's rarity: higher stars are tougher and carry **mods** (one extra trait each). A Brute is size 2 and fills 2 ranks.
- Statuses: ${Object.entries(STATUS_TEXT).map(([k2, v]) => `**${k2}** ${v}`).join('; ')}.`;
const VOICE = `## How to name
- **Names say what the thing does, in the premise's world.** A player reading only the name should guess the effect: a front-rank heavy hit, a back-row shot, a heal, a stun, a poison. One to three words.
- **One group.** All foes of a quest share the premise's material and motif, so the pack reads as one band or brood, and each foe's name shows its job (the healer reads as a healer, the shooter as a shooter). Two foes in one pack never share a name.
- **Look:** one line, at most 15 words, of what the player sees, hinting at its job and its abilities.
- Voice sample (a different premise: river pirates on a toll barge). A Guard with Strike, Brace and Guard Ally: name "Barge Shieldman", look "a broad oarsman behind a door-sized hatch cover, chain wrapped round one fist", abilities "Hatch Shove", "Dig In", "Cover the Captain".`;

// ---------- arm B vocabulary (one line per ability; merc abilities from the baseline strings, foe-only skills rendered alike)
const tgtRaw = t => { if (t.side === 'self') return 'self'; if (t.side === 'ally') return t.area === 'all' ? (t.other ? 'all other allies' : 'all allies') : t.other ? 'another ally' : 'any ally';
  if (t.area === 'all') return t.ranks ? `foe ${t.ranks.join(', ').replace(/, (\d)$/, ' and $1')}` : 'all foes'; return t.ranks ? `foe ${t.ranks[0]}${t.ranks.length > 1 ? '–' + t.ranks.at(-1) : ''}` : 'any foe'; };
function foeSkillLine(a) {
  const fx = [...(a.statuses || []).map(s => (s.str ? s.str + ' ' : '') + s.k), a.stressK ? `${Math.round((a.target?.area === 'all' ? K.stress.all : K.stress.single) * a.stressK)} stress${a.target?.area === 'all' ? ' each' : ''}` : '',
    a.special?.move ? 'you step 1 rank, forward or back' : '', a.special?.moreVs ? `${pc(a.special.moreVs.more)}% more against a Marked foe` : '', a.summonRole ? 'calls a Fodder if there is room' : ''].filter(Boolean);
  const amt = a.power ? `${pc(a.power)}%${a.target?.area === 'all' ? ' each' : ''}` : a.heal ? `${pc(a.heal)}% heal` : a.shield ? `${pc(a.shield)}% shield` : '';
  return `- ${a.name} [${a.from[0]}${a.from.length > 1 ? '–' + a.from.at(-1) : ''}→${tgtRaw(a.target)}]${amt ? ' ' + amt : ''}${fx.length ? '; ' + fx.join('; ') : ''}${a.cd ? '; cd ' + a.cd : ''}`;
}
const costRaw = c => (c || '').split(',').map(x => x.trim()).filter(x => x && x !== '0 cd' && !/stress$/.test(x)).join(', ');
function vocab() {
  const out = []; let cur = '';
  for (const r of REPORT) { const a = r.raw; if (r.skill !== cur) { cur = r.skill; out.push(`\n**${cur}**${cur === 'Ancient Blood' ? ' (for enemies the element is Fire, its status Burn)' : ''}`); }
    const cost = costRaw(a.cost); out.push(`- ${a.name} [${a.from}→${a.target}]${a.power ? ' ' + a.power : ''}${a.effect ? '; ' + a.effect : ''}${cost ? '; ' + cost : ''}`); }
  for (const [sk, o] of Object.entries(FOE_SKILLS)) { out.push(`\n**${sk}** (enemy-only)`); for (const a of Object.values(o)) out.push(foeSkillLine(a)); }
  return out.join('\n');
}
const bossKits = () => { const st = a => (a.statuses || []).some(s => s.k === 'Stun'), kit = (role, kind) => ROLES[role].fixed[kind].map(([sk, n]) => (FOE_SKILLS[sk] || ABILITIES[sk])[n]).filter(a => !st(a));
  return { 'human, front': kit('Bruiser', 'human'), 'human, back (core, crew)': kit('Striker', 'human'), 'monster, front': kit('Brute', 'monster'), 'monster, back (core, crew)': kit('Caster', 'monster') }; };

// ---------- prep: contexts.json + the two prompts
function prep() {
  fs.mkdirSync(DIR, { recursive: true });
  const ctx = CONTEXTS.map(c => { const p = packA(c), mech = mechA[c.i];
    return { ...c, familyText: famTxt(c.family), budget: budgetFor(4), A: { threat: +p.threat.toFixed(3), fingerprint: fingerprint(p.foes), foes: sheetFoes(p.foes, c.id), boss: bossSheet(c.L, c.family, mech, seedBoss(c), c.id) },
      B: { count: p.foes.length, stars: p.foes.map(d => d.star).sort((a, b) => b - a) } }; });
  fs.writeFileSync(DIR + 'contexts.json', JSON.stringify({ made: 'node exp/r5-skin.mjs prep', K: { hp: K.hp, dmg: K.dmg, budget: K.budget }, contexts: ctx }, null, 1));
  // ----- prompt A
  const sheetA = c => { const a = c.A; return `### ${c.id} · ${c.family}, level ${c.L} · premise: ${c.premise}\nFamily traits (every foe here): ${c.familyText}\n` +
    a.foes.map(f => `- **${f.id}** · ${f.role} ${f.star}★: ${JOB[f.role]} · stands in ${rk(f.ranks)} · HP ${f.hp}${f.mods.length ? ' · mods: ' + f.mods.map(modTxt).join('; ') : ''}\n` +
      f.abilities.map(x => `  - ${x.id} "${x.base}": ${x.text}`).join('\n')).join('\n') +
    `\n- **${c.id}.B** · BOSS · ${a.boss.frame} · rule: ${a.boss.mechText}\n` + a.boss.abilities.map(x => `  - ${x.id} "${x.base}": ${x.text}`).join('\n') +
    (a.boss.adds ? `\n  - adds to name: ${a.boss.adds.what} (${a.boss.adds.role}, HP ${a.boss.adds.hp}: ${a.boss.adds.text})` : '') + '\n'; };
  const A = `# Enemy naming task (arm A)

You are writing enemy names for a turn-based squad combat game in the style of Darkest Dungeon. The game engine has already built every enemy below: its job (role), stars, mods and abilities with exact effects. **Your job is the skin: names, looks and ability names. You never change a number, an effect, a role or a mod.** The player sees your names next to the engine's effects, so every name must match its effect.

There are 12 quest contexts. Each has a premise (one line), an enemy family, a level, a regular pack (the foes listed front to back) and a boss.

${GLOSSARY()}

How to read a sheet line: \`C01.F1.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 4 Physical each\` = ability id, the engine's working name (yours replaces it), where the user must stand, whom it reaches, what it does. Every enemy also has a weak fallback swing (not listed, no name needed).

## What to write, per context
- **groupName**: what the player calls this group (1-4 words).
- **each foe** (by its id, e.g. C01.F1): a **name** and a **look**; and a new **name for each of its abilities** (by ability id).
- **the boss** (id C01.B): a name, a look, a new name for each of its abilities, and, when the sheet lists "adds to name", an **addsName** (what its minions, walls or crew are called).

${VOICE}

## Output
Write ONE JSON file to \`experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/r5-skin/out-A.json\` with all 12 contexts, in this shape (ids exactly as in the sheets; every foe and every ability id appears once):
\`\`\`json
{ "arm": "A",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "id": "C01.F1", "name": "…", "look": "…", "abilities": [ { "id": "C01.F1.a1", "name": "…" } ] } ],
      "boss": { "id": "C01.B", "name": "…", "look": "…", "addsName": "… or null", "abilities": [ { "id": "C01.B.a1", "name": "…" } ] } } ] }
\`\`\`
Plain JSON only (no comments, no trailing commas).

## The 12 sheets
${ctx.map(sheetA).join('\n')}`;
  fs.writeFileSync(DIR + 'prompt-A.md', A);
  // ----- prompt B
  const roles = Object.entries(ROLES).map(([n, r]) => `| ${n} | ${rk(r.ranks)} | ${r.size || 1} | ${r.hp} | ${r.dmg} | ${r.speed} | ${JOB[n]} |`).join('\n');
  const fams = Object.keys(FAMILIES).filter(f => CONTEXTS.some(c => c.family === f)).map(f => `- **${f}** (${FAMILIES[f].kind}): roles ${FAMILIES[f].roles.join(', ')}. Traits: ${famTxt(f)}.`).join('\n');
  const mods = Object.entries(MODS).filter(([, m]) => !m.cut && !m.bossOnly).map(([n, m]) => `- **${n}** [${m.tags.join(', ')}]: ${m.text}`).join('\n');
  const bk = Object.entries(bossKits()).map(([k2, abs]) => `- ${k2}: ${abs.map(a => a.name + ' (' + a.skill + ')').join(', ')}`).join('\n');
  const mechs = MECH7.map(m => `- **${m}**: ${MECH_TEXT[m](5).replace(/\(\d+(\.\d+)? each\)/g, '(a big hit each)').replace(/\(\d+(\.\d+)? to/g, '(a light hit to')}. ${MECH_MOVES[m].length ? 'Moves to name: ' + MECH_MOVES[m].join(', ') + '.' : 'No extra move.'}${MECH_ADDS[m] ? ` Adds to name: ${MECH_ADDS[m]}.` : ''}`).join('\n');
  const B = `# Enemy design task (arm B)

You are designing enemy groups for a turn-based squad combat game in the style of Darkest Dungeon. For each of 12 quest contexts you **compose a regular pack from fixed parts** (roles, abilities from a fixed list, mods) and **pick a boss rule**, then name everything. **You never invent a mechanic or a number:** every ability you give a foe is copied from the ability list below, and the game computes all numbers from the level, the role and the star.

${GLOSSARY()}

## The parts
**Roles** (a foe's job). Ranks = where it stands. HP and damage weights scale the foe's HP and its standard hit (1 = an average foe at this level). Speed: higher acts earlier.

| role | ranks | size | HP weight | damage weight | speed | job |
|---|---|---|---|---|---|---|
${roles}

**Families** (each context gives one; a foe's role must be on its family's list):
${fams}

**Stars and mods.** Each foe slot comes with a star. Mods allowed: 1★ 0, 2★ 0, 3★ 1, 4★ 2, 5★ 3 (you may give fewer). Each mod has tags:
${mods}

**Ability list.** Format: \`- Name [from→target] amount; effect; cost\`. Written from the user's side: "foe" = the other side (for an enemy: the mercs), "ally" = its own side, "you" = the user. **from** = ranks the user must stand in; **target**: "foe 1–2" = one merc in ranks 1-2, "foe 1 and 2" or "foe 1, 2 and 3" = every merc in those ranks, "any foe" = any rank, "all foes" = every merc. **amount** % = a share of the foe's standard hit (110% = 1.1 hits; heal and shield % = a share of the game's standard foe heal); area attacks are scaled down so their total stays near 1.4 hits. "cd N" = waits N rounds after use; "N uses per quest" = for enemies, half that per fight (rounded up); stress costs do not apply to enemies. Copy the skill name (the bold heading) and the ability name exactly.
${vocab()}

## The boss
Every boss has the same frame (size 2, acts twice per round, both actions shown in advance, about 1.5 packs of HP) and **one rule**. You pick the rule; the boss's base attacks come from its family's kind and where it stands (front for every rule except core and crew, which stand at the back):
${bk}

Rules:
${mechs}

## Rules for a pack (the game enforces these; follow them)
1. Exactly the given number of foes, one per given star. Total size at most 4 ranks (a Brute fills 2).
2. List foes front to back (slot 1 = rank 1). Each foe must stand in a rank its role allows.
3. Each foe's role is on its family's list. At least 2 different roles in a pack of 2 or more.
4. Each foe has 2-4 abilities from the list, each usable from at least one of its role's ranks (its "from" ranks overlap the role's ranks), including at least one attack (an ability that damages a merc) usable from the rank where the foe stands.
5. Per pack: at most one Healer, one Horror, and one foe with a Stun ability. A Marker always comes with a Payoff, and a Payoff with a Marker.
6. Mods: no more than the star allows; at most one mod per tag among dmg, heal, aura, tempo; at 1-3★, no tempo mod together with a dmg mod; aura mods only on a foe standing in ranks 1-3.
7. Pick abilities that fit the premise and the role's job; the pack should ask the squad for more than one answer (for example reach plus sustain, or burst plus control).

${VOICE}

## Output
Write ONE JSON file to \`experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/r5-skin/out-B.json\` with all 12 contexts, in this shape (\`skill\` and \`ability\` copied exactly from the list; \`name\` is your name for it; boss \`base\` = the base attack's or move's list name):
\`\`\`json
{ "arm": "B",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "slot": 1, "role": "Bruiser", "star": 2, "name": "…", "look": "…", "mods": [],
                  "abilities": [ { "skill": "Two-handed", "ability": "Heavy Strike", "name": "…" } ] } ],
      "boss": { "mechanic": "countdown", "name": "…", "look": "…", "addsName": "… or null",
                "abilities": [ { "base": "Heavy Strike", "name": "…" }, { "base": "Doom", "name": "…" } ] } } ] }
\`\`\`
The boss's \`abilities\` list names every base attack of its kind and position plus its rule's moves. Plain JSON only (no comments, no trailing commas).

## The 12 contexts
${ctx.map(c => `- **${c.id}** · ${c.family}, level ${c.L} · premise: ${c.premise} · ${c.B.count} foes, stars ${c.B.stars.map(s => s + '★').join(', ')}`).join('\n')}
`;
  fs.writeFileSync(DIR + 'prompt-B.md', B);
  const wc = s => s.split(/\s+/).filter(Boolean).length;
  console.log(`wrote ${DIR}contexts.json, prompt-A.md (${wc(A)} words), prompt-B.md (${wc(B)} words)`);
  for (const c of ctx) console.log(`${c.id} ${c.family.padEnd(10)} L${String(c.L).padEnd(2)} A: ${c.A.foes.map(f => `${f.role}${f.star}★${f.mods.length ? '+' + f.mods.join('+') : ''}`).join(', ')} · threat ${c.A.threat} · boss ${c.A.boss.mech}`);
}

// ---------- arm B: build a composed foe from its picks; rule checks
const ALL_SK = { ...ABILITIES, ...FOE_SKILLS };
function findAbility(skill, name) {
  if (ALL_SK[skill]?.[name]) return { a: ALL_SK[skill][name] };
  const hits = Object.entries(ALL_SK).filter(([, o]) => o[name]); if (hits.length) return { a: hits[0][1][name], wrongSkill: hits.map(h => h[0]).join('/') };
  const lc = name?.toLowerCase(), fuzzy = Object.entries(ALL_SK).flatMap(([sk, o]) => Object.values(o).filter(a => a.name.toLowerCase() === lc).map(a => ({ sk, a })));
  return fuzzy.length ? { a: fuzzy[0].a, wrongSkill: fuzzy[0].sk } : { a: null };
}
const stunsRaw = a => [...(a.statuses || []), ...(a.special?.onStatus?.statuses || [])].some(s => s.k === 'Stun');
const isAtk = a => !!a.power && a.target?.side === 'foe';
const overlaps = (from, ranks) => !from || from.some(r => ranks.includes(r));
function unitFor(L, role, star, family) { const st = K.stars[star]; return { L, H: H(L), hit: F(L) * ROLES[role].dmg * st.dmg, heal: K.heal * H(L) * st.dmg, family, summon: rn => buildFoe(L, rn, { family, star: 1, kits: 'fixed', r: rng(3), summoned: true }) }; }
// a composed foe: the engine's body for role/level/star/family + its own kit (converted like any kit) + its mods (o.noMods: body + kit only)
function composedFoe(c, bf, rank, o = {}) {
  const role = ROLES[bf.role] ? bf.role : null, star = K.stars[bf.star] ? bf.star : 1; if (!role) return null;
  const mods = o.noMods ? [] : (bf.mods || []).filter(m => MODS[m] && !MODS[m].cut && !MODS[m].bossOnly);
  const d = buildFoe(c.L, role, { family: c.family, star, mods, r: rng(9), rank, name: bf.name || role }), u = unitFor(c.L, role, star, c.family);
  const kit = (bf.abilities || []).map(x => findAbility(x.skill, x.ability).a).filter(Boolean);
  d.abilities = [...kit.map(a => ({ ...foeAbility(a, u), skin: (bf.abilities.find(x => x.ability === a.name) || {}).name })), d.abilities.at(-1)];
  return d;
}
function checkPack(c, pk, ctxRec) {
  const v = [], soft = [], fam = FAMILIES[c.family], foes = pk.foes || [], want = ctxRec.B;
  const flag = (cat, msg, hard = true) => (hard ? v : soft).push({ cat, msg });
  if (foes.length !== want.count) flag('count', `${foes.length} foes, asked ${want.count}`);
  const stars = foes.map(f => f.star).sort((a, b) => b - a); if (JSON.stringify(stars) !== JSON.stringify(want.stars)) flag('stars', `stars ${stars} vs ${want.stars}`);
  let at = 1; const roles = [];
  for (const [j, f] of foes.entries()) {
    const R = ROLES[f.role], tag = `F${j + 1} ${f.role}`; if (!R) { flag('role', `${tag}: unknown role`); continue; } roles.push(f.role);
    const span = Array.from({ length: R.size || 1 }, (_, q) => at + q); at += R.size || 1;
    if (!fam.roles.includes(f.role)) flag('family-role', `${tag}: not a ${c.family} role`);
    if (!span.some(q => R.ranks.includes(q))) flag('placement', `${tag}: stands in ${rk(span)}, role uses ${rk(R.ranks)}`);
    const abs = (f.abilities || []).map(x => ({ x, ...findAbility(x.skill, x.ability) }));
    if (abs.length < 2 || abs.length > 4) flag('kit-size', `${tag}: ${abs.length} abilities`);
    for (const y of abs) { if (!y.a) { flag('unknown-ability', `${tag}: ${y.x.skill}|${y.x.ability}`); continue; }
      if (y.wrongSkill) flag('wrong-skill', `${tag}: ${y.x.ability} is in ${y.wrongSkill}, not ${y.x.skill}`, false);
      if (!overlaps(y.a.from, R.ranks)) flag('dead-button', `${tag}: ${y.a.name} from ${rk(y.a.from)}, role ${rk(R.ranks)}`);
      const pool = R.pools[fam.kind] || R.pools.human; if (!pool.includes(y.a.skill)) flag('off-pool', `${tag}: ${y.a.skill}|${y.a.name} (engine pool ${pool.join('/')})`, false);
      if (fam.kind === 'monster' && ABILITIES[y.a.skill] && !['Beast Blood', 'Shooting', 'Animal Companion'].includes(y.a.skill)) flag('kind', `${tag}: monster family with merc skill ${y.a.skill}`, false); }
    const ok = abs.filter(y => y.a);
    if (!ok.some(y => isAtk(y.a) && overlaps(y.a.from, R.ranks))) flag('no-attack', `${tag}: no attack usable from ${rk(R.ranks)}${R.ranks.every(q => q >= 3) && ok.some(y => isAtk(y.a)) ? ' (back-rank role, front-only attacks)' : ''}`);
    else if (!ok.some(y => isAtk(y.a) && overlaps(y.a.from, span))) flag('stand-attack', `${tag}: stands in ${rk(span)}, no attack usable from there`);
    const ms = f.mods || [], allowed = K.stars[f.star]?.mods ?? 0;
    if (ms.length > allowed) flag('mod-count', `${tag} ${f.star}★: ${ms.length} mods, allows ${allowed}`);
    if (ms.length < allowed) flag('mod-under', `${tag} ${f.star}★: ${ms.length} of ${allowed} mods`, false);
    const tags = {}; for (const m of ms) { const M = MODS[m]; if (!M) { flag('unknown-mod', `${tag}: ${m}`); continue; } if (M.cut || M.bossOnly) flag('banned-mod', `${tag}: ${m}`);
      if (M.aura && span[0] > 3) flag('aura-rank', `${tag}: ${m} in rank ${span[0]}`); for (const t of M.tags) tags[t] = (tags[t] || 0) + 1; }
    for (const t of ['dmg', 'heal', 'aura', 'tempo']) if (tags[t] > 1) flag('mod-tag', `${tag}: ${tags[t]} ${t} mods`);
    if ((f.star || 1) <= 3 && tags.dmg && tags.tempo) flag('mod-tempo-dmg', `${tag}: tempo + dmg at ${f.star}★`);
  }
  if (at - 1 > 4) flag('size', `${at - 1} ranks`);
  if (foes.length >= 2 && new Set(roles).size < 2) flag('one-role', 'one role only');
  const cnt = p => foes.filter(p).length;
  if (cnt(f => f.role === 'Healer') > 1) flag('healers', `${cnt(f => f.role === 'Healer')} Healers`); if (cnt(f => f.role === 'Horror') > 1) flag('horrors', `${cnt(f => f.role === 'Horror')} Horrors`);
  const stunners = cnt(f => (f.abilities || []).some(x => { const a = findAbility(x.skill, x.ability).a; return a && stunsRaw(a); })); if (stunners > 1) flag('stunners', `${stunners} foes with a Stun`);
  if (cnt(f => f.role === 'Marker') !== cnt(f => f.role === 'Payoff') && (cnt(f => f.role === 'Marker') === 0 || cnt(f => f.role === 'Payoff') === 0)) flag('pair', 'Marker without Payoff or Payoff without Marker');
  const marks = foes.some(f => (f.abilities || []).some(x => (findAbility(x.skill, x.ability).a?.statuses || []).some(s => s.k === 'Mark')));
  if (!marks && foes.some(f => (f.abilities || []).some(x => [].concat(findAbility(x.skill, x.ability).a?.special?.moreVs || []).some(m => m.k === 'Mark')))) flag('payoff-no-setup', 'a Mark payoff ability with no Mark in the pack', false);
  const b = pk.boss || {}; if (!MECH7.includes(b.mechanic)) flag('boss-mech', `unknown mechanic ${b.mechanic}`);
  return { v, soft, stunners };
}

// ---------- probe fights (x67's probe: 2 copies of the test foe + 1 fixed companion; Brute: 1 copy + a Striker)
const PROBE = { Bruiser: ['T', 'T', 'Striker'], Guard: ['T', 'T', 'Striker'], Skirmisher: ['T', 'T', 'Striker'], Payoff: ['T', 'T', 'Marker'], Fodder: ['T', 'T', 'Striker'],
  Striker: ['Bruiser', 'T', 'T'], Caster: ['Bruiser', 'T', 'T'], Horror: ['Bruiser', 'T', 'T'], Healer: ['Bruiser', 'T', 'T'], Summoner: ['Bruiser', 'T', 'T'], Marker: ['Payoff', 'T', 'T'], Brute: ['T', 'Striker'] };
const SQ = new Map(), sq = (s, L) => { const k = s + '|' + L; if (!SQ.has(k)) SQ.set(k, squad(s, L)); return SQ.get(k); };
function fightRec(L, s, foes, low) {
  const units = sq(s, L).map(d => { const u = E.mercUnit(d, P); if (low) u.hp = Math.max(1, Math.round(u.maxHp * 0.25)); return u; });
  const f = E.newFight({ mercs: units, foes, seed: s * 7919 + (low ? 2 : 1), params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, heuristic); const m = fightMetrics(f, s0);
  const uses = {}; let lost = 0; for (const e of f.ev) { if (e.t === 'use' && e.side === 'f') uses[e.ab] = (uses[e.ab] || 0) + 1; if (e.t === 'lost' && f.units[e.id]?.merc) lost++; }
  return { hp: m.hpLost, w: m.win ? 1 : 0, sp: m.spikes ? 1 : 0, lost, uses };
}
function priceArm(L, m, mk) {   // mk() → foe list; per squad: HP lost from full, win from 25%, spikes, merc turns lost
  const o = { hp: [], w25: [], sp: [], lost: [], uses: {} };
  for (let s = 1; s <= m; s++) { const x = fightRec(L, s, mk(), false), y = fightRec(L, s, mk(), true); o.hp.push(x.hp); o.w25.push(y.w); o.sp.push(x.sp); o.lost.push(x.lost); for (const [k2, n] of Object.entries(x.uses)) o.uses[k2] = (o.uses[k2] || 0) + n; }
  return o;
}
// probe=ranks: back-rank roles (ranks 3-4 only) get two companions so both copies start in their own ranks (x67's probe puts one copy in rank 2, outside the role)
const PROBE_R = { ...PROBE, Striker: ['Bruiser', 'Guard', 'T', 'T'], Caster: ['Bruiser', 'Guard', 'T', 'T'], Healer: ['Bruiser', 'Guard', 'T', 'T'], Summoner: ['Bruiser', 'Guard', 'T', 'T'] };
const probe = (c, role, T) => () => (opt.probe === 'ranks' ? PROBE_R : PROBE)[role].map(x => (x === 'T' ? T() : buildFoe(c.L, x, { family: c.family, kits: 'fixed', r: rng(5) })));
const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.max(0, Math.min(s.length - 1, Math.floor(p * (s.length - 1))))]; };
function ratioCI(b, refs) {   // paired per squad: B − mean(dealt) → ratio ± (95%)
  const d = b.map((x, i) => x - mean(refs.map(r => r[i]))), base = mean(refs.map(r => mean(r))); return { r: mean(b) / base, ci: 1.96 * sd(d) / Math.sqrt(d.length) / base, base };
}

function price() {
  const m = +(opt.m || 40), Kd = +(opt.K || 12), ctxs = readJSON(DIR + 'contexts.json').contexts, bPath = opt.b || DIR + 'out-B.json', out = readJSON(bPath), lines = [], log = s => { lines.push(s); console.log(s); };
  const rawOut = opt.raw || RAW + 'r5-price';
  log(`=== R5 price · probe ${opt.probe === 'ranks' ? 'ranks (back roles behind 2 companions)' : 'x67'} · arm B (${bPath}) · m=${m} designed squads per arm (paired seeds) · K=${Kd} engine-dealt versions per role/level/star/family · heuristic`);
  log('probe per foe: 2 copies + 1 fixed companion (Brute: 1 + Striker); HP = squad HP lost from full (%), w25 = win from a 25% HP start, ratio = B ÷ mean of the K dealt versions (± = 95% paired)');
  const rows = [], packs = [], allV = [], allSoft = [], modPicks = {}; let modSlots = 0, modUsed = 0;
  for (const c of ctxs) {
    const pk = (out.contexts || []).find(x => x.id === c.id); if (!pk) { log(`\n${c.id}: MISSING in out-B`); allV.push({ ctx: c.id, cat: 'missing', msg: 'context missing' }); continue; }
    const chk = checkPack(c, pk, c); allV.push(...chk.v.map(x => ({ ctx: c.id, ...x }))); allSoft.push(...chk.soft.map(x => ({ ctx: c.id, ...x })));
    log(`\n--- ${c.id} ${c.family} L${c.L} "${c.premise}" · ${pk.groupName || '-'} · boss ${pk.boss?.mechanic}`);
    for (const x of chk.v) log(`   RULE  ${x.cat}: ${x.msg}`); for (const x of chk.soft) log(`   note  ${x.cat}: ${x.msg}`);
    let at = 1; const built = [];
    for (const [j, bf] of (pk.foes || []).entries()) {
      const R = ROLES[bf.role]; if (!R) continue; const rank = at; at += R.size || 1;
      for (const mm of bf.mods || []) modPicks[mm] = (modPicks[mm] || 0) + 1; modSlots += K.stars[bf.star]?.mods ?? 0; modUsed += (bf.mods || []).length;
      const full = () => composedFoe(c, bf, rank), bare = () => composedFoe(c, bf, rank, { noMods: true }), d0 = full(); built.push(d0);
      const dealt = k => buildFoe(c.L, bf.role, { family: c.family, star: bf.star, kits: 'dealt', r: rng(50000 + 97 * k + j), rank });
      const dealtBare = k => buildFoe(c.L, bf.role, { family: c.family, star: bf.star, kits: 'dealt', mods: [], r: rng(50000 + 97 * k + j), rank });
      const bArm = priceArm(c.L, m, probe(c, bf.role, full)), dArms = Array.from({ length: Kd }, (_, k) => priceArm(c.L, m, probe(c, bf.role, () => dealt(k))));
      const hasMods = (K.stars[bf.star]?.mods ?? 0) > 0 || (bf.mods || []).length;
      const bBare = hasMods ? priceArm(c.L, m, probe(c, bf.role, bare)) : bArm, dBare = hasMods ? Array.from({ length: Kd }, (_, k) => priceArm(c.L, m, probe(c, bf.role, () => dealtBare(k)))) : dArms;
      const full_ = ratioCI(bArm.hp, dArms.map(a => a.hp)), kit_ = ratioCI(bBare.hp, dBare.map(a => a.hp)), dRatios = dArms.map(a => mean(a.hp) / full_.base);
      const kitNames = d0.abilities.filter(a => a.name !== 'Flail').map(a => a.name), dead = kitNames.filter(n => !bArm.uses[n]);
      const rec = { ctx: c.id, slot: j + 1, role: bf.role, star: bf.star, mods: bf.mods || [], kit: (bf.abilities || []).map(x => `${x.skill}|${x.ability}`), name: bf.name,
        hpB: mean(bArm.hp), hpD: full_.base, ratio: full_.r, ci: full_.ci, kitRatio: kit_.r, kitCi: kit_.ci, dLo: Math.min(...dRatios), dHi: Math.max(...dRatios), dP10: q(dRatios, 0.1), dP90: q(dRatios, 0.9),
        w25B: mean(bArm.w25), w25D: mean(dArms.map(a => mean(a.w25))), spB: mean(bArm.sp), spD: mean(dArms.map(a => mean(a.sp))), lostB: mean(bArm.lost), lostD: mean(dArms.map(a => mean(a.lost))),
        threatB: d0.threat, threatD: threatOf(bf.role, bf.star), dead, flail: bArm.uses.Flail || 0 };
      rec.out = rec.ratio > 1.5 || rec.ratio < 0.6 ? 'OUT(>1.5|<0.6)' : rec.ratio - rec.ci > rec.dHi || rec.ratio + rec.ci < rec.dLo ? 'outside dealt range (beyond its ±)' : '';
      rows.push(rec);
      log(`  F${j + 1} ${(bf.role + ' ' + bf.star + '★').padEnd(13)} ratio ${rec.ratio.toFixed(2)}±${rec.ci.toFixed(2)} (kit only ${rec.kitRatio.toFixed(2)}±${rec.kitCi.toFixed(2)}; dealt range ${rec.dLo.toFixed(2)}-${rec.dHi.toFixed(2)}) HP ${pc(rec.hpB)} vs ${pc(rec.hpD)} · w25 ${pc(rec.w25B)} vs ${pc(rec.w25D)} · spk ${pc(rec.spB)}% vs ${pc(rec.spD)}% · turns lost ${rec.lostB.toFixed(2)} vs ${rec.lostD.toFixed(2)} ${rec.out}`);
      log(`      kit: ${rec.kit.join(', ')}${rec.mods.length ? ' · mods ' + rec.mods.join('+') : ''}${dead.length ? ' · never used: ' + dead.join(', ') : ''}${rec.flail ? ` · fallback swings ${rec.flail}` : ''}`);
    }
    // pack level: B as composed vs the same roles/stars engine-dealt (K) vs arm A's pack
    if (built.length) {
      const order = (pk.foes || []).filter(f => ROLES[f.role]);
      const sameDealt = k => { let a2 = 1; return order.map((f, j) => { const d = buildFoe(c.L, f.role, { family: c.family, star: f.star, kits: 'dealt', r: rng(70000 + 131 * k + j), rank: a2 }); a2 += d.size; return d; }); };
      const pa = packA(c), drift = fingerprint(pa.foes) !== c.A.fingerprint;
      let a3 = 1; const bPack = () => order.map(f => { const d = composedFoe(c, f, a3); a3 += d.size; return d; });
      const B_ = priceArm(c.L, m, () => { a3 = 1; return bPack(); }), D_ = Array.from({ length: Kd }, (_, k) => priceArm(c.L, m, () => sameDealt(k))), A_ = priceArm(c.L, m, () => packA(c).foes);
      const rD = ratioCI(B_.hp, D_.map(a => a.hp)), rA = ratioCI(B_.hp, [A_.hp]);
      const prec = { ctx: c.id, hpB: mean(B_.hp), hpD: rD.base, hpA: mean(A_.hp), rD: rD.r, rDci: rD.ci, rA: rA.r, rAci: rA.ci, w25B: mean(B_.w25), w25D: mean(D_.map(a => mean(a.w25))), w25A: mean(A_.w25),
        spB: mean(B_.sp), spA: mean(A_.sp), lostB: mean(B_.lost), lostA: mean(A_.lost), threatB: built.reduce((s, d) => s + d.threat, 0), threatA: c.A.threat, stunners: chk.stunners, drift };
      packs.push(prec);
      log(`  PACK  HP ${pc(prec.hpB)} vs same roles dealt ${pc(prec.hpD)} (×${prec.rD.toFixed(2)}±${prec.rDci.toFixed(2)}) vs arm A ${pc(prec.hpA)} (×${prec.rA.toFixed(2)}±${prec.rAci.toFixed(2)}) · w25 ${pc(prec.w25B)} / ${pc(prec.w25D)} / ${pc(prec.w25A)} · spk ${pc(prec.spB)}% / A ${pc(prec.spA)}% · turns lost ${prec.lostB.toFixed(2)} / A ${prec.lostA.toFixed(2)} · listed threat ${prec.threatB.toFixed(2)} vs A ${prec.threatA.toFixed(2)} (budget ${budgetFor(4)}) · stunners ${prec.stunners}${drift ? ' · WARNING arm A pack differs from contexts.json (sim changed since prep)' : ''}`);
    }
  }
  // summary
  const R = rows.map(r => r.ratio), KR = rows.map(r => r.kitRatio), cats = {}; for (const x of allV) cats[x.cat] = (cats[x.cat] || 0) + 1; const scats = {}; for (const x of allSoft) scats[x.cat] = (scats[x.cat] || 0) + 1;
  const dAll = rows.flatMap(r => [r.dLo, r.dHi]);
  log(`\n=== SUMMARY · ${rows.length} composed foes in ${packs.length} packs`);
  log(`foe threat ratio (B ÷ dealt, same role/level/star/family): p10 ${q(R, 0.1)?.toFixed(2)} · median ${q(R, 0.5)?.toFixed(2)} · p90 ${q(R, 0.9)?.toFixed(2)} · >1.5× ${rows.filter(r => r.ratio > 1.5).length} · <0.6× ${rows.filter(r => r.ratio < 0.6).length} · outside the dealt versions' own range ${rows.filter(r => r.out).length}/${rows.length}`);
  log(`kit only (no mods):                                p10 ${q(KR, 0.1)?.toFixed(2)} · median ${q(KR, 0.5)?.toFixed(2)} · p90 ${q(KR, 0.9)?.toFixed(2)}`);
  log(`engine's own spread (each dealt version ÷ its pooled mean, min/max per foe): median low ${q(rows.map(r => r.dLo), 0.5)?.toFixed(2)} · median high ${q(rows.map(r => r.dHi), 0.5)?.toFixed(2)} · overall ${Math.min(...dAll).toFixed(2)}-${Math.max(...dAll).toFixed(2)}`);
  log(`dead buttons (an ability never used in ${m} full-HP probe fights): ${rows.reduce((s, r) => s + r.dead.length, 0)} of ${rows.reduce((s, r) => s + r.kit.length, 0)} picks; foes leaning on the fallback swing: ${rows.filter(r => r.flail > m).length}`);
  log(`pack HP ÷ same roles dealt: ${packs.map(p => p.rD.toFixed(2)).join(' ')} · ÷ arm A: ${packs.map(p => p.rA.toFixed(2)).join(' ')}`);
  log(`pack listed threat B vs A: ${packs.map(p => `${p.threatB.toFixed(1)}/${p.threatA.toFixed(1)}`).join(' ')}`);
  log(`rule breaks (hard): ${allV.length} in ${new Set(allV.map(x => x.ctx)).size} packs · ${Object.entries(cats).map(([k2, n]) => `${k2} ${n}`).join(', ') || 'none'}`);
  log(`notes (soft): ${Object.entries(scats).map(([k2, n]) => `${k2} ${n}`).join(', ') || 'none'}`);
  log(`mods: used ${modUsed} of ${modSlots} slots · picks ${Object.entries(modPicks).sort((a, b) => b[1] - a[1]).map(([k2, n]) => `${k2} ${n} (price ${MODS[k2]?.price ?? '?'})`).join(', ')}`);
  const sk = {}; for (const r of rows) for (const k2 of r.kit) { const s = k2.split('|')[0]; sk[s] = (sk[s] || 0) + 1; }
  log(`skills picked: ${Object.entries(sk).sort((a, b) => b[1] - a[1]).map(([k2, n]) => `${k2} ${n}`).join(', ')}`);
  fs.mkdirSync(RAW, { recursive: true }); fs.writeFileSync(rawOut + '.txt', lines.join('\n') + '\n'); fs.writeFileSync(rawOut + '.json', JSON.stringify({ m, K: Kd, rows, packs, rules: allV, notes: allSoft, modPicks }, null, 1));
  console.log(`\nraw: ${rawOut}.txt, .json`);
}

// ---------- check: validate out-A (ids, coverage, names) and out-B's skin fields (boss bases, adds, looks); repetition across the 12 contexts, B vs A
function check() {
  const ctxs = readJSON(DIR + 'contexts.json').contexts, A = readJSON(opt.a || DIR + 'out-A.json'), B = readJSON(opt.b || DIR + 'out-B.json'), lines = [], log = s => { lines.push(s); console.log(s); };
  const wc = s => String(s || '').split(/\s+/).filter(Boolean).length, bad = [], flag = (arm, ctx, cat, msg) => { bad.push({ arm, ctx, cat, msg }); log(`  ${arm} ${ctx} ${cat}: ${msg}`); };
  const blank = x => !(x && String(x).trim()), dupNames = (arm, id, names) => { const seen = {}; for (const n of names.filter(Boolean)) seen[n.toLowerCase()] = (seen[n.toLowerCase()] || 0) + 1; for (const [n, k2] of Object.entries(seen)) if (k2 > 1) flag(arm, id, 'dup-name', `"${n}" ×${k2}`); };
  log('=== R5 check · arm A (out-A.json)');
  if (A.arm !== 'A') flag('A', '-', 'arm', `arm field ${A.arm}`);
  for (const c of ctxs) { const w = (A.contexts || []).find(x => x.id === c.id); if (!w) { flag('A', c.id, 'missing', 'context missing'); continue; }
    if (blank(w.groupName)) flag('A', c.id, 'groupName', 'blank');
    const want = new Set(c.A.foes.map(f => f.id)), got = (w.foes || []).map(f => f.id);
    for (const id of want) if (!got.includes(id)) flag('A', c.id, 'foe-missing', id); for (const id of got) if (!want.has(id)) flag('A', c.id, 'foe-extra', id);
    for (const f of c.A.foes) { const x = (w.foes || []).find(y => y.id === f.id); if (!x) continue;
      if (blank(x.name)) flag('A', f.id, 'name', 'blank'); if (blank(x.look)) flag('A', f.id, 'look', 'blank'); else if (wc(x.look) > 15) flag('A', f.id, 'look-long', `${wc(x.look)} words`);
      const ids = (x.abilities || []).map(a => a.id); for (const a of f.abilities) { const k2 = ids.filter(i => i === a.id).length; if (k2 !== 1) flag('A', a.id, k2 ? 'ab-dup' : 'ab-missing', a.base); }
      for (const i of ids) if (!f.abilities.some(a => a.id === i)) flag('A', f.id, 'ab-extra', i); for (const a of x.abilities || []) if (blank(a.name)) flag('A', a.id, 'ab-name', 'blank'); }
    const b = c.A.boss, wb = w.boss || {}; if (wb.id !== `${c.id}.B`) flag('A', c.id, 'boss-id', String(wb.id));
    if (blank(wb.name)) flag('A', c.id + '.B', 'name', 'blank'); if (blank(wb.look)) flag('A', c.id + '.B', 'look', 'blank'); else if (wc(wb.look) > 15) flag('A', c.id + '.B', 'look-long', `${wc(wb.look)} words`);
    for (const a of b.abilities) if (!(wb.abilities || []).some(y => y.id === a.id && !blank(y.name))) flag('A', a.id, 'ab-missing', a.base);
    for (const y of wb.abilities || []) if (!b.abilities.some(a => a.id === y.id)) flag('A', c.id + '.B', 'ab-extra', y.id);
    if (b.adds && blank(wb.addsName === 'null' ? '' : wb.addsName)) flag('A', c.id + '.B', 'addsName', `missing (${b.adds.what})`); if (!b.adds && wb.addsName && wb.addsName !== 'null') flag('A', c.id + '.B', 'addsName', `given with no adds: ${wb.addsName}`);
    dupNames('A', c.id, [...(w.foes || []).map(f => f.name), wb.name, wb.addsName]); }
  log('=== R5 check · arm B skin fields (out-B.json; parts rules are checked by price)');
  if (B.arm !== 'B') flag('B', '-', 'arm', `arm field ${B.arm}`);
  const bk = bossKits();
  for (const c of ctxs) { const w = (B.contexts || []).find(x => x.id === c.id); if (!w) { flag('B', c.id, 'missing', 'context missing'); continue; }
    if (blank(w.groupName)) flag('B', c.id, 'groupName', 'blank');
    for (const [j, f] of (w.foes || []).entries()) { const id = `${c.id}.F${j + 1}`; if (f.slot !== j + 1) flag('B', id, 'slot', `slot ${f.slot}`);
      if (blank(f.name)) flag('B', id, 'name', 'blank'); if (blank(f.look)) flag('B', id, 'look', 'blank'); else if (wc(f.look) > 15) flag('B', id, 'look-long', `${wc(f.look)} words`);
      for (const a of f.abilities || []) if (blank(a.name)) flag('B', id, 'ab-name', `${a.ability} unnamed`);
      const abs = (f.abilities || []).map(a => `${a.skill}|${a.ability}`); if (new Set(abs).size < abs.length) flag('B', id, 'ab-dup', abs.join(', ')); }
    const wb = w.boss || {}, mech = wb.mechanic; if (!MECH7.includes(mech)) { flag('B', c.id + '.B', 'mechanic', String(mech)); continue; }
    const kind = FAMILIES[c.family].kind, pos = mech === 'core' || mech === 'crew' ? 'back (core, crew)' : 'front', want = [...bk[`${kind}, ${pos}`].map(a => a.name), ...MECH_MOVES[mech]], got = (wb.abilities || []).map(a => a.base);
    for (const n of want) if (!got.includes(n)) flag('B', c.id + '.B', 'boss-base-missing', `${n} (expected ${kind} ${pos.split(' ')[0]} + ${mech})`); for (const n of got) if (!want.includes(n)) flag('B', c.id + '.B', 'boss-base-extra', n);
    if (blank(wb.name)) flag('B', c.id + '.B', 'name', 'blank'); if (blank(wb.look)) flag('B', c.id + '.B', 'look', 'blank'); else if (wc(wb.look) > 15) flag('B', c.id + '.B', 'look-long', `${wc(wb.look)} words`);
    const addsBlank = blank(wb.addsName === 'null' ? '' : wb.addsName); if (MECH_ADDS[mech] && addsBlank) flag('B', c.id + '.B', 'addsName', `missing (${MECH_ADDS[mech]})`); if (!MECH_ADDS[mech] && !addsBlank) flag('B', c.id + '.B', 'addsName', `given with no adds: ${wb.addsName}`);
    dupNames('B', c.id, [...(w.foes || []).map(f => f.name), wb.name, addsBlank ? null : wb.addsName]); }
  log(`invalid entries: A ${bad.filter(x => x.arm === 'A').length} · B ${bad.filter(x => x.arm === 'B').length}`);
  // repetition: per role, how many distinct kits among its foes; most-picked abilities; role sets; boss rules; all-foe-names reuse
  const foesA = ctxs.flatMap(c => c.A.foes.map(f => ({ ctx: c.id, role: f.role, kit: f.abilities.map(a => a.base).sort().join('+'), abs: f.abilities.map(a => a.base) })));
  const foesB = ctxs.flatMap(c => ((B.contexts || []).find(x => x.id === c.id)?.foes || []).map(f => ({ ctx: c.id, role: f.role, kit: (f.abilities || []).map(a => a.ability).sort().join('+'), abs: (f.abilities || []).map(a => a.ability) })));
  const rep = (arm, fs2, packsRoles, mechs) => { log(`\n--- repetition, arm ${arm}: ${fs2.length} foes, ${new Set(fs2.map(f => f.kit)).size} distinct kits, ${new Set(fs2.flatMap(f => f.abs)).size} distinct abilities over ${fs2.reduce((s, f) => s + f.abs.length, 0)} picks`);
    const byRole = {}; for (const f of fs2) (byRole[f.role] ||= []).push(f);
    for (const [r2, xs] of Object.entries(byRole).sort((a, b) => b[1].length - a[1].length)) { const kc = {}; for (const f of xs) kc[f.kit] = (kc[f.kit] || 0) + 1; const top = Object.entries(kc).sort((a, b) => b[1] - a[1])[0];
      log(`  ${r2.padEnd(10)} ×${xs.length} · ${Object.keys(kc).length} distinct kits · most common ${top[1]}×: ${top[0]}`); }
    const ac = {}; for (const f of fs2) for (const a of f.abs) ac[a] = (ac[a] || 0) + 1; log(`  top abilities: ${Object.entries(ac).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k2, n]) => `${k2} ${n}`).join(', ')}`);
    const rc = {}; for (const r2 of fs2.map(f => f.role)) rc[r2] = (rc[r2] || 0) + 1; log(`  roles: ${Object.entries(rc).sort((a, b) => b[1] - a[1]).map(([k2, n]) => `${k2} ${n}`).join(', ')}`);
    log(`  packs (front→back): ${packsRoles.join(' | ')}`); log(`  boss rules: ${Object.entries(mechs.reduce((o, m) => ((o[m] = (o[m] || 0) + 1), o), {})).map(([k2, n]) => `${k2} ${n}`).join(', ')}`); };
  rep('A (engine-dealt)', foesA, ctxs.map(c => c.A.foes.map(f => f.role).join('-')), ctxs.map(c => c.A.boss.mech));
  rep('B (AI-composed)', foesB, ctxs.map(c => ((B.contexts || []).find(x => x.id === c.id)?.foes || []).map(f => f.role).join('-')), ctxs.map(c => (B.contexts || []).find(x => x.id === c.id)?.boss?.mechanic));
  const nameWords = arm => { const W = {}; const add = s => { for (const t of String(s || '').toLowerCase().match(/[a-z'-]+/g) || []) if (t.length > 3) W[t] = (W[t] || 0) + 1; };
    for (const c of (arm === 'A' ? A : B).contexts || []) { for (const f of c.foes || []) { for (const a of f.abilities || []) add(a.name); } for (const a of c.boss?.abilities || []) add(a.name); }
    return Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k2, n]) => `${k2} ${n}`).join(', '); };
  log(`\nmost reused words in ability names · A: ${nameWords('A')}\n                                   · B: ${nameWords('B')}`);
  fs.mkdirSync(RAW, { recursive: true }); fs.writeFileSync(RAW + 'r5-check.txt', lines.join('\n') + '\n'); console.log(`raw: ${RAW}r5-check.txt`);
}

// ---------- blind: 24 packs, shuffled, plain effects, arm hidden
function blind() {
  const ctxs = readJSON(DIR + 'contexts.json').contexts, A = readJSON(opt.a || DIR + 'out-A.json'), B = readJSON(opt.b || DIR + 'out-B.json'), seed = +(opt.seed || 5), OUT = opt.outdir || DIR;
  const nm = (x, d = '(unnamed)') => (x && String(x).trim()) || d;
  const renderA = c => { const w = (A.contexts || []).find(x => x.id === c.id) || {}, wf = id => (w.foes || []).find(x => x.id === id) || {}, an = (list, id) => (list || []).find(x => x.id === id)?.name;
    const foes = c.A.foes.map(f => { const x = wf(f.id); return { name: nm(x.name), look: nm(x.look, '-'), role: f.role, star: f.star, ranks: f.ranks, hp: f.hp, mods: f.mods, abilities: f.abilities.map(a => ({ name: nm(an(x.abilities, a.id)), text: a.text })) }; });
    const wb = w.boss || {}, b = c.A.boss;
    return { group: w.groupName, foes, boss: { name: nm(wb.name), look: nm(wb.look, '-'), mechText: b.mechText, frame: b.frame, abilities: b.abilities.map(a => ({ name: nm(an(wb.abilities, a.id)), text: a.text })), adds: b.adds, addsName: wb.addsName } }; };
  const renderB = c => { const w = (B.contexts || []).find(x => x.id === c.id) || {}; let at = 1;
    const foes = (w.foes || []).map(bf => { const R = ROLES[bf.role]; if (!R) return { name: nm(bf.name), look: nm(bf.look, '-'), role: `${bf.role} (not a role)`, star: bf.star, ranks: [at], hp: '-', mods: bf.mods || [], abilities: [] };
      const d = composedFoe(c, bf, at), ranks = Array.from({ length: d.size }, (_, q2) => at + q2); at += d.size;
      const missing = (bf.abilities || []).filter(x => !findAbility(x.skill, x.ability).a).map(x => ({ name: nm(x.name), text: '(not in the ability list: no effect)' }));
      return { name: nm(bf.name), look: nm(bf.look, '-'), role: bf.role, star: bf.star, ranks, hp: d.hp, mods: (bf.mods || []).filter(m => MODS[m]), abilities: [...d.abilities.filter(a => a.name !== 'Flail').map(a => ({ name: nm(a.skin), text: plain(a) })), ...missing] }; });
    const wb = w.boss || {}, mech = MECH7.includes(wb.mechanic) ? wb.mechanic : null; let boss = { name: nm(wb.name), look: nm(wb.look, '-'), mechText: `(unknown rule "${wb.mechanic}")`, frame: BOSS_FRAME(c.L), abilities: [], adds: null, addsName: wb.addsName };
    if (mech) { const s = bossSheet(c.L, c.family, mech, seedBoss(c) + 500, c.id); boss = { ...boss, mechText: s.mechText, frame: s.frame, adds: s.adds, abilities: s.abilities.map(a => ({ name: nm((wb.abilities || []).find(x => x.base === a.base)?.name), text: a.text })) }; }
    return { group: w.groupName, foes, boss }; };
  const entries = shuffle(rng(seed), ctxs.flatMap(c => [{ arm: 'A', c }, { arm: 'B', c }])), key = { seed, made: 'node exp/r5-skin.mjs blind' }, md = [];
  md.push(`# R5 skin lab: blind packs (24)\n\nEach entry is one quest's enemy group: the premise, a regular pack (front to back) and its boss. Effects are the game's own numbers in plain words. Every enemy also has a weak fallback swing (not listed).\n\nStatuses: ${Object.entries(STATUS_TEXT).map(([k2, v]) => `**${k2}** ${v}`).join('; ')}.\n`);
  entries.forEach((e, i) => { const id = `P${String(i + 1).padStart(2, '0')}`, c = e.c, p = e.arm === 'A' ? renderA(c) : renderB(c); key[id] = { arm: e.arm, context: c.id };
    md.push(`\n## ${id}\n**Quest:** ${c.premise} (${c.family}, level ${c.L}). **Family traits:** ${c.familyText}.  \n**Group:** ${nm(p.group, '-')}\n`);
    p.foes.forEach((f, j) => { md.push(`${j + 1}. **${f.name}** · ${f.role} ${f.star}★ · ${rk(f.ranks)} · HP ${f.hp}${f.mods.length ? ' · ' + f.mods.map(modTxt).join('; ') : ''}  \n   *${f.look}*`); for (const a of f.abilities) md.push(`   - **${a.name}**: ${a.text}`); });
    const b = p.boss; md.push(`\n**Boss: ${b.name}** · ${b.frame}  \n*${b.look}*  \nRule: ${b.mechText}.`); for (const a of b.abilities) md.push(`- **${a.name}**: ${a.text}`);
    if (b.adds) md.push(`- Adds (${b.adds.what}): **${nm(b.addsName)}** · ${b.adds.role}, HP ${b.adds.hp}: ${b.adds.text}`); });
  fs.writeFileSync(OUT + 'blind.md', md.join('\n') + '\n'); fs.writeFileSync(OUT + 'key.json', JSON.stringify(key, null, 1));
  console.log(`wrote ${OUT}blind.md (${entries.length} packs) and ${OUT}key.json (seed ${seed})`);
}

if (cmd === 'prep') prep(); else if (cmd === 'price') price(); else if (cmd === 'blind') blind(); else if (cmd === 'check') check(); else console.log('usage: node exp/r5-skin.mjs prep | price [m=40 K=12 b=out-B path raw=raw path] | blind [seed=5 a= b= outdir=]');
