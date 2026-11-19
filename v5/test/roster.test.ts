// Roster checklist tests: docs/design/mercs.md "Build checklist" (M1–M28) and the roster items of quests.md's (Q18–Q30).
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, openBeds } from './unlock-helpers';
import { choices, newGame, P, step } from '../src/engine';
import {
  artKey, attrTenths, canLevelUp, effLevel, effLevelText, gainSkillXp, injure, levelStarCap, maxHp, newMaterial, newMerc, newTicket, sellables, sellThing,
  attackOf, improvisedAttack, improvisedClass, rollBattleSkill, rollCombat, skillLevel, styleOf, slotScore, starCap, starters, topSkill, weeklyXp, climbStar, payWages, wage, ticketValue, bestSkill, starCurve, unitStar, unitTicketStar, unitWorth,
} from '../src/engine/roster';
import { fightMerc } from '../src/engine/fight';
import { seedRng } from '../src/engine/rng';
import { canWork, consumeNeeds, makeBuilding, runHomeWork } from '../src/engine/base';
import {
  BACKGROUND_STYLES, BATTLE_SKILLS, COMMON_SKILLS, ELEMENT_STYLE, FIGHT_STYLES, JOBS, MAGIC_OTHER_STYLES, MOVES, classMoves, PERSONALITY_PAIRS, RELIC_SKILLS, SKILL_ATTR, SKILL_MIN_STAR, SPECIFIC_SKILLS, TRAIT_ATTRS, isBattleSkill, isWorkSkill, type SkillName,
} from '../src/engine/data';
import type { Command, GameEvent, GameState, Merc, Relic, Run, Ware } from '../src/engine/types';

/** D-0780: a Market at tier 2, its Trader place open (these tests read the stall with and without a Trader) */
const marketAtTier2 = () => { const b = makeBuilding('Market', 9); b.nodes.t2 = 1; b.tier = 2; b.jobs[0]!.slots = 1; return b; };

const game = (seed = 1): GameState => newGame({ seed });
/** Many fresh mercs (and thralls) from one game's rng; `star` above 1: each with a Guaranteed Smithing lean, stepping up from it (D-0466). */
function many(n: number, star = 1, thrall = false): Merc[] {
  const s = game(99), at = (i: number): number => (star + (i % 9) * 0.5 > 5 ? star : star + (i % 9) * 0.5);
  return Array.from({ length: n }, (_, i) => newMerc(s, { leans: star > 1 ? [{ group: 'Skill', name: 'Smithing', star: at(i), strength: 'guaranteed' }] : [], thrall }));
}
/** Send a listed choice by id; fails the test if it is not listed or errors. */
function by(s: GameState, id: string): { s: GameState; ev: GameEvent[] } {
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} on ${s.phase}/${s.screen.name}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return { s: r.state, ev: r.events };
}
const listed = (s: GameState, cmd: Partial<Command>): boolean => choices(s).some(c => Object.entries(cmd).every(([k, v]) => (c.cmd as Record<string, unknown>)[k] === v));
const onMerc = (s: GameState, id: string): GameState => ({ ...s, phase: 'plan', screen: { name: 'merc', id, from: 'base' } });
const onScreen = (s: GameState, name: 'unknowns' | 'roster'): GameState => ({ ...s, phase: 'plan', screen: { name, from: 'base' } });

describe('mercs.md checklist: levels, XP and Morale', () => {
  it.skip('M1: no merc above 20 and no trained skill above the merc level, whatever XP pours in', () => {
    const s = game(), m = s.roster.mercs[0]!, ev: GameEvent[] = [];
    for (const k of Object.keys(m.skills) as SkillName[]) gainSkillXp(m, k, 1e6, ev);
    for (const sk of Object.values(m.skills)) expect(sk!.level).toBeLessThanOrEqual(m.level);
    let t = s;
    t.roster.mercs[0]!.morale = 1e9; t.roster.mercs[0]!.xp = 1e9;
    t = onMerc(t, m.id);
    for (let i = 0; i < 30 && listed(t, { t: 'levelUp' }); i++) t = by(t, 'lv').s;
    const after = t.roster.mercs[0]!;
    expect(after.level).toBe(20);
    expect(canLevelUp(after)).toBe(false);
    for (const k of Object.keys(after.skills) as SkillName[]) gainSkillXp(after, k, 1e7, ev);
    for (const sk of Object.values(after.skills)) expect(sk!.level).toBeLessThanOrEqual(20);
  });

  it('M2/L12: full XP levels only with the Morale the next level needs (the click; End week levels on its own, D-0544); blocked XP is held at one full bar (D-0390)', () => {
    let s = game();
    const m = s.roster.mercs[0]!;
    m.level = 9; m.xp = P.roster.xpToNext[9]! - 5; m.morale = P.morale.forLevel[10]! - 1; // Lv 10 needs 12
    s = onMerc(s, m.id);
    expect(listed(s, { t: 'levelUp' })).toBe(false);
    expect(step(s, { t: 'levelUp', unit: m.id }).events[0]!.t).toBe('error');
    weeklyXp(s, [{ unit: m.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} }], false, []);
    expect(s.roster.mercs[0]!.xp).toBe(P.roster.xpToNext[9]!); // filled the bar and stopped
    expect(s.roster.mercs[0]!.level).toBe(9);                  // weeklyXp alone does not level (End week's step 7c does, D-0544)
    s.roster.mercs[0]!.morale = P.morale.forLevel[10]!;
    const r = by(s, 'lv');
    expect(r.s.roster.mercs[0]!.level).toBe(10);
    expect(r.s.roster.mercs[0]!.xp).toBe(0);                   // nothing banked past the bar
  });

  it('M3/L13: Morale for a lower level caps every trained skill and the HP there (D-0390); level and wage stay; the cap lifts', () => {
    const s = game(), m = s.roster.mercs[0]!;
    m.level = 8;
    for (const sk of Object.values(m.skills)) sk!.level = 8;
    m.moraleLevel = 20;
    const hp = maxHp(m), pay = wage(m);
    m.moraleLevel = 3;
    for (const k of Object.keys(m.skills) as SkillName[]) expect(skillLevel(m, k)).toBe(3);
    expect(maxHp(m)).toBeLessThan(hp);                 // HP follows the working level
    expect(m.level).toBe(8);
    expect(wage(m)).toBe(pay);                         // the wage follows the real level
    m.moraleLevel = 20;
    for (const k of Object.keys(m.skills) as SkillName[]) expect(skillLevel(m, k)).toBe(8);
    expect(maxHp(m)).toBe(hp);
  });

  it.skip('M4: merc XP from work, the Training Pit Trainee Job and the quest; skill XP only in the skill used', () => {
    const s = game(), [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    for (const m of [a, b, c]) { m.attrs.INT = 100; m.traits = m.traits.filter(t => !TRAIT_ATTRS[t.name]?.INT && t.kind !== 'race'); }
    for (const m of [a, b, c]) m.morale = 1e9; // D-0390: support is not what this test is about
    const before = JSON.parse(JSON.stringify(a.skills)) as Merc['skills'];
    weeklyXp(s, [
      { unit: a.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} },
      { unit: b.id, building: 'Training Pit', job: 'Trainee', wp: 1, made: {} },
    ], false, []);
    expect(a.xp).toBe(P.roster.workXp);
    expect(b.xp).toBe(Math.min(P.roster.traineeXp, P.roster.xpToNext[1]!)); // the Lv 1 bar (20) holds one level of overflow at most (D-0390)
    expect(c.xp).toBe(0);
    for (const k of Object.keys(a.skills)) expect(a.skills[k as SkillName]!.xp > 0).toBe(k === 'Nature'); // the Farmer's skill only
    expect(before.Nature!.xp).toBe(0);
    const q = s.quest.board[1]!;
    s.quest.run = { quest: q, squad: [c.id], at: q.nodes.length, hp: {}, banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, deaths: [], skillUse: { [c.id]: ['Athletics', 'fight:Cooking'] }, log: [], result: 'win' } as Run;
    c.level = 5; // the bar holds a level's worth (D-0390): room for a quest's XP
    c.skills.Cooking ??= { star: 1, level: 4, xp: 0 }; c.skills.Cooking.level = 4; c.skills.Athletics!.level = 4;
    const cook = c.skills.Cooking.xp;
    weeklyXp(s, [], true, []);
    expect(c.xp).toBe(Math.round(P.roster.questXp[q.difficulty]! * (1 + P.roster.questXpPerLevel * (q.level - 1))));
    expect(c.skills.Athletics!.xp).toBe(P.roster.skillXpCheck);
    expect(c.skills.Cooking.xp - cook).toBe(P.roster.skillXpFight); // D-0561 item 11: a no-skill merc's best skill, trained at the fight's rate
  });

  it('M5: skill XP is cut to 20% for the first level past the star cap and 2% for the next', () => {
    const m = game().roster.mercs[0]!, ev: GameEvent[] = [];
    m.level = 20; m.morale = 1e9;
    m.skills.Mining = { star: 1, level: 5, xp: 0 }; // 1★ cap 5
    gainSkillXp(m, 'Mining', 10, ev);
    expect(m.skills.Mining!.xp).toBeCloseTo(2);
    m.skills.Mining = { star: 1, level: 6, xp: 0 };
    gainSkillXp(m, 'Mining', 10, ev);
    expect(m.skills.Mining!.xp).toBeCloseTo(0.2);
    m.skills.Mining = { star: 1, level: 4, xp: 0 };
    gainSkillXp(m, 'Mining', 10, ev);
    expect(m.skills.Mining!.xp).toBe(10);
    // a carry across the cap is cut too: 8 XP finishes level 4 → 5, the other 10 count at 20%
    m.skills.Mining = { star: 1, level: 4, xp: P.roster.skillXpToNext[4]! - 8 };
    gainSkillXp(m, 'Mining', 18, ev);
    expect(m.skills.Mining!.level).toBe(5);
    expect(m.skills.Mining!.xp).toBeCloseTo(10 * P.roster.pastCapXp[0]!);
  });

  it.skip('M6: star caps follow the table', () => {
    expect([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5].map(starCap)).toEqual([5, 7, 9, 11, 13, 15, 17, 19]);
    expect(starCap(5)).toBe(20);
  });

  it('M7: effective level = the trained level after its caps (D-0427: no kit decimals)', () => {
    const s = game(), m = s.roster.mercs[0]!;
    m.level = 4; m.skills.Mining = { star: 1, level: 4, xp: 0 }; m.moraleLevel = 2;
    expect(skillLevel(m, 'Mining')).toBe(2); // Morale's cap
  });
});

describe('mercs.md checklist: rolling a merc', () => {
  const ms = many(400);
  it('M8: Nature, Athletics and Mining at 1★+ on every merc; specific skills only at 1½★+', () => {
    for (const m of ms) {
      for (const c of COMMON_SKILLS) expect(m.skills[c]!.star).toBeGreaterThanOrEqual(1);
      for (const k of SPECIFIC_SKILLS) if (m.skills[k]) expect(m.skills[k]!.star).toBeGreaterThanOrEqual(1.5);
    }
  });
  it('M9: no skill below its minimum star; stars 1–5 in half steps', () => {
    for (const m of ms) for (const [k, v] of Object.entries(m.skills)) {
      expect(v!.star).toBeGreaterThanOrEqual(SKILL_MIN_STAR[k as SkillName] ?? 1);
      expect(v!.star).toBeLessThanOrEqual(5);
      expect((v!.star * 2) % 1).toBe(0);
    }
  });
  it('M10 (D-0561 item 3, D-0585): 0, 1 or 2 combat skills, the higher star fights (only it has a state), the class even; its move from the class\'s own pool; the founder holds exactly one, never Spirit', () => {
    const counts = [0, 0, 0], cls: Record<string, number> = {};
    for (const m of ms) {
      const held = BATTLE_SKILLS.filter(k => m.skills[k]);
      counts[held.length]!++;
      expect(m.battle.length).toBe(held.length ? 1 : 0);
      for (const k of held) expect(m.skills[k]!.star).toBeLessThanOrEqual(m.skills[m.battle[0]!.skill]!.star); // the higher star fights
      for (const b of m.battle) {
        expect(MOVES[b.move]!.cls).toBe(b.skill);
        expect(b.deal!.moves).toHaveLength(P.roster.moveDeal);
        for (const mv of b.deal!.moves) expect(MOVES[mv]!.cls).toBe(b.skill);
        expect(b.deal!.moves).toContain(b.move);
        expect(m.skills[b.skill]).toBeDefined();
        cls[b.skill] = (cls[b.skill] ?? 0) + 1;
      }
      expect(!!m.improvised).toBe(!m.battle.length); // D-0631: no combat skill, an improvised attack
    }
    const share = counts.map(c => c / ms.length), [w0, w1, w2] = P.roster.battleCount.map(w => w / P.roster.battleCount.reduce((a, x) => a + x, 0));
    expect(Math.abs(share[0]! - w0!)).toBeLessThan(0.07); expect(Math.abs(share[1]! - w1!)).toBeLessThan(0.07); expect(Math.abs(share[2]! - w2!)).toBeLessThan(0.06);
    const n = Object.values(cls).reduce((a, x) => a + x, 0);
    for (const c of ['Melee', 'Ranged', 'Magic', 'Spirit']) expect(cls[c]! / n, c).toBeGreaterThan(0.14); // even, the backgrounds' skews aside
    for (let seed = 1; seed <= 30; seed++) {
      const f = starters(game(seed))[0]!;
      expect(f.battle.length).toBe(1);
      expect(BATTLE_SKILLS.filter(k => f.skills[k])).toEqual([f.battle[0]!.skill]);
      expect(f.battle[0]!.skill).not.toBe('Spirit');
    }
  });
  it('D-0561 item 2, D-0562: Magic and Spirit at 2★ or more; a Magic merc is dealt two elements, its styles their own and one other, the first standing; a background\'s old skill is in the style deal', () => {
    for (const m of ms) for (const b of m.battle) {
      const style = styleOf(m)!.name;
      expect(FIGHT_STYLES[b.skill]).toContain(style);
      expect(b.deal!.styles).toContain(style);
      for (const st of b.deal!.styles) expect(FIGHT_STYLES[b.skill]).toContain(st);
      expect(new Set(b.deal!.styles).size).toBe(b.deal!.styles.length);
      if (b.skill === 'Magic' || b.skill === 'Spirit') expect(m.skills[b.skill]!.star).toBeGreaterThanOrEqual(2);
      if (b.skill === 'Magic') {
        const els = b.deal!.elements!;
        expect(els).toHaveLength(2);
        expect(new Set(els).size).toBe(2);
        for (const e of els) expect(['Fire', 'Frost', 'Lightning', 'Chaos']).toContain(e);
        expect(b.type).toBe(els[0]); // AI off: the first element dealt
        expect(b.deal!.styles.slice(0, 2)).toEqual(els.map(e => ELEMENT_STYLE[e as keyof typeof ELEMENT_STYLE]));
        expect(MAGIC_OTHER_STYLES as readonly string[]).toContain(b.deal!.styles[2]);
        expect(style).toBe(ELEMENT_STYLE[els[0] as keyof typeof ELEMENT_STYLE]);
      } else { expect(b.type).toBeUndefined(); expect(b.deal!.elements).toBeUndefined(); }
      const bg = m.traits.find(t => t.kind === 'background')!.name, hint = (BACKGROUND_STYLES[bg] ?? []).filter(x => FIGHT_STYLES[b.skill].includes(x));
      for (const h of hint) expect(b.deal!.styles).toContain(h);
    }
  });
  it('D-0584, D-0585: one style trait per combat skill, tied to its class, the fighting one first; never the same name twice; the second has no skin', () => {
    let two = 0;
    for (const m of ms) {
      const held = BATTLE_SKILLS.filter(k => m.skills[k]), styles = m.traits.filter(t => t.kind === 'style');
      expect(styles.map(t => t.skill).sort()).toEqual([...held].sort());
      for (const t of styles) expect(FIGHT_STYLES[t.skill!]).toContain(t.name);
      expect(new Set(styles.map(t => t.name)).size).toBe(styles.length);
      if (m.battle[0]) expect(styleOf(m)).toBe(styles[0]);
      if (styles[1]) { two++; expect(styles[1].skin).toBeUndefined(); expect(m.battle[0]!.deal!.styles).not.toContain(styles[1].name); }
    }
    expect(two).toBeGreaterThan(0);
    // the tie goes to the first rolled; the higher star wins
    const sk = (a: number, b: number): Merc['skills'] => ({ Magic: { star: a, level: 1, xp: 0 }, Melee: { star: b, level: 1, xp: 0 } });
    expect(rollCombat(seedRng(1), sk(2, 2), ['Magic', 'Melee'], 'Hunter', 'elf').battle.map(b => b.skill)).toEqual(['Magic']);
    expect(rollCombat(seedRng(1), sk(2, 3), ['Magic', 'Melee'], 'Hunter', 'elf').battle.map(b => b.skill)).toEqual(['Melee']);
  });
  it('D-0585: a second Magic or Spirit skill takes the Mage or Priest Job; it does nothing in a fight', () => {
    const job = (k: string) => Object.values(JOBS).flat().find(j => j.skill === k && j.kind === 'worker')!;
    for (const k of ['Magic', 'Spirit'] as const) {
      const m = ms.find(x => x.battle[0] && x.battle[0].skill !== k && !x.skills[k] && !x.thrall)!;
      const s = game(5), with2 = structuredClone(m);
      with2.skills[k] = { star: 2, level: 1, xp: 0 };
      with2.traits.push({ kind: 'style', name: FIGHT_STYLES[k].find(x => !m.battle[0]!.deal!.styles.includes(x))!, skill: k });
      expect(canWork(m, job(k))).toBe(false);
      expect(canWork(with2, job(k))).toBe(true);
      expect(fightMerc(s, with2, maxHp(with2))).toEqual(fightMerc(s, m, maxHp(m)));
    }
  });
  it('mods: at most 5, at most one conversion, never to the attack\'s own type', () => {
    for (const m of ms) for (const b of m.battle) {
      expect(b.mods.length).toBeLessThanOrEqual(5);
      expect(b.mods.filter(x => x.mod === 'to').length).toBeLessThanOrEqual(1);
      expect(new Set(b.mods.map(x => x.mod + (x.type ?? ''))).size).toBe(b.mods.length);
    }
  });
  it('D-0464 item 1: every free skill star rolls on one fixed curve; a lean on one skill tilts no other', () => {
    const avg = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
    const free = (ms: Merc[]): number[] => ms.flatMap(m => Object.entries(m.skills).filter(([k, v]) => k !== 'Smithing' && v!.star > 1).map(([, v]) => v!.star));
    const s = game(5), lo = free(many(600, 1)), hi = free(Array.from({ length: 600 }, () => newMerc(s, { leans: [{ group: 'Skill', name: 'Smithing', star: 5, strength: 'guaranteed' }] })));
    const curveMean = starCurve().reduce((a, [x, p]) => a + x * p, 0);
    expect(Math.abs(avg(lo) - avg(hi))).toBeLessThan(0.1);
    // the free stars sit near the curve's mean (a minimum-star skill can be raised to its minimum, D-0298)
    expect(Math.abs(avg(lo) - curveMean)).toBeLessThan(0.15);
  });
  it('M11: attributes roll 5.0–15.0 in whole tenths; only traits and injuries shift them', () => {
    for (const m of ms) for (const v of Object.values(m.attrs)) { expect(Number.isInteger(v)).toBe(true); expect(v).toBeGreaterThanOrEqual(50); expect(v).toBeLessThanOrEqual(150); }
    const m = { ...ms[0]!, traits: [] as Merc['traits'] };
    expect(attrTenths(m, 'STR')).toBe(m.attrs.STR);
    const hurt = { ...m, injuries: [{ name: 'Broken Arm', attr: 'STR' as const, week: 1 }] };
    expect(attrTenths(hurt, 'STR')).toBe(m.attrs.STR - 40);
  });
  it('M12/M13: one race, gender, background; 1–3 personality, never both ends; backgrounds shift no attribute', () => {
    for (const m of ms) {
      for (const k of ['race', 'gender', 'background'] as const) expect(m.traits.filter(t => t.kind === k)).toHaveLength(1);
      const pers = m.traits.filter(t => t.kind === 'personality').map(t => t.name);
      expect(pers.length).toBeGreaterThanOrEqual(1); expect(pers.length).toBeLessThanOrEqual(3);
      for (const [a, b] of PERSONALITY_PAIRS) expect(pers.includes(a) && pers.includes(b)).toBe(false);
      expect(m.traits.filter(t => t.kind === 'body').length).toBeLessThanOrEqual(2);
      expect(TRAIT_ATTRS[m.traits.find(t => t.kind === 'background')!.name]).toBeUndefined();
    }
  });
  it('M28: with the AI off the engine alone builds valid thralls too (the same generator)', () => {
    for (const c of many(50, 1, true)) { expect(c.thrall).toBe(true); expect(c.backstory).not.toBe(''); expect(c.level).toBe(1); expect(c.hp).toBe(maxHp(c)); }
  });
});

describe('mercs.md checklist: injuries, dismissal, thralls', () => {
  it('M14: each injury is −4 to one attribute; the 4th kills and frees the room', () => {
    const s = game(), m = s.roster.mercs[0]!, ev: GameEvent[] = [];
    for (let i = 0; i < 3; i++) expect(injure(s, m.id, ev)).toBe(false);
    expect(m.injuries).toHaveLength(3);
    for (const inj of m.injuries) expect(attrTenths(m, inj.attr)).toBeLessThanOrEqual(attrTenths({ ...m, injuries: [] }, inj.attr) - 40);
    expect(injure(s, m.id, ev)).toBe(true);
    expect(s.roster.mercs.find(x => x.id === m.id)).toBeUndefined();
    expect(s.roster.fallen.at(-1)).toMatchObject({ id: m.id, cause: 'injury' });
    expect(s.base.buildings.Dormitory!.rooms.some(r => r.occupant === m.id)).toBe(false);
    expect(s.tally.death).toBe(1);
  });
  it('M18: dismissing removes the merc for good; no choice ever sells a merc', () => {
    let s = game();
    const id = s.roster.mercs[2]!.id;
    s = by(onMerc(s, id), 'dm').s;
    expect(s.roster.mercs.map(m => m.id)).not.toContain(id);
    expect(s.roster.fallen[0]).toMatchObject({ id, cause: 'dismissed' });
    expect(s.tally.dismiss).toBe(1);
    expect(sellables(s).some(x => s.roster.mercs.some(m => m.id === x.id))).toBe(false);
  });
  it('M17: a recruit is hired only into a free room, a Stranger from a captive ticket kept (as a captive, D-0428) only into a free pen', () => {
    let s = onScreen(game(), 'unknowns');
    s.roster.tickets.push(newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'captive', 1, 1, 'quest'));
    s = by(s, 'rvall').s;
    expect(s.roster.met).toHaveLength(2);
    const rec = s.roster.met.find(m => !m.captive)!;
    expect(listed(s, { t: 'keep' })).toBe(false); // no Prison (no pens) yet
    s.base.buildings.Dormitory!.rooms = s.base.buildings.Dormitory!.rooms.slice(0, 3); // full: 3 mercs, 3 rooms
    expect(listed(s, { t: 'hire' })).toBe(false);
    expect(step(s, { t: 'hire', unit: rec.id }).events[0]!.t).toBe('error');
    s.base.buildings.Dormitory!.rooms.push({ variant: 0, occupant: null });
    s.base.buildings.Prison = makeBuilding('Prison', 9); // D-1063: the pens are the Prison's
    const hireId = choices(s).find(c => c.cmd.t === 'hire')!.id;
    s = by(s, hireId).s;
    expect(s.roster.mercs.map(m => m.id)).toContain(rec.id);
    expect(s.base.buildings.Dormitory!.rooms.some(r => r.occupant === rec.id)).toBe(true);
    s = by(s, choices(s).find(c => c.cmd.t === 'keep')!.id).s;
    expect(s.roster.pens).toHaveLength(1);
    expect(s.roster.thralls).toHaveLength(0); // a thrall comes only from an upgrade (D-0428)
    expect(s.tally).toMatchObject({ hire: 1, keep: 1 });
  });
  it.skip('M19/M20: a thrall is never on a squad choice; its level-up is gated by Terror', () => {
    let s = game();
    const c = newMerc(s, { thrall: true });
    s.roster.thralls.push(c);
    s.quest.plan.quest = s.quest.board[0]!.id;
    expect(choices(s).some(x => x.cmd.t === 'squad' && x.cmd.unit === s.roster.mercs[0]!.id)).toBe(true); // squad choices are listed
    expect(choices(s).some(x => x.cmd.t === 'squad' && x.cmd.unit === c.id)).toBe(false);
    c.xp = 100; c.morale = -1; // Terror short of Lv 2's 0
    s = onScreen(s, 'roster');
    expect(listed(s, { t: 'levelUp', unit: c.id } as Partial<Command>)).toBe(false);
    s.roster.thralls[0]!.morale = 0;
    s = by(s, 'lvth1').s;
    expect(s.roster.thralls[0]!.level).toBe(2);
    expect(s.tally.levelUp).toBe(1);
  });
  it.skip('thralls draw no wage; mercs pay wages into debt', () => {
    const s = game();
    s.gold = 0;
    const c = newMerc(s, { thrall: true });
    s.roster.thralls.push(c);
    expect(wage(c)).toBe(0);
    const paid = payWages(s, []);
    expect(paid).toBe(s.roster.mercs.reduce((a, m) => a + wage(m), 0));
    expect(paid).toBeGreaterThan(0);
    expect(s.gold).toBe(-paid);
  });
  it('D-0298 Build axis: a Fat merc eats +25% food and a Skinny one −25%; its Food score is unchanged', () => {
    const s = game(4);
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 1);
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    for (const m of [a, b, c]) m.traits = m.traits.filter(t => t.name !== 'Fat' && t.name !== 'Skinny');
    b.traits.push({ kind: 'body', name: 'Fat' });
    c.traits.push({ kind: 'body', name: 'Skinny' });
    s.base.buildings['Mess Hall']!.jobs[0]!.workers.push(a.id);
    s.stock = { vegetables: 100 };
    const ev: GameEvent[] = [];
    runHomeWork(s, [], ev);
    consumeNeeds(s, ev);
    const q = P.morale.levelWp[0]!; // the vegetables item's WP a merc-week (vegetables at 1 WP)
    expect(100 - s.stock.vegetables!).toBeCloseTo(q * (1 + 1.25 + 0.75));
    expect(b.needs.Food).toBeCloseTo(a.needs.Food!);
    expect(c.needs.Food).toBeCloseTo(a.needs.Food!);
  });
});

describe('mercs.md checklist: relics', () => {
  const relic = (o: Partial<Relic> = {}): Relic => ({ id: 'r900', name: 'Old Chair', type: 'Furniture', star: 2, level: 5, craftsmanship: 2, qualities: [], traits: [], slot: null, text: 'x', ...o });
  it('M26: a slot\'s score counts Craftsmanship, every wanted quality\'s stars and trait points; Type is a gate, not a score term (D-0427)', () => {
    const r = relic({ craftsmanship: 2, type: 'Decor', qualities: [{ group: 'Style', value: 'Gothic', star: 1.5 }, { group: 'Skill', value: 'Lore', star: 1 }, { group: 'Attribute', value: 'STR', star: 2 }] });
    expect(slotScore(r, [])).toBe(2);
    expect(slotScore(r, [{ group: 'Style', value: 'Gothic' }, { group: 'Skill', value: 'Doctor' }])).toBe(3.5);
    expect(slotScore(r, [{ group: 'Attribute', value: 'STR' }, { group: 'Skill', value: 'Lore' }])).toBe(2 + 2 + 1);
    expect(slotScore({ ...r, traits: ['Sturdy', 'Storied'] }, [])).toBe(2 + P.forge.traits.Sturdy!.slot! + P.forge.traits.Storied!.slot!);
    expect(levelStarCap(12)).toBe(3);
    expect(levelStarCap(5)).toBe(1);
    expect(levelStarCap(20)).toBe(5);
  });
  it('M21/L17: relics, thralls, materials and non-recruit Unknowns sell any time, even in debt; recruit Strangers never', () => {
    const t = game();
    t.gold = -50;
    t.roster.relics.push(relic());
    t.roster.thralls.push(newMerc(t, { thrall: true }));
    t.roster.materials.push(newMaterial(t, 2, 5, 'x'));
    t.roster.tickets.push(newTicket(t, 'material', 1, 1, 'quest'), newTicket(t, 'recruit', 1, 1, 'inn'));
    const sell = sellables(t);
    expect(sell.map(x => x.kind).sort()).toEqual(['material', 'relic', 'thrall', 'ticket']);
    for (const x of sell) expect(sellThing(t, x.kind, x.id, [])).toBe(true);
    expect(t.gold).toBe(-50 + sell.reduce((a, x) => a + x.price, 0));
    expect(t.roster.tickets.map(x => x.kind)).toEqual(['recruit']);
    expect(sellThing(t, 'ticket', t.roster.tickets[0]!.id, [])).toBe(false);
  });
  it('balance.md sell floor, D-0464 item 2: a revealed captive sells at R(1★, the Unknown\'s level) × its skills\' worth; a thrall\'s rises with its own level', async () => {
    const { thrallPrice, unknownValue, innWorkFor } = await import('../src/engine/roster');
    let s = onScreen(game(), 'unknowns');
    s.base.buildings['Captive Market'] = makeBuilding('Captive Market', 31); // D-1068: captives sell once it stands
    const tk = newTicket(s, 'captive', 1, 10, 'quest');
    s.roster.tickets.push(tk);
    s = by(s, `rv${tk.id.replace(/^\D+/, '')}`).s;
    const c = s.roster.met[0]!;
    expect(c.dropLevel).toBe(10);
    expect(sellables(s).find(x => x.id === c.id)!.price).toBe(Math.round(P.captives.sell.mult * innWorkFor(1) * P.base.wpToGold * unitWorth(c))); // E-0380: the Inn's work, no level factor
    expect(thrallPrice({ ...c, level: 5 })).toBe(Math.round(P.quest.thrallSell.mult * unknownValue(1, 10) * unitWorth(c) * (1 + P.quest.thrallSell.perLevel * 4)));
  });
});

describe('quests.md checklist: tickets and the reveal', () => {
  it('Q18: every Unknown has a kind, star, level and text, and the text never says "ticket"', () => {
    const s = game();
    for (const k of ['recruit', 'captive', 'material'] as const) {
      const t = newTicket(s, k, 1.5, 4, 'quest');
      // D-0466 item 4: a Material's star is inherent (its quality); a unit ticket's is computed from its leans
      // the designer (2026-11-20): a recruit Unknown is always Lv 1; a captive and a Material keep the level asked
      expect(t).toMatchObject({ kind: k, star: k === 'material' ? 1.5 : unitTicketStar(t.leans), level: k === 'recruit' ? 1 : 4 });
      expect(t.text.toLowerCase()).not.toContain('ticket');
    }
    // D-0304: the reveal never contradicts the line: a Stranger's fallback words never name a thing, an item's never a person
    const words = (kinds: readonly ('recruit' | 'captive' | 'material')[]): Set<string> =>
      new Set(Array.from({ length: 60 }, (_, i) => newTicket(s, kinds[i % kinds.length]!, 1, 1, 'quest').text.split(': ')[1]!));
    const people = words(['recruit', 'captive']), things = words(['material']);
    expect([...people].filter(w => things.has(w))).toEqual([]);
  });
  it('Q19: a reveal never yields a star below the floor, and sometimes climbs', () => {
    const s = game(), out: number[] = [];
    for (let i = 0; i < 500; i++) out.push(climbStar(s.rng, 2));
    expect(Math.min(...out)).toBe(2);
    expect(Math.max(...out)).toBeGreaterThan(2);
  });
  it('Q20/Q21: reveals take no game time, run several at once, and with the AI off the engine\'s deal stands', () => {
    let s = onScreen(game(), 'unknowns');
    const ts = [newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'captive', 1, 1, 'quest'), newTicket(s, 'material', 3, 12, 'market')];
    s.roster.tickets.push(...ts);
    const r = by(s, 'rvall');
    s = r.s;
    expect(s.week).toBe(1); expect(s.phase).toBe('plan');
    expect(s.roster.tickets).toHaveLength(0);
    expect(r.ev.filter(e => e.t === 'reveal')).toHaveLength(3);
    expect(s.roster.met.map(m => !!m.captive).sort()).toEqual([false, true]); // D-0428: a captive ticket's Stranger is a captive
    expect(s.roster.met.every(m => unitStar(m) >= 1)).toBe(true);
    expect(s.roster.relics).toHaveLength(0); // D-0427: no relic Unknown; a relic is a forged Material
    expect(s.roster.materials[0]!.star).toBeGreaterThanOrEqual(3);
    expect(s.roster.materials[0]!.level).toBe(12);
    expect(s.tally.identify).toBe(1);
    // M27 (D-0327): a met Stranger shows its fixed-set sheet at once, no image call
    expect(s.roster.met.every(m => artKey(m) !== null)).toBe(true);
  });
  it('passing a met recruit leaves nothing', () => {
    let s = onScreen(game(), 'unknowns');
    const tk = newTicket(s, 'recruit', 1, 1, 'inn');
    s.roster.tickets.push(tk);
    s = by(s, `rv${tk.id.replace(/^\D+/, '')}`).s;
    s = by(s, `pass${s.roster.met[0]!.id.replace(/^\D+/, '')}`).s;
    expect(s.roster.met).toHaveLength(0);
    expect(s.roster.mercs).toHaveLength(3);
  });
});

describe('the roster in a played game', () => {
  it('every roster choice on every screen is accepted (unknowns, merc, roster) and the state stays plain JSON', () => {
    let s = onScreen(game(4), 'unknowns');
    s.base.buildings.Forge = forgeBuilding(9);
    s.base.buildings['Prison'] = makeBuilding('Prison', 10);
    s.gold = 500;
    for (const k of ['recruit', 'captive', 'material', 'material'] as const) s.roster.tickets.push(newTicket(s, k, 1, 6, 'quest'));
    s = by(s, 'rvall').s;
    for (const c of choices(s)) expect(step(s, c.cmd).events.filter(e => e.t === 'error'), c.id).toEqual([]);
    for (const m of s.roster.mercs) {
      const t = onMerc(s, m.id);
      for (const c of choices(t)) {
        const r = step(t, c.cmd);
        expect(r.events.filter(e => e.t === 'error'), c.id).toEqual([]);
        expect(JSON.parse(JSON.stringify(r.state))).toEqual(r.state);
      }
    }
  });
});

describe('quests.md checklist: the Inn\'s odds and the Market (roster side)', () => {
  it('Q22: higher Inn output (E × the Recruiter\'s W, D-0300) raises the Strangers\' floor star, never to 5★', async () => {
    const { innFloorStar } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Inn = makeBuilding('Inn', 3);
    const mean = (): number => { let a = 0; for (let i = 0; i < 400; i++) a += innFloorStar(s); return a / 400; };
    s.base.output.Inn = 1; const lo = mean();
    s.base.output.Inn = 7; const hi = mean();
    expect(hi).toBeGreaterThan(lo + 0.2);
    for (let i = 0; i < 400; i++) expect(innFloorStar(s)).toBeLessThan(5);
  });
  it('Q28/Q29/Q30, D-0795: the stall sells every Unknown kind and goods; an Unknown sells to whoever looks; a bought Unknown costs more than it sells for', async () => {
    const { restockMarket, buyWare, canBuyWare } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = marketAtTier2(); // D-0780: the Trader place opens at tier 2
    s.base.buildings.Forge = forgeBuilding(10); // D-0799: Materials only once the forge is open
    s.base.buildings.Prison = makeBuilding('Prison', 11); // D-0428, D-1063: captive Unknowns only once the pens (the Prison's) stand
    s.base.output.Market = 2; // a Trader worked the stall
    const kinds = new Set<string>();
    for (let i = 0; i < 400; i++) for (const w of restockMarket(s)) kinds.add(w.kind === 'goods' ? 'goods' : w.ticket!.kind);
    expect([...kinds].sort()).toEqual(['captive', 'goods', 'material', 'recruit']);
    let w: Ware | undefined;
    for (let i = 0; i < 200 && !w; i++) { s.quest.market = restockMarket(s); w = s.quest.market.find(x => x.kind === 'ticket'); }
    expect(s.quest.market.filter(x => x.ticket).every(x => !x.needsTrader)).toBe(true); // D-0795: no Trader needed to buy one
    s.gold = 1e6;
    expect(canBuyWare(s, w!)).toBe(true); // nobody in the Trader's Job this week
    expect(buyWare(s, w!.id, [])).toBe(true);
    expect(s.roster.tickets.map(t => t.id)).toContain(w!.ticket!.id);
    expect(s.tally).toMatchObject({ unknown: 1, buy: 1 });
    const sale = sellables(s).find(x => x.id === w!.ticket!.id);
    if (w!.ticket!.kind === 'recruit') expect(sale).toBeUndefined(); // Q30: recruit Strangers never sell
    else expect(sale!.price).toBeLessThan(w!.price);
    s.gold = -1;
    expect(canBuyWare(s, s.quest.market.find(x => !x.sold)!)).toBe(false); // in debt: no buying
  });
  it('D-0795, D-0811: at most one plain Unknown a week, about P.roster.marketTicket.none of weeks with no Trader and the tier\'s .trader with one; premiums only with a Trader', async () => {
    const { restockMarket } = await import('../src/engine/roster');
    const { seedRng } = await import('../src/engine/rng');
    const s = game();
    s.base.buildings.Market = marketAtTier2();
    s.base.buildings.Market.tier = 4;
    const weeks = 4000, rate = (output: number): { plain: number; prem: number; most: number } => {
      s.base.output.Market = output;
      let plain = 0, prem = 0, most = 0;
      for (let i = 0; i < weeks; i++) {
        s.rng = seedRng(1000 + i); // a seed a week, as the week's own stream
        const ws = restockMarket(s), p = ws.filter(w => w.ticket && !w.premium).length;
        plain += p; most = Math.max(most, p); prem += ws.filter(w => w.premium).length;
      }
      return { plain: plain / weeks, prem: prem / weeks, most };
    };
    const none = rate(0), with1 = rate(2);
    expect(none.most).toBe(1); expect(with1.most).toBe(1);
    expect(Math.abs(none.plain - P.roster.marketTicket.none)).toBeLessThan(0.02);
    expect(Math.abs(with1.plain - P.roster.marketTicket.trader[2]!)).toBeLessThan(0.03); // tier 4
    for (const [tier, k] of [[2, 0], [3, 1]] as const) { s.base.buildings.Market.tier = tier; expect(Math.abs(rate(2).plain - P.roster.marketTicket.trader[k]!)).toBeLessThan(0.03); }
    s.base.buildings.Market.tier = 4;
    expect(none.prem).toBe(0);
    expect(Math.abs(with1.prem - 4 * P.roster.marketTicket.premium)).toBeLessThan(0.06); // a chance a Market tier
    expect(restockMarket(s).filter(w => w.kind === 'goods' && !w.premium).length).toBeGreaterThanOrEqual(P.start.marketWares - 1);
  });
  it('E-0039 r4 (ruling e): the stall always stocks wood first and every tier-1 good; its tier adds build materials and depth', async () => {
    const { restockMarket } = await import('../src/engine/roster');
    const { GOODS, LEDGER } = await import('../src/engine/data');
    const s = game();
    s.base.buildings.Market = marketAtTier2(); // D-0780: the Trader place opens at tier 2
    const goods = (): string[] => restockMarket(s).filter(w => w.kind === 'goods').map(w => w.good!);
    for (let i = 0; i < 5; i++) {
      const g = goods();
      expect(g[0]).toBe('wood');
      for (const x of Object.values(GOODS).filter(x => x.tier === 1)) expect(g).toContain(x.name);
    }
    const qty1 = restockMarket(s).find(w => w.good === 'wood')!.qty;
    s.base.buildings.Market!.tier = 3;
    const g3 = goods();
    for (const [m, t] of Object.entries(LEDGER.buildMaterials)) if (t <= 3) expect(g3).toContain(m);
    expect(restockMarket(s).find(w => w.good === 'wood')!.qty).toBeGreaterThan(qty1);
  });
  it('Q28: more Trader output raises the wares\' mean floor star; prices stay 2 × value', async () => {
    const { restockMarket } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = marketAtTier2(); // D-0780: the Trader place opens at tier 2
    const mean = (): number => { const t = Array.from({ length: 600 }, () => restockMarket(s)).flat().filter(w => w.ticket && !w.premium); return t.reduce((a, w) => a + w.ticket!.star, 0) / t.length; };
    s.base.output.Market = 1; const lo = mean();
    s.base.output.Market = 5; const hi = mean();
    expect(hi).toBeGreaterThan(lo);
    for (let i = 0; i < 50; i++) for (const w of restockMarket(s)) if (w.ticket && !w.premium) expect(w.price).toBe(Math.round(P.quest.marketMarkup * ticketValue(w.ticket)));
  });
  it('D-0329, D-0795: without a Trader the small stock sells (the goods among the first 2 wares, tier-1 standing goods at the smallest bundle) and any Unknown; a Trader opens the rest', async () => {
    const { restockMarket, buyWare, canBuyWare, wareOffer } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = marketAtTier2(); // D-0780: the Trader place opens at tier 2
    s.base.buildings.Market.tier = 3;
    s.quest.market = restockMarket(s);
    s.gold = 1e6;
    const open = s.quest.market.filter(w => canBuyWare(s, w));
    expect(open.filter(w => w.needsTrader)).toEqual([]);
    expect(s.quest.market.filter(w => w.premium)).toEqual([]); // D-0795: no Trader worked the stall, no premium
    // the week's wares: the first P.roster.marketSmallWares sell without a Trader, the rest need one
    // the standing goods (the tier's bundle, 12 at Market T3): tier 1 sells without a Trader, higher tiers (planks, stone) need one
    const { GOODS } = await import('../src/engine/data');
    const standing = s.quest.market.filter(w => w.kind === 'goods' && w.qty === P.roster.marketStandingQty[2]);
    const low = (w: (typeof standing)[number]): boolean => (GOODS[w.good!]?.tier ?? 1) <= P.roster.marketSmallGoodTier;
    expect(standing.filter(low).length).toBeGreaterThan(0);
    expect(standing.filter(w => !low(w)).length).toBeGreaterThan(0);
    expect(standing.every(w => w.needsTrader === !low(w))).toBe(true);
    const dealt = s.quest.market.filter(w => !w.premium && !standing.includes(w)), first = dealt.slice(0, P.roster.marketSmallWares);
    expect(dealt.slice(P.roster.marketSmallWares).every(w => w.needsTrader === (w.kind === 'goods'))).toBe(true);
    expect(first.every(w => !w.needsTrader)).toBe(true); // the first few: the small stock (D-0795: an Unknown never needs the Trader)
    const wood = s.quest.market.find(w => w.good === 'wood')!;
    expect(wood.qty).toBe(P.roster.marketStandingQty[2]);
    expect(wareOffer(s, wood)).toMatchObject({ qty: P.roster.marketStandingQty[0], why: null }); // the smallest bundle
    const locked = s.quest.market.find(w => w.needsTrader)!;
    expect(wareOffer(s, locked).why).toBe('needs the Trader');
    expect(choices({ ...s, screen: { name: 'market' } }).filter(c => c.cmd.t === 'buyWare').length).toBe(open.length);
    const w0 = s.stock.wood ?? 0;
    expect(buyWare(s, wood.id, [])).toBe(true);
    expect(s.stock.wood).toBe(w0 + P.roster.marketStandingQty[0]!);
    // with a Trader: every ware, the standing goods at the tier's bundle
    s.base.buildings.Market.jobs[0]!.workers = [s.roster.mercs[0]!.id];
    expect(s.quest.market.filter(w => !w.sold).every(w => canBuyWare(s, w))).toBe(true);
    const stone = s.quest.market.find(w => w.good === 'stone')!;
    expect(wareOffer(s, stone)).toMatchObject({ qty: P.roster.marketStandingQty[2], price: stone.price });
  });
  it('D-0329, D-0795: premium tickets, by chance a Market tier with a Trader, priced above the usual markup, better than the week\'s wares', async () => {
    const { restockMarket } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = marketAtTier2(); // D-0780: the Trader place opens at tier 2
    s.base.output.Market = 1; // a Trader worked the stall
    s.roster.mercs[0]!.level = 9; s.roster.mercs[1]!.level = 3;
    const top = Math.max(...s.roster.mercs.map(m => m.level));
    const prem: number[] = [], wares: number[] = [];
    for (const tier of [1, 2, 3, 4]) {
      s.base.buildings.Market.tier = tier as 1 | 2 | 3 | 4;
      let most = 0;
      for (let i = 0; i < 300; i++) {
        const st = restockMarket(s), p = st.filter(w => w.premium);
        most = Math.max(most, p.length);
        for (const w of st) if (w.ticket) (w.premium ? prem : wares).push(w.ticket.star);
        for (const w of p) {
          expect(w.ticket!.level).toBe(w.ticket!.kind === 'recruit' ? 1 : top); // the roster's top level (the wares: its median); a recruit Lv 1 (the designer, 2026-11-20)
          expect(w.ticket!.star).toBeGreaterThanOrEqual(1 + P.roster.premiumStarUp); // never the plain 1★ (exit check; a unit's promises its star, D-0466)
          expect(w.price).toBe(Math.round(P.quest.premiumMarkup * ticketValue(w.ticket!)));
          expect(w.price).toBeGreaterThan(P.quest.marketMarkup * ticketValue(w.ticket!));
        }
        for (const w of st) if (w.ticket && !w.premium) expect(w.ticket.level).toBeLessThan(top);
      }
      expect(most).toBeLessThanOrEqual(tier); // at most one a Market tier
      expect(most).toBeGreaterThan(0);
    }
    const mean = (xs: number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;
    expect(mean(prem)).toBeGreaterThan(mean(wares) + P.roster.premiumStarUp); // floor star P.roster.premiumRows rows up, plus P.roster.premiumStarUp
  });
});

describe('mercs.md checklist: art (D-0327)', () => {
  type Fighter = { battle: Merc['battle']; styles: Merc['traits'] };
  const unit = (race: string, gender: string, skills: Merc['skills'], f: Fighter = { battle: [], styles: [] }): Pick<Merc, 'skills' | 'traits' | 'battle'> =>
    ({ traits: [{ kind: 'race', name: race }, { kind: 'gender', name: gender }, ...f.styles], skills, battle: f.battle });
  const fighter = (skill: Merc['battle'][number]['skill'], style: string, type?: Merc['battle'][number]['type']): Fighter =>
    ({ battle: [{ skill, move: classMoves(skill)[0]!, mods: [], name: '', ...(type ? { type } : {}) }], styles: [{ kind: 'style', name: style, skill }] });
  const st = (star: number) => ({ star, level: 1, xp: 0 });
  it('M27 (D-0561 item 13): the sheet of race, gender and highest-star skill; a combat skill\'s by its style\'s E-0208 row (E-0213), Unorthodox per class, Natural weapons and Beast form by race', () => {
    expect(artKey(unit('orc', 'woman', { Nature: st(1), Cooking: st(2), Melee: st(3) }, fighter('Melee', 'Two-handed heavy')))).toBe('orc-woman/two-handed-heavy');
    expect(artKey(unit('elf', 'man', { Nature: st(1), 'Animal Handling': st(3.5), Ranged: st(2) }, fighter('Ranged', 'Bow')))).toBe('elf-man/animal-handling');
    expect(artKey(unit('catfolk', 'woman', { Melee: st(2) }, fighter('Melee', 'Weapon and shield')))).toBe('catkin-woman/weapon-and-shield'); // the folder name
    expect(artKey(unit('westerner', 'man', { Melee: st(2) }, fighter('Melee', 'Natural weapons')))).toBe('westerner-man/beast-form');
    expect(artKey(unit('westerner', 'man', { Ranged: st(2) }, fighter('Ranged', 'Firearm')))).toBe('westerner-man/firearm');
    expect(artKey(unit('westerner', 'woman', { Magic: st(2) }, fighter('Magic', 'Elemental', 'Frost')))).toBe('westerner-woman/elemental-magic');
    expect(artKey(unit('westerner', 'woman', { Magic: st(2) }, fighter('Magic', 'Dark', 'Chaos')))).toBe('westerner-woman/dark-magic');
    expect(artKey(unit('orc', 'man', { Spirit: st(2) }, fighter('Spirit', 'Animal companion')))).toBe('orc-man/animal-companion');
    expect(artKey(unit('orc', 'man', { Spirit: st(2) }, fighter('Spirit', 'Fae')))).toBe('orc-man/fae');
    expect(artKey(unit('elf', 'woman', { Spirit: st(2) }, fighter('Spirit', 'Nature')))).toBe('elf-woman/spirit-nature');
    expect(artKey(unit('wolfkin', 'man', { Ranged: st(2) }, fighter('Ranged', 'Unorthodox')))).toBe('wolfkin-man/unorthodox-ranged');
    expect(artKey(unit('dragonkin', 'woman', { Melee: st(2) }, fighter('Melee', 'Beast form')))).toBe('dragonkin-woman/natural-weapons');
  });
  it('D-0585: a second combat skill never picks the art: the fighting one\'s style does', () => {
    const f = fighter('Ranged', 'Bow');
    expect(artKey(unit('elf', 'man', { Melee: st(3), Ranged: st(3) }, { battle: f.battle, styles: [...f.styles, { kind: 'style', name: 'Polearm', skill: 'Melee' }] }))).toBe('elf-man/bow');
  });
  it('M27: ties go to the skill listed first in the game skill order', () => {
    expect(topSkill({ skills: { Cooking: st(2), Ranged: st(2), Melee: st(2) } })).toBe('Melee');
    expect(topSkill({ skills: { Nature: st(1), Athletics: st(1), Mining: st(1) } })).toBe('Nature');
    expect(topSkill({ skills: { Alchemy: st(2.5), Cooking: st(2.5), Mining: st(1) } })).toBe('Cooking');
  });
  it('M27, D-0861, D-0911: a thrall uses the thrall set (combat by class only) and keeps that image when it converts; a unit with no skills known has none', () => {
    const cap = many(20, 2, true);
    for (const c of cap) expect(artKey(c)).toMatch(/^(northerner|westerner|easterner|southerner|elf|wolfkin|catkin|dragonkin|orc)-(man|woman)\/thrall-(melee|ranged|magic|spirit|[a-z-]+)$/);
    for (const c of cap) { const k = artKey(c); const freed = { ...c, thrall: false, captive: false }; expect(artKey(freed)).toBe(k); } // the image is fixed (c.art)
    expect(artKey(unit('westerner', 'man', {}))).toBeNull();
  });
  it('D-0580: Natural weapons is offered only to the beast races, Beast form only to the others; each shows its own row', () => {
    const dealt = (race: string, style: string): number => Array.from({ length: 300 }, (_, k) => rollBattleSkill(seedRng(k), 'Melee', 2, 'Hunter', race)).filter(b => b.deal?.styles.includes(style)).length;
    for (const race of ['westerner', 'easterner', 'elf', 'orc']) { expect(dealt(race, 'Natural weapons'), race).toBe(0); expect(dealt(race, 'Beast form'), race).toBeGreaterThan(0); }
    for (const race of ['wolfkin', 'catfolk', 'dragonkin']) { expect(dealt(race, 'Beast form'), race).toBe(0); expect(dealt(race, 'Natural weapons'), race).toBeGreaterThan(0); }
    expect(artKey(unit('orc', 'man', { Melee: st(2) }, fighter('Melee', 'Beast form')))).toBe('orc-man/beast-form');
    expect(artKey(unit('catfolk', 'man', { Melee: st(2) }, fighter('Melee', 'Natural weapons')))).toBe('catkin-man/natural-weapons');
  });
  it('M27 (D-0576, E-0213): each Two-handed style shows its own row', () => {
    expect(artKey(unit('wolfkin', 'man', { Nature: st(1), Cooking: st(2), Melee: st(3) }, fighter('Melee', 'Two-handed graceful')))).toBe('wolfkin-man/two-handed-graceful');
  });
  it('M27: every style of every class names a sheet that ships', () => {
    for (const [cls, styles] of Object.entries(FIGHT_STYLES) as [string, readonly string[]][]) for (const style of styles) for (const type of cls === 'Magic' ? ['Fire', 'Frost', 'Lightning', 'Chaos'] as const : [undefined]) {
      const k = artKey(unit('westerner', 'woman', { [cls]: st(3) }, fighter(cls as Merc['battle'][number]['skill'], style, type)));
      expect(existsSync(`public/img/units/${k}-splash.webp`), k!).toBe(true);
    }
  });
  it('M27: every rolled unit names a sheet that ships', () => {
    for (const m of [...many(60), ...many(30, 1, true), ...starters(game(3))]) {
      expect(existsSync(`public/img/units/${artKey(m)}-splash.webp`), artKey(m)!).toBe(true);
    }
  });
});


describe('D-0631: an improvised attack, dealt from the class pools', () => {
  it('the class from the skill\'s attribute (the data\'s pairs; CON, which no class pairs with, Melee)', () => {
    const want: Record<string, string> = { STR: 'Melee', DEX: 'Ranged', INT: 'Magic', CHA: 'Spirit', CON: 'Melee' };
    for (const k of Object.keys(SKILL_ATTR) as SkillName[]) expect(improvisedClass(k), k).toBe(want[SKILL_ATTR[k]]);
    for (const b of BATTLE_SKILLS) expect(improvisedClass(b)).toBe(b);
  });
  it('a merc with no combat skill is dealt a move from its class\'s pool, mods by its best skill\'s star (an element pair for Magic), no style; hashed: the same deal again, no s.rng draw', () => {
    const s = game(3);
    let seen = 0;
    for (let i = 0; i < 80; i++) {
      const m = newMerc(s, { battle: 0 });
      const b = m.improvised!, sk = bestSkill(m);
      expect(m.battle).toEqual([]);
      expect(b.skill).toBe(improvisedClass(sk));
      expect(classMoves(b.skill)).toContain(b.move);
      expect(b.deal!.moves).toContain(b.move);
      expect(b.deal!.styles).toEqual([]);
      expect(b.deal!.moves.every(mv => MOVES[mv]!.cls === b.skill)).toBe(true);
      expect(P.fight.modOdds[m.skills[sk]!.star]![b.mods.length]).toBeGreaterThan(0);
      if (b.skill === 'Magic') { expect(b.deal!.elements).toHaveLength(2); expect(b.type).toBe(b.deal!.elements![0]); }
      expect(attackOf(m)).toBe(b);
      const rng = structuredClone(s.rng);
      expect(improvisedAttack(s.seed, m)).toEqual(b); // deterministic
      expect(s.rng).toEqual(rng);                     // and never draws from s.rng
      seen |= 1 << BATTLE_SKILLS.indexOf(b.skill);
    }
    expect(seen).toBe(15); // every class turns up
    const f = newMerc(s, { battle: 1 });
    expect(f.improvised).toBeUndefined();
    expect(attackOf(f)).toBe(f.battle[0]);
  });
  it('"does this merc have a combat skill" still answers no: no battle state, no style, the art and top skill its work skill\'s', () => {
    const s = game(4);
    for (let i = 0; i < 40; i++) {
      const m = newMerc(s, { battle: 0 });
      expect(m.battle).toEqual([]);
      expect(styleOf(m)).toBeUndefined();
      expect(isBattleSkill(topSkill(m)!)).toBe(false);
      expect(artKey(m)!.split('/')[1]).toBe(topSkill(m)!.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    }
  });
});

describe('D-0556 item 1: the plain hit and the founder', () => {
  it('a merc with no combat skill fights with its best skill (highest star, then trained level, then the list order) at that skill\'s level', () => {
    const s = game(6), m = newMerc(s, { battle: 0 });
    m.skills = { Nature: { star: 1, level: 1, xp: 0 }, Athletics: { star: 1, level: 3, xp: 0 }, Mining: { star: 1, level: 1, xp: 0 }, Lore: { star: 2.5, level: 4, xp: 0 } };
    expect(bestSkill(m)).toBe('Lore');
    delete m.skills.Lore;
    expect(bestSkill(m)).toBe('Athletics');
    m.skills.Athletics!.level = 1;
    expect(bestSkill(m)).toBe('Nature');
    m.skills.Lore = { star: 2.5, level: 4, xp: 0 };
    m.level = 6; m.moraleLevel = 6;
    const a = SKILL_ATTR.Lore;
    m.attrs[a] += 100 - attrTenths(m, a);
    const f = fightMerc(s, m, maxHp(m));
    expect(f).toMatchObject({ cls: m.improvised!.skill, move: m.improvised!.move, improvised: true, skill: 'Lore' }); // D-0631
    expect(f.level).toBe(skillLevel(m, 'Lore'));
  });
  it('D-0464 item 6, D-0561 item 3: a new game\'s first merc has a Guaranteed 4★ combat skill lean (never Spirit) and that one class; the other two are plain and roll like any recruit', () => {
    const others: number[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      const [a, b, c] = game(seed).roster.mercs;
      const l = a!.leans![0]!;
      expect(l).toMatchObject({ group: 'Skill', star: P.start.founderLean.star, strength: 'guaranteed', hit: true });
      expect(isBattleSkill(l.name)).toBe(true);
      expect(l.name).not.toBe('Spirit');
      expect(a!.skills[l.name as SkillName]!.star).toBeGreaterThanOrEqual(P.start.founderLean.star);
      expect(a!.battle.map(x => x.skill)).toEqual([l.name]);
      expect([b!.leans, c!.leans]).toEqual([undefined, undefined]);
      others.push(b!.battle.length, c!.battle.length);
    }
    expect(others).toContain(0);
    expect(others).toContain(1);
  });
});

describe('D-0334: INT raises non-battle skills 1% a point, not merc XP', () => {
  it('a non-battle skill works at × (1 + 1% a point of INT from 10) on top of its own attribute; a battle skill is untouched', () => {
    const s = game(), m = s.roster.mercs[0]!;
    m.traits = m.traits.filter(t => t.kind !== 'race' && !TRAIT_ATTRS[t.name]); m.injuries = [];
    for (const k of Object.keys(m.attrs) as (keyof typeof m.attrs)[]) m.attrs[k] = 100;
    m.level = 8; m.moraleLevel = 20;
    m.skills.Mining = { star: 1, level: 5, xp: 0 };
    m.skills.Melee = { star: 2, level: 5, xp: 0 };
    expect(effLevel(m, 'Mining')).toBeCloseTo(5, 6);
    m.attrs.INT = 140;
    expect(effLevel(m, 'Mining')).toBeCloseTo(5 * (1 + 4 * P.roster.intSkill), 6);
    expect(effLevel(m, 'Melee')).toBeCloseTo(5, 6);
    m.attrs.STR = 120; // Mining's own attribute (D-0325) and INT's 1% multiply
    expect(effLevel(m, 'Mining')).toBeCloseTo(5 * 1.1 * (1 + 4 * P.roster.intSkill), 6);
    expect(effLevelText(m, 'Mining')).toBe('5 (5.7 with STR 12.0, INT 14.0)');
    m.attrs.INT = 70;
    expect(effLevel(m, 'Mining')).toBeCloseTo(5 * 1.1 * (1 - 3 * P.roster.intSkill), 6);
  });
  it('merc XP does not read INT', () => {
    const s = game(), [a, b] = s.roster.mercs as [Merc, Merc];
    a.attrs.INT = 40; b.attrs.INT = 170;
    weeklyXp(s, [
      { unit: a.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} },
      { unit: b.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} },
    ], false, []);
    expect(a.xp).toBe(P.roster.workXp);
    expect(b.xp).toBe(P.roster.workXp);
  });
});
