// D-0599: quest dialogue reacts to what happened. The run is foreseen at departure on a copy (the real state untouched), the
// departure call is given the facts, the stage and the Reward screen say the lines for what really happened, stock lines without the AI.
import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { hardGame } from './unlock-helpers';
import { aiRequests, newGame, rewardComment, step, type GameEvent, type GameState, type NodeFacts, type RunReq } from '../src/engine';
import { advanceRun } from '../src/engine/quest';
import { factWords, foresee, foreseeCopy, injuryWords } from '../src/engine/quest/foresee';
import { callName, endTalk, speaksAfter, stockAfter, stockIntro } from '../src/engine/quest/dialogue';
import { applyAiText } from '../src/engine/text';
import { promptFor } from '../src/ai';
import { clone } from '../src/engine/util';
import { renderScreen, textChoices } from '../src/cli/screen';

/** a game at its first departure: board quest `qi` (made for a squad of `size`, `up` levels harder), the squad filled, End week */
function depart(seed: number, qi = 0, size: 1 | 2 | 3 = 3, up = 0): GameState {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed }); // D-0804: the hard card (index 2) needs the War Room's Hard quests
  const q = s.quest.board[qi]!;
  q.size = size; q.level += up;
  for (const n of q.nodes) if (n.kind === 'fight') delete n.line; // E-0387: the foes re-dealt (makeFoes' seeded line) for this squad and level
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  if (!s.quest.run) throw new Error(`seed ${seed}: no run`);
  return s;
}
const playAll = (s: GameState): GameEvent[] => { const ev: GameEvent[] = []; while (s.quest.run && !s.quest.run.result) advanceRun(s, ev); return ev; };
const reqs = (s: GameState) => ({ before: aiRequests(s).find(r => r.kind === 'run' && !r.after) as RunReq, after: aiRequests(s).find(r => r.kind === 'run' && r.after) as RunReq });

describe('D-0599 the run foreseen at departure', () => {
  it('leaves the state byte-identical, and the real run then plays node by node as foreseen (several seeds and quests)', () => {
    let downs = 0;
    for (let seed = 1; seed <= 8; seed++) for (const [qi, size, up] of [[0, 1, 0], [1, 2, 2], [2, 3, 4]] as const) {
      const s = depart(seed, qi, size, up), json = JSON.stringify(s);
      const again = foresee(s);
      expect(JSON.stringify(s)).toBe(json);                      // nothing moved, the rng included
      expect(again).toEqual(s.quest.run!.foreseen);               // and foreseeing is the same twice
      playAll(s);
      const run = s.quest.run!, f = run.foreseen!;
      expect(run.facts).toEqual(f.nodes);
      expect([run.result, run.at]).toEqual([f.result, f.at]);
      downs += f.nodes.flatMap(n => n.down ?? []).length;
    }
    expect(downs).toBeGreaterThan(0); // the sample saw a merc go down
  });
});

describe('D-0599 stock lines keyed by the facts (AI off)', () => {
  const s = depart(3), run = s.quest.run!, [a, b, c] = run.squad as [string, string, string];
  const first = (id: string): string => s.roster.mercs.find(m => m.id === id)!.name.split(' ')[0]!;
  const fight = (x: Partial<NodeFacts>): NodeFacts => ({ index: 0, kind: 'fight', outcome: 'win', down: [], ...x });

  it('a merc who went down: a squadmate speaks to them by name, then they answer; the same on a replay', () => {
    const f = fight({ down: [{ unit: b, injury: 'Broken Arm' }], top: { unit: a, share: 0.4 } });
    const lines = stockAfter(s, run, f);
    expect(lines).toHaveLength(2);
    expect(lines[0]!.speaker).not.toBe(b);
    expect(lines[0]!.text).toContain(first(b));
    expect(lines[1]!.speaker).toBe(b);
    expect(stockAfter(clone(s), clone(run), f)).toEqual(lines);
  });

  it('the top damage dealer is named by a squadmate; a solo merc who went down says the hurt line itself', () => {
    const lines = stockAfter(s, run, fight({ top: { unit: c, share: 0.7 } }));
    expect(lines[0]!.speaker).not.toBe(c);
    expect(lines[0]!.text).toContain(first(c));
    const solo = { ...clone(run), squad: [a] };
    const one = stockAfter(s, solo, fight({ down: [{ unit: a, injury: 'Cracked Rib' }] }));
    expect(one).toHaveLength(1);
    expect(one[0]!.speaker).toBe(a);
  });

  it('a check: the one who tried speaks, by pass or fail', () => {
    for (const passed of [true, false]) {
      const l = stockAfter(s, run, { index: 1, kind: 'check', skill: 'Lore', actor: c, passed, ends: false });
      expect(l.map(x => x.speaker)).toEqual([c]);
    }
  });
});

describe('D-1072 the Reward comment talks about one thing the run did, dealt per merc', () => {
  it('each living merc gets a topic, no two the same, at most one on the purse; the departure call names each; the stock lines follow it and vary', () => {
    const topics = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) for (const [qi, size, up] of [[0, 3, 0], [1, 3, 3], [2, 3, 5]] as const) {
      const s = depart(seed, qi, size, up), run = s.quest.run!, talk = endTalk(s, run), ids = Object.keys(talk);
      const alive = run.squad;
      expect(ids.sort()).toEqual([...alive].sort());
      const keys = ids.map(id => `${talk[id]!.topic}:${talk[id]!.about}`);
      expect(new Set(keys).size).toBe(keys.length);
      expect(ids.filter(id => ['full', 'part', 'none'].includes(talk[id]!.topic)).length).toBeLessThanOrEqual(1);
      for (const id of ids) topics.add(talk[id]!.topic);
      const pa = promptFor(reqs(s).after);
      for (const id of ids) expect(pa.user).toContain(`Home talk, ${id}: ${talk[id]!.words}.`);
      playAll(s);
      const lines = run.squad.map(id => rewardComment(s, run, id)).filter(Boolean);
      expect(new Set(lines).size).toBe(lines.length); // a squad never says the same line twice
    }
    expect(topics.size).toBeGreaterThanOrEqual(6); // the comments range over the run, not one subject
  });
});

describe('D-1103 point 1038: a worn item (Padded jack, Whetstone) pays off in any fight', () => {
  it('a merc with the Padded jack or Whetstone through a fight never says it carried it for nothing', () => {
    let good = 0;
    for (let seed = 1; seed <= 12; seed++) for (const item of ['jack', 'whetstone'] as const) {
      const s = depart(seed, 0, 3, 0), run = s.quest.run!;
      run.items = Object.fromEntries(run.squad.map(id => [id, item]));
      const fought = (run.foreseen?.nodes ?? []).some(n => n.kind === 'fight'), talk = endTalk(s, run);
      for (const t of Object.values(talk)) {
        if (fought) expect(t.topic).not.toBe('itemIdle');
        if (t.topic === 'itemGood') good++;
      }
    }
    expect(good).toBeGreaterThan(0);
  });
});

describe('the designer 2026-12-21: packed the salts or the jack and got hurt anyway', () => {
  it('a hurt merc with the Smelling salts or the Padded jack talks of its kit not keeping it from harm, never of it paying off', () => {
    let hurtKit = 0;
    for (let seed = 1; seed <= 12; seed++) for (const item of ['jack', 'salts', 'whetstone'] as const) {
      const s = depart(seed, 0, 3, 0), run = s.quest.run!, fight = run.foreseen?.nodes.find(n => n.kind === 'fight');
      if (!fight) continue;
      run.items = Object.fromEntries(run.squad.map(id => [id, item]));
      fight.down = run.squad.map(unit => ({ unit, injury: '1' }));
      for (const t of Object.values(endTalk(s, run))) {
        if (item === 'whetstone') expect(t.topic).not.toBe('itemHurt'); // a weapon item was never packed against harm
        else expect(t.topic).not.toBe('itemGood');
        if (t.topic === 'itemHurt') { hurtKit++; expect(t.words).toMatch(/they packed not keeping them from getting hurt$/); }
      }
    }
    expect(hurtKit).toBeGreaterThan(0);
  });
});

describe('D-1075 the intro and the boss on the way home', () => {
  it('the first node opens with the squad\'s words on the quest (stock: two mercs; the plan-time call\'s once it lands); later nodes have none', () => {
    const s = depart(3, 0, 3), run = s.quest.run!, ev: GameEvent[] = [];
    const stock = stockIntro(s, run);
    expect(stock).toHaveLength(2);
    expect(new Set(stock.map(l => l.speaker)).size).toBe(2);
    advanceRun(s, ev);
    const intro = ev.filter(e => e.t === 'speech' && e.moment === 'intro');
    expect(intro.map(e => e.t === 'speech' && e.line)).toEqual(stock.map(l => l.text));
    const ev2: GameEvent[] = [];
    if (!run.result) advanceRun(s, ev2);
    expect(ev2.some(e => e.t === 'speech' && e.moment === 'intro')).toBe(false);
    const t = depart(3, 0, 3), before = aiRequests(t).find(r => r.kind === 'run' && !r.after) as RunReq, ids = before.party.map(m => m.id);
    expect(JSON.stringify(promptFor(before).schema)).toContain('"intro"');
    applyAiText(t, { t: 'aiText', id: before.id, out: { intro: [{ speaker: ids[0], text: 'Bandits again? Easy money.' }] } }, []);
    const ev3: GameEvent[] = [];
    advanceRun(t, ev3);
    expect(ev3.find(e => e.t === 'speech' && e.moment === 'intro')).toMatchObject({ unit: ids[0], line: 'Bandits again? Easy money.' });
  });
  it('a boss felled easily or after a hard fight, or a boss that won, is a topic on the way home', () => {
    const seen = new Set<string>();
    // E-0387 section 4: easy quests have no boss (an elite-led fight), so the boss is read on the medium and hard cards
    for (let seed = 1; seed <= 40; seed++) for (const [qi, size] of [[2, 3], [2, 2], [3, 3]] as const) { // the medium cards (squads of 3 and 2) and the hard one
      const s = depart(seed, qi, size, 0), run = s.quest.run!, f = run.foreseen!;
      const boss = f.nodes.find(n => { const q = run.quest.nodes[n.index]; return q?.kind === 'fight' && q.boss; });
      const all = Object.values(endTalk(s, run)).map(t => t.topic);
      for (const t of all) seen.add(t);
      if (!boss || boss.outcome === 'win') expect(all).not.toContain('bossLost');
      if (!boss?.killer) expect(all.some(t => t === 'bossEasy' || t === 'bossHard')).toBe(false);
    }
    expect([...seen].filter(t => t.startsWith('boss')).length).toBeGreaterThanOrEqual(2);
  });
});

describe('designer 2026-11-20: mercs comment on the battle items they packed, when they take effect', () => {
  const ITEM_LINES = ['Good thing I packed this.', 'Knew that would come in handy.', 'Glad I brought that along.', 'That kit paid for itself.', 'Told you it was worth packing.'];
  /** seed 3's first quest (seed 1's draught no longer fires once the loot reshuffled the dice, D-1098; seed 2's once E-0383's numbers did) with a Healing draught, a Shrapnel Bomb and Smelling salts packed, foreseen again with the pack; R99: the bomb works only on a quest with its skin, so the card is Iron-skinned */
  function packed(): GameState {
    const s = depart(3), run = s.quest.run!, [a, b, c] = run.squad as [string, string, string];
    run.items = { [a]: 'draught', [b]: 'bomb-physical', [c]: 'salts' }; run.spent = {}; run.quest.mods = ['Iron-skinned'];
    run.foreseen = foresee(s);
    return s;
  }

  it('an item that fires is in its node facts and fact words; the real run plays as foreseen, the dice the same as the foreseeing copy', () => {
    const s = packed(), run = s.quest.run!, [a, b] = run.squad as [string, string];
    const copy = foreseeCopy(s).copy;
    playAll(s);
    expect(run.facts).toEqual(run.foreseen!.nodes);
    expect(s.rng).toEqual(copy.rng); // the facts and words read the fight's result: no die drawn for them
    const drank = run.facts!.find(n => n.items?.some(x => x.unit === a && x.item === 'draught'))!;
    expect(drank).toBeTruthy();
    expect(run.facts!.filter(n => n.items?.some(x => x.item === 'draught'))).toHaveLength(1); // once a quest
    expect(run.facts!.filter(n => n.kind === 'fight').every(n => n.items?.some(x => x.unit === b && x.item === 'bomb-physical'))).toBe(true); // a bomb every fight
    const words = factWords(s, drank, run.quest.bossName);
    expect(words).toContain(`${callName(s, run.squad, a)} drank the Healing draught`);
    expect(words).toContain(`${callName(s, run.squad, b)} threw the Shrapnel Bomb`);
    expect(speaksAfter(s, run, drank)).toBe(true); // a once-a-quest item used up: the node speaks
  });

  it('the stock line after it is said by the merc who used it; a down outranks it; picking it draws no die', () => {
    const s = packed(), run = s.quest.run!, [a, b] = run.squad as [string, string];
    const fight = (x: Partial<NodeFacts>): NodeFacts => ({ index: 0, kind: 'fight', outcome: 'win', down: [], ...x });
    const rng = JSON.stringify(s.rng);
    const used = stockAfter(s, run, fight({ items: [{ unit: a, item: 'draught' }] }));
    expect(used[0]).toMatchObject({ speaker: a });
    expect(ITEM_LINES).toContain(used[0]!.text);
    const bomb = stockAfter(s, run, fight({ items: [{ unit: b, item: 'bomb-physical' }] }));
    expect(bomb.some(l => l.speaker === b && ITEM_LINES.includes(l.text))).toBe(true);
    const down = stockAfter(s, run, fight({ down: [{ unit: b, injury: 'Broken Arm' }], items: [{ unit: a, item: 'draught' }] }));
    expect(ITEM_LINES).not.toContain(down[0]!.text);
    expect(JSON.stringify(s.rng)).toBe(rng);
    // the Map on its carrier's check, in words
    expect(factWords(s, { index: 1, kind: 'check', skill: 'Survival', actor: a, passed: true, items: [{ unit: a, item: 'map' }] }, '')).toContain('used the Map');
  });
});

describe('D-0599 the two run calls', () => {
  /** a three-merc departure whose foreseen run has a merc going down */
  const find = (): GameState => {
    for (let seed = 1; seed <= 30; seed++) for (const up of [3, 5, 7]) {
      const s = depart(seed, 0, 3, up);
      if (s.quest.run!.squad.length === 3 && s.quest.run!.foreseen!.nodes.some(n => n.down?.length)) return s;
    }
    throw new Error('no three-merc run with a merc down');
  };

  it('the before call holds no outcome; the departure call holds the foreseen facts and asks only for the real branch', () => {
    const s = find(), { before, after } = reqs(s), run = s.quest.run!;
    const pb = promptFor(before), pa = promptFor(after);
    expect(`${pb.system}\n${pb.user}`).not.toMatch(/went down|won;|killing blow|End:|dealt the most/);
    expect(JSON.stringify(pb.schema)).not.toMatch(/"(win|pass|fail|after|end|retreat|reward)"/);
    const downed = run.foreseen!.nodes.flatMap(n => n.down ?? [])[0]!;
    const name = callName(s, run.squad, downed.unit);
    expect(pa.user).toContain(`${name} went down (injury: ${injuryWords(downed.injury)})`);
    expect(pa.user).toMatch(/^End: /m);
    expect(JSON.stringify(pa.schema)).not.toMatch(/"(before|win|pass|fail)"/);
    for (const i of after.speaking) expect(pa.user).toMatch(new RegExp(`^n${i + 1}: .*\\. Then: `, 'm'));
    // D-1191: the one call at departure asks both halves; its before line is said not knowing how the step goes
    const p = promptFor([before, after]), keys = (p.schema as { properties: Record<string, { properties?: Record<string, unknown> }> }).properties;
    expect(p.system).toContain('so it gives no hint of what happens there');
    for (const i of before.speaking) expect(Object.keys(keys[`n${i + 1}`]!.properties!)).toContain('before');
    for (const i of after.speaking) expect(Object.keys(keys[`n${i + 1}`]!.properties!)).toContain('after');
    expect(Object.keys(keys)).toEqual(expect.arrayContaining(['intro', 'reward']));
  });

  it('a reply lands its after-lines on the right nodes and its end lines on the Reward screen', () => {
    const s = find(), { after } = reqs(s), run = s.quest.run!, [a] = after.party.map(m => m.id);
    const out: Record<string, unknown> = { reward: Object.fromEntries(after.party.map(m => [m.id, { end: `Home at last, ${m.name.split(' ')[0]}.` }])) };
    for (const i of after.speaking) out[`n${i + 1}`] = { after: [{ speaker: a, text: `Node ${'x'.repeat(i + 1)} done.` }] };
    applyAiText(s, { t: 'aiText', id: after.id, out }, []);
    const ev = playAll(s), said = ev.filter(e => e.t === 'speech' && e.moment === 'after');
    for (const i of after.speaking) expect(said.some(e => e.t === 'speech' && e.index === i && e.line === `Node ${'x'.repeat(i + 1)} done.`)).toBe(true);
    for (const id of run.squad) expect(rewardComment(s, run, id)).toMatch(/^Home at last, /);
    s.phase = 'run'; s.screen = { name: 'run' };
    expect(run.log.some(l => l.endsWith(`“Node ${'x'.repeat(after.speaking[0]! + 1)} done.”`))).toBe(true); // the text UI's log, in quotes
  });
});
