// Job board (D-0320; ui-language.md; the designer's "Work Yard: Laborer" redundancy and "it feels like a spreadsheet"): the
// buildings with a Job as dense tiles in four foldable sections by kind (buildingKey.kind: 🍲 Needs, 🪵 Goods, ◆ Prestige,
// ⚙ Services). A tile is the step's art, the name, ONE output Gauge from buildingKey (last week filled, this week's projection as the
// ghost, so a worker assigned moves it at once; one scale per section, so the bars compare buildings) ending in its unit icon, then JobSlots in compact mode (round faces with the skill
// level, '+' slots, × to unassign). A need nobody serves this week (unstaffedNeeds, or buildingKey's short) gives the tile a red
// pulsing edge and a ❗ badge with the reason in the tip. The unit tray (D-0700) holds every unit: click a card, then a '+' (or a
// worker, a swap), or drag it there; each drop is the board's own listed choices (jobdrag.ts planDrop, D-0485), a refused one shows
// the engine's reason. A '+' clicked with nothing held opens JobSlots' picker. Standing Jobs; display only.

import { useState, type ReactNode } from 'react';
import type { BuildingState, GameState } from '../../engine/types';
import { buildingKey, type BuildingKey, type BuildingKind } from '../../engine/index';
import { unstaffedNeeds } from '../../engine/base';
import { buildingImg } from '../look';
import { GoodOr } from '../GoodIcon';
import { Badge, Gauge, ScreenHead, num, tip, type Tone } from '../kit';
import { Rest, byPos } from './parts';
import { JobSlots, type SlotHold } from './JobSlots';
import { useTrayDrag } from '../tray/drag';
import type { ScreenProps } from './props';
import './jobs.css';

/** The board's sections, by the building's kind (buildingKey.kind). */
const SECTIONS: { key: string; icon: string; title: string; of: BuildingKind[] }[] = [
  { key: 'need', icon: '🍲', title: 'Needs', of: ['need'] },
  { key: 'goods', icon: '🪵', title: 'Goods', of: ['goods'] },
  { key: 'prestige', icon: '◆', title: 'Prestige', of: ['prestige'] },
  { key: 'service', icon: '⚙', title: 'Services', of: ['service', 'housing', 'none'] },
];
const TONE: Record<BuildingKind, Tone> = { need: 'morale', goods: 'ok', prestige: 'prestige', service: 'gold', housing: 'morale', none: 'plain' };
const FOLD_KEY = 'airaider.v5.jobfold'; // the folded sections (view state only)

function useFolds(): [Set<string>, (k: string) => void] {
  const [fold, setFold] = useState<Set<string>>(() => { try { return new Set(JSON.parse(localStorage.getItem(FOLD_KEY) ?? '[]') as string[]); } catch { return new Set(); } });
  const flip = (k: string) => setFold(f => {
    const n = new Set(f); if (n.has(k)) n.delete(k); else n.add(k);
    try { localStorage.setItem(FOLD_KEY, JSON.stringify([...n])); } catch { /* view state only */ }
    return n;
  });
  return [fold, flip];
}

/** A tile's output pair: this week's projection and last week (a need building's work, else its key number). */
const outOf = (k: BuildingKey): [number, number] => (k.kind === 'need' ? [k.wp, k.lastWp] : [k.value, k.last]);

/** The tile's thumbnail: the step's art, the building's key icon while the file is missing. */
function Thumb({ b, icon }: { b: BuildingState; icon: ReactNode }) {
  const src = buildingImg(b.name, b.tier), [bad, setBad] = useState('');
  return <span className="jt-pic" aria-hidden="true">{bad === src ? <span className="jt-noart">{icon}</span> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />}</span>;
}

/**
 * One building: thumbnail, name, status badges, the output Gauge, its Jobs' slots. `short`: the not-served reason, or null. `scale`:
 * the Gauge's full length, shared by the section's tiles so the bars compare buildings (display only).
 */
function Tile({ s, b, k, cs, send, hold, short, scale }: { s: GameState; b: BuildingState; k: BuildingKey; hold: SlotHold; short: string[] | null; scale: number } & Pick<ScreenProps, 'cs' | 'send'>) {
  const [value, last] = outOf(k);
  const label = <span className="jt-out">{k.kind === 'housing' ? `${k.value}/${k.slots}` : num(value)}<span className="jt-u" aria-hidden="true"><GoodOr good={k.good} icon={k.icon} /></span></span>;
  return (
    <div className={`jt${short ? ' short' : ''}`} data-testid="job-tile" data-building={b.name}>
      <Thumb b={b} icon={<GoodOr good={k.good} icon={k.icon} />} />
      <span className="jt-head">
        <b className="jt-name">{b.name}</b>
        {short && <Badge kind="short" tip={short} />}
        {k.eff != null && <Badge kind="lowEff" tip={['Efficiency', `${Math.round(k.eff * 100)}%`, 'Prestige short or an entry disabled']} />}
        {k.blocked.length > 0 && <Badge kind="warn" tip={['Out of inputs', ...k.blocked.map(x => `${x.icon} ${x.good} needs ${x.icons.join(' ')}`)]} />}
      </span>
      <span className="jt-gauge">
        {k.kind === 'housing'
          ? <Gauge size="sm" tone="morale" value={k.value} max={Math.max(1, k.slots)} label={label} tip={k.tip} />
          : <Gauge size="sm" tone={TONE[k.kind]} value={last} ghost={value} max={scale} label={label} tip={k.tip} />}
      </span>
      <JobSlots s={s} b={b} cs={cs} send={send} compact hold={hold} />
    </div>
  );
}

/** The tray's hold as JobSlots reads it: the held unit, each slot's legal state (tray/drag.tsx's plans), the slot under the pointer. */
function useSlotHold(): SlotHold {
  const d = useTrayDrag();
  const legal = d.plans ? new Map([...d.plans].map(([k, p]) => [k, p ? p.ok : null])) : null;
  return { unit: d.hold?.unit ?? null, legal, over: d.over, drop: d.drop };
}

export function Jobs({ s, cs, send }: ScreenProps) {
  const [fold, flip] = useFolds();
  const hold = useSlotHold();
  const unstaffed = new Map(unstaffedNeeds(s).map(u => [u.building, u.need]));
  const tiles = byPos(s).filter(b => b.jobs.length).map(b => {
    const k = buildingKey(s, b.name), need = unstaffed.get(b.name) ?? k.short;
    const short = need ? [`${need} not served`, unstaffed.has(b.name) ? 'nobody works here this week' : 'short this week'] : null;
    return { b, k, kind: k.kind, short };
  });
  return (
    <section className="screen jboard" data-testid="jobs">
      <ScreenHead title="Jobs" icon="🧰" cs={cs} send={send} />
      {SECTIONS.map(sec => {
        const list = tiles.filter(t => sec.of.includes(t.kind));
        if (!list.length) return null;
        const open = !fold.has(sec.key), shorts = list.filter(t => t.short).length;
        const scale = Math.max(1, ...list.filter(t => t.kind !== 'housing').flatMap(t => outOf(t.k))); // the section's largest fills its bar
        return (
          <div key={sec.key} className="js-sec" data-testid={`job-sec-${sec.key}`}>
            <button type="button" className="js-head" aria-expanded={open} onClick={() => flip(sec.key)} {...tip([sec.title, `${list.length} buildings`, open ? 'Fold' : 'Unfold'])}>
              <span className="js-ic" aria-hidden="true">{sec.icon}</span>{sec.title}
              {shorts > 0 && <Badge kind="short" n={shorts} tip={['Not served', ...list.filter(t => t.short).map(t => t.short![0]!)]} />}
              <span className="js-chev" aria-hidden="true">{open ? '▾' : '▸'}</span>
            </button>
            {open && <div className="jt-grid">{list.map(t => <Tile key={t.b.name} s={s} b={t.b} k={t.k} scale={scale} cs={cs} send={send} hold={hold} short={t.short} />)}</div>}
          </div>
        );
      })}
      <Rest cs={cs} send={send} handled={['assign', 'unassign']} />
    </section>
  );
}
