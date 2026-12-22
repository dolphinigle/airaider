// D-1103 point 1185 (the designer: "so whenever you reach a new MAJOR prestige tier it should have a dedicated celebration screen." /
// "the minor ones no need"): a full-screen celebration when the company reaches a new Prestige tier (the ladder's named tiers,
// P.prestige.standings): the new name big, how high it stands, the climb from the last one, the ladder of standings with this one lit, and
// the next one ahead. Shown once a standing (remembered per game seed, as the box reveals are); the first sight of a game records it
// without a show. Display only. Not while the run plays back, a pull or a box reveal is up.
import { useEffect, useState } from 'react';
import type { GameState } from '../engine/types';
import { P, standingOf } from '../engine/index';
import { unseenBoxes, useBoxesSeen } from './BoxReveal';
import { sfx } from './sound';
import './standing.css';

const KEY = 'airaider.v5.standingSeen';
interface Seen { seed: number; index: number }
const read = (): Seen | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Seen | null; } catch { return null; } };
const save = (v: Seen): void => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage off */ } };

export function StandingUp({ s }: { s: GameState }) {
  useBoxesSeen();
  const now = standingOf(s), [seen, setSeen] = useState<Seen | null>(read);
  useEffect(() => { if (!seen || seen.seed !== s.seed) { const v = { seed: s.seed, index: now.index }; save(v); setSeen(v); } }, [s.seed, seen, now.index]);
  const show = !!seen && seen.seed === s.seed && now.index > seen.index && unseenBoxes(s) === 0;
  useEffect(() => { if (show) sfx('prestige'); }, [show]);
  if (!seen || !show) return null;
  const T = P.prestige.standings, was = T[seen.index]?.[1] ?? '', next = T[now.index + 1];
  const close = (): void => { const v = { seed: s.seed, index: now.index }; save(v); setSeen(v); };
  return (
    <div className="su-layer" role="dialog" aria-modal="true" aria-label={`Prestige tier ${now.index + 1}: ${now.name}`} data-testid="standing-up" onKeyDown={e => { if (e.key === 'Escape' || e.key === 'Enter') close(); }}>
      <div className="su-rays" aria-hidden="true" />
      <div className="su-confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
      <div className="su-card">
        <p className="su-kicker">Prestige tier {now.index + 1}!</p>
        <h1 className="su-name" data-testid="standing-name">{now.name}</h1>
        <p className="su-height" data-testid="standing-quests">⚔️ Quests are now Lv {now.index + 1}: harder foes, better pay.</p>{/* D-1103 point 1603 */}
        <p className="su-climb"><s>{was}</s> <span aria-hidden="true">➜</span> <b>{now.name}</b></p>
        <ol className="su-ladder" aria-label="The Prestige tiers">
          {T.map(([, name], i) => <li key={name} className={i < now.index ? 'past' : i === now.index ? 'now' : 'ahead'} title={name}><span className="su-pip" />{i === now.index && <em>{name}</em>}</li>)}
        </ol>
        {next && <p className="su-next">Next: <b>{next[1]}</b></p>}
        <p className="su-next">🎁 A gift comes with the tier's event as the new week opens.</p>
        <button type="button" className="btn go su-go" autoFocus onClick={close} data-testid="standing-close">Onward!</button>
      </div>
    </div>
  );
}
