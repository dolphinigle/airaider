// D-1103 point 1039 (the designer: "also change the \"lore\" section of merc into \"image generation instructions\""): the player's lore
// line is the image generation instructions, read only by a redraw's look writer.
import { describe, expect, it } from 'vitest';
import { choices, newGame } from '../src/engine';
import { renderScreen } from '../src/cli/screen';

describe('D-1103 point 1039: the lore line is the image generation instructions', () => {
  it('the text UI names it so', () => {
    const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
    m.lore = 'a scar over the left eye';
    s.screen = { name: 'merc', id: m.id, from: 'base' } as typeof s.screen;
    expect(renderScreen(s, choices(s))).toContain('  Image generation instructions: a scar over the left eye');
  });
});
