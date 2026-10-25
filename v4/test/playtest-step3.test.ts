// Regression tests for bugs found playtesting the core loop by hand (test/playtest-step2-3.md).
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine/index';
import type { Ability, Campaign, Command, GameState } from '../src/engine/types';
import { fightChoices } from '../src/engine/fight';
import { depart, enterNode } from '../src/engine/campaign/run';
import { makeTicket } from '../src/engine/campaign/board';
import { ticketLine } from '../src/engine/text';
import { seedRng } from '../src/engine/rng';
import { foe, merc, setup } from './fixtures/units';

const camp = (s: GameState): Campaign => s.campaign!;
const fresh = (seed: number): GameState => newGame({ seed, mode: 'campaign' });
const doCmd = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};

describe('the reserve slot (playtest: taking the reserved quest wasted the slot that week)', () => {
  it('reserving over the reserve puts the old one back on the board, takeable this week', () => {
    let s = fresh(11);
    const [a, b] = camp(s).board;
    a!.expires = b!.expires = camp(s).week + 1; // a quest expiring this week offers no reserve
    s = doCmd(s, { t: 'reserve', quest: a!.id });
    s = doCmd(s, { t: 'reserve', quest: b!.id });
    expect(camp(s).reserve!.id).toBe(b!.id);
    expect(choices(s).some(c => c.cmd.t === 'plan' && c.cmd.quest === a!.id)).toBe(true);
  });
});

describe('the Lv 3 skill pick is shown at the pick (playtest: the player picked blind, D-0104)', () => {
  it('each pick choice names the skill star and the two cards it comes with (D-0244)', () => {
    const s = fresh(3), k = camp(s), u = k.roster[0]!;
    u.level = 2; u.career!.xp = 200; k.gold = 500; k.phase = 'shop';
    const s2 = doCmd(s, { t: 'open', place: 'Training Hall' });
    const picks = choices(s2).filter(c => c.cmd.t === 'levelUp' && c.cmd.merc === u.id);
    expect(picks.length).toBe(6); // 3 skills × 2 offered stats (D-0253)
    for (const c of picks) expect(c.label).toMatch(/learn \S.* \([A-Z+]+\) ★[★½]*, cards: .+, .+/); // D-0218: the skill's attribute
  });
});

describe('Beneath me (playtest: Lv 4 mercs went to 76 stress on node 1 of a Lv 1 quest, unannounced; D-0105)', () => {
  it('the per-node stress is the flat amount, and departure says who feels it', () => {
    const s = fresh(5), k = camp(s);
    const q = k.board[0]!;
    q.level = 1;
    const squad = k.roster.slice(0, q.size).map(u => u.id);
    k.roster.forEach(u => { u.level = 4; u.stress = 0; });
    const ev: never[] = [];
    depart(s, k, q, squad, ev);
    expect((ev as { text: string }[]).some(e => /beneath them/.test(e.text))).toBe(true);
    const ev2: never[] = [];
    enterNode(s, k, ev2);
    const g = k.roster.find(u => u.id === squad[0])!;
    expect(g.stress).toBe(25);
  });
});

describe('a cleanse that hurts its ally (playtest: Cauterize Wounds burned clean allies to death)', () => {
  const cauterize: Ability = {
    id: 'Fire|Cauterize Wounds', name: 'Cauterize Wounds', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [3, 4] }, effects: [],
    hit: { power: 0.5, type: 'Physical' },
    rider: { target: { side: 'ally' }, effects: [{ k: 'hurt', type: 'Fire', power: 0.2 }, { k: 'cleanse', what: ['bleed', 'poison', 'burn'] }] as Ability['effects'], atkFrom: [3, 4] },
  };
  it('alone (no foe in reach) it is offered only on allies with an ailment, and the preview names the price', () => {
    const m = merc('m', { abilities: [cauterize] }), m2 = merc('m2'), m3 = merc('m3'), f = foe('f');
    const { s, c } = setup([m2, m3, m], [f]);
    c.f.acting = 'm';
    const picks = () => fightChoices(s).filter(x => x.cmd.t === 'ability' && x.cmd.ability === 'Fire|Cauterize Wounds');
    expect(picks().length).toBe(0); // foe only at rank 1, everyone clean: nothing worth doing
    m3.stacks.push({ kind: 'bleed', potency: 2, count: 2, source: 'f' });
    expect(picks().length).toBe(1);
    expect(picks()[0]!.preview!.note).toMatch(/hurts the ally \(🪙2 Fire\)/); // D-0255: round(20% × 10 coins)
  });
});

describe('fallback text', () => {
  it('a recruit ticket line uses "an" before a vowel', () => {
    const r = seedRng(1);
    for (let i = 0; i < 40; i++) {
      const t = makeTicket(r, 'recruit', 1, 1, 'the manor');
      expect(ticketLine(t, 'the manor')).not.toMatch(/\ba [aeiou]/i);
    }
  });
});
