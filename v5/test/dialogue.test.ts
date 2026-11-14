import { describe, expect, it } from 'vitest';
import { aiRequests, checkReply, greetingOf, mercCardLine, newGame, planRunRequest, rewardComment, step, type GameEvent, type RunReq } from '../src/engine';
import { advanceRun, startRun } from '../src/engine/quest';
import { dialogueNodes, ensureDialogue, shortUtterance, speakNode } from '../src/engine/quest/dialogue';
import { applyAiText, dealStance, planRunRequest as planRun, quirkSpeech, recruitRequest, reportRequest, STANCES } from '../src/engine/text';
import { QUIRKS } from '../src/engine/text/atoms';
import { CARD_SAMPLES, GREET_SAMPLES, PERSONA_SAMPLES, recruitPrompt } from '../src/ai/prompts/recruit';
import { P } from '../src/engine/params';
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
    // a quest whose check is one of its speaking nodes, whatever shape the board deals (D-0604 changed the node counts)
    const s = newGame({ seed: 179772 });
    const speaking = (q: { id: string; nodes: { kind: string }[] }, k: number): boolean => q.nodes[k]!.kind === 'check' && dialogueNodes(s.seed, q.id, q.nodes.length).includes(k);
    const q = s.quest.board.find(x => x.nodes.some((_, k) => speaking(x, k)))!;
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

  it('never assigns a bubble to a dead merc', () => {
    const s = game(), run = s.quest.run!, [a, b, c] = run.squad;
    run.deaths.push(a!, b!);
    run.dialogue = { 0: { before: [{ speaker: a!, text: 'Look out!' }], after: [{ speaker: b!, text: 'Ouch!' }, { speaker: c!, text: 'Still here.' }] } };
    run.facts = [clone(run.foreseen!.nodes[0]!)];
    const ev: GameEvent[] = [];
    speakNode(s, run, 0, 'before', ev);
    expect(ev.filter(e => e.t === 'speech').map(e => e.unit)).toEqual([c]);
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
    const m = clone(a.roster.mercs[0]!);
    m.traits = [...m.traits.filter(t => t.kind !== 'personality'), { kind: 'personality', name: 'Lustful' }];
    delete m.speechExamples; delete m.speechExample;
    expect(['Hey cutie, checking up on me?', "Back again? I don't mind."]).toContain(mercCardLine(a, m));
    m.speechExamples = ['Boss! You came.', 'Soup again.'];
    expect(mercCardLine(a, m)).toBe('Boss! You came.');           // the recruit call's first example is the card line
    const c = { ...m, captive: true, traits: m.traits.filter(t => t.kind !== 'personality') };
    expect(greetingOf(a, c)).toBe('');                            // D-0613: a captive has no dialogue
    expect(mercCardLine(a, c)).toBe('');
    expect(mercCardLine(a, { ...m, thrall: true })).toBe('');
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

  it('Reward comments: one per living merc, stock lines without the AI, the AI end line once it lands, never a number changed', () => {
    const s = game(), run = s.quest.run!, req = aiRequests(s).find(r => r.kind === 'run' && r.after) as RunReq, [a, b, c] = run.squad;
    const twin = clone(s);
    const out = { reward: { [a!]: { end: 'Drinks on me tonight.', retreat: 'We walked in blind.' }, [b!]: { end: 'I took 5 damage.', retreat: 'Next time.' } } };
    const checked = checkReply(req, out);
    if (req.after!.alive.includes(a!)) expect(checked.ok[`reward.${a}.end`]).toBe('Drinks on me tonight.');
    if (req.after!.alive.includes(b!)) expect(checked.bad).toContain(`reward.${b}.end`); // a digit: the stock line stays
    applyAiText(s, { t: 'aiText', id: req.id, out }, []);
    expect(rewardComment(s, run, a!)).toBeNull(); // no result yet
    for (let i = 0; i < 12 && !run.result; i++) { advanceRun(s, []); advanceRun(twin, []); }
    expect(s.rng).toEqual(twin.rng);
    expect(run.banked).toEqual(twin.quest.run!.banked);
    for (const id of [a!, b!, c!]) {
      if (run.deaths.includes(id)) { expect(rewardComment(s, run, id)).toBeNull(); continue; }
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

  it('D-0619: the recruit prompt lists the six dealt archetypes with their traits and meanings, the archetypes field picks one or two of them, before the Persona', () => {
    for (let seed = 1; seed <= 5; seed++) for (const r of aiRequests(newGame({ seed }))) {
      if (r.kind !== 'recruit') continue;
      const p = recruitPrompt(r), props = Object.keys((p.schema as { properties: Record<string, unknown> }).properties);
      expect(r.archetypes).toHaveLength(6);
      for (const a of r.archetypes) expect(p.user).toContain(`- ${a.name} (${a.trait}): ${a.what}`);
      for (const [, , persona] of PERSONA_SAMPLES) expect(p.user).toContain(persona);
      expect(props.indexOf('archetypes')).toBe(props.indexOf('persona') - 1);
      expect((p.schema as { properties: Record<string, unknown> }).properties.archetypes).toEqual({ type: 'array', items: { type: 'string', enum: r.archetypes.map(a => a.name) }, minItems: 1, maxItems: 2 });
    }
  });
  it('E-0215: each recruit call shows ONE dealt card line and ONE dealt greeting, hashed (the same on a rerun), varied across recruits', () => {
    const cards = new Set<string>(), greets = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) for (const r of aiRequests(newGame({ seed }))) {
      if (r.kind !== 'recruit') continue;
      const user = recruitPrompt(r).user;
      const card = CARD_SAMPLES.filter(([, , l]) => user.includes(`"${l}"`)), greet = GREET_SAMPLES.filter(([p, sp, c, l]) => user.includes(`Greeting (${p}; ${sp}; cares about ${c}): ${l}`));
      expect(card.length).toBe(1);
      expect(greet.length).toBe(1);
      expect(recruitPrompt(aiRequests(newGame({ seed })).find(x => x.id === r.id) as typeof r).user).toBe(user);
      cards.add(card[0]![2]); greets.add(greet[0]![3]);
    }
    expect(cards.size).toBeGreaterThanOrEqual(6);
    expect(greets.size).toBeGreaterThanOrEqual(6);
  });
  it('D-0614, D-0622: a merc\'s stance is dealt by hash over the six (eager rare); a Stranger met on a quest leans "owes you"; about half give the name; a captive gets neither', () => {
    const tally = (met?: 'quest' | 'inn'): Record<string, number> => {
      const n: Record<string, number> = {};
      for (let i = 0; i < 400; i++) { const x = dealStance(`7:m${i}`, met); n[x] = (n[x] ?? 0) + 1; }
      return n;
    };
    const inn = tally('inn'), quest = tally('quest');
    expect(Object.keys(inn).sort()).toEqual(STANCES.map(([x]) => x).sort());          // all seven, never "owes you"
    for (const [x] of STANCES.filter(([x]) => x !== 'eager')) expect(inn[x]).toBeGreaterThan(40);
    expect(inn.eager).toBeLessThan(45);
    expect(quest['owes you']).toBeGreaterThan(160);                                     // about half of a quest's finds
    expect(quest['owes you']).toBeLessThan(240);
    expect(dealStance('7:m1', 'quest')).toBe(dealStance('7:m1', 'quest'));
    let named = 0, total = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const s = newGame({ seed }), rng = [...s.rng];
      for (const r of aiRequests(s)) if (r.kind === 'recruit') { total++; if (r.named) named++; expect(STANCES.map(([x]) => x)).toContain(r.stance); }
      expect(s.rng).toEqual(rng);
    }
    expect(named / total).toBeGreaterThan(0.35);
    expect(named / total).toBeLessThan(0.65);
    const s = newGame({ seed: 3 }), c = { ...s.roster.mercs[0]!, captive: true };
    s.ai.requests = []; recruitRequest(s, c, false, 'quest');
    const cr = aiRequests(s)[0]!;
    expect(cr.kind === 'recruit' && [cr.stance, cr.named]).toEqual([undefined, undefined]);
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
        for (const p of planRun(s)?.party ?? []) expect(p.speech).toBe('blunt');
        startRun(s, []);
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
