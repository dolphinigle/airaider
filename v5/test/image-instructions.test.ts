// D-1103 point 1039 (the designer: "also change the \"lore\" section of merc into \"image generation instructions\""): the player's lore
// line is the image generation instructions, read only by a redraw's look writer.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { artInput } from '../src/unitart/input';
import { renderScreen } from '../src/cli/screen';

describe('D-1103 point 1039: the lore line is the image generation instructions', () => {
  it('the text UI names it so', () => {
    const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
    m.lore = 'a scar over the left eye';
    s.screen = { name: 'merc', id: m.id, from: 'base' } as typeof s.screen;
    expect(renderScreen(s, choices(s))).toContain('  Image generation instructions: a scar over the left eye');
  });
});

describe('D-1103 point 1044: the written look on the card, editable; a splash redraw draws the edits', () => {
  it('an edit overrides the drawn line on the card and in the art input; empty undoes it; keeping new art clears the edits', () => {
    let s = newGame({ seed: 3 });
    const m = s.roster.mercs[0]!, ref = m.id;
    s.screen = { name: 'merc', id: ref, from: 'base' } as typeof s.screen;
    const card = (x: typeof s) => renderScreen(x, choices(x));
    expect(card(s)).toMatch(/^ {2}Body: .+$/m); // the shared art's written look (its spec)
    expect(card(s)).toMatch(/^ {2}Face: .+$/m);
    s = step(s, { t: 'edit', merc: ref, field: 'lookFace', value: 'silver fur, amber eyes' }).state;
    expect(s.roster.mercs[0]!.lookEdits).toEqual({ face: 'silver fur, amber eyes' });
    expect(card(s)).toContain('  Face: silver fur, amber eyes (edited: the next splash redraw draws it)');
    expect(artInput(s.roster.mercs[0]!).edits).toEqual({ face: 'silver fur, amber eyes' });
    s = step(s, { t: 'edit', merc: ref, field: 'lookFace', value: '' }).state;
    expect(s.roster.mercs[0]!.lookEdits).toBeUndefined();
    s = step(s, { t: 'edit', merc: ref, field: 'lookBody', value: 'a lean build' }).state;
    const art = { base: 'img/gen/x/u', drawnCm: 170, week: 1, checks: { ok: true, flags: [] }, costUsd: 0 };
    s = step(s, { t: 'artDrawn', merc: ref, look: { seed: 1, look: { look: '', clothes: '', gear: '', colours: [] }, sources: {}, spec: { body: 'a lean build', face: 'f' } }, art }).state;
    expect(s.roster.mercs[0]!.lookEdits).toEqual({ body: 'a lean build' }); // waiting: not kept yet
    s = step(s, { t: 'artKeep', merc: ref, keep: 'new' }).state;
    expect(s.roster.mercs[0]!.lookEdits).toBeUndefined();
    expect(card(s)).toContain('  Body: a lean build');
  });
});

describe('D-1103 point 1047: the bio is editable', () => {
  it('an edit rewrites the bio (no AI), the card and the art input read it; an empty one is refused', () => {
    let s = newGame({ seed: 3 });
    const ref = s.roster.mercs[0]!.id;
    s = step(s, { t: 'edit', merc: ref, field: 'bio', value: 'A ferryman who rowed smugglers across the bay.' }).state;
    expect(s.roster.mercs[0]!.backstory).toBe('A ferryman who rowed smugglers across the bay.');
    expect(artInput(s.roster.mercs[0]!).bio).toBe('A ferryman who rowed smugglers across the bay.');
    const r = step(s, { t: 'edit', merc: ref, field: 'bio', value: '' });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
    expect(r.state.roster.mercs[0]!.backstory).toBe('A ferryman who rowed smugglers across the bay.');
  });
});
