// D-1103 point 1446 (the designer: "add a basic chat with merc/thrall feature ... you can add custom context to it as free text. it should
// have a memory size" / "ai should pick which expression to use. for the character, use the AVATAR as the one talking"): the avatar says a
// line, the engine asks the AI for the unit's reply (its last lines up to the memory size), the reply lands with its face.
import { describe, expect, it } from 'vitest';
import { P, newGame, step } from '../src/engine';
import { isAvatar } from '../src/engine/roster';
import { promptFor } from '../src/ai';
import type { ChatReq, GameState } from '../src/engine/types';

const game = (): { s: GameState; id: string } => { const s = newGame({ seed: 3 }); return { s, id: s.roster.mercs.find(m => !isAvatar(m))!.id }; };
const req = (s: GameState): ChatReq | undefined => s.ai.requests.find((r): r is ChatReq => r.kind === 'chat');
const go = (s: GameState, cmd: Parameters<typeof step>[1]): GameState => { const r = step(s, cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };

describe('D-1103 point 1446: the talk with a unit', () => {
  it('the avatar says a line; the reply lands with its face; a stale reply finds nothing', () => {
    let { s, id } = game();
    s = go(s, { t: 'chat', unit: id, text: '  How was the road?  ' });
    const m = () => s.roster.mercs.find(x => x.id === id)!;
    expect(m().chat!.lines).toEqual([{ by: 'you', text: 'How was the road?', week: s.week }]);
    const r = req(s)!;
    expect(r.id).toBe(`chat:${id}:1`);
    expect(r.avatar.name).toBe(s.roster.mercs.find(isAvatar)!.name);
    s = go(s, { t: 'aiText', id: r.id, out: { text: '*rubs the back of the neck* Long. Muddy. Glad to be back.', face: 'happy' } });
    expect(m().chat!.lines[1]).toMatchObject({ by: 'unit', text: '*rubs the back of the neck* Long. Muddy. Glad to be back.', face: 'happy' });
    expect(req(s)).toBeUndefined();
    // a face outside the four: the words land, no face
    s = go(s, { t: 'chat', unit: id, text: 'Good.' });
    s = go(s, { t: 'aiText', id: req(s)!.id, out: { text: 'Mm.', face: 'smug' } });
    expect(m().chat!.lines[3]).toMatchObject({ by: 'unit', text: 'Mm.' });
    expect(m().chat!.lines[3]!.face).toBeUndefined();
    // a reply to a talk that moved on: nothing lands
    s = go(s, { t: 'chat', unit: id, text: 'One.' });
    const old = req(s)!;
    s = go(s, { t: 'chat', unit: id, text: 'Two.' });
    expect(s.ai.requests.filter(x => x.kind === 'chat')).toHaveLength(1); // the newer line asks afresh
    s = go(s, { t: 'aiText', id: old.id, out: { text: 'Late answer.', face: 'neutral' } });
    expect(m().chat!.lines.at(-1)!.text).toBe('Two.');
  });

  it('the memory size sends the last lines only, the avatar\'s newest always; context and memory are set and kept in range', () => {
    let { s, id } = game();
    s = go(s, { t: 'chatSet', unit: id, context: '  By the fire, late at night.  ', memory: 50 });
    const m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.chat).toMatchObject({ context: 'By the fire, late at night.', memory: P.ai.chatMemoryRange[0] });
    for (let i = 0; i < 30; i++) {
      s = go(s, { t: 'chat', unit: id, text: `Line number ${'x'.repeat(40)} ${i}` });
      s = go(s, { t: 'aiText', id: req(s)!.id, out: { text: `Reply ${'y'.repeat(40)}`, face: 'neutral' } });
    }
    s = go(s, { t: 'chat', unit: id, text: 'And the last thing I say.' });
    const r = req(s)!, sent = r.lines.reduce((a, l) => a + l.text.length + 12, 0);
    expect(r.lines.at(-1)).toEqual({ by: 'you', text: 'And the last thing I say.' });
    expect(r.lines.length).toBeLessThan(61);
    expect(sent).toBeLessThanOrEqual(P.ai.chatMemoryRange[0] * 4);
    expect(r.context).toBe('By the fire, late at night.');
    s = go(s, { t: 'chatSet', unit: id, memory: 1e9, context: '' });
    expect(s.roster.mercs.find(x => x.id === id)!.chat).toMatchObject({ memory: P.ai.chatMemoryRange[1] });
    expect(s.roster.mercs.find(x => x.id === id)!.chat!.context).toBeUndefined();
    s = go(s, { t: 'chatClear', unit: id });
    expect(s.roster.mercs.find(x => x.id === id)!.chat!.lines).toEqual([]);
    expect(req(s)).toBeUndefined();
  });

  // D-1103 point 1456 (the designer: "the chat: allows to also write ACTIOn instead of dilaogue. e.g., \"touch his cheeks\"")
  it('the avatar can act: the deed is stored between asterisks and the prompt reads it as a deed', () => {
    let { s, id } = game();
    s = go(s, { t: 'chat', unit: id, text: ' touch his cheeks ', act: true });
    expect(s.roster.mercs.find(x => x.id === id)!.chat!.lines[0]!.text).toBe('*touch his cheeks*');
    const p = promptFor(req(s)!).user;
    expect(p).toContain('Words between asterisks are what someone does, not what they say.');
    expect(p).toMatch(/back to \S+'s last deed/);
    s = go(s, { t: 'chat', unit: id, text: '*already starred*', act: true });
    expect(s.roster.mercs.find(x => x.id === id)!.chat!.lines.at(-1)!.text).toBe('*already starred*');
  });

  it('never with the avatar (the avatar is the one talking)', () => {
    const { s } = game(), av = s.roster.mercs.find(isAvatar)!;
    expect(step(s, { t: 'chat', unit: av.id, text: 'Hello me.' }).events.some(e => e.t === 'error')).toBe(true);
  });

  // D-1103 point 1453 (the designer: "in chat should allow to enter with blank text, meaning just ask the other character to continue talking / doing action")
  it('an empty line stores nothing and asks the unit to go on (or to start the talk)', () => {
    let { s, id } = game();
    s = go(s, { t: 'chat', unit: id, text: '   ' });
    expect(s.roster.mercs.find(x => x.id === id)!.chat!.lines).toEqual([]);
    let r = req(s)!;
    expect(r).toMatchObject({ id: `chat:${id}:0`, goOn: true, lines: [] });
    expect(promptFor(r).user).toMatch(/Nothing has been said yet\./);
    expect(promptFor(r).user).toMatch(/to start the talk/);
    s = go(s, { t: 'aiText', id: r.id, out: { text: '*stretches and yawns* Quiet night.', face: 'neutral' } });
    s = go(s, { t: 'chat', unit: id, text: '' });
    r = req(s)!;
    expect(r).toMatchObject({ id: `chat:${id}:1`, goOn: true });
    expect(promptFor(r).user).toMatch(/says nothing now and waits/);
    expect(promptFor(r).user).toMatch(/next, going on from the talk/);
    s = go(s, { t: 'aiText', id: r.id, out: { text: '*picks up a stone and skips it*', face: 'happy' } });
    expect(s.roster.mercs.find(x => x.id === id)!.chat!.lines.map(l => l.by)).toEqual(['unit', 'unit']);
  });

  it('the prompt: who the unit is, the avatar it talks with, the context, the talk, the reply and its face', () => {
    let { s, id } = game();
    s = go(s, { t: 'chatSet', unit: id, context: 'They lost a bet to you yesterday.' });
    s = go(s, { t: 'chat', unit: id, text: 'You owe me a drink.' });
    const p = promptFor(req(s)!), av = s.roster.mercs.find(isAvatar)!, m = s.roster.mercs.find(x => x.id === id)!;
    expect(p.user).toContain(`You are ${m.name}: a mercenary of the company`);
    expect(p.user).toContain(`You are talking with ${av.name}, the company's leader`);
    expect(p.user).toContain('About this talk: They lost a bet to you yesterday.');
    expect(p.user).toContain(`${av.name.split(' ')[0]}: You owe me a drink.`);
    expect(p.user).toMatch(/face: the face/);
    expect(JSON.stringify(p.schema)).toContain('"shocked"');
  });
});

// D-1103 point 1464 (the designer: "talk should get Bio though???"): the unit's bio rides in the talk's prompt
describe('D-1103 point 1464: the talk knows the unit\'s bio', () => {
  it('a unit with a bio: the request carries it and the prompt states it; none: no line', () => {
    let { s, id } = game();
    s.roster.mercs.find(x => x.id === id)!.backstory = 'A former ferryman who lost his boat to a spring flood';
    s = go(s, { t: 'chat', unit: id, text: 'Where are you from?' });
    const r = req(s)!;
    expect(r.bio).toBe('A former ferryman who lost his boat to a spring flood');
    expect(promptFor(r).user).toContain('Who you are: A former ferryman who lost his boat to a spring flood.');
    const g = game();
    g.s.roster.mercs.find(x => x.id === g.id)!.backstory = ''; // an old card with no bio
    g.s = go(g.s, { t: 'chat', unit: g.id, text: 'Hello.' });
    expect(req(g.s)!.bio).toBeUndefined();
    expect(promptFor(req(g.s)!).user).not.toContain('Who you are');
  });

  // D-1103 point 1475 (the designer: "it doesnt always the other character replying, can also just the other character doing actions, etc.
  // and can be longer, eg longer replies, or some narration"): each reply's shape is dealt by hash, and the prompt asks for that shape
  it('deals a reply shape by hash (words, a longer answer, a deed alone, a deed then words, a narrated moment) and asks for it', () => {
    let { s, id } = game();
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      s = go(s, { t: 'chat', unit: id, text: `line ${i}` });
      const r = req(s)!;
      expect(r.shape).toBeDefined();
      seen.add(r.shape!);
      s = go(s, { t: 'aiText', id: r.id, out: { text: 'Aye.', face: 'neutral' } });
    }
    expect([...seen].sort()).toEqual(['act', 'actSay', 'long', 'say', 'scene']);
    const base = req(go(game().s, { t: 'chat', unit: game().id, text: 'Hello.' }))!;
    const ask = (shape: string) => promptFor({ ...base, shape } as typeof base).user;
    expect(ask('act')).toMatch(/no words this time, only a deed between asterisks/);
    expect(ask('long')).toMatch(/four to six sentences/);
    expect(ask('scene')).toMatch(/narration between asterisks/);
    expect(ask('actSay')).toMatch(/first a deed between asterisks/);
    expect(ask('say')).toMatch(/one to three short sentences/);
    // a longer reply is kept (P.ai.chatReplyChars)
    const long = 'I walked the salt road for nine winters. '.repeat(12).trim();
    let t = go(game().s, { t: 'chat', unit: game().id, text: 'Tell me.' });
    const r = req(t)!;
    t = go(t, { t: 'aiText', id: r.id, out: { text: long, face: 'neutral' } });
    expect(t.roster.mercs.find(x => x.id === r.ref)!.chat!.lines.at(-1)!.text).toBe(long);
  });
});
