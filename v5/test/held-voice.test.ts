// D-1103 point 1399 (the designer: thrall speech "is a whiplash compared to their disposition"; their bios "feels like its merc bio instead
// of thrall"; the thrall call "should be the only AI call for voice"): a held unit's card call writes no voice and carries it as a captive,
// its bio ending at the capture (an example and the AI-off text from data/pools/captive-bios.json, E-0500); a thrall's tone words and speech
// examples are its disposition's, from the pool until the thrall call's reply lands; the quest call gives a thrall's persona as its past.
import { describe, expect, it } from 'vitest';
import { aiRequests, newGame, step, type GameState, type Merc } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { PIT, THRALL_SPEECH, THRALL_TONE, newMerc } from '../src/engine/roster';
import { recruitRequest } from '../src/engine/text';
import { recruitPrompt } from '../src/ai/prompts/recruit';
import { promptFor } from '../src/ai/index';
import CAPTIVE_BIOS from '../src/engine/data/pools/captive-bios.json';
import type { RecruitReq, ThrallReq } from '../src/engine/types';

const BIOS: Record<string, string[]> = CAPTIVE_BIOS;
const traitOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';

function pit(d = 'Longing'): { s: GameState; c: Merc } {
  const s = newGame({ seed: 11 });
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

describe('D-1103 point 1399: a held unit is carded as a captive, with no voice', () => {
  it('the AI-off bio is a captive bio of its background; a merc keeps the template', () => {
    const { s, c } = pit();
    expect(BIOS[traitOf(c, 'background')]).toContain(c.backstory);
    const m = newMerc(s, {});
    expect(m.backstory).toMatch(/ from .+; /);
  });

  it('the card call says they are a prisoner, asks a bio ending at the capture with a dealt captive bio, and no speech, examples or quirk', () => {
    const { s, c } = pit();
    c.deal ??= { wild: null, work: [], workN: 0, battle: [], battleN: 0, workStars: [], battleStars: [], picked: { work: [], battle: [] } };
    c.origin = { from: 'prestige', week: 1 }; // the designer's "came seeking the company's fame": a held one is given, never comes
    recruitRequest(s, c, false);
    const r = aiRequests(s).find((x): x is RecruitReq => x.kind === 'recruit' && x.ref === c.id)!;
    expect(r.found).toContain('given to the company as a prize for its fame');
    expect(r.found).not.toContain('came for');
    expect(r.quirk).toBeUndefined();
    expect(BIOS[traitOf(c, 'background')]).toContain(r.bioLike);
    const p = recruitPrompt(r), keys = Object.keys((p.schema as { properties: Record<string, unknown> }).properties);
    expect(p.user).toContain("A captive's card:");
    expect(p.user).toContain('now a prisoner of a mercenary company');
    expect(p.user).toContain('it ends at the capture');
    expect(p.user).toContain(r.bioLike!);
    expect(p.user).not.toMatch(/speech|border guide|greeting/i);
    expect(keys).not.toContain('speech');
    expect(keys).not.toContain('speechExamples');
    expect(keys).toEqual(expect.arrayContaining(['persona', 'voice', 'bio']));
  });
});

describe('D-1103 point 1399: a thrall speaks from its disposition everywhere', () => {
  it('the make-a-thrall lesson sets the disposition\'s tone words and pool lines; the reply replaces them with its own', () => {
    const { s: s0, c } = pit('Longing');
    c.speech = 'warm, fervent'; c.speechExamples = ['May your blade find its mark.', 'Good. Let us give them a fight.']; // a merc's voice, as an old card had
    let s = step(s0, { t: 'lesson', building: PIT, student: c.id, trainer: s0.roster.mercs[0]!.id, skill: 'Intimidation', target: 0, convert: 'thrall' }).state;
    let u = s.roster.pens.find(x => x.id === c.id)!;
    expect(u.speech).toBe(THRALL_TONE.Longing);
    expect(u.speechExamples).toHaveLength(2);
    expect(THRALL_SPEECH['Longing/greeting']).toContain(u.speechExamples![0]);
    expect(THRALL_SPEECH['Longing/job']).toContain(u.speechExamples![1]);
    const req = aiRequests(s).find((x): x is ThrallReq => x.kind === 'thrall')!;
    expect(promptFor(req).user).not.toContain('fervent');
    s = step(s, { t: 'aiText', id: req.id, out: { speech: 'quiet, wistful', greeting: 'Oh. You came by.', lines: { job: ['All right. I will.', 'Yes. I can do that.'], quest: ['Outside? All right.', 'I will come.'], gift: ['For me? Thank you.', 'That was kind.'] } } }).state;
    u = s.roster.pens.find(x => x.id === c.id)!;
    expect(u.speech).toBe('quiet, wistful');
    expect(u.speechExamples).toEqual(['Oh. You came by.', 'All right. I will.']);
  });

  it('every disposition has tone words', () => {
    for (const k of Object.keys(THRALL_SPEECH).map(x => x.split('/')[0]!)) expect(THRALL_TONE[k], k).toBeTruthy();
  });
});

describe('D-1103 point 1399: the quest call gives a thrall\'s persona as who it was', () => {
  it('"once a devout daredevil" for a thrall; a merc\'s persona stands', async () => {
    const { mercLine } = await import('../src/ai/prompts/run');
    const base = { id: 'u1', name: 'Ana Vey', gender: 'woman', persona: 'Devout daredevil', speech: 'quiet, wistful', speechExamples: ['Oh. You came by.'], traits: ['Brave'] };
    expect(mercLine({ ...base, thrall: 'longing' })).toContain(', a thrall, longing: once a devout daredevil; Brave. Talks: quiet, wistful.');
    expect(mercLine(base)).toContain(': Devout daredevil; Brave.');
  });
});
