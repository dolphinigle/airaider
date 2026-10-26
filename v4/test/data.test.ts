import { describe, expect, it } from 'vitest';
import type { Ability, Effect, Unit } from '../src/engine/types';
import { P } from '../src/engine/params';
import { seedRng } from '../src/engine/rng';
import { ABILITIES, SKILLS, SKILL_ABILITIES, isZeroCdAttack } from '../src/engine/data/abilities';
import { ABILITY_MODS, SKIPPED_MODS, applyMods, modsFitting, rollModCount, rollMods } from '../src/engine/data/abilityMods';
import {
  FAMILIES, FAMILY_NAMES, FOE_MODS, ROLES, bestiary, buildFoe, buildPack, dealFoeMods, kitCard, splitMod,
} from '../src/engine/data/foes';
import { ABILITY_LEVELS, generateMerc, generateSquad } from '../src/engine/data/mercgen';
import { INJURIES } from '../src/engine/data/injuries';
import { plainAbility } from '../src/engine/text/plain-ability';
import { TRAITS } from '../src/engine/data/traits';
import { unitHooks } from '../src/engine/data/hooks';

// ---------- a schema check for the types.ts Ability contract
const RANKS = [1, 2, 3, 4];
const TYPES = ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos', 'bloodline', 'anyElement'];
const EFFECT_KS = new Set(['token', 'state', 'stack', 'elementStack', 'heal', 'shield', 'hurt', 'leechHit', 'step', 'push', 'pull', 'allyStep', 'swapPair',
  'cleanse', 'end', 'burst', 'cashIn', 'spread', 'if', 'onKill', 'executeBelow', 'clearCorpses', 'cooldowns', 'extraTurn', 'stress', 'summon', 'text']);
const TOKENS = Object.keys(P.defaultCopies), STATES = Object.keys(P.defaultTurns), STACKS = ['bleed', 'poison', 'burn', 'chilled', 'shocked', 'regen'];
function effectErrors(e: Effect, where: string): string[] {
  const out: string[] = [];
  if (!EFFECT_KS.has(e.k)) return [`${where}: effect k ${e.k}`];
  if (e.k === 'token' && (!TOKENS.includes(e.token) || (e.copies != null && (e.copies < 1 || e.copies > 4)))) out.push(`${where}: token ${JSON.stringify(e)}`);
  if (e.k === 'state' && !STATES.includes(e.state)) out.push(`${where}: state ${e.state}`);
  if (e.k === 'stack' && !STACKS.includes(e.stack)) out.push(`${where}: stack ${e.stack}`);
  if ((e.k === 'heal' || e.k === 'shield' || e.k === 'hurt') && e.power == null && e.flat == null && e.maxHpShare == null) out.push(`${where}: ${e.k} without amount`);
  if (e.k === 'if') { out.push(...e.then.flatMap(x => effectErrors(x, where))); out.push(...(e.else ?? []).flatMap(x => effectErrors(x, where))); }
  if (e.k === 'onKill') out.push(...e.then.flatMap(x => effectErrors(x, where)));
  if (e.k === 'clearCorpses') out.push(...(e.then ?? []).flatMap(x => effectErrors(x, where)));
  if ((e.k === 'token' || e.k === 'state') && e.then) out.push(...e.then.flatMap(x => effectErrors(x, where)));
  return out;
}
function abilityErrors(a: Ability): string[] {
  const out: string[] = [], w = a.id;
  if (!a.id || !a.name || !a.skill) out.push(`${w}: id/name/skill`);
  if (!a.from.length || a.from.some(r => !RANKS.includes(r))) out.push(`${w}: from ${a.from}`);
  if (!['foe', 'ally', 'self'].includes(a.target.side)) out.push(`${w}: side`);
  if (a.target.ranks && a.target.ranks.some(r => !RANKS.includes(r))) out.push(`${w}: target ranks`);
  if (a.hit && (!(a.hit.power > 0) || !TYPES.includes(a.hit.type))) out.push(`${w}: hit ${JSON.stringify(a.hit)}`);
  if (!a.hit && !a.effects.length && !a.rider) out.push(`${w}: does nothing`);
  for (const e of [...a.effects, ...(a.rider?.effects ?? [])]) out.push(...effectErrors(e, w));
  for (const [k, v] of Object.entries(a.cost ?? {})) if (k !== 'only' && !(typeof v === 'number' && v >= 0)) out.push(`${w}: cost`); // only: a condition (D-0281)
  return out;
}
function unitErrors(u: Unit): string[] {
  const out: string[] = [];
  if (!(u.maxHp >= 1) || u.hp !== u.maxHp) out.push(`${u.id}: hp`);
  if (!u.abilities.length) out.push(`${u.id}: no abilities`);
  for (const a of u.abilities) out.push(...abilityErrors(a));
  for (const v of Object.values(u.resist.defense)) if (v > P.defenseCap) out.push(`${u.id}: defense cap`);
  if (JSON.stringify(JSON.parse(JSON.stringify(u))) !== JSON.stringify(u)) out.push(`${u.id}: not plain JSON`);
  return out;
}

describe('abilities', () => {
  it('ports every base ability of the 31 battle skills into the schema: at least the 12 a deal needs, two plain alternatives in a kit that attacks (D-0224 → D-0279 → D-0280 → D-0281)', () => {
    expect(Object.keys(SKILLS)).toHaveLength(31);
    expect(Object.keys(ABILITIES)).toHaveLength(Object.values(SKILL_ABILITIES).flat().length);
    // D-0281: a skill has what its kit needs (no fixed 15/17), at least a full deal of 12; a kit that attacks at 0 cd keeps two plain 0-cd hits (D-0280)
    const plainHit = (a: Ability) => isZeroCdAttack(a) && !a.effects.length && !a.rider;
    for (const [skill, ids] of Object.entries(SKILL_ABILITIES)) {
      expect(ids.length, skill).toBeGreaterThanOrEqual(12);  // a deal is 12 bases (D-0279)
      if (ids.some(id => isZeroCdAttack(ABILITIES[id]!))) expect(ids.filter(id => plainHit(ABILITIES[id]!)).length, skill).toBeGreaterThanOrEqual(2);
    }
    const errs = Object.values(ABILITIES).flatMap(abilityErrors);
    expect(errs).toEqual([]);
  });
  it("tells a skill's plain attacks apart in the AI's plain line (D-0280)", () => {
    for (const ids of Object.values(SKILL_ABILITIES)) {
      const lines = ids.map(id => ABILITIES[id]!).filter(a => isZeroCdAttack(a) && !a.effects.length && !a.rider).map(a => plainAbility(a).replace(/^[^:]*: /, ''));
      expect(new Set(lines).size, ids[0]!.split('|')[0]).toBe(lines.length);
    }
  });
  it('gives every weapon and magic skill a 0-cd attack from each of its home ranks (the first ability rule, D-0104 → D-0281)', () => {
    for (const s of Object.values(SKILLS).filter(k => k.kind !== 'flex')) {
      const ids = SKILL_ABILITIES[s.name]!, home = ABILITIES[ids[0]!]!.from; // home: the first card's ranks (ai.ts homeOf)
      expect(isZeroCdAttack(ABILITIES[ids[0]!]!), s.name).toBe(true);
      for (const r of home) expect(ids.some(id => isZeroCdAttack(ABILITIES[id]!) && ABILITIES[id]!.from.includes(r)), `${s.name} rank ${r}`).toBe(true);
    }
  });
  it('translates statuses through migration.md', () => {
    const a = (id: string) => ABILITIES[id]!;
    expect(a('Two-handed|Armor-Breaking Strike').effects).toContainEqual(expect.objectContaining({ k: 'token', token: 'physicalVuln' })); // F6 (copies follow the budget)
    expect(a('Berserk|Self-Wounding Rage').effects).toContainEqual({ k: 'token', token: 'strength', copies: 3, plus: true });     // F8
    expect(a('Single Weapon|Shield and Riposte').effects).toContainEqual({ k: 'state', state: 'riposte', turns: 2, potency: P.riposte2 }); // F12
    expect(a('Carousing|Broken Bottle Slash').effects).toContainEqual(expect.objectContaining({ k: 'stack', stack: 'bleed' })); // F5: 'strong Bleed'
    expect(a('Defender|Taunt and Shield Self').effects).toContainEqual({ k: 'token', token: 'block', copies: 1 });          // taunt card rule: 1 Block (D-0281)
    expect(a('Holy|Heal Ally').cost?.cd).toBeUndefined();                                                                   // ally heal: no cd
    expect(a('Dark|Bolt the Marked').cost?.stress).toBe(P.darkStress.minimal);
  });
});

describe('ability mods', () => {
  it('applies every mod to some ability it fits, keeping the schema', () => {
    const all = Object.values(ABILITIES);
    for (const m of Object.values(ABILITY_MODS)) {
      const fit = all.filter(a => m.fits(a));
      expect(fit.length, m.name).toBeGreaterThan(0);
      for (const a of fit.slice(0, 20)) expect(abilityErrors(applyMods(a, [m.name])), `${m.name} on ${a.id}`).toEqual([]);
    }
    for (const n of Object.keys(SKIPPED_MODS)) expect(ABILITY_MODS[n]).toBeUndefined();
  });
  it('rolls counts by star and picks within family limits', () => {
    const r = seedRng(3);
    for (let i = 0; i < 300; i++) {
      const n = rollModCount(r, 1 + (i % 9) / 2); expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(4);
      const a = Object.values(ABILITIES)[i % Object.keys(ABILITIES).length]!, mods = rollMods(r, a, 3);
      const fams = mods.map(x => ABILITY_MODS[x]!).filter(x => x.limit).map(x => x.family);
      expect(new Set(fams).size).toBe(fams.length);
      expect(abilityErrors(applyMods(a, mods))).toEqual([]);
      expect(modsFitting(a).some(m => m.name === mods[0]) || !mods.length).toBe(true);
    }
  });
});

describe('foes', () => {
  it('resolves every role\'s fixed kits and builds every family\'s roster', () => {
    for (const r of Object.values(ROLES)) for (const ids of [r.fixed.human, r.fixed.monster]) for (const id of ids) expect(() => kitCard(id)).not.toThrow();
    for (const f of FAMILY_NAMES) {
      const b = bestiary(f);
      expect(b.length).toBeGreaterThanOrEqual(4);
      expect(b.some(d => d.ranks.includes(1))).toBe(true);
      for (const d of b) {
        expect(d.kit.length, d.name).toBeGreaterThanOrEqual(1);
        expect(FAMILIES[f]!.roles.includes(d.role) || d.role === 'Fodder').toBe(true);
        for (const L of [1, 5, 10]) for (const star of [1, 3, 5]) expect(unitErrors(buildFoe(L, d, { id: 'x', star, rng: seedRng(L * star) }))).toEqual([]);
      }
    }
  });
  it('builds a pack for every family × {hallway, room, boss} at levels 1, 5, 10', () => {
    const r = seedRng(9);
    for (const family of FAMILY_NAMES) for (const L of [1, 5, 10]) for (const kind of ['hallway', 'room', 'boss'] as const) {
      const p = buildPack(r, { level: L, kind, family });
      const tag = `${family} ${kind} L${L}`;
      expect(p.units.length, tag).toBeGreaterThanOrEqual(1);
      expect(p.slots.length, tag).toBeLessThanOrEqual(4);
      for (const u of p.units) expect(unitErrors(u), tag).toEqual([]);
      expect(new Set(p.units.map(u => u.id)).size).toBe(p.units.length);
      if (kind === 'hallway') expect(p.units.length, tag).toBe(3);
      if (kind === 'boss') {
        const boss = p.units.find(u => u.boss)!;
        expect(boss.size).toBe(2); expect(boss.actions).toBe(2); expect(boss.mods).toContain('Loaded Gun');
        expect(p.units.filter(u => u.mods?.includes('Crew'))).toHaveLength(2);
        expect(unitHooks(boss).bossRule?.kind).toBe('crew');
        continue;
      }
      const roles = p.units.map(u => u.role!);
      for (const one of ['Guard', 'Marker', 'Payoff', 'Summoner', 'Healer', 'Horror']) expect(roles.filter(x => x === one).length, tag).toBeLessThanOrEqual(1);
      expect(p.units.filter(u => u.family !== family).length, tag).toBeLessThanOrEqual(1);
      expect(p.units.filter(u => u.abilities.some(a => a.effects.some(e => e.k === 'token' && e.token === 'stun'))).length, tag).toBeLessThanOrEqual(1);
      for (const u of p.units.filter(x => x.role === 'Fodder')) { expect(u.star).toBe(1); expect(u.mods).toEqual([]); }
      // every unit stands in a rank its role allows
      let at = 1;
      for (const u of p.units) { expect(ROLES[u.role!].ranks.some(q => q >= at && q < at + u.size), `${tag} ${u.name} at ${at}`).toBe(true); at += u.size; }
    }
  });
  it('never repeats a pack from the avoid list', () => {
    const r = seedRng(21);
    for (let i = 0; i < 20; i++) {
      const a = buildPack(r, { level: 4, kind: 'hallway', family: 'Bandits', guest: null });
      const b = buildPack(r, { level: 4, kind: 'hallway', family: 'Bandits', guest: null, avoid: [a.sig] });
      expect(b.sig).not.toBe(a.sig);
    }
  });
  it('deals mods by the enemies.md rules', () => {
    const r = seedRng(77);
    let plus = 0, total = 0;
    for (let i = 0; i < 3000; i++) {
      const o = { rank: 1 + (i % 4), big: i % 3 === 0, boss: i % 7 === 0, family: FAMILY_NAMES[i % 5] };
      const ms = dealFoeMods(r, 1 + (i % 3), o), defs = ms.map(m => FOE_MODS[splitMod(m).base]!);
      total += ms.length; plus += ms.filter(m => m.endsWith('+')).length;
      for (const kind of ['damage', 'coins', 'speed', 'aura', 'stress']) expect(defs.filter(d => d.kind === kind).length).toBeLessThanOrEqual(1);
      if (o.big) expect(defs.filter(d => d.kind === 'toughness').length).toBeLessThanOrEqual(1);
      if (o.rank > 3) expect(defs.some(d => d.aura)).toBe(false);
      if (!o.boss) expect(defs.some(d => d.bossOnly)).toBe(false);
      expect(defs.some(d => d.name === 'Stubborn') && defs.some(d => d.name === 'Unshakable')).toBe(false);
      expect(defs.every(d => d.dealt)).toBe(true);
      const fam = FAMILIES[o.family!]!;
      for (const d of defs) for (const t of Object.keys(d.build?.defense ?? {})) expect((fam.defense as Record<string, number>)[t] ?? 0).toBeGreaterThanOrEqual(0);
      for (const m of ms) if (m.endsWith('+')) expect(FOE_MODS[splitMod(m).base]!.hasPlus).toBe(true);
    }
    expect(plus / total).toBeGreaterThan(0.25); expect(plus / total).toBeLessThan(0.4);
  });
});

describe('mercgen', () => {
  it('makes legal mercs at levels 1-10', () => {
    const r = seedRng(5);
    for (let L = 1; L <= 10; L++) for (let i = 0; i < 12; i++) {
      const { unit: u, info } = generateMerc(r, { id: 'm1', level: L, progress: i / 11 });
      const tag = `L${L} #${i} ${u.name}`;
      expect(unitErrors(u), tag).toEqual([]);
      const battle = Object.keys(u.skills!);
      expect(battle.length, tag).toBe(L >= 3 ? 3 : 2);
      expect(SKILLS[info.battle[0]!.name]!.kind, tag).not.toBe('flex');
      expect(battle.filter(s => SKILLS[s]!.kind === 'weapon').length, tag).toBeLessThanOrEqual(1);
      expect(battle.filter(s => SKILLS[s]!.blood).length, tag).toBeLessThanOrEqual(1);
      for (const s of battle) { const b = SKILLS[s]!.blood; if (b) expect(b).toContain(info.race); }
      const statSum = Object.values(u.stats!).reduce((a, b) => a + b, 0);
      expect(Object.values(u.stats!).every(v => v >= 4 && v <= 16 + L), tag).toBe(true);
      expect(statSum, tag).toBeGreaterThanOrEqual(30 + 3 * (L - 1)); expect(statSum, tag).toBeLessThanOrEqual(90 + 3 * (L - 1));
      let expected = 0;
      for (const [s, k] of Object.entries(u.skills!)) {
        expect(k.level, tag).toBeLessThanOrEqual(Math.min(10, L));
        expected += Math.min(ABILITY_LEVELS.filter(x => x <= k.level).length, SKILL_ABILITIES[s]!.length);
      }
      expect(u.abilities.length, tag).toBe(expected);
      expect(u.equipped.length, tag).toBe(Math.min(4, u.abilities.length));
      expect(u.equipped.every(id => u.abilities.some(a => a.id === id)), tag).toBe(true);
      const first = u.abilities.find(a => a.id === u.equipped[0])!;
      expect(isZeroCdAttack(first), tag).toBe(true);
      expect(u.abilities.some(a => a.hit?.type === 'bloodline'), tag).toBe(false);
      expect(u.kitLevel).toBe(L);
      expect(u.style).toBeTruthy();
      expect((u.mods ?? []).every(t => TRAITS[t]), tag).toBe(true);
      expect(() => unitHooks(u)).not.toThrow();
    }
  });
  it('is deterministic per rng state and builds squads', () => {
    const a = generateMerc(seedRng(8), { id: 'm1', level: 6 }), b = generateMerc(seedRng(8), { id: 'm1', level: 6 });
    expect(a).toEqual(b);
    const sq = generateSquad(seedRng(2), 4, 5);
    expect(sq.map(u => u.id)).toEqual(['m1', 'm2', 'm3', 'm4']);
  });
});

describe('injuries and hooks', () => {
  it('has the 12 injuries as effects', () => {
    expect(Object.keys(INJURIES)).toHaveLength(12);
    const u = generateMerc(seedRng(1), { id: 'm1', level: 3 }).unit;
    const h = unitHooks({ ...u, mods: [], injuries: ['Torn Muscle', 'Bad Back', 'Deep Gash'] });
    expect(h.statDelta?.STR).toBe(-3); expect(h.incHealReceived).toBe(-0.25); expect(h.startStacks?.[0]?.stack).toBe('bleed');
  });
  it('resolves foe mods with tiers and family twists', () => {
    const d = bestiary('Beasts').find(x => x.role !== 'Fodder')!;
    const u = buildFoe(5, d, { id: 'f1', star: 3, mods: ['Brutal+', 'Elusive', 'Hulking'] });
    const h = unitHooks(u);
    expect(h.moreDamage).toBe(0.5); expect(h.startTokens).toEqual([{ token: 'dodge', copies: 1 }]); expect(h.moreVs?.length).toBe(1);
    const plain = buildFoe(5, d, { id: 'f2', star: 3, mods: [] });
    expect(Math.abs(u.maxHp - plain.maxHp * 1.25)).toBeLessThanOrEqual(1);
  });
});
