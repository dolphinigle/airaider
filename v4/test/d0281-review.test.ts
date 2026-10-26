// D-0281 review fixes: area Stun is VERY rare, old saves' card ids resolve, a Stealth kit hides before it ambushes, the out-of-position
// payback, the AI's reach words, a random card's preview.
import { describe, expect, it } from 'vitest';
import '../src/engine/index';
import { ABILITIES, ABILITY_RENAMED, SKILL_ABILITIES, ability, abilityId } from '../src/engine/data/abilities';
import { abilityValue } from '../src/engine/balance/value';
import { hidesYou, mercKit, needsHide, pickFromDeal, rollSkillDeal } from '../src/engine/data/mercgen';
import { fixAbilityPicks } from '../src/engine/text/ai';
import { plainAbility } from '../src/engine/text/plain-ability';
import { mercChoices } from '../src/engine/fight/choices';
import { seedRng } from '../src/engine/rng';
import { foe, merc, setup, stats } from './fixtures/units';

describe('Stun on several foes (D-0281: "VERY rare", two foes ≈ 200)', () => {
  it('is priced 100 a foe with no area share, and only the once-a-quest cards carry it', () => {
    const area = Object.values(ABILITIES).filter(a => a.target.side === 'foe' && (a.target.area === 'all' || a.target.area === 'pair') && a.effects.some(e => e.k === 'token' && e.token === 'stun'));
    expect(area.map(a => a.id).sort()).toEqual(['Ancient Blood|Stunning Roar', 'Two-handed|Stunning Cleave']);
    for (const a of area) {
      expect(a.cost?.usesQuest).toBe(1);
      expect(abilityValue(a).valueLines.find(l => l.what.startsWith('stun on'))!.pts).toBe(200);
    }
  });
});

describe('old saves: renamed or cut card ids (D-0281)', () => {
  it('every old id maps to a card of the same skill that exists', () => {
    for (const [o, n] of Object.entries(ABILITY_RENAMED)) {
      expect(ABILITIES[o], o).toBeUndefined();
      expect(ABILITIES[n], n).toBeDefined();
      expect(o.split('|')[0]).toBe(n.split('|')[0]);
    }
  });
  it('ability() reads an old id as its successor; a kit holding both keeps one', () => {
    expect(ability('Doctor|Heal Ally').id).toBe('Doctor|Patch Up Ally');
    expect(abilityId('Polearm|Advancing Lunge')).toBe('Polearm|Advancing Thrust');
    const kit = mercKit([{ name: 'Doctor', star: 1, from: 1, abilities: [{ id: 'Doctor|Heal Ally', at: 0, mods: [] }, { id: 'Doctor|Patch Up Ally', at: 0, mods: [] }] }] as never,
      null, { Doctor: { level: 3, attrs: ['INT'] } }, stats(), 1);
    expect(kit.abilities.map(a => a.id)).toEqual(['Doctor|Patch Up Ally']);
  });
});

describe('a Stealth kit hides before it ambushes (D-0281: ambushes are usable only from Stealth)', () => {
  const ok = (ids: string[]): boolean => ids.every((id, i) => !needsHide(id) || ids.slice(0, i).some(hidesYou));
  it("the engine's pick never unlocks an ambush before a card that hides you", () => {
    for (let s = 1; s <= 150; s++) {
      const dl = rollSkillDeal(seedRng(s), 'Stealth', 2);
      expect(ok(pickFromDeal(seedRng(s + 7), 'Stealth', 2, dl).map(p => p.id)), `seed ${s}`).toBe(true);
    }
  });
  it("the AI's picks are fixed the same way, and a front merc's first card is never an ambush", () => {
    for (let s = 1; s <= 150; s++) {
      const dl = rollSkillDeal(seedRng(s), 'Stealth', 2);
      const deal = dl.map(d => ({ id: d.id, base: ability(d.id).name, line: '', take: d.take, offer: d.offer }));
      const ambushFirst = [...deal].sort((a, b) => Number(needsHide(b.id)) - Number(needsHide(a.id))).slice(0, 6).map(d => ({ move: d.base, mods: [], name: null }));
      for (const front of [false, true]) {
        const { picks } = fixAbilityPicks({ kind: 'abilities', core: 'Stealth', deal, known: [], taken: [] } as never, { picks: ambushFirst }, seedRng(s + 1000), [], [], undefined, front);
        const ids = picks.map(p => p.id);
        expect(ok(ids), `seed ${s} front ${front}: ${ids.join(', ')}`).toBe(true);
        if (front) expect(ability(ids[0]!).cost?.only).toBeUndefined();
      }
    }
  });
});

describe('out of position (D-0281, priced by Claude: D-0282)', () => {
  const oop = (id: string): number => abilityValue(ability(id)).budgetLines.find(l => l.what.includes('out of position'))?.pts ?? 0;
  it("a 1-rank step into the skill's home ranks pays nothing; out of them 20; 2 ranks 27; to the far end of the line 60", () => {
    expect(oop('Shooting|Shot and Fall Back')).toBe(0);
    expect(oop('Weapon and Shield|Shield Bash and Step In')).toBe(0);
    expect(oop('Unarmed|Punch and Fall Back')).toBe(20);
    expect(oop('Single Weapon|Charging Lunge')).toBe(27);
    expect(oop('Unarmed|Final Punch')).toBe(60);
    expect(oop('Beast Blood|Pounce')).toBe(20); // from rank 2 the 2-rank leap moves 1: priced by the ranks it really moves
  });
});

describe("the AI's plain line says how a hit lands", () => {
  it('a ranged weapon is ranged from anywhere; a forward step from behind is a lunge', () => {
    expect(plainAbility(ability('Throwing|Heavy Throw and Leap Back'))).toContain('ranged hit');
    expect(plainAbility(ability('Single Weapon|Charging Lunge'))).toContain('lunging hit');
    expect(plainAbility(ability('Stealth|Lunge from Hiding'))).toContain('lunging hit');
    expect(plainAbility(ability('Fire|Fire Dart'))).toContain('ranged fire hit');
  });
});

describe('a random card previews every foe it may roll', () => {
  it('lists the foes and says it picks one at random', () => {
    const ab = ability('Shooting|Random Shot');
    const m = merc('m', { abilities: [ab] });
    const { c } = setup([merc('a'), merc('b'), m], [foe('f'), foe('g'), foe('h')]);
    c.f.acting = m.id;
    const ch = mercChoices(c, m).find(x => x.group === ab.name)!;
    expect(ch.preview!.targets!.sort()).toEqual(['f', 'g', 'h']);
    expect(ch.preview!.note).toContain('at random');
  });
});

describe('card hygiene', () => {
  it('no card name repeats across skills', () => {
    const seen = new Map<string, string>();
    for (const [skill, ids] of Object.entries(SKILL_ABILITIES)) for (const id of ids) {
      const n = ABILITIES[id]!.name;
      expect(seen.get(n), `${n}: ${seen.get(n)} and ${skill}`).toBeUndefined();
      seen.set(n, skill);
    }
  });
});
