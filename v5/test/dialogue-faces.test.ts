// D-1159 (D-1103 point 646: "dialogues, e.g., in front page,s hould use merc face. ai should be asked what expression too"): every AI call
// that writes a merc's spoken line asks its face (the four of web/look.ts Mood) with it; a good face lands on the line, a bad one leaves the
// line with no face (its screen's rule picks one).
import { describe, expect, it } from 'vitest';
import { aiRequests, checkReply, homecoming, newGame, rewardComment, type RunReq } from '../src/engine';
import { advanceRun, startRun } from '../src/engine/quest';
import { reportRequest, applyAiText } from '../src/engine/text';
import { runPrompt } from '../src/ai/prompts/run';
import { reportPrompt } from '../src/ai/prompts/report';
import { FACES, TIES } from '../src/ai/prompts/common';
import { pairKey } from '../src/engine/relations';
import type { ReportReq } from '../src/engine/types';

type S = { properties: Record<string, S>; items: S; enum?: string[] };
const game = () => {
  const s = newGame({ seed: 179772 });
  s.quest.plan = { quest: s.quest.board[0]!.id, squad: s.roster.mercs.slice(0, 3).map(m => m.id) };
  startRun(s, []);
  return s;
};
const runReqs = (s: ReturnType<typeof game>) => ({
  before: aiRequests(s).find(r => r.kind === 'run' && !r.after) as RunReq, after: aiRequests(s).find(r => r.kind === 'run' && r.after) as RunReq,
});

describe('D-1159: each spoken line comes with its face', () => {
  it('the run calls ask a face (the four, an enum) on every bubble, the intro and each end line; the report keeps its own', () => {
    const s = game(), { before, after } = runReqs(s);
    const b = runPrompt(before), a = runPrompt(after), bs = b.schema as S, as = a.schema as S;
    for (const p of [b, a]) expect(p.system).toContain('face: the face they make saying it.');
    for (const i of before.speaking) expect(bs.properties[`n${i + 1}`]!.properties.before!.items.properties.face!.enum).toEqual([...FACES]);
    expect(bs.properties.intro!.items.properties.face!.enum).toEqual([...FACES]);
    for (const i of after.speaking) expect(as.properties[`n${i + 1}`]!.properties.after!.items.properties.face!.enum).toEqual([...FACES]);
    for (const id of after.after!.alive) expect(as.properties.reward!.properties[id]!.properties.face!.enum).toEqual([...FACES]);
    s.report = { week: 1, quest: null, bubbles: [], work: [], made: {}, used: {}, net: {}, treatment: 0, gold: { before: 0, after: 0 }, events: [], xp: {}, morale: [], wages: 0, prestige: { held: 0, inUse: 0 }, lines: [],
      notes: s.roster.mercs.slice(0, 2).map(m => ({ unit: m.id, kind: 'idle' as const, why: 'had nothing to do', rank: 1, line: 'A quiet week.' })) };
    s.ai.requests = s.ai.requests.filter(r => r.kind !== 'report'); reportRequest(s);
    const rs = reportPrompt(s.ai.requests.find(r => r.kind === 'report') as never).schema as S;
    expect(rs.properties.n1!.properties.face!.enum).toEqual([...FACES]);
  });

  it('a good face lands on the before bubble and the intro; an unknown one keeps the line with no face', () => {
    const s = game(), { before } = runReqs(s), run = s.quest.run!, idx = before.speaking.at(-1)!, k = `n${idx + 1}`, [x, y] = run.squad;
    const out = { [k]: { before: [{ speaker: x, text: 'Stay close now.', face: 'serious' }] }, intro: [{ speaker: x, text: 'Easy money.', face: 'happy' }, { speaker: y, text: 'We will see.', face: 'grumpy' }] };
    const c = checkReply(before, out);
    expect(c.ok[`${k}.before`]).toEqual([{ speaker: x, text: 'Stay close now.', face: 'serious' }]);
    expect(c.ok.intro).toEqual([{ speaker: x, text: 'Easy money.', face: 'happy' }, { speaker: y, text: 'We will see.' }]);
    expect(c.bad.filter(f => f.startsWith(`${k}.`) || f.startsWith('intro'))).toEqual([]); // a bad face is no bad field: the line stands (the nodes left out are)
    applyAiText(s, { t: 'aiText', id: before.id, out }, []);
    expect(run.dialogue![idx]!.before).toEqual([{ speaker: x, text: 'Stay close now.', face: 'serious' }]);
    expect(run.intro?.map(l => l.face)).toEqual(['happy', undefined]);
  });

  it('the end line\'s face reaches the homecoming card while that line shows; a bad face or the stock line: null (the screen\'s rule)', () => {
    const s = game(), { after } = runReqs(s), run = s.quest.run!, [a, b] = run.squad;
    const out = { reward: { [a!]: { end: 'Drinks on me tonight.', face: 'happy' }, [b!]: { end: 'Long road home.', face: 'smug' } } };
    const c = checkReply(after, out);
    if (after.after!.alive.includes(a!)) expect(c.ok[`reward.${a}.face`]).toBe('happy');
    expect(c.ok[`reward.${b}.face`]).toBeUndefined();
    applyAiText(s, { t: 'aiText', id: after.id, out }, []);
    for (let i = 0; i < 12 && !run.result; i++) advanceRun(s, []);
    const cards = homecoming(s, run), card = (id: string) => cards.find(x => x.unit === id)!;
    if (after.after!.alive.includes(a!) && rewardComment(s, run, a!) === 'Drinks on me tonight.') expect(card(a!).face).toBe('happy');
    expect(card(b!).face).toBeNull();
    for (const x of cards) if (x.line !== run.comments?.[x.unit]?.end) expect(x.face).toBeNull(); // a stock line never takes the AI's face
    expect(cards.some(x => x.face === 'happy')).toBe(true); // the seed's run ends as foreseen: the AI's line and its face show
  });
});

describe('D-1159 (D-1103 point 651): a merc does not recite its ties', () => {
  // the designer: "mercs saying things like "vegetables are gone, and i'm maelor's friend"????"
  const week = (whys: string[]) => {
    const s = newGame({ seed: 3 }), [a, b] = s.roster.mercs;
    s.relations!.pairs[pairKey(a!.id, b!.id)] = { a: a!.id < b!.id ? a!.id : b!.id, b: a!.id < b!.id ? b!.id : a!.id, ops: [], status: 1 }; // friends
    s.report = { week: 1, quest: null, bubbles: [], work: [], made: {}, used: {}, net: {}, treatment: 0, gold: { before: 0, after: 0 }, events: [], xp: {}, morale: [], wages: 0, prestige: { held: 0, inUse: 0 }, lines: [],
      notes: [a!, b!].map((m, i) => ({ unit: m.id, kind: 'shortage' as const, why: whys[i]!.replace('{b}', b!.name).replace('{a}', a!.name), rank: 1, line: 'Hm.' })) };
    s.ai.requests = []; reportRequest(s);
    const req = s.ai.requests.find(r => r.kind === 'report') as ReportReq;
    return { req, p: reportPrompt(req), a: a!, b: b! };
  };
  it('a subject that names no tied merc carries no ties, even shared (a shortage); one that names the friend carries it as background', () => {
    const none = week(['saw the company run out of vegetables', 'saw the company run out of vegetables']);
    expect(none.req.speakers.map(x => x.ties)).toEqual([undefined, undefined]);
    expect(none.p.user).not.toMatch(/Background|friend of|To the others/);
    const named = week(['saw {b} leave the company', 'saw the company run out of vegetables']);
    expect(named.req.speakers[0]!.ties).toBe(`friend of ${named.b.name}`);
    expect(named.req.speakers[1]!.ties).toBeUndefined();
    expect(named.p.user).toContain(`who saw ${named.b.name} leave the company. ${named.req.speakers[0]!.who.split(' ')[0]} ${named.req.speakers[0]!.take}. Background: friend of ${named.b.name}.`);
    expect(named.p.user).toContain(TIES);
  });
  it('the run call words a squadmate tie as background, with the one sentence, and none without a tie', () => {
    const s = game(), { after } = runReqs(s), [x, y] = s.quest.run!.squad;
    expect(runPrompt(after).user).not.toContain('Background:');
    expect(runPrompt(after).system).not.toContain(TIES);
    const withTie = { ...after, party: after.party.map(m => (m.id === x ? { ...m, ties: [`friend of ${s.roster.mercs.find(z => z.id === y)!.name}`] } : m)) };
    const p = runPrompt(withTie);
    expect(p.user).toMatch(/\. Background: friend of [^.]+\./);
    expect(p.user).not.toContain('to the squad');
    expect(p.system).toContain(TIES);
  });
});
