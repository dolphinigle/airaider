// The stage module's pure parts (D-1115): the light by hour, the weather by cover, the footsteps by ground, the graphics settings, the
// demo's picks, the one particle source, and the fight beat's plan on the real effects reads (no canvas needed).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lightAt, sunAt, weatherLook, breathShows, coverLight } from '../src/web/stage/room';
import { stepSound, ambOf, wxOf } from '../src/web/stage/sound';
import { QUALITY } from '../src/web/stage/quality';
import { DEMO_LOC, demoBeats, demoPlan } from '../src/web/stage/demo';
import { Particles } from '../src/web/stage/particle-system';
import { Actor, type Sheet, type FxRead } from '../src/web/stage/actor';
import { planBeat } from '../src/web/stage/beat';
import { FX, elementOf } from '../src/web/stage/fx';
import { LOCATION_TYPES, LOCATIONS } from '../src/engine/data/locations';

const ROOT = join(__dirname, '..');
const read = (p: string): FxRead => JSON.parse(readFileSync(join(ROOT, 'public', p), 'utf8')) as FxRead;
const sheet = (p: string, kind: 'merc' | 'foe', cm: number): Sheet => ({ base: p, kind, cm, read: read(p + '.fx.json'), img: {}, material: 'flesh', body: '#888888', fallback: false });

describe('the stage', () => {
  it('lights by the hour: dark at night, bright at noon, the actors softer than the room', () => {
    expect(lightAt(0).dark).toBe(1);
    expect(lightAt(12).dark).toBe(0);
    expect(lightAt(18.5).dark).toBeCloseTo(0.6, 5);
    const dusk = lightAt(19.5); expect(dusk.dark).toBeGreaterThan(0.6); expect(dusk.dark).toBeLessThan(1);
    expect(lightAt(24).dark).toBe(lightAt(0).dark);
    expect(coverLight(lightAt(12), 'indoor').dark).toBeGreaterThanOrEqual(0.45); // torches matter indoors at noon too
    expect(sunAt(12).e).toBeCloseTo(1, 5); expect(sunAt(22).day).toBe(false);
  });
  it('draws every weather kind of the particle system under every cover, indoors only behind the picture', () => {
    for (const kind of Object.keys(Particles.WEATHER)) for (const cover of ['outdoor', 'sheltered', 'indoor']) {
      const l = weatherLook(kind, cover);
      if (kind === 'clear') expect([...l.back, ...l.front]).toEqual([]);
      if (cover === 'indoor' && !['gloom', 'dusty', 'smoky', 'cold'].includes(kind)) expect(l.front).toEqual([]); // the windows only (point 249)
    }
    expect(weatherLook('rain', 'sheltered').front).toContain('drips');
    expect(weatherLook('storm', 'outdoor').flash).toBe(true);
    expect(breathShows('cold', 'indoor')).toBe(true); expect(breathShows('clear', 'outdoor')).toBe(false);
  });
  it('names its sounds as E-0405 does', () => {
    const events = new Set((JSON.parse(readFileSync(join(ROOT, '..', 'experiments', 'E-0405-sound-set-for-the-quest-presentation-and-the-ui', 'sounds.json'), 'utf8')) as { event: string }[]).map((e) => e.event));
    const amb = JSON.parse(readFileSync(join(ROOT, '..', 'experiments', 'E-0405-sound-set-for-the-quest-presentation-and-the-ui', 'ambience.json'), 'utf8')) as { locations: Record<string, unknown>; weather: Record<string, unknown> };
    for (const l of LOCATIONS) expect(amb.locations[ambOf(l.dir).slice(4)]).toBeTruthy(); // one bed per LOCATION
    for (const w of Object.keys(Particles.WEATHER)) { const n = wxOf(w); if (n) expect(amb.weather[n.slice(3)]).toBeTruthy(); }
    expect(events.has('thunder')).toBe(true);
    for (const t of Object.keys(LOCATION_TYPES)) for (const c of ['outdoor', 'sheltered', 'indoor']) for (const w of ['clear', 'rain', 'snowfall']) expect(events.has(stepSound(t, c, w))).toBe(true);
    expect(stepSound('Wilderness', 'outdoor', 'clear')).toBe('step-dirt');
    expect(stepSound('Stronghold', 'indoor', 'rain')).toBe('step-stone');
  });
  it('has three graphics settings, cheaper as they go down', () => {
    expect(QUALITY.low.res).toBeLessThan(QUALITY.medium.res); expect(QUALITY.medium.res).toBeLessThan(QUALITY.high.res);
    expect(QUALITY.low.particles).toBeLessThan(QUALITY.high.particles);
    expect(QUALITY.low.fps).toBeGreaterThan(0);
  });
  it('keeps one particle system, the one the tools read', () => {
    const req = createRequire(import.meta.url), P = req(join(ROOT, 'src', 'web', 'stage', 'particles.js'));
    expect(Object.keys(P.TYPES)).toEqual(Object.keys(Particles.TYPES));
    for (const t of Object.values(LOCATION_TYPES)) for (const w of t.weather) expect(Particles.WEATHER[w]).toBeTruthy();
    const e = Particles.emitters([{ type: 'flame', x: 0.5, y: 0.5, w: 0.02, h: 0.02 }], { rate: 0.5 }); e.step(1); // no canvas needed to step
  });
  it('picks the demo from the LOCATION: an outdoor and a sheltered curio room, then a fight room, with curios that fit', () => {
    const { rooms, curios } = demoPlan(DEMO_LOC), R = (s: string) => DEMO_LOC.rooms.find((r) => r.slug === s)!;
    expect(R(rooms[0]!).cover).toBe('outdoor'); expect(R(rooms[1]!).cover).toBe('sheltered'); expect(R(rooms[2]!).hosts).toContain('fight');
    curios.forEach((c, i) => expect(R(rooms[i]!).curioTypes).toContain(DEMO_LOC.curios.find((x) => x.slug === c)!.type));
    const beats = demoBeats(DEMO_LOC); expect(beats.filter((b) => b.t === 'attack').length).toBeGreaterThanOrEqual(4);
    expect(LOCATIONS.length).toBeGreaterThan(200);
  });
  it('plans a merc sweep, a foe cast and an area cleave from the real reads', () => {
    const fx = { q: QUALITY.medium, gy: 330 } as unknown as { q: typeof QUALITY.medium; gy: number; fx: FX }; fx.fx = new FX(fx);
    const merc = new Actor(fx, 'm', sheet('img/units/dragonkin-man/two-handed-graceful', 'merc', 205), 250, 1, 0.85);
    const f1 = new Actor(fx, 'a', sheet('img/units/foes/type/cultists', 'foe', 170), 430, -1, 0.85, 'foe'), f2 = new Actor(fx, 'b', f1.S, 520, -1, 0.85, 'foe');
    const base = { kind: 'attack' as const, weight: 'normal' as const, outcome: 'normal' as const, applies: 'none' as const };
    const sweep = planBeat(merc, [f1], { ...base, actor: 'm', hits: [{ target: 'a' }], el: 'Physical' });
    expect(sweep.shown).toBe('contact'); expect(sweep.trailOn).toBe(true); expect(Number.isFinite(sweep.L)).toBe(true); // steps to where its reach meets the foe's front edge (a glaive steps back)
    expect(sweep.tc[0]).toBe(sweep.T + sweep.R);
    const cast = planBeat(f1, [merc], { ...base, kind: 'cast', actor: 'a', hits: [{ target: 'm' }], el: elementOf('Chaos') });
    expect(cast.el).toBe('Dark'); expect(cast.castish).toBe(true); expect(cast.shown).toBe('beam'); expect(cast.rA).toBe('cast');
    const cleave = planBeat(merc, [f1, f2], { ...base, actor: 'm', hits: [{ target: 'a' }, { target: 'b', kill: true }], el: 'Fire' });
    expect(cleave.shown).toBe('cleave'); expect(cleave.tier).toBe('big'); expect(cleave.tc[1]).toBeGreaterThan(cleave.tc[0]);
  });
  it('D-1103 point 1150: a dual wielder swings two trails, each its own hand\'s arc, and both blades glow', () => {
    const fx = { q: QUALITY.medium, gy: 330 } as unknown as { q: typeof QUALITY.medium; gy: number; fx: FX }; fx.fx = new FX(fx);
    const dual = new Actor(fx, 'm', sheet('img/units/catkin-man/dual-wield', 'merc', 190), 250, 1, 0.85), foe = new Actor(fx, 'a', sheet('img/units/foes/type/cultists', 'foe', 170), 430, -1, 0.85, 'foe');
    const b = planBeat(dual, [foe], { kind: 'attack', weight: 'normal', outcome: 'normal', applies: 'none', actor: 'm', hits: [{ target: 'a' }], el: 'Fire' });
    expect(b.trailOn).toBe(true);
    expect(b.more).toHaveLength(1);
    expect(new Set([b.arc.item, b.more[0].arc.item])).toEqual(new Set(['main', 'off'])); // the read kept only the off hand's arc under 'attack:blade'
    expect(b.arc.to).not.toEqual(b.more[0].arc.to);
    expect(dual.weapons(dual.fr('attack')).map((i) => i.slot)).toEqual(['main', 'off']);
    dual.st.glow = 'Fire' as any; dual.step(0.05);
    expect(Object.keys(dual.glowEm).sort()).toEqual(['main', 'off']);
  });
});
