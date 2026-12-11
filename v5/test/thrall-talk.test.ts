// D-1103 point 1140 (the designer: "(make thralls also able tocomment, eg on end of week)", "(and make note that they are thralls)")
// and point 1141 ("thrall disposition (eg obedient, etc, see the thrall table) should be stored and given to ai for flavor text
// things", "(and editable as usual)"): a thrall speaks in the week report, the AI is told it is a thrall with its disposition, and the
// disposition is stored, shown and edited in both UIs.
import { describe, expect, it } from 'vitest';
import { CAPTIVITY_DISPOSITIONS, TEMPERAMENTS, dispositionOf, newGame, step, weekNotes } from '../src/engine/index';
import { voiceSetOf } from '../src/engine/roster';
import { reportRequest } from '../src/engine/text';
import { speakerTone, thrallWords } from '../src/engine/text/ai';
import { resolveWeek } from '../src/engine/week';
import { reportPrompt } from '../src/ai/prompts/report';
import { renderScreen, textChoices } from '../src/cli/screen';
import { editCmd } from '../src/cli/unitart';
import type { GameState, Merc, ReportReq } from '../src/engine/types';

/** A new game with its last merc made a thrall (kept in the thralls' list, as the Pit's convert leaves it). */
function withThrall(): { s: GameState; t: Merc } {
  const s = newGame({ seed: 6 }), t = s.roster.mercs.pop()!;
  t.thrall = true;
  s.roster.thralls.push(t);
  return { s, t };
}

describe('thralls speak, said to be thralls (point 1140)', () => {
  it('a thrall who levelled up speaks in the week report, and the AI request names it a thrall with its disposition', () => {
    const { s, t } = withThrall();
    resolveWeek(s, [], []);
    const r = s.report!;
    r.xp = { ...(r.xp ?? {}), [t.id]: { ...(r.xp?.[t.id] ?? { got: 0, after: 0, need: null, did: 'work' }), leveled: true } } as NonNullable<typeof r.xp>;
    r.notes = weekNotes(s, r, [], []);
    expect(r.notes.some(n => n.unit === t.id && n.kind === 'leveled')).toBe(true);
    t.disposition = 'Earnest worker';
    reportRequest(s);
    const req = s.ai.requests.find(x => x.kind === 'report') as ReportReq;
    const sp = req.speakers.find(x => x.unit === t.id)!;
    expect(sp.who).toContain(`${t.name}, a thrall (earnest worker`);
    expect(reportPrompt(req).user).toContain(', a thrall (earnest worker');
    for (const x of req.speakers.filter(y => y.unit !== t.id)) expect(x.who).not.toContain('thrall'); // a merc's line says nothing of it
  });

  it('a merc has no status words and its own tone; a thrall is said to be one, its disposition first in the tone', () => {
    const { s, t } = withThrall(), m = s.roster.mercs[0]!;
    expect(thrallWords(m)).toBe('');
    expect(speakerTone(m, '')).toBe('plain');
    t.disposition = 'Defiant';
    expect(thrallWords(t)).toBe(', a thrall');
    expect(speakerTone(t, '')).toBe('defiant');
    expect(speakerTone(t, 'clipped')).toBe('defiant, clipped');
  });
});

describe('a thrall\'s disposition (point 1141)', () => {
  it('is one of the thrall table\'s 20 temperaments or the 10 captivity ones (point 1383), read from the archetype until stored', () => {
    expect(TEMPERAMENTS.length).toBe(30);
    for (const d of Object.keys(CAPTIVITY_DISPOSITIONS)) expect(TEMPERAMENTS).toContain(d);
    const { t } = withThrall();
    expect(TEMPERAMENTS).toContain(dispositionOf(t));
  });

  it('is edited like the other card fields (one of the list), and the voice set follows it', () => {
    const { s, t } = withThrall();
    let r = step(s, { t: 'edit', merc: t.id, field: 'disposition', value: 'cheerful survivor' });
    const u = r.state.roster.thralls.find(x => x.id === t.id)!;
    expect(u.disposition).toBe('Cheerful survivor');
    if (voiceSetOf(u)) expect(voiceSetOf(u)).toMatch(/^thrall-cheerful-survivor--/);
    r = step(r.state, { t: 'edit', merc: t.id, field: 'disposition', value: 'grumpy' });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
    r = step(r.state, { t: 'edit', merc: r.state.roster.mercs[0]!.id, field: 'disposition', value: 'Defiant' });
    expect(r.events.some(e => e.t === 'error')).toBe(true); // a merc has none
  });

  it('the text UI shows and edits it on the thrall\'s card', () => {
    const { s, t } = withThrall(), out: string[] = [];
    const s2 = editCmd(s, ['th1', 'disposition', 'Captured', 'noble'], l => out.push(l));
    expect(s2.roster.thralls.find(x => x.id === t.id)!.disposition).toBe('Captured noble');
    expect(out.join('\n')).toContain('Disposition: Captured noble');
    expect(renderScreen(s2, textChoices(s2))).toContain('Disposition: Captured noble');
  });
});
