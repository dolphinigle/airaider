import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, hardGame, openBeds, openRooms } from './unlock-helpers';
import { aiRequests, checkPreview, checkReply, choices, greetingOf, mercCardLine, newGame, rewardComment, step, type GameEvent, type GameState, type RunReq } from '../src/engine';
import { advanceRun, startRun } from '../src/engine/quest';
import { AFTER, CHECK_BEFORE, bark, barkOf, checkLine, checkOdds, stockAfter, reportTalk, dialogueNodes, ensureDialogue, oddsWord, shortUtterance, speakNode, speakingLength, type OddsWord } from '../src/engine/quest/dialogue';
import { runPrompt } from '../src/ai/prompts/run';
import { callGroups } from '../src/ai/index';
import { eventLine } from '../src/cli/screen';
import { applyAiText, quirkSpeech, recruitRequest, reportRequest } from '../src/engine/text';
import { unlabel } from '../src/engine/text/ai';
import { ARCHETYPES, GREETINGS, SMALL_TALK, archetypeName, voiceSetOf } from '../src/engine/roster/archetypes';
import { QUIRKS } from '../src/engine/text/atoms';
import { GOLD_SAMPLES, recruitPrompt } from '../src/ai/prompts/recruit';
import { P } from '../src/engine/params';
import { clone } from '../src/engine/util';
import { makeBuilding } from '../src/engine/base';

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
    // a quest whose check is one of its speaking nodes, whatever shape the board deals (D-0604 changed the node counts; D-1102 point 7: an
    // easy quest is a check and its boss, its boss the only speaker, so the search reads boards with the medium and hard cards on)
    let s = hardGame(1);
    const speaking = (q: { id: string; nodes: { kind: string }[] }, k: number): boolean => q.nodes[k]!.kind === 'check' && dialogueNodes(s.seed, q.id, speakingLength(q)).includes(k); // D-1103 point 153: the treasure never speaks
    const has = (x: GameState) => x.quest.board.find(q => q.nodes.some((_, k) => speaking(q, k)));
    for (let seed = 2; !has(s) && seed < 200; seed++) s = hardGame(seed);
    const q = has(s)!;
    expect(q).toBeDefined();
    s.quest.plan = { quest: q.id, squad: s.roster.mercs.slice(0, q.size).map(m => m.id) };
    startRun(s, []);
    const run = s.quest.run!, i = run.quest.nodes.findIndex((_, k) => speaking(run.quest, k));
    run.at = i;
    run.dialogue = { [i]: { before: [{ speaker: 'actor', text: 'Let me try.' }] } };
    const events: GameEvent[] = [];
    advanceRun(s, events);
    const check = events.find(e => e.t === 'check')!;
    if (check.t !== 'check') throw new Error('missing check');
    const speech = events.filter(e => e.t === 'speech');
    expect(speech).toHaveLength(2);
    expect(speech.map(e => e.unit)).toEqual([check.unit, check.unit]); // D-0599: the stock line after a check is the one who tried it
    expect(events.indexOf(speech[0]!)).toBeLessThan(events.indexOf(check));
    expect(events.indexOf(speech[1]!)).toBeGreaterThan(events.indexOf(check));
  });

  it('lands valid bubbles independently, keeps invalid fallbacks, and skips played scenes', () => {
    const s = game(), req = aiRequests(s).find(r => r.kind === 'run' && !r.after) as RunReq;
    const run = s.quest.run!, idx = req.speaking.at(-1)!, k = `n${idx + 1}`;
    const before = clone(run.dialogue![idx]);
    const rng = [...s.rng];
    applyAiText(s, { t: 'aiText', id: req.id, out: { [k]: { before: [{ speaker: run.squad[0], text: 'I took 5 damage.' }] } } }, []);
    expect(run.dialogue![idx]!.before).toEqual(before!.before);
    const other = s.roster.mercs.find(m => m.id === run.squad[1])!.name.split(' ')[0]!, named = `Watch out, ${other}.`;
    expect(checkReply(req, { [k]: { before: [{ speaker: run.squad[0], text: named }] } }).ok[`${k}.before`]).toEqual([{ speaker: run.squad[0], text: named }]);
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
    // D-0619: a Persona may run to P.ai.personaChars (a short phrase), one character more fails; a closing full stop is dropped
    const persona = (n: number): string => 'Genki femme fatale'.padEnd(n, 'a');
    expect(checkReply(req, { persona: persona(P.ai.personaChars) }).ok.persona).toBe(persona(P.ai.personaChars));
    expect(checkReply(req, { persona: persona(P.ai.personaChars + 1) }).bad).toContain('persona');
    expect(checkReply(req, { persona: 'Diligent klutz.' }).ok.persona).toBe('Diligent klutz');
    // D-0619: archetypes, one or two distinct names of the dealt six
    if (req.kind === 'recruit') {
      const [a, b, c] = req.archetypes.map(x => x.name);
      expect(checkReply(req, { archetypes: [a] }).ok.archetypes).toEqual([a]);
      expect(checkReply(req, { archetypes: [a, b] }).ok.archetypes).toEqual([a, b]);
      for (const bad of [[], [a, a], [a, b, c], ['someone else'], a]) expect(checkReply(req, { archetypes: bad }).bad).toContain('archetypes');
    }
    expect(checkReply(req, { speechExamples: ['Ouch!', 'Keep your head down.'] }).ok.speechExamples).toEqual(['Ouch!', 'Keep your head down.']);
    // D-0548: each valid example is kept, deduped; the field fails only when none is valid
    expect(checkReply(req, { speechExamples: ['Ouch!', 'ouch!'] }).ok.speechExamples).toEqual(['Ouch!']);
    expect(checkReply(req, { speechExamples: ['Only one.', 'I took 5 damage.'] }).ok.speechExamples).toEqual(['Only one.']);
    expect(checkReply(req, { speechExamples: ['<b>No</b>', 'I took 5 damage.'] }).bad).toContain('speechExamples');
  });

  it('D-0594: a good greeting lands on the unit; an over-long one is rejected and the stock line shows', () => {
    const s = newGame({ seed: 7 }), req = aiRequests(s).find(r => r.kind === 'recruit')!;
    const m = s.roster.mercs.find(x => x.id === req.ref)!, stock = greetingOf(s, m);
    expect(stock.length).toBeGreaterThan(0);
    expect(req.fallback.greeting).toBe(stock);
    const first = m.name.split(' ')[0]!, good = `Uh, hi. ${first}. I'm good with a shield. That's about it.`;
    expect(checkReply(req, { greeting: good }).ok.greeting).toBe(good);
    // D-0622: the name is dealt (D-0614), so a greeting without it, or with another name, lands
    expect(checkReply(req, { greeting: 'Tarn. I set traps. Is this going to take long?' }).ok.greeting).toBeTruthy();
    expect(checkReply(req, { greeting: "Hm. So you're the boss. I shoot. Who cooks here?" }).ok.greeting).toBeTruthy();
    expect(stock).toMatch(new RegExp(`\\b${first}\\b`));
    const long = 'I have walked a very long way across the hills and the cold marsh to find you and your famous company, leader, truly I have.';
    expect(checkReply(req, { greeting: long }).bad).toContain('greeting');
    const bad = clone(s), rng = [...s.rng];
    applyAiText(bad, { t: 'aiText', id: req.id, out: { greeting: long } }, []);
    const mb = bad.roster.mercs.find(x => x.id === m.id)!;
    expect(mb.greeting).toBeUndefined();
    expect(greetingOf(bad, mb)).toBe(stock);
    applyAiText(s, { t: 'aiText', id: req.id, out: { greeting: good } }, []);
    expect(m.greeting).toBe(good);
    expect(greetingOf(s, m)).toBe(good);
    expect(s.rng).toEqual(rng);
  });

  it('D-0594, D-0598: the stock greeting and card line are stable on a replay, draw no rng, and follow the unit\'s traits', () => {
    const a = newGame({ seed: 11 }), b = newGame({ seed: 11 }), rng = [...a.rng];
    for (const m of a.roster.mercs) {
      const twin = b.roster.mercs.find(x => x.id === m.id)!;
      expect(greetingOf(a, m)).toBe(greetingOf(b, twin));
      expect(mercCardLine(a, m)).toBe(mercCardLine(b, twin));
    }
    expect(a.rng).toEqual(rng);
    const m = clone(a.roster.mercs[1]!); // D-1103 point 914: not the avatar (its own card has no line)
    m.traits = [...m.traits.filter(t => t.kind !== 'personality'), { kind: 'personality', name: 'Lustful' }];
    delete m.speechExamples; delete m.speechExample;
    expect(['Hey cutie, checking up on me?', "Back again? I don't mind."]).toContain(mercCardLine(a, m));
    m.speechExamples = ['Boss! You came.', 'Soup again.'];
    expect(mercCardLine(a, m)).toBe('Boss! You came.');           // the recruit call's first example is the card line
    const c = { ...m, captive: true, traits: m.traits.filter(t => t.kind !== 'personality') };
    expect(greetingOf(a, c)).toBe('');                            // D-0613: a captive has no dialogue
    expect(mercCardLine(a, c)).toBe('');
    expect(mercCardLine(a, { ...m, thrall: true })).toBe(greetingOf(a, { ...m, thrall: true })); // D-1103 point 1388: a thrall's card says its greeting
    expect(greetingOf(a, { ...m, thrall: true })).not.toBe('');
  });

  it('D-1191: nothing is asked at plan time; departure asks the before and after lines, one call for both', () => {
    const s = newGame({ seed: 179772 });
    s.quest.plan = { quest: s.quest.board[0]!.id, squad: s.roster.mercs.slice(0, s.quest.board[0]!.size).map(m => m.id) };
    expect(aiRequests(s).some(r => r.kind === 'run')).toBe(false);
    startRun(s, []);
    const runs = aiRequests(s).filter(r => r.kind === 'run');
    expect(runs.map(r => r.id)).toEqual([`run:${s.quest.board[0]!.id}`, `runAfter:${s.quest.board[0]!.id}`]);
    expect(callGroups(aiRequests(s)).filter(g => g[0]!.kind === 'run')).toEqual([runs]);
  });

  it('Reward comments: one per living merc, stock lines without the AI, the AI end line once it lands, never a number changed', () => {
    const s = game(), run = s.quest.run!, req = aiRequests(s).find(r => r.kind === 'run' && r.after) as RunReq, [a, b, c] = run.squad;
    const twin = clone(s);
    const out = { reward: { [a!]: { end: 'Drinks on me tonight.' }, [b!]: { end: 'I took 5 damage.' } } };
    const checked = checkReply(req, out);
    if (req.after!.alive.includes(a!)) expect(checked.ok[`reward.${a}.end`]).toBe('Drinks on me tonight.');
    if (req.after!.alive.includes(b!)) expect(checked.bad).toContain(`reward.${b}.end`); // a digit: the stock line stays
    applyAiText(s, { t: 'aiText', id: req.id, out }, []);
    expect(rewardComment(s, run, a!)).toBeNull(); // no result yet
    for (let i = 0; i < 12 && !run.result; i++) { advanceRun(s, []); advanceRun(twin, []); }
    expect(s.rng).toEqual(twin.rng);
    expect(run.banked).toEqual(twin.quest.run!.banked);
    for (const id of [a!, b!, c!]) {
      const line = rewardComment(s, run, id)!;
      expect(line).toBeTruthy();
      expect(rewardComment(twin, twin.quest.run!, id)).toBeTruthy(); // the stock line with the AI off
      if (id === a) expect(line).toBe('Drinks on me tonight.');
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

  it('D-0619, E-0215 round 6: the recruit prompt lists the six dealt archetypes, each with how it talks, the archetypes field picks one or two of them, before the Persona', () => {
    for (let seed = 1; seed <= 5; seed++) for (const r of aiRequests(newGame({ seed }))) {
      if (r.kind !== 'recruit') continue;
      const p = recruitPrompt(r), props = Object.keys((p.schema as { properties: Record<string, unknown> }).properties);
      expect(r.archetypes).toHaveLength(6);
      for (const a of r.archetypes) { expect(a.talk).toBeTruthy(); expect(p.user).toContain(`- ${a.name}: ${a.talk}`); }
      expect(props.indexOf('archetypes')).toBe(props.indexOf('persona') - 1);
      expect((p.schema as { properties: Record<string, unknown> }).properties.archetypes).toEqual({ type: 'array', items: { type: 'string', enum: r.archetypes.map(a => a.name) }, minItems: 1, maxItems: 2 });
    }
  });
  it('D-0785: the recruit call picks the voice set, one of the six, after the Persona; the merc keeps it; voiceSetOf names a set for every archetype and gender, a thrall one by its temperament (E-0365)', () => {
    for (let seed = 1; seed <= 3; seed++) for (const r of aiRequests(newGame({ seed }))) {
      if (r.kind !== 'recruit') continue;
      const p = recruitPrompt(r), props = Object.keys((p.schema as { properties: Record<string, unknown> }).properties);
      expect(props.indexOf('voice')).toBe(props.indexOf('persona') + 1);
      expect((p.schema as { properties: Record<string, unknown> }).properties.voice).toEqual({ type: 'string', enum: r.archetypes.map(a => a.name) });
      expect(p.user).toContain('voice: the one of the archetypes you took that leads how they talk.');
    }
    const g = (n: string) => [{ kind: 'gender' as const, name: n }] as never;
    expect(voiceSetOf({ voice: 'team mom', traits: g('woman') })).toBe('team-mom-dad--woman');
    expect(voiceSetOf({ archetypes: ['ice queen', 'tsundere'], traits: g('woman') })).toBe('ice-queen--woman');
    expect(voiceSetOf({ voice: 'knight in shining armor', archetypes: ['nerd'], traits: g('man') })).toBe('knight-in-shining-armor--man');
    expect(voiceSetOf({ traits: g('man') })).toBeNull();
    expect(voiceSetOf({ archetypes: ['tsundere'], traits: g('woman'), thrall: true })).toBe('thrall-defiant--woman'); // E-0365: by temperament
    expect(voiceSetOf({ voice: 'chuunibyou villain', traits: g('man'), thrall: true })).toBe('thrall-dramatic--man');
    for (const a of ARCHETYPES) for (const gd of a.gender === 'any' ? ['man', 'woman'] : [a.gender]) expect(voiceSetOf({ voice: a.words?.[gd] ?? a.name, traits: g(gd) })).toMatch(/^[a-z0-9-]+--(man|woman)$/);
  });
  it('E-0215 round 5: each recruit call shows one gold card line (no gold greeting since D-1103 point 1214), from a Persona sharing no archetype with its six, hashed (the same on a rerun), varied', () => {
    const cards = new Set<string>(), forms = (n: string): string[] => { const a = ARCHETYPES.find(x => x.name === n || Object.values(x.words ?? {}).includes(n)); return a ? [a.name, ...Object.values(a.words ?? {})] : [n]; };
    for (let seed = 1; seed <= 20; seed++) for (const r of aiRequests(newGame({ seed }))) {
      if (r.kind !== 'recruit') continue;
      const user = recruitPrompt(r).user, mine = new Set(r.archetypes.flatMap(a => forms(a.name)));
      const c = GOLD_SAMPLES.filter(x => x.card && user.includes(`Card line (${x.persona}): ${x.card}`));
      expect(c.length).toBe(1);
      expect(user).not.toMatch(/^Greeting \(/m);
      for (const x of c) expect(x.archetypes.some(a => mine.has(a))).toBe(false);
      expect(recruitPrompt(r, c[0]!.id).user).not.toContain(c[0]!.card!); // the lab's skip: that id's own lines stay out
      expect(recruitPrompt(aiRequests(newGame({ seed })).find(x => x.id === r.id) as typeof r).user).toBe(user);
      c.forEach(x => cards.add(x.id));
    }
    expect(cards.size).toBeGreaterThanOrEqual(12);
  });
  it('D-1103 point 1214 (E-0474): the greeting pool holds 100-200 plain lines per archetype, each within the greeting caps with room to spare', () => {
    expect(Object.keys(GREETINGS).sort()).toEqual(ARCHETYPES.map(a => a.name).sort());
    for (const [a, xs] of Object.entries(GREETINGS)) {
      expect(xs.length, a).toBeGreaterThanOrEqual(100);
      expect(xs.length, a).toBeLessThanOrEqual(200);
      expect(new Set(xs.map(x => x.toLowerCase())).size, a).toBe(xs.length);
      for (const x of xs) { expect(x.length, x).toBeLessThanOrEqual(120); expect(x.split(' ').length, x).toBeLessThanOrEqual(18); expect(x, x).not.toMatch(/[\d{}<>*_`]/); }
    }
  });
  it('D-1103 point 1214 (E-0474): a merc\'s recruit call is dealt one greeting from each of its archetypes\' pools, by hash of the seed and unit (the same on a rerun, no rng drawn), shown beside that archetype; a captive is dealt none', () => {
    const lines = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const s = newGame({ seed }), rng = [...s.rng];
      for (const r of aiRequests(s)) {
        if (r.kind !== 'recruit') continue;
        const user = recruitPrompt(r).user, again = aiRequests(newGame({ seed })).find(x => x.id === r.id) as typeof r;
        expect(again.archetypes.map(a => [a.greet, a.remark])).toEqual(r.archetypes.map(a => [a.greet, a.remark]));
        for (const a of r.archetypes) {
          expect(GREETINGS[archetypeName(a.name)!], a.name).toContain(a.greet);
          expect(user).toContain(`- ${a.name}: ${a.talk}. Greeting: "${a.greet}" Remark: "${a.remark}"`); // point 1281 (E-0477): and its dealt everyday remark
          expect(SMALL_TALK[archetypeName(a.name)!], a.name).toContain(a.remark);
          lines.add(a.greet!);
        }
      }
      expect(s.rng).toEqual(rng);
    }
    expect(lines.size).toBeGreaterThanOrEqual(150); // 20 games x 3 starters x 6 archetypes, nearly all different
    const s = newGame({ seed: 3 }), c = { ...s.roster.mercs[0]!, captive: true };
    s.ai.requests = []; recruitRequest(s, c, false);
    const cr = aiRequests(s)[0]!;
    if (cr.kind !== 'recruit') throw new Error('recruit');
    expect(cr.archetypes.every(a => a.greet === undefined)).toBe(true);
    expect(recruitPrompt(cr).user).toContain('Archetypes that fit them, and how each talks:');
  });
  it('D-0614, D-0622: about half of the mercs\' greetings are dealt the name, by hash, no rng drawn; a captive has no greeting to deal', () => {
    let named = 0, total = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const s = newGame({ seed }), rng = [...s.rng];
      for (const r of aiRequests(s)) if (r.kind === 'recruit') { total++; if (r.named) named++; }
      expect(s.rng).toEqual(rng);
    }
    expect(named / total).toBeGreaterThan(0.35);
    expect(named / total).toBeLessThan(0.65);
    const s = newGame({ seed: 3 }), c = { ...s.roster.mercs[0]!, captive: true };
    s.ai.requests = []; recruitRequest(s, c, false);
    const cr = aiRequests(s)[0]!;
    expect(cr.kind === 'recruit' && cr.named).toBeUndefined();
  });
  describe('D-0548 rare speech quirks (engine-dealt, hashed)', () => {
    it('about one recruit in ten is dealt a quirk from the table, the same on a rerun, with no rng drawn', () => {
      let dealt = 0, total = 0;
      for (let seed = 1; seed <= 100; seed++) {
        const s = newGame({ seed }), rng = [...s.rng];
        for (const r of aiRequests(s)) if (r.kind === 'recruit') { total++; if (r.quirk) { dealt++; expect(QUIRKS).toContain(r.quirk); } }
        s.ai.requests = []; recruitRequest(s, s.roster.mercs[0]!, true);
        expect((aiRequests(newGame({ seed })).find(r => r.ref === s.roster.mercs[0]!.id) as { quirk?: string }).quirk).toBe((aiRequests(s)[0] as { quirk?: string }).quirk);
        expect(s.rng).toEqual(rng);
      }
      expect(dealt / total).toBeGreaterThan(P.ai.quirkChance / 2);
      expect(dealt / total).toBeLessThan(P.ai.quirkChance * 2);
    });
    it('the reply stores the tone words with the quirk after a semicolon; no quirk keeps the tone as written', () => {
      const s = newGame({ seed: 7 }), req = aiRequests(s).find(r => r.kind === 'recruit')!;
      if (req.kind !== 'recruit') throw new Error('no recruit request');
      const m = s.roster.mercs.find(x => x.id === req.ref)!;
      applyAiText(s, { t: 'aiText', id: req.id, out: { speech: 'gruff, dry' } }, []);
      expect(m.speech).toBe(req.quirk ? `gruff, dry; ${req.quirk}` : 'gruff, dry');
      const t = newGame({ seed: 7 }), q = { ...(aiRequests(t).find(r => r.kind === 'recruit')!), quirk: QUIRKS[0]! };
      t.ai.requests = [q];
      applyAiText(t, { t: 'aiText', id: q.id, out: { speech: 'gruff, dry' } }, []);
      expect(t.roster.mercs.find(x => x.id === q.ref)!.speech).toBe(`gruff, dry; ${QUIRKS[0]}`);
    });
    it('the departure run call sees a merc\'s quirk on about one quest in quirkEvery, the tone words on the rest; the before call never (D-0599)', () => {
      const quirk = 'calls everyone "boss"';
      let kept = 0, cut = 0;
      for (let seed = 1; seed <= 30; seed++) {
        const s = newGame({ seed });
        for (const m of s.roster.mercs) m.speech = `blunt; ${quirk}`;
        s.quest.plan = { quest: s.quest.board[0]!.id, squad: s.roster.mercs.slice(0, s.quest.board[0]!.size).map(m => m.id) };
        startRun(s, []);
        for (const p of (aiRequests(s).find(r => r.kind === 'run' && !r.after) as RunReq).party) expect(p.speech).toBe('blunt');
        const after = aiRequests(s).find(r => r.kind === 'run' && r.after) as RunReq;
        for (const p of after.party) {
          expect(p.speech).toBe(quirkSpeech(`blunt; ${quirk}`, `${s.seed}:${s.quest.board[0]!.id}:${p.id}:quirk`));
          if (p.speech.includes(';')) kept++; else { expect(p.speech).toBe('blunt'); cut++; }
        }
      }
      expect(kept).toBeGreaterThan(0);
      expect(kept).toBeLessThan(cut);
    });
    it('the report keeps a merc\'s quirk on about one week in quirkEvery, the tone words on the rest', () => {
      const s = game(), quirk = 'calls everyone "boss"';
      for (const m of s.roster.mercs) m.speech = `blunt; ${quirk}`;
      s.report = { week: 1, quest: null, bubbles: [], work: [], notes: s.roster.mercs.map(m => ({ unit: m.id, kind: 'work', why: 'worked', rank: 10, line: 'Honest work.' })) } as unknown as typeof s.report;
      let kept = 0, cut = 0;
      for (let week = 1; week <= 30; week++) {
        s.report!.week = week; s.ai.requests = [];
        reportRequest(s);
        const req = aiRequests(s).find(r => r.kind === 'report');
        if (req?.kind !== 'report') continue;
        for (const x of req.speakers) if (x.who.endsWith(`(blunt; ${quirk})`)) kept++; else { expect(x.who).toMatch(/\(blunt\)$/); cut++; }
      }
      expect(kept).toBeGreaterThan(0);
      expect(kept).toBeLessThan(cut);
    });
  });
});

describe('D-0625, D-0626: a merc\'s lines for a job, a quest and a gift', () => {
  const said = (ev: GameEvent[]) => ev.filter(e => e.t === 'bark') as Extract<GameEvent, { t: 'bark' }>[];
  it('the recruit check keeps each short line, drops a bad one, and a kind with none keeps the stock lines; the reply lands on the merc', () => {
    const s = newGame({ seed: 7 }), req = aiRequests(s).find(r => r.kind === 'recruit')!;
    const out = { lines: { job: ['On it.', 'I have 3 hands.'], quest: ['Finally. Let\'s go.', 'Okay, ready.'], gift: ['a b c d e f g h i j k l'] } };
    const c = checkReply(req, out);
    expect(c.ok.lines).toEqual({ job: ['On it.'], quest: ['Finally. Let\'s go.', 'Okay, ready.'] });
    expect(c.bad).toContain('lines.gift');
    const t = step(s, { t: 'aiText', id: req.id, out }).state, m = t.roster.mercs.find(x => x.id === req.ref)!;
    expect(m.barks).toEqual({ job: ['On it.'], quest: ['Finally. Let\'s go.', 'Okay, ready.'] });
    expect(barkOf(t, m, 'job')).toBe('On it.');
    expect(['Finally. Let\'s go.', 'Okay, ready.']).toContain(barkOf(t, m, 'quest'));
    expect(barkOf(t, m, 'gift')).toBeTruthy(); // the stock line
    expect(barkOf(t, { ...m, captive: true }, 'gift')).toBe(''); // D-0613: no lines for a captive
  });
  it('with no AI lines a merc says a stock line, the same for the same week, and the recruit prompt asks for the six (not a captive\'s)', () => {
    const s = newGame({ seed: 7 }), m = s.roster.mercs[0]!;
    expect(m.barks).toBeUndefined();
    expect(barkOf(s, m, 'quest')).toBe(barkOf(clone(s), m, 'quest'));
    const req = aiRequests(s).find(r => r.kind === 'recruit')!;
    if (req.kind !== 'recruit') throw new Error('no recruit');
    expect(recruitPrompt(req).user).toMatch(/^lines: what they say when given a job, sent on a quest, or given an item/m);
    expect(recruitPrompt({ ...req, captive: true }).user).not.toMatch(/^lines:/m);
  });
  it('the three commands say the line as an event: a job slot, a squad pick and a relic placed in the merc\'s room', () => {
    let s = openRooms(newGame({ seed: 9 })); // D-1022: the merc's room relic slot open
    s.screen = { name: 'jobs' };
    const job = choices(s).find(c => c.cmd.t === 'assign')!.cmd, m = s.roster.mercs.find(x => job.t === 'assign' && x.id === job.unit)!, name = m.name;
    let r = step(s, job);
    expect(said(r.events)).toEqual([{ t: 'bark', unit: m.id, on: 'job', line: barkOf(s, m, 'job'), text: `${name}: “${barkOf(s, m, 'job')}”` }]);
    s = step({ ...r.state, screen: { name: 'board' } }, { t: 'selectQuest', quest: r.state.quest.board[0]!.id }).state;
    r = step(s, { t: 'squad', unit: m.id, op: 'add' });
    expect(said(r.events).map(e => [e.unit, e.on])).toEqual([[m.id, 'quest']]);
    s = openRooms(newGame({ seed: 9 }));
    const u = s.roster.mercs[0]!;
    s.roster.relics.push({ id: 'r841', name: 'Relic r841', type: 'Baubles', star: 2, value: 0, mods: [], holder: null, text: '' });
    s.screen = { name: 'relics', id: u.id, from: 'base' }; // D-1179: given on the Relic menu
    r = step(s, { t: 'giveRelic', relic: 'r841', unit: u.id });
    expect(said(r.events).map(e => [e.unit, e.on])).toEqual([[u.id, 'gift']]);
    expect(eventLine(said(r.events)[0]!)).toBe(`💬 ${u.name}: “${barkOf(s, u, 'gift')}”`);
  });
  it('D-0784: put in a Patient bed, a merc says its thanks (the given-an-item line), not the job line', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[0]!;
    s.base.buildings.Infirmary = bedsInfirmary();
    m.injuries = [{ kind: 'chest' as const, star: 1, name: 'Fever', attr: 'CON' as const, week: 1 }];
    s.phase = 'plan'; s.screen = { name: 'jobs' };
    const r = step(s, { t: 'assign', unit: m.id, building: 'Infirmary', job: 1 });
    expect(r.state.base.buildings.Infirmary!.jobs[1]!.workers).toEqual([m.id]);
    expect(said(r.events).map(e => [e.unit, e.on, e.line])).toEqual([[m.id, 'gift', barkOf(s, m, 'gift')]]);
  });
});

describe('D-1103 point 1385: a thrall barks like a merc (point 1388: with its line)', () => {
  it('a thrall says its line (its disposition\'s pool until its own land); with no pool line, the voice alone; a captive says nothing', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[0]!, ev: GameEvent[] = [], t = { ...m, thrall: true };
    bark(s, t, 'job', ev);
    bark(s, { ...m, captive: true }, 'quest', ev);
    const line = barkOf(s, t, 'job');
    expect(line).not.toBe('');
    expect(ev).toEqual([{ t: 'bark', unit: m.id, on: 'job', line, text: `${m.name}: “${line}”` }]);
    const none: GameEvent[] = [];
    bark(s, { ...t, disposition: 'No such disposition' }, 'job', none);
    expect(none).toEqual([{ t: 'bark', unit: m.id, on: 'job', line: '', text: '' }]);
    expect(eventLine(none[0]!)).toBe('');
  });
});

describe('E-0218 F, D-0627: a spoken line loses a copied label; the report reply carries a face', () => {
  it('unlabel strips "Name (tone):", "Name:" for a given name and wrapping quotes, and leaves a plain line alone', () => {
    expect(unlabel('Fiora (bold, calm, sly): "We earned this one."')).toBe('We earned this one.');
    expect(unlabel('Ines Ashford: Stay close.', ['Ines Ashford'])).toBe('Stay close.');
    expect(unlabel('Ines: "Stay close."', ['Ines Ashford'])).toBe('Stay close.');
    expect(unlabel('Wait: what was that?')).toBe('Wait: what was that?');
    expect(unlabel(3)).toBe(3);
  });
  it('the report check keeps the line and a known face, reads a bare string as a line with no face, and the report shows the face', () => {
    const s = newGame({ seed: 3 });
    s.report = { week: 1, quest: null, bubbles: [], work: [], made: {}, used: {}, morale: [], wages: 0, prestige: { held: 0, inUse: 0 }, lines: [],
      notes: s.roster.mercs.slice(0, 3).map(m => ({ unit: m.id, kind: 'idle' as const, why: 'had nothing to do', rank: 1, line: 'A quiet week.' })) };
    s.ai.requests = []; reportRequest(s);
    const req = s.ai.requests.find(r => r.kind === 'report')!, who = s.roster.mercs[0]!.name;
    const out = { n1: { face: 'happy', text: `${who} (plain): "Good week, all round."` }, n2: 'Nothing to do again.', n3: { face: 'grumpy', text: 'Give me a job.' } };
    const c = checkReply(req, out);
    expect(c.ok).toEqual({ n1: { text: 'Good week, all round.', face: 'happy' }, n2: { text: 'Nothing to do again.' }, n3: { text: 'Give me a job.' } });
    const t = step(s, { t: 'aiText', id: req.id, out }).state;
    expect(reportTalk(t.report!).map(x => [x.line, x.face])).toEqual([['Good week, all round.', 'happy'], ['Nothing to do again.', undefined], ['Give me a job.', undefined]]);
  });
});

describe('E-0218 G: the player never reads "ticket" (the designer: "recruit "ticket" is just our system")', () => {
  it('no stock line and no report-note wording says it (every string and template piece in the files that word them)', async () => {
    const { readFileSync } = await import('node:fs'), ts = (await import('typescript')).default;
    for (const f of ['../src/engine/quest/dialogue.ts', '../src/engine/week/notes.ts', '../src/ai/prompts/report.ts', '../src/ai/prompts/run.ts']) {
      const src = ts.createSourceFile(f, readFileSync(new URL(f, import.meta.url), 'utf8'), ts.ScriptTarget.Latest), said: string[] = [];
      const walk = (n: import('typescript').Node): void => {
        if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) said.push(n.text);
        n.forEachChild(walk);
      };
      walk(src);
      expect(said.filter(x => /\s/.test(x) && /ticket/i.test(x)), f).toEqual([]); // words, not keys ('ticket' the note kind)
    }
  });
});

describe('D-1156 (D-1103 point 640): a merc\'s check comment follows its odds', () => {
  const planned = (seed: number) => {
    let s = newGame({ seed });
    const q = s.quest.board.find(x => x.nodes.some(n => n.kind === 'check'))!;
    for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }] as const) s = step(forCmd(s, cmd), cmd).state;
    return { s, q };
  };
  /** the run's two requests as departure asks them (D-1191: one call; nothing at plan time) */
  const departed = (s: GameState): { before: RunReq; after: RunReq | undefined } => {
    const rs = aiRequests(step(s, { t: 'endWeek' }).state).filter((r): r is RunReq => r.kind === 'run');
    return { before: rs.find(r => !r.after)!, after: rs.find(r => r.after) };
  };
  const lineOf = (band: OddsWord, place: string, text: string): boolean =>
    CHECK_BEFORE[band].some(l => { const t = l.replace('{c}', `the ${place.charAt(0).toLowerCase()}${place.slice(1)}`); return t.toLowerCase() === text.toLowerCase(); }); // point 1161 capitalises each sentence's start

  it('the bands read the pass chance at their floors', () => {
    expect([0.95, 0.85, 0.84, 0.6, 0.59, 0.4, 0.39, 0.15, 0.14, 0.05].map(oddsWord))
      .toEqual(['very likely', 'very likely', 'likely', 'likely', 'a toss-up', 'a toss-up', 'unlikely', 'unlikely', 'a long shot', 'a long shot']);
  });

  it('the run request carries each check\'s band from the engine\'s own odds for its goer; the prompt names the bands once and gives each check its own', () => {
    const bands = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const { s, q } = planned(seed), { before: req, after } = departed(s);
      const want = checkPreview(s, q, s.quest.plan.squad).map(c => oddsWord(c.chance));
      const got = req.nodes.flatMap(n => (n.kind === 'check' ? [n.odds] : []));
      expect(got, `seed ${seed}`).toEqual(want);
      const p = runPrompt(req, ...(after ? [after] : []));
      for (const b of got) expect(p.user).toContain(`Odds: ${b}.`);
      expect(p.system.split('They sound as sure as their odds: very likely, likely, a toss-up, unlikely or a long shot.').length - 1).toBe(1);
      expect(p.system.match(/^n2 \(.*Odds: .*\): before: actor: /gm)).toHaveLength(1); // one dealt check example
      got.forEach(b => bands.add(b!));
    }
    expect(bands.size).toBeGreaterThan(1); // the seeds cover more than one band
  });

  it('the AI-off before line of a check picks its wording by the band (the request\'s fallback, the merc who faces it)', () => {
    const seen = new Set<string>();
    for (const level of [0, 1, 4]) {
      const { s, q } = planned(1);
      for (const merc of s.roster.mercs.filter(m => s.quest.plan.squad.includes(m.id))) {
        merc.moraleLevel = 4;
        for (const node of q.nodes) {
          if (node.kind !== 'check') continue;
          if (level) merc.skills[node.skill] = { star: 2, level, xp: 0 };
          else delete merc.skills[node.skill];
        }
      }
      const req = departed(s).before;
      for (const [i, n] of q.nodes.entries()) {
        if (n.kind !== 'check' || !req.speaking.includes(i)) continue;
        const band = checkOdds(s, { quest: q, squad: s.quest.plan.squad, items: s.quest.plan.items }, n.skill), text = (req.fallback as Record<string, { before: { text: string }[] }>)[`n${i + 1}`]!.before[0]!.text;
        expect(lineOf(band, n.place, text), `skill level ${level}: ${band}: ${text}`).toBe(true);
        seen.add(band);
      }
    }
    expect(seen.has('very likely') && seen.has('a long shot')).toBe(true); // a confident and a worried merc both seen
  });

  it('the run call gives each check its odds and what happened there, and is dealt one check example, varied between calls (the designer: "a bit samey"; D-1191)', () => {
    const shown = new Set<string>(), outcomes = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const { s, q } = planned(seed), { before, after: req } = departed(s);
      if (!req) continue;
      const p = runPrompt(before, req), checks = p.user.split('\n').filter(l => /^n\d+: .*\(needs [^)]+\) .*Odds: [^.]+\. Then: /.test(l));
      expect(checks.length, `seed ${seed}`).toBe(q.nodes.filter((n, i) => n.kind === 'check' && req.speaking.includes(i)).length);
      // the designer: "ai dialogues really like to refer to 'checks' ... immersion breaking": the run call never says the word
      expect(`${p.system}\n${p.user}`).not.toMatch(/\bchecks?\b/i);
      const ex = p.system.match(/^n2 \(.*Then: \w+ tried it and (failed|pulled it off).*\): before: actor: .* after: .*$/gm);
      expect(ex).toHaveLength(1);
      shown.add(ex![0]); outcomes.add(/tried it and failed/.test(ex![0]) ? 'fail' : 'pass');
    }
    expect(shown.size).toBeGreaterThan(1);
    expect(outcomes.size).toBe(2);
  });

  it('every check reacts after it (in the departure call\'s speaking steps), and its stock reaction reads the outcome against the odds', () => {
    let seen = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const { s, q } = planned(seed), st = step(s, { t: 'endWeek' }).state, run = st.quest.run;
      const req = aiRequests(st).find(r => r.kind === 'run' && r.after) as RunReq | undefined;
      if (!run || !req) continue;
      for (const f of run.foreseen!.nodes.filter(n => n.kind === 'check')) {
        expect(req.speaking).toContain(f.index);
        const band = checkOdds(st, run, f.skill as never), kind = checkLine(st, run, f);
        expect(kind).toBe(f.ends ? 'ends' : f.passed ? (band === 'unlikely' || band === 'a long shot' ? 'passLucky' : 'pass') : band === 'very likely' || band === 'likely' ? 'failShock' : 'fail');
        expect(AFTER[kind]!.lines).toContain(stockAfter(st, run, f)[0]!.text);
        seen++;
      }
      void q;
    }
    expect(seen).toBeGreaterThan(5);
    const lens = ['pass', 'passLucky', 'fail', 'failShock', 'ends'].map(k => AFTER[k]!.lines.length);
    expect(Math.min(...lens)).toBeGreaterThanOrEqual(8);
  });
});
