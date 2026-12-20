// D-1103 point 1019 (the designer: "merc ability is based off their MAIN skill (the skill their image is based on), instead of the highest
// combat skill (if any). the main skill should be marked too, and cannot be changed. the item that increases the merc "combat" skill is
// chagned to increasing their MAIN skill instead"; a work main skill keeps the -50% improvised cut).
import { describe, expect, it } from 'vitest';
import { P, choices, fightMerc, newGame, step } from '../src/engine';
import { RACE_ATTRS, SKILL_ATTR, isBattleSkill, type Race, type SkillName } from '../src/engine/data';
import { makeBuilding } from '../src/engine/base';
import { giveItem, itemKey, itemTargets } from '../src/engine/inventory';
import { artKey, attackOf, mainSkill, newMerc, topSkill } from '../src/engine/roster';
import type { GameState, Item, Merc } from '../src/engine/types';

const recruits = (n: number): Merc[] => { const s = newGame({ seed: 11 }); return Array.from({ length: n }, () => newMerc(s)); };

function useOn(s: GameState, m: Merc, it: Item): Merc {
  const t0 = structuredClone(s);
  giveItem(t0, it);
  const key = itemKey(it), t = { ...t0, screen: { name: 'inventory' as const, id: key, from: 'base' as const } };
  const tg = itemTargets(t, key).find(x => x.ok && x.target.unit === m.id)!;
  expect(tg).toBeTruthy();
  const c = choices(t).find(x => x.cmd.t === 'useItem' && (x.cmd as { unit?: string }).unit === m.id && (x.cmd as { skill?: string }).skill === tg.target.skill)!;
  return step(t, c.cmd).state.roster.mercs.find(x => x.id === m.id)!;
}

describe('the main skill (D-1103 point 1019)', () => {
  it('is the art\'s skill when made, and the attack is built on it', () => {
    const ms = recruits(400);
    let workMainWithCombat = 0, attrTies = 0;
    for (const m of ms) {
      expect(m.skills[m.main!]!.star).toBe(m.skills[topSkill(m)!]!.star); // D-1103 point 1200: one of the skills tied at the top star
      expect(mainSkill(m)).toBe(m.main);
      const f = fightMerc(newGame({ seed: 1 }), m, 10);
      if (isBattleSkill(m.main!)) {
        expect(m.battle[0]?.skill).toBe(m.main);
        expect(f.improvised).toBeFalsy();
      } else {
        expect(m.battle).toHaveLength(0);
        expect(f.improvised).toBe(true); // a work main skill keeps the improvised cut
        expect(f.skill).toBe(m.main);
        if ((['Melee', 'Ranged', 'Magic', 'Spirit'] as const).some(k => m.skills[k])) workMainWithCombat++;
      }
      expect(attackOf(m)).toBeDefined();
      // the designer 2026-12-20: among skills tied at the top star, the main skill's attribute (base + race) is the highest
      const top = m.skills[m.main!]!.star, race = m.traits.find(t => t.kind === 'race')!.name as Race, at = (k: SkillName) => m.attrs[SKILL_ATTR[k]] + (RACE_ATTRS[race]?.[SKILL_ATTR[k]] ?? 0);
      for (const k of Object.keys(m.skills) as SkillName[]) if (m.skills[k]!.star === top) { expect(at(m.main!)).toBeGreaterThanOrEqual(at(k)); if (SKILL_ATTR[k] !== SKILL_ATTR[m.main!]) attrTies++; }
    }
    expect(attrTies).toBeGreaterThan(0); // ties across attributes happened and the attribute settled them
    expect(workMainWithCombat).toBeGreaterThan(0); // the case the rule changed: a combat skill that is not main does not fight
  });
  it('a tie at the top star goes to the higher attribute (the designer 2026-12-20)', () => {
    const skills = { Melee: { star: 5, level: 1, xp: 0 }, Magic: { star: 5, level: 1, xp: 0 } };
    const attrs: Record<string, number> = { STR: 120, INT: 80, DEX: 100, CON: 100, CHA: 100 };
    for (const key of ['a', 'b', 'c', 'd']) {
      expect(topSkill({ skills }, undefined, key, a => attrs[a]!)).toBe('Melee');
      expect(topSkill({ skills }, undefined, key, a => (a === 'INT' ? 130 : attrs[a]!))).toBe('Magic');
    }
  });
  it('stays when another skill passes it; the art keeps it', () => {
    const m = recruits(40).find(x => !isBattleSkill(x.main!) && x.main !== 'Nature' && x.main !== 'Athletics')!;
    const key = artKey(m), other = m.main === 'Cooking' ? 'Mining' : 'Cooking';
    m.skills[other] = { star: 5, level: 1, xp: 0 };
    expect(mainSkill(m)).toBe(m.main);
    expect(artKey(m)).toBe(key);
  });
  it('the raise item raises the main skill; Annul never takes it', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings[P.inventory.building] = makeBuilding(P.inventory.building);
    s.screen = { name: 'base' };
    const m = s.roster.mercs[1]!, main = mainSkill(m)!;
    m.skills[main]!.star = 1.5;
    const up = useOn(s, m, { kind: 'raise', form: 'best', star: 5 });
    expect(up.skills[main]!.star).toBe(2);
    for (let i = 0; i < 6; i++) {
      const t = structuredClone(s); t.seed += i;
      const a = useOn(t, t.roster.mercs[1]!, { kind: 'annul' });
      expect(a.skills[main]).toBeDefined();
    }
  });
});
