// D-1103 point 1139: the quest board holds the side quests (point 1166: were "fetch quests"): the Contracts Office's offers, the Merc loans too
// (point 1166), and the Broker's Hall's captive requests, with the requests screen's own choices (same ids, same commands); the slider and the leans stay there.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { BROKER, OFFICE } from '../src/engine/contracts';
import { PIT, newMerc } from '../src/engine/roster';
import { idNum } from '../src/engine/util';
import { renderScreen } from '../src/cli/screen';
import type { CaptiveRequest, Choice, GameState, LoanOffer, SupplyOffer } from '../src/engine/types';

const supply: SupplyOffer = { id: 'o901', kind: 'supply', status: 'open', client: 'a caravan master', text: 'a caravan master wants 10 wood for 22 gold.', good: 'wood', qty: 10, price: 22, until: 12 };
const loan: LoanOffer = { id: 'o902', kind: 'loan', status: 'open', client: 'the village reeve', text: 'the village reeve needs a hand with Cooking.', skill: 'Cooking', level: 1, fee: 40, xp: 20, until: 12 };

/** A base on the quest board with the office (a Supply and a Merc loan on its board), the Hall (one easy request) and a captive that fills it. */
function base(): { s: GameState; cap: string } {
  const s = newGame({ seed: 5 });
  s.phase = 'plan'; s.week = 10; s.gold = 200;
  s.base.buildings[OFFICE] = makeBuilding(OFFICE);
  s.base.buildings.Prison = makeBuilding('Prison');
  s.base.buildings[PIT] = makeBuilding(PIT);
  s.base.buildings[BROKER] = makeBuilding(BROKER);
  for (const m of s.roster.mercs) { m.skills.Cooking = { star: 3, level: 3, xp: 0 }; m.level = 11; }
  s.stock = { ...s.stock, wood: 40 };
  s.contracts.offers = [{ ...supply }, { ...loan }]; s.contracts.closed = '';
  const c = newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Cooking', star: 3, strength: 'guaranteed' }] });
  c.skills.Cooking = { ...c.skills.Cooking!, level: 11, xp: 0 }; c.obedience = { ...c.obedience!, level: 11 };
  s.roster.pens.push(c);
  const r: CaptiveRequest = { id: 'br1', kind: 'captive', status: 'open', difficulty: 'easy', level: 11, asks: [{ skill: 'Cooking', level: 11 }], trait: null, askXp: 480, budget: 840, weeks: 3, until: 15, pay: { gold: 420, drops: [] }, client: 'a guild factor', text: 'x' };
  s.broker = { level: 11, requests: [r], lean: [], taken: { captive: 0, gold: 0 } };
  s.screen = { name: 'board' };
  return { s, cap: c.id };
}
const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };

describe('D-1103 point 1139: fetch quests on the quest board', () => {
  it('the board lists the Supply delivery, the request fill and both rerolls, with the requests screen\'s ids; the Merc loan too (point 1166); no slider, no lean', () => {
    const { s, cap } = base();
    const ids = choices(s).map(c => c.id);
    expect(ids).toContain('ca1');                     // deliver the Supply
    expect(ids).toContain('cd1');                     // reroll it
    expect(ids).toContain(`hf1u${idNum(cap)}`);       // sell the captive to the request
    expect(ids).toContain('hr1');                     // reroll the request
    expect(ids.some(id => /^cl2m/.test(id))).toBe(true); // D-1103 point 1166: the Merc loan is a side quest too
    expect(ids.filter(id => /^h[lt]/.test(id))).toEqual([]);                 // the asked level and the leans too
    const onScreen = choices({ ...s, screen: { name: 'contracts', from: 'base' } });
    for (const id of ['ca1', 'cd1', `hf1u${idNum(cap)}`, 'hr1']) expect(onScreen.find(c => c.id === id)?.cmd).toEqual(choices(s).find(c => c.id === id)?.cmd);
    expect(onScreen.some(c => /^cl2m/.test(c.id))).toBe(true); // the loan is still offered there
  });

  it('a delivery and a sale from the board apply as on the requests screen, and the board stays open', () => {
    const { s, cap } = base();
    let t = play(s, choices(s).find(c => c.id === 'ca1')!);
    expect(t.contracts.offers[0]!.status).toBe('done');
    expect(t.stock.wood).toBe(30);
    expect(t.screen.name).toBe('board');
    t = play(t, choices(t).find(c => c.id === `hf1u${idNum(cap)}`)!);
    expect(t.broker!.requests[0]!.status).toBe('done');
    expect(t.roster.pens.some(x => x.id === cap)).toBe(false);
  });

  it('the text board lists the side quests with their ids (text-UI parity)', () => {
    const { s } = base();
    const out = renderScreen(s, choices(s));
    expect(out).toMatch(/SIDE QUESTS/);
    expect(out).toMatch(/ca1 delivers/);
    expect(out).toMatch(/a guild factor/);
    expect(out).toMatch(/SIDE QUESTS[\s\S]*Merc loan/); // point 1166
  });
});

describe('D-1103 point 1179: a side quest dealt this week is marked NEW', () => {
  it('an offer and a request carry the week they were dealt; the text board marks this week\'s NEW', () => {
    const { s } = base();
    s.contracts.offers[0]!.dealt = s.week; s.broker!.requests[0]!.dealt = s.week - 1;
    const out = renderScreen({ ...s, screen: { name: 'board' } } as GameState, choices({ ...s, screen: { name: 'board' } } as GameState));
    expect(out).toMatch(/1\. NEW /);
    expect(out).not.toMatch(/NEW \[easy/);
  });
});
