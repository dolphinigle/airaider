// D-0628: the End week confirmation's content (endWeekSummary) is the Week plan's lanes and warnings and previewWeek's gold and goods,
// read without changing the state; the text UI prints the same summary.
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, openBeds } from './unlock-helpers';
import { P, endWeekSummary, healFee, newGame, previewWeek, weekPlan, type GameState } from '../src/engine';
import { goodValue, makeBuilding } from '../src/engine/base';
import { endWeekText } from '../src/cli/screens/contracts';

function fixture(): GameState {
  const s = newGame({ seed: 179772 });
  s.screen = { name: 'base' };
  s.stock = { wood: 10 / goodValue('wood'), vegetables: 10 / goodValue('vegetables') }; // 10 WP each (D-1103 point 977: a T1 unit is 0.379 WP now, was 1)
  ['Work Yard', 'Workshop'].forEach((name, i) => {
    const b = s.base.buildings[name] ??= makeBuilding(name), m = s.roster.mercs[i]!;
    b.jobs[0]!.workers = [m.id];
  });
  return s;
}

describe('End week summary (D-0628)', () => {
  it('lanes, warnings, gold and the changing goods come from the engine views, the state unchanged', () => {
    const s = fixture(), before = JSON.stringify(s), w = endWeekSummary(s), plan = weekPlan(s), e = previewWeek(s);
    expect(JSON.stringify(s)).toBe(before);
    // every unit sits in exactly one lane, the lanes in the Week plan's order
    expect(w.lanes.flatMap(l => l.rows.map(r => r.unit)).sort()).toEqual(plan.rows.map(r => r.unit).sort());
    expect(w.lanes.find(l => l.kind === 'work')!.rows.length).toBe(plan.counts.work);
    expect(w.idle).toBe(plan.counts.idle);
    expect(w.idle).toBeGreaterThan(0);
    expect(w.warnings).toEqual(plan.warnings);
    expect(w.gold).toEqual({ before: e.gold.before, after: e.gold.after, change: e.gold.change, wages: e.wages, income: e.gold.change + e.wages + e.treatment, treatment: e.treatment, treatShort: e.treatShort });
    // each listed good is previewWeek's line; short goods first, then the biggest change
    for (const g of w.goods) {
      const f = e.goods.find(x => x.good === g.good);
      if (f) expect([g.made, g.used, g.net, g.after]).toEqual([f.made, f.used, f.net, f.after]);
    }
    expect(w.goods.length).toBeGreaterThan(0);
    for (let i = 1; i < w.goods.length; i++) {
      const a = w.goods[i - 1]!, b = w.goods[i]!;
      expect(Number(a.short) > Number(b.short) || (a.short === b.short && Math.abs(a.net) >= Math.abs(b.net))).toBe(true);
    }
  });
  it('D-1143: SHORT only when the week runs out of the good after its work; a good the work covers is never SHORT', () => {
    const s = fixture(), yard = s.base.buildings['Work Yard']!;
    yard.tiles = yard.tiles.map(() => 'wood');
    delete s.base.buildings.Workshop; // D-1103 point 752: its planks would draw the wood
    s.stock.wood = 0.6; // under the week's Hygiene at the start: the plan's stock is under the need, the week's work covers it
    const w = endWeekSummary(s), e = previewWeek(s), wood = w.goods.find(g => g.good === 'wood')!;
    expect(weekPlan(s).warnings.some(x => x.kind === 'short' && x.goods?.some(g => g.good === 'wood'))).toBe(false); // D-1103 point 770: the week's work covers it, so no SHORT warning
    expect(e.shortages).not.toContain('wood');
    expect(wood.after).toBeGreaterThan(0);
    expect(wood.short).toBe(false);
    expect(endWeekText(s).find(l => l.startsWith('  wood:'))).not.toContain('SHORT');
    for (const g of w.goods) expect(g.short).toBe(e.shortages!.includes(g.good));
    for (const g of w.goods) if (g.net > 0) expect(g.low).toBe(false); // a good whose net is up is never LOW
    // nobody at the Yard: the week runs out of wood, and the line says so
    yard.jobs[0]!.workers = [];
    expect(endWeekSummary(s).goods.find(g => g.good === 'wood')?.short).toBe(true);
    expect(endWeekText(s).find(l => l.startsWith('  wood:'))).toContain('SHORT');
  });
  it('the text UI prints the lanes with names, the gold, the goods and the confirm word', () => {
    const s = fixture(), w = endWeekSummary(s), text = endWeekText(s).join('\n');
    // D-0637: each lane's names by where they are (the quest's title, a workplace)
    for (const l of w.lanes) expect(text).toContain(`${l.name}${l.kind === 'idle' ? ' (!)' : ''} ${l.rows.length}: ${l.groups.map(g => `${g.label ? `${g.label}: ` : ''}${g.rows.map(r => r.name).join(', ')}`).join(' · ')}`);
    for (const l of w.lanes) expect(l.groups.flatMap(g => g.rows)).toHaveLength(l.rows.length);
    for (const g of w.lanes.find(l => l.kind === 'work')?.groups ?? []) expect(g.rows.every(r => r.building === g.label)).toBe(true);
    expect(text).toMatch(/Gold \d+ -> -?\d+/);
    expect(text).toContain(`Prestige held ${Math.round(w.prestige.before * 10) / 10} -> `); // D-0637: the Prestige change too
    expect(w.prestige.after - w.prestige.before).toBeCloseTo(w.prestige.change, 6);
    for (const g of w.goods) expect(text).toContain(`  ${g.good}: made`);
    expect(text).toContain(w.quest ? `Quest: ${w.quest.title}` : 'Quest: none this week'); // the quest's own line: pay, finds, odds
    expect(text).toContain('do end yes');
  });
  it('D-0662: a heal due this week shows its treatment fee in the expected gold, and one short of gold says so', () => {
    const s = fixture(), m = s.roster.mercs[2]!, inf = s.base.buildings.Infirmary ??= bedsInfirmary();
    inf.jobs[1]!.workers = [m.id];
    m.injuries = [{ kind: 'chest' as const, star: 1, name: 'Fever', attr: 'CON' as const, week: 1 }];
    const fee = healFee(m);
    s.gold = fee + 50;
    const w = endWeekSummary(s);
    expect(w.gold.treatment).toBe(fee);
    expect(w.gold.change).toBe(w.gold.income - w.gold.wages - fee);
    expect(endWeekText(s).join('\n')).toContain(`treatment -${fee}`);
    s.gold = fee - 10;
    const v = endWeekSummary(s);
    expect(v.gold.treatment).toBe(0);
    expect(v.gold.treatShort).toEqual([`${m.name}'s Fever 1★ is ready to heal: 10 gold short (treatment ${fee} gold).`]);
    expect(endWeekText(s).join('\n')).toContain('ready to heal: 10 gold short');
  });
});

describe('D-1103 point 1209: the end-week screen names what is announced for next week', () => {
  it('the week before winter: next week lists winter, as the paper does; the text UI prints it; a quiet week lists nothing announced', async () => {
    const { nextHalt } = await import('../src/engine/calendar');
    const { comingNextWeek } = await import('../src/engine/events');
    const s = newGame({ seed: 7 }), h = nextHalt(s)!;
    s.week = h.from - 1;
    const w = endWeekSummary(s);
    expect(w.next).toEqual(comingNextWeek(s));
    expect(w.next.some(c => c.kind === 'winter')).toBe(true);
    expect(endWeekText(s).find(l => l.startsWith('  Next week: '))).toMatch(/Winter/i);
    const q = newGame({ seed: 7 });
    if (!comingNextWeek(q).length) expect(endWeekText(q).some(l => l.startsWith('  Next week: '))).toBe(false);
  });
});
