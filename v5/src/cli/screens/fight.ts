// Text views of the fight module (fight agent's file): lines added under other systems' screens, since the fight has no
// screen of its own (its hits print as events). Board: each quest's odds for the planned (or strongest) squad. Run: the
// next fight's foes and odds. Merc card: the combat sheet (the one attack's hit, cooldown, type). Reads engine helpers only.

import type { GameState, Merc, Quest } from '../../engine/types';
import { estimateQuest, fightMerc, fighterView, gateChance, matchups, maxHp, nextFight, oddsText, packOf, power, restClear, shownSquad } from '../../engine/index';
import { r1, unitName, type Render } from './common';

const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** One merc's combat sheet (combat.md: its one attack: hit, cooldown, type; dodge, damage taken, crit). */
export function combatSheet(s: GameState, m: Merc): string[] {
  if (m.thrall) return [];
  const f = fighterView(s, m);
  return [`Combat: Power ${power(s, m)} · HP ${maxHp(m)} · ${f.cls} on ${f.skill} Lv ${r1(f.level)} · hit ${Math.round(f.hit)} ${f.type} every ${r1(f.cooldown)}s · dodge ${pct(f.dodge)} · damage taken ${pct(f.damageTaken)} · crit ${pct(f.crit)}`];
}

/** D-0561 item 9: a merc's matchup chips on a quest, as text: "+ Swarm: hits every foe", "− Thorns: touches: hurt by thorns". */
export const chipText = (s: GameState, m: Merc, q: Quest): string =>
  matchups(fightMerc(s, m, maxHp(m)), q).map(c => `${c.good ? '+' : '−'} ${c.trait}: ${c.why}`).join(' · ');

export const FIGHT_EXTRAS: Partial<Record<GameState['screen']['name'], Render>> = {
  board: s => s.quest.board.map((q, i) => {
    // D-0993: the ring counts the pack (the plan's items on this quest), and the empty pack beside it
    const squad = shownSquad(s, q), items = packOf(s, q), e = estimateQuest(s, q, squad, undefined, items), gate = gateChance(s, q, squad);
    const ends = gate < 1 ? ` · passes the checks that end it ${pct(gate)}` : '';
    const empty = items && Object.keys(items).length ? ` (packed; ${pct(estimateQuest(s, q, squad).win)} with nothing packed)` : '';
    return `Odds Q${i + 1} (${squad.map(id => unitName(s, id)).join(', ') || 'nobody'}): ${e.note}${empty}${ends}; per fight ${e.fights.map(f => `${oddsText(f)} ${f.note}`).join(' · ')}`;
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
    ];
  },
  merc: s => {
    const m = s.roster.mercs.find(x => x.id === s.screen.id);
    return m ? combatSheet(s, m) : [];
  },
};
