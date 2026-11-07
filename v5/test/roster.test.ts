// Roster checklist tests: docs/design/mercs.md "Build checklist" (M1–M28) and the roster items of quests.md's (Q18–Q30).
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step, upgradeSave } from '../src/engine';
import {
  artKey, attr, canLevelUp, effLevel, effLevelText, forgeCost, gainSkillXp, injure, levelStarCap, maxHp, newMaterial, newMerc, newRelic, newTicket, sellables, sellThing,
  skillLevel, slotScore, starCap, starters, topSkill, weeklyXp, climbStar, payWages, wage, ticketValue, weakBases,
} from '../src/engine/roster';
import { fightMerc } from '../src/engine/fight';
import { consumeNeeds, makeBuilding, runHomeWork } from '../src/engine/base';
import {
  ABILITIES, BATTLE_SKILLS, COMMON_SKILLS, PERSONALITY_PAIRS, RELIC_SKILLS, SKILL_ATTR, SKILL_MIN_STAR, SPECIFIC_SKILLS, TRAIT_ATTRS, isBattleSkill, isWorkSkill, type SkillName,
} from '../src/engine/data';
import type { Command, GameEvent, GameState, Merc, Run } from '../src/engine/types';

const game = (seed = 1): GameState => newGame({ seed });
/** Many fresh mercs (and thralls) from one game's rng. */
function many(n: number, star = 1, thrall = false): Merc[] {
  const s = game(99);
  return Array.from({ length: n }, (_, i) => newMerc(s, { star: star + (i % 9) * 0.5 > 5 ? star : star + (i % 9) * 0.5, thrall }));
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
  it('M1: no merc above 20 and no trained skill above the merc level, whatever XP pours in', () => {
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

  it('M2/L12: full XP levels only on the click and only with the Morale the next level needs; blocked XP is held at one full bar (D-0390)', () => {
    let s = game();
    const m = s.roster.mercs[0]!;
    m.level = 9; m.xp = P.roster.xpToNext[9]! - 5; m.morale = P.morale.forLevel[10]! - 1; // Lv 10 needs 12
    s = onMerc(s, m.id);
    expect(listed(s, { t: 'levelUp' })).toBe(false);
    expect(step(s, { t: 'levelUp', unit: m.id }).events[0]!.t).toBe('error');
    weeklyXp(s, [{ unit: m.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} }], false, []);
    expect(s.roster.mercs[0]!.xp).toBe(P.roster.xpToNext[9]!); // filled the bar and stopped
    expect(s.roster.mercs[0]!.level).toBe(9);                  // no auto level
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

  it('M4: merc XP from work, the Training Pit Trainee Job and the quest; skill XP only in the skill used', () => {
    const s = game(), [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    for (const m of [a, b, c]) { m.attrs.INT = 10; m.traits = m.traits.filter(t => !TRAIT_ATTRS[t.name]?.INT && t.kind !== 'race'); }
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
    expect(c.xp).toBe(Math.round(P.roster.questXp.medium! * (1 + P.roster.questXpPerLevel * (q.level - 1))));
    expect(c.skills.Athletics!.xp).toBe(P.roster.skillXpCheck);
    expect(c.skills.Cooking.xp - cook).toBe(P.roster.skillXpFight); // D-0331: a weak ability's base skill, trained at the fight's rate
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

  it('M6: star caps follow the table', () => {
    expect([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5].map(starCap)).toEqual([5, 7, 9, 11, 13, 15, 17, 19]);
    expect(starCap(5)).toBe(20);
  });

  it('M7/Q26: effective level = trained + gear decimals, unrounded; caps touch only the trained part', () => {
    const s = game(), m = s.roster.mercs[0]!;
    m.level = 4; m.skills.Mining = { star: 1, level: 4, xp: 0 }; m.moraleLevel = 2;
    const kit = { id: 'g1', name: 'Kit', star: 2, level: 1, mods: [{ skill: 'Mining' as SkillName, star: 1.5 }], forged: true, owner: m.id, flavor: '' };
    m.gear = { worn: kit.id, locker: [kit] };
    expect(skillLevel(m, 'Mining')).toBeCloseTo(2 + 1.5 * P.gear.modPerStar); // 2.9, not rounded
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
  it('M10: 0, 1 or 2 battle skills, each with a locked ability from its pool; the first starter always fights', () => {
    const counts = [0, 0, 0];
    for (const m of ms) {
      counts[m.battle.length]!++;
      for (const b of m.battle) { expect(b.ability.startsWith(b.skill.toLowerCase().replace(/ /g, '-'))).toBe(true); expect(m.skills[b.skill]).toBeDefined(); }
      expect(Object.keys(m.skills).filter(isBattleSkill).length).toBe(m.battle.length);
    }
    expect(counts[0]).toBeGreaterThan(counts[1]!); // 50 / 10 / 40
    expect(counts[2]).toBeGreaterThan(counts[1]!);
    for (let seed = 1; seed <= 20; seed++) expect(starters(game(seed))[0]!.battle.length).toBe(2); // D-0331: the 4★ starter has two
  });
  it('ability mods: at most 5, at most one conversion, never to the ability\'s own type', () => {
    for (const m of ms) for (const b of m.battle) {
      expect(b.mods.length).toBeLessThanOrEqual(5);
      expect(b.mods.filter(x => x.mod === 'to').length).toBeLessThanOrEqual(1);
      expect(new Set(b.mods.map(x => x.mod + (x.type ?? ''))).size).toBe(b.mods.length);
    }
  });
  it('the merc star tilts skill stars up', () => {
    const lo = many(300, 1).flatMap(m => Object.values(m.skills).map(v => v!.star).filter(x => x > 1));
    const s = game(5), hi = Array.from({ length: 300 }, () => newMerc(s, { star: 4 })).flatMap(m => Object.values(m.skills).map(v => v!.star).filter(x => x > 1));
    const avg = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(avg(hi)).toBeGreaterThan(avg(lo) + 0.5);
  });
  it('M11: attributes roll 5–15; only traits and injuries shift them', () => {
    for (const m of ms) for (const v of Object.values(m.attrs)) { expect(v).toBeGreaterThanOrEqual(5); expect(v).toBeLessThanOrEqual(15); }
    const m = { ...ms[0]!, traits: [] as Merc['traits'] };
    expect(attr(m, 'STR')).toBe(m.attrs.STR);
    const hurt = { ...m, injuries: [{ name: 'Broken Arm', attr: 'STR' as const, wp: 0, week: 1 }] };
    expect(attr(hurt, 'STR')).toBe(m.attrs.STR - 4);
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
    for (const inj of m.injuries) expect(attr(m, inj.attr)).toBeLessThanOrEqual(attr({ ...m, injuries: [] }, inj.attr) - 4);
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
  it('M17: a recruit is hired only into a free room, a Stranger from a captive ticket kept (as a thrall) only into a free cell', () => {
    let s = onScreen(game(), 'unknowns');
    s.roster.tickets.push(newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'captive', 1, 1, 'quest'));
    s = by(s, 'rvall').s;
    expect(s.roster.met).toHaveLength(2);
    const rec = s.roster.met.find(m => !m.thrall)!;
    expect(listed(s, { t: 'keep' })).toBe(false); // no Captive Quarters yet
    s.base.buildings.Dormitory!.rooms = s.base.buildings.Dormitory!.rooms.slice(0, 3); // full: 3 mercs, 3 rooms
    expect(listed(s, { t: 'hire' })).toBe(false);
    expect(step(s, { t: 'hire', unit: rec.id }).events[0]!.t).toBe('error');
    s.base.buildings.Dormitory!.rooms.push({ variant: 0, occupant: null });
    s.base.buildings['Captive Quarters'] = makeBuilding('Captive Quarters', 9);
    const hireId = choices(s).find(c => c.cmd.t === 'hire')!.id;
    s = by(s, hireId).s;
    expect(s.roster.mercs.map(m => m.id)).toContain(rec.id);
    expect(s.base.buildings.Dormitory!.rooms.some(r => r.occupant === rec.id)).toBe(true);
    s = by(s, choices(s).find(c => c.cmd.t === 'keep')!.id).s;
    expect(s.roster.thralls).toHaveLength(1);
    expect(s.base.buildings['Captive Quarters']!.rooms.some(r => r.occupant === s.roster.thralls[0]!.id)).toBe(true);
    expect(s.tally).toMatchObject({ hire: 1, keep: 1 });
  });
  it('M19/M20: a thrall is never on a squad choice; it levels only on the click, gated by Terror', () => {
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
  it('thralls draw no wage; mercs pay wages into debt', () => {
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
    const q = P.morale.basketQ;
    expect(100 - s.stock.vegetables!).toBeCloseTo(q * (1 + 1.25 + 0.75));
    expect(b.needs.Food).toBeCloseTo(a.needs.Food!);
    expect(c.needs.Food).toBeCloseTo(a.needs.Food!);
  });
});

describe('mercs.md checklist: relics', () => {
  const s = game(7);
  const rs = Array.from({ length: 300 }, (_, i) => newRelic(s, 1 + (i % 9) * 0.5, 1 + (i % 20), 'x'));
  it('M22/M23/M24: Type, star, static level, Craftsmanship; ≤1 quality a group; quality stars under the level cap; no battle skill', () => {
    for (const r of rs) {
      expect(r.type).toBeTruthy(); expect(r.craftsmanship).toBeGreaterThanOrEqual(1);
      expect(r.qualities.length).toBeGreaterThanOrEqual(1); expect(r.qualities.length).toBeLessThanOrEqual(3);
      expect(new Set(r.qualities.map(q => q.group)).size).toBe(r.qualities.length);
      for (const q of r.qualities) {
        expect(q.star).toBeLessThanOrEqual(levelStarCap(r.level));
        if (q.group === 'Skill') { expect(RELIC_SKILLS).toContain(q.value); expect((BATTLE_SKILLS as readonly string[]).includes(q.value)).toBe(false); }
      }
      if (r.type === 'Tool') expect(r.subtype).toBeNull();
    }
    expect(levelStarCap(12)).toBe(3);
    expect(levelStarCap(5)).toBe(1);
    expect(levelStarCap(20)).toBe(5);
  });
  it('M26: a slot\'s score counts Craftsmanship plus every wanted quality\'s stars (and Type/subtype matches)', () => {
    const r = { ...rs[0]!, craftsmanship: 2, type: 'Decor' as const, subtype: 'Statue', qualities: [{ group: 'Style' as const, value: 'Gothic', star: 1.5 }, { group: 'Skill' as const, value: 'Lore', star: 1 }] };
    expect(slotScore(r, [])).toBe(2);
    expect(slotScore(r, [{ group: 'Style', value: 'Gothic' }, { group: 'Skill', value: 'Doctor' }])).toBe(3.5);
    expect(slotScore(r, [{ group: 'Type', value: 'Decor' }, { group: 'Subtype', value: 'Statue' }, { group: 'Skill', value: 'Lore' }])).toBe(2 + 2 * P.roster.relicMatch + 1);
  });
  it('M21/L17: relics, thralls, materials and non-recruit Unknowns sell any time, even in debt; recruit Strangers never', () => {
    const t = game();
    t.gold = -50;
    t.roster.relics.push(newRelic(t, 2, 5, 'x'));
    t.roster.thralls.push(newMerc(t, { thrall: true }));
    t.roster.materials.push(newMaterial(t, 2, 5, 'x'));
    t.roster.tickets.push(newTicket(t, 'relic', 1, 1, 'quest'), newTicket(t, 'recruit', 1, 1, 'inn'));
    const sell = sellables(t);
    expect(sell.map(x => x.kind).sort()).toEqual(['material', 'relic', 'thrall', 'ticket']);
    for (const x of sell) expect(sellThing(t, x.kind, x.id, [])).toBe(true);
    expect(t.gold).toBe(-50 + sell.reduce((a, x) => a + x.price, 0));
    expect(t.roster.tickets.map(x => x.kind)).toEqual(['recruit']);
    expect(sellThing(t, 'ticket', t.roster.tickets[0]!.id, [])).toBe(false);
  });
  it('balance.md sell floor: a revealed thrall sells at P.quest.thrallSell.mult × R(its star, the Unknown\'s level), rising with its own level', async () => {
    const { thrallPrice, unknownValue } = await import('../src/engine/roster');
    let s = onScreen(game(), 'unknowns');
    const tk = newTicket(s, 'captive', 1, 10, 'quest');
    s.roster.tickets.push(tk);
    s = by(s, `rv${tk.id.replace(/^\D+/, '')}`).s;
    const c = s.roster.met[0]!;
    expect(c.dropLevel).toBe(10);
    expect(sellables(s).find(x => x.id === c.id)!.price).toBe(Math.round(P.quest.thrallSell.mult * unknownValue(c.star, 10)));
    expect(thrallPrice({ ...c, level: 5 })).toBe(Math.round(P.quest.thrallSell.mult * unknownValue(c.star, 10) * (1 + P.quest.thrallSell.perLevel * 4)));
  });
});

describe('quests.md checklist: tickets and the reveal', () => {
  it('Q18: every Unknown has a kind, star, level and text, and the text never says "ticket"', () => {
    const s = game();
    for (const k of ['recruit', 'captive', 'relic', 'material'] as const) {
      const t = newTicket(s, k, 1.5, 4, 'quest');
      expect(t).toMatchObject({ kind: k, star: 1.5, level: 4 });
      expect(t.text.toLowerCase()).not.toContain('ticket');
    }
    // D-0304: the reveal never contradicts the line: a Stranger's fallback words never name a thing, an item's never a person
    const words = (kinds: readonly ('recruit' | 'captive' | 'relic' | 'material')[]): Set<string> =>
      new Set(Array.from({ length: 60 }, (_, i) => newTicket(s, kinds[i % kinds.length]!, 1, 1, 'quest').text.split(': ')[1]!));
    const people = words(['recruit', 'captive']), things = words(['relic', 'material']);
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
    const ts = [newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'captive', 1, 1, 'quest'), newTicket(s, 'relic', 2, 9, 'quest'), newTicket(s, 'material', 3, 12, 'market')];
    s.roster.tickets.push(...ts);
    const r = by(s, 'rvall');
    s = r.s;
    expect(s.week).toBe(1); expect(s.phase).toBe('plan');
    expect(s.roster.tickets).toHaveLength(0);
    expect(r.ev.filter(e => e.t === 'reveal')).toHaveLength(4);
    expect(s.roster.met.map(m => m.thrall).sort()).toEqual([false, true]);
    expect(s.roster.met.every(m => m.star >= 1)).toBe(true);
    expect(s.roster.relics[0]!.star).toBeGreaterThanOrEqual(2);
    expect(s.roster.relics[0]!.level).toBe(9);
    expect(s.roster.materials[0]!.star).toBeGreaterThanOrEqual(3);
    expect(s.tally.identify).toBe(2);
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

describe('quests.md checklist: gear and forging', () => {
  const s0 = game(3);
  const mats = Array.from({ length: 300 }, (_, i) => newMaterial(s0, 1 + (i % 9) * 0.5, 1 + (i % 20), 'x'));
  it('Q26: every identified material has at least 1 mod, each under the level cap', () => {
    for (const g of mats) {
      expect(g.mods.length).toBeGreaterThanOrEqual(1);
      expect(g.forged).toBe(false);
      for (const x of g.mods) expect(x.star).toBeLessThanOrEqual(levelStarCap(g.level));
    }
  });
  it('Q24: forging needs a built Smithy and gold (not in debt), no worker; it binds the kit to the merc (M15)', () => {
    let s = game();
    const m = s.roster.mercs[0]!, g = newMaterial(s, 2, 5, 'x');
    s.roster.materials.push(g);
    s = onMerc(s, m.id);
    expect(listed(s, { t: 'forge' })).toBe(false); // no Smithy
    s.base.buildings.Smithy = makeBuilding('Smithy', 9);
    s.gold = forgeCost(g) - 1;
    expect(listed(s, { t: 'forge' })).toBe(false); // short of gold
    s.gold = forgeCost(g) + 10;
    s = by(s, `forge${g.id.replace(/^\D+/, '')}`).s;
    const kit = s.roster.mercs[0]!.gear.locker[0]!;
    expect(kit).toMatchObject({ id: g.id, forged: true, owner: m.id });
    expect(s.roster.mercs[0]!.gear.worn).toBe(g.id);
    expect(s.gold).toBe(10);
    expect(s.roster.materials).toHaveLength(0);
    expect(s.tally.forge).toBe(1);
    expect(sellables(s).some(x => x.id === g.id)).toBe(false); // Q27: forged gear never sells
  });
  it('Q25/M16: a forge rolls exactly one outcome, never destroys the piece, never past 5★; the +½★ may pass the level cap', () => {
    const outcomes: Record<string, number> = {};
    let passedCap = false;
    for (let seed = 1; seed <= 300; seed++) {
      let s = game(seed);
      const m = s.roster.mercs[0]!, g = newMaterial(s, 5, 1, 'x'); // level 1: mods capped at 1★
      s.roster.materials.push(g);
      s.base.buildings.Smithy = makeBuilding('Smithy', 9);
      s.gold = 1000;
      s = onMerc(s, m.id);
      const r = by(s, `forge${g.id.replace(/^\D+/, '')}`);
      const forged = r.ev.filter(e => e.t === 'forge');
      expect(forged).toHaveLength(1);
      const o = (forged[0] as { outcome: string }).outcome;
      outcomes[o] = (outcomes[o] ?? 0) + 1;
      const kit = r.s.roster.mercs[0]!.gear.locker[0]!;
      expect(kit.mods.length).toBeGreaterThanOrEqual(g.mods.length);
      for (const x of kit.mods) { expect(x.star).toBeLessThanOrEqual(5); expect(x.star).toBeGreaterThanOrEqual(1); }
      if (kit.mods.some(x => x.star > levelStarCap(1))) passedCap = true;
    }
    expect(Object.keys(outcomes).sort()).toEqual(['addMod', 'asIs', 'down', 'up']);
    expect(outcomes.asIs!).toBeGreaterThan(150);
    expect(passedCap).toBe(true);
  });
  it('M15: one kit worn, a locker of 4; a full locker blocks forging until a spare is scrapped; wear swaps', () => {
    let s = game();
    const m = s.roster.mercs[0]!;
    s.base.buildings.Smithy = makeBuilding('Smithy', 9);
    s.gold = 10000;
    for (let i = 0; i < 5; i++) s.roster.materials.push(newMaterial(s, 1, 1, 'x'));
    s = onMerc(s, m.id);
    for (let i = 0; i < 4; i++) s = by(s, `forge${s.roster.materials[0]!.id.replace(/^\D+/, '')}`).s;
    expect(s.roster.mercs[0]!.gear.locker).toHaveLength(4);
    expect(listed(s, { t: 'forge' })).toBe(false);
    s = by(s, `wear${s.roster.mercs[0]!.gear.locker[1]!.id.replace(/^\D+/, '')}`).s;
    expect(s.roster.mercs[0]!.gear.worn).toBe(s.roster.mercs[0]!.gear.locker[1]!.id);
    s = by(s, `scrap${s.roster.mercs[0]!.gear.locker[0]!.id.replace(/^\D+/, '')}`).s;
    expect(s.roster.mercs[0]!.gear.locker).toHaveLength(3);
    expect(listed(s, { t: 'forge' })).toBe(true);
  });
});

describe('the roster in a played game', () => {
  it('every roster choice on every screen is accepted (unknowns, merc, roster) and the state stays plain JSON', () => {
    let s = onScreen(game(4), 'unknowns');
    s.base.buildings.Smithy = makeBuilding('Smithy', 9);
    s.base.buildings['Captive Quarters'] = makeBuilding('Captive Quarters', 10);
    s.gold = 500;
    for (const k of ['recruit', 'captive', 'relic', 'material', 'material'] as const) s.roster.tickets.push(newTicket(s, k, 1, 6, 'quest'));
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
  it('Q28/Q29/Q30: the stall sells every Unknown kind and goods; the full stall needs a Trader; a bought Unknown costs more than it sells for', async () => {
    const { restockMarket, buyWare, canBuyWare } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = makeBuilding('Market', 9);
    const kinds = new Set<string>();
    for (let i = 0; i < 30; i++) for (const w of restockMarket(s)) kinds.add(w.kind === 'goods' ? 'goods' : w.ticket!.kind);
    expect([...kinds].sort()).toEqual(['captive', 'goods', 'material', 'recruit', 'relic']);
    s.quest.market = restockMarket(s);
    expect(s.quest.market[0]!.ticket).toMatchObject({ kind: 'recruit', star: 1 }); // the plain 1★ recruit always in stock
    s.gold = 1e6;
    const w = s.quest.market.find(x => x.kind === 'ticket' && x.needsTrader)!; // a premium ticket at least (D-0329)
    expect(canBuyWare(s, w)).toBe(false); // no Trader
    s.base.buildings.Market!.jobs[0]!.workers = [s.roster.mercs[0]!.id];
    expect(buyWare(s, w.id, [])).toBe(true);
    expect(s.roster.tickets.map(t => t.id)).toContain(w.ticket!.id);
    expect(s.tally).toMatchObject({ unknown: 1, buy: 1 });
    const sale = sellables(s).find(x => x.id === w.ticket!.id);
    if (w.ticket!.kind === 'recruit') expect(sale).toBeUndefined(); // Q30: recruit Strangers never sell
    else expect(sale!.price).toBeLessThan(w.price);
    s.gold = -1;
    expect(canBuyWare(s, s.quest.market.find(x => !x.sold)!)).toBe(false); // in debt: no buying
  });
  it('E-0039 r4 (ruling e): the stall always stocks wood first and every tier-1 good; its tier adds build materials and depth', async () => {
    const { restockMarket } = await import('../src/engine/roster');
    const { GOODS, LEDGER } = await import('../src/engine/data');
    const s = game();
    s.base.buildings.Market = makeBuilding('Market', 9);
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
    s.base.buildings.Market = makeBuilding('Market', 9);
    const mean = (): number => { const t = Array.from({ length: 60 }, () => restockMarket(s).slice(1)).flat().filter(w => w.ticket && !w.premium); return t.reduce((a, w) => a + w.ticket!.star, 0) / t.length; }; // slice(1): skip the plain 1★ recruit
    s.base.output.Market = 1; const lo = mean();
    s.base.output.Market = 5; const hi = mean();
    expect(hi).toBeGreaterThan(lo);
    for (const w of restockMarket(s)) if (w.ticket && !w.premium) expect(w.price).toBe(Math.round(P.quest.marketMarkup * ticketValue(w.ticket)));
  });
  it('D-0329: without a Trader the small stock sells (2 wares, the 1★ recruit, tier-1 standing goods at the smallest bundle); a Trader opens the rest', async () => {
    const { restockMarket, buyWare, canBuyWare, wareOffer } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = makeBuilding('Market', 9);
    s.base.buildings.Market.tier = 3;
    s.quest.market = restockMarket(s);
    s.gold = 1e6;
    const open = s.quest.market.filter(w => canBuyWare(s, w));
    expect(open.filter(w => w.needsTrader)).toEqual([]);
    expect(open[0]).toBe(s.quest.market[0]); // the plain 1★ recruit
    expect(s.quest.market.slice(-P.roster.premiumPerTier * 3).every(w => w.premium && w.needsTrader)).toBe(true);
    // the week's wares: the first P.roster.marketSmallWares sell without a Trader, the rest need one
    // the standing goods (the tier's bundle, 12 at Market T3): tier 1 sells without a Trader, higher tiers (planks, stone) need one
    const { GOODS } = await import('../src/engine/data');
    const standing = s.quest.market.filter(w => w.kind === 'goods' && w.qty === P.roster.marketStandingQty[2]);
    const low = (w: (typeof standing)[number]): boolean => (GOODS[w.good!]?.tier ?? 1) <= P.roster.marketSmallGoodTier;
    expect(standing.filter(low).length).toBeGreaterThan(0);
    expect(standing.filter(w => !low(w)).length).toBeGreaterThan(0);
    expect(standing.every(w => w.needsTrader === !low(w))).toBe(true);
    expect(s.quest.market.filter(w => !w.premium && w.needsTrader && !standing.includes(w)).length).toBe(P.start.marketWares - P.roster.marketSmallWares);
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
  it('D-0329: premium tickets, 1 per Market tier, priced above the usual markup, better than the week\'s wares', async () => {
    const { restockMarket } = await import('../src/engine/roster');
    const s = game();
    s.base.buildings.Market = makeBuilding('Market', 9);
    s.roster.mercs[0]!.level = 9; s.roster.mercs[1]!.level = 3;
    const top = Math.max(...s.roster.mercs.map(m => m.level));
    const prem: number[] = [], wares: number[] = [];
    for (const tier of [1, 2, 3, 4]) {
      s.base.buildings.Market.tier = tier as 1 | 2 | 3 | 4;
      for (let i = 0; i < 40; i++) for (const w of restockMarket(s).slice(1)) if (w.ticket) (w.premium ? prem : wares).push(w.ticket.star);
      const st = restockMarket(s), p = st.filter(w => w.premium);
      expect(p.length).toBe(P.roster.premiumPerTier * tier);
      for (const w of p) {
        expect(w.ticket!.level).toBe(top); // the roster's top level (the wares: its median)
        expect(w.ticket!.star).toBeGreaterThanOrEqual(1 + P.roster.premiumStarUp); // never the plain 1★ (exit check)
        expect(w.price).toBe(Math.round(P.quest.premiumMarkup * ticketValue(w.ticket!)));
        expect(w.price).toBeGreaterThan(P.quest.marketMarkup * ticketValue(w.ticket!));
      }
      for (const w of st) if (w.ticket && !w.premium && w !== st[0]) expect(w.ticket.level).toBeLessThan(top);
    }
    const mean = (xs: number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;
    expect(mean(prem)).toBeGreaterThan(mean(wares) + P.roster.premiumStarUp); // floor star P.roster.premiumRows rows up, plus P.roster.premiumStarUp
  });
});

describe('mercs.md checklist: art (D-0327)', () => {
  const unit = (race: string, gender: string, skills: Merc['skills']): Pick<Merc, 'skills' | 'traits'> =>
    ({ traits: [{ kind: 'race', name: race }, { kind: 'gender', name: gender }], skills });
  const st = (star: number) => ({ star, level: 1, xp: 0 });
  it('M27: the sheet of race, gender and highest-star skill, battle and work alike', () => {
    expect(artKey(unit('orc', 'woman', { Nature: st(1), Cooking: st(2), 'Two-handed': st(3) }))).toBe('orc-woman/two-handed');
    expect(artKey(unit('elf', 'man', { Nature: st(1), 'Animal Handling': st(3.5), Shooting: st(2) }))).toBe('elf-man/animal-handling');
    expect(artKey(unit('catfolk', 'woman', { 'Weapon and Shield': st(2) }))).toBe('catkin-woman/weapon-and-shield'); // the folder name
  });
  it('M27: ties go to the skill listed first in the game skill order', () => {
    expect(topSkill({ skills: { Cooking: st(2), Polearm: st(2), 'Two-handed': st(2) } })).toBe('Two-handed');
    expect(topSkill({ skills: { Nature: st(1), Athletics: st(1), Mining: st(1) } })).toBe('Nature');
    expect(topSkill({ skills: { Alchemy: st(2.5), Cooking: st(2.5), Mining: st(1) } })).toBe('Cooking');
  });
  it('M27: a thrall uses its own sheet; a unit with no skills known has none', () => {
    const cap = many(20, 2, true);
    for (const c of cap) expect(artKey(c)).toMatch(/^(human|elf|wolfkin|catkin|dragonkin|orc)-(man|woman)\/[a-z0-9-]+$/);
    expect(artKey(unit('human', 'man', {}))).toBeNull();
  });
  it('M27 (D-0333): Berserk has its art row: a Berserk-topped unit shows its Berserk sheet', () => {
    expect(artKey(unit('wolfkin', 'man', { Nature: st(1), Cooking: st(2), Berserk: st(3) }))).toBe('wolfkin-man/berserk');
    expect(artKey(unit('orc', 'woman', { Nature: st(1), Athletics: st(1), Berserk: st(2) }))).toBe('orc-woman/berserk');
  });
  it('M27: every rolled unit names a sheet that ships', () => {
    for (const m of [...many(60), ...many(30, 1, true), ...starters(game(3))]) {
      expect(existsSync(`public/img/units/${artKey(m)}-splash.webp`), artKey(m)!).toBe(true);
    }
  });
});


describe('D-0331: one 4★ starter; weak abilities fill every merc to two', () => {
  it('every merc, thrall and starter has exactly 2 abilities; its weak ones differ, come from their deal of three, and sit on its top non-battle skills', () => {
    for (const m of [...many(200), ...many(60, 1, true), ...starters(game(3)), ...game(4).roster.mercs]) {
      expect(m.battle.length + m.weak.length, m.id).toBe(P.roster.abilities);
      expect(new Set(m.weak.map(w => w.ability)).size).toBe(m.weak.length);
      const bases = weakBases(m, m.weak.length);
      for (const [i, w] of m.weak.entries()) {
        expect(isWorkSkill(w.base)).toBe(true);
        expect(w.base).toBe(bases[i]);
        expect(w.deal).toHaveLength(3);
        expect(w.deal).toContain(w.ability);
        expect(w.name).toBe(ABILITIES[w.ability]!.name); // AI off: the generic name stands
      }
      // no non-battle skill outranks a base by star
      const top = Math.max(...Object.entries(m.skills).filter(([k]) => isWorkSkill(k)).map(([, v]) => v!.star));
      if (m.weak[0]) expect(m.skills[m.weak[0].base]!.star).toBe(top);
    }
  });
  it('bases: highest star first, then the higher trained level, then the skill list\'s order', () => {
    const m = many(1)[0]!;
    m.skills = { Nature: { star: 1, level: 1, xp: 0 }, Athletics: { star: 1, level: 3, xp: 0 }, Mining: { star: 1, level: 1, xp: 0 }, Lore: { star: 2.5, level: 1, xp: 0 }, Polearm: { star: 5, level: 9, xp: 0 } };
    expect(weakBases(m, 2)).toEqual(['Lore', 'Athletics']);
    m.skills.Athletics!.level = 1;
    expect(weakBases(m, 2)).toEqual(['Lore', 'Nature']);
  });
  it('a weak ability fights at its base skill\'s effective level (gear decimals in), and a fight trains the base skill', () => {
    const s = game(6), m = newMerc(s, { battle: 1 }), w = m.weak[0]!;
    s.roster.mercs.push(m);
    m.level = 6; m.moraleLevel = 6; m.skills[w.base]!.level = 4;
    const a = SKILL_ATTR[w.base];
    m.attrs[a] += 10 - attr(m, a); // the base skill's attribute at 10 (D-0332's factor, tested in fight.test.ts)
    const at = (): number => fightMerc(s, m, maxHp(m)).abilities.find(a => a.weak && a.skill === w.base)!.level;
    expect(at()).toBe(skillLevel(m, w.base));
    expect(at()).toBe(4);
    const kit = { id: 'gk', name: 'kit', star: 2, level: 10, mods: [{ skill: w.base, star: 2 }], forged: true, owner: m.id, flavor: '' };
    m.gear = { worn: 'gk', locker: [kit] };
    expect(at()).toBeCloseTo(4 + 2 * P.gear.modPerStar, 6);
  });
  it('a new game\'s first merc is a 4★ with two battle skills; the other two are 1★ and roll their battle count like any recruit', () => {
    const others: number[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      const [a, b, c] = game(seed).roster.mercs;
      expect(a!.star).toBe(P.start.founderStar);
      expect(a!.battle.length).toBe(P.start.founderBattle);
      expect(a!.weak).toEqual([]);
      expect([b!.star, c!.star]).toEqual([P.start.starterStar, P.start.starterStar]);
      others.push(b!.battle.length, c!.battle.length);
    }
    expect(others).toContain(0);
    expect(others).toContain(2);
  });
  it('an older save gets its weak abilities on load (the engine\'s pick, no draw from the game\'s rng); a current save is left as it is', () => {
    const s = game(8);
    expect(upgradeSave(s)).toBe(s);
    const old = JSON.parse(JSON.stringify(s)) as GameState;
    for (const m of old.roster.mercs) delete (m as Partial<Merc>).weak;
    const up = upgradeSave(old);
    expect(up.rng).toEqual(s.rng);
    for (const m of up.roster.mercs) {
      expect(m.battle.length + m.weak.length).toBe(2);
      expect(m.weak.map(w => w.base)).toEqual(weakBases(m, m.weak.length));
    }
    expect(upgradeSave(old).roster.mercs.map(m => m.weak)).toEqual(up.roster.mercs.map(m => m.weak)); // the same fill every load
    expect(choices(up).length).toBeGreaterThan(0);
  });
});

describe('D-0334: INT raises non-battle skills 1% a point, not merc XP', () => {
  it('a non-battle skill works at × (1 + 1% a point of INT from 10) on top of its own attribute; a battle skill is untouched', () => {
    const s = game(), m = s.roster.mercs[0]!;
    m.traits = m.traits.filter(t => t.kind !== 'race' && !TRAIT_ATTRS[t.name]); m.injuries = [];
    for (const k of Object.keys(m.attrs) as (keyof typeof m.attrs)[]) m.attrs[k] = 10;
    m.level = 8; m.moraleLevel = 20; m.gear = { worn: null, locker: [] };
    m.skills.Mining = { star: 1, level: 5, xp: 0 };
    m.skills.Polearm = { star: 2, level: 5, xp: 0 };
    expect(effLevel(m, 'Mining')).toBeCloseTo(5, 6);
    m.attrs.INT = 14;
    expect(effLevel(m, 'Mining')).toBeCloseTo(5 * (1 + 4 * P.roster.intSkill), 6);
    expect(effLevel(m, 'Polearm')).toBeCloseTo(5, 6);
    m.attrs.STR = 12; // Mining's own attribute (D-0325) and INT's 1% multiply
    expect(effLevel(m, 'Mining')).toBeCloseTo(5 * 1.1 * (1 + 4 * P.roster.intSkill), 6);
    expect(effLevelText(m, 'Mining')).toBe('5 (5.7 with STR 12, INT 14)');
    m.attrs.INT = 7;
    expect(effLevel(m, 'Mining')).toBeCloseTo(5 * 1.1 * (1 - 3 * P.roster.intSkill), 6);
  });
  it('merc XP does not read INT', () => {
    const s = game(), [a, b] = s.roster.mercs as [Merc, Merc];
    a.attrs.INT = 4; b.attrs.INT = 17;
    weeklyXp(s, [
      { unit: a.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} },
      { unit: b.id, building: 'Farm', job: 'Farmer', wp: 1, made: {} },
    ], false, []);
    expect(a.xp).toBe(P.roster.workXp);
    expect(b.xp).toBe(P.roster.workXp);
  });
});
