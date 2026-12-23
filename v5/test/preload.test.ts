// D-0720, D-0721 (design/preload.md): next week is prepared at the End week click and adopted on leaving the report; game facts
// freeze when a thing is shown; a ticket's recruit exists before the reveal. AI off throughout (fake replies only).
import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { P, aiRequests, choices, estimateQuest, newGame, shownSquad, step } from '../src/engine/index';
import type { Command, GameState, RecruitReq, Ticket } from '../src/engine/types';
import { newTicket, prepareUnit } from '../src/engine/roster';
import { clone } from '../src/engine/util';
import { questDrops } from '../src/engine/quest/board';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(forCmd(s, c), c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };
/** a new game whose first End week sends board quest `qi` with a filled squad (the run not played yet) */
const depart = (seed: number, qi = 1): GameState => { const s = newGame({ seed }); return go(s, { t: 'selectQuest', quest: s.quest.board[qi]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }); };
/** a new game whose first week ends with no quest (straight to the report) */
const skipWeek = (seed: number): GameState => go(newGame({ seed }), { t: 'skipQuest' }, { t: 'endWeek' });
/** the state as it stands without its run or its prepared week's own bookkeeping, to compare two ways of reaching the same week */
const core = (s: GameState) => { const x = clone(s) as Partial<GameState>; delete x.ai; delete x.history; return x; };

describe('D-0721 part 1: the prepared week', () => {
  it('the End week click prepares next week, hidden; leaving the report adopts it as made, and the real stream draws nothing for it', () => {
    for (const s0 of [skipWeek(4), go(depart(4), { t: 'goAll' }, { t: 'continue' })]) {
      const p = s0.prep!;
      expect(p.week).toBe(s0.week + 1);
      expect(s0.quest.board.some(q => p.board.some(x => x.id === q.id))).toBe(false); // hidden: the shown board is this week's
      const s1 = go(s0, { t: 'continue' });
      expect(s1.week).toBe(p.week);
      expect(s1.prep).toBeUndefined();
      expect(s1.quest.board).toEqual(p.board);
      const { log: _log, ...events } = s1.events; void _log; // D-1127: the real week's own posts (its moment of the week) sit in the log, not the prepared start's
      expect(events).toEqual(p.events);
      expect(s1.rng).toEqual(s0.rng);
    }
  });

  it('adopting gives the very week dealing it at the report would (nothing the start does is left out)', () => {
    for (const s0 of [skipWeek(6), go(depart(6), { t: 'goAll' }, { t: 'continue' })]) {
      const made = clone(s0);
      made.nextId = (JSON.parse(made.prep!.key) as unknown[])[1] as number; // the counter before the reserved ids (prepKey holds it)
      delete made.prep;
      const a = go(s0, { t: 'continue' }), b = go(made, { t: 'continue' });
      expect(core(a)).toEqual(core(b));
      expect(aiRequests(a).map(r => r.id).sort()).toEqual(aiRequests(b).map(r => r.id).sort());
    }
  });

  it('a week that does not resolve to the copy\'s key throws the prepared week away; the next week is made at the report', () => {
    const d = depart(5);
    d.prep!.key = 'not this week'; // D-0730: no Retreat any more; the key stays as the safety net
    const s = go(d, { t: 'goAll' });
    expect(s.phase).toBe('reward');
    expect(s.prep).toBeUndefined();
    expect(aiRequests(s).some(r => r.week === s.week + 1 && r.kind !== 'moment')).toBe(false); // its calls dropped with it (D-1127: the moment of the week's call is the real week's, living to its paper)
    const next = go(s, { t: 'continue' }, { t: 'continue' });
    expect(next.week).toBe(2);
    expect(next.quest.board).toHaveLength(3); // D-0991: three easy cards as built
  });

  it('the AI off: a seed and its commands play the same twice', () => {
    const play = (): GameState => go(depart(3, 0), { t: 'goAll' }, { t: 'continue' }, { t: 'continue' }, { t: 'skipQuest' }, { t: 'endWeek' }, { t: 'continue' });
    expect(JSON.stringify(play())).toBe(JSON.stringify(play()));
  });
});

describe('the threats of the week land on the real state, not only on the prepared copy', () => {
  /** a company at its first End week with `set` done to it: the week opened from the prepared copy, and dealt at the report */
  const opened = (set: (s: GameState) => void): { before: GameState; ways: GameState[] } => {
    const s = newGame({ seed: 4 }); set(s);
    const before = go(s, { t: 'skipQuest' }, { t: 'endWeek' }), dealt = clone(before);
    expect(before.prep).toBeTruthy();
    delete dealt.prep;
    return { before, ways: [go(before, { t: 'continue' }), go(dealt, { t: 'continue' })] };
  };
  it('a raid left takes its gold and gives everyone Raided, once, as its paper says', () => {
    for (const [gold, take] of [[5000, 400], [100, 40000]] as const) {
      const { before, ways } = opened(s => { s.gold = gold; s.events.raidedDue = [{ kind: 'raid', raiders: 'Bandits', take, lost: false, card: 'Bandits at the gates' }]; });
      const taken = Math.min(take, before.gold);
      expect(taken).toBeGreaterThan(0);
      for (const s of ways) {
        expect(s.gold).toBe(before.gold - taken);
        const post = s.events.log!.filter(e => e.id === 'threat.raided');
        expect(post.map(e => e.gaves![0])).toEqual([`−${Math.round(taken)} gold`]);
        for (const m of s.roster.mercs) expect(post[0]!.gaves![1]).toContain(`(−${Math.abs(m.moodlets!.find(x => x.kind === 'raided')!.points)} Morale points`);
        expect([s.events.raidedDue, s.events.raidedNow]).toEqual([undefined, undefined]);
      }
    }
  });
  it('a thrall that breaks out leaves its Job', () => {
    let n = 0;
    const { ways } = opened(s => {
      s.events.tiersDone = P.events.fromTier;
      const m = s.roster.mercs.at(-1)!;
      s.roster.mercs = s.roster.mercs.filter(x => x !== m);
      for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== m.id);
      s.roster.thralls = [{ ...m, thrall: true }];
      Object.values(s.base.buildings).find(b => b.jobs.length)!.jobs[0]!.workers.push(m.id);
      s.events.active = [];
      n = P.threats.escapeChance; P.threats.escapeChance = 1;
    });
    P.threats.escapeChance = n;
    for (const s of ways) {
      const q = s.quest.board.find(x => x.threat?.kind === 'escape')!;
      expect(q).toBeTruthy();
      expect(Object.values(s.base.buildings).some(b => b.jobs.some(j => j.workers.includes(q.threat!.unit!)))).toBe(false);
    }
  });
});

describe('D-0721 part 3: a ticket\'s recruit exists before the reveal', () => {
  /** an Inn-like ticket held now, its recruit prepared (as the Inn, an event, a prize or a Market buy does) */
  const held = (seed: number): { s: GameState; t: Ticket } => {
    const s = newGame({ seed }), t: Ticket = { id: 't9001', kind: 'recruit', star: 2, level: 1, leans: [], text: 'Stranger (recruit) ★★: a drifter', from: 'inn', week: 1 };
    s.roster.tickets.push(t);
    prepareUnit(s, t);
    s.screen = { name: 'unknowns' };
    return { s, t };
  };
  const recruitReq = (s: GameState, id: string) => aiRequests(s).find(r => r.id === `recruit:${id}`) as RecruitReq;
  /** a reply that takes another background than the engine did */
  const repick = (r: RecruitReq): Record<string, unknown> => ({
    background: r.offer.at(-1)!.name, name: 'Nessa Vane', bio: 'She came in with the salt carts and stayed.',
  });

  it('the reveal shows the prepared recruit and draws nothing; an answer before it sets its background', () => {
    const { s, t } = held(11), m0 = s.roster.hidden![t.id]!, r = recruitReq(s, m0.id);
    expect(r).toBeTruthy(); // asked when the ticket was made, not at the click
    const out = repick(r), s1 = go(s, { t: 'aiText', id: r.id, out }), hid = s1.roster.hidden![t.id]!;
    expect(hid.skills).toEqual(m0.skills); // D-1103 point 1628: the engine's
    expect(hid.traits.find(x => x.kind === 'background')!.name).toBe(out.background);
    expect(hid.name).toBe(m0.name); // D-1186: the engine's name stands (a name in the reply is ignored)
    const ab = aiRequests(s1).find(x => x.kind === 'abilities' && x.ref === hid.id);
    if (hid.battle.length || hid.improvised) expect(ab && [ab.kind === 'abilities' && ab.skill, ab.week]).toEqual([(hid.battle[0] ?? hid.improvised)!.skill, r.week]); // then its fight call, as long-lived
    const s2 = go(s1, { t: 'reveal', ticket: t.id }), met = s2.roster.met.at(-1)!;
    expect(met.id).toBe(hid.id);
    expect(met.skills).toEqual(hid.skills);
    expect(s2.rng).toEqual(s1.rng);
    expect(s2.roster.hidden?.[t.id]).toBeUndefined();
  });

  it('once revealed, a late answer writes the text only (D-1186: never the name)', () => {
    const { s, t } = held(12), m0 = s.roster.hidden![t.id]!, r = recruitReq(s, m0.id);
    const s1 = go(s, { t: 'reveal', ticket: t.id }), shown = s1.roster.met.at(-1)!;
    const s2 = go(s1, { t: 'aiText', id: r.id, out: repick(r) }), late = s2.roster.met.at(-1)!;
    expect(late.skills).toEqual(shown.skills);
    expect(late.battle).toEqual(shown.battle);
    expect(late.name).toBe(shown.name);
    expect(late.backstory).toBe('She came in with the salt carts and stayed.');
  });

  it('the same ticket rolls the same recruit whenever it is rolled (prepared or at the reveal)', () => {
    const a = held(13), b = newGame({ seed: 13 });
    b.roster.tickets.push(clone(a.t));
    b.screen = { name: 'unknowns' };
    const ma = go(a.s, { t: 'reveal', ticket: a.t.id }).roster.met.at(-1)!, mb = go(b, { t: 'reveal', ticket: a.t.id }).roster.met.at(-1)!;
    expect(mb.skills).toEqual(ma.skills);
    expect(mb.name).toBe(ma.name);
  });

  it('the squad departs carrying the quest\'s Unknowns: their recruits are rolled then and are the ones met on the Reward screen', () => {
    for (let seed = 1; seed <= 12; seed++) {
      // E-0387: the fixture builds the drop it needs (a loot pull rarely puts a unit ticket on a node, E-0382): a recruit in the card's treasure (D-1103 point 153)
      const s0 = newGame({ seed }), q = s0.quest.board[1]!, chest = q.nodes.find(n => n.kind === 'treasure');
      if (chest?.kind === 'treasure') chest.drops.push({ kind: 'ticket', ticket: newTicket(s0, 'recruit', 2, q.level, 'quest'), value: 0, tier: 0 });
      const s = go(s0, { t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }), run = s.quest.run!;
      const ts = questDrops(run.quest).flatMap(d => (d.kind === 'ticket' && d.ticket.kind !== 'relic' ? [d.ticket] : []));
      if (!ts.length) continue;
      for (const t of ts) expect(s.roster.hidden?.[t.id]).toBeTruthy();
      const r = go(s, { t: 'goAll' });
      const t = r.roster.tickets.find(x => ts.some(y => y.id === x.id));
      if (!t) continue;
      const want = r.roster.hidden![t.id]!, met = go({ ...r, phase: 'plan', screen: { name: 'unknowns', from: 'base' } }, { t: 'reveal', ticket: t.id }).roster.met.at(-1)!; // D-1102 point 6: opened on the Unknowns screen; the rolled recruit is still the one met
      expect(met.skills).toEqual(want.skills);
      return;
    }
    throw new Error('no won departure with a unit drop in seeds 1-12');
  });
});
