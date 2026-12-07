// The quest player's translator (D-1116, web/quest/beats.ts): real runs played node by node through the engine, each node's events turned
// into stage beats and overlay steps, checked against the engine's own facts (no canvas, no DOM).
import { describe, expect, it } from 'vitest';
import { choices, newGame, nextFight, P, step } from '../src/engine';
import type { FightHit, GameEvent, GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { startRun } from '../src/engine/quest';
import { makeBoard } from '../src/engine/quest/board';
import { questLocation } from '../src/engine/quest/board';
import { CUTIN_EVERY, foeSlot, hoardOf, rewardCurios, newMemo, nodeRoom, outcomeOf, planNode, questAssets, tierOf, type QItem, type UiStep } from '../src/web/quest/beats';
import type { StageBeat } from '../src/web/stage';
import { itemLines } from '../src/cli/screen';

/** A run on seed `seed`'s board, the War Room open to hard quests (so boss fights, hazards and the reward check deal), on card `card`
 *  (0 easy, 1 medium, 2 hard) at quest level 1, its squad the first mercs. */
function startOn(seed: number, card: number): GameState {
  const s = newGame({ seed });
  const w = s.base.buildings['War Room'];
  if (w) { w.tier = Math.max(w.tier, 3) as typeof w.tier; Object.assign(w.nodes, { t2: 1, t3: 1, 'special:Medium quests': 1, 'special:Hard quests': 1 }); }
  s.quest.board = makeBoard(s);
  const pick = s.quest.board.find(x => x.difficulty === (['easy', 'medium', 'hard'] as const)[card]) ?? s.quest.board.at(-1)!;
  const q: Quest = clone(pick);
  q.level = 1;
  s.quest.board = [q];
  s.quest.plan = { quest: q.id, squad: s.roster.mercs.slice(0, q.size).map(m => m.id) };
  startRun(s, []);
  s.phase = 'run'; s.screen = { name: 'run' };
  return s;
}
interface Played { before: GameState; after: GameState; events: GameEvent[]; items: QItem[]; words: Record<string, string> }
/** Every node of the run, planned as the screen plays it (one memo across the nodes). */
function playAll(s0: GameState): Played[] {
  const out: Played[] = [], memo = newMemo();
  let s = s0;
  for (let k = 0; k < 20 && s.quest.run && !s.quest.run.result; k++) {
    const go = choices(s).find(c => c.id === 'go'); if (!go) break;
    const foes = nextFight(s)?.foes ?? null, r = step(s, go.cmd);
    const plan = planNode({ before: s, after: r.state, events: r.events, foes, memo });
    out.push({ before: s, after: r.state, events: r.events, ...plan });
    s = r.state;
  }
  return out;
}
const beats = (items: QItem[]): StageBeat[] => items.flatMap(x => ('stage' in x ? [x.stage] : []));
// a walk's setup beats (the next room's foes and curio, placed at the cut: D-1103 point 306) flattened in after it
const flat = (items: QItem[]): StageBeat[] => beats(items).flatMap(b => (b.t === 'walk' ? [b, ...(b.setup ?? [])] : [b]));
const uis = (items: QItem[]): UiStep[] => items.flatMap(x => ('ui' in x ? [x.ui] : []));
const RUNS = [[3, 1], [5, 1], [7, 2], [11, 2], [13, 0], [17, 1]] as const;

describe('the quest player translator (D-1116)', () => {
  const runs = RUNS.map(([seed, card]) => ({ seed, s: startOn(seed, card) })).map(r => ({ ...r, played: playAll(r.s) }));

  it('walks the LOCATION\'s rooms: the first node cuts to its room and the squad walks in, then each new room is walked to', () => {
    for (const { s, played } of runs) {
      const q = s.quest.run!.quest, rooms = new Set(questLocation(q).rooms.map(r => r.slug));
      const b0 = beats(played[0]!.items);
      expect(b0[0]).toMatchObject({ t: 'room', room: nodeRoom(q, 0) });
      const sq = b0.find((b): b is Extract<StageBeat, { t: 'spawn' }> => b.t === 'spawn' && b.actors.every(a => a.side === 'squad'))!;
      expect(sq).toMatchObject({ t: 'spawn', enter: 'walk' }); // the squad walks in; the room's foes already stand there (point 306)
      expect(sq.actors.map(a => a.id)).toEqual(s.quest.run!.squad);
      expect(b0.slice(0, b0.indexOf(sq)).every(b => b.t !== 'attack')).toBe(true);
      for (const p of played) for (const b of beats(p.items)) if (b.t === 'walk' || b.t === 'room') expect(rooms.has(b.room)).toBe(true);
      for (const [i, p] of played.entries()) { if (i === 0) continue; const walk = beats(p.items).find(b => b.t === 'walk'); if (nodeRoom(q, i) !== nodeRoom(q, i - 1)) expect(walk).toMatchObject({ room: nodeRoom(q, i) }); else expect(walk).toBeUndefined(); }
    }
  });

  it('plays every action of a fight as one attack beat with its per-target hits, outcomes and kills, on units that stand on the stage', () => {
    let acts = 0, kills = 0, crits = 0;
    for (const { played } of runs) for (const p of played) {
      const node = p.before.quest.run!.quest.nodes[p.before.quest.run!.at]!;
      if (node.kind !== 'fight') continue;
      const on = new Set(p.before.quest.run!.squad), b = flat(p.items);
      for (const x of b) if (x.t === 'spawn') for (const a of x.actors) on.add(a.id);
      const attacks = b.filter((x): x is Extract<StageBeat, { t: 'attack' }> => x.t === 'attack');
      const evActs = p.events.filter((e): e is Extract<GameEvent, { t: 'act' }> => e.t === 'act' && e.hits.some(h => h.to !== e.unit && !h.tags.includes('thorns')));
      expect(attacks.length).toBeGreaterThan(0);
      expect(attacks.length).toBeLessThanOrEqual(evActs.length);
      for (const a of attacks) {
        acts++;
        expect(on.has(a.actor)).toBe(true);
        for (const h of a.hits) { expect(on.has(h.target)).toBe(true); expect(['normal', 'crit', 'weak', 'resist', 'immune', 'blocked', 'ethereal', 'miss']).toContain(h.outcome); if (h.kill) kills++; if (h.outcome === 'crit') crits++; }
        expect(['small', 'medium', 'big']).toContain(a.tier);
        if (a.hits.some(h => h.kill)) expect(a.tier).not.toBe('small');
      }
      // each downed unit falls once, by the hit that killed it or a down event of its own
      const fell = attacks.flatMap(a => a.hits.filter(h => h.kill).map(h => h.target)), downs = b.filter(x => x.t === 'status' && x.dead).map(x => (x as { actor: string }).actor);
      expect(new Set([...fell, ...downs]).size).toBe(fell.length + downs.length);
    }
    expect(acts).toBeGreaterThan(20); expect(kills).toBeGreaterThan(3); expect(crits).toBeGreaterThan(0);
  });

  it('opens a fight with the foes already standing in the room (point 306) and their battle cry, the boss with its intro and the hoard behind it; a won fight drops coins from the fallen', () => {
    let bosses = 0;
    for (const { played } of runs) for (const p of played) {
      const run = p.before.quest.run!, node = run.quest.nodes[run.at]!;
      if (node.kind !== 'fight') continue;
      const u = uis(p.items), b = flat(p.items);
      expect(b.some(x => x.t === 'spawn' && x.enter === 'stand' && x.actors.every(a => a.side === 'foe'))).toBe(true);
      expect(b.some(x => x.t === 'spawn' && x.enter === 'walk' && x.actors.some(a => a.side === 'foe'))).toBe(false);
      expect(u.some(x => x.t === 'sound' && (x.name === 'cry-man' || x.name === 'cry-monster'))).toBe(true);
      if (node.boss) {
        bosses++;
        expect(u.find(x => x.t === 'boss')).toMatchObject({ t: 'boss', view: { name: run.quest.bossName } });
        // D-1103 point 1220: every reward curio stands at its place and full size from the boss fight's start, the hoard first
        const at = rewardCurios(run.quest).at;
        expect(b.find(x => x.t === 'curio')).toMatchObject({ curio: hoardOf(run.quest), x: at[0]!.x, scale: at[0]!.scale });
        for (const c of at.slice(1)) expect(b.some(x => x.t === 'curio' && x.curio === c.curio && x.add && x.x === c.x && x.scale === c.scale)).toBe(true);
      } else expect(u.some(x => x.t === 'boss')).toBe(false);
      const won = p.events.some(e => e.t === 'fightEnd' && e.outcome === 'win');
      const loot = u.find(x => x.t === 'loot');
      if (won && node.gold > 0) expect(loot).toMatchObject({ from: { kind: 'actors' }, pieces: [{ gold: node.gold }] });
      if (!won) expect(loot).toBeUndefined();
      expect(u.findIndex(x => x.t === 'gate')).toBeLessThan(u.findIndex(x => x.t === 'fight' && x.on)); // the click (or Auto) before the fight
    }
    expect(bosses).toBeGreaterThan(0);
  });

  it('plays a check: the panel with its odds and stake opens before the work beat and closes after; a won prize pops from the curio, a lost one is struck out', () => {
    let checks = 0, won = 0, lost = 0;
    for (const { played } of runs) for (const p of played) {
      const run = p.before.quest.run!, node = run.quest.nodes[run.at]!;
      if (node.kind !== 'check') continue;
      const ev = p.events.find((e): e is Extract<GameEvent, { t: 'check' }> => e.t === 'check');
      if (!ev) continue;
      checks++;
      const at = (pred: (x: QItem) => boolean): number => p.items.findIndex(pred);
      const open = at(x => 'ui' in x && x.ui.t === 'check' && !!x.ui.view), work = at(x => 'stage' in x && x.stage.t === 'check'), close = at(x => 'ui' in x && x.ui.t === 'check' && !x.ui.view);
      expect(open).toBeGreaterThan(-1); expect(open).toBeLessThan(work); expect(work).toBeLessThan(close);
      const view = (p.items[open] as { ui: Extract<UiStep, { t: 'check' }> }).ui.view!;
      expect(view).toMatchObject({ unit: ev.unit, skill: ev.skill, chance: ev.chance, pass: ev.passed, vs: run.quest.level });
      expect(view.land).toBeGreaterThanOrEqual(0); expect(view.land).toBeLessThanOrEqual(1);
      if (ev.passed) expect(view.land).toBeLessThanOrEqual(view.chance); else expect(view.land).toBeGreaterThanOrEqual(view.chance); // the needle lands in its zone
      expect((p.items[work] as { stage: Extract<StageBeat, { t: 'check' }> }).stage).toMatchObject({ actor: ev.unit, pass: ev.passed });
      const u = uis(p.items);
      if (node.prize && ev.passed) { won++; expect(u.find(x => x.t === 'loot')).toMatchObject({ from: { kind: 'curio' } }); }
      if (node.prize && !ev.passed) { lost++; expect(u.some(x => x.t === 'lose')).toBe(true); expect(u.some(x => x.t === 'loot')).toBe(false); }
      if (!node.prize) expect(u.some(x => x.t === 'loot' || x.t === 'lose')).toBe(false);
    }
    expect(checks).toBeGreaterThan(2);
    expect(won + lost).toBeGreaterThan(0);
  });

  it('opens the hoard after the boss: the fallen fade, the hoard (standing at its size since the boss, point 1220) opens, its gold and pieces fly into the bag', () => {
    let seen = 0;
    for (const { played } of runs) for (const p of played) {
      const run = p.before.quest.run!, node = run.quest.nodes[run.at]!;
      if (node.kind !== 'treasure') continue;
      seen++;
      const b = beats(p.items), hoard = hoardOf(run.quest);
      expect(b.some(x => x.t === 'remove' && (x.fade ?? 0) > 0)).toBe(true);
      expect(b.some(x => x.t === 'curio' && (x.move ?? 0) > 0)).toBe(false); // D-1103 point 1220: no curio grows or moves after the fight
      expect(b.some(x => x.t === 'curio' && x.curio === hoard && x.state === 'open')).toBe(true);
      // D-1103 point 742: one curio a kind of reward, each holding that kind, every piece out of one of them
      const ends = rewardCurios(run.quest), loc = questLocation(run.quest);
      for (const [k, c] of ends.of) if (c !== hoard) expect(loc.curios.find(x => x.slug === c)!.holds).toContain(k);
      expect(ends.at.length).toBe(ends.of.size <= 1 ? 1 : new Set(ends.of.values()).size); // point 757: one curio unless two kinds or more
      for (const c of ends.at.slice(1)) expect(b.some(x => x.t === 'curio' && x.curio === c.curio && x.state === 'open')).toBe(true); // standing since the boss (point 1220)
      const loots = uis(p.items).filter((x): x is Extract<UiStep, { t: 'loot' }> => x.t === 'loot');
      for (const l of loots) expect(l.from.kind).toBe('curio');
      expect(loots.reduce((a, l) => a + l.pieces.length, 0)).toBe((node.gold > 0 ? 1 : 0) + node.drops.length);
      const end = p.items.findIndex(x => 'ui' in x && x.ui.t === 'end');
      if (end >= 0) expect(p.items.findIndex(x => 'ui' in x && x.ui.t === 'loot')).toBeLessThan(end);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('keeps the text UI\'s lines: every event line lands in the log, the node headers left out', () => {
    for (const { played } of runs) for (const p of played) {
      const lines = uis(p.items).filter(x => x.t === 'log').map(x => (x as { text: string }).text);
      for (const e of p.events) if ('text' in e && e.text && e.t !== 'node' && e.t !== 'board' && e.t !== 'depart') expect(lines).toContain(e.text);
    }
  });

  it('loads every room and curio a quest needs ahead, the hoard among them', () => {
    for (const { s } of runs) {
      const a = questAssets(s), q = s.quest.run!.quest;
      for (const [i] of q.nodes.entries()) expect(a.rooms).toContain(nodeRoom(q, i));
      expect(a.curios).toContain(a.hoard);
      for (const c of rewardCurios(q).at) expect(a.curios).toContain(c.curio);
      expect(a.mercs.length).toBe(s.quest.run!.squad.length);
    }
  });

  it('picks the tiers and outcomes from the hit\'s own facts', () => {
    const h = (o: Partial<FightHit>): FightHit => ({ to: 'f', amount: 10, hp: 50, tags: [], ...o });
    expect(outcomeOf(h({ crit: true, tags: ['weak to Fire'] }))).toBe('crit');
    expect(outcomeOf(h({ tags: ['weak to Fire'] }))).toBe('weak');
    expect(outcomeOf(h({ tags: ['resists Frost'] }))).toBe('resist');
    expect(outcomeOf(h({ amount: 0, tags: ['block −12'] }))).toBe('blocked');
    expect(tierOf(h({}), 100, false, false, false, false)).toBe(1);
    expect(tierOf(h({ amount: 20 }), 100, false, false, false, false)).toBe(2);
    expect(tierOf(h({ amount: 35 }), 100, false, false, false, false)).toBe(3);
    expect(tierOf(h({ down: true, hp: 0 }), 100, false, true, false, false)).toBe(3);   // the fight's last foe
    expect(tierOf(h({ down: true, hp: 0 }), 100, false, false, false, false)).toBe(2);
    expect(tierOf(h({}), 100, false, false, true, false)).toBe(2);                      // a boss's blow
    expect(tierOf(h({ crit: true, tags: ['weak to Fire'] }), 100, false, false, false, false)).toBe(3);
    expect(CUTIN_EVERY).toBeGreaterThan(0);
    expect(foeSlot(3, 4)).toBeLessThanOrEqual(2.3); expect(foeSlot(2, 3)).toBe(2);
  });

  it('limits the cut-ins to big merc moments, spaced on the fight clock', () => {
    for (const { played } of runs) for (const p of played) {
      const cuts = p.items.flatMap((x, i) => ('ui' in x && x.ui.t === 'cutin' ? [i] : []));
      for (const i of cuts) {
        const next = p.items.slice(i + 1).find(x => 'stage' in x && x.stage.t === 'attack') as { stage: Extract<StageBeat, { t: 'attack' }> } | undefined;
        expect(next?.stage.tier).toBe('big');
        expect(p.before.quest.run!.squad).toContain(next!.stage.actor);
      }
    }
  });
});

// D-1119: battle items show when they act. Runs that pack items, the run's pack set by hand after departure (the board's packing and its
// upkeep are battle-items.test.ts's), so every item kind plays on the same seeds.
describe('the quest player shows battle items as they act (D-1119)', () => {
  /** A run on `seed`'s card with the squad's items (merc index -> item id), its quest's mods set when given, HP set per merc when given. */
  function packed(seed: number, card: number, items: string[], o: { mods?: string[]; hp?: (number | null)[] } = {}): Played[] {
    const s = startOn(seed, card), run = s.quest.run!;
    run.items = Object.fromEntries(run.squad.flatMap((id, i) => (items[i] ? [[id, items[i]!]] : [])));
    run.spent = {};
    if (o.mods) run.quest.mods = o.mods as typeof run.quest.mods;
    if (o.hp) run.squad.forEach((id, i) => { const h = o.hp![i]; if (h != null) run.hp[id] = h; });
    return playAll(s);
  }
  const itemSteps = (items: QItem[]): Extract<UiStep, { t: 'item' }>[] => uis(items).filter((x): x is Extract<UiStep, { t: 'item' }> => x.t === 'item');
  const looks = (items: QItem[]): Extract<StageBeat, { t: 'item' }>[] => flat(items).filter((x): x is Extract<StageBeat, { t: 'item' }> => x.t === 'item');
  const kindOf = (p: Played): string => p.before.quest.run!.quest.nodes[p.before.quest.run!.at]!.kind;
  const SEEDS = [3, 5, 7, 11, 17];
  const NAME: Record<string, string> = { bandages: 'Bandages', draught: 'Healing draught', salts: 'Smelling salts' };
  const ICON: Record<string, string> = { bandages: '🩹', draught: '🧪', salts: '🧂' };

  it('the Bandages, the Healing draught and Smelling salts pop on their carrier with the stage\'s look, their sound and a log line naming them', () => {
    const seen: Record<string, number> = { bandages: 0, draught: 0, salts: 0 };
    for (const seed of SEEDS) for (const p of packed(seed, 2, ['bandages', 'draught', 'salts'], { hp: [null, 12, 1] })) {
      const heals = p.events.filter((e): e is Extract<GameEvent, { t: 'heal' }> => e.t === 'heal' && !!e.cause);
      const steps = itemSteps(p.items), stage = looks(p.items), u = uis(p.items);
      for (const e of heals) {
        const name = NAME[e.cause!]!;
        seen[e.cause!]!++;
        const step = steps.find(x => x.actor === e.unit && x.name === name);
        expect(step).toBeDefined();
        expect(step!.icon).toBe(ICON[e.cause!]);
        expect(stage.some(x => x.actor === e.unit && x.look === (e.cause === 'salts' ? 'rise' : 'heal'))).toBe(true);
        expect(u.some(x => x.t === 'sound' && x.name === (e.cause === 'salts' ? 'buff' : 'heal'))).toBe(true);
        expect(u.some(x => x.t === 'log' && x.text.includes(name))).toBe(true);
        if (e.cause === 'bandages') { expect(e.boost).toBeGreaterThan(0); expect(step!.note).toBe(`+${e.boost} HP`); }
      }
      // only a heal its item caused gets an item pop (no pop for a plain patch-up)
      expect(steps.filter(x => Object.values(NAME).includes(x.name)).length).toBe(heals.length);
    }
    expect(seen.bandages).toBeGreaterThan(0); expect(seen.draught).toBeGreaterThan(0); expect(seen.salts).toBeGreaterThan(0);
  });

  it('the Bandages\' part of a patch-up is at most the heal; the draught and salts fire once a quest', () => {
    for (const seed of SEEDS) {
      const all = packed(seed, 2, ['bandages', 'draught', 'salts'], { hp: [null, 12, 1] }).flatMap(p => p.events);
      for (const c of ['draught', 'salts']) expect(all.filter(e => e.t === 'heal' && e.cause === c).length).toBeLessThanOrEqual(1);
      for (const e of all) if (e.t === 'heal' && e.cause === 'bandages') expect(e.boost!).toBeLessThanOrEqual(e.amount);
    }
  });

  it('each item that works all fight flashes once over its carrier at the quest\'s first fight, never at a later one', () => {
    let flashed = 0;
    for (const seed of SEEDS) {
      const ps = packed(seed, 2, ['whetstone', 'jack']), run = ps[0]!.before.quest.run!;
      const fights = ps.filter(p => kindOf(p) === 'fight');
      const start = fights[0]!.events.find((e): e is Extract<GameEvent, { t: 'fightStart' }> => e.t === 'fightStart')!;
      const first = itemSteps(fights[0]!.items);
      for (const [i, name] of [[0, 'Whetstone'], [1, 'Padded jack']] as const) {
        if (start.units.some(x => x.id === run.squad[i] && x.hp > 0)) { expect(first.find(x => x.name === name)).toMatchObject({ actor: run.squad[i] }); flashed++; }
      }
      expect(looks(fights[0]!.items).filter(x => x.look === 'buff').length).toBe(first.length);
      for (const p of fights.slice(1)) expect(itemSteps(p.items)).toEqual([]);
      const u = uis(fights[0]!.items); // the fight opens before the flash
      expect(u.findIndex(x => x.t === 'fight' && x.on)).toBeLessThan(u.findIndex(x => x.t === 'item'));
    }
    expect(flashed).toBeGreaterThan(0);
  });

  it('the Map shows on the check panel (its level counted) and pops when it adds its level', () => {
    let maps = 0;
    for (const seed of SEEDS) for (const p of packed(seed, 2, ['map', 'map', 'map'])) {
      const ev = p.events.find((e): e is Extract<GameEvent, { t: 'check' }> => e.t === 'check');
      if (!ev || kindOf(p) !== 'check') continue;
      expect(ev.item).toBe('map');
      const view = uis(p.items).find((x): x is Extract<UiStep, { t: 'check' }> => x.t === 'check' && !!x.view)!.view!;
      expect(view.map).toMatchObject({ name: 'Map', icon: '🗺️', pct: Math.round(P.items.map * 100) });
      expect(itemSteps(p.items).find(x => x.name === 'Map')).toMatchObject({ actor: ev.unit, note: `+${Math.round(P.items.map * 100)}% level` });
      maps++;
    }
    expect(maps).toBeGreaterThan(0);
  });

  it('a bomb\'s opening throw and a ward scroll\'s first cut hit are named as the item on the stage', () => {
    let bombs = 0, wards = 0;
    for (const seed of SEEDS) {
      for (const p of packed(seed, 2, ['bomb-physical'], { mods: ['Iron-skinned'] })) {
        const opens = p.events.filter(e => e.t === 'act' && e.kind === 'item' && !e.hits.length);
        expect(itemSteps(p.items).filter(x => x.name === 'Shrapnel Bomb').length).toBe(opens.length);
        if (opens.length) { bombs++; expect(looks(p.items).some(x => x.look === 'bomb')).toBe(true); expect(uis(p.items).some(x => x.t === 'sound' && x.name === 'bomb')).toBe(true); }
      }
      for (const p of packed(seed, 2, ['ward-fire'], { mods: ['Fire-touched'] })) {
        const steps = itemSteps(p.items).filter(x => x.name === 'Fire ward scroll');
        if (!p.events.some(e => e.t === 'fightStart')) { expect(steps).toEqual([]); continue; }
        expect(steps.length).toBeGreaterThan(0);
        expect(steps.length).toBeLessThanOrEqual(2); // the first fight's flash, then one cut hit a fight
        wards++;
      }
    }
    expect(bombs).toBeGreaterThan(0); expect(wards).toBeGreaterThan(0);
  });

  it('the text UI prints a line for each item moment too (text-UI parity)', () => {
    const lines: string[] = [];
    for (const seed of SEEDS) for (const p of packed(seed, 2, ['bandages', 'draught', 'salts'], { hp: [null, 12, 1] })) for (const e of p.events) lines.push(...itemLines(e));
    expect(lines.some(l => l.includes('🩹 Bandages') && /\+\d+ HP more/.test(l))).toBe(true);
    expect(lines.some(l => l.includes('🧪 Healing draught'))).toBe(true);
    expect(lines.some(l => l.includes('🧂 Smelling salts') && l.includes('stands back up'))).toBe(true);
    const passive: string[] = [];
    for (const p of packed(3, 2, ['whetstone'])) for (const e of p.events) passive.push(...itemLines(e));
    expect(passive.some(l => l.includes('🪨 Whetstone') && l.includes(`+${Math.round(P.items.whetstone * 100)}% damage`))).toBe(true);
  });

  it('a run with nothing packed shows no item', () => {
    for (const [seed, card] of RUNS.slice(0, 3)) for (const p of playAll(startOn(seed, card))) { expect(itemSteps(p.items)).toEqual([]); expect(looks(p.items)).toEqual([]); }
  });
});
