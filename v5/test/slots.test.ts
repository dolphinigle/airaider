// D-0427 (forge.md rule 10), D-0431: Type-gated relic slots: the dealt asks (deterministic, stored, from s.rng), the gate on
// placement, the merc's equipped slot and what it does, the building slot's wants, the room move-in rule, the old-save migration
// and the auto-player.
import { describe, expect, it } from 'vitest';
import { openEquip } from './unlock-helpers';
import { aiRequests, attrTenths, choices, effLevel, maxHp, newGame, P, power, step } from '../src/engine';
import { RELIC_NODE, fitsSlot, houseUnit, makeBuilding, slotAsk, unfitText } from '../src/engine/base';
import { rollWants } from '../src/engine/base/actions';
import { dealAsk, equipEffect, newMerc, skillLevel, slotScore } from '../src/engine/roster';
import { startHp } from '../src/engine/fight';
import { pick, seedRng } from '../src/engine/rng';
import { autoPick } from '../src/cli/policy';
import type { Command, GameEvent, GameState, Relic, RelicSlotRef } from '../src/engine/types';
import type { RelicType } from '../src/engine/data';

const relic = (id: string, type: RelicType, extra: Partial<Relic> = {}): Relic => ({
  id, name: `Relic ${id}`, type, star: 2, level: 5, craftsmanship: 2, qualities: [], traits: [], slot: null, text: '', ...extra,
});
function run(s: GameState, cmd: Command): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
const refused = (s: GameState, cmd: Command): boolean => step(s, cmd).events.some(e => e.t === 'error');
/** Open every building's relic slot (the Relic slots research, as bought). */
function openBuildingSlots(s: GameState): void {
  s.base.relicSlots = true;
  s.base.prestige.entries.push({ id: 'pe999', kind: 'research', building: '', node: RELIC_NODE, label: 'Relic slots', cost: 0, disabled: false, eff: 1, week: 1 });
}
/** A Type the slot does not take. */
const offType = (ask: RelicType[]): RelicType => (['Restraint', 'Provision', 'Furniture', 'Equipment'] as RelicType[]).find(t => !ask.includes(t))!;

describe('the dealt Types (D-0427 rule 10, D-0431)', () => {
  it('every slot asks exactly one Type from its kind\'s list, the same for the same seed (D-0589)', () => {
    const a = openEquip(newGame({ seed: 11 })), b = openEquip(newGame({ seed: 11 }));
    for (const [x, y] of a.roster.mercs.map((m, i) => [m, b.roster.mercs[i]!] as const)) {
      expect(x.roomAsk).toEqual(y.roomAsk);
      expect(x.equipAsk).toEqual(y.equipAsk);
      expect(x.roomAsk.every(t => P.slots.askTypes.room.includes(t))).toBe(true);
      expect(x.equipAsk.every(t => P.slots.askTypes.equip.includes(t))).toBe(true);
    }
    for (const name of Object.keys(a.base.buildings)) expect(a.base.buildings[name]!.relicAsk).toEqual(b.base.buildings[name]!.relicAsk);
    expect(a.base.buildings['Work Yard']!.relicAsk.length).toBeGreaterThan(0);
    expect(a.base.buildings.Dormitory!.relicAsk).toEqual([]); // housing: its slots are its rooms'
    const r1 = seedRng(5), r2 = seedRng(5), lens = new Set<number>(), seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const x = dealAsk(r1, 'cell');
      expect(x).toEqual(dealAsk(r2, 'cell'));
      expect(new Set(x).size).toBe(x.length);
      lens.add(x.length); x.forEach(t => seen.add(t));
      expect(x.every(t => P.slots.askTypes.cell.includes(t))).toBe(true);
    }
    expect([...lens]).toEqual([1]); // D-0589: never "A or B"
    expect(seen.size).toBe(P.slots.askTypes.cell.length);
    for (const kind of Object.keys(P.slots.askTypes) as (keyof typeof P.slots.askTypes)[]) {
      const r = seedRng(11);
      for (let i = 0; i < 200; i++) {
        const x = dealAsk(r, kind);
        expect(x).toHaveLength(1);
        expect(P.slots.askTypes[kind]).toContain(x[0]);
      }
    }
  });
  it('a thrall\'s cell asks from the cell list and it has no equipped slot; the ask never changes by itself', () => {
    let s = openEquip(newGame({ seed: 3 }));
    const t = newMerc(s, { thrall: true });
    expect(t.equipAsk).toEqual([]);
    expect(t.roomAsk.every(x => P.slots.askTypes.cell.includes(x))).toBe(true);
    const before = JSON.stringify(s.roster.mercs.map(m => [m.roomAsk, m.equipAsk]));
    s = run(s, { t: 'open', screen: 'roster' }).s;
    s = run(s, { t: 'back' }).s;
    expect(JSON.stringify(s.roster.mercs.map(m => [m.roomAsk, m.equipAsk]))).toBe(before);
  });
  it('a building is dealt its Type from s.rng as it is built', () => {
    const s = openEquip(newGame({ seed: 4 }));
    s.gold = 5000; s.stock.wood = 500; s.stock.stone = 500;
    s.screen = { name: 'base' };
    const before = [...s.rng];
    const { s: t } = run(s, { t: 'build', building: 'Library' });
    expect(t.rng).not.toEqual(before);
    expect(t.base.buildings.Library!.relicAsk.length).toBeGreaterThan(0);
    expect(t.base.buildings.Library!.relicAsk.every(x => P.slots.askTypes.building.includes(x))).toBe(true);
    expect(step(s, { t: 'build', building: 'Library' }).state.base.buildings.Library!.relicAsk).toEqual(t.base.buildings.Library!.relicAsk); // same state, same deal
  });
});

describe('placing a relic: only a Type the slot asks for fits (D-0427)', () => {
  it('the equipped slot on the merc card lists only fitting relics, says why the rest do not, and refuses an off-Type relic', () => {
    const s = openEquip(newGame({ seed: 2 })), m = s.roster.mercs[0]!, slot: RelicSlotRef = { kind: 'equip', unit: m.id };
    const good = relic('r801', m.equipAsk[0]!), bad = relic('r802', offType(m.equipAsk), { name: 'Iron Gibbet' });
    s.roster.relics.push(good, bad);
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    const place = choices(s).filter(c => c.cmd.t === 'placeRelic');
    expect(place.map(c => (c.cmd as { relic: string }).relic)).toEqual(['r801']);
    expect(place[0]!.id).toBe(`rel801e${m.id.slice(1)}`);
    expect(unfitText(s, slot)).toMatch(new RegExp(`Iron Gibbet \\(${bad.type}\\)`));
    expect(refused(s, { t: 'placeRelic', relic: 'r802', slot })).toBe(true);
    const { s: t } = run(s, { t: 'placeRelic', relic: 'r801', slot });
    expect(t.roster.relics.find(r => r.id === 'r801')!.slot).toEqual(slot);
    // unplace works as before
    const take = choices(t).find(c => c.cmd.t === 'unplaceRelic')!;
    expect(take.id).toBe('unrel801');
    expect(run(t, take.cmd).s.roster.relics.find(r => r.id === 'r801')!.slot).toBeNull();
  });
  it('a building slot takes only its asked Type; a room asks its occupant\'s Type; an empty room takes nothing', () => {
    const s = openEquip(newGame({ seed: 6 }));
    openBuildingSlots(s);
    const wy = s.base.buildings['Work Yard']!, at: RelicSlotRef = { kind: 'building', building: 'Work Yard' };
    s.roster.relics.push(relic('r811', wy.relicAsk[0]!), relic('r812', offType(wy.relicAsk)));
    expect(fitsSlot(s, s.roster.relics[0]!, at)).toBe(true);
    expect(fitsSlot(s, s.roster.relics[1]!, at)).toBe(false);
    s.screen = { name: 'building', id: 'Work Yard', from: 'base' };
    expect(choices(s).filter(c => c.cmd.t === 'placeRelic').map(c => (c.cmd as { relic: string }).relic)).toEqual(['r811']);
    const m = s.roster.mercs[0]!, i = s.base.buildings.Dormitory!.rooms.findIndex(r => r.occupant === m.id);
    expect(slotAsk(s, { kind: 'room', index: i })).toEqual(m.roomAsk);
    const empty = s.base.buildings.Dormitory!.rooms.findIndex(r => !r.occupant);
    if (empty >= 0) expect(slotAsk(s, { kind: 'room', index: empty })).toEqual([]);
  });
  it('a relic left in a room stays for a newcomer whose room takes its Type, else goes back to the stock', () => {
    const s = openEquip(newGame({ seed: 8 })), h = s.base.buildings.Dormitory!;
    const i = h.rooms.findIndex(r => !r.occupant);
    expect(i).toBeGreaterThanOrEqual(0);
    const a = newMerc(s), b = newMerc(s);
    a.roomAsk = ['Decor']; b.roomAsk = ['Tool'];
    s.roster.relics.push(relic('r821', 'Decor', { slot: { kind: 'room', index: i } }));
    s.roster.mercs.push(a);
    expect(houseUnit(s, a.id, false)).toBeNull();
    expect(s.roster.relics[0]!.slot).toEqual({ kind: 'room', index: i });
    h.rooms[i]!.occupant = null;
    s.roster.mercs.push(b);
    expect(houseUnit(s, b.id, false)).toBe('Relic r821');
    expect(s.roster.relics[0]!.slot).toBeNull();
  });
});

describe('the equipped relic\'s effects (forge.md Open, Claude\'s lean; D-0431)', () => {
  it('a Skill quality raises a held skill\'s working level a little a star, capped; an Attribute quality its attribute; Combat Melee and Ranged (D-0561 item 12)', () => {
    const r = relic('r831', 'Equipment', { qualities: [{ group: 'Skill', value: 'Cooking', star: 2 }, { group: 'Attribute', value: 'STR', star: 1.5 }, { group: 'Skill', value: 'Combat', star: 5 }, { group: 'Style', value: 'Gothic', star: 3 }] });
    const e = equipEffect(r);
    expect(e.skills.Cooking).toBe(2 * P.slots.skillPerStarTenths); // D-0457: tenths (0.8 is 8)
    expect(e.attrs.STR).toBe(Math.round(1.5 * P.slots.attrPerStarTenths)); // D-0457: whole tenths, a half star rounded
    expect(e.skills.Melee).toBe(P.slots.skillCapTenths); // 5★ × 4 tenths = 20, at the cap
    expect(e.skills.Ranged).toBe(P.slots.skillCapTenths);
    expect(e.skills.Magic).toBeUndefined();
    expect(e.skills.Spirit).toBeUndefined();
    const mg = equipEffect(relic('r833', 'Equipment', { qualities: [{ group: 'Skill', value: 'Magic', star: 1 }] }));
    expect([mg.skills.Magic, mg.skills.Spirit, mg.skills.Melee]).toEqual([P.slots.skillPerStarTenths, P.slots.skillPerStarTenths, undefined]);
    expect(equipEffect(relic('r832', 'Tool', { qualities: [{ group: 'Attribute', value: 'CON', star: 5 }] })).attrs.CON).toBe(P.slots.attrCapTenths);
  });
  it('equipping moves effLevel, attributes and Power through step; taking it out or dismissing the merc undoes it', () => {
    let s = openEquip(newGame({ seed: 9 }));
    const m = s.roster.mercs[0]!, slot: RelicSlotRef = { kind: 'equip', unit: m.id };
    const battle = m.battle[0]!.skill;
    m.skills.Cooking = { star: 2, level: 3, xp: 0 };
    s.roster.relics.push(relic('r841', m.equipAsk[0]!, { qualities: [{ group: 'Skill', value: 'Cooking', star: 2 }, { group: 'Attribute', value: 'DEX', star: 2 }, { group: 'Skill', value: 'Combat', star: 2 }, { group: 'Skill', value: 'Lore', star: 3 }] }));
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    const lv = skillLevel(m, 'Cooking'), eff = effLevel(m, 'Cooking'), dex = attrTenths(m, 'DEX'), pw = power(s, m), lore = skillLevel(m, 'Lore');
    s = run(s, { t: 'placeRelic', relic: 'r841', slot }).s;
    const n = s.roster.mercs[0]!;
    expect(n.worn?.relic).toBe('r841');
    expect(skillLevel(n, 'Cooking')).toBeCloseTo(lv + (2 * P.slots.skillPerStarTenths) / 10);
    expect(effLevel(n, 'Cooking')).toBeGreaterThan(eff);
    expect(attrTenths(n, 'DEX')).toBe(dex + 2 * P.slots.attrPerStarTenths);
    if (battle === 'Melee' || battle === 'Ranged') expect(power(s, n)).toBeGreaterThan(pw);
    expect(skillLevel(n, 'Lore')).toBe(lore); // a skill it does not hold gets nothing (Lore unheld: 0 stays 0)
    s = run(s, { t: 'unplaceRelic', relic: 'r841' }).s;
    expect(s.roster.mercs[0]!.worn).toBeUndefined();
    expect(skillLevel(s.roster.mercs[0]!, 'Cooking')).toBeCloseTo(lv);
    s = run(s, { t: 'placeRelic', relic: 'r841', slot }).s;
    s = run(s, { t: 'dismiss', unit: m.id }).s;
    expect(s.roster.relics.find(r => r.id === 'r841')!.slot).toBeNull(); // back to the stock with its merc gone
    expect(JSON.parse(JSON.stringify(s))).toEqual(s); // plain JSON
  });
  it('D-0432: HP follows an equipped CON quality: a merc at max starts its quest at the new max; taking it out never leaves HP above max', () => {
    let s = openEquip(newGame({ seed: 9 }));
    const m = s.roster.mercs[0]!, slot: RelicSlotRef = { kind: 'equip', unit: m.id };
    s.roster.relics.push(relic('r842', m.equipAsk[0]!, { qualities: [{ group: 'Attribute', value: 'CON', star: 3 }] }));
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    const base = maxHp(m);
    expect(m.hp).toBe(base);
    s = run(s, { t: 'placeRelic', relic: 'r842', slot }).s;
    let n = s.roster.mercs[0]!;
    expect(maxHp(n)).toBeGreaterThan(base);
    expect(n.hp).toBe(maxHp(n));
    expect(startHp(s, n)).toBe(maxHp(n));
    s = run(s, { t: 'unplaceRelic', relic: 'r842' }).s;
    n = s.roster.mercs[0]!;
    expect(n.hp).toBe(base);
    n.hp = base - 5; // a hurt merc keeps its loss, and is never raised past its max
    s = run(s, { t: 'placeRelic', relic: 'r842', slot }).s;
    n = s.roster.mercs[0]!;
    expect(n.hp).toBe(maxHp(n) - 5);
    s.roster.mercs[0]!.hp = maxHp(s.roster.mercs[0]!); // healed at home with it on, then it moves to another merc
    s = run(s, { t: 'unplaceRelic', relic: 'r842' }).s;
    expect(s.roster.mercs[0]!.hp).toBe(base);
    s = run(s, { t: 'dismiss', unit: m.id }).s;
    for (const u of s.roster.mercs) expect(u.hp).toBeLessThanOrEqual(maxHp(u));
  });
});

describe('a building slot\'s wants still score (D-0299 rule, D-0431)', () => {
  it('its Job skill and that skill\'s attribute are wants; Craftsmanship + wanted stars + trait points is the score', () => {
    const b = makeBuilding('Farm', 3);
    expect(b.relicWants.slice(0, 2)).toEqual([{ group: 'Skill', value: 'Nature' }, { group: 'Attribute', value: 'INT' }]);
    expect(b.relicWants.some(w => (w.group as string) === 'Type')).toBe(false);
    expect(b.relicAsk.length).toBeGreaterThan(0);
    const r = relic('r851', b.relicAsk[0]!, { craftsmanship: 2.5, traits: ['Sturdy'], qualities: [{ group: 'Skill', value: 'Nature', star: 2 }, { group: 'Attribute', value: 'INT', star: 1 }] });
    expect(slotScore(r, b.relicWants.slice(0, 2))).toBeCloseTo(2.5 + 2 + 1 + P.forge.traits.Sturdy!.slot!);
  });
  it('D-0432: the random want is never a Style (the theme sets that), so a theme reply keeps it', () => {
    const r = seedRng(21);
    for (let i = 0; i < 200; i++) {
      const ws = rollWants('Farm', xs => pick(r, xs));
      expect(ws).toHaveLength(3);
      expect(ws.some(w => w.group === 'Style')).toBe(false);
    }
    let s = openEquip(newGame({ seed: 5 }));
    const name = Object.keys(s.base.buildings).find(n => n !== 'Dormitory' && s.base.buildings[n]!.relicWants.length === 3)!;
    const before = s.base.buildings[name]!.relicWants;
    s = run(s, { t: 'theme', building: name, text: 'a moonlit herb garden' }).s;
    const req = aiRequests(s).find(x => x.kind === 'theme' && x.ref === name)! as Extract<ReturnType<typeof aiRequests>[number], { kind: 'theme' }>;
    s = run(s, { t: 'aiText', id: req.id, out: { title: 'Moon Garden', flavor: 'Herbs grow pale under the moon here.', traits: [], style: req.styles[0] } }).s;
    expect(s.base.buildings[name]!.relicWants).toEqual([...before, { group: 'Style', value: req.styles[0] }]);
    s = run(s, { t: 'theme', building: name, text: 'a sunlit orchard' }).s; // a new theme drops only the old theme's Style
    expect(s.base.buildings[name]!.relicWants).toEqual(before);
  });
});

describe('the auto-player places relics where they fit, the equipped slot too', () => {
  it('fills an equipped slot with a loose relic of its Type within a few picks', () => {
    let s = openEquip(newGame({ seed: 12 }));
    const m = s.roster.mercs[1]!;
    s.roster.relics.push(relic('r871', m.equipAsk[0]!, { qualities: [{ group: 'Attribute', value: 'CON', star: 2 }] }));
    s = run(s, { t: 'skipQuest' }).s; // to the base
    for (let i = 0; i < 400 && s.phase === 'plan' && !s.roster.relics[0]!.slot; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    expect(s.roster.relics[0]!.slot?.kind).toBe('equip');
    const holder = s.roster.mercs.find(x => x.id === (s.roster.relics[0]!.slot as { unit: string }).unit)!;
    expect(holder.equipAsk).toContain(s.roster.relics[0]!.type);
  });
});
