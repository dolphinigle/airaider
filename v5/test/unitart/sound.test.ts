// D-1103 point 1990: a redraw's sound words: asked of both writers, kept with the look, read back for the sprites.
import { describe, expect, it } from 'vitest';
import { build } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { applyLookEdits } from '../../src/unitart/edits';
import { splashPrompt } from '../../src/unitart/prompts';
import { soundNote, soundOfSpec, WEAPON_WORDS } from '../../src/unitart/sound';
import { renderWrite } from '../../src/unitart/write';
import { SOUNDS } from '../../src/web/audio/table';
import { e0429Input, json, stubAnswer } from './helpers';

const deal = json<Deal>('deals/hedran.json'), input = e0429Input('hedran', deal);
const words = { attackSound: 'Axe ', hitSound: 'armour' };

describe('the sound of a redrawn unit', () => {
  it('the look writer is asked for it, from words that all have a sound', () => {
    for (const u of [renderWrite(input, deal).user]) { expect(u).toContain('"attackSound"'); expect(u).toContain('"hitSound"'); }
    for (const w of WEAPON_WORDS) if (w !== 'spell') { expect(SOUNDS[`swing-${w}`], w).toBeTruthy(); expect(SOUNDS[`land-${w}`], w).toBeTruthy(); }
  });
  it('is kept with the look and never reaches a picture prompt', () => {
    const b = build(input, deal, stubAnswer(deal, words)), plain = build(input, deal, stubAnswer(deal));
    expect(soundOfSpec(b.spec)).toEqual({ weapon: 'axe', body: 'armour' });
    expect(splashPrompt(b.spec)).toBe(splashPrompt(plain.spec));
  });
  it('a word off the list, or gear the player rewrote since, is read from the gear line; else nothing', () => {
    expect(soundNote({ attackSound: 'thunder' }, {})).toBeUndefined();
    const sp = { gear: 'an iron axe', clothes: 'a red vest', _sound: soundNote(words, { gear: 'an iron axe', clothes: 'a red vest' }) };
    expect(soundOfSpec(applyLookEdits(sp as never, { gear: 'a yew longbow' }) as typeof sp)).toEqual({ weapon: 'bow', body: 'flesh' });
    for (const [gear, w] of [['a heavy crossbow', 'crossbow'], ['a greatsword', 'blade'], ['a battleaxe', 'axe'], ['twin daggers', 'knife'], ['an oak staff', 'blunt'], ['a brass blunderbuss', 'gun'], ['a bullwhip', 'whip']]) expect(soundOfSpec({ gear: gear! })?.weapon, gear).toBe(w);
    expect(soundOfSpec({ gear: 'a strange thing' })).toBeUndefined();
  });
});
