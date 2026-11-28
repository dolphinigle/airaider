// Chip, Cost, Delta (ui-language.md section 3): an icon and a mono number; a cost as a row of chips; `now → next` with a count-up.
// Display only: every number comes from state, a choice's preview or an engine read helper (costView makes the CostItems).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { moraleArrow } from '../../engine/index';
import { tip } from './tip';
import { GoodIcon } from '../GoodIcon';
import './kit.css';

/** A status or resource tone. Resource hues read the tokens' fill (the `-l` fill on a dark surface). */
export type Tone = 'plain' | 'ok' | 'warn' | 'bad' | 'gold' | 'prestige' | 'morale' | 'terror' | 'hp' | 'hpFoe' | 'xp';
export type Size = 'sm' | 'md' | 'lg';

/** A number as the engine formats it: whole numbers plain, else one decimal (util's `tenths` style); negatives with a real minus. */
export function num(n: number): string {
  const r = Math.round(n * 10) / 10;
  const s = Number.isInteger(r) ? String(Math.abs(r)) : Math.abs(r).toFixed(1);
  return r < 0 ? `−${s}` : s;
}
/** A signed change: `▲3.5`, `▼1.3`. */
export const signed = (d: number): string => `${d > 0 ? '▲' : d < 0 ? '▼' : ''}${num(Math.abs(d))}`;

const reducedMotion = (): boolean => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
const COUNT_MS = 400; // --m-slow

/** A number that counts up to each new value over --m-slow and floats the change (`+15`) up and out; at once under reduced motion. */
export function useCountUp(to: number): { shown: number; float: { d: number; key: number } | null } {
  const [shown, setShown] = useState(to);
  const [float, setFloat] = useState<{ d: number; key: number } | null>(null);
  const prev = useRef(to);
  useEffect(() => {
    const from = prev.current;
    prev.current = to;
    if (from === to) { setShown(to); return; }
    if (reducedMotion()) { setShown(to); setFloat(null); return; }
    setFloat({ d: to - from, key: Date.now() });
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / COUNT_MS), e = 1 - (1 - k) ** 3;
      setShown(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const out = window.setTimeout(() => setFloat(null), COUNT_MS * 2.5);
    return () => { cancelAnimationFrame(raf); clearTimeout(out); setShown(to); };
  }, [to]);
  return { shown, float };
}

/** A number that counts up when it changes, with the floating change. Whole targets count in whole steps. */
export function CountUp({ n, float = true }: { n: number; float?: boolean }) {
  const { shown, float: f } = useCountUp(n);
  const v = Number.isInteger(Math.round(n * 10) / 10) ? Math.round(shown) : shown;
  return <span className="k-count">{num(v)}{float && f && <span key={f.key} className={`k-float ${f.d > 0 ? 'up' : 'down'}`} aria-hidden="true">{f.d > 0 ? '+' : '−'}{num(Math.abs(f.d))}</span>}</span>;
}

export interface ChipProps {
  icon?: ReactNode;
  n?: number | string | ReactNode; // a number (formatted here: one decimal at most), an engine-formatted string or a MoraleArrow
  text?: string;            // a short word after the number, when the icon cannot say it
  delta?: number;           // a signed change: ▲ in --ok, ▼ in --bad
  tone?: Tone;
  short?: boolean;          // the number and the edge in --bad
  size?: Size;
  tip?: (string | false | null | undefined)[]; // the name first (the chip shows no name)
  onClick?: () => void;
}
/** The resource, effect and output chip: a pill with an icon and a mono number; its name in the tip. */
export function Chip({ icon, n, text, delta, tone = 'plain', short, size = 'md', tip: t, onClick }: ChipProps) {
  const cls = `k-chip ${size} t-${short ? 'bad' : tone}${short ? ' short' : ''}${onClick ? ' click' : ''}`;
  const body = <>
    {icon != null && icon !== '' && <span className="k-ic" aria-hidden="true">{icon}</span>}
    {n != null && <span className="k-n">{typeof n === 'number' ? num(n) : n}</span>}
    {text && <span className="k-tx">{text}</span>}
    {delta != null && delta !== 0 && <span className={`k-d ${delta > 0 ? 'up' : 'down'}`}>{signed(delta)}</span>}
  </>;
  return onClick
    ? <button type="button" className={cls} onClick={onClick} {...tip(t)}>{body}</button>
    : <span className={cls} role={t?.some(Boolean) ? 'img' : undefined} {...tip(t)}>{body}</span>;
}

/** One cost line as the engine's `costView(s, cost)` returns it (week/views.ts); the reads stage's helper returns this shape. */
export interface CostItem { kind: 'gold' | 'prestige' | 'goods' | 'seed'; icons: string[]; goods?: string[]; need: number; have: number; short: boolean; tip: string[] }

/** A cost as a row of Chips, never a sentence: each item red when short, "have 2 · short 4" in its tip (the engine's lines). A good is
 *  drawn as its one picture (GoodIcon, D-1103 point 632); the emoji only as its missing file's fallback. */
export function Cost({ items, size = 'md' }: { items: readonly CostItem[]; size?: Size }) {
  if (!items.length) return null;
  const ic = (it: CostItem, k: number): ReactNode => (it.goods?.[k] ? <GoodIcon good={it.goods[k]!} /> : it.icons[k]);
  return <span className="k-cost">{items.map((it, i) => (
    <Chip key={`${it.kind}${i}`} size={size} short={it.short} n={it.need} tip={it.tip}
      icon={it.icons.length > 1 ? <span className="k-icons">{it.icons.map((_, k) => <span key={k}>{ic(it, k)}</span>)}</span> : ic(it, 0)} />
  ))}</span>;
}

/** `889 → 904`: the arrow in --ok (up) or --bad (down); the new value counts up when it changes on screen, with a floating change. */
export function Delta({ from, to, unit }: { from: number; to: number; unit?: ReactNode }) {
  const dir = to > from + 1e-9 ? 'up' : to < from - 1e-9 ? 'down' : 'same';
  return (
    <span className={`k-delta ${dir}`}>
      <span className="k-from">{num(from)}</span>
      <span className="k-arr" aria-label={dir === 'up' ? 'rises to' : dir === 'down' ? 'falls to' : 'stays'}>→</span>
      <span className="k-to"><CountUp n={to} /></span>
      {unit != null && <span className="k-unit">{unit}</span>}
    </span>
  );
}

/** D-0542: a unit's Morale (Terror) as Prestige's 'held → after': `4.2 → 5.1`, the after value in --ok (rises) or --bad (falls); one
 * number when the two match at one decimal. The parts are the engine's moraleArrow, which the text UI prints too. */
export function MoraleArrow({ now, after }: { now: number; after: number }) {
  const p = moraleArrow(now, after);
  if (p.after == null) return <span className="k-marr same" data-testid="morale-arrow">{num(p.now)}</span>;
  return (
    <span className={`k-marr ${p.dir}`} data-testid="morale-arrow" aria-label={`${num(p.now)}, ${p.dir === 'up' ? 'rises' : 'falls'} to ${num(p.after)} after this week`}>
      {num(p.now)}<span className="k-marr-a" aria-hidden="true"> → </span><span className="k-marr-to">{num(p.after)}</span>
    </span>
  );
}
