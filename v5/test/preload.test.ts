// D-0720, D-0721 (design/preload.md): next week is prepared at the End week click and adopted on leaving the report; game facts
// freeze when a thing is shown; a ticket's recruit exists before the reveal. AI off throughout (fake replies only).
import { describe, expect, it } from 'vitest';
import { P, aiRequests, choices, estimateQuest, newGame, shownSquad, step } from '../src/engine/index';
import type { Command, GameState, QuestReq, RecruitReq, Ticket } from '../src/engine/types';
import { prepareUnit } from '../src/engine/roster';
import { clone } from '../src/engine/util';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(s, c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };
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
      expect(s1.quest.market).toEqual(p.market);
      expect(s1.events).toEqual(p.events);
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
    expect(aiRequests(s).some(r => r.week === s.week + 1)).toBe(false); // its calls dropped with it
    const next = go(s, { t: 'continue' }, { t: 'continue' });
    expect(next.week).toBe(2);
    expect(next.quest.board).toHaveLength(3); // D-0991: three easy cards as built
  });

  it('the prepared quests\' AI calls are asked at the click and live through the week turn', () => {
    const s = depart(7), p = s.prep!;
    const ids = p.board.map(q => `quest:${q.id}`);
    expect(aiRequests(s).filter(r => ids.includes(r.id)).map(r => r.week)).toEqual([2, 2, 2]);
    const after = go(s, { t: 'goAll' }, { t: 'continue' }, { t: 'continue' });
    expect(aiRequests(after).filter(r => ids.includes(r.id))).toHaveLength(3); // not answered (AI off): still waiting, now for the shown board
  });

  it('the AI off: a seed and its commands play the same twice', () => {
    const play = (): GameState => go(depart(3, 0), { t: 'goAll' }, { t: 'continue' }, { t: 'continue' }, { t: 'skipQuest' }, { t: 'endWeek' }, { t: 'continue' });
    expect(JSON.stringify(play())).toBe(JSON.stringify(play()));
  });
});

describe('D-0721 part 2: facts freeze when shown', () => {
  /** a reply to a quest call that picks other twists and checks than the engine did, and a new title */
  const reply = (r: QuestReq, title: string): Record<string, unknown> => {
    const mods = [...r.mods.deal].reverse().filter((m, _, all) => !(m === 'Single target' && all.includes('Swarm'))).slice(0, r.mods.n);
    return { mods, checks: [...r.checks.deal].reverse().slice(0, r.checks.n), title, foes: [], boss: 'Old Rot', hook: 'Clear them out before the rains come.' };
  };
  const questReq = (s: GameState, id: string) => aiRequests(s).find(r => r.id === `quest:${id}`) as QuestReq;

  it('an answer on a prepared quest sets its twists and checks; on a shown quest it writes the text only, the odds unmoved', () => {
    const s = depart(2), pq = s.prep!.board.find(q => questReq(s, q.id).checks.n)!;
    const pr = questReq(s, pq.id), out = reply(pr, 'Ash and Ember');
    const s1 = go(s, { t: 'aiText', id: pr.id, out }), q1 = s1.prep!.board.find(q => q.id === pq.id)!;
    expect(q1.mods).toEqual(out.mods);
    expect(q1.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : []))[0]).toBe((out.checks as string[])[0]);
    expect(q1.title).toBe('Ash and Ember');

    const w = newGame({ seed: 2 }), sq = w.quest.board.find(q => questReq(w, q.id).checks.n)!; // week 1's board is shown from the start
    const sr = questReq(w, sq.id), squad = shownSquad(w, sq), odds = estimateQuest(w, sq, squad);
    const w1 = go(w, { t: 'aiText', id: sr.id, out: reply(sr, 'Ash and Ember') }), q2 = w1.quest.board.find(q => q.id === sq.id)!;
    expect(q2.title).toBe('Ash and Ember');
    expect([q2.mods, q2.nodes, q2.weak, q2.resist, q2.immune]).toEqual([sq.mods, sq.nodes, sq.weak, sq.resist, sq.immune]);
    expect(estimateQuest(w1, q2, squad)).toEqual(odds);
  });

  it('a check swapped on a prepared quest stays quest-ending only on a skill the board squad passes at least half the time', () => {
    const s = depart(2), pq = s.prep!.board.find(q => questReq(s, q.id).checks.n >= 1)!, r = questReq(s, pq.id);
    const at = pq.nodes.findIndex(n => n.kind === 'check'), node = pq.nodes[at]!;
    if (node.kind !== 'check') throw new Error('check');
    const other = r.checks.deal.find(k => k !== node.skill)!;
    const land = (gate: string[]) => {
      const x = clone(s), q = x.prep!.board.find(y => y.id === pq.id)!, n = q.nodes[at]!;
      if (n.kind !== 'check') throw new Error('check');
      n.fail = { kind: 'fail', amount: 0 };
      q.deal!.gate = gate as typeof node.skill[];
      const y = go(x, { t: 'aiText', id: r.id, out: { checks: [other, ...r.checks.deal.filter(k => k !== other)].slice(0, r.checks.n), title: 'Gate Test' } });
      return y.prep!.board.find(z => z.id === pq.id)!.nodes[at]!;
    };
    const kept = land([other]), lost = land([node.skill]);
    expect(kept.kind === 'check' && [kept.skill, kept.fail.kind]).toEqual([other, 'fail']);
    expect(lost.kind === 'check' && [lost.skill, lost.fail.kind]).toEqual([other, 'shrink']);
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
  /** a reply that picks other skills than the engine did */
  const repick = (r: RecruitReq): Record<string, unknown> => ({
    work: [...r.work.deal].reverse().slice(0, r.work.n), battle: [...r.battle.deal].reverse().slice(0, r.battle.n), name: 'Nessa Vane', bio: 'She came in with the salt carts and stayed.',
  });

  it('the reveal shows the prepared recruit and draws nothing; an answer before it sets its skills', () => {
    const { s, t } = held(11), m0 = s.roster.hidden![t.id]!, r = recruitReq(s, m0.id);
    expect(r).toBeTruthy(); // asked when the ticket was made, not at the click
    const out = repick(r), s1 = go(s, { t: 'aiText', id: r.id, out }), hid = s1.roster.hidden![t.id]!;
    if (r.work.n && !r.work.deal.slice(0, r.work.n).every(k => (out.work as string[]).includes(k))) expect(hid.skills).not.toEqual(m0.skills);
    expect(hid.name).toBe('Nessa Vane');
    const ab = aiRequests(s1).find(x => x.kind === 'abilities' && x.ref === hid.id);
    if (hid.battle.length || hid.improvised) expect(ab && [ab.kind === 'abilities' && ab.skill, ab.week]).toEqual([(hid.battle[0] ?? hid.improvised)!.skill, r.week]); // then its fight call, as long-lived
    const s2 = go(s1, { t: 'reveal', ticket: t.id }), met = s2.roster.met.at(-1)!;
    expect(met.id).toBe(hid.id);
    expect(met.skills).toEqual(hid.skills);
    expect(s2.rng).toEqual(s1.rng);
    expect(s2.roster.hidden?.[t.id]).toBeUndefined();
  });

  it('once revealed, a late answer writes the name and text only', () => {
    const { s, t } = held(12), m0 = s.roster.hidden![t.id]!, r = recruitReq(s, m0.id);
    const s1 = go(s, { t: 'reveal', ticket: t.id }), shown = s1.roster.met.at(-1)!;
    const s2 = go(s1, { t: 'aiText', id: r.id, out: repick(r) }), late = s2.roster.met.at(-1)!;
    expect(late.skills).toEqual(shown.skills);
    expect(late.battle).toEqual(shown.battle);
    expect(late.name).toBe('Nessa Vane');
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
      const easy = P.quest.mult.easy!;
      P.quest.mult.easy = 4 * easy; // D-1019: a week-1 easy card's budget (about 18 gold) holds no Unknown; this test wants a card with a unit drop
      const tw = P.loot.ticketWeights; P.loot.ticketWeights = { recruit: 0.5, captive: 0.3, material: 0.2 }; // E-0382: the fitted weights deal unit tickets almost only in boxes; this test wants a ticket on a node
      const s = depart(seed), run = s.quest.run!;
      P.quest.mult.easy = easy; P.loot.ticketWeights = tw;
      const ts = run.quest.nodes.flatMap(n => (n.drop?.kind === 'ticket' && n.drop.ticket.kind !== 'material' ? [n.drop.ticket] : []));
      if (!ts.length) continue;
      for (const t of ts) expect(s.roster.hidden?.[t.id]).toBeTruthy();
      const r = go(s, { t: 'goAll' });
      const t = r.roster.tickets.find(x => ts.some(y => y.id === x.id));
      if (!t) continue;
      const want = r.roster.hidden![t.id]!, met = go({ ...r, phase: 'plan', screen: { name: 'unknowns', from: 'base' } }, { t: 'reveal', ticket: t.id }).roster.met.at(-1)!; // D-1102 point 6: opened on the Unknowns screen; the rolled recruit is still the one met
      expect(met.skills).toEqual(want.skills);
      return;
    }
    throw new Error('no departure with a unit drop banked in seeds 1-12');
  });
});
