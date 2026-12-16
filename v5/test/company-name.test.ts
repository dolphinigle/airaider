// The company's name: picked at a new game, changed any time, given to the AI calls that speak of the company.
import { describe, expect, it } from 'vitest';
import { COMPANY_NAME_MAX, companyIdea, companyName, newGame, step, type GameState } from '../src/engine';
import { companyForAi } from '../src/engine/names/company';
import { reportPrompt } from '../src/ai/prompts/report';
import { chatPrompt } from '../src/ai/prompts/chat';
import type { ChatReq, ReportReq } from '../src/engine/types';

const rename = (s: GameState, name: string) => step(s, { t: 'nameCompany', name });

describe('company name', () => {
  it('takes the picked name, else the seed\'s idea; an older save reads the idea', () => {
    expect(companyName(newGame({ seed: 3, company: '  The  Grey Owls ' }))).toBe('The Grey Owls');
    const s = newGame({ seed: 3, company: ' ' });
    expect(s.companyName).toBe(companyIdea(3));
    delete s.companyName;
    expect(companyName(s)).toBe(companyIdea(3));
  });
  it('the name changes nothing else in a new game', () => {
    const { companyName: _a, ...a } = newGame({ seed: 3, company: 'The Grey Owls' }), { companyName: _b, ...b } = newGame({ seed: 3 });
    expect(a).toEqual(b);
  });
  it('renames, cleans and refuses an empty name', () => {
    const s = newGame({ seed: 3 });
    expect(rename(s, 'The {Red} "Owls"\n').state.companyName).toBe('The Red Owls');
    expect(rename(s, 'x'.repeat(99)).state.companyName).toHaveLength(COMPANY_NAME_MAX);
    const r = rename(s, ' <> ');
    expect(r.events.some(e => e.t === 'error')).toBe(true);
    expect(r.state).toBe(s);
  });
  it('reaches the AI prompts; a name with a digit stays out of them', () => {
    const s = newGame({ seed: 3, company: 'The Grey Owls' });
    expect(companyForAi(s)).toEqual({ company: 'The Grey Owls' });
    expect(companyForAi(rename(s, 'Squad 7').state)).toEqual({});
    const report = { speakers: [{ unit: 'm1', who: 'Bryn (plain)', about: 'is new here' }] } as unknown as ReportReq;
    expect(reportPrompt({ ...report, company: 'The Grey Owls' }).user).toContain('the base of The Grey Owls, a mercenary company.');
    expect(reportPrompt(report).user).toContain("at a mercenary company's base.");
    const chat = { name: 'Bryn Hale', persona: '', traits: [], speech: '', examples: [], avatar: { name: 'Ada Voss' }, lines: [] } as unknown as ChatReq;
    expect(chatPrompt({ ...chat, company: 'The Grey Owls' }).user).toContain('Ada Voss, the leader of The Grey Owls, a mercenary company.');
  });
});
