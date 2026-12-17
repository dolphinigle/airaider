// D-1103 point 1639 (the designer: "the event effects is wayyyyy too verbose. esp. the raider at the gate one has garbage texts" / "use
// icons/images whenever ossible instea dof text"): every list event's effects read as a few short chips; a raid's line is its story alone.
import { expect, it } from 'vitest';
import { newGame } from '../src/engine/index';
import { makeBuilding } from '../src/engine/base';
import { LIST_EVENTS } from '../src/engine/events/list/when';
import { fireList, openList } from '../src/engine/events/list/fire';
import { postChips } from '../src/engine/events/banner';
import { threatStart } from '../src/engine/events/threats';
import { paperView } from '../src/engine/events/paper';

it('every list event: at most five chips, each a few words, no bracketed note', () => {
  const s0 = newGame({ seed: 12 }); s0.gold = 5000;
  for (const b of ['Farm', 'Work Yard', 'Mine', 'Tavern', 'Mess Hall']) s0.base.buildings[b] ??= makeBuilding(b);
  const [a, b] = s0.roster.mercs;
  for (const e of LIST_EVENTS) {
    const s = structuredClone(s0); fireList(s, e, { A: a!.id, B: b!.id, faction: 'kingdom', other: 'empire' }, []); openList(s, []);
    const p = s.events.log!.find(x => x.id === e.id)!, chips = postChips(s, p);
    expect(chips.length, e.id).toBeLessThanOrEqual(5);
    for (const c of chips) { expect(c.text.length, `${e.id}: ${c.text}`).toBeLessThanOrEqual(32); expect(c.text, e.id).not.toMatch(/[()[\];]/); }
    expect(p.gave ?? '', e.id).not.toMatch(/not built|not felt|setMorale/);
  }
}, 60000);

it("a raid's line is its story; its deadline and stakes are chips", () => {
  const s = newGame({ seed: 12 }); s.base.prestige.held = 400; s.events.raidNext = s.week; threatStart(s, []);
  const f = paperView(s).front.find(x => x.id.startsWith('threat.'))!;
  expect(f.line).not.toMatch(/\d|on the board|if left/);
  expect(f.chips.map(c => c.icon)).toEqual(['⚔️', '💀', '🪙', '🙁']);
});
