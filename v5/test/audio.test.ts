// The audio player's pure parts (D-1118): the sound set as data (web/audio/table.ts) against E-0405's sounds.json and ambience.json and E-0610's final.json,
// the draws inside each event's ranges, the loops' levels and muffle, and the earlier synth names mapped onto the set.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bodyOf, curioSound, foeSound, GROUNDS, groundOf, lookSound, lowBy, weaponOf } from '../src/web/audio/labels';
import UNITS from '../src/web/audio/units.json';
import { busOf, eventsOf, fileOf, filesOf, isLoop, loopParams, MUFFLE, OPEN_HZ, pickIn, shotParams, sliderGain, SOUNDS, type Sfx } from '../src/web/audio/table';
import { ambOf, wxOf, LOOT_SOUND } from '../src/web/stage/sound';
import { LOCATIONS } from '../src/engine/data/locations';
import { isBack } from '../src/web/sound';
import { newsSound } from '../src/web/news';
import { dropSound } from '../src/web/tray/drag';

const X = join(__dirname, '..', '..', 'experiments'), E = join(X, 'E-0405-sound-set-for-the-quest-presentation-and-the-ui');
interface Row { event: string; file: string; more?: string[]; loop: boolean; tune?: boolean; vary: { pitch: [number, number]; volume: [number, number] } }
const base = JSON.parse(readFileSync(join(E, 'sounds.json'), 'utf8')) as Row[];
const picks = JSON.parse(readFileSync(join(X, 'E-0610-combat-and-reward-sound-candidates-on-a-listening-page', 'final.json'), 'utf8')) as Row[]; // over E-0405's (point 1968)
const quest = JSON.parse(readFileSync(join(X, 'E-0617-sound-labels-for-every-room-curio-and-unit-and-the-quest-sou', 'quest.json'), 'utf8')) as Row[]; // the quest and fight sounds (point 1990)
const later = [...picks, ...quest], rows = [...base.filter(r => !later.some(p => p.event === r.event)), ...later];
const amb = JSON.parse(readFileSync(join(E, 'ambience.json'), 'utf8')) as { locations: Record<string, { file: string }>; weather: Record<string, { file: string }> };
const fixed = (...rs: number[]) => { let i = 0; return () => rs[i++ % rs.length]!; };

describe('the sound table', () => {
  it('is sounds.json under the later picks (scripts/port-sounds.mjs is current)', () => {
    expect(Object.keys(SOUNDS).sort()).toEqual(rows.map(r => r.event).sort());
    for (const r of rows) {
      const t = SOUNDS[r.event]!;
      expect(t.file).toBe(r.file);
      expect(fileOf(r.event)).toBe(r.file);
      expect(filesOf(t)).toEqual([r.file, ...(r.more ?? [])]);
      expect(t.pitch).toEqual(r.vary.pitch);
      expect(t.volume).toEqual(r.vary.volume);
      expect(isLoop(r.event)).toBe(r.loop);
      expect(!!t.tune).toBe(!!r.tune);
    }
  });
  it('finds each LOCATION bed and each weather loop as ambience.json names them', () => {
    for (const [dir, l] of Object.entries(amb.locations)) expect(fileOf(ambOf(dir))).toBe(l.file);
    for (const [kind, w] of Object.entries(amb.weather)) expect(fileOf(wxOf(kind)!)).toBe(w.file);
    for (const l of LOCATIONS) expect(fileOf(ambOf(l.dir))).toBe(amb.locations[l.ambienceDir ?? l.dir]!.file);
    expect(wxOf('clear')).toBeUndefined();
    expect(fileOf('wx:clear')).toBeNull();
    expect(fileOf('nothing')).toBeNull();
    expect(busOf(ambOf('wilderness/greenskins'))).toBe('ambience');
    expect(busOf('fire')).toBe('ambience');
    expect(busOf('hit-flesh')).toBe('effects');
  });
  it('has a sound for each rarity word, each louder than the last, a tune from Rare up', () => {
    expect(LOOT_SOUND.length).toBe(6);
    LOOT_SOUND.forEach((n, i) => { expect(!!SOUNDS[n]!.tune).toBe(i >= 2); if (i) expect(SOUNDS[n]!.volume[0]).toBeGreaterThan(SOUNDS[LOOT_SOUND[i - 1]!]!.volume[0]); });
  });
  it('never plays the same footstep twice running', () => {
    for (const k of [0, 0.4, 0.999]) { let last = ''; for (let i = 0; i < 12; i++) { const f = shotParams({ name: 'step-grass' }, () => k)!.file; expect(f).not.toBe(last); last = f; } }
  });
});

describe('the draws', () => {
  it('picks inside a range, clamped', () => {
    expect(pickIn([0.9, 1.1], 0)).toBeCloseTo(0.9);
    expect(pickIn([0.9, 1.1], 1)).toBeCloseTo(1.1);
    expect(pickIn([0.9, 1.1], 0.5)).toBeCloseTo(1.0);
    expect(pickIn([0.9, 1.1], 7)).toBeCloseTo(1.1);
    expect(pickIn([0.9, 1.1], -1)).toBeCloseTo(0.9);
  });
  it('draws a one-shot pitch and volume inside its event range, for every event', () => {
    for (const r of rows.filter(x => !x.loop)) for (const k of [0, 0.37, 0.999]) {
      const p = shotParams({ name: r.event }, fixed(k))!;
      expect(p.rate).toBeGreaterThanOrEqual(r.vary.pitch[0] - 1e-9); expect(p.rate).toBeLessThanOrEqual(r.vary.pitch[1] + 1e-9);
      expect(p.gain).toBeGreaterThanOrEqual(r.vary.volume[0] - 1e-9); expect(p.gain).toBeLessThanOrEqual(r.vary.volume[1] + 1e-9);
      expect(p.lowpassHz).toBeNull();
      expect([r.file, ...(r.more ?? [])]).toContain(p.file);
    }
  });
  it('takes the cue volume and muffles indoors', () => {
    const open = shotParams({ name: 'thunder' }, fixed(0.5))!, half = shotParams({ name: 'thunder', volume: 0.5 }, fixed(0.5))!, inside = shotParams({ name: 'thunder', muffled: true }, fixed(0.5))!;
    expect(half.gain).toBeCloseTo(open.gain * 0.5);
    expect(inside.gain).toBeCloseTo(open.gain * MUFFLE.gain);
    expect(inside.lowpassHz).toBe(MUFFLE.lowpassHz);
    expect(shotParams({ name: 'nothing' })).toBeNull();
  });
  it('plays the beds and weather at their files\' own levels, the fire loop at its middle, muffled weather lower', () => {
    expect(loopParams({ name: ambOf('wilderness/greenskins') })).toMatchObject({ gain: 1, lowpassHz: OPEN_HZ, bus: 'ambience' });
    expect(loopParams({ name: 'wx:rain' })).toMatchObject({ gain: 1, lowpassHz: OPEN_HZ });
    expect(loopParams({ name: 'wx:rain', muffled: true })).toMatchObject({ gain: MUFFLE.gain, lowpassHz: MUFFLE.lowpassHz });
    expect(loopParams({ name: 'fire' })!.gain).toBeCloseTo(0.55);
    expect(loopParams({ name: 'hit-flesh' })).toBeNull();
  });
  it('maps a slider on a squared curve', () => {
    expect(sliderGain(0)).toBe(0); expect(sliderGain(1)).toBe(1); expect(sliderGain(0.5)).toBeCloseTo(0.25); expect(sliderGain(2)).toBe(1);
  });
});

describe('which sound a press or a drop makes', () => {
  it('knows a Cancel or Back by its words, and leaves Close alone', () => {
    for (const w of ['Cancel', '✕ Cancel', '← Back', '← Company', 'Back']) expect(isBack(w)).toBe(true);
    for (const w of ['Close', '✕ Close', '✕', 'Background', 'Hire', 'To the bench', 'Go back to it']) expect(isBack(w)).toBe(false);
  });
  it('tells joining the squad, taking off and a Job apart', () => {
    const c = (...cmds: object[]) => cmds.map(cmd => ({ cmd })) as unknown as Parameters<typeof dropSound>[0];
    expect(dropSound(c({ t: 'squad', op: 'add' }, { t: 'squad', op: 'up' }))).toBe('squad');
    expect(dropSound(c({ t: 'squad', op: 'remove' }, { t: 'squad', op: 'add' }))).toBe('squad');
    expect(dropSound(c({ t: 'squad', op: 'remove' }))).toBe('unassign');
    expect(dropSound(c({ t: 'unassign' }))).toBe('unassign');
    expect(dropSound(c({ t: 'unassign' }, { t: 'assign' }))).toBe('assign');
    expect(dropSound([])).toBe('drop');
  });
});

describe('the week report\'s news', () => {
  const g = (...es: [string, string?, number?][]) => ({ report: { week: 5 }, chronicle: es.map(([kind, ref, week]) => ({ kind, week: week ?? 5, people: [], rarity: 0, ...(ref ? { about: { ref } } : {}) })) }) as unknown as Parameters<typeof newsSound>[0];
  it('sounds the gravest thing of its week, and nothing the player did themselves', () => {
    expect(newsSound(g(['enthralled']))).toBe('thrall');
    expect(newsSound(g(['enthralled'], ['joined', 'pens']))).toBe('win-over');
    expect(newsSound(g(['joined', 'pens'], ['left', 'hunger']))).toBe('farewell');
    expect(newsSound(g(['escaped', 'escaped']))).toBe('farewell');
    expect(newsSound(g(['left', 'dismissed'], ['joined', 'quest'], ['enthralled', undefined, 4]))).toBe(null);
  });
});

describe('the earlier synth names', () => {
  const OLD: Sfx[] = ['click', 'hover', 'arm', 'deny', 'swing', 'hit', 'crit', 'miss', 'coins', 'coin', 'heal', 'shield', 'statusBad', 'statusGood',
    'deathsDoor', 'death', 'turn', 'round', 'win', 'loss', 'success', 'failure', 'levelUp'];
  it('each plays takes of the set (turn none)', () => {
    for (const n of OLD) { const es = eventsOf(n); expect(es.length).toBe(n === 'turn' ? 0 : n === 'hit' ? 2 : 1); for (const e of es) expect(SOUNDS[e]).toBeTruthy(); }
  });
  it('tiers a hit by its share of HP and coins by count', () => {
    expect(eventsOf('hit', { k: 0.1 })).toEqual(['hit-flesh', 'hit-small']);
    expect(eventsOf('hit', { k: 0.3 })).toEqual(['hit-flesh', 'hit-medium']);
    expect(eventsOf('hit', { k: 0.6 })).toEqual(['hit-flesh', 'hit-big']);
    expect(eventsOf('coins', { n: 2 })).toEqual(['coins-few']);
    expect(eventsOf('coins', { n: 8 })).toEqual(['coins-pile']);
    expect(eventsOf('level-up')).toEqual(['level-up']);
  });
});

describe('the labels (E-0617)', () => {
  const need = (n: string): void => { expect(SOUNDS[n], n).toBeTruthy(); };
  it('gives every room a ground and every curio a thing and an action a skill, each with a sound', () => {
    for (const g of GROUNDS) need(`step-${g}`);
    for (const l of LOCATIONS) {
      for (const r of l.rooms) expect(GROUNDS, `${l.dir} ${r.slug}`).toContain(groundOf(l.dir, r.slug));
      for (const c of l.curios) for (const skill of Object.keys(c.acts ?? {})) {
        const { thing, act } = curioSound(l.dir, c.slug, skill);
        if (thing !== 'man' && thing !== 'woman') { need(`open-${thing}`); need(`shut-${thing}`); }
        if (act !== 'talk' && act !== 'threaten') need(`act-${act}`);
      }
    }
  });
  it('gives every enemy and shared look a weapon and a body, and every enemy a voice, each with a sound', () => {
    const units = [...Object.keys(UNITS.foes).map(k => foeSound(k)!), ...Object.keys(UNITS.mercs).map(k => lookSound(`img/units/${k}`)!)];
    expect(units.length).toBeGreaterThan(5000);
    for (const u of units) {
      if (u.weapon !== 'spell') { need(`swing-${u.weapon}`); need(`land-${u.weapon}`); }
      need(`body-${u.body}`);
      if (u.voice && u.voice !== 'man' && u.voice !== 'woman') { need(`voice-${u.voice}-cry`); need(`voice-${u.voice}-hurt`); }
    }
    for (const shape of ['blade', 'haft', 'point', 'flexible', 'launcher', 'thrown', 'shield', 'unarmed', 'natural', 'companion', 'focus']) for (const near of [true, false]) { need(`swing-${weaponOf(undefined, shape, near)}`); need(`land-${weaponOf(undefined, shape, near)}`); }
    for (const m of ['flesh', 'bone', 'stone', 'plant', 'slime', 'spirit']) need(`body-${bodyOf(undefined, m)}`);
    for (const e of ['physical', 'fire', 'frost', 'storm', 'dark', 'spirit']) need(`land-spell-${e}`);
  });
  it('lets the drawn attack overrule a word that cannot be it, and lowers a big unit', () => {
    expect(weaponOf({ weapon: 'bow', body: 'flesh' }, 'unarmed', true)).toBe('fists');
    expect(weaponOf({ weapon: 'gun', body: 'flesh' }, 'launcher', false)).toBe('gun');
    expect(weaponOf({ weapon: 'spell', body: 'flesh' }, 'haft', true)).toBe('blunt');
    expect(weaponOf({ weapon: 'axe', body: 'flesh' }, 'haft', true)).toBe('axe');
    expect(lowBy(250)).toBeLessThan(1); expect(lowBy(180)).toBe(1); expect(lowBy(20)).toBe(1.25);
  });
});
