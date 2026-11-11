import { describe, expect, it } from 'vitest';
import { aiRequests, checkReply, newGame, planRunRequest, rewardComment, step, type GameEvent, type RunReq } from '../src/engine';
import { advanceRun, startRun } from '../src/engine/quest';
import { dialogueNodes, ensureDialogue, shortUtterance, speakNode } from '../src/engine/quest/dialogue';
import { applyAiText } from '../src/engine/text';
import { clone } from '../src/engine/util';

function game(solo = false) {
  const s = newGame({ seed: 179772 });
  s.quest.plan = { quest: s.quest.board[0]!.id, squad: s.roster.mercs.slice(0, solo ? 1 : 3).map(m => m.id) };
  startRun(s, []);
  return s;
}

describe('D-0358 sparse dialogue', () => {
  it('selects half rounded up, includes final, stays stable and varies between seeds', () => {
    for (const n of [3, 5, 6]) for (let seed = 0; seed < 20; seed++) {
      const picks = dialogueNodes(seed, 'q9', n);
      expect(picks).toHaveLength(Math.ceil(n / 2));
      expect(picks).toContain(n - 1);
      expect(new Set(picks).size).toBe(picks.length);
      expect(dialogueNodes(seed, 'q9', n)).toEqual(picks);
    }
    expect(new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(dialogueNodes(i, 'q9', 6)))).size).toBeGreaterThan(1);
  });

  it('accepts short reactions, two short sentences (D-0548) and strips wrapping quotes; rejects markup, digits and long bubbles', () => {
    for (const line of ['Ouch!', 'Huh?', 'Ow...', 'You sound surprised.', 'Hm', 'Done. Pay me.', 'Well… fine.', 'Ouch! That hurt.']) expect(shortUtterance(line)).toBe(line);
    expect(shortUtterance('"Done. Pay me."')).toBe('Done. Pay me.');
    expect(shortUtterance('Stay close, Isolde.')).toBe('Stay close, Isolde.'); // another merc's first name is fine (D-0548)
    for (const line of ['<b>Ouch!</b>', 'I took 5 damage.', 'one two three four five six seven eight nine ten eleven', 'Absolutely extraordinarily unbelievable circumstances, honestly, truly']) expect(shortUtterance(line)).toBeNull();
  });

  it('old active saves gain speech without changing gameplay RNG or effects', () => {
    const a = game(), b = clone(a);
    delete a.quest.run!.dialogue;
    const rng = [...a.rng];
    ensureDialogue(a, a.quest.run!);
    expect(a.rng).toEqual(rng);
    b.quest.run!.dialogue = {}; // silence has no gameplay effect
    for (let i = 0; i < 3 && !a.quest.run!.result; i++) {
      advanceRun(a, []); advanceRun(b, []);
      expect(a.rng).toEqual(b.rng);
      expect(a.quest.run!.hp).toEqual(b.quest.run!.hp);
      expect(a.quest.run!.banked).toEqual(b.quest.run!.banked);
      expect(a.quest.run!.result).toEqual(b.quest.run!.result);
    }
  });

  it('places speech around actual fight/check events and only on selected nodes', () => {
    const s = game(), run = s.quest.run!;
    const i = run.quest.nodes.findIndex(n => n.kind === 'check');
    run.at = i;
    run.dialogue = { [i]: { before: [{ speaker: 'actor', text: 'Let me try.' }], pass: [{ speaker: 'actor', text: 'Done.' }], fail: [{ speaker: 'actor', text: 'Ouch!' }] } };
    const events: GameEvent[] = [];
    advanceRun(s, events);
    const check = events.find(e => e.t === 'check')!;
    expect(check.t).toBe('check');
    if (check.t !== 'check') throw new Error('missing check');
    const speech = events.filter(e => e.t === 'speech');
    expect(speech).toHaveLength(2);
    expect(speech.map(e => e.unit)).toEqual([check.unit, check.unit]);
    expect(speech[1]!.line).toBe(check.passed ? 'Done.' : 'Ouch!');
    expect(events.indexOf(speech[0]!)).toBeLessThan(events.indexOf(check));
    expect(events.indexOf(speech[1]!)).toBeGreaterThan(events.indexOf(check));
  });

  it('limits solo phases and never assigns a bubble to a dead merc', () => {
    const s = game(), run = s.quest.run!, [a, b, c] = run.squad;
    run.deaths.push(a!, b!);
    run.dialogue = { 0: { before: [{ speaker: a!, text: 'Look out!' }], win: [{ speaker: b!, text: 'Ouch!' }, { speaker: c!, text: 'Still here.' }] } };
    const ev: GameEvent[] = [];
    speakNode(s, run, 0, 'before', ev); speakNode(s, run, 0, 'win', ev);
    expect(ev.filter(e => e.t === 'speech').map(e => e.unit)).toEqual([c, c]);
  });

  it('lands valid phases independently, keeps invalid fallbacks, and skips played scenes', () => {
    const s = game(), req = aiRequests(s).find(r => r.kind === 'run') as RunReq;
    const run = s.quest.run!, idx = req.speaking!.at(-1)!, k = `n${idx + 1}`;
    const before = clone(run.dialogue![idx]);
    const out = { [k]: { before: [{ speaker: run.squad[0], text: 'I took 5 damage.' }], win: [{ speaker: run.squad[0], text: 'Ouch!' }] } };
    const rng = [...s.rng];
    applyAiText(s, { t: 'aiText', id: req.id, out }, []);
    expect(run.dialogue![idx]!.before).toEqual(before!.before);
    expect(run.dialogue![idx]!.win?.[0]?.text).toBe('Ouch!');
    const other = s.roster.mercs.find(m => m.id === run.squad[1])!.name.split(' ')[0]!, named = `Good work, ${other}.`;
    expect(checkReply(req, { [k]: { win: [{ speaker: run.squad[0], text: named }] } }).ok[`${k}.win`]).toEqual([{ speaker: run.squad[0], text: named }]);
    expect(s.rng).toEqual(rng);
    run.at = idx + 1;
    const saved = clone(run.dialogue);
    // A late queued reply cannot rewrite the already shown dialogue.
    s.ai.requests.push(req);
    applyAiText(s, { t: 'aiText', id: req.id, out: { [k]: { before: [{ speaker: run.squad[0], text: 'Different.' }] } } }, []);
    expect(run.dialogue).toEqual(saved);
  });

  it('validates speech profile fields independently with reactions as examples', () => {
    const s = newGame({ seed: 7 }), req = aiRequests(s).find(r => r.kind === 'recruit')!;
    const checked = checkReply(req, { speech: '', speechExample: 'Ouch!' });
    expect(checked.ok.speech).toBe('');
    expect(checked.ok.speechExample).toBe('Ouch!');
    expect(checkReply(req, { speechExample: 'I took 5 damage.' }).bad).toContain('speechExample');
    expect(checkReply(req, { speechExamples: ['Ouch!', 'Keep your head down.'] }).ok.speechExamples).toEqual(['Ouch!', 'Keep your head down.']);
    // D-0548: each valid example is kept, deduped; the field fails only when none is valid
    expect(checkReply(req, { speechExamples: ['Ouch!', 'ouch!'] }).ok.speechExamples).toEqual(['Ouch!']);
    expect(checkReply(req, { speechExamples: ['Only one.', 'I took 5 damage.'] }).ok.speechExamples).toEqual(['Only one.']);
    expect(checkReply(req, { speechExamples: ['<b>No</b>', 'I took 5 damage.'] }).bad).toContain('speechExamples');
  });

  it('the planned run call matches the departure request, and is never queued (designer 2026-11-09)', () => {
    const s = newGame({ seed: 179772 });
    expect(planRunRequest(s)).toBeNull();
    s.quest.plan = { quest: s.quest.board[0]!.id, squad: s.roster.mercs.slice(0, s.quest.board[0]!.size).map(m => m.id) };
    const before = clone(s), planned = planRunRequest(s)!;
    expect(s).toEqual(before); // read only
    expect(aiRequests(s).some(r => r.kind === 'run')).toBe(false);
    startRun(s, []);
    expect(aiRequests(s).find(r => r.kind === 'run')).toEqual(planned);
  });

  it('Reward comments: one per living merc, stock lines without the AI, the AI line once it lands, never a number changed', () => {
    const s = game(), run = s.quest.run!, req = aiRequests(s).find(r => r.kind === 'run') as RunReq, [a, b, c] = run.squad;
    const twin = clone(s);
    const out = { reward: { [a!]: { win: 'Drinks on me tonight.', loss: 'We walked in blind.' }, [b!]: { win: 'I took 5 damage.', loss: 'Next time.' } } };
    const checked = checkReply(req, out);
    expect(checked.ok[`reward.${a}.win`]).toBe('Drinks on me tonight.');
    expect(checked.bad).toContain(`reward.${b}.win`); // a digit: the stock line stays
    applyAiText(s, { t: 'aiText', id: req.id, out }, []);
    expect(rewardComment(s, run, a!)).toBeNull(); // no result yet
    for (let i = 0; i < 12 && !run.result; i++) { advanceRun(s, []); advanceRun(twin, []); }
    expect(s.rng).toEqual(twin.rng);
    expect(run.banked).toEqual(twin.quest.run!.banked);
    const k = run.result === 'win' ? 'win' : 'loss';
    for (const id of [a!, b!, c!]) {
      if (run.deaths.includes(id)) { expect(rewardComment(s, run, id)).toBeNull(); continue; }
      const line = rewardComment(s, run, id)!;
      expect(line).toBeTruthy();
      expect(rewardComment(twin, twin.quest.run!, id)).toBeTruthy(); // the stock line with the AI off
      if (id === a) expect(line).toBe(k === 'win' ? 'Drinks on me tonight.' : 'We walked in blind.');
    }
  });

  it('the report carries each good\'s overall stock change for the week', () => {
    let s = newGame({ seed: 7 });
    s.quest.plan = { quest: null, squad: [] };
    s.screen = { name: 'base' };
    const stock0 = { ...s.stock };
    s = step(s, { t: 'endWeek' }).state;
    const net = s.report!.net!;
    expect(net).toBeTruthy();
    for (const g of new Set([...Object.keys(stock0), ...Object.keys(s.stock)])) expect(net[g] ?? 0).toBeCloseTo((s.stock[g] ?? 0) - (stock0[g] ?? 0), 6);
  });
});
