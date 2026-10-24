// E-0012 sim: real mercs at any level, from the merc-details experiments (imports only; their files are untouched).
//   recruit: E-0011 makeRecruit (stats, talents, star, 2 battle skills with their 5 pre-rolled abilities at skill levels 1/3/5/7/9 and mod counts, Lv 3 offer)
//   level ups: E-0008 career.mjs's levelUp (not exported, so REIMPLEMENTED here line for line): 3 coins per level, at most 1 per stat, talent-led (D-0018)
//   skill levels: E-0010 skills.mjs run() (exported, used as is): skill XP per quest, capped at the merc's level, 2× catch-up below it
//   the Lv 3 battle skill: one of the 3 offered, picked at random (seeded); the AI/player pick is not modelled
// mercAt(seed, level, progress) → a merc def for engine.newFight (SCHEMA.md). squad(seed, level, mode) → 4 defs in rank order.
import { makeRecruit } from '../../../E-0011-recruit-randomness/recruit.mjs';
import { run as skillRun, MERC_QUESTS } from '../../../E-0010-skill-ups-combat-only/skills.mjs';
import { ability, withMods, withElement, skillAttrs, isDamaging, GENERIC, ELEMENTS, WEAPON, MAGIC, ABILITIES_RAW } from './abilities.mjs';
import { equip, coinsFor } from './engine.mjs';
import { P } from './params.mjs';

const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const STATS = ['STR', 'DEX', 'INT', 'CHA', 'CON', 'LUK'];
const NAMES = ['Bram', 'Hilde', 'Wren', 'Ana', 'Kessa', 'Orrin', 'Vael', 'Mira', 'Tor', 'Grim', 'Sly', 'Mags', 'Ilse', 'Doran', 'Fenn', 'Rook', 'Sabe', 'Teodor', 'Ulla', 'Varn', 'Yara', 'Joss', 'Edda', 'Corin', 'Lio', 'Petra', 'Marek', 'Nell', 'Osk', 'Quill'];

// E-0008 levelUp, reimplemented faithfully: exactly three coins, at most one per stat. Talents t1, t2:
// t1 == t2 ("++"): coin 1 to it, coin 2 random; else coin 1 to one talent at random, coin 2 to the other talent on heads, else random; coin 3 random.
function levelUp(r, st, [t1, t2]) {
  const got = new Set(), rand = () => { const pool = STATS.filter(s => !got.has(s)); return pool[Math.floor(r() * pool.length)]; };
  if (t1 === t2) { got.add(t1); got.add(rand()); }
  else { const [a, b] = r() < 0.5 ? [t1, t2] : [t2, t1]; got.add(a); got.add(r() < 0.5 ? b : rand()); }
  got.add(rand());
  for (const s of got) st[s]++;
  return [...got];
}
// quests a merc has finished when it reaches `level` (E-0008/E-0010 curve: 1, 2, 2, 3, 3, 4, 5, 10, 20, 100 quests per level)
export const questsTo = level => MERC_QUESTS.slice(0, level - 1).reduce((a, b) => a + b, 0);
// skill level rule (E-0010 run(), used as is): starting skills from quest 0, the Lv 3 skill from quest questsTo(3)
export const skillLevel = (level, star, fromLv = 1) => (level < fromLv ? 0 : skillRun(questsTo(level), star, questsTo(fromLv)));

// round 3: the E-0011 recruit bug fixed here (recruit.mjs is not ours). Its rule "the first ability of a weapon/magic skill is a 0-cd attack" tests the power
// column for any '%', so a heal or shield card passed (5% of Lv 1 recruits had no attack). Fix: if a weapon/magic skill's first pre-rolled ability is not a
// 0-cd damaging card, the first later pre-rolled one that is moves into slot 1 (the two swap names and stars; levels and mod counts stay with the slot);
// if none is, slot 1 gets a 0-cd damaging card of that skill, low stars likelier, from a separate rng (every other roll unchanged).
const zeroCdAtk = a => a && isDamaging(a) && !a.cd && a.usesBattle == null && a.usesQuest == null;
export function fixRecruit(m, seed) {
  let fixed = 0; const r = rng(seed ^ 0xf1c5);
  for (const k of [...m.battle, ...m.lv3]) {
    if (!(WEAPON.has(k.name) || MAGIC.has(k.name)) || !k.abil?.length || zeroCdAtk(ABILITIES_RAW[k.name]?.[k.abil[0].name])) continue;
    const j = k.abil.findIndex((a, i) => i > 0 && zeroCdAtk(ABILITIES_RAW[k.name][a.name]));
    const [a0] = k.abil;
    if (j > 0) { const aj = k.abil[j]; k.abil = k.abil.map((a, i) => (i === 0 ? { ...a0, name: aj.name, star: aj.star } : i === j ? { ...aj, name: a0.name, star: a0.star } : a)); }
    else { const have = new Set(k.abil.map(a => a.name)), c = Object.values(ABILITIES_RAW[k.name]).filter(a => zeroCdAtk(a) && !have.has(a.name)); if (!c.length) continue;
      let x = r() * c.reduce((s, a) => s + 1 / (a.star || 1), 0), pick = c.at(-1); for (const a of c) if ((x -= 1 / (a.star || 1)) <= 0) { pick = a; break; }
      k.abil = [{ ...a0, name: pick.name, star: pick.star }, ...k.abil.slice(1)]; }
    fixed++;
  }
  return fixed;
}
// opt: { raw: true } = the E-0007 card numbers (ABILITIES_RAW; levelTable's basis), element, params
export function mercAt(seed, level = 1, progress = 0, opt = {}) {
  const m = makeRecruit(seed, progress), r = rng(seed ^ 0x5eed1), recruitFix = fixRecruit(m, seed);
  const lv3 = m.lv3[Math.floor(r() * m.lv3.length)], element = Object.keys(ELEMENTS)[Math.floor(r() * 4)];   // rolled first so every level agrees
  const st = { ...m.stats }, coinsLog = [];
  for (let lv = 2; lv <= level; lv++) coinsLog.push(levelUp(r, st, m.talents));
  const battle = [...m.battle.map(k => ({ ...k, from: 1 })), ...(level >= 3 ? [{ ...lv3, from: 3 }] : [])];
  const skills = {}, abilities = [], unlocked = [];
  for (const k of battle) {
    const lvl = skillLevel(level, k.star, k.from); skills[k.name] = { lvl, attrs: skillAttrs(k.name), star: k.star };
    for (const a of k.abil) if (a.at <= lvl) {
      let ab = withMods(ability(k.name, a.name, opt.raw), a.mods, opt.params || P);
      if (k.name === 'Ancient Blood') ab = withElement(ab, opt.element || element);
      if (abilities.some(x => x.name === ab.name)) ab = { ...ab, name: `${ab.name} (${k.name})` };   // same base name in two skills (Holy and Doctor 'Heal Ally'): the engine keys coins, cooldowns and uses by name
      abilities.push(ab); unlocked.push({ skill: k.name, name: a.name, star: a.star, mods: a.mods, at: a.at });
    }
  }
  // D-0050: no 0-cd attack among the unlocked abilities → the generic Smash comes first
  let generic = false; if (!abilities.some(a => isDamaging(a) && !a.cd)) { abilities.unshift(GENERIC.Smash); generic = true; }
  const name = NAMES[Math.abs(seed * 7 + 3) % NAMES.length];
  const def = { name, lvl: level, attrs: st, skills, abilities, stress: 0,
    info: { seed, race: m.race, star: m.star, talents: m.talents, traits: m.traits, lv3Offer: m.lv3.map(k => k.name), lv3: level >= 3 ? lv3.name : null, element: battle.some(k => k.name === 'Ancient Blood') ? opt.element || element : null, unlocked, generic, coins: coinsLog, recruitFix } };
  def.equipped = equip(def).map(a => a.name);
  return def;
}

// ---------- rank fit (what a player reads off the ability cards)
const EQ = new WeakMap(), eqOf = d => { if (!EQ.has(d)) EQ.set(d, equip(d)); return EQ.get(d); };
export const fitAt = (d, r) => { const eq = eqOf(d); return eq.filter(a => a.from.includes(r)).length / Math.max(1, eq.length); };
const meanRank = d => { const fr = eqOf(d).flatMap(a => a.from); return fr.reduce((a, b) => a + b, 0) / Math.max(1, fr.length); };
const areaMult = a => (a.target?.area === 'all' ? (a.target.ranks?.length || 3) * 0.8 : a.target?.area === 'arc' || a.target?.area === 'chain' || a.target?.area === 'pair' ? 1.6 : 1);
export const dmgAt = (d, r) => Math.max(0, ...eqOf(d).filter(a => isDamaging(a) && a.from.includes(r)).map(a => coinsFor(d, a) * 0.5 * a.power * (a.hits || 1) * areaMult(a) * (a.cd ? 0.6 : 1)));
const TANKY = new Set(['Taunting', 'Guarded', 'Braced', 'Riposte']);
const tankAt = (d, r) => eqOf(d).filter(a => a.from.includes(r) && ((a.statuses || []).some(s => TANKY.has(s.k)) || (a.shield && a.target?.side === 'self') || a.special?.shieldSelf)).length;
const healAt = (d, r) => eqOf(d).some(a => a.from.includes(r) && a.heal && a.target?.side !== 'self');
const supportAt = (d, r) => eqOf(d).filter(a => a.from.includes(r) && a.target?.side === 'ally' && !a.heal).length;
const maxHp = d => P.mercHpBase + P.mercHpPerCon * (d.attrs.CON - 10);
const PERMS = (() => { const out = [], go = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((x, i) => go([...a, x], rest.filter((_, j) => j !== i))); }; go([], [0, 1, 2, 3]); return out; })();

const FEAT = new WeakMap();   // per merc, per rank: [fit, dmg, tank, heal, support]
const feat = (d, r) => { let m = FEAT.get(d); if (!m) FEAT.set(d, (m = [0, 1, 2, 3, 4].map(k => k && [fitAt(d, k), dmgAt(d, k), tankAt(d, k), healAt(d, k), supportAt(d, k)]))); return m[r]; };
// designed-team score for 4 mercs at ranks 1-4 (a reasonable player's team building; see SCHEMA.md 'Squads')
export function teamScore(ds) {
  let s = 0, heal = 0;
  ds.forEach((d, i) => { const [fit, dm, , hl, sup] = feat(d, i + 1);
    s += 3 * fit + 0.25 * dm + 0.5 * Math.min(2, sup);
    if (!dm && !hl && !sup) s -= 4;                                         // can't do anything useful from there
    if (hl) heal++; });
  const f = ds[0], f1 = feat(f, 1); s += 1.5 * Math.min(2, f1[2]) + (maxHp(f) - 30) / 6 + (f1[1] ? 0.5 : -2);   // the front: tough, holds, still hits
  if (ds[1]) s += 0.5 * Math.min(1, feat(ds[1], 2)[2]) + (maxHp(ds[1]) - 30) / 12;                              // rank 2 also takes hits
  s += heal ? 3 + 0.5 * Math.min(1, heal - 1) : 0;                                                          // a healer, if the pool has one
  return s;
}
const arrange = ds => { let best = null, bv = -Infinity; for (const p of PERMS) { const o = p.map(i => ds[i]), v = teamScore(o); if (v > bv) { bv = v; best = o; } } return { order: best, score: bv }; };

// squad(seed, level, mode): 'random' = 4 recruits (seeds base+1..4), ranked by the average 'from' rank of their equipped abilities (no cleverness)
//                           'designed' = the best 4 of a pool of 12 recruits (seeds base+1..12, a superset of random's) at their best ranks, by teamScore
export function squad(seed, level = 1, mode = 'designed', progress = 0) {
  const base = Array.isArray(seed) ? null : seed * 100, seeds = Array.isArray(seed) ? seed : Array.from({ length: mode === 'random' ? 4 : 12 }, (_, i) => base + i + 1);
  const pool = seeds.map(s => mercAt(s, level, progress));
  if (mode === 'random') return pool.slice(0, 4).sort((a, b) => meanRank(a) - meanRank(b));
  let best = null, bv = -Infinity;
  for (let a = 0; a < pool.length; a++) for (let b = a + 1; b < pool.length; b++) for (let c = b + 1; c < pool.length; c++) for (let d = c + 1; d < pool.length; d++) {
    const x = arrange([pool[a], pool[b], pool[c], pool[d]]); if (x.score > bv) { bv = x.score; best = x.order; } }
  return best;
}

// ---------- merc sheet (text)
const S = st => `${Math.floor(st)}${st % 1 ? '½' : ''}★`;
export function sheet(d) {
  const i = d.info, eq = new Set(d.equipped), L = [];
  L.push(`${d.name} (seed ${i.seed}) · Lv ${d.lvl} ${i.race} merc ${S(i.star)} · ${STATS.map(s => `${s} ${d.attrs[s]}`).join(' ')} · talents ${i.talents.join('+')} · HP ${maxHp(d)} · speed coins ${d.attrs.DEX}`);
  L.push(`  traits: ${i.traits.map(t => t.name + (t.star ? ' ' + S(t.star) : '')).join(', ')}${i.element ? ` · bloodline ${i.element}` : ''}${i.lv3Offer ? ` · Lv 3 offer ${i.lv3Offer.join(' / ')}${i.lv3 ? ` → ${i.lv3}` : ''}` : ''}`);
  for (const [k, v] of Object.entries(d.skills)) L.push(`  ${k} ${S(v.star)} skill Lv ${v.lvl} (${v.attrs.join('+')})`);
  for (const a of d.abilities) {
    const coins = coinsFor(d, a), what = [a.power && `${Math.round(a.power * 100)}%${a.hits > 1 ? '×' + a.hits : ''} ${a.type}`, a.heal && `heal ${Math.round(a.heal * 100)}%`, a.shield && `shield ${Math.round(a.shield * 100)}%`,
      ...(a.statuses || []).map(s => s.k + (s.to === 'self' ? '(self)' : '')), ...(a.self || []).map(s => s.k + '(self)'), a.special && Object.keys(a.special).join('+')].filter(Boolean).join(', ');
    const cost = [a.cd && `cd ${a.cd}`, a.usesQuest && `${a.usesQuest}/quest`, a.usesBattle && `${a.usesBattle}/battle`, a.stressCost && `${a.stressCost} stress`, a.hpCost && `${a.hpCost * 100}% HP`].filter(Boolean).join(', ');
    const t = a.target; const tg = t.side === 'self' ? 'self' : `${t.side}${t.ranks ? ' ' + t.ranks.join('') : ''}${t.area ? ' ' + t.area : ''}${t.pick ? ' ' + t.pick : ''}`;
    L.push(`  ${eq.has(a.name) ? '▶' : ' '} ${a.name.padEnd(28)} ${a.skill.padEnd(17)} ${a.star}★${a.mods ? ' ' + '◆'.repeat(a.mods) : ''}  from ${a.from.join('')} → ${tg.padEnd(14)} ${String(coins).padStart(2)} coins  ${what}${cost ? ' · ' + cost : ''}`);
  }
  L.push(`  ▶ = equipped (engine equip rule)${i.generic ? ' · no 0-cd attack unlocked: generic Smash added (D-0050)' : ''}`);
  return L.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [a, b, c] = process.argv.slice(2);
  if (a === 'squad') { for (const mode of ['random', 'designed']) { console.log(`== ${mode}`); squad(+b || 1, +c || 1, mode).forEach((d, i) => console.log(`rank ${i + 1}: ` + sheet(d))); } }
  else console.log(sheet(mercAt(+a || 1, +b || 1)));
}
