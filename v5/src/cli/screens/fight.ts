// Text views of the fight module (fight agent's file): lines added under other systems' screens, since the fight has no
// screen of its own (its hits print as events). Board: each quest's odds for the planned (or strongest) squad. Run: the
// next fight's foes and odds. Merc card: the combat sheet (abilities with hit, cooldown, type, mods). Reads engine helpers only.

import type { GameState, Merc } from '../../engine/types';
import { estimateQuest, fightMerc, gateChance, maxHp, nextFight, oddsText, power, restClear, shownSquad, worthOf } from '../../engine/index';
import { r1, unitName, type Render } from './common';

const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** One merc's combat sheet (combat.md: abilities, hit = %/s × cooldown × base damage, dodge, guard, crit). */
export function combatSheet(s: GameState, m: Merc): string[] {
  if (m.thrall) return [];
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
    const squad = shownSquad(s, q), e = estimateQuest(s, q, squad), gate = gateChance(s, q, squad);
    const ends = gate < 1 ? ` · passes the checks that end it ${pct(gate)}` : '';
    return `Odds Q${i + 1} (${squad.map(id => unitName(s, id)).join(', ') || 'nobody'}): ${e.note}${ends}; per fight ${e.fights.map(f => `${oddsText(f)} ${f.note}`).join(' · ')}`;
  }),
  run: s => {
    const f = nextFight(s);
    // the GUI Ring's main number (restClear): the fights left times the checks after the next node that end the quest
    const rc = f ? restClear(s, f.rest) : restClear(s);
    const clear = rc.clear == null ? '' : ` · ${rc.check ? 'then ' : ''}clear the rest: ${pct(rc.clear)}${rc.gate < 1 ? ` (the checks ahead that end it pass ${pct(rc.gate)})` : ''}`;
    if (!f) { // a check is next (E-0043 playtest r9)
      const line = `${rc.rest ? `the rest of the quest: ${rc.rest.note}` : ''}${clear}`.replace(/^ · /, '');
      return line ? [`  ${line}`] : [];
    }
    const e = f.estimate;
    return [
      `Next fight (node ${f.node + 1}): ${f.foes.map(x => `${x.name}${x.boss ? ' (boss)' : ''} ${x.hp} HP, hits ${x.hit} every ${x.timer}s`).join(' · ')}`,
      `  odds ${oddsText(e)} (${e.note}) · about ${e.seconds}s · costs about ${e.hpLost} HP · the rest of the quest: ${f.rest.note}${clear}`,
      `  (command \`retreat <second>\`: this fight plays up to that second, then the squad leaves, D-0326)`,
    ];
  },
  merc: s => {
    const m = s.roster.mercs.find(x => x.id === s.screen.id);
    return m ? combatSheet(s, m) : [];
  },
};
