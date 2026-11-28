// D-0427 (forge.md rule 10), D-0431, D-1022: Type-gated relic slots: the dealt asks (deterministic, stored, from s.rng), the gate on
// placement, the room relic's folded bonus (Morale and the skill and attribute effect; no equipped slot), the building slot's wants,
// the room move-in rule and the auto-player.
import { describe, expect, it } from 'vitest';
import { openRooms } from './unlock-helpers';
import { aiRequests, attrTenths, choices, effLevel, maxHp, newGame, P, power, step } from '../src/engine';
import { RELIC_NODE, fitsSlot, houseUnit, makeBuilding, roomRelicMorale, slotAsk, unfitText } from '../src/engine/base';
import { rollWants } from '../src/engine/base/actions';
import { dealAsk, roomEffect, roomSkillTenths, newMerc, skillLevel, slotScore } from '../src/engine/roster';
import { startHp } from '../src/engine/fight';
import { pick, seedRng } from '../src/engine/rng';
import { autoPick } from '../src/cli/policy';
import type { Command, GameEvent, GameState, Relic, RelicSlotRef } from '../src/engine/types';
import type { RelicType } from '../src/engine/data';

const relic = (id: string, type: RelicType, extra: Partial<Relic> = {}): Relic => ({
  id, name: `Relic ${id}`, type, star: 2, value: 0, craftsmanship: 5, qualities: [], traits: [], slot: null, text: '', ...extra,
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
/** The merc's room slot. */
const roomOf = (s: GameState, m: { id: string }): Extract<RelicSlotRef, { kind: 'room' }> => ({ kind: 'room', index: s.base.buildings.Dormitory!.rooms.findIndex(r => r.occupant === m.id) });
/** A Type the slot does not take. */
const offType = (ask: RelicType[]): RelicType => (['Metalwork', 'Food', 'Furniture', 'Wearable'] as RelicType[]).find(t => !ask.includes(t))!;

describe('the dealt Types (D-0427 rule 10, D-0431)', () => {
  it('every slot asks exactly one Type from its kind\'s list, the same for the same seed (D-0589)', () => {
    const a = openRooms(newGame({ seed: 11 })), b = openRooms(newGame({ seed: 11 }));
    for (const [x, y] of a.roster.mercs.map((m, i) => [m, b.roster.mercs[i]!] as const)) {
      expect(x.roomAsk).toEqual(y.roomAsk);
      expect(x.roomAsk).toHaveLength(1);
      expect(x.roomAsk.every(t => P.slots.askTypes.room.includes(t))).toBe(true);
    }
    for (const name of Object.keys(a.base.buildings)) expect(a.base.buildings[name]!.relicAsk).toEqual(b.base.buildings[name]!.relicAsk);
    expect(a.base.buildings['Work Yard']!.relicAsk.length).toBeGreaterThan(0);
    expect(a.base.buildings.Dormitory!.relicAsk).toEqual(['Furniture']); // D-1136: Quarters' building has a slot (the slot table); the Prison's are its cells'
    expect(a.base.buildings['Work Yard']!.relicAsk).toEqual(['Wearable']); // relics.md section 10: the table, not dealt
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
  it('a thrall\'s cell asks from the cell list; nobody has an equipped slot (D-1022); the ask never changes by itself', () => {
    let s = openRooms(newGame({ seed: 3 }));
    const t = newMerc(s, { thrall: true });
    expect(Object.keys(P.slots.askTypes)).toEqual(['room', 'cell']); // D-1136: a building's slot reads the slot table (SLOT_TYPE)
    expect('equipAsk' in t || 'equipAsk' in s.roster.mercs[0]!).toBe(false);
    expect(t.roomAsk.every(x => P.slots.askTypes.cell.includes(x))).toBe(true);
    const before = JSON.stringify(s.roster.mercs.map(m => m.roomAsk));
    s = run(s, { t: 'open', screen: 'roster' }).s;
    s = run(s, { t: 'back' }).s;
    expect(JSON.stringify(s.roster.mercs.map(m => m.roomAsk))).toBe(before);
  });
  it('a building is dealt its Type from s.rng as it is built', () => {
    const s = openRooms(newGame({ seed: 4 }));
    s.gold = 5000; s.stock.wood = 500; s.stock.stone = 500;
    s.screen = { name: 'base' };
    const before = [...s.rng];
    const { s: t } = run(s, { t: 'build', building: 'Library' });
    expect(t.rng).not.toEqual(before);
    expect(t.base.buildings.Library!.relicAsk.length).toBeGreaterThan(0);
    expect(t.base.buildings.Library!.relicAsk).toEqual(['Literature']); // relics.md section 10 (D-1136): the slot table, not dealt
    expect(step(s, { t: 'build', building: 'Library' }).state.base.buildings.Library!.relicAsk).toEqual(t.base.buildings.Library!.relicAsk); // same state, same deal
  });
});

describe('placing a relic: only a Type the slot asks for fits (D-0427)', () => {
  it('the room slot on the merc card lists only fitting relics, says why the rest do not, and refuses an off-Type relic', () => {
    const s = openRooms(newGame({ seed: 2 })), m = s.roster.mercs[0]!, slot = roomOf(s, m);
    const good = relic('r801', m.roomAsk[0]!), bad = relic('r802', offType(m.roomAsk), { name: 'Iron Gibbet' });
    s.roster.relics.push(good, bad);
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    const place = choices(s).filter(c => c.cmd.t === 'placeRelic');
    expect(place.map(c => (c.cmd as { relic: string }).relic)).toEqual(['r801']);
    expect(place[0]!.id).toBe(`rel801r${slot.index + 1}`);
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
    const s = openRooms(newGame({ seed: 6 }));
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
    const s = openRooms(newGame({ seed: 8 })), h = s.base.buildings.Dormitory!;
    h.rooms.push({ variant: 3, occupant: null }); // D-1144: 3 rooms at build (the manpower row at Lv 2), all taken by the starters; a 4th bought
    const i = h.rooms.findIndex(r => !r.occupant);
    expect(i).toBeGreaterThanOrEqual(0);
    const a = newMerc(s), b = newMerc(s);
    a.roomAsk = ['Artwork']; b.roomAsk = ['Metalwork'];
    s.roster.relics.push(relic('r821', 'Artwork', { slot: { kind: 'room', index: i } }));
    s.roster.mercs.push(a);
    expect(houseUnit(s, a.id, false)).toBeNull();
    expect(s.roster.relics[0]!.slot).toEqual({ kind: 'room', index: i });
    h.rooms[i]!.occupant = null;
    s.roster.mercs.push(b);
    expect(houseUnit(s, b.id, false)).toBe('Relic r821');
    expect(s.roster.relics[0]!.slot).toBeNull();
  });
});

describe('the room relic\'s skill and attribute bonus, folded with its Morale (D-1022; was the equipped relic\'s, D-0431)', () => {
  it('a Skill quality raises a held skill\'s working level 0.4 a star, an Attribute quality its attribute 0.5 a star, with no cap; Combat Melee and Ranged (D-0561 item 12)', () => {
    const r = relic('r831', 'Artwork', { qualities: [{ group: 'Skill', value: 'Cooking', star: 2 }, { group: 'Attribute', value: 'STR', star: 1.5 }, { group: 'Skill', value: 'Combat', star: 5 }, { group: 'Style', value: 'Gothic', star: 3 }] });
    const e = roomEffect(r), vb = (x: number): number => Math.round(x * (1 + P.relic.valueBonus)); // relics.md section 4: x Value's bonus (1★: x1.03)
    expect(P.slots.attrPerStarTenths).toBe(5); // D-1048: a Skill quality's tenths come from the relic star table (roomSkillTenths)
    expect(e.skills.Cooking).toBe(vb(roomSkillTenths(2, 1))); // D-0457: tenths (0.8 is 8)
    expect(e.attrs.STR).toBe(vb(1.5 * P.slots.attrPerStarTenths)); // D-0457: whole tenths, a half star rounded
    // E-0387 section 1: a Combat quality is the room relic's Effectiveness on Melee and Ranged fight damage (its star's share x Value's bonus), no working levels
    const share = (star: number): number => P.base.relicModByStar[star - 1]! * (1 + P.relic.valueBonus);
    expect(e.skills.Melee).toBeUndefined();
    expect(e.fight?.Melee).toBeCloseTo(share(5), 9);
    expect(e.fight?.Ranged).toBeCloseTo(share(5), 9);
    expect(e.fight?.Magic).toBeUndefined();
    expect(e.fight?.Spirit).toBeUndefined();
    const mg = roomEffect(relic('r833', 'Artwork', { qualities: [{ group: 'Skill', value: 'Magic', star: 1 }] }));
    expect([mg.fight?.Magic, mg.fight?.Spirit, mg.fight?.Melee]).toEqual([share(1), share(1), undefined]);
    // D-1022: no cap: two Cooking qualities of 5★ and 4★ add 3.6 levels (was capped at 2), a 5★ CON quality 2.5 (was 2)
    expect(roomEffect(relic('r834', 'Artwork', { qualities: [{ group: 'Skill', value: 'Cooking', star: 5 }, { group: 'Skill', value: 'Cooking', star: 4 }] })).skills.Cooking).toBe(vb(roomSkillTenths(5, 1)) + vb(roomSkillTenths(4, 1)));
    expect(roomEffect(relic('r832', 'Artwork', { qualities: [{ group: 'Attribute', value: 'CON', star: 5 }] })).attrs.CON).toBe(vb(25));
    // relics.md section 4: a quality works at most at the Craftsmanship
    expect(roomEffect(relic('r835', 'Artwork', { craftsmanship: 2, qualities: [{ group: 'Attribute', value: 'CON', star: 5 }] })).attrs.CON).toBe(vb(10));
  });
  it('a relic in its room moves the merc\'s effLevel, attributes and Power through step, and still gives its Morale; taking it out undoes it; a dismissed merc leaves it in the room', () => {
    let s = openRooms(newGame({ seed: 9 }));
    const m = s.roster.mercs[0]!, slot = roomOf(s, m);
    const battle = m.battle[0]!.skill;
    m.skills.Cooking = { star: 2, level: 3, xp: 0 };
    s.roster.relics.push(relic('r841', m.roomAsk[0]!, { qualities: [{ group: 'Skill', value: 'Cooking', star: 2 }, { group: 'Attribute', value: 'DEX', star: 2 }, { group: 'Skill', value: 'Combat', star: 2 }, { group: 'Skill', value: 'Lore', star: 3 }] }));
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    const lv = skillLevel(m, 'Cooking'), eff = effLevel(m, 'Cooking'), dex = attrTenths(m, 'DEX'), pw = power(s, m), lore = skillLevel(m, 'Lore');
    expect(roomRelicMorale(s, m)).toBe(0);
    s = run(s, { t: 'placeRelic', relic: 'r841', slot }).s;
    const n = s.roster.mercs[0]!;
    expect(n.worn?.relic).toBe('r841');
    expect(roomRelicMorale(s, n)).toBeCloseTo(slotScore(s.roster.relics[0]!, n.wants) * P.morale.roomRelicPerPoint * (1 + P.relic.valueBonus)); // the Morale part stays (x Value's bonus)
    expect(skillLevel(n, 'Cooking')).toBeCloseTo(lv + (roomSkillTenths(2, n.level)) / 10);
    expect(effLevel(n, 'Cooking')).toBeGreaterThan(eff);
    expect(attrTenths(n, 'DEX')).toBe(dex + 2 * P.slots.attrPerStarTenths);
    if (battle === 'Melee' || battle === 'Ranged') expect(power(s, n)).toBeGreaterThan(pw);
    expect(skillLevel(n, 'Lore')).toBe(lore); // a skill it does not hold gets nothing (Lore unheld: 0 stays 0)
    s = run(s, { t: 'unplaceRelic', relic: 'r841' }).s;
    expect(s.roster.mercs[0]!.worn).toBeUndefined();
    expect(skillLevel(s.roster.mercs[0]!, 'Cooking')).toBeCloseTo(lv);
    s = run(s, { t: 'placeRelic', relic: 'r841', slot }).s;
    s = run(s, { t: 'dismiss', unit: m.id }).s;
    expect(s.roster.relics.find(r => r.id === 'r841')!.slot).toEqual(slot); // it stays in the room, working on nobody
    expect([...s.roster.mercs, ...s.roster.thralls].some(u => u.worn)).toBe(false);
    expect(JSON.parse(JSON.stringify(s))).toEqual(s); // plain JSON
  });
  it('a thrall\'s cell relic gives it the same bonus (D-1022: "for a thrall, the cell relic")', () => {
    let s = openRooms(newGame({ seed: 9 }));
    s.base.buildings['Prison'] = makeBuilding('Prison', 20);
    openRooms(s);
    const t = newMerc(s, { thrall: true });
    t.skills.Mining = { star: 2, level: 1, xp: 0 };
    s.roster.thralls.push(t);
    s.base.buildings['Prison']!.rooms[0]!.occupant = t.id;
    s.roster.relics.push(relic('r845', t.roomAsk[0]!, { qualities: [{ group: 'Skill', value: 'Mining', star: 2 }] }));
    s.screen = { name: 'stock' };
    s = run(s, { t: 'placeRelic', relic: 'r845', slot: { kind: 'cell', index: 0 } }).s;
    expect(s.roster.thralls[0]!.worn?.skills.Mining).toBe(roomSkillTenths(2, s.roster.thralls[0]!.level));
    expect(skillLevel(s.roster.thralls[0]!, 'Mining')).toBeCloseTo(1 + (roomSkillTenths(2, s.roster.thralls[0]!.level)) / 10);
  });
  it('D-0432: HP follows a room relic\'s CON quality: a merc at max starts its quest at the new max; taking it out never leaves HP above max', () => {
    let s = openRooms(newGame({ seed: 9 }));
    const m = s.roster.mercs[0]!, slot = roomOf(s, m);
    s.roster.relics.push(relic('r842', m.roomAsk[0]!, { qualities: [{ group: 'Attribute', value: 'CON', star: 3 }] }));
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
    s.roster.mercs[0]!.hp = maxHp(s.roster.mercs[0]!); // healed at home with it there, then it is taken out
    s = run(s, { t: 'unplaceRelic', relic: 'r842' }).s;
    expect(s.roster.mercs[0]!.hp).toBe(base);
    s = run(s, { t: 'dismiss', unit: m.id }).s;
    for (const u of s.roster.mercs) expect(u.hp).toBeLessThanOrEqual(maxHp(u));
  });
});

describe('a building slot\'s wants still score (D-0299 rule, D-0431)', () => {
  it('its Job skill and that skill\'s attribute are wants; the average effective wanted stars + trait points is the score (relics.md section 4)', () => {
    const b = makeBuilding('Farm', 3);
    expect(b.relicWants.slice(0, 2)).toEqual([{ group: 'Skill', value: 'Nature' }, { group: 'Attribute', value: 'INT' }]);
    expect(b.relicWants.some(w => (w.group as string) === 'Type')).toBe(false);
    expect(b.relicAsk.length).toBeGreaterThan(0);
    const r = relic('r851', b.relicAsk[0]!, { craftsmanship: 2.5, traits: ['Sturdy'], qualities: [{ group: 'Skill', value: 'Nature', star: 2 }, { group: 'Attribute', value: 'INT', star: 1 }] });
    expect(slotScore(r, b.relicWants.slice(0, 2))).toBeCloseTo((2 + 1) / 2 + P.forge.traits.Sturdy!.slot!);
    expect(slotScore({ ...r, craftsmanship: 1 }, b.relicWants.slice(0, 2))).toBeCloseTo((1 + 1) / 2 + P.forge.traits.Sturdy!.slot!); // Nature 2★ works at 1★
  });
  it('D-0432: the random want is never a Style (the theme sets that), so a theme reply keeps it', () => {
    const r = seedRng(21);
    for (let i = 0; i < 200; i++) {
      const ws = rollWants('Farm', xs => pick(r, xs));
      expect(ws).toHaveLength(3);
      expect(ws.some(w => w.group === 'Style')).toBe(false);
    }
    let s = openRooms(newGame({ seed: 5 }));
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

describe('the auto-player places relics where they fit: rooms, cells and buildings, never on a unit (D-1022)', () => {
  it('fills a room slot with a loose relic of its Type within a few picks', () => {
    let s = openRooms(newGame({ seed: 12 }));
    const m = s.roster.mercs[1]!;
    s.roster.relics.push(relic('r871', m.roomAsk[0]!, { qualities: [{ group: 'Attribute', value: 'CON', star: 2 }] }));
    s = run(s, { t: 'skipQuest' }).s; // to the base
    for (let i = 0; i < 400 && s.phase === 'plan' && !s.roster.relics[0]!.slot; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    const slot = s.roster.relics[0]!.slot;
    expect(slot?.kind).toBe('room');
    const holder = s.roster.mercs.find(x => x.id === s.base.buildings.Dormitory!.rooms[(slot as { index: number }).index]!.occupant)!;
    expect(holder.roomAsk).toContain(s.roster.relics[0]!.type);
    expect(holder.worn?.attrs.CON).toBe(10);
  });
});
