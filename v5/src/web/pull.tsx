// X2 (the E-0127 ticket puller the designer approved): the reveal as a gacha pull. "you can 'pull' several tickets at once. it should
// go to the 'result' screen, similar to gacha 'pull' results so its exciting" and "the flip should ALSO indicate what the ticket was
// so unit know the pull is from which ticket". The engine has already revealed everything (the state is updated); this screen only
// presents the step's reveal events (roster/pull.ts: the cards, the summary, the flip order, the careful steps):
// - several at once: full-screen face-down cards that flip in a rising rhythm, the best last after a build-up; tap a card to flip
//   it, Flip all, Skip; each card shows its ticket (number, kind, star, the leans promised; flipped: hits ticked, misses struck,
//   then what came out); a summary strip and Keep. prefers-reduced-motion: every card at once.
// - one ticket: the careful reveal, step by step (Next, Auto, Skip): each lean's strength, each floor's odds and where it landed,
//   the free rolls, who they are or a Material's ladder, then the card.

import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameEvent, GameState } from '../engine/types';
import type { PullBest, PullCard, RevealStep } from '../engine/index';
import { BASE_GLYPH, leanIcon, leanShape, leanTip, pullCards, pullKindName, pullMetNote, pullOrder, pullRarity, pullSummary, revealSteps } from '../engine/index';
import { BaseStar, HitMark, Icon, IconKey, LeanChip, LeanChips, QualityStar, SkillStar, StarRow, TicketStar, TraitIcon, starNum, tipProps } from './icons';

const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** The face-down side: the ticket it is (number, kind, its star, the leans it promises). */
/** The hidden face is inert: its chips take no focus and no tooltip. */
const inert = (on?: boolean): Record<string, string> => (on ? { inert: '' } : {});

function Back({ c, hide }: { c: PullCard; hide?: boolean }) {
  return (
    <div className="pface back" {...inert(hide)}>
      <div className="trow"><span className="tno">Ticket #{c.no}</span><span className="tlab">{pullKindName(c.kind)}</span></div>
      <div className="trow"><span className="tlab">Pulled from</span><TicketStar kind={c.kind} star={c.star} size="md" /></div>
      <div className="chips">{c.kind === 'material' && <BaseStar n={c.star} />}<LeanChips leans={c.promised.map(({ hit: _h, got: _g, ...l }) => l)} material={c.kind === 'material'} /></div>
      <div className="tap">Tap to flip</div>
    </div>
  );
}

/** What came out: a unit's star (display only), name, skills and who they are; a Material's star (climbed?), name, qualities. */
function Got({ c }: { c: PullCard }) {
  if (!c.found) return <p className="note">{c.result}</p>;
  if (c.kind === 'material') return (
    <>
      <div className="gstar">
        {c.up && <><StarRow n={c.star} size="sm" tip={[`Base star ${starNum(c.star)}`, 'where the ladder started']} focus /><span className="upb" {...tipProps(['Surprise upward', `the ladder climbed ${starNum(c.star)} → ${starNum(c.got)}`])}>⤴</span></>}
        <StarRow n={c.got} size="lg" tip={[`Craftsmanship ${starNum(c.got)}`, c.up ? `climbed from the base ${starNum(c.star)}: surprise upward` : 'stayed at the base star']} focus />
      </div>
      <div className="gname">{BASE_GLYPH} {c.name}</div>
      <div className="sks">{c.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} lean={q.lean} />)}</div>
    </>
  );
  return (
    <>
      <div className="gstar"><StarRow n={c.got} size="lg" tip={[`Unit star ${starNum(c.got)}`, 'its best skill star, display only']} focus /></div>
      <div className="gname">{c.name}</div>
      <div className="sks">{c.skills.map(k => <SkillStar key={k.name} name={k.name} star={k.star} battle={k.battle} lean={k.lean} />)}</div>
      <div className="sks">{c.traits.map(t => <TraitIcon key={t.name} kind={t.kind} name={t.name} lean={t.lean} />)}</div>
    </>
  );
}

/** The flipped side: "From ticket #n", what it promised (hits ticked, misses struck), then what you got. */
export function Front({ c, best, hide }: { c: PullCard; best?: boolean; hide?: boolean }) {
  return (
    <div className="pface front" {...inert(hide)}>
      {best && <span className="bestlab">Best of the pull</span>}
      <div className="trow"><span className="tno">From ticket #{c.no}</span><span className="fl"><span className="tlab">{pullKindName(c.kind)}</span><TicketStar kind={c.kind} star={c.star} size="xs" /></span></div>
      <div className="tlab">Ticket promised</div>
      <div className="chips">{c.kind === 'material' && <BaseStar n={c.star} />}<LeanChips leans={c.promised} material={c.kind === 'material'} /></div>
      <div className="divl" />
      <div className="tlab">You got</div>
      <Got c={c} />
    </div>
  );
}

/** One kind's side of the strip: its best star (the ticket in the tooltip) and its high stars counted. */
function Side({ b, label, what, counted }: { b: PullBest; label: string; what: string; counted: string }) {
  const cnt = (n: number, k: number) => <span className="cnt" {...tipProps([`${n} ${counted} at ${starNum(k)}${k < 5 ? ' or more' : ''}`])}>{n}<span aria-hidden="true">×</span><StarRow n={k} size="xs" tip={false} />{k < 5 && <span aria-hidden="true">+</span>}</span>;
  return (
    <>
      <div><span className="k">Best {label}</span><span className="v"><StarRow n={b.best} size="md" tip={[`Best ${label} ${starNum(b.best)}`, `ticket #${b.bestNo}`]} focus /></span></div>
      <div><span className="k">High {what}</span><span className="v">{cnt(b.high[0], 3)}{cnt(b.high[1], 4)}{cnt(b.high[2], 5)}</span></div>
    </>
  );
}

function Summary({ cards, onKeep, note }: { cards: PullCard[]; onKeep: () => void; note: string | null }) {
  const sm = pullSummary(cards);
  return (
    <div className="summary" data-testid="pull-summary">
      <div className="sstrip">
        {sm.unit && <Side b={sm.unit} label="unit star" what="skills" counted="unit skills" />}
        {sm.material && <Side b={sm.material} label="Craftsmanship" what="Material stars" counted="Material qualities and Craftsmanship" />}
        <div><span className="k">Leans</span><span className="v"><span className="cnt" {...tipProps([`${sm.hit} leans hit`])}><HitMark hit />{sm.hit}</span><span className="cnt" {...tipProps([`${sm.miss} leans missed`])}><HitMark hit={false} />{sm.miss}</span></span></div>
        {sm.ups > 0 && <div><span className="k">Surprise upward</span><span className="v"><span className="upb" aria-hidden="true">⤴</span>{sm.up} of {sm.ups}</span></div>}
      </div>
      {note && <p className="note">{note}</p>}
      <div className="row"><button type="button" className="sbtn pri" autoFocus onClick={onKeep}>Keep</button></div>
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
  const done = flipped.every(Boolean);
  const kinds = [...new Set(cards.map(c => pullKindName(c.kind)))].join(' and ');
  return (
    <div className="wrap">
      <div className="rhead">
        <div><h2>Pull ×{cards.length}</h2><span className="sub">{kinds} · tap a card to flip it</span></div>
        <div className="row"><IconKey dark /><button type="button" className="sbtn" disabled={done} onClick={() => flipRest(140)}>Flip all</button><button type="button" className="sbtn" disabled={done} onClick={() => flipRest(0)}>Skip</button></div>
      </div>
      <div className="rgrid" data-testid="pull-grid">
        {cards.map((c, i) => (
          <div key={c.ticket} className={`rcard r${pullRarity(c.got)}${flipped[i] ? ' flipped landed' : ''}${charging === i && !flipped[i] ? ' charging' : ''}`} data-flipped={flipped[i] ? 'yes' : 'no'}
            role="button" tabIndex={0} aria-label={`Result for ticket ${c.no}${flipped[i] ? ', flipped' : ''}`}
            onClick={() => flip(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); } }}>
            <div className="rin">
              <Back c={c} hide={flipped[i]} />
              <Front c={c} best={i === bestI && cards.length > 1} hide={!flipped[i]} />
            </div>
          </div>
        ))}
      </div>
      {done && <Summary cards={cards} onKeep={onClose} note={note} />}
    </div>
  );
}

/** One step of the careful reveal, drawn. */
function Step({ x, c }: { x: RevealStep; c: PullCard }) {
  switch (x.k) {
    case 'start': return <div className="fl">Ticket #{c.no} <TicketStar kind={c.kind} star={c.star} /> <span>{c.promised.length ? `${c.promised.length} lean${c.promised.length === 1 ? '' : 's'}. First, each lean rolls its strength.` : 'No leans: everything rolls free.'}</span></div>;
    case 'lean': return <div className="fl"><LeanChip l={x.lean} material={c.kind === 'material'} noLand /><span className="note">{Math.round(x.chance * 100)}% {c.kind === 'material' && x.lean.star == null ? '· kept for the forge' : x.lean.hit ? '→ it applies' : '→ missed'}</span></div>;
    case 'floor': return (
      <div>
        <div className="fl"><Icon shape={leanShape(x.lean)} glyph={leanIcon(x.lean)} tip={leanTip(x.lean)} /> floor <StarRow n={x.floor} size="sm" focus />, rolls from</div>
        <div className="dist">{x.dist.map(([s, p]) => <span key={s} className={s === x.got ? 'on' : ''}><StarRow n={s} size="xs" tip={[`${starNum(s)}: ${Math.round(p * 1000) / 10}%`]} focus />{Math.round(p * 1000) / 10}%</span>)}</div>
        <div className="fl">→ lands <StarRow n={x.got} size="md" tip={[`Landed ${starNum(x.got)}`]} focus /> ({Math.round(x.p * 1000) / 10}%){x.got > x.floor && <span className="up">▲ above the floor!</span>}</div>
      </div>
    );
    case 'free': return <div>{c.kind === 'material' ? 'Other found qualities' : 'Free rolls'}: {x.skills.length || x.qualities.length ? <div className="sks">{x.skills.map(k => <SkillStar key={k.name} name={k.name} star={k.star} battle={k.battle} />)}{x.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} />)}</div> : 'none.'}</div>;
    case 'who': return <div>Who they are: <div className="sks">{x.traits.map(t => <TraitIcon key={t.name} kind={t.kind} name={t.name} lean={t.lean} />)}</div></div>;
    case 'ladder': return <div className="fl">Ladder at <StarRow n={x.star} size="sm" focus /> stop {Math.round(x.stop * 100)}% → {x.climbed ? <><span className="up">climbs to</span><StarRow n={x.star + 0.5} size="sm" focus /><span className="up">!</span></> : <b>stops</b>}</div>;
    case 'card': return <div className={`rcard flipped r${pullRarity(c.got)} finalcard`}><div className="rin"><Front c={c} /></div></div>;
  }
}

/** One reveal: the careful step-by-step reveal. */
function Careful({ card, onClose, note }: { card: PullCard; onClose: () => void; note: string | null }) {
  const steps = useMemo(() => revealSteps(card), [card.ticket]); // eslint-disable-line react-hooks/exhaustive-deps
  const [n, setN] = useState(1), [auto, setAuto] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!auto || n >= steps.length) return; const t = window.setTimeout(() => setN(k => k + 1), reduced() ? 120 : 750); return () => clearTimeout(t); }, [auto, n, steps.length]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' }); }, [n]);
  const done = n >= steps.length;
  return (
    <div className="wrap cbox">
      <div className="rhead">
        <div><h2>Careful reveal</h2><span className="sub">{pullKindName(card.kind)} · ticket #{card.no}</span></div>
        <div className="row"><IconKey dark />
          <button type="button" className="sbtn" disabled={done} onClick={() => setN(k => k + 1)}>Next</button>
          <button type="button" className="sbtn" disabled={done} aria-pressed={auto} onClick={() => setAuto(a => !a)}>Auto</button>
          <button type="button" className="sbtn" disabled={done} onClick={() => setN(steps.length)}>Skip</button></div>
      </div>
      <div className="frames" data-testid="careful-frames">{steps.slice(0, n).map((x, i) => <div key={i} className={`frame${i === n - 1 ? ' new' : ''}`}><Step x={x} c={card} /></div>)}</div>
      <div ref={end} />
      {done && <div className="summary">{note && <p className="note">{note}</p>}<div className="row"><button type="button" className="sbtn pri" autoFocus onClick={onClose}>Keep</button></div></div>}
    </div>
  );
}

/** The overlay for one step's reveals (read live from the state by each card's ref). Nothing when the step revealed nothing. */
export function PullScreen({ s, events, onClose }: { s: GameState; events: GameEvent[]; onClose: () => void }) {
  const cards = pullCards(s, events), note = pullMetNote(cards, s.screen.name);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.keyov')) onClose(); };
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  if (!cards.length) return null;
  return (
    <div className="pullov dk" role="dialog" aria-modal="true" aria-label={cards.length > 1 ? 'Pull result' : 'Careful reveal'} data-testid="pull">
      <div className="stage">{cards.length > 1 ? <MultiPull cards={cards} onClose={onClose} note={note} /> : <Careful card={cards[0]!} onClose={onClose} note={note} />}</div>
    </div>
  );
}
