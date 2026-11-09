// Gauge, Ring, Pips (ui-language.md section 3): a bar with one number, a target tick and a projected ghost; a round odds dial;
// dots for a count with a cap. Display only: value, max, target and ghost come from state or an engine read (levelGate, prestigeBar …).

import type { ReactNode } from 'react';
import { tip } from './tip';
import type { Size, Tone } from './chips';
import { num } from './chips';
import './kit.css';

const pct = (v: number, max: number): number => (max > 0 ? Math.max(0, Math.min(100, (100 * v) / max)) : 0);

/** One stacked part of a Gauge: Prestige in use (hatched) and free (bright). */
export interface GaugeSegment { n: number; hatch?: boolean; tone?: Tone; tip?: string[] }
/** The tick a Gauge reaches for (the Morale a level needs, the next Prestige rung) with an optional flag icon. */
export type GaugeTarget = number | { at: number; icon?: string };

export interface GaugeProps {
  value: number;
  max: number;
  target?: GaugeTarget;
  ghost?: number;            // the projected value: a hatched extension when higher, a red-hatched cut when lower
  segments?: GaugeSegment[]; // stacked parts in place of the one fill
  tone?: Tone;
  label?: ReactNode;         // the one number at the bar's end, as the engine formats it
  size?: Size;               // 6 / 8 / 12 px tall
  onDark?: boolean;          // the -l fills and the dark track (an `.on-dark` parent does the same)
  tip?: (string | false | null | undefined)[];
}

/** A horizontal bar with one number: Morale toward the next level, Prestige, XP, HP, stock against its target, a need's score. */
export function Gauge({ value, max, target, ghost, segments, tone = 'gold', label, size = 'md', onDark, tip: t }: GaugeProps) {
  const v = pct(value, max);
  const g = ghost != null && Math.abs(ghost - value) > 1e-9 ? pct(ghost, max) : null;
  const tg = target == null ? null : typeof target === 'number' ? { at: target, icon: undefined } : target;
  const flag = !!tg?.icon;
  let x = 0;
  return (
    <span className={`k-gauge ${size} t-${tone}${onDark ? ' k-dark' : ''}${flag ? ' flagged' : ''}`} role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} {...tip(t)}>
      <span className="k-track">
        <span className="k-bar">
          {segments
            ? segments.map((sg, i) => {
              const w = pct(sg.n, max), left = x; x += w;
              return <span key={i} className={`k-fill${sg.hatch ? ' hatch' : ''}${sg.tone ? ` t-${sg.tone}` : ''}`} style={{ left: `${left}%`, width: `${w}%` }} />;
            })
            : <span className="k-fill" style={{ left: 0, width: `${v}%` }} />}
          {g != null && (g > v
            ? <span className="k-ghost up" style={{ left: `${v}%`, width: `${g - v}%` }} />
            : <span className="k-ghost down" style={{ left: `${g}%`, width: `${v - g}%` }} />)}
        </span>
        {tg && <span className="k-tick" style={{ left: `${pct(tg.at, max)}%` }}>{tg.icon && <span className="k-flag" aria-hidden="true">{tg.icon}</span>}</span>}
      </span>
      {label != null && <span className="k-glabel">{label}</span>}
    </span>
  );
}

/** The display bands of an auto-toned Ring: green from 70, amber 40 to 69, red under 40 (display only, no rule). */
export const ringTone = (p: number): Tone => (p >= 70 ? 'ok' : p >= 40 ? 'warn' : 'bad');

/** A round dial with its % centred in mono bold: quest win chance, check odds, the rest-of-quest chance. */
export function Ring({ pct: p, tone = 'auto', size = 'md', label, tip: t }: { pct: number; tone?: Tone | 'auto'; size?: Size; label?: ReactNode; tip?: (string | false | null | undefined)[] }) {
  const v = Math.max(0, Math.min(100, p)), r = 16, c = 2 * Math.PI * r;
  const tn = tone === 'auto' ? ringTone(v) : tone;
  return (
    <span className={`k-ring ${size} t-${tn}`} role="img" {...tip(t ?? [`${Math.round(v)}%`])}>
      <span className="k-dial">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle className="k-rtrack" cx="20" cy="20" r={r} />
          <circle className="k-rfill" cx="20" cy="20" r={r} strokeDasharray={`${(c * v) / 100} ${c}`} transform="rotate(-90 20 20)" />
          <circle className="k-redge" cx="20" cy="20" r={r + 2.5} />
        </svg>
        <span className="k-pct">{Math.round(v)}%</span>
      </span>
      {label != null && <span className="k-rlabel">{label}</span>}
    </span>
  );
}

const PIP_CAP = 8, PIP_SHOW = 5;
/** Dots for a count with a cap: slots filled, the leave danger, building steps (●●○○ in place of "Tier 2"), pens. More than
 * 8 collapse to five dots and the rest as a number (`●●●●● +4`), the whole count in the tip. */
export function Pips({ n, max, icon, tone = 'plain', tip: t }: { n: number; max: number; icon?: string; tone?: Tone; tip?: (string | false | null | undefined)[] }) {
  const have = Math.max(0, Math.min(n, max));
  const lines = t ?? [`${num(have)} of ${num(max)}`];
  const dot = (on: boolean, k: number) => icon
    ? <span key={k} className={`k-pip ic${on ? ' on' : ''}`}>{icon}</span>
    : <span key={k} className={`k-pip${on ? ' on' : ''}`} />;
  if (max <= PIP_CAP) return <span className={`k-pips t-${tone}`} role="img" {...tip(lines)}>{Array.from({ length: max }, (_, k) => dot(k < have, k))}</span>;
  const shown = Math.min(have, PIP_SHOW);
  return (
    <span className={`k-pips t-${tone}`} role="img" {...tip(lines)}>
      {Array.from({ length: Math.max(shown, Math.min(PIP_SHOW, max)) }, (_, k) => dot(k < shown, k))}
      {have > PIP_SHOW && <span className="k-more">+{num(have - PIP_SHOW)}</span>}
      <span className="k-of">/{num(max)}</span>
    </span>
  );
}
