// D-1099 points 1, 3, 8 (the designer: "lootboxes should be IMMEDIATLEY OPENED whenever you get them with a cute gacha animation (like
// level up)"; "it rolls a legendary 4.5* recruit ticket. then it should play a five star animation"): the lootbox reveal. Each box opened
// this week (s.opened, the engine's) shows once, in order, on the reward popup (RewardPopup): the box shakes, bursts open, and its things
// pop out one by one, each with its rarity chip; the glow and the row of stars scale with the best thing's rarity word (revealStars:
// Common 1 .. Legendary 5, Mythic 6). About a second; "Skip" shows everything at once, then "Nice!" closes. Display only: the engine
// opened the box and gave its contents already. Not shown while the run plays back (the run's boxes reveal on the Reward screen).

import { useEffect, useState } from 'react';
import type { Drop, GameState, Lootbox } from '../engine/types';
import { LOOT_RARITY, RARITY_COLOR, dropWords, itemText, revealStars, ticketShown } from '../engine/index';
import { RewardPopup } from './RewardPopup';
import { GoodIcon } from './GoodIcon';
import { KIND_ICON } from './look';
import { starNum } from './icons';
import './box-reveal.css';

const SEEN_KEY = 'airaider.v5.boxesSeen';
interface Seen { seed: number; week: number; n: number }
let seenMem: Seen | null = null;
function readSeen(): Seen | null {
  if (seenMem) return seenMem;
  try { const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? 'null') as Seen | null; if (v && typeof v.n === 'number') seenMem = v; } catch { /* storage off */ }
  return seenMem;
}
function saveSeen(v: Seen): void {
  seenMem = v;
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(v)); } catch { /* storage off: the module copy holds it for the session */ }
  window.dispatchEvent(new Event('airaider-boxes-seen'));
}
/** How many of this week's boxes were revealed already. */
const seenCount = (s: GameState): number => { const v = readSeen(); return v && v.seed === s.seed && v.week === s.week ? v.n : 0; };
/** Boxes opened this week and not yet revealed (the report's popups wait for them). */
export const unseenBoxes = (s: GameState): number => Math.max(0, (s.opened?.length ?? 0) - seenCount(s));
/** Re-render when a reveal is closed (the report's popups wait on unseenBoxes). */
export function useBoxesSeen(): void {
  const [, tick] = useState(0);
  useEffect(() => { const f = (): void => tick(x => x + 1); window.addEventListener('airaider-boxes-seen', f); return () => window.removeEventListener('airaider-boxes-seen', f); }, []);
}

const reduced = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** One thing out of the box: its picture, its words, its rarity chip; the tip says what it is. */
function Thing({ d, i }: { d: Drop; i: number }) {
  const word = LOOT_RARITY[d.tier] ?? 'Common', color = RARITY_COLOR[d.tier] ?? 'grey';
  const pic = d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'ticket' ? (KIND_ICON[d.ticket.kind] ?? '❔') : d.kind === 'item' ? '🧪' : '🎁';
  const what = d.kind === 'ticket' ? ticketShown(d.ticket) : d.kind === 'item' ? itemText(d.item) : d.kind === 'goods' ? 'goods, to the stock' : '';
  return (
    <li className={`bxr-thing rc-${color}`} style={{ animationDelay: `${0.75 + i * 0.22}s` }} data-testid="box-thing" data-tier={d.tier}>
      <span className="bxr-tpic" aria-hidden="true">{pic}</span>
      <span className="bxr-tname">{dropWords(d)}</span>
      <span className={`rar rar-${color}`}>{word}</span>
      {what && <span className="bxr-twhat">{what}</span>}
    </li>
  );
}

/** The reveal of one box. */
function Reveal({ b, onClose }: { b: Lootbox; onClose: () => void }) {
  const [done, setDone] = useState(reduced());
  const n = revealStars(b.best), color = RARITY_COLOR[b.best] ?? 'grey', word = LOOT_RARITY[b.best] ?? 'Common';
  useEffect(() => { const t = setTimeout(() => setDone(true), 900 + b.contents.length * 220); return () => clearTimeout(t); }, [b]);
  return (
    <RewardPopup open onClose={onClose} onButton={done ? onClose : () => setDone(true)} button={done ? 'Nice!' : 'Skip ▸'} loud={n >= 4} sound={n >= 4 ? 'levelUp' : 'success'} testid="box-reveal"
      title={`${starNum(b.star)} lootbox`} headline={<span className={`bxr-head rc-${color}`} data-testid="box-best">best find: {word}</span>}
      art={<span className={`bxr-art rc-${color} t${n}${done ? ' done' : ''}`} aria-hidden="true"><span className="bxr-glow" /><span className="bxr-box">🎁</span></span>}>
      <p className={`bxr-stars rc-${color}`} data-testid="box-stars" aria-label={`${n} star reveal`}>{'★'.repeat(n)}</p>
      <ul className={`bxr-things${done ? ' done' : ''}`} data-testid="box-things">
        {b.contents.map((d, i) => <Thing key={i} d={d} i={i} />)}
        {b.gold > 0 && <li className="bxr-thing rc-grey" style={{ animationDelay: `${0.75 + b.contents.length * 0.22}s` }} data-testid="box-gold"><span className="bxr-tpic" aria-hidden="true">🪙</span><span className="bxr-tname">{b.gold} gold</span></li>}
      </ul>
      <p className="rwp-line">{`Worth ${b.worth} gold. Everything inside is yours already.`}</p>
    </RewardPopup>
  );
}

/** Every box opened this week and not yet revealed, one at a time (the shell mounts it on every screen but the run). */
export function BoxReveals({ s }: { s: GameState }) {
  useBoxesSeen();
  const i = seenCount(s), b = s.opened?.[i];
  if (!b) return null;
  return <Reveal key={`${s.seed}:${s.week}:${i}`} b={b} onClose={() => saveSeen({ seed: s.seed, week: s.week, n: i + 1 })} />;
}
