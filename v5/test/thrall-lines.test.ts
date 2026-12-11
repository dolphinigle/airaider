// D-1103 point 1388 (amends D-0613 for thralls): a thrall's own greeting and job, quest and thanks lines, one AI call asked as its making
// is decided (the Pit's make-a-thrall lesson; the conversion as a safety net) and again on a disposition change; the disposition's
// written pool (E-0496, data/pools/thrall-speech.json) is the text until the reply lands and with the AI off, dealt by hash (no s.rng);
// a gagged disposition is asked too (point 1389); a captive stays silent. Both UIs: the bark event's line (text UI `💬 Name: “line”`), the card line.
import { describe, expect, it } from 'vitest';
import { aiRequests, checkReply, greetingOf, mercCardLine, newGame, step, type GameEvent, type GameState, type Merc } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { PIT, THRALL_SPEECH, dealtThrallLine, dispositionOf, newMerc } from '../src/engine/roster';
import { bark, barkOf } from '../src/engine/quest/dialogue';
import { resolveWeek } from '../src/engine/week';
import { eventLine } from '../src/cli/screen';
import { renderScreen } from '../src/cli/screen';
import { thrallPrompt } from '../src/ai/prompts/thrall';
import { promptFor } from '../src/ai/index';
import { clone } from '../src/engine/util';
import type { ThrallReq } from '../src/engine/types';

/** A base with the Prison and the Training Pit, an Intimidation Trainer in the Pit, a captive of disposition `d` in the pens. */
function pit(d = 'Defiant'): { s: GameState; c: Merc } {
  const s = newGame({ seed: 5 });
  s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' };
  s.base.buildings.Prison = makeBuilding('Prison');
  s.base.buildings[PIT] = makeBuilding(PIT);
  const t = s.roster.mercs[0]!;
  t.skills.Intimidation = { star: 3, level: 4, xp: 0 };
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
  const c = newMerc(s, { captive: true, dropLevel: 3 });
  c.disposition = d;
  s.roster.pens.push(c);
  s.ai.requests = [];
  return { s, c };
}
const lesson = (s: GameState, c: Merc): GameState => {
  const r = step(s, { t: 'lesson', building: PIT, student: c.id, trainer: s.roster.mercs[0]!.id, skill: 'Intimidation', target: 0, convert: 'thrall' });
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const week = (s: GameState): GameState => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, [], ev); c.phase = 'plan'; return c; };
const thrallReqs = (s: GameState): ThrallReq[] => aiRequests(s).filter((r): r is ThrallReq => r.kind === 'thrall');
const REPLY = { greeting: 'You again. Say it and go.', lines: { job: ['Fine. I will do it.', 'Work again. Fine.'], quest: ['Out there? With them?', 'I go where you send me.'], gift: ['Huh. Thanks, I suppose.', 'That was kind. Odd.'] } };

describe('D-1103 point 1388: the thrall call is asked as the making is decided', () => {
  it('setting the make-a-thrall lesson queues one thrall request with two pool lines a moment; the captive stays silent', () => {
    const { s: s0, c } = pit();
    const s = lesson(s0, c), rs = thrallReqs(s);
    expect(rs.map(r => r.id)).toEqual([`thrall:${c.id}:Defiant`]);
    const r = rs[0]!;
    expect(r).toMatchObject({ ref: c.id, disposition: 'Defiant', gloss: '' });
    for (const [on, key] of [['greeting', 'greeting'], ['job', 'job'], ['quest', 'quest'], ['gift', 'thanks']] as const) {
      expect(r.like[on]).toHaveLength(2);
      expect(new Set(r.like[on]).size).toBe(2);
      for (const x of r.like[on]) expect(THRALL_SPEECH[`Defiant/${key}`]).toContain(x);
    }
    const cap = s.roster.pens.find(x => x.id === c.id)!;
    expect([greetingOf(s, cap), mercCardLine(s, cap), barkOf(s, cap, 'job')]).toEqual(['', '', '']); // D-0613 kept for captives
    const ev: GameEvent[] = []; bark(s, cap, 'job', ev);
    expect(ev).toEqual([]);
  });

  it('the reply lands on the captive and the thrall speaks it once made; the conversion asks no second call', () => {
    const { s: s0, c } = pit();
    let s = lesson(s0, c);
    s = step(s, { t: 'aiText', id: `thrall:${c.id}:Defiant`, out: REPLY }).state;
    expect(thrallReqs(s)).toEqual([]);
    expect(s.roster.pens.find(x => x.id === c.id)).toMatchObject({ greeting: REPLY.greeting, barks: REPLY.lines });
    s = week(s);
    const th = s.roster.thralls.find(x => x.id === c.id)!;
    expect(th.thrall).toBe(true);
    expect(thrallReqs(s)).toEqual([]);
    expect(greetingOf(s, th)).toBe(REPLY.greeting);
    expect(mercCardLine(s, th)).toBe(REPLY.greeting); // the thrall card's speech line
    for (const on of ['job', 'quest', 'gift'] as const) expect(REPLY.lines[on]).toContain(barkOf(s, th, on));
    const ev: GameEvent[] = []; bark(s, th, 'job', ev);
    expect(ev).toEqual([{ t: 'bark', unit: th.id, on: 'job', line: barkOf(s, th, 'job'), text: `${th.name}: “${barkOf(s, th, 'job')}”` }]);
    expect(eventLine(ev[0]!)).toBe(`💬 ${th.name}: “${barkOf(s, th, 'job')}”`); // the text UI
    s.screen = { name: 'merc', id: th.id, from: 'base' };
    expect(renderScreen(s, [])).toContain(`“${REPLY.greeting}”`); // the text UI's thrall card
  });

  it('with no reply (AI off) the conversion keeps the one request and the pool speaks, dealt by hash, the same each time, no rng drawn', () => {
    const { s: s0, c } = pit();
    const s = week(lesson(s0, c)), th = s.roster.thralls.find(x => x.id === c.id)!;
    expect(thrallReqs(s).map(r => r.id)).toEqual([`thrall:${c.id}:Defiant`]);
    const rng = JSON.stringify(s.rng), g = greetingOf(s, th);
    expect(g).toBe(dealtThrallLine(`${s.seed}:${th.id}:greeting`, 'Defiant', 'greeting'));
    expect(THRALL_SPEECH['Defiant/greeting']).toContain(g);
    expect(THRALL_SPEECH['Defiant/thanks']).toContain(barkOf(s, th, 'gift'));
    expect(barkOf(s, th, 'quest')).toBe(dealtThrallLine(`${th.id}:${s.week}:quest`, 'Defiant', 'quest'));
    expect([greetingOf(clone(s), th), barkOf(clone(s), th, 'job')]).toEqual([g, barkOf(s, th, 'job')]);
    expect(JSON.stringify(s.rng)).toBe(rng);
    // a thrall with no request ever (an older one): the pool still speaks, and nothing is asked by speaking
    const old = clone(th); old.id = 'u9999';
    expect(barkOf(s, old, 'job')).not.toBe('');
  });
});

describe('D-1103 point 1388: a disposition change, a gagged thrall', () => {
  it('a new disposition drops its own lines, asks again (the old request goes), and a reply for the old one is ignored', () => {
    const { s: s0, c } = pit();
    let s = step(lesson(s0, c), { t: 'aiText', id: `thrall:${c.id}:Defiant`, out: REPLY }).state;
    s = week(s);
    s = step(s, { t: 'edit', merc: c.id, field: 'disposition', value: 'Resigned' }).state;
    const th = s.roster.thralls.find(x => x.id === c.id)!;
    expect(dispositionOf(th)).toBe('Resigned');
    expect(th.greeting).toBeUndefined();
    expect(th.barks).toBeUndefined();
    expect(THRALL_SPEECH['Resigned/greeting']).toContain(greetingOf(s, th));
    expect(thrallReqs(s).map(r => r.id)).toEqual([`thrall:${c.id}:Resigned`]);
    // changed again before the reply: the Resigned request goes, and its late reply finds nothing
    s = step(s, { t: 'edit', merc: c.id, field: 'disposition', value: 'Longing' }).state;
    expect(thrallReqs(s).map(r => r.id)).toEqual([`thrall:${c.id}:Longing`]);
    expect(thrallReqs(s)[0]!.gloss).toBe('quietly sad, missing home and freedom');
    s = step(s, { t: 'aiText', id: `thrall:${c.id}:Resigned`, out: REPLY }).state;
    expect(s.roster.thralls.find(x => x.id === c.id)!.greeting).toBeUndefined();
  });

  it('point 1389: a gagged disposition is asked like the rest, its manner muffles only, and speaks its pool\'s muffles until the reply; a captive in the pens is never asked for on an edit', () => {
    const { s: s0, c } = pit('Gagged defiant');
    let s = lesson(s0, c);
    expect(thrallReqs(s).map(r => r.id)).toEqual([`thrall:${c.id}:Gagged defiant`]);
    expect(thrallReqs(s)[0]!.manner).toMatch(/muffled/);
    s = week(s);
    const th = s.roster.thralls.find(x => x.id === c.id)!;
    expect(THRALL_SPEECH['Gagged defiant/greeting']).toContain(greetingOf(s, th));
    expect(THRALL_SPEECH['Gagged defiant/job']).toContain(barkOf(s, th, 'job'));
    s = step(s, { t: 'edit', merc: c.id, field: 'disposition', value: 'Gagged obedient' }).state; // another gagged one: asked again
    expect(thrallReqs(s).map(r => r.id)).toEqual([`thrall:${c.id}:Gagged obedient`]);
    const p = pit();
    const e = step(p.s, { t: 'edit', merc: p.c.id, field: 'disposition', value: 'Resigned' }).state;
    expect(thrallReqs(e)).toEqual([]);
  });
});

describe('D-1103 point 1388: the prompt and the check', () => {
  it('the prompt gives the disposition, its gloss, the ruled manner (tone words dropped then), word counts and the dealt lines', () => {
    const { s: s0, c } = pit('Brainwashed');
    c.speech = 'clipped, sullen';
    const s = lesson(s0, c), r = thrallReqs(s)[0]!, p = promptFor(r);
    expect(p.name).toBe('thrall');
    expect(p.user).toContain("This thrall's disposition: Brainwashed, calm and glad to serve without knowing why.");
    expect(p.user).toContain('mind-controlled speech');
    expect(p.user).not.toContain('sullen');
    expect(p.user).toMatch(/up to twelve words/);
    expect(p.user).toMatch(/up to eight words each/);
    for (const x of [...r.like.greeting, ...r.like.job, ...r.like.quest, ...r.like.gift]) expect(p.user).toContain(`"${x}"`);
    expect(Object.keys((p.schema as { properties: Record<string, unknown> }).properties)).toEqual(['speech', 'greeting', 'lines']); // point 1399: its tone words too
    const d = thrallPrompt({ ...r, disposition: 'Defiant', gloss: '', manner: undefined });
    expect(d.user).toContain("This thrall's disposition: Defiant.");
    expect(d.user).toMatch(/speech: how they talk, two or three plain tone words that fit the disposition/);
  });

  it('the check keeps short lines, drops a long one or a number (that moment keeps the pool), and strips wrapping quotes', () => {
    const r = { id: 'thrall:u1:Defiant', kind: 'thrall', ref: 'u1', week: 1, disposition: 'Defiant', gloss: '', like: { greeting: [], job: [], quest: [], gift: [] }, fallback: {} } as ThrallReq;
    const c = checkReply(r, { greeting: '"What now?"', lines: { job: ['Fine.', 'This is a much much much much much too long line for a bark'], quest: ['I have 3 knives.'], gift: ['Thanks.', 'Huh.'] } });
    expect(c.ok).toEqual({ greeting: 'What now?', lines: { job: ['Fine.'], gift: ['Thanks.', 'Huh.'] } });
    expect(c.bad).toEqual(['speech', 'lines.quest']); // point 1399: no tone words in this reply
  });
});

describe('D-1103 point 1388: the GUI shows a thrall\'s line', () => {
  it('the bark bubble finds its speaker among the thralls too, and the card bubble reads mercCardLine (a thrall: its greeting)', async () => {
    const { readFileSync } = await import('node:fs');
    const app = readFileSync(new URL('../src/web/App.tsx', import.meta.url), 'utf8'), card = readFileSync(new URL('../src/web/screens/Merc.tsx', import.meta.url), 'utf8');
    expect(app).toMatch(/barkPop && \(\(\) => \{ const m = \[\.\.\.game\.roster\.mercs, \.\.\.game\.roster\.thralls\]\.find/);
    expect(card).toMatch(/<SpeechBubble m=\{m\} line=\{mercCardLine\(s, m\)\}/);
  });
});

describe('D-1103 point 1388: a thrall\'s greeting and lines are editable like a merc\'s (point 1259\'s edits)', () => {
  const made = (d = 'Defiant'): { s: GameState; id: string } => {
    const { s: s0, c } = pit(d);
    const s = step(week(lesson(s0, c)), { t: 'aiText', id: `thrall:${c.id}:${d}`, out: REPLY }).state;
    return { s, id: c.id };
  };
  const edit = (s: GameState, id: string, field: 'greeting' | 'barkJob' | 'barkQuest' | 'barkGift' | 'disposition', value: string): GameState => {
    const r = step(s, { t: 'edit', merc: id, field, value });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    return r.state;
  };
  it('an edited greeting and job line are what the card, the bark and the text UI say', () => {
    let { s, id } = made();
    s = edit(edit(s, id, 'greeting', 'Back again. I kept the floor clean.'), id, 'barkJob', 'Fine. I am on it.');
    const th = s.roster.thralls.find(x => x.id === id)!;
    expect(th.playerLines).toEqual(['greeting', 'job']);
    expect([greetingOf(s, th), mercCardLine(s, th), barkOf(s, th, 'job')]).toEqual(['Back again. I kept the floor clean.', 'Back again. I kept the floor clean.', 'Fine. I am on it.']);
    const ev: GameEvent[] = []; bark(s, th, 'job', ev);
    expect(eventLine(ev[0]!)).toBe(`💬 ${th.name}: “Fine. I am on it.”`);
    s.screen = { name: 'merc', id, from: 'base' };
    const card = renderScreen(s, []);
    expect(card).toContain('Greeting: “Back again. I kept the floor clean.”');
    expect(card).toContain('given a job “Fine. I am on it.”');
    expect(card).toMatch(/edit \S+ speechExamples\|speech\|persona\|voice\|greeting\|barkJob\|barkQuest\|barkGift/);
  });
  it('a disposition change keeps the player\'s lines, drops the AI\'s, asks again, and the new reply leaves the player\'s alone', () => {
    let { s, id } = made();
    s = edit(edit(s, id, 'greeting', 'Back again. I kept the floor clean.'), id, 'barkJob', 'Fine. I am on it.');
    s = edit(s, id, 'disposition', 'Resigned');
    let th = s.roster.thralls.find(x => x.id === id)!;
    expect(th.greeting).toBe('Back again. I kept the floor clean.');
    expect(th.barks).toEqual({ job: ['Fine. I am on it.'] });
    expect(THRALL_SPEECH['Resigned/quest']).toContain(barkOf(s, th, 'quest'));
    expect(thrallReqs(s).map(r => r.id)).toEqual([`thrall:${id}:Resigned`]);
    s = step(s, { t: 'aiText', id: `thrall:${id}:Resigned`, out: REPLY }).state;
    th = s.roster.thralls.find(x => x.id === id)!;
    expect(th.greeting).toBe('Back again. I kept the floor clean.');
    expect(th.barks).toEqual({ job: ['Fine. I am on it.'], quest: REPLY.lines.quest, gift: REPLY.lines.gift });
    // cleared: back to the AI's or the pool's
    s = edit(s, id, 'barkJob', '');
    expect(s.roster.thralls.find(x => x.id === id)!.playerLines).toEqual(['greeting']);
  });
  it('a gagged thrall\'s lines edit too; a captive\'s still refuse', () => {
    let { s, id } = made('Gagged obedient');
    s = edit(s, id, 'barkQuest', 'Mm-hm!');
    expect(barkOf(s, s.roster.thralls.find(x => x.id === id)!, 'quest')).toBe('Mm-hm!');
    const p = pit();
    const r = step(p.s, { t: 'edit', merc: p.c.id, field: 'greeting', value: 'Hello.' });
    expect(r.events.some(e => e.t === 'error' && /A captive greets no one/.test(e.text))).toBe(true);
  });
  it('the GUI\'s edit panel shows the greeting and line rows for any unit but a captive', async () => {
    const { readFileSync } = await import('node:fs'), src = readFileSync(new URL('../src/web/screens/MercArt.tsx', import.meta.url), 'utf8');
    expect(src).toContain('mute = !!m.captive');
    expect(src).toContain("{!mute && row('greeting',");
    expect(src).toContain('{!mute && BARK.map(');
  });
});
