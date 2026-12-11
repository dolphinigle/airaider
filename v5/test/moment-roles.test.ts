// D-1103 point 1429 (the designer: "when thralls are in moments make sure the ai nknow theyre thralls/mercs", "in particular thrall/merc
// intreaction is a master/thrall interaction"): the moment call names each one's place, and a merc and a thrall as master and thrall.
import { describe, expect, it } from 'vitest';
import { momentPrompt } from '../src/ai/prompts/moment';
import type { MomentReq } from '../src/engine/types';

const merc = { name: 'Ana Vey', persona: 'Devout daredevil', traits: ['Brave'], examples: ['Let us go.'], tie: 'friend' };
const thrall = { name: 'Bors Kale', persona: 'once a dockside bruiser', traits: ['Wrathful'], examples: ['Yes, master.'], tie: '', thrall: 'defiant' };
const ask = (pair: MomentReq['pair']): string => momentPrompt({ id: 'moment:5', kind: 'moment', ref: '5', week: 6, good: false, place: 'at the fort', pair, fallback: { line: 'x' } } as MomentReq).user;

describe('D-1103 point 1429: the moment call knows mercs from thralls', () => {
  it('two mercs: two mercenaries, each "a mercenary"', () => {
    const u = ask([merc, { ...merc, name: 'Dov Hart' }]);
    expect(u).toMatch(/^Two mercenaries of the same company/);
    expect(u).toContain('Ana Vey: a mercenary;');
    expect(u).not.toMatch(/thrall|master/);
  });
  it('a merc and a thrall: master and thrall, said twice', () => {
    const u = ask([merc, thrall]);
    expect(u).toMatch(/^Ana, a mercenary of the company, and Bors, a thrall the company holds and works \(a slave\), had a bad moment/);
    expect(u).toContain('Bors Kale: a thrall, defiant; once a dockside bruiser');
    expect(u).toContain("As one of the company's mercenaries, Ana is a master to Bors: what happened was between a master and a thrall.");
  });
  it('two thralls: two thralls, no master', () => {
    const u = ask([thrall, { ...thrall, name: 'Cela Moor', thrall: 'longing' }]);
    expect(u).toMatch(/^Two thralls \(slaves the company holds and works\)/);
    expect(u).not.toContain('is a master to');
  });
});
