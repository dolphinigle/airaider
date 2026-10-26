// Per-ability harness: every merc ability used once in a fixture fight, every foe kit ability used once (smoke coverage).
import { seedRng } from '../src/engine/rng';
import { ABILITIES, SKILLS, ability, isSupport, isZeroCdAttack } from '../src/engine/data/abilities';
import { FAMILY_NAMES, bestiary, buildFoe, buildPack } from '../src/engine/data/foes';
import { generateSquad, withRider } from '../src/engine/data/mercgen';
import { fightChoices, fightStep } from '../src/engine/fight';
import { newFightState, prepareFight } from '../src/engine/fight/setup';
import { addState, addTok, pushStack } from '../src/engine/fight/statuses';
import { useAbility } from '../src/engine/fight/resolve';
import { atRank, targetSets } from '../src/engine/fight/targeting';
import { order, type Ctx } from '../src/engine/fight/core';
import '../src/engine/index'; // plugs the data port's hooks into the fight
import type { GameEvent, GameState, Unit } from '../src/engine/types';

export interface HarnessResult { id: string; ok: boolean; used: boolean; error?: string }

const state = (seed: number): GameState => ({ v: 1, seed, rng: seedRng(seed), mode: 'skirmish', screen: 'fight', level: 5, fight: null });

/** statuses so conditional cards (payoffs, cash-ins, bursts, Marked picks, last attacker) have something to work on */
function seed(c: Ctx, m: Unit): void {
  for (const id of order(c.f, 'foe')) {
    const x = c.f.units[id]!;
    addState(c, x, 'marked', 2, { source: m.id });
    pushStack(c, x, 'bleed', 2, 3, m.id);
    pushStack(c, x, 'chilled', 1, 2, m.id);
    pushStack(c, x, 'shocked', 2, 0, m.id);
    addTok(c, x, 'grappled', false, 1);
    addTok(c, x, 'vulnerable', false, 1);
    m.lastAttacker = id;
  }
  for (const id of order(c.f, 'merc')) {
    const x = c.f.units[id]!;
    x.hp = Math.max(1, Math.floor(x.hp * 0.6));
    pushStack(c, x, 'regen', 2, 2, x.id);
    pushStack(c, x, 'poison', 1, 2, 'f1');
    addState(c, x, 'marked', 2, { source: 'f1' }); // foe cards that hunt the Marked always find prey (not left to the squad seed)
    addTok(c, x, 'blessed', false, 1);
    addTok(c, x, 'block', false, 1);
  }
  addState(c, m, 'riposte', 2, { potency: 0.3, coins: 3 });
  addState(c, m, 'stealth', 2, {});
  addTok(c, m, 'strength', false, 2);
}

/** one merc ability: equipped on a level-6 merc at a rank it works from, used once on its first legal choice */
export function runMercAbility(id: string, i: number): HarnessResult {
  try {
    const s = state(1000 + i);
    const squad = generateSquad(s.rng, 4, 6);
    const m = squad[0]!;
    let ab = ability(id);
    m.skills![ab.skill] = { level: 6, attrs: SKILLS[ab.skill]!.attrs };
    if (isSupport(ab)) { const atk = m.abilities.find(isZeroCdAttack); if (atk) ab = withRider(ab, atk); }
    m.abilities = [ab, ...m.abilities.filter(a => a.id !== id)];
    m.equipped = [ab.id];
    const want = Math.min(...ab.from) - 1;
    const rest = squad.slice(1);
    const line = [...rest.slice(0, want), m, ...rest.slice(want)];
    const pack = buildPack(s.rng, { level: 6, kind: 'room', family: FAMILY_NAMES[i % FAMILY_NAMES.length] });
    s.fight = newFightState(line, pack.units);
    const ev: GameEvent[] = [];
    const c: Ctx = { s, f: s.fight, ev };
    prepareFight(c);
    s.fight.round = 1;
    seed(c, m);
    s.fight.acting = m.id;
    const ch = fightChoices(s).find(x => x.cmd.t === 'ability' && x.cmd.ability === id);
    if (!ch) return { id, ok: true, used: false };
    fightStep(s, ch.cmd, ev);
    return { id, ok: true, used: true };
  } catch (e) {
    return { id, ok: false, used: false, error: String(e instanceof Error ? e.stack : e) };
  }
}

export const mercAbilityIds = (): string[] => Object.keys(ABILITIES);

/** every foe kit ability of every family's roster, used once against a generated squad */
export function runFoeAbilities(): HarnessResult[] {
  const out: HarnessResult[] = [];
  let i = 0;
  for (const fam of FAMILY_NAMES) for (const d of bestiary(fam)) {
    const s0 = state(2000 + i++);
    const probe = buildFoe(5, d, { id: 'x', rng: s0.rng, star: 2 });
    for (const ab0 of probe.abilities) {
      const id = `${fam}/${d.name}/${ab0.id}`;
      try {
        const s = state(3000 + i++);
        const squad = generateSquad(s.rng, 4, 5);
        const u = buildFoe(5, d, { id: 'x', rng: s.rng, star: 2 });
        const filler = (k: number): Unit => ({ ...buildFoe(5, bestiary(fam).find(b => b.role !== 'Brute' && b.role !== 'Summoner') ?? d, { id: `p${k}`, rng: s.rng }), size: 1 });
        const want = Math.min(...ab0.from) - 1;
        const line = [...Array.from({ length: want }, (_, k) => filler(k)), u, ...(want < 3 ? [filler(9)] : [])]; // an ally for ally cards
        s.fight = newFightState(squad, line);
        const ev: GameEvent[] = [];
        const c: Ctx = { s, f: s.fight, ev };
        prepareFight(c);
        s.fight.round = 1;
        seed(c, u);
        const ab = atRank(c, u, ab0);
        const sets = targetSets(c, u, ab);
        if (!sets.length) { out.push({ id, ok: true, used: false }); continue; }
        s.fight.acting = u.id;
        useAbility(c, u, ab0, sets[0]!);
        out.push({ id, ok: true, used: true });
      } catch (e) {
        out.push({ id, ok: false, used: false, error: String(e instanceof Error ? e.stack : e) });
      }
    }
  }
  return out;
}
