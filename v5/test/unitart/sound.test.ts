// D-1103 point 1990: a redraw's sound words: asked of both writers, kept with the look, read back for the sprites.
import { describe, expect, it } from 'vitest';
import { build, buildPoses } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { applyLookEdits } from '../../src/unitart/edits';
import { sheetPrompt, splashPrompt } from '../../src/unitart/prompts';
import { soundNote, soundOfSpec, WEAPON_WORDS } from '../../src/unitart/sound';
import { renderPoses, renderWrite, SHEET_SLOTS } from '../../src/unitart/write';
import { SOUNDS } from '../../src/web/audio/table';
import { e0429Input, json, stubAnswer } from './helpers';

const deal = json<Deal>('deals/hedran.json'), input = e0429Input('hedran', deal);
const words = { attackSound: 'Axe ', hitSound: 'armour' };

describe('the sound of a redrawn unit', () => {
  it('both writers are asked for it, from words that all have a sound', () => {
    const lk = { look: 'l', clothes: 'c', gear: 'g', body: 'b' };
    for (const u of [renderWrite(input, deal).user, renderPoses(input, deal, lk).user]) { expect(u).toContain('"attackSound"'); expect(u).toContain('"hitSound"'); }
    for (const w of WEAPON_WORDS) if (w !== 'spell') { expect(SOUNDS[`swing-${w}`], w).toBeTruthy(); expect(SOUNDS[`land-${w}`], w).toBeTruthy(); }
  });
  it('is kept with the look and never reaches a picture prompt', () => {
    const b = build(input, deal, stubAnswer(deal, words)), plain = build(input, deal, stubAnswer(deal));
    expect(soundOfSpec(b.spec)).toEqual({ weapon: 'axe', body: 'armour' });
    expect(sheetPrompt(b.spec)).toBe(sheetPrompt(plain.spec));
    expect(splashPrompt(b.spec)).toBe(splashPrompt(plain.spec));
  });
  it('a pose redraw writes it afresh', () => {
    const cur = build(input, deal, stubAnswer(deal, words)).look;
    const poses = Object.fromEntries(SHEET_SLOTS.map(k => [k, { from: 'own', line: 'a pose', ...(k === 'rest' || k === 'work' ? { a: 'a', b: 'b' } : {}) }]));
    expect(soundOfSpec(buildPoses(input, deal, { poses, attackSound: 'bow', hitSound: 'flesh' }, cur).spec)).toEqual({ weapon: 'bow', body: 'flesh' });
  });
  it('a word off the list, or gear the player rewrote since, is read from the gear line; else nothing', () => {
    expect(soundNote({ attackSound: 'thunder' }, {})).toBeUndefined();
    const sp = { gear: 'an iron axe', clothes: 'a red vest', _sound: soundNote(words, { gear: 'an iron axe', clothes: 'a red vest' }) };
    expect(soundOfSpec(applyLookEdits(sp as never, { gear: 'a yew longbow' }) as typeof sp)).toEqual({ weapon: 'bow', body: 'flesh' });
    for (const [gear, w] of [['a heavy crossbow', 'crossbow'], ['a greatsword', 'blade'], ['a battleaxe', 'axe'], ['twin daggers', 'knife'], ['an oak staff', 'blunt'], ['a brass blunderbuss', 'gun'], ['a bullwhip', 'whip']]) expect(soundOfSpec({ gear: gear! })?.weapon, gear).toBe(w);
    expect(soundOfSpec({ gear: 'a strange thing' })).toBeUndefined();
  });
});
