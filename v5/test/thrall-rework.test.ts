// D-1063, D-1064: the thrall rework. The Prison houses the thralls' cells and the captives' pens; the Torture Chamber's Thrall masters
// (unlimited places, its own toggles) give Control = P.captives.controlPerWp x their work; a thrall's Defiance reads its earned level;
// short of Control every thrall's Terror x Control / Defiance; three thrall needs (Food, Discipline, Wellbeing) from goods only (no
// master's service), each item one whole draw at its spending level; the cell relic mirrors the room relic; thralls never leave.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame } from '../src/engine';
import { DREADS, JOBS, NEEDS, NEED_BUILDING, RESEARCH_NODES, needName, parentsMet } from '../src/engine/data';
import {
  CONTROL_ROOMS, TORTURE, buildingWp, consumeNeeds, controlNow, controlShare, controlView, controlWarning, defianceOf, defianceSum, houseUnit, itemPoints, itemWp,
  canWork, makeBuilding, needItems, nodeCost, noFed, relicMorale, runHomeWork, servicePoints, setMorale, syncWorn, treeOf,
} from '../src/engine/base';
import { hungerWeek, newMerc, penCap, pensOpen, reliquaryE } from '../src/engine/roster';
import type { GameEvent, GameState, Merc, Relic } from '../src/engine/types';
import { renderScreen } from '../src/cli/screen';

function game(seed = 3): GameState {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.gold = 1e5;
  return s;
}
function prison(s: GameState, cells = 12): void {
  const b = (s.base.buildings.Prison ??= makeBuilding('Prison'));
  while (b.rooms.length < cells) b.rooms.push({ variant: 0, occupant: null });
}
function thralls(s: GameState, n: number, level = 1): Merc[] {
  prison(s, s.roster.thralls.length + n);
  const out: Merc[] = [];
  for (let i = 0; i < n; i++) { const t = newMerc(s, { thrall: true }); t.level = level; s.roster.thralls.push(t); houseUnit(s, t.id, true); out.push(t); }
  return out;
}
/** A merc with Intimidation as the Torture Chamber's one Thrall master. */
function master(s: GameState, level = 4): Merc {
  const b = (s.base.buildings[TORTURE] ??= makeBuilding(TORTURE));
  const m = s.roster.mercs[0]!;
  m.skills.Intimidation = { star: 3, level, xp: 0 };
  b.jobs[0]!.workers = [m.id];
  return m;
}

describe('D-1063: the buildings', () => {
  it('the Prison is housing (cells) and holds the pens; the Captive Yard alone holds none', () => {
    const s = game();
    expect(pensOpen(s)).toBe(false);
    s.base.buildings['Captive Yard'] = makeBuilding('Captive Yard');
    expect(penCap(s)).toBe(0);
    s.base.buildings.Prison = makeBuilding('Prison');
    expect(pensOpen(s)).toBe(true);
    expect(penCap(s)).toBe(P.captives.pens);
    expect(s.base.buildings.Prison.rooms.length).toBe(P.base.housing.beds);
    expect(JOBS.Prison).toEqual([]);
  });
  it('the thralls\' need buildings: the Thrall Mess and the Discipline Yard have no Job; the Captive Yard none either (D-1188: its Warden went)', () => {
    expect(DREADS).toEqual(['ThrallFood', 'Discipline', 'Wellbeing']);
    expect([NEED_BUILDING.ThrallFood, NEED_BUILDING.Discipline, NEED_BUILDING.Wellbeing]).toEqual(['Thrall Mess', 'Discipline Yard', 'Captive Yard']);
    expect(needName('ThrallFood')).toBe('Food');
    expect(JOBS['Thrall Mess']).toEqual([]);
    expect(JOBS['Discipline Yard']).toEqual([]);
    expect(JOBS['Captive Yard']).toEqual([]); // D-1188, D-1244: the Warden went to the Training Pit's conversion lesson
  });
  it('research (D-1103 point 1225): Prison, then the Training Pit, then the Torture Chamber, then the Captive Yard, the Mess and the Discipline Yard', () => {
    expect(RESEARCH_NODES.Prison!.parents).toEqual([]);
    expect(RESEARCH_NODES[TORTURE]!.parents).toEqual(['Training Pit']); // D-1103 point 1225 (was the Prison)
    expect(RESEARCH_NODES['Captive Yard']).toMatchObject({ parents: ['Torture Chamber', 'Pillory Hall', 'Watchtower'], anyParent: true }); // D-1103 point 1788: any one Control building
    expect(RESEARCH_NODES['Training Pit']!.parents).toEqual(['Prison']); // D-1103 point 1225
    for (const b of ['Thrall Mess', 'Discipline Yard', 'Captive Yard']) expect(RESEARCH_NODES[b]!.parents, b).toEqual(['Torture Chamber', 'Pillory Hall', 'Watchtower']);
  });
  it('the Torture Chamber: unlimited Thrall master places at goods and gold (no Prestige), mercs only; its three toggles a tier from T2', () => {
    const slot = treeOf(TORTURE).find(n => n.kind === 'slot')!;
    expect(slot.max).toBeNull();
    expect(slot.label).toBe('Torturer slot');
    for (const k of [0, 1, 5]) expect(nodeCost(TORTURE, slot, k).prestige).toBe(0);
    expect(JOBS[TORTURE]![0]).toMatchObject({ name: 'Torturer', skill: 'Intimidation', who: 'merc', max: null });
    const toggles = treeOf(TORTURE).filter(n => n.kind === 'toggle').map(n => [n.label, n.tier, n.consumes, n.item ?? null]);
    expect(toggles).toEqual([['Whips', 2, ['leather'], null], ['Acid Drip', 3, ['acid'], null], ['Shock', 4, ['lightning essence'], null]]); // D-1136: DEFAULT.toggles
    expect(treeOf(TORTURE).some(n => n.id === 'special:supplies3')).toBe(true);
  });
});

describe('D-1063: Control and Defiance', () => {
  it('Defiance reads the earned level (the placeholder key-table row), never the Terror-capped one', () => {
    for (const [L, d] of [[1, 1], [6, 3.85], [11, 9], [16, 18.27], [21, 38.5]] as const) expect(defianceOf({ level: L })).toBeCloseTo(d); // Lv 16 18.27 (D-1103 points 1348-1355's smooth macro rows; was 18.7)
    const s = game(), [t] = thralls(s, 1, 11);
    t!.moraleLevel = 2;
    expect(defianceSum(s)).toBeCloseTo(9);
  });
  it('the share: min(1, Control / Defiance), 1 with no thralls', () => {
    expect(controlShare(23, 36)).toBeCloseTo(23 / 36);
    expect(controlShare(50, 36)).toBe(1);
    expect(controlShare(0, 0)).toBe(1);
    expect(controlShare(0, 5)).toBe(0);
  });
  it('Control = controlPerWp x the masters\' work at the Torture Chamber\'s Effectiveness; a master away gives none', () => {
    const s = game(), m = master(s), ev: GameEvent[] = [];
    runHomeWork(s, [], ev);
    const wp = s.base.output[TORTURE]!;
    expect(wp).toBeGreaterThan(0);
    expect(s.base.control).toBeCloseTo(P.captives.controlPerWp * wp);
    expect(controlNow(s, [])).toBeCloseTo(P.captives.controlPerWp * buildingWp(s, TORTURE).wp);
    runHomeWork(s, [m.id], ev);
    expect(s.base.control).toBe(0);
    expect(controlNow(s, [m.id])).toBe(0);
  });
  it('D-1103 point 1786: the Torture Chamber, Pillory Hall and the Watchtower each give Control on their own skill, and it sums', () => {
    expect([...CONTROL_ROOMS].sort()).toEqual(['Pillory Hall', 'Torture Chamber', 'Watchtower']);
    const s = game(), skills = ['Intimidation', 'Melee', 'Ranged'] as const, rooms = ['Torture Chamber', 'Pillory Hall', 'Watchtower'];
    rooms.forEach((name, i) => {
      const m = newMerc(s, {}); m.level = 11; m.morale = 1000; m.skills = { [skills[i]!]: { star: 3, level: 5 + i, xp: 0 } } as Merc['skills']; s.roster.mercs.push(m);
      s.base.buildings[name] = makeBuilding(name); s.base.buildings[name]!.jobs[0]!.workers = [m.id];
      rooms.forEach((other, k) => expect(canWork(m, JOBS[other]![0]!), `${skills[i]} at the ${other}`).toBe(k === i));
    });
    runHomeWork(s, [], []);
    const each = rooms.map(n => s.base.output[n]!);
    for (const x of each) expect(x).toBeGreaterThan(0);
    expect(s.base.control).toBeCloseTo(P.captives.controlPerWp * each.reduce((a, x) => a + x, 0));
    expect(controlNow(s, [])).toBeCloseTo(s.base.control!);
    expect(controlView(s).control).toBeCloseTo(s.base.control!);
    expect(controlView(s).masters).toBe(3);
  });
  it('any one of the three opens the thralls\' need buildings in research', () => {
    for (const n of ['Captive Yard', 'Thrall Mess', 'Discipline Yard']) {
      expect(parentsMet(RESEARCH_NODES[n], ['Prison', 'Training Pit']), n).toBe(false);
      for (const c of CONTROL_ROOMS) expect(parentsMet(RESEARCH_NODES[n], ['Prison', 'Training Pit', c]), `${n} after the ${c}`).toBe(true);
    }
  });
  it('no Control building with thralls: Control 0, Terror 0', () => {
    const s = game(), ts = thralls(s, 2, 6);
    for (const t of ts) t.needs = { ThrallFood: 3, Discipline: 2 };
    expect(controlNow(s)).toBe(0);
    setMorale(s, []);
    expect(ts.map(t => t.morale)).toEqual([0, 0]);
    expect(controlView(s).text).toMatch(/^Control 0 \/ Defiance 7\.7: Terror at 0% \(no Torture Chamber/);
  });
  it('short of Control every thrall\'s Terror (its needs and cell relic) x Control / Defiance; the warning says how much more', () => {
    const s = game(), ts = thralls(s, 4, 11); // Defiance 36
    master(s);
    for (const t of ts) t.needs = { ThrallFood: 4, Discipline: 3, Wellbeing: 3 };
    s.base.control = 27;
    setMorale(s, []);
    for (const t of ts) expect(t.morale).toBeCloseTo(Math.round(10 * 0.75 * 100) / 100);
    // with Control covering it, the whole Terror
    s.base.control = 40;
    setMorale(s, []);
    for (const t of ts) expect(t.morale).toBe(10);
    // the text both UIs show, and the plan warning (Control as planned: this one master's work)
    const v = controlView(s, 23);
    expect(v.text).toBe('Control 23 / Defiance 36: Terror at 64%');
    const w = controlWarning(s);
    expect(w).toMatch(/^Thralls under-held: Control [\d.]+ \/ Defiance 36: Terror at \d+%; [\d.]+ more Control needed\. About \d+ more Thrall masters? at your masters' [\d.]+ Control each/);
    expect(choices(s).find(c => c.id === 'end')!.label).toContain('Thralls under-held');
  });
  it('mercs are untouched by the shortfall', () => {
    const s = game();
    thralls(s, 3, 16);
    const m = s.roster.mercs[0]!;
    m.needs = { Food: 5 }; m.unmet = [];
    s.base.control = 1000;
    setMorale(s, []);
    const whole = m.morale;
    s.base.control = 0;
    setMorale(s, []);
    expect(m.morale).toBe(whole);
  });
});

describe('D-1063, D-1064: three thrall needs from goods only', () => {
  it('2 / 4 / 4 / 4 items a need a tier, one good each, no good above its own tier', () => {
    for (const need of DREADS) {
      const items = needItems(need);
      expect([1, 2, 3, 4].map(t => items.filter(i => i.tier === t).length), need).toEqual([2, 4, 4, 4]);
      for (const i of items) expect(i.goods.length, `${need} ${i.label}`).toBe(1);
    }
    expect(needItems('ThrallFood').filter(i => i.tier === 1).map(i => i.goods[0])).toEqual(['vegetables', 'water']);
    expect(needItems('Discipline').filter(i => i.tier === 1).map(i => i.goods[0])).toEqual(['wood', 'flax']);
    expect(needItems('Wellbeing').filter(i => i.tier === 1).map(i => i.goods[0])).toEqual(['herbs', 'rags']); // D-1136: DEFAULT
  });
  it('a dread item draws one whole size at its spending level (as a merc item), not its tiers\' slices', () => {
    for (let l = 1; l <= 4; l++) for (let own = 1; own <= l; own++) expect(itemWp('Discipline', l, own)).toBe(P.morale.dreadLevelWp[l - 1]);
  });
  it('no master\'s service: a thrall\'s need is its goods\' points alone', () => {
    const s = game(), [t] = thralls(s, 1, 3);
    master(s);
    s.base.buildings['Thrall Mess'] = makeBuilding('Thrall Mess');
    s.stock.vegetables = 100; s.stock.water = 100;
    const ev: GameEvent[] = [];
    runHomeWork(s, [], ev);
    consumeNeeds(s, ev);
    expect(servicePoints(s, 'Thrall Mess')).toBe(0);
    expect(t!.needs.ThrallFood).toBeCloseTo(2 * itemPoints('ThrallFood', 1), 2);
    expect(t!.needs.Discipline).toBeUndefined(); // no Discipline Yard: a ration, no Terror
  });
  it('thralls never leave over an unmet need: hunger counts the mercs only', () => {
    const s = game(), ts = thralls(s, 3);
    for (let w = 0; w < P.food.leaveAt + 3; w++) hungerWeek(s, noFed(), []);
    expect(s.roster.thralls.map(t => t.id)).toEqual(ts.map(t => t.id));
  });
});

describe('D-1063, D-1179: a thrall\'s relic mirrors a merc\'s, Terror for Morale', () => {
  it('its Morale mod\'s star x cellRelicPerPoint x the Reliquary\'s Effectiveness, once it works (the Reliquary at tier 2)', () => {
    const s = game(), [t] = thralls(s, 1);
    s.base.buildings.Reliquary = makeBuilding('Reliquary');
    s.base.buildings.Reliquary.tier = 2; s.base.buildings.Reliquary.nodes.t2 = 1;
    const r: Relic = { id: 'r1', name: 'Old Chain', type: 'Metalwork', star: 2, value: 0, mods: [{ mod: 'morale', star: 2 }], holder: t!.id, given: 0, text: '' };
    s.roster.relics.push(r);
    syncWorn(s);
    expect(relicMorale(s, t!)).toBeCloseTo(2 * P.morale.cellRelicPerPoint * reliquaryE(s) / P.morale.thrallWeight); // D-1237; D-1103 point 1328: Terror on Morale's scale
  });
});

describe('D-1103 point 1082: Morale and Terror are separate screens', () => {
  const tabs = (s: GameState, name: 'needs' | 'terror', id?: string): { screen: string; id: string }[] =>
    choices({ ...s, screen: { name, ...(id ? { id } : {}), from: 'base' } }).flatMap(c => (c.cmd.t === 'open' && (c.cmd.screen === 'needs' || c.cmd.screen === 'terror') ? [{ screen: c.cmd.screen, id: c.cmd.id ?? '' }] : []));
  const doors = (s: GameState): string[] => choices(s).flatMap(c => (c.cmd.t === 'open' && !c.cmd.id ? [c.cmd.screen] : []));
  it('the Terror door is listed only once a thrall is held (or the Prison stands); Morale always', () => {
    const s = game();
    expect(doors(s)).toContain('needs');
    expect(doors(s)).not.toContain('terror');
    thralls(s, 2);
    expect(doors(s)).toEqual(expect.arrayContaining(['needs', 'terror']));
  });
  it("'needs' lists only the needs' tabs, 'terror' only the dreads' tabs; each tab's access choices are its own units'", () => {
    const s = game(), ts = thralls(s, 2);
    expect(new Set(tabs(s, 'needs').map(x => `${x.screen}:${x.id}`))).toEqual(new Set(NEEDS.map(n => `needs:${n}`)));
    expect(new Set(tabs(s, 'terror').map(x => `${x.screen}:${x.id}`))).toEqual(new Set(DREADS.map(n => `terror:${n}`)));
    const dread = DREADS[0];
    const units = choices({ ...s, screen: { name: 'terror', id: dread, from: 'base' } }).flatMap(c => (c.cmd.t === 'access' ? [c.cmd.unit] : []));
    expect(units.every(u => ts.some(t => t.id === u))).toBe(true);
    // a dread's id on the Morale screen opens no tab there (no access choices)
    expect(choices({ ...s, screen: { name: 'needs', id: dread, from: 'base' } }).some(c => c.cmd.t === 'access' || c.cmd.t === 'accessMode')).toBe(false);
    const ids = choices({ ...s, screen: { name: 'terror', id: dread, from: 'base' } }).map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('the text UI: Morale shows the needs, Terror the dreads and Control', () => {
    const s = game(); thralls(s, 2);
    const m = { ...s, screen: { name: 'needs' as const, from: 'base' as const } }, t = { ...s, screen: { name: 'terror' as const, from: 'base' as const } };
    const mt = renderScreen(m, choices(m)), tt = renderScreen(t, choices(t));
    expect(mt).toContain('Needs (mercs):');
    expect(mt).not.toContain('Dreads (thralls):');
    expect(tt).toContain('Dreads (thralls):');
    expect(tt).toContain(controlView(s).text);
    expect(tt).not.toContain('Needs (mercs):');
  });
});
