// D-1114 (D-1103 points 206-217, 220-221, 248-249, 287-289): each quest's place (a LOCATION, ONE weather, an hour), its nodes' rooms and
// curios, and the checks' prize and hazard effects as ruled.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import type { GameState, Quest } from '../src/engine/types';
import { ENEMY_TYPES, LOCATION_TYPES, LOCATIONS, STAND_IN, locationFoe } from '../src/engine/data';
import { prizeKind } from '../src/engine/data/checks';
import { bossShare, makeBoard, questLocation } from '../src/engine/quest/board';
import { advanceRun, startRun } from '../src/engine/quest/run';
import { makeFoes, questMaxHp } from '../src/engine/fight';
import { clone } from '../src/engine/util';
import { openNightmare } from './unlock-helpers';

const boards = (n: number): Quest[] => Array.from({ length: n }, (_, i) => { const s = openNightmare(newGame({ seed: i + 1 })); return makeBoard(s); }).flat();

describe('D-1103 point 338: no two cards of a week at one LOCATION', () => {
  it('every board of 40 seeds, its first 6 weeks, deals each LOCATION at most once', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const s = openNightmare(newGame({ seed }));
      for (let w = 0; w < 6; w++) {
        const b = makeBoard(s), keys = b.map(q => questLocation(q).dir);
        expect(new Set(keys).size).toBe(keys.length);
        s.quest.board = b;
      }
    }
  });
});

describe('D-1103 point 339 (E-0404): a LOCATION hosts more enemy types than the one it was painted for', () => {
  it('every LOCATION lists its own enemy type first; the deal reaches LOCATIONs painted for other enemy types', () => {
    for (const l of LOCATIONS) { expect(l.enemies[0]).toBe(l.enemy); expect(new Set(l.enemies).size).toBe(l.enemies.length); }
    expect(boards(20).some(q => questLocation(q).enemy !== q.foeType)).toBe(true);
  });
});

describe('D-1114: the place and the rooms', () => {
  const qs = boards(12);
  it('every quest has a LOCATION its enemy type (D-1218: a new type\'s stand-in) can be fought at, one of its type\'s weathers and an hour; every node a room of that LOCATION that hosts it', () => {
    for (const q of qs) {
      const loc = questLocation(q), foe = locationFoe(q.foeType);
      expect(loc.enemies).toContain(foe);
      expect(q.place.dir).toBe(loc.dir);
      expect(loc.type).toBe(q.place.locationType);
      expect(q.place.location).toBe(loc.name);
      expect(LOCATION_TYPES[q.place.locationType]!.lean[foe]).toBeGreaterThan(0);
      expect(q.place.hour).toBeGreaterThanOrEqual(0); expect(q.place.hour).toBeLessThan(24);
      expect([...LOCATION_TYPES[q.place.locationType]!.weather, 'storm', 'fog']).toContain(q.place.weather); // an event's weather may win
      const last = q.nodes.map(n => n.kind).lastIndexOf('fight'), room = (slug?: string) => loc.rooms.find(r => r.slug === slug)!;
      for (const [i, n] of q.nodes.entries()) {
        const r = room(n.room);
        expect(r).toBeTruthy();
        if (n.kind === 'treasure' || (n.kind === 'fight' && i === last)) { expect(r.hosts).toContain('boss'); expect(n.room).toBe(q.nodes[last]!.room); }
        else if (n.kind === 'fight') expect(r.hosts).toContain('fight');
        else {
          const c = loc.curios.find(x => x.slug === n.curio)!;
          expect(c.name).toBe(n.place);
          expect(c.skills).toContain(n.skill);
          expect(r.hosts).toContain('curio'); expect(r.curioTypes).toContain(c.type);
        }
      }
    }
  });
  it('preserves the 230 existing LOCATIONs and deals each of the 36 enemies to a site holding every prize and hazard', () => {
    const newFounders = new Set(Object.keys(STAND_IN).filter(enemy => enemy !== 'Slavers' && enemy !== 'Spirits'));
    expect(LOCATIONS.filter(l => !newFounders.has(l.enemy))).toHaveLength(230);
    expect(ENEMY_TYPES.length).toBe(36);
    for (const t of ENEMY_TYPES) expect(LOCATIONS.some(l => l.enemies.includes(locationFoe(t.name))), t.name).toBe(true);
    expect(locationFoe('Slavers')).toBe('Slavers');
    for (const l of LOCATIONS) for (const k of ['gold', 'lootbox', 'recruit', 'captive', 'relic', 'goods', 'item', 'healing', 'injure', 'strengthen', 'weaken', 'gate', 'wound']) expect(l.curios.some(c => c.holds.includes(k as never))).toBe(true);
  });
  it('deals a new founder to its stand-in until its own sites and leans cover every terrain', () => {
    const terrains = Object.keys(LOCATION_TYPES);
    for (const [enemy, fallback] of Object.entries(STAND_IN)) {
      if (enemy === 'Slavers' || enemy === 'Spirits') continue;
      const founded = LOCATIONS.filter(l => l.enemy === enemy);
      expect(locationFoe(enemy), enemy).toBe(founded.length ? enemy : fallback);
      if (founded.length) expect(founded.map(l => l.type).sort(), enemy).toEqual([...terrains].sort());
      for (const terrain of terrains) {
        const lean = LOCATION_TYPES[terrain]!.lean[enemy];
        if (founded.length) expect(lean, `${terrain}: ${enemy}`).toBeGreaterThan(0);
        else expect(lean, `${terrain}: ${enemy}`).toBeUndefined();
      }
    }
  });
});

describe('D-1114: the checks as ruled', () => {
  const qs = boards(30);
  it('the reward check\'s curio holds its prize\'s kind; each hazard\'s curio holds its kind; Gates only on hard and nightmare; h by difficulty, ±0.1', () => {
    for (const q of qs) {
      const loc = questLocation(q), cs = q.nodes.flatMap(n => (n.kind === 'check' ? [n] : []));
      const holds = (slug?: string) => loc.curios.find(c => c.slug === slug)!.holds as string[];
      const p = cs[0]!.prize!;
      expect(holds(cs[0]!.curio)).toContain(p.kind === 'gold' ? 'gold' : prizeKind(p.drop));
      for (const n of cs.slice(1)) {
        expect(n.prize).toBeNull();
        expect(holds(n.curio)).toContain(n.hazard);
        expect(n.ends).toBe(n.hazard === 'gate');
        if (n.hazard === 'gate') expect(['hard', 'nightmare']).toContain(q.difficulty);
        if (n.hazard === 'gate' || n.hazard === 'wound') { expect(n.h).toBeUndefined(); continue; }
        const base = P.quest.hazardH[q.difficulty]!, next = q.nodes.slice(q.nodes.indexOf(n) + 1).find(x => x.kind === 'fight');
        const boss = (n.hazard === 'strengthen' || n.hazard === 'weaken') && next?.kind === 'fight' && next.boss;
        const lo = boss ? bossShare(q, base - 0.1) : base - 0.1, hi = boss ? bossShare(q, base + 0.1) : base + 0.1;
        expect(n.h!).toBeGreaterThanOrEqual(lo - 1e-3); expect(n.h!).toBeLessThanOrEqual(hi + 1e-3);
      }
      if (q.difficulty === 'easy') expect(cs.length).toBe(1);
    }
    const kinds = new Set(qs.flatMap(q => q.nodes.flatMap(n => (n.kind === 'check' && n.hazard ? [n.hazard] : []))));
    for (const k of ['healing', 'injure', 'strengthen', 'weaken', 'wound']) expect(kinds).toContain(k);
  });
  it('a boon puts its h on its fight\'s budget: Healing on the fight before, Strengthen on the next (its foes\' HP × (1 + h))', () => {
    for (const q of qs) {
      const want = q.nodes.map(() => 1);
      q.nodes.forEach((n, i) => {
        if (n.kind !== 'check' || !n.h) return;
        const at = n.hazard === 'healing' ? q.nodes.slice(0, i).map(x => x.kind).lastIndexOf('fight') : n.hazard === 'strengthen' ? q.nodes.findIndex((x, k) => k > i && x.kind === 'fight') : -1;
        if (at >= 0) want[at]! *= 1 + n.h;
      });
      q.nodes.forEach((n, i) => { if (n.kind === 'fight') expect(1 + (n.extra ?? 0)).toBeCloseTo(want[i]!, 2); });
      const f = q.nodes.findIndex(n => n.kind === 'fight' && n.extra);
      if (f >= 0) { const n = q.nodes[f] as Extract<Quest['nodes'][number], { kind: 'fight' }>; expect(makeFoes(q, f)[0]!.hp).toBe(Math.max(1, Math.round(n.line![0]!.hp * (q.foeMult ?? 1) * (1 + n.extra!)))); }
    }
  });
  it('the boss conversion is the edge\'s closed form: about 0.10 at medium\'s 0.5 (3 mercs, 2 fights)', () => {
    const q = { size: 3 as const, nodes: [{ kind: 'fight' as const, foes: 2, boss: false, gold: 0 }, { kind: 'fight' as const, foes: 2, boss: true, gold: 0 }] };
    expect(bossShare(q, 0.5)).toBeCloseTo(5.1 / 4.65 - 1, 3);
    expect(bossShare(q, 1)).toBeCloseTo(5.1 / 4.2 - 1, 3);
  });
});

describe('D-1114: the hazard effects in the run', () => {
  /** A run on the first board quest of `seed` with one hazard check in front (a fight before it, so Healing heals), its draw forced. */
  function play(kind: 'healing' | 'injure' | 'strengthen' | 'weaken' | 'gate' | 'wound', pass: boolean, h = 0.5): GameState {
    const s = newGame({ seed: 5 }), q = clone(s.quest.board[0]!), m = s.roster.mercs[0]!;
    q.size = 1;
    q.nodes = [{ kind: 'check', skill: 'Athletics', place: 'Test curio', prize: null, ends: kind === 'gate', hazard: kind, ...(kind === 'gate' || kind === 'wound' ? {} : { h }) }, ...q.nodes];
    s.quest.board = [q]; s.quest.plan = { quest: q.id, squad: [m.id] };
    startRun(s, []);
    s.phase = 'run';
    s.quest.run!.hp[m.id] = 10; // hurt, so a heal shows
    const clamp = P.quest.checkClamp;
    P.quest.checkClamp = pass ? [1, 1] : [0, 0];
    advanceRun(s, []);
    P.quest.checkClamp = clamp;
    return s;
  }
  const one = (s: GameState) => { const m = s.roster.mercs[0]!; return { id: m.id, mx: questMaxHp(m), run: s.quest.run! }; };
  it('Injure: a fail costs h × s of max HP; a pass nothing', () => {
    const f = one(play('injure', false)); expect(f.run.hp[f.id]).toBe(Math.max(1, 10 - Math.round(0.5 * P.foes.fightShare * f.mx)));
    expect(f.run.checks![0]!.hurt).toBeCloseTo(0.5 * P.foes.fightShare);
    const p = one(play('injure', true)); expect(p.run.hp[p.id]).toBe(10);
  });
  it('Healing: a pass heals h × s of the squad\'s total max HP, the most hurt first; a fail nothing', () => {
    const p = one(play('healing', true)); expect(p.run.hp[p.id]).toBe(Math.min(p.mx, 10 + Math.round(0.5 * P.foes.fightShare * p.mx)));
    expect(p.run.checks![0]!.healed).toBe(p.run.hp[p.id]! - 10);
    const f = one(play('healing', false)); expect(f.run.hp[f.id]).toBe(10);
  });
  it('Strengthen and Weaken: the squad\'s damage factor for the next fight (Run.buff), cleared by it', () => {
    expect(one(play('strengthen', true)).run.buff).toBeCloseTo(1.5);
    expect(one(play('strengthen', false)).run.buff).toBeUndefined();
    expect(one(play('weaken', false)).run.buff).toBeCloseTo(1 / 1.5);
    expect(one(play('weaken', true)).run.buff).toBeUndefined();
    const s = play('weaken', false), run = s.quest.run!;
    while (!run.result && run.quest.nodes[run.at]?.kind !== 'fight') { advanceRun(s, []); expect(run.buff).toBeCloseTo(1 / 1.5); } // it waits for the next fight
    advanceRun(s, []); expect(run.buff).toBeUndefined();
  });
  it('Gate: a fail ends the quest; Wound: a fail gives the merc who tried a plain injury, no HP lost', () => {
    expect(one(play('gate', false)).run.result).toBe('failed');
    expect(one(play('gate', true)).run.result).toBeNull();
    const w = one(play('wound', false));
    expect(w.run.injuries[w.id]?.length).toBe(1);
    expect(w.run.hp[w.id]).toBe(10);
    expect(w.run.checks![0]!.injury).toBe(w.run.injuries[w.id]![0]);
  });
});
