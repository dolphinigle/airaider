// D-1099 points 1, 8, 28 (the designer: "lootbox opening should be like ticket reveal, i.e., show the start first, then the findings, with
// appropriate flair depending on the rarity"): the lootbox reveal, on the ticket pull's stage (pull.tsx, pull.css). Each box opened this
// week (s.opened, the engine's) shows once, in order:
// 1. the box and its star: the box shakes under its star row (the box's own star, as a ticket's back shows its star), then bursts;
// 2. the findings: face-down cards that turn over in a rising rhythm, the lowest rarity first and the best last after a build-up (longer
//    for Epic or better); each front's flair follows its own rarity (its colour, a glow growing with the word, a landing burst from Epic,
//    rays from Legendary); the gold comes out as a card of its own, first. Tap a card to turn it, Flip all, Skip; then "Nice!" closes.
// Display only: the engine opened the box and gave its contents already. prefers-reduced-motion: everything at once. Not shown while the
// run plays back (the run's boxes reveal on the Reward screen).

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Drop, GameState, Lootbox } from '../engine/types';
import { LOOT_RARITY, RARITY_COLOR, dropWords, itemText, revealStars, ticketShown } from '../engine/index';
import { GoodIcon } from './GoodIcon';
import { KIND_ICON } from './look';
import { StarRow, starNum, tipProps } from './icons';
import { sfx } from './sound';
import { LOOT_SOUND } from './stage/sound';
import './pull.css';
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

const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** One finding as a card: its rarity tier (the gold: the Gold tier, below Common, its lowest flair; D-1100 point 28), what it is. */
interface Find { tier: number; drop: Drop | null; gold: number }
/** The rarity word's flair step: Common 1 .. Legendary 5, Mythic 6 (revealStars, D-1099 point 3). */
const flair = (f: Find): number => revealStars(f.tier);

/** The finding's face: its picture, its words, its rarity chip; the line under says what it is. */
function FindFront({ f, best, hide }: { f: Find; best: boolean; hide: boolean }) {
  const d = f.drop, word = d ? LOOT_RARITY[f.tier] ?? 'Common' : 'Gold', color = RARITY_COLOR[f.tier] ?? 'grey';
  const pic = !d ? '🪙' : d.kind === 'goods' ? <GoodIcon good={d.good} /> : d.kind === 'ticket' ? (KIND_ICON[d.ticket.kind] ?? '❔') : d.kind === 'item' ? '🧪' : '🎁';
  const what = !d ? 'to the treasury' : d.kind === 'ticket' ? ticketShown(d.ticket) : d.kind === 'item' ? itemText(d.item) : d.kind === 'goods' ? 'goods, to the stock' : '';
  return (
    <div className={`pface front bxr-front rc-${color}`} {...(hide ? { inert: '' } : {})}>
      {best && <span className="bestlab" role="img" aria-label="Best find" {...tipProps(['Best find'])}>⭐</span>}
      <span className={`rar rar-${color}`}>{word}</span>
      <span className="bxr-tpic" aria-hidden="true">{pic}</span>
      <span className="gname" data-testid={d ? 'box-thing-name' : 'box-gold'}>{d ? dropWords(d) : `${f.gold} gold`}</span>
      {what && <span className="bxr-twhat">{what}</span>}
    </div>
  );
}

/** The face-down side: the box's star small and a shimmer; nothing of what is inside. */
function FindBack({ star, hide }: { star: number; hide: boolean }) {
  return (
    <div className="pface back bxr-back" {...(hide ? { inert: '' } : {})}>
      <span className="pc-kind" aria-hidden="true">🎁</span>
      <StarRow n={star} size="sm" tip={false} />
      <span className="pc-shine" aria-hidden="true" />
    </div>
  );
}

/** The reveal of one box: the box and its star, then the findings turned over one by one. */
function Reveal({ b, onClose }: { b: Lootbox; onClose: () => void }) {
  const finds = useMemo<Find[]>(() => [
    ...(b.gold > 0 ? [{ tier: 0, drop: null, gold: b.gold }] : []),
    ...b.contents.map(d => ({ tier: d.tier, drop: d, gold: 0 })),
  ], [b]);
  // the turning order: the lowest rarity first, the best last (ties keep the box's order)
  const order = useMemo(() => finds.map((f, i) => [f.tier, i] as const).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[1]), [finds]);
  const bestI = order.at(-1) ?? -1, bestFlair = bestI >= 0 ? flair(finds[bestI]!) : 1;
  // D-1102 point 5 (the designer: "when you receive a lotobox you should press "open" first instead of it auto opening" / "the screen should
  // not allow you to do anythign else other than that"): the box waits, closed, for Open; nothing else on the screen answers until it is done
  const [stage, setStage] = useState<'box' | 'cards'>('box');
  const [flipped, setFlipped] = useState<boolean[]>(() => finds.map(() => reduced()));
  const [charging, setCharging] = useState(-1);
  const timers = useRef<number[]>([]);
  const clear = (): void => { timers.current.forEach(clearTimeout); timers.current = []; };
  const flip = (i: number): void => setFlipped(f => (f[i] ? f : f.map((x, k) => x || k === i)));
  const done = stage === 'cards' && flipped.every(Boolean);

  // 1. the box under its star waits for Open (no auto-open)
  const openRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (stage === 'box') openRef.current?.focus(); }, [stage]);
  // 2. the rising rhythm: each gap shorter than the last; the best last, after a build-up
  useEffect(() => {
    if (stage !== 'cards' || reduced()) return;
    let t = 450, gap = 560;
    order.forEach((i, k) => {
      const last = k === order.length - 1;
      if (last && order.length > 1) { timers.current.push(window.setTimeout(() => setCharging(i), t)); t += bestFlair >= 4 ? 1500 : 800; }
      timers.current.push(window.setTimeout(() => { flip(i); if (last) setCharging(-1); }, t));
      t += gap; gap = Math.max(150, gap * 0.8);
    });
    return clear;
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  // D-1103 point 1968: each find sounds its rarity's tune as it turns, never before (FT-085: no spoiler); of several at once, the rarest
  const heard = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (stage !== 'cards') return;
    const now = finds.map((_, i) => i).filter(i => flipped[i] && !heard.current.has(i));
    if (!now.length) return;
    now.forEach(i => heard.current.add(i));
    const top = order.filter(i => now.includes(i)).at(-1)!, f = finds[top]!;
    sfx(f.drop ? LOOT_SOUND[flair(f) - 1]! : 'coins-few');
  }, [stage, flipped, finds, order]);
  useEffect(() => { if (b.prestige) sfx('prestige'); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once: the box a Prestige rung gave opens with its milestone
  // Escape and Enter close once everything is shown; the page under does not scroll
  useEffect(() => {
    // the reveal owns the keyboard: no other screen's shortcut runs under it (capture, stopped); Escape and Enter close once all is shown
    const k = (e: KeyboardEvent): void => {
      const inside = e.target instanceof Node && !!document.querySelector('[data-testid="box-reveal"]')?.contains(e.target);
      if ((e.key === 'Escape' || e.key === 'Enter') && done) { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (!inside || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); }
    };
    document.addEventListener('keydown', k, true);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k, true); document.body.style.overflow = prev; };
  }, [done, onClose]);

  const flipRest = (step: number): void => {
    clear(); setCharging(-1); setStage('cards');
    if (!step || reduced()) { setFlipped(finds.map(() => true)); return; }
    order.filter(i => !flipped[i]).forEach((i, k) => timers.current.push(window.setTimeout(() => flip(i), k * step)));
  };
  const word = finds[bestI] && !finds[bestI]!.drop ? 'Gold' : LOOT_RARITY[finds[bestI]?.tier ?? 0] ?? 'Common', color = RARITY_COLOR[finds[bestI]?.tier ?? 0] ?? 'grey';
  return (
    <div className="pullov bxr-ov on-dark dk" role="dialog" aria-modal="true" aria-label={`${starNum(b.star)} lootbox`} data-testid="box-reveal">
      <div className="stage">
        <div className="wrap bxr-wrap">
          <div className="rhead">
            <h2 className="pc-count"><span aria-hidden="true">🎁</span> {starNum(b.star)} lootbox</h2>
            <div className="row">
              {stage === 'cards' && <button type="button" className="sbtn" disabled={done} onClick={() => flipRest(140)}>Flip all</button>}
              {stage === 'cards' && <button type="button" className="sbtn" data-testid="box-reveal-skip" disabled={done} onClick={() => flipRest(0)}>Skip</button>}
            </div>
          </div>
          {stage === 'box' ? (
            <div className="bxr-closed">
              {/* D-1102 point 9 (the designer: "lootbox obtained for prestige appears mysteriously without the usual "your prestige tier is achieved
                  and got a lootbox" screen"): a Prestige box rung's reveal opens with its milestone, as a rung's popup */}
              {b.prestige && <div className="bxr-milestone" data-testid="box-prestige"><b className="bxr-mtitle">◆ Prestige {b.prestige.at} reached</b><span className="bxr-mline">🏅 {b.prestige.standing} · a {starNum(b.star)} lootbox</span></div>}
              <button type="button" className="bxr-art" data-testid="box-stars" aria-label={`${starNum(b.star)} lootbox: open it`} onClick={() => setStage('cards')}>
                <span className="bxr-boxstar"><StarRow n={b.star} size="lg" tip={false} /></span>
                <span className="bxr-glow" aria-hidden="true" />
                <span className="bxr-box" aria-hidden="true">🎁</span>
              </button>
              <div className="row pc-cta"><button type="button" ref={openRef} className="sbtn pri" data-testid="box-open" onClick={() => setStage('cards')}>Open ▸</button></div>
            </div>
          ) : (
            <>
              <div className="bxr-opened" aria-hidden="true"><StarRow n={b.star} size="md" tip={false} /></div>
              <div className="rgrid bxr-grid" data-testid="box-things">
                {finds.map((f, i) => (
                  <div key={i} className={`rcard bxr-card bf${flair(f)} rc-${RARITY_COLOR[f.tier] ?? 'grey'}${flipped[i] ? ' flipped landed' : ''}${charging === i && !flipped[i] ? ' charging' : ''}`}
                    data-testid="box-thing" data-tier={f.tier} data-flipped={flipped[i] ? 'yes' : 'no'} role="button" tabIndex={0}
                    aria-label={flipped[i] ? `${f.drop ? LOOT_RARITY[f.tier] : 'Gold'}: ${f.drop ? dropWords(f.drop) : `${f.gold} gold`}` : 'A find, face down: turn it over'}
                    onClick={() => flip(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); flip(i); } }}>
                    <div className="rin">
                      <FindBack star={b.star} hide={flipped[i]!} />
                      <FindFront f={f} best={i === bestI && finds.length > 1} hide={!flipped[i]} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {done && (
            <div className="summary bxr-sum">
              <p className="bxr-line"><span className={`bxr-head rc-${color}`} data-testid="box-best">Best find: {word}</span> · Worth {b.worth} gold. Everything inside is yours already.</p>
              <div className="row pc-cta"><button type="button" className="sbtn pri" data-testid="box-reveal-ok" autoFocus onClick={onClose}>Nice!</button></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Every box opened this week and not yet revealed, one at a time (the shell mounts it on every screen but the run). */
export function BoxReveals({ s }: { s: GameState }) {
  useBoxesSeen();
  const i = seenCount(s), b = s.opened?.[i];
  if (!b) return null;
  return <Reveal key={`${s.seed}:${s.week}:${i}`} b={b} onClose={() => saveSeen({ seed: s.seed, week: s.week, n: i + 1 })} />;
}
