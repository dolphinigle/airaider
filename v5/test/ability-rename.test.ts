// D-1103 point 1148 (the designer: "allow renaming abilities"): the edit command's 'ability' field renames a unit's fighting ability (its
// shown name); the AI's later abilities reply keeps the player's name while the ability stays the same.
import { describe, expect, it } from 'vitest';
import { newGame, step, ABILITY_NAME_MAX } from '../src/engine';
import { abilitiesRequest } from '../src/engine/text/ai';
import type { GameState } from '../src/engine/types';

const fighter = (s: GameState) => s.roster.mercs.find(m => m.battle[0])!;
/** The unit's abilities call (as after its reveal lands), answered with its own fallback picks and `name`. */
function answer(s: GameState, name: string): GameState {
  const m = fighter(s), b = m.battle[0]!;
  abilitiesRequest(s, m, b);
  const req = s.ai.requests.find(q => q.id === `abilities:${m.id}:${b.skill}`) as { id: string; fallback: Record<string, unknown> };
  return step(s, { t: 'aiText', id: req.id, out: { ...req.fallback, name } }).state;
}

describe('D-1103 point 1148: renaming abilities', () => {
  it('the edit renames the fighting ability and marks it as the player\'s', () => {
    const s = newGame({ seed: 7 }), m = fighter(s);
    const r = step(s, { t: 'edit', merc: m.id, field: 'ability', value: '  Moon Cleaver  ' });
    const b = fighter(r.state).battle[0]!;
    expect(b.name).toBe('Moon Cleaver');
    expect(b.named).toBe(true);
    expect(r.events.some(e => e.t === 'error')).toBe(false);
  });
  it('an empty or overlong name is refused', () => {
    const s = newGame({ seed: 7 }), m = fighter(s), was = m.battle[0]!.name;
    for (const value of ['   ', 'x'.repeat(ABILITY_NAME_MAX + 1)]) {
      const r = step(s, { t: 'edit', merc: m.id, field: 'ability', value });
      expect(r.events.some(e => e.t === 'error')).toBe(true);
      expect(fighter(r.state).battle[0]!.name).toBe(was);
    }
  });
  it('the AI\'s reply names an unrenamed ability, and keeps a renamed one', () => {
    const s = newGame({ seed: 7 }), m = fighter(s);
    expect(fighter(answer(structuredClone(s), 'Storm Edge')).battle[0]!.name).toBe('Storm Edge'); // control: the reply is accepted
    const renamed = step(s, { t: 'edit', merc: m.id, field: 'ability', value: 'Moon Cleaver' }).state;
    expect(fighter(answer(renamed, 'Storm Edge')).battle[0]!.name).toBe('Moon Cleaver');
  });
});
