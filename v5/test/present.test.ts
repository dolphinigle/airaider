// D-1117: the board's posters and briefing, the send-off, the homecoming and the recap: the engine reads behind them (the run's tally, the
// target Power, the send-off's shout, the homecoming cards) and the scenes the stage is handed (no canvas).
import { toBoard } from './board';
import { describe, expect, it } from 'vitest';
import { P, homecoming, homeCardText, newGame, recapText, sendOffLine, squadPower, step, targetPower, balancedMerc, power } from '../src/engine';
import type { GameEvent, GameState, Quest } from '../src/engine/types';
import { questLocation } from '../src/engine/quest/board';
import { HOME, homePlace, questScene, sceneKey } from '../src/web/present/scene';
import { T5_NODE, baseBiome, seasonAt } from '../src/engine';
import { roomSrc } from '../src/web/stage/assets';
import { sceneBeats } from '../src/web/present/still';
import { placeWords } from '../src/web/present/PosterWindow';
import { mediumGame } from './unlock-helpers';

/** A game sent on its board's biggest quest with the auto-picked squad; `events` the confirm's. */
function sent(seed: number, medium = false): { s: GameState; q: Quest; events: GameEvent[] } {
  let s = toBoard(medium ? mediumGame(seed) : newGame({ seed }));
  const q = [...s.quest.board].sort((a, b) => b.size - a.size)[0]!;
  s = step(s, { t: 'selectQuest', quest: q.id }).state;
  s = step(s, { t: 'fillSquad' }).state;
  const r = step(s, { t: 'confirmPlan' });
  return { s: r.state, q, events: r.events };
}
/** The same game played through End week and every node, to the Reward. */
function home(seed: number, medium = false): { s: GameState; events: GameEvent[] } {
  let { s } = sent(seed, medium);
  const events: GameEvent[] = [];
  for (const cmd of [{ t: 'endWeek' }, { t: 'goAll' }] as const) { const r = step(s, cmd); s = r.state; events.push(...r.events); }
  return { s, events };
}

describe('D-1117: the send-off', () => {
  it('confirming the plan says the front merc\'s shout and SENT in words (the text UI\'s send-off), the same line the board plays', () => {
    const { s, q, events } = sent(3), e = events.find(x => x.t === 'sendOff');
    expect(e?.t).toBe('sendOff');
    if (e?.t !== 'sendOff') return;
    expect(e.unit).toBe(s.quest.plan.squad[0]);
    expect(e.text).toContain('SENT');
    expect(e.text).toContain(q.title);
    expect(sendOffLine(s, q.id, s.quest.plan.squad)?.line).toBe(e.line); // hashed: the GUI's shout is the event's
    expect(s.screen.name).toBe('base');
  });
});

describe('D-1117: the target Power (D-1103 point 24)', () => {
  it('is the size x the balanced merc\'s Power at the card (its pack left out), and grows with the level', () => {
    const q = { difficulty: 'medium' as const, level: 6, size: 3 as const };
    const y = balancedMerc('medium', 6).Y / P.foes.pack.medium!;
    expect(targetPower(q)).toBe(Math.round(3 * (P.fight.nominalPct / 100) * y));
    expect(targetPower({ ...q, level: 12 })).toBeGreaterThan(targetPower(q));
    expect(targetPower({ ...q, size: 1 })).toBeLessThan(targetPower(q));
  });
  it('a squad sends its mercs\' Power summed', () => {
    const { s } = sent(3), sq = s.quest.plan.squad;
    expect(squadPower(s, sq)).toBe(sq.reduce((a, id) => a + power(s, s.roster.mercs.find(m => m.id === id)!), 0));
  });
});

describe('D-1117: the run\'s tally and the homecoming', () => {
  for (const [seed, medium] of [[3, false], [5, true], [6, true]] as const) it(`seed ${seed}${medium ? ' (a medium squad of three)' : ''}: each merc's fights sum into the tally; one card a merc, the MVP the top scorer, the recap in words`, () => {
    const { s, events } = home(seed, medium), run = s.quest.run!;
    if (medium) expect(run.squad.length).toBe(3);
    expect(s.phase).toBe('reward');
    const ends = events.filter((e): e is Extract<GameEvent, { t: 'fightEnd' }> => e.t === 'fightEnd');
    for (const id of run.squad) {
      const dealt = ends.reduce((a, e) => a + (e.stats.find(x => x.id === id)?.dealt ?? 0), 0);
      expect(run.tally?.[id]?.dealt ?? 0).toBe(dealt);
    }
    const kills = run.squad.reduce((a, id) => a + (run.tally?.[id]?.kills ?? 0), 0), foesDown = events.filter(e => e.t === 'down' && e.side === 'foe').length;
    expect(kills).toBeLessThanOrEqual(foesDown);
    const cards = homecoming(s);
    expect(cards.map(c => c.unit)).toEqual(run.squad);
    for (const c of cards) { expect(c.part.length).toBeGreaterThan(0); expect(homeCardText(c)).toContain(c.name); expect(recapText(c)).toContain(`dealt ${c.stats.dealt}`); }
    const mvp = cards.filter(c => c.badges.some(b => b.kind === 'mvp'));
    if (cards.length > 1 && cards.some(c => c.stats.dealt + c.stats.healed > 0)) {
      expect(mvp.length).toBe(1);
      const best = Math.max(...cards.map(c => c.stats.dealt + c.stats.healed));
      expect(mvp[0]!.stats.dealt + mvp[0]!.stats.healed).toBe(best);
    }
    for (const c of cards) if ((run.injuries[c.unit] ?? []).length) expect(c.badges.some(b => b.kind === 'hurt')).toBe(true);
    for (const c of cards) if (c.xp && s.report?.xp?.[c.unit]) expect(c.xp.got).toBe(s.report.xp[c.unit]!.got);
  });
});

describe('D-1117: the scenes', () => {
  it('a poster\'s window: the opening room of its LOCATION, the quest\'s hour and weather, at most three foes with the boss last, the reward check\'s curio as the prize', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) for (const q of newGame({ seed }).quest.board) {
      const sc = questScene(q), loc = questLocation(q);
      expect(sc.location).toBe(loc);
      expect(sc.room).toBe(q.nodes[0]!.room);
      expect(loc.rooms.some(r => r.slug === sc.room)).toBe(true);
      expect(sc.hour).toBe(q.place.hour); expect(sc.weather).toBe(q.place.weather);
      expect(sc.foes.length).toBeLessThanOrEqual(3);
      const bosses = sc.foes.filter(f => f.boss);
      if (q.nodes.some(n => n.kind === 'fight' && n.boss) && sc.foes.length) { expect(bosses.length).toBe(1); expect(sc.foes.at(-1)!.boss).toBe(true); }
      else expect(bosses.length).toBe(0);
      const pc = q.nodes.find(n => n.kind === 'check' && n.prize);
      if (sc.prize) { expect(pc?.kind === 'check' && pc.curio).toBe(sc.prize); expect(loc.curios.some(c => c.slug === sc.prize)).toBe(true); }
      const beats = sceneBeats(sc);
      expect(beats[0]).toEqual({ t: 'room', room: sc.room });
      expect(sceneKey(sc)).toContain(sc.room);
      expect(placeWords(q)).toContain(q.place.location);
    }
  });
  it('the yard the squad comes home to is a real room of its LOCATION', () => {
    expect(HOME.location.rooms.some(r => r.slug === HOME.room)).toBe(true);
  });
});

describe('D-1103 point 889: the homecoming at the fort\'s Entrance, over the hold\'s panorama', () => {
  const E = { wall_line: { t1: 444, t2: 429, t3: 284, t4: 286, t5: 306, t6: 326 }, pano_bottom_below_wall_px: 20 };
  it('the Entrance in the Prestige ladder\'s tier (D-1103 point 893), over the season\'s sky and the panorama of the base\'s biome and season', () => {
    const s = newGame({ seed: 5 });
    s.week = 20;
    s.base.prestige.rungs = P.hold.entranceRungs[1]! + 1; // T2's and T3's step rungs paid: tier 3
    const h = homePlace(s, E), season = seasonAt(s, s.week).index + 1, biome = baseBiome(s);
    expect(h).toMatchObject({ location: HOME.location, hour: HOME.hour, weather: HOME.weather, room: 'entrance' });
    const r = h.rooms!.entrance!;
    expect(r).toMatchObject({ src: 'img/hold/entrance/entrance-t3.webp', fallback: roomSrc(HOME.location, HOME.room), cover: 'outdoor', step: 'step-stone' });
    expect(r.under).toMatchObject({ src: `img/hold/pano/${biome}-s${season}.webp`, bottom: 284 + 20 });
    expect(r.under!.sky).toHaveLength(2);
    expect(r.under!.fallback).toBe(biome === 'plains' ? undefined : `img/hold/pano/plains-s${season}.webp`);
    s.base.prestige.rungs = P.hold.entranceRungs[3]!; // the T4.5 rung not yet paid: tier 4
    expect(homePlace(s, E).rooms!.entrance).toMatchObject({ src: 'img/hold/entrance/entrance-t4.webp', under: { bottom: 286 + 20 } });
    s.base.prestige.rungs = 10_000; // past the cap's rung: tier 6
    expect(homePlace(s, E).rooms!.entrance).toMatchObject({ src: 'img/hold/entrance/entrance-t6.webp', under: { bottom: 326 + 20 } });
  });
  it('no step rung paid: tier 1, on dirt; the season follows the week', () => {
    const s = newGame({ seed: 5 });
    s.base.prestige.rungs = P.hold.entranceRungs[0]!; // rung 16 not yet paid
    const r = homePlace(s, E).rooms!.entrance!;
    expect(r).toMatchObject({ src: 'img/hold/entrance/entrance-t1.webp', step: 'step-dirt', under: { bottom: 464 } });
    const seasons = new Set([1, 14, 27, 40].map(w => { s.week = w; return homePlace(s, E).rooms!.entrance!.under!.src; }));
    expect(seasons.size).toBeGreaterThan(1);
  });
  it('no wall line read (entrance.json missing): the training yard as before, no rooms of its own', () => {
    const s = newGame({ seed: 5 });
    expect(homePlace(s, {})).toEqual(HOME);
    expect(homePlace(s, { wall_line: { t2: 400 } })).toEqual(HOME); // a new game's tier 1 has no wall line here
  });
});
