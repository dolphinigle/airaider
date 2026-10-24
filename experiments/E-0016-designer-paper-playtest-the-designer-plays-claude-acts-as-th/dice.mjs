// E-0016 dice: honest rolls for the paper prototype, so stats don't drift toward roles (designer, 2026-10-24: "the rng wont be that kind").
//   node dice.mjs starters [seed] [race:star for the first, e.g. wolfkin:4]   → the three starters: two male melee, one female healer (designer's ask), one of them 4★ (D-0167)
// Stats: E-0009 (D-0113 bell + race shift). Skills: the role is the designer's ask, everything else is rolled. Abilities: E-0007 bases,
// first of a weapon/magic skill a 0-cd attack (D-0104), mods by skill star (E-0004 odds). Traits: design/mercs.md, working odds.
import { all } from '../E-0007-ability-brainstorm-per-battle-skill/baseline.mjs';
import { recruit as rollStats } from '../E-0009-merc-attributes-combat-only/attributes.mjs';
export const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0), i = 0; while ((x -= w[i]) > 0) i++; return i; };
const choose = (r, arr, wf = () => 1) => arr[pick(r, arr.map(wf))];
const near = (r, st) => Math.min(5, Math.max(1, st + [-1, -0.5, 0, 0.5, 1][pick(r, [7.5, 20, 45, 20, 7.5])]));
const MODS = { 1: [88, 12, 0, 0, 0], 2: [75, 23, 2, 0, 0], 3: [60, 33, 6, 1, 0], 4: [45, 42, 11, 1.98, 0.02], 5: [30, 50, 16, 3.9, 0.1] };
const modOdds = st => Number.isInteger(st) ? MODS[st] : MODS[st - 0.5].map((x, i) => (x + MODS[st + 0.5][i]) / 2);
const DEAL_W = st => [0, 8, 6, 3, 2 + (st - 3), 1].map((w, i) => i >= 3 ? w * (0.5 + st / 4) : w);
const B = Object.fromEntries(all().map(k => [k.name, k]));
const WEAPON = ['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing'];
const MAGIC = ['Fire', 'Frost', 'Lightning', 'Holy', 'Dark'];
const MELEE = ['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed'];
const HEALERS = ['Holy', 'Doctor'];
const SUPPORT = Object.keys(B).filter(n => !WEAPON.includes(n) && !MAGIC.includes(n) && !['Beast Blood', 'Ancient Blood'].includes(n));
const CHECKS = ['Athletics', 'Survival', 'Perception', 'Thievery', 'Streetwise', 'Persuasion', 'Intimidation', 'Lore', 'Smithing', 'Engineering', 'Cooking'];
const RACE_W = { human: 40, wolfkin: 12, catfolk: 12, elf: 12, dragonkin: 12, orc: 12 };
const PEOPLES = ['northerner', 'western', 'eastern', 'southern'];
const TRAIT_W = st => [50, 30, 13, 5, 2].map((w, i) => w * Math.pow(1 + (st - 1) * 0.35, i));   // 1★..5★, shifted rarer by merc star (working)
const PAIRS = [['Brave', 'Craven'], ['Calm', 'Wrathful'], ['Humble', 'Proud'], ['Patient', 'Reckless'], ['Gregarious', 'Quiet'], ['Kind', 'Cruel'], ['Temperate', 'Greedy'], ['Stubborn', 'Fickle'], ['Chaste', 'Lustful'], ['Zealous', 'Cynical']];
const BACKGROUNDS = { 2: ['Soldier', 'Farmer', 'Hunter', 'Thief', 'Sailor', 'Laborer', 'Thug', 'Bandit', 'Merchant', 'Entertainer', 'Cook'], 3: ['Mercenary', 'Monk', 'Priest', 'Apprentice', 'Smith', 'Doctor', 'Scholar', 'Engineer', 'Officer'], 4: ['Knight', 'Noble', 'Assassin', 'Witch', 'Wizard'] };
const BODY = [['Strong', 3, 'Weak', 1], ['Tough', 3, 'Frail', 1], ['Tall', 2, 'Short', 2], ['Fat', 2, 'Skinny', 2]];

// the AI's pick stand-in: a healer's heal first, then a 0-cd attack usable from more ranks, then the deal's first
const fit = (dealt, healer) => (healer ? (dealt.find(a => /heal/.test(a.power) && !/self/.test(a.target) && !/use/.test(a.cost)) ?? dealt.find(a => /heal/.test(a.power) && !/self/.test(a.target)) ?? dealt.find(a => /Regen/.test(a.effect))) : null) ?? [...dealt].sort((a, b) => (/^0 cd/.test(b.cost) && /%/.test(b.power)) - (/^0 cd/.test(a.cost) && /%/.test(a.power)) || span(b.from) - span(a.from))[0];
function span(f) { const [x, y = x] = f.split("–").map(Number); return y - x; }
export function abilities(r, name, star, n = 1, healer = false) {
  const pool = [...B[name].abilities], out = [];
  for (let i = 0; i < n; i++) {
    const elig = pool.filter(a => i > 0 || !(WEAPON.includes(name) || MAGIC.includes(name)) || (/^0 cd/.test(a.cost) && /%/.test(a.power) && !/heal|shield/.test(a.power)));
    const e = [...elig], dealt = []; for (let j = 0; j < 3 && e.length; j++) dealt.push(e.splice(pick(r, e.map(a => DEAL_W(star)[a.star])), 1)[0]);
    const a = fit(dealt, healer); pool.splice(pool.indexOf(a), 1);   // the engine deals 3, the AI picks the one that fits the merc (mercs.md)
    out.push({ ...a, mods: pick(r, modOdds(star)), dealt: dealt.map(x => x.name) });
  }
  return out;
}
function traits(r, st) {
  const w = TRAIT_W(st), out = [];
  const nb = [0, 1, 2][pick(r, [70, 27, 3])], axes = [...BODY];   // D-0168: most none, some one, two very rare
  for (let i = 0; i < nb; i++) { const [a, sa, b, sb] = axes.splice(Math.floor(r() * axes.length), 1)[0]; out.push(r() < w[sa - 1] / (w[sa - 1] + w[sb - 1]) ? a : b); }
  if (r() < 0.4) out.push(r() < w[2] / (w[2] + w[0]) ? 'Sharp-eyed' : 'Scarred');
  const n = [1, 2, 3][pick(r, [25, 50, 25])], pairs = [...PAIRS];
  for (let i = 0; i < n; i++) out.push(choose(r, pairs.splice(Math.floor(r() * pairs.length), 1)[0]));
  return out;
}
function merc(r, { gender, role, star, race }) {
  race ??= choose(r, Object.keys(RACE_W), x => RACE_W[x]); const s = rollStats(r, race);
  star ??= [1, 1.5, 2][pick(r, [30, 22, 18])];
  if (star === 'ticket') star = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5][pick(r, [30, 22, 18, 12, 8, 5, 3, 1.5, 0.5])];   // E-0004 early pull odds, floor 1★
  let battle;
  if (role === 'any') battle = [choose(r, [...WEAPON, ...MAGIC]), choose(r, SUPPORT)];
  else if (role === 'melee') battle = [choose(r, MELEE), choose(r, SUPPORT)];
  else { const h = choose(r, HEALERS); battle = h === 'Holy' ? ['Holy', 'Doctor'] : [choose(r, [...WEAPON, ...MAGIC.filter(m => m !== 'Holy')]), 'Doctor']; }
  const checks = [...CHECKS].sort(() => r() - 0.5).slice(0, 2);
  const bw = TRAIT_W(star), bst = [2, 3, 4][pick(r, [bw[1], bw[2], bw[3]])];
  return { race, people: race === 'human' ? choose(r, PEOPLES) : null, gender, star, background: `${choose(r, BACKGROUNDS[bst])} ${bst}★`, ...s,
    battle: battle.map(n => { const ks = near(r, star); return { name: n, star: ks, abil: abilities(r, n, ks, 1, role === 'healer') }; }),
    checks: checks.map(n => ({ name: n, star: near(r, star) })), traits: traits(r, star) };
}
const S = st => `${Math.floor(st)}${st % 1 ? '½' : ''}★`;
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, seed, first] = process.argv.slice(2);
  if (cmd === 'recruit') { const r = rng(+seed || 1); console.log('seed', +seed || 1); const m = merc(r, { gender: r() < 0.5 ? '♂' : '♀', role: 'any', star: 'ticket' });
    console.log(`${m.people ? m.people + ' ' : ''}${m.race} ${m.gender} ${S(m.star)} ${m.background} · ${Object.entries(m.st).map(([k, v]) => `${k} ${v}`).join(' ')} · talents ${m.talents.join(', ')} · HP ${m.hp}`);
    for (const k of m.battle) for (const x of k.abil) console.log(`  ${k.name} ${S(k.star)}: ${x.name} | ranks ${x.from} | ${x.target} | ${x.power} | ${x.effect} | ${x.cost} | mods ${x.mods} | dealt: ${x.dealt.join(' / ')}`);
    console.log(`  checks: ${m.checks.map(c => `${c.name} ${S(c.star)}`).join(', ')} · traits: ${m.traits.join(', ')}`); }
  if (cmd === 'starters') {
    console.log('seed', +seed || 1); const r = rng(+seed || 1), four = first ? 0 : Math.floor(r() * 3), [fr, fs] = (first ?? '').split(':');
    const asks = [{ gender: '♂', role: 'melee' }, { gender: '♂', role: 'melee' }, { gender: '♀', role: 'healer' }].map((a, i) => i === four ? { ...a, star: +fs || 4, ...(fr ? { race: fr } : {}) } : a);
    for (const a of asks) {
      const m = merc(r, a);
      console.log(`${m.people ? m.people + ' ' : ''}${m.race} ${m.gender} ${S(m.star)} ${m.background} · ${Object.entries(m.st).map(([k, v]) => `${k} ${v}`).join(' ')} · talents ${m.talents.join(', ')} · HP ${m.hp}`);
      for (const k of m.battle) for (const x of k.abil) console.log(`  ${k.name} ${S(k.star)}: ${x.name} | ranks ${x.from} | ${x.target} | ${x.power} | ${x.effect} | ${x.cost} | mods ${x.mods} | dealt: ${x.dealt.join(' / ')}`);
      console.log(`  checks: ${m.checks.map(c => `${c.name} ${S(c.star)}`).join(', ')} · traits: ${m.traits.join(', ')}\n`);
    }
  }
}

// node dice.mjs flip <seed> <coins>[@heads%] ...   → heads for each flip (heads% default 50; LUK +0.5 per point above 10)
if (import.meta.url === `file://${process.argv[1]}` && process.argv[2] === 'flip') {
  const r = rng(+process.argv[3]);
  console.log(process.argv.slice(4).map(a => { const [n, p = 50] = a.split('@').map(Number); let h = 0; for (let i = 0; i < n; i++) if (r() < p / 100) h++; return `${a}→${h}`; }).join('  '));
}
