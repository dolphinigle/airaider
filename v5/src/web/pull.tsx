// X2 (the E-0127 ticket puller the designer approved), restyled for the UI pass (ui-language.md: pictures first, words in tips):
// the reveal as a gacha pull. The engine has already revealed everything (the state is updated); this screen only presents the
// step's reveal events (roster/pull.ts: the cards, the summary, the flip order, the careful steps):
// - several at once: face-down cards (kind icon, star row, lean chips, '#n', a shimmer) that flip in a rising rhythm, the best last
//   after a build-up; tap a card to flip it, Flip all, Skip; the front: the promised chips ticked or struck, a ▼ divider, the big
//   star row, the name, skill and trait chips. Then the summary's emblems that apply (⭐ best, ✔ hits ✖ misses, ⤴ surprise) and
//   'Meet them ▸' / 'Later' (both close it, as Keep did; Meet them also brings the met Strangers into view). prefers-reduced-motion:
//   every card at once.
// - one ticket: the careful reveal on one big card: each lean chip stamps ✓ or ✗ (its odds in the tip), a floor climbs a star row
//   to where it landed ('▲ above the floor!'), free rolls and traits pop onto the card, a relic's mods (D-1237); Next,
//   Auto, Skip. Each step's words are its pip's tip (the CLI prints them).

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { GameEvent, GameState, LeanResult, Relic } from '../engine/types';
import type { PullCard, RevealStep } from '../engine/index';
import { BASE_GLYPH, leanIcon, leanShape, leanTip, pullCards, pullKindName, pullMetNote, pullOrder, pullRarity, pullSummary, revealSteps } from '../engine/index';
import { HitMark, Icon, IconKey, LeanChip, LeanChips, SkillStar, StarRow, TicketStar, TraitIcon, starNum, tipProps } from './icons';
import { KIND_ICON } from './look';
import { qualityIcon } from './AttrIcon';
import { Coins, ModSlots, RelicArt } from './RelicBits';
import { sfx } from './sound';
import { LOOT_SOUND } from './stage/sound';
import './pull.css';

/** A card's tune as it turns, by the rarity its glow shows (D-1103 point 1972: a ticket sounds like a box's find). */
const tuneOf = (star: number): (typeof LOOT_SOUND)[number] => LOOT_SOUND[([0, 2, 3, 4] as const)[pullRarity(star) - 1]!]!;

const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;

/** The hidden face is inert: its chips take no focus and no tooltip. */
const inert = (on?: boolean): Record<string, string> => (on ? { inert: '' } : {});
/** A lean as the ticket gave it (no result yet): the careful card's chip before its stamp. */
const bare = ({ hit: _h, got: _g, ...l }: LeanResult) => l;

/** The card's corner: the kind icon and its '#n' (the ticket on the Unknowns shelf it came from). */
function Corner({ c }: { c: PullCard }) {
  return (
    <span className="pc-corner" {...tipProps([`${pullKindName(c.kind)} #${c.no}`, `Lv ${c.level}`])}>
      <span aria-hidden="true">{KIND_ICON[c.kind] ?? '❔'}</span><span className="pc-no">#{c.no}</span>
    </span>
  );
}

/** The face-down side: kind icon, star row, lean chips, '#n' small; a shimmer runs over it. */
function Back({ c, hide }: { c: PullCard; hide?: boolean }) {
  return (
    <div className="pface back" {...inert(hide)}>
      <span className="pc-no corner">#{c.no}</span>
      <span className="pc-kind" role="img" aria-label={pullKindName(c.kind)} {...tipProps([pullKindName(c.kind), `Lv ${c.level}`])}>{KIND_ICON[c.kind] ?? '❔'}</span>
      <TicketStar kind={c.kind} star={c.star} size="md" />
      {c.kind !== 'relic' && <LeanChips leans={c.promised.map(bare)} />}
      <span className="pc-shine" aria-hidden="true" />
    </div>
  );
}

/** D-1103 point 734: the revealed relic as it stands now, so its lore shows here too (the AI writes it after the reveal; the card fills in). */
const RelicNow = createContext<(ref: string) => Relic | undefined>(() => undefined);
/** A relic's lore (the AI's), under its mods; nothing until the lore is written (none with the AI off). */
function Lore({ c }: { c: PullCard }) {
  const r = useContext(RelicNow)(c.ref);
  if (!r || !r.text) return null;
  return <p className="pc-lore" data-testid="pull-lore">{r.text}</p>;
}

/** D-1237: a revealed relic's three slots (its mods at the Reliquary's Effectiveness as the engine wrote them, the empty ones as sockets), chips edged in their rarity colour. */
function PullMods({ c }: { c: PullCard }) {
  return <div className="pc-mods"><ModSlots mods={c.mods.map(m => ({ mod: m.mod, star: m.star }))} row /></div>;
}
/** The revealed relic's picture in its rarity ring (read live: the AI may pick its subtype after the reveal). */
function RelicNowArt({ c }: { c: PullCard }) {
  const r = useContext(RelicNow)(c.ref);
  return r ? <RelicArt r={r} className="lg pc-relic" /> : null;
}

/** What came out: a unit's star (display only), name, skills and who they are; a relic's star, picture, name, Value and mods (D-1237). */
function Got({ c }: { c: PullCard }) {
  if (!c.found) return <p className="pc-gone" {...tipProps([c.result])}>{c.name || '…'}</p>;
  if (c.kind === 'relic') return (
    <>
      <div className="gstar">
        <StarRow n={c.got} size="lg" tip={[`Star ${starNum(c.got)}`, 'its rarity']} focus />
      </div>
      <RelicNowArt c={c} />
      <div className="gname">{c.name}</div>
      {c.value != null && <Coins value={c.value} />}
      <PullMods c={c} />
      <Lore c={c} />
    </>
  );
  return (
    <>
      <div className="gstar"><StarRow n={c.got} size="lg" tip={[`Unit star ${starNum(c.got)}`, 'its best skill star, display only']} focus /></div>
      <div className="gname">{c.name}</div>
      <div className="sks">{c.skills.map(k => <SkillStar key={k.name} name={k.name} star={k.star} battle={k.battle} lean={k.lean} />)}</div>
      {c.traits.length > 0 && <div className="sks">{c.traits.map(t => <TraitIcon key={t.name} kind={t.kind} name={t.name} lean={t.lean} />)}</div>}
    </>
  );
}

/** The promised chips (✓ hits, ✗ misses struck), then ▼ and what came out. */
const Promised = ({ c }: { c: PullCard }) =>
  <div className="chips pc-prom"><LeanChips leans={c.promised} /></div>;
const Divider = () => <div className="divl" aria-hidden="true"><span>▼</span></div>;

/** The flipped side: '#n' corner, what it promised (hits ticked, misses struck), ▼, then what you got. */
export function Front({ c, best, hide }: { c: PullCard; best?: boolean; hide?: boolean }) {
  return (
    <div className="pface front" {...inert(hide)}>
      <Corner c={c} />
      {best && <span className="bestlab" role="img" aria-label="Best of the pull" {...tipProps(['Best of the pull'])}>⭐</span>}
      <Promised c={c} />
      <Divider />
      <Got c={c} />
    </div>
  );
}

/** The close buttons: 'Meet them ▸' and 'Later' when Strangers were met (where they wait in the tip), else 'Continue ▸'. Both
 * close the overlay, as Keep did; Meet them then brings the screen's met Strangers into view (view only). */
function Close({ note, onClose }: { note: string | null; onClose: () => void }) {
  const meet = () => { onClose(); window.setTimeout(() => document.querySelector('[data-testid="met"]')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }), 60); };
  return note ? (
    <div className="row pc-cta">
      <button type="button" className="sbtn pri" data-testid="pull-close" autoFocus onClick={meet}>Meet them ▸</button>
      <button type="button" className="sbtn" data-testid="pull-later" onClick={onClose} {...tipProps(['Later', note])}>Later</button>
    </div>
  ) : (
    <div className="row pc-cta"><button type="button" className="sbtn pri" data-testid="pull-close" autoFocus onClick={onClose}>Continue ▸</button></div>
  );
}

/** The summary's emblems, each only when it applies: ⭐ the best star per kind (its ticket and high counts in the tip), ✔ hits,
 * ✖ misses, ⤴ the surprise climbs. */
function Summary({ cards, onClose, note }: { cards: PullCard[]; onClose: () => void; note: string | null }) {
  const sm = pullSummary(cards);
  const high = (h: [number, number, number], what: string) => `${what}: ${h[0]} at 3★+, ${h[1]} at 4★+, ${h[2]} at 5★`;
  return (
    <div className="summary" data-testid="pull-summary">
      <div className="sstrip">
        {sm.unit && <span className="emb" {...tipProps([`Best unit star ${starNum(sm.unit.best)}`, `Unknown #${sm.unit.bestNo}`, high(sm.unit.high, 'unit skills')])}>
          <span aria-hidden="true">⭐</span><StarRow n={sm.unit.best} size="md" tip={false} /></span>}
        {sm.relic && <span className="emb" {...tipProps([`Best relic star ${starNum(sm.relic.best)}`, `Unknown #${sm.relic.bestNo}`, high(sm.relic.high, 'relic stars')])}>
          <span aria-hidden="true">⭐{BASE_GLYPH}</span><StarRow n={sm.relic.best} size="md" tip={false} /></span>}
        {sm.hit > 0 && <span className="emb" {...tipProps([`${sm.hit} lean${sm.hit === 1 ? '' : 's'} hit`])}><HitMark hit />{sm.hit}</span>}
        {sm.miss > 0 && <span className="emb" {...tipProps([`${sm.miss} lean${sm.miss === 1 ? '' : 's'} missed`])}><HitMark hit={false} />{sm.miss}</span>}
      </div>
      <Close note={note} onClose={onClose} />
    </div>
  );
}

/** Several reveals at once: the result screen. */
function MultiPull({ cards, onClose, note }: { cards: PullCard[]; onClose: () => void; note: string | null }) {
  const order = useMemo(() => pullOrder(cards), [cards.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const bestI = order.at(-1)!;
  const [flipped, setFlipped] = useState<boolean[]>(() => cards.map(() => false));
  const [charging, setCharging] = useState(-1);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const flip = (i: number) => setFlipped(f => (f[i] ? f : f.map((x, k) => x || k === i)));
  const flipRest = (step: number) => {
    clear(); setCharging(-1);
    const rest = order.filter(i => !flipped[i]);
    if (!step || reduced()) { setFlipped(cards.map(() => true)); return; }
    rest.forEach((i, k) => timers.current.push(window.setTimeout(() => flip(i), k * step)));
  };
  useEffect(() => {
    if (reduced()) { timers.current.push(window.setTimeout(() => setFlipped(cards.map(() => true)), 200)); return clear; }
    // the rising rhythm: each gap shorter than the last; the best card last, after a build-up
    let t = 600, gap = 620;
    order.forEach((i, k) => {
      if (k === order.length - 1) {
        timers.current.push(window.setTimeout(() => setCharging(i), t));
        t += cards[i]!.got >= 3.5 ? 1500 : 900;
      }
      timers.current.push(window.setTimeout(() => { flip(i); if (k === order.length - 1) setCharging(-1); }, t));
      t += gap; gap = Math.max(150, gap * 0.8);
    });
    return clear;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const heard = useRef<Set<number>>(new Set());
  useEffect(() => { // of several turned at once, the rarest
    const now = order.filter(i => flipped[i] && !heard.current.has(i));
    now.forEach(i => heard.current.add(i));
    if (now.length) sfx(tuneOf(Math.max(...now.map(i => cards[i]!.got))));
  }, [flipped, order, cards]);
  const done = flipped.every(Boolean);
  return (
    <div className="wrap">
      <div className="rhead">
        <h2 className="pc-count" {...tipProps([`Pull of ${cards.length}`, [...new Set(cards.map(c => pullKindName(c.kind)))].join(', '), 'tap a card to flip it'])}>×{cards.length}</h2>
        <div className="row"><IconKey dark /><button type="button" className="sbtn" disabled={done} onClick={() => flipRest(140)}>Flip all</button><button type="button" className="sbtn" disabled={done} onClick={() => flipRest(0)}>Skip</button></div>
      </div>
      <div className="rgrid" data-testid="pull-grid">
        {cards.map((c, i) => (
          <div key={c.ticket} className={`rcard r${pullRarity(c.got)}${flipped[i] ? ' flipped landed' : ''}${charging === i && !flipped[i] ? ' charging' : ''}`} data-flipped={flipped[i] ? 'yes' : 'no'}
            role="button" tabIndex={0} aria-label={`${pullKindName(c.kind)} #${c.no}${flipped[i] ? `, ${c.name}` : ''}`}
            onClick={() => flip(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); } }}>
            <div className="rin">
              <Back c={c} hide={flipped[i]} />
              <Front c={c} best={i === bestI && cards.length > 1} hide={!flipped[i]} />
            </div>
          </div>
        ))}
      </div>
      {done && <Summary cards={cards} onClose={onClose} note={note} />}
    </div>
  );
}

/** A floor's star row climbing from the floor to where the lean landed, half a star at a time; the odds in its tip. */
function Climb({ x }: { x: Extract<RevealStep, { k: 'floor' }> }) {
  const [at, setAt] = useState(() => (reduced() ? x.got : x.floor));
  useEffect(() => {
    if (at >= x.got) return;
    const t = window.setTimeout(() => setAt(a => Math.min(x.got, a + 0.5)), 260);
    return () => clearTimeout(t);
  }, [at, x.got]);
  const lines = [`Landed ${starNum(x.got)} (${pc(x.p)})`, `floor ${starNum(x.floor)}`, ...x.dist.map(([st, p]) => `${starNum(st)}: ${pc(p)}`)];
  return (
    <div className="cfloor" data-testid="careful-floor">
      <Icon shape={leanShape(x.lean)} glyph={qualityIcon(x.lean.group, x.lean.name, leanIcon(x.lean))} tip={leanTip(x.lean)} />
      <span className={`cf-stars${at >= x.got ? ' on' : ''}`} {...tipProps(lines)}><StarRow n={at} size="lg" tip={false} /></span>
      {at >= x.got && x.got > x.floor && <span className="up">▲ above the floor!</span>}
    </div>
  );
}

/** The careful card, filled up to step n: stamped leans, the floor climbing, then free rolls, traits, the ladder, the name. */
function CarefulCard({ c, steps, n }: { c: PullCard; steps: RevealStep[]; n: number }) {
  const shown = steps.slice(0, n), cur = shown[n - 1];
  const mat = c.kind === 'relic';
  const stamped = new Map<number, number>(), floors = new Set<string>();
  // revealSteps gives one 'lean' step per promised lean, in order: the k-th lean step stamps promised[k] (no object identity, the state is cloned each step)
  let li = 0;
  shown.forEach(x => { if (x.k === 'lean') stamped.set(li++, x.chance); if (x.k === 'floor') floors.add(x.lean.name); });
  const free = shown.some(x => x.k === 'free'), who = shown.some(x => x.k === 'who'), final = shown.some(x => x.k === 'card');
  const ladder = shown.filter((x): x is Extract<RevealStep, { k: 'ladder' }> => x.k === 'ladder').at(-1);
  const curLean = cur?.k === 'lean' ? li - 1 : -1;
  const skills = c.skills.filter(k => final || free || (k.lean && floors.has(k.name)));
  const star = mat ? (final ? c.got : ladder ? (ladder.climbed ? ladder.star + 0.5 : ladder.star) : null) : final ? c.got : null;
  return (
    <div className={`ccard rcard flipped r${final ? pullRarity(c.got) : 1}${final ? ' finalcard' : ''}`} data-testid="careful-card">
      <div className="pface front">
        <div className="pc-top"><Corner c={c} /><TicketStar kind={c.kind} star={c.star} size="xs" /></div>
        <div className="chips pc-prom">
          {c.promised.map((l, i) => {
            const at = stamped.get(i);
            return <span key={i} className={`cl-lean${at == null ? ' wait' : ''}${i === curLean ? ' stamp' : ''}`}>
              {at == null ? <LeanChip l={bare(l)} /> : <LeanChip l={l} noLand={!floors.has(l.name)} extra={`${pc(at)} to apply`} />}
            </span>;
          })}
          {!c.promised.length && !mat && <LeanChips leans={[]} />}
        </div>
        {cur?.k === 'floor' && <Climb key={n} x={cur} />}
        <Divider />
        <div className="gstar">
          {star != null ? <StarRow n={star} size="lg" tip={[mat ? `Star ${starNum(star)}` : `Unit star ${starNum(star)}`]} focus /> : <span className="cc-hold" aria-hidden="true">?</span>}
          {mat && ladder?.climbed && <span className="upb pop" {...tipProps(['Surprise upward', `the ladder climbed to ${starNum(ladder.star + 0.5)}`])}>⤴</span>}
        </div>
        {final && mat && <div className="pop"><RelicNowArt c={c} /></div>}
        {final && <div className="gname pop">{c.name}</div>}
        {final && mat && c.value != null && <div className="pop"><Coins value={c.value} /></div>}
        {!mat && skills.length > 0 && <div className="sks">{skills.map(k => <span key={k.name} className="pop"><SkillStar name={k.name} star={k.star} battle={k.battle} lean={k.lean} /></span>)}</div>}
        {!mat && (who || final) && c.traits.length > 0 && <div className="sks">{c.traits.map(t => <span key={t.name} className="pop"><TraitIcon kind={t.kind} name={t.name} lean={t.lean} /></span>)}</div>}
        {mat && (free || final) && <div className="pop"><PullMods c={c} /></div>}
        {mat && final && <Lore c={c} />}
      </div>
    </div>
  );
}

/** One reveal: the careful reveal on one big card, step by step. */
function Careful({ card, onClose, note }: { card: PullCard; onClose: () => void; note: string | null }) {
  const steps = useMemo(() => revealSteps(card), [card.ticket]); // eslint-disable-line react-hooks/exhaustive-deps
  const [n, setN] = useState(1), [auto, setAuto] = useState(true); // the reveal starts at once (designer 2026-11-11: the open screen should immediately start); Auto pauses it
  useEffect(() => { if (!auto || n >= steps.length) return; const t = window.setTimeout(() => setN(k => k + 1), reduced() ? 120 : 900); return () => clearTimeout(t); }, [auto, n, steps.length]);
  const done = n >= steps.length, final = steps.slice(0, n).some(x => x.k === 'card');
  useEffect(() => { if (final) sfx(tuneOf(card.got)); }, [final, card.got]);
  return (
    <div className="wrap cbox">
      <div className="rhead">
        <h2 className="pc-count" {...tipProps([`${pullKindName(card.kind)} #${card.no}`, 'the careful reveal'])}><span aria-hidden="true">{KIND_ICON[card.kind] ?? '❔'}</span> #{card.no}</h2>
        <div className="row"><IconKey dark />
          <button type="button" className="sbtn" data-testid="careful-next" disabled={done} onClick={() => setN(k => k + 1)}>Next</button>
          <button type="button" className="sbtn" disabled={done} aria-pressed={auto} onClick={() => setAuto(a => !a)}>Auto</button>
          <button type="button" className="sbtn" data-testid="careful-skip" disabled={done} onClick={() => setN(steps.length)}>Skip</button></div>
      </div>
      <CarefulCard c={card} steps={steps} n={n} />
      <div className="frames" data-testid="careful-frames">
        {steps.map((x, i) => i < n
          ? <span key={i} className={`frame${i === n - 1 ? ' new' : ''}`} data-k={x.k} {...tipProps([x.text])} />
          : <span key={i} className="todo" aria-hidden="true" />)}
      </div>
      {done && <div className="summary"><Close note={note} onClose={onClose} /></div>}
    </div>
  );
}

/** The overlay for one step's reveals (read live from the state by each card's ref). Nothing when the step revealed nothing. */
export function PullScreen({ s, events, onClose }: { s: GameState; events: GameEvent[]; onClose: () => void }) {
  const cards = pullCards(s, events), note = pullMetNote(cards, s.screen.name);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.k-layer, .keyov')) onClose(); };
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  if (!cards.length) return null;
  return (
    <div className="pullov on-dark dk" role="dialog" aria-modal="true" aria-label={cards.length > 1 ? 'Pull result' : 'Careful reveal'} data-testid="pull">
      <RelicNow.Provider value={ref => s.roster.relics.find(x => x.id === ref)}>
        <div className="stage">{cards.length > 1 ? <MultiPull cards={cards} onClose={onClose} note={note} /> : <Careful card={cards[0]!} onClose={onClose} note={note} />}</div>
      </RelicNow.Provider>
    </div>
  );
}
