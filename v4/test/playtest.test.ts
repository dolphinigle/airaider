// Regression tests for bugs found playtesting Step 1 by hand (test/playtest-step1.md).
import { describe, expect, it } from 'vitest';
import '../src/engine/index'; // wires the data port's passives into the fight engine
import { newGame, start, step, choices } from '../src/engine/index';
import { perform } from '../src/engine/fight/resolve';
import { startRound, turnStart } from '../src/engine/fight/turns';
import { prepareFight } from '../src/engine/fight/setup';
import { fightChoices } from '../src/engine/fight';
import { usable } from '../src/engine/fight/targeting';
import { addTok } from '../src/engine/fight/statuses';
import { buildPack, FOE_SKILLS, kitCard } from '../src/engine/data/foes';
import { seedRng } from '../src/engine/rng';
import type { Ability } from '../src/engine/types';
import { foe, merc, setup, strikeAb } from './fixtures/units';

const one = (id: string) => ({ main: id, ids: [id], shares: [1] });

describe('summoners (playtest: "calls for help, but none comes")', () => {
  it('a pack with a summoner carries a Fodder template, and a fight started from it summons', () => {
    let found = false;
    for (let seed = 1; seed < 80 && !found; seed++) {
      const pack = buildPack(seedRng(seed), { level: 3, kind: 'room', family: 'Undead' });
      if (!pack.units.some(u => u.abilities.some(a => a.effects.some(e => e.k === 'summon')))) continue;
      found = true;
      expect(pack.templates?.Fodder?.role).toBe('Fodder');
    }
    expect(found).toBe(true);
  });
  it('Call Fodder is usable only with a template and a free rank', () => {
    const call = kitCard('Summoning|Call Fodder');
    const caller = foe('c', { abilities: [call] }), front = foe('x0'), m = merc('m');
    const { c } = setup([m], [front, caller]);
    expect(usable(c, caller, call)).toBe(false); // no template
    c.f.templates = { Fodder: foe('tpl', { role: 'Fodder' }) };
    expect(usable(c, caller, call)).toBe(true);
    perform(c, caller, call, one('c'));
    expect(c.f.lines.foe).toHaveLength(3);
    c.f.lines.foe = ['x0', 'c', 'y', 'z'];
    expect(usable(c, caller, call)).toBe(false); // the line is full
  });
});

describe('boss crew (E-0012 order: load first, then fresh crew join)', () => {
  it('a fresh crew does not load on the round it rushes in', () => {
    const s = start({ seed: 5, mode: 'skirmish', level: 3, size: 4, kind: 'boss', family: 'Bandits' }).state;
    const f = s.fight!, boss = Object.values(f.units).find(u => u.boss)!;
    for (const u of Object.values(f.units)) if (u.side === 'foe' && !u.boss) { u.dead = true; f.lines.foe = f.lines.foe.filter(id => id !== u.id); }
    boss.load = 1;
    f.round = 2; // the next round (3) calls a fresh crew
    startRound({ s, f, ev: [] });
    expect(Object.values(f.units).some(u => u.side === 'foe' && !u.dead && u.mods?.includes('Crew'))).toBe(true);
    expect(boss.load).toBe(1);
  });
});

describe('the fight ends after the whole action (playtest: Victory printed mid-attack)', () => {
  it('an area hit that kills the last foe still resolves on the rest, then ends', () => {
    const sweep: Ability = strikeAb(1, { id: 'Blade|Sweep', name: 'Sweep', target: { side: 'foe', area: 'all' } });
    const m = merc('m', { abilities: [sweep], stats: { STR: 30, DEX: 10, INT: 10, CHA: 10, CON: 10, LUK: 10 } });
    const a = foe('a', { hp: 1, maxHp: 1 }), b = foe('b', { hp: 1, maxHp: 1 });
    const { c, ev } = setup([m], [a, b]);
    b.dead = true; b.corpse = true; // a corpse still holding its rank
    perform(c, m, sweep, { main: null, ids: ['a', 'b'], shares: [1, 1] });
    expect(c.f.result).toBe('win');
    expect(ev[ev.length - 1]!.t).toBe('fightEnd');
    expect(ev.filter(e => e.t === 'damage').length, ev.map(e => e.text).join('\n')).toBe(2);
  });
});

describe('fight-start shields are announced', () => {
  it('a Zealous merc or a Shielded foe gets a shield event at fight start', () => {
    const m = merc('m', { mods: ['Zealous'] }), f = foe('f');
    const { c, ev } = setup([m], [f]);
    prepareFight(c);
    expect(m.shield).toBeGreaterThan(0);
    expect(ev.some(e => e.t === 'shield' && e.unit === 'm' && e.amount === m.shield)).toBe(true);
  });
});

describe('Haste and Slow gained mid-round (statuses.md: acts first / last)', () => {
  it('a Slow gained after the order was set is not spent before it has set an order', () => {
    const m = merc('m'), f = foe('f');
    const { c } = setup([m], [f]);
    c.f.round = 0;
    startRound(c);
    addTok(c, f, 'slow', false, 1);
    turnStart(c, f);
    expect(f.tokens.some(t => t.kind === 'slow')).toBe(true);
    c.f.acting = null; c.f.queue = [];
    startRound(c);
    expect(c.f.queue[c.f.queue.length - 1]).toBe('f'); // last this round
    turnStart(c, f);
    expect(f.tokens.some(t => t.kind === 'slow')).toBe(false);
  });
});

describe('previews (playtest)', () => {
  it('a shield preview brackets the shield the card gives; a heal preview never exceeds missing HP', () => {
    const shieldStrike: Ability = strikeAb(0.7, { id: 'Holy|Shield Strike', name: 'Shield Strike', effects: [{ k: 'shield', power: 0.4, to: 'self' }] });
    const heal: Ability = { id: 'Holy|Heal', name: 'Heal', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'heal', power: 0.8 }] };
    const m = merc('m', { abilities: [shieldStrike, heal], hp: 29, maxHp: 30 }), f = foe('f', { maxHp: 100, hp: 100 });
    const { s, c, ev } = setup([m], [f]);
    c.f.acting = 'm';
    const cs = fightChoices(s);
    const sh = cs.find(x => x.cmd.t === 'ability' && x.cmd.ability === 'Holy|Shield Strike')!.preview!.shield!;
    expect(cs.find(x => x.cmd.t === 'ability' && x.cmd.ability === 'Holy|Heal')!.preview!.heal![1]).toBeLessThanOrEqual(1);
    perform(c, m, shieldStrike, one('f'));
    const got = ev.filter(e => e.t === 'shield').reduce((t, e) => t + (e.t === 'shield' ? e.amount : 0), 0);
    expect(got).toBeGreaterThanOrEqual(sh[0]);
    expect(got).toBeLessThanOrEqual(sh[1]);
  });
  it('a cleanse rider offers no picks on clean allies, and an All-or-Nothing card says so', () => {
    const cleanse: Ability = { id: 'Holy|Cleanse Ally', name: 'Cleanse Ally', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'cleanse', what: 'all' }] as Ability['effects'],
      hit: { power: 0.5, type: 'Physical' }, rider: { target: { side: 'ally' }, effects: [{ k: 'cleanse', what: 'all' }] as Ability['effects'], atkFrom: [1, 2, 3, 4] } };
    const fixed: Ability = { ...cleanse, target: { side: 'foe' }, effects: [] };
    const gamble: Ability = strikeAb(1, { id: 'Blade|Gamble', name: 'Gamble', coin: { gamble: true } });
    const m = merc('m', { abilities: [fixed, gamble] }), m2 = merc('m2'), m3 = merc('m3'), f = foe('f');
    const { s, c } = setup([m, m2, m3], [f]);
    c.f.acting = 'm';
    const picks = () => fightChoices(s).filter(x => x.cmd.t === 'ability' && x.cmd.ability === 'Holy|Cleanse Ally').length;
    expect(picks()).toBe(1);
    m3.stacks.push({ kind: 'poison', potency: 2, count: 2, source: 'f' });
    expect(picks()).toBe(1);
    expect(fightChoices(s).find(x => x.cmd.t === 'ability' && x.cmd.ability === 'Holy|Cleanse Ally')!.cmd).toMatchObject({ ally: 'm3' });
    expect(fightChoices(s).find(x => x.cmd.t === 'ability' && x.cmd.ability === 'Blade|Gamble')!.preview!.note).toMatch(/All-or-Nothing/);
  });
});

describe('a played skirmish stays legal', () => {
  it('three carried fights by the first choice never error', () => {
    let st = start({ seed: 9, mode: 'skirmish', level: 3, size: 3, kind: 'hallway' }).state;
    for (let i = 0; i < 400; i++) {
      const cs = choices(st);
      const c = cs.find(x => x.cmd.t === 'ability') ?? cs.find(x => x.cmd.t === 'newFight' && !x.cmd.fresh) ?? cs[0];
      if (!c) break;
      const r = step(st, c.cmd);
      expect(r.events.some(e => e.t === 'error')).toBe(false);
      st = r.state;
      if ((st.skirmish?.fights ?? 0) > 3) break;
    }
    void newGame; void FOE_SKILLS;
  });
});
