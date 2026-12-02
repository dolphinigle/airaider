// The Jobs screen (D-1198, E-0427 v6; D-1103 point 917, the designer: "job layer: build it too", "it should cover both job layer and new
// job screen"): the board. Every building with a Job is its card (jobs/JobCard.tsx: the room under a dark wash, name and tier, the
// skill, one number, the goods, the faces in seats), grouped by function (Gathering, Crafting, Needs, Prestige, Company, Thralls; a
// small group shares a row), the board scrolling down and zooming 5 to 8 cards across (− and +, kept in the browser). The company list
// on the right (the tray) turns into the jobs panel (jobs/JobsSide.tsx) for a held unit or a picked building. Full screen; the stock
// panel and the company float (D-1103 point 913). Every move is the existing assign / unassign drops (tray/drag.tsx, jobdrag.ts).

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ScreenHead, tip } from '../kit';
import { Rest, byPos } from './parts';
import { useTrayDrag } from '../tray/drag';
import { JobCard } from '../jobs/JobCard';
import { GROUPS, fitsOf, groupOf, keyOf } from '../jobs/model';
import { clearPick, openJobsView } from '../jobs/pick';
import type { ScreenProps } from './props';
import '../jobs/jobs.css';

const ZOOM_KEY = 'airaider.v5.jobzoom', GAP = 8;
/** E-0427 v6's sizes at 5..8 across, for its 286..176 px cards: [card w, seat, name, number, label, good, skill]; scaled to the card here. */
const SIZES: Record<number, number[]> = { 5: [286, 62, 22, 32, 15, 38, 46], 6: [237, 58, 20, 28, 14.5, 32, 40], 7: [202, 52, 18, 24, 14, 26, 34], 8: [176, 46, 15.5, 20, 13, 21, 28] };
const readZoom = (): number => { try { const n = Number(localStorage.getItem(ZOOM_KEY)); return n >= 5 && n <= 8 ? n : 7; } catch { return 7; } };

/** The card sizes for `n` across a board `w` wide (CSS variables on the board). */
export function cardVars(n: number, w: number): CSSProperties {
  const z = SIZES[n]!, cw = Math.max(150, (w - (n - 1) * GAP) / n), r = cw / z[0]!;
  const px = (i: number, min: number): string => `${Math.max(min, z[i]! * Math.min(1.15, r))}px`;
  return { ['--cw' as string]: `${cw}px`, ['--ch' as string]: `${cw * 0.9}px`, ['--seat' as string]: px(1, 40), ['--namef' as string]: px(2, 14), ['--numf' as string]: px(3, 18), ['--labf' as string]: px(4, 13), ['--good' as string]: px(5, 20), ['--skb' as string]: px(6, 26) };
}

export function Jobs({ s, cs, send }: ScreenProps) {
  useEffect(() => openJobsView(), []);
  useEffect(() => { const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') clearPick(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const d = useTrayDrag();
  const [zoom, setZoomS] = useState(readZoom);
  const setZoom = (n: number): void => { const z = Math.max(5, Math.min(8, n)); setZoomS(z); try { localStorage.setItem(ZOOM_KEY, String(z)); } catch { /* view state only */ } };
  const board = useRef<HTMLDivElement | null>(null), [w, setW] = useState(1200);
  // the floating panels (D-1103 point 913) stay within the board's height
  useEffect(() => { const el = board.current; if (el) document.documentElement.style.setProperty('--stage-h', `${el.getBoundingClientRect().bottom - (el.parentElement?.getBoundingClientRect().top ?? 0)}px`); return () => { document.documentElement.style.removeProperty('--stage-h'); }; }, [w]);
  useEffect(() => {
    const el = board.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const inner = (): number => { const c = getComputedStyle(el); return el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 2; }; // less its padding (the floating panels' room)
    const ro = new ResizeObserver(() => setW(inner()));
    ro.observe(el); setW(inner());
    return () => ro.disconnect();
  }, []);
  const cards = useMemo(() => byPos(s).filter(b => b.jobs.length).map(b => ({ b, g: groupOf(b.name, keyOf(s, b.name)) })), [s]);
  const held = d.mode?.kind === 'job' && d.hold ? d.hold.unit : null;
  const fits = useMemo(() => (held ? fitsOf(s, d.plans, held) : []), [s, d.plans, held]);
  const fit = new Map(fits.map(f => [f.building, f])), best = fits[0] && fits[0].gain > 0 ? fits[0].building : null;
  const zoomer = (
    <span className="jb-zoom" data-testid="jobs-zoom">
      <button type="button" className="btn small" data-testid="jobs-zout" disabled={zoom >= 8} onClick={() => setZoom(zoom + 1)} {...tip(['Smaller cards', 'more across'])}>−</button>
      <b>{zoom} across</b>
      <button type="button" className="btn small" data-testid="jobs-zin" disabled={zoom <= 5} onClick={() => setZoom(zoom - 1)} {...tip(['Bigger cards', 'fewer across'])}>+</button>
    </span>
  );
  return (
    <section className="screen jobs2" data-testid="jobs">
      <ScreenHead title="Jobs" icon="🧰" cs={cs} send={send} right={zoomer} />
      <div className="jb-board" ref={board} style={cardVars(zoom, w)} data-across={zoom}>
        {GROUPS.map(g => {
          const list = cards.filter(c => c.g === g.key);
          if (!list.length) return null;
          return (
            <div key={g.key} className="jb-grp" data-testid={`job-grp-${g.key}`} style={{ ['--n' as string]: Math.min(list.length, zoom) }}>
              <h5>{g.title}{g.sub && <span>{g.sub}</span>}</h5>
              <div className="jb-tiles">{list.map(c => <JobCard key={c.b.name} s={s} b={c.b} look="board" fit={fit.get(c.b.name)} best={best === c.b.name} />)}</div>
            </div>
          );
        })}
        <div className="jb-rest"><Rest cs={cs} send={send} handled={['assign', 'unassign']} /></div>
      </div>
    </section>
  );
}
