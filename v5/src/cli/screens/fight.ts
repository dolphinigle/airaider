// Text views of the fight module (fight agent's file): lines added under other systems' screens, since the fight has no
// screen of its own (its hits print as events). Board: each quest's odds for the planned (or strongest) squad. Run: the
// next fight's foes and odds. Merc card: the combat sheet (abilities with hit, cooldown, type, mods). Reads engine helpers only.

import type { GameState, Merc } from '../../engine/types';
import { estimateQuest, fightMerc, gateChance, maxHp, nextFight, oddsText, power, restOfRun, resting, worthOf } from '../../engine/index';
import { r1, unitName, type Render } from './common';

const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** The squad an estimate is for: the plan's when it is for this quest, else the strongest fighters by Power. */
function squadFor(s: GameState, questId: string, size: number): string[] {
  const plan = s.quest.plan;
  if (plan.quest === questId && plan.squad.length) return plan.squad;
  // a merc resting as a Patient is not a default pick (E-0039 playtest r3/r4: the board's odds counted the bench)
  return [...s.roster.mercs].filter(m => !resting(s, m.id)).sort((a, b) => power(s, b) - power(s, a)).slice(0, size).map(m => m.id);
}

/** One merc's combat sheet (combat.md: abilities, hit = %/s × cooldown × base damage, dodge, guard, crit). */
export function combatSheet(s: GameState, m: Merc): string[] {
  if (m.captive) return [];
  const fm = fightMerc(s, m, maxHp(m));
  const out = [`Combat: Power ${power(s, m)} · HP ${maxHp(m)} · dodge ${pct(fm.dodge)} · damage taken ${pct(fm.damageTaken)} · crit ${pct(fm.crit)}`];
  if (!fm.abilities.length) out.push('  no ability: stands idle in a fight (takes hits in front)');
  for (const a of fm.abilities) {
    const mods = a.mods.map(x => (x.mod === 'to' ? `to ${x.type}` : x.mod)).join(', ');
    out.push(`  ${a.name} (${a.weak ? 'weak, half power, on ' : ''}${a.skill} Lv ${r1(a.level)}, ${a.damageType}): hit ${Math.round(a.hit)} every ${r1(a.cooldown)}s · worth ${r1(worthOf(a.id))}%/s${mods ? ` · mods: ${mods}` : ''}`);
  }
  return out;
}

export const FIGHT_EXTRAS: Partial<Record<GameState['screen']['name'], Render>> = {
  board: s => s.quest.board.map((q, i) => {
    const squad = squadFor(s, q.id, q.size), e = estimateQuest(s, q, squad), gate = gateChance(s, q, squad);
    const ends = gate < 1 ? ` · passes the checks that end it ${pct(gate)}` : '';
    return `Odds Q${i + 1} (${squad.map(id => unitName(s, id)).join(', ') || 'nobody'}): ${e.note}${ends}; per fight ${e.fights.map(f => `${oddsText(f)} ${f.note}`).join(' · ')}`;
  }),
  run: s => {
    const f = nextFight(s);
    if (!f) { const r = restOfRun(s); return r ? [`  the rest of the quest: ${r.note}`] : []; } // a check is next (E-0043 playtest r9)
    const e = f.estimate;
    return [
      `Next fight (node ${f.node + 1}): ${f.foes.map(x => `${x.name}${x.boss ? ' (boss)' : ''} ${x.hp} HP, hits ${x.hit} every ${x.timer}s`).join(' · ')}`,
      `  odds ${oddsText(e)} (${e.note}) · about ${e.seconds}s · costs about ${e.hpLost} HP · the rest of the quest: ${f.rest.note}`,
      `  (command \`retreat <second>\`: this fight plays up to that second, then the squad leaves, D-0326)`,
    ];
  },
  merc: s => {
    const m = s.roster.mercs.find(x => x.id === s.screen.id);
    return m ? combatSheet(s, m) : [];
  },
};
