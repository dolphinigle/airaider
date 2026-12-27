// D-1103 point 1163: the home music resumes where it was before a quest, if the season has not changed.
import { describe, expect, it, vi } from 'vitest';

const made: FakeMedia[] = [];
class FakeMedia { src = ''; currentTime = 0; paused = true; ended = false; loop = false; readyState = 4; onplaying: (() => void) | null = null; onerror = null; onended = null;
  constructor() { made.push(this); }
  play() { this.paused = false; this.onplaying?.(); return Promise.resolve(); } pause() { this.paused = true; } load() {} removeAttribute() {} }
const ctx = { currentTime: 0 } as Record<string, unknown>;
const node = () => ({ connect: (x: unknown) => x, disconnect() {}, gain: { value: 0, context: ctx, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} }, context: ctx });
Object.assign(ctx, { createMediaElementSource: node, createGain: node });
vi.stubGlobal('Audio', FakeMedia);
vi.stubGlobal('HTMLMediaElement', { HAVE_FUTURE_DATA: 3 });
vi.mock('../src/web/audio/player', () => ({ output: () => ({ ctx, out: node() }) }));

describe('point 1163: home music resumes after a quest', () => {
  it('the same season: the same track from where it was; a new season: a fresh one', async () => {
    const m = await import('../src/web/audio/music');
    const season = m.library.hold[0]!.seasons[0]!, other = m.library.hold.find(t => !t.seasons.includes(season))?.seasons[0];
    const place = Object.keys(m.library.routes)[0]!;
    m.setGameMusic(season, null);
    const home = m.currentRecording()!;
    expect(home).toBeTruthy();
    made.at(-1)!.currentTime = 42; // it has played a while
    m.setGameMusic(null, place);
    expect(m.currentRecording()?.id).not.toBe(home.id);
    // D-1103 point 1837: the whole quest plays its score's battle recording, walking rooms included.
    const score = m.library.quest.find(q => q.id === m.library.routes[place])!;
    expect(m.currentRecording()?.id).toBe(score.battle.id);
    m.setVictoryMusic('q1', season);
    m.setGameMusic(season, null);
    expect(m.currentRecording()?.id).toBe(home.id);
    expect(made.at(-1)!.currentTime).toBe(42);
    if (other) {
      m.setGameMusic(null, place);
      m.setGameMusic(other, null);
      expect(m.library.hold.find(t => t.id === m.currentRecording()?.id)?.seasons).toContain(other);
    }
  });
  // D-1103 point 1840: a win plays a cue of its quest's terrain, in turn; a terrain with none plays the cues for any place
  it('victory music follows the quest terrain', async () => {
    const m = await import('../src/web/audio/music');
    const season = m.library.hold[0]!.seasons[0]!;
    const terrainOf = (place: string) => m.library.quest.find(q => q.id === m.library.routes[place])!.terrain;
    const cueTerrain = () => m.library.victory.find(c => c.id === m.currentRecording()?.id)?.terrain;
    const here = 'wilderness';
    m.setVictoryMusic('qa', season, here);
    const first = m.currentRecording()!.id;
    expect(cueTerrain()).toBe(terrainOf(here));
    m.setVictoryMusic('qb', season, here);
    expect(cueTerrain()).toBe(terrainOf(here));
    expect(m.currentRecording()!.id).not.toBe(first); // the next of its cues
    const saved = [...m.library.victory];
    m.library.victory.splice(0, m.library.victory.length, ...saved.filter(c => c.terrain !== terrainOf(here)));
    try {
      m.setVictoryMusic('qc', season, here);
      expect(cueTerrain()).toBeUndefined(); // a cue for any place
    } finally { m.library.victory.splice(0, m.library.victory.length, ...saved); }
  });
  // D-1103 point 3071: a raid at home plays its raiders' own recording; raiders with none play the stronghold's
  it('a raid plays the music of its raiders', async () => {
    const m = await import('../src/web/audio/music');
    const raid = (foeType: string) => m.raidPlace(foeType);
    expect(raid('Northern Jarldom')).toBe('raid/northern-jarldom');
    const heard = (at: string) => { m.setGameMusic(null, null); m.setGameMusic(null, at); return m.currentRecording()?.id; };
    const usual = m.library.quest.find(q => q.id === m.library.routes.stronghold)!.battle.id;
    expect(heard(raid('Unknown'))).toBe(usual);
    const own = Object.entries(m.library.raid ?? {});
    for (const [who, track] of own) expect(heard(`raid/${who}`)).toBe(track.id);
    expect(new Set(own.map(([, t]) => t.id)).size).toBe(own.length); // no two raiders share one
    m.setVictoryMusic('qr', m.library.hold[0]!.seasons[0]!, raid('Unknown'));
    expect(m.library.victory.find(c => c.id === m.currentRecording()?.id)?.terrain).toBe('stronghold');
  });
});
