// Roster (D-0320; the mock's S.roster): every merc and thrall in one table: level and XP, Power, HP, Morale or Terror with
// the level it supports, battle skill, best work skills with stars and levels, standing Job, injuries. Sort by a column (view
// only); a row opens the merc card; level-ups ready show their click.

import { useState } from 'react';
import type { GameState, Merc } from '../../engine/types';
import { isWorkSkill } from '../../engine/data';
import { P, captivesHeld, hungerStatus, maxHp, power, skillLevel, trainedLevel, xpToNext, unitStar } from '../../engine/index';
import { SKILL_ICON, findChoice, r1 } from '../look';
import { ChoiceBtn, Face, SkillChip, Stars } from '../ui';
import { ScreenHead } from './common';
import { jobText } from './Board';
import { Rest } from './parts';
import { WhoIcons } from '../icons';
import type { ScreenProps } from './props';

type Key = 'name' | 'level' | 'power' | 'morale' | 'star';
const KEYS: [Key, string][] = [['level', 'Level'], ['power', 'Power'], ['morale', 'Morale'], ['star', 'Star'], ['name', 'Name']];

/** A merc's best work skills: by star, then trained level (show only). */
export const bestWork = (m: Merc, n = 2): string[] =>
  Object.entries(m.skills).filter(([k]) => isWorkSkill(k)).sort((a, b) => b[1]!.star - a[1]!.star || b[1]!.level - a[1]!.level).slice(0, n).map(([k]) => k);

function Row({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const open = findChoice(cs, 'open', c => c.screen === 'merc' && c.id === m.id), lv = findChoice(cs, 'levelUp', c => c.unit === m.id);
  const away = s.quest.plan.squad.includes(m.id);
  return (
    <tr className={open ? 'click' : ''} onClick={() => open && send(open)}>
      <td><Face m={m} away={away} /></td>
      <td className="who"><b>{m.name}</b> <Stars n={unitStar(m)} />{m.thrall && <span className="chip warn">thrall</span>}{away && <span className="chip gold">away</span>}<div><WhoIcons m={m} /></div></td>
      <td className="num">{m.level}<span className="note small"> · {m.xp}/{xpToNext(m) === Infinity ? '–' : xpToNext(m)}</span></td>
      <td className="num">{m.thrall ? '–' : power(s, m)}</td>
      <td className="num">{m.hp}/{maxHp(m)}{m.wound ? <span className="chip warn" title="D-0451: every Medicine good was out when the squad came home: this HP carries until a week with Medicine in stock"> unhealed</span> : null}</td>
      <td className="num">{r1(m.morale)} <span className="note small">Lv {m.moraleLevel}</span></td>
      <td>{m.battle.map(b => <SkillChip key={b.skill} skill={b.skill} star={m.skills[b.skill]?.star} level={trainedLevel(m, b.skill)} />)}{m.weak.map(w => <span key={`weak:${w.base}`} className="skc" title={`${w.name}: a weak ability on ${w.base}, half power (D-0331)`}>{SKILL_ICON[w.base] ?? '•'} {w.name} <span className="note small">weak · {w.base} {Math.floor(skillLevel(m, w.base))}</span></span>)}</td>
      <td><div className="skrow">{bestWork(m).map(k => <SkillChip key={k} skill={k} star={m.skills[k as keyof typeof m.skills]?.star} level={trainedLevel(m, k as Parameters<typeof trainedLevel>[1])} />)}</div></td>
      <td className="note">{jobText(s, m.id)}</td>
      <td>{m.injuries.length ? <span className="chip warn" title={m.injuries.map(i => i.name).join(', ')}>✚ {m.injuries.length}/3</span> : null}{hungerStatus(m).map(h => <span key={h.need} className="chip warn" title={h.text}>{h.need === 'Food' ? '🍽' : '💧'} {h.leaving ? 'leaving' : h.need === 'Food' ? 'hungry' : 'thirsty'} {h.streak}/{P.food.leaveAt}</span>)}</td>
      <td onClick={e => e.stopPropagation()}>{lv && <ChoiceBtn c={lv} send={send} kind="small go">⤒ Lv {m.level + 1}</ChoiceBtn>}</td>
    </tr>
  );
}

export function Roster({ s, cs, send }: ScreenProps) {
  const [key, setKey] = useState<Key>('level');
  const val = (m: Merc): number | string => (key === 'name' ? m.name : key === 'level' ? m.level * 1000 + m.xp : key === 'power' ? (m.thrall ? -1 : power(s, m)) : key === 'morale' ? m.morale : unitStar(m));
  const sort = (xs: Merc[]): Merc[] => [...xs].sort((a, b) => { const x = val(a), y = val(b); return typeof x === 'string' ? x.localeCompare(String(y)) : (y as number) - x; });
  const head = <tr><th /><th>Who</th><th>Lv · XP</th><th>Power</th><th>HP</th><th>Morale</th><th>Battle</th><th>Best skills</th><th>Job</th><th /><th /></tr>;
  return (
    <section className="screen">
      <ScreenHead title="Roster" crumb={`Base › Roster · ${s.roster.mercs.length} mercs${s.roster.thralls.length ? `, ${s.roster.thralls.length} thralls` : ''}`} cs={cs} send={send}
        right={<span className="seg" aria-label="Sort by">{KEYS.map(([k, l]) => <button key={k} type="button" aria-pressed={key === k} onClick={() => setKey(k)}>{l}</button>)}</span>} />
      <div className="scroll"><table className="tbl">
        <thead>{head}</thead>
        <tbody>{sort(s.roster.mercs).map(m => <Row key={m.id} s={s} m={m} cs={cs} send={send} />)}</tbody>
      </table></div>
      {s.roster.thralls.length > 0 && (
        <>
          <h3>Thralls</h3>
          <div className="scroll"><table className="tbl">
            <thead><tr><th /><th>Who</th><th>Lv · XP</th><th>Power</th><th>HP</th><th>Terror</th><th>Battle</th><th>Best skills</th><th>Job</th><th /><th /></tr></thead>
            <tbody>{sort(s.roster.thralls).map(m => <Row key={m.id} s={s} m={m} cs={cs} send={send} />)}</tbody>
          </table></div>
        </>
      )}
      {captivesHeld(s) && <p className="note">🔒 {captivesHeld(s)}</p>}
      {s.roster.fallen.length > 0 && <p className="note">Gone: {s.roster.fallen.map(f => `${f.name} (${f.cause === 'injury' ? 'died' : f.cause === 'hunger' ? 'left: Food short' : f.cause === 'thirst' ? 'left: Drink short' : 'dismissed'}, week ${f.week})`).join(' · ')}</p>}
      <Rest cs={cs} send={send} handled={['open', 'levelUp']} />
    </section>
  );
}
