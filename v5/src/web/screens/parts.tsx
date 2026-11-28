// Shared pieces for the base screens (stage 7, part 2): leftover choices (text parity), relic slots, building pictures, trait
// icons and small reads. Pure rendering: every button sends a listed choice (D-0201); numbers come from state, previews and
// the engine's read helpers.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, GameState, Lean, Material, Merc, Quality, Quest, Relic, RelicSlotRef, Want } from '../../engine/types';
import { TypeIcon } from '../TypeIcon';
import { typeLabel } from '../../engine/data';
import { P, modChips, modStar, modText, ATTR_GLYPH, RELIC_NODE, TYPE_GLYPH, askText, roomEffectText, slotUnit, qualityGlyph, relicIn, slotAsk, slotFits, slotName, slotOpen, slotFit, slotWants, traitGlyph, traitText, traitWants, unfitText, typeLeans, effStar, placeBuys, placeBuyName, type GoodLine, type SlotFit } from '../../engine/index';
import { LeanChip, QualityStar, StarRow, ValueChip, starNum, tipProps } from '../icons';
import { MOD_ICON, TYPE_ICON, buildingImg, findChoice, goodIcon, hireWarning, r1 } from '../look';
import { GoodIcon } from '../GoodIcon';
import { ChoiceBtn, Stars, type Send } from '../ui';
import { Badge, Chip, Cost, Gauge, Modal, Popover, Slot, tip } from '../kit';
export { LeanChips } from '../icons';
import './base.css';

/** A quest's enemy type's Weak / Resist as chips (the contract poster's, and the fight stage's top row); D-1000: Weak a flat x2, the Resist with its star. */
export function TypeChips({ q }: { q: Quest }) {
  const rs = q.resist ? modStar(q, 'Resist') : 0;
  return <>
    {q.weak && <Chip size="sm" tone="ok" icon={<><span className="qb-tri up">▲</span>{TYPE_ICON[q.weak]}</>} tip={[`Weak: ${typeLabel(q.weak)}`, `${typeLabel(q.weak)} hits x${P.fight.typeWeak}`]} />}
    {q.resist && <span className="qb-modchip" data-testid="mod-chip" data-mod="Resist"><Chip size="sm" tone="bad" icon={<><span className="qb-tri down">▼</span>{TYPE_ICON[q.resist]}</>} tip={[`Resist: ${typeLabel(q.resist)} · ${starNum(rs)}`, modText('Resist', rs)]} /><StarRow n={rs} size="xs" tip={false} /></span>}
  </>;
}
/** A quest's battle traits as chips, each tip with the class it wants (D-0556 item 7); D-1000: each starred mod's star under it, in its rarity colour (D-0996). */
export function ModChips({ q }: { q: Quest }) {
  const want = traitWants(q);
  return <>{modChips(q).map(c => (
    <span key={c.mod} className="qb-modchip" data-testid="mod-chip" data-mod={c.mod}>
      <Chip size="sm" icon={MOD_ICON[c.mod] ?? '❔'} tip={[c.star ? `${c.mod} · ${starNum(c.star)}` : c.mod, c.text, want.find(w => w.trait === c.mod)?.wants]} />
      {c.star != null && <StarRow n={c.star} size="xs" tip={false} />}
    </span>
  ))}</>;
}

/**
 * D-1157 (D-1103 point 643: "ONCE the market is build, add a qol where i you missing rss AND the rss is sold in market, for the resarch
 * button add a button of "purchase and ugprade""): the "Buy & upgrade (N g)" button beside a buy short only of goods the stall sells:
 * the listed buyAndUpgrade choice (the engine offers it only then), its tip the goods it buys first and their price. Nothing without it.
 */
export function TopUpBtn({ c, send, verb = 'upgrade', kind = 'small' }: { c: Choice | undefined; send: Send; verb?: 'upgrade' | 'build'; kind?: string }) {
  if (!c) return null;
  const p = c.preview as { stallGold?: number; goods?: { good: string; units: number; gold: number }[] } | undefined, gold = p?.stallGold ?? 0;
  const lines = (p?.goods ?? []).map(x => `${x.units < 0.1 ? Math.ceil(x.units * 100) / 100 : r1(x.units)} ${x.good}: ${x.gold} g`);
  return (
    <span className="topup" data-testid="topup">
      <ChoiceBtn c={c} send={send} kind={`${kind} topup-btn`} title={verb === 'build' ? 'Buy & build' : 'Buy & upgrade'} more={['Buys the missing goods at the stall first:', ...lines, `then ${verb === 'build' ? 'builds' : 'buys'} it (${gold} g at the stall on top of its cost)`]}>
        {verb === 'build' ? 'Buy & build' : 'Buy & upgrade'} ({gold} g)
      </ChoiceBtn>
    </span>
  );
}

export const byPos = (s: GameState): BuildingState[] => Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos);
export const sameSlot = (a: RelicSlotRef | null | undefined, b: RelicSlotRef): boolean => !!a && JSON.stringify(a) === JSON.stringify(b);

/**
 * The designer, 2026-11-20 ("buy a room directly from dormitory, instead of in research"; "same with job slots"): the building's place
 * buys on its own screen (engine placeBuys: rooms or cells, its Jobs' places), each the open screen's listed `buy` choice for the node
 * ("Buy a room" and its price); greyed with the engine's reason in the open when it can't be bought now. Research keeps them too.
 */
export function PlaceBuys({ s, name, cs, send, className }: { s: GameState; name: string; cs: Choice[]; send: Send; className?: string }) {
  const ns = placeBuys(s, name);
  if (!ns.length) return null;
  return (
    <div className={`pb-list${className ? ` ${className}` : ''}`} data-testid="place-buys">
      {ns.map(n => {
        const c = findChoice(cs, 'buy', x => x.building === name && x.node === n.key), why = n.why.join(' · ') || 'Not now';
        return (
          <div key={n.key} className={`pb-row${c ? '' : ' off'}`} data-testid="place-buy" data-node={n.key}>
            <ChoiceBtn c={c} send={send} kind="small go" title={n.line} why={why}>{`Buy ${placeBuyName(name, n.key)}`} <Cost items={n.chips} size="sm" /></ChoiceBtn>
            <span className="pb-line">{n.line}</span>
            {!c && <span className="pb-why" data-testid="place-buy-why">{why}</span>}
            {!c && <TopUpBtn c={findChoice(cs, 'buyAndUpgrade', x => x.building === name && x.node === n.key)} send={send} />}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The designer, 2026-11-20 ("there should be a warning if you try to hire above your manpower limit"): a Hire button that asks first
 * when the hire would go over the limit (hireWarning: the engine's manpowerWarn), in a confirm with "Hire anyway" and "Cancel";
 * within the limit it sends at once. The engine blocks nothing (D-0839).
 */
export function HireBtn({ s, c, send, kind, why, children }: { s: GameState; c: Choice | undefined; send: Send; kind?: string; why?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const warn = hireWarning(s, c);
  return (
    <>
      <ChoiceBtn c={c} send={x => (warn ? setOpen(true) : send(x))} kind={kind} why={why}>{children}</ChoiceBtn>
      <Modal open={open && !!c} onClose={() => setOpen(false)} title="Hire over the manpower limit?" icon="👥" narrow testid="hire-confirm">
        <p className="warnline" data-testid="hire-confirm-text">{warn}</p>
        <div className="row end">
          <button type="button" className="btn" data-testid="hire-cancel" onClick={() => setOpen(false)}>Cancel</button>
          <button type="button" className="btn go" data-testid="hire-anyway" onClick={() => { setOpen(false); if (c) send(c); }}>Hire anyway</button>
        </div>
      </Modal>
    </>
  );
}

/**
 * Every listed choice this screen does not draw elsewhere (text parity, D-0201): anything the engine offers here stays one
 * click away even when a screen has no widget for it yet.
 */
export function Rest({ cs, send, handled, title = 'More actions', skip = [], open }: { cs: Choice[]; send: Send; handled: string[]; title?: string; skip?: string[]; open?: boolean }) {
  const rest = cs.filter(c => c.id !== 'back' && !skip.includes(c.id) && !handled.includes(c.cmd.t));
  if (!rest.length) return null;
  return (
    <details className="box rest" open={open}>
      <summary className="uh">{title} ({rest.length})</summary>
      <div className="row">{rest.map(c => <button key={c.id} type="button" className="btn small" title={`[${c.id}]`} onClick={() => send(c)}>{c.label}</button>)}</div>
    </details>
  );
}

/** A dropdown of listed choices: picking an option sends it (the Job board's "+ Assign" menus, relic placing). */
export function ChoiceSelect({ list, send, placeholder, label, render }: { list: Choice[]; send: Send; placeholder: string; label: string; render?: (c: Choice) => string }) {
  if (!list.length) return null;
  return (
    <select className="csel" aria-label={label} value="" onChange={e => { const c = list.find(x => x.id === e.target.value); if (c) send(c); }}>
      <option value="">{placeholder}</option>
      {list.map(c => <option key={c.id} value={c.id}>{render ? render(c) : c.label}</option>)}
    </select>
  );
}

/** A building's tier panel when its sheet ships (D-0317), else (the file fails to load) the mock's patterned placeholder. */
export function BuildingArt({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier);
  const [failed, setFailed] = useState<string | null>(null);
  return failed === src ? <span className="picname">{name}<small>tier {tier}</small></span>
    : <img src={src} alt={`${name}, tier ${tier}`} onError={() => setFailed(src)} />;
}

/** A building's picture at a tier. */
export function BuildingPic({ name, tier, children }: { name: string; tier: number; children?: ReactNode }) {
  return <div className="bpic"><BuildingArt name={name} tier={tier} />{children}</div>;
}

export const wantText = (w: Want[]): string => w.map(x => x.value).join(', ') || 'nothing';

/** The entries a relic move would dim next week (the engine's projection in the choice's preview, D-0292). */
const dimsOf = (c: Choice | undefined): { label: string; eff: number }[] => (c?.preview as { dims?: { label: string; eff: number }[] } | undefined)?.dims ?? [];

/**
 * A placed relic's fit (D-0299, one meaning everywhere: the slot score, as the place Popover's 🎯 chip): the 🎯 number, then ✓ when
 * it holds every want, else the wants it holds on a mini Gauge. Both numbers are slotFit's.
 */
function Fit({ r, wants }: { r: Relic; wants: Want[] }) {
  const f = slotFit(r, wants), lines = ['Fit', r1(f.score), f.of ? `holds ${f.hits} of ${f.of} wants` : null];
  return (
    <span className="rs-fitbox" data-testid="relic-fit" {...tip(lines)}>
      <span className="rs-score"><span aria-hidden="true">🎯</span>{r1(f.score)}</span>
      {f.of > 0 && (f.hits === f.of
        ? <span className="rs-ok" aria-label="holds every want">✓</span>
        : <span className="rs-fit"><Gauge size="sm" tone="ok" value={f.hits} max={f.of} label={`${f.hits}/${f.of}`} tip={lines} /></span>)}
    </span>
  );
}

/** One place or swap choice in the socket's Popover: the relic's Type, name and stars, its fit and the gain over the relic there now. */
function PlaceRow({ s, c, slot, send, done }: { s: GameState; c: Choice; slot: RelicSlotRef; send: Send; done: () => void }) {
  const cmd = c.cmd as { relic: string }, r = s.roster.relics.find(x => x.id === cmd.relic);
  const pv = c.preview as { score?: number | null; gain?: number | null } | undefined, dims = dimsOf(c);
  const m = slot.kind === 'building' ? undefined : slotUnit(s, slot); // D-1022: a room's (cell's) relic works on the unit living there
  return (
    <button type="button" className="rs-pick" data-testid="relic-pick" {...tip([c.label, ...(dims.length ? [`dims next week: ${dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}`] : [])], { named: true })} onClick={() => { done(); send(c); }}>
      <TypeIcon type={r?.type} className="rs-pic" />
      <span className="rs-pname">{r?.name ?? cmd.relic}</span>
      {r && <StarRow n={r.craftsmanship} size="xs" tip={false} />}
      {pv?.score != null && <Chip size="sm" icon="🎯" n={pv.score} tip={['Fit', `${r1(pv.score)}`, r ? `holds ${slotFit(r, slotWants(s, slot)).hits} of ${slotWants(s, slot).length} wants` : null]} />}
      {pv?.gain != null && pv.gain !== 0 && <Chip size="sm" delta={pv.gain} tip={['Gain over the relic there now', `${pv.gain > 0 ? '+' : ''}${r1(pv.gain)}`]} />}
      {m && r && <span className="rs-eff">{roomEffectText(r, m)}</span>}
      {dims.length > 0 && <Badge kind="lowEff" tip={['Dims next week', ...dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`)]} />}
    </button>
  );
}

/**
 * A relic socket (building, room or cell, D-0300, D-0427, D-1022; ui-language.md "RelicSocket"): a Slot with the
 * placed relic's Type picture and Craftsmanship stars, or the asked Type's picture faint when empty, fainter under the lock (D-0589); the wants as icons in the tip; the fit
 * as ✓ or a mini Gauge; place and swap from a Popover of the listed choices with their fit and gain chips; take out as × (the listed
 * choice). A closed slot shows nothing, or with `closed` a locked Slot with the reason in its tip.
 */
export function RelicSocket({ s, cs, send, slot, closed }: { s: GameState; cs: Choice[]; send: Send; slot: RelicSlotRef; closed?: boolean }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  const ask = slotAsk(s, slot), askPic = <TypeIcon type={ask[0]} className="k-slot-pic" />; // D-0589: one Type (an old save's second one is in the tip)
  if (!slotOpen(s, slot)) return closed ? <span className="rsock" data-testid="relic-socket">
    <Slot state="locked" size="sm" label="Relic slot" tip={['Relic slot not open', slot.kind === 'building' ? `opens with ${RELIC_NODE}` : 'opens with an upgrade on Research', `takes ${askText(s, slot)}`]}>{ask.length > 0 && askPic}</Slot>
  </span> : null;
  const r = relicIn(s, slot), wants = slotWants(s, slot);
  const place = cs.filter(c => c.cmd.t === 'placeRelic' && sameSlot(c.cmd.slot, slot));
  const take = cs.find(c => c.cmd.t === 'unplaceRelic' && r && c.cmd.relic === r.id);
  const m = slot.kind === 'building' ? undefined : slotUnit(s, slot); // D-1022: a room's (cell's) relic works on the unit living there
  const score = r ? slotFit(r, wants).score : 0, unfit = unfitText(s, slot);
  const lines = [
    r ? `${TYPE_GLYPH[r.type] ?? '🏺'} ${r.name}` : 'Empty relic slot',
    `takes ${ask.map(t => `${TYPE_GLYPH[t] ?? ''} ${t}`).join(' or ') || askText(s, slot)}`,
    wants.length ? `wants ${wants.map(w => `${qualityGlyph(w.group, w.value)} ${w.value}`).join(' ')}` : null,
    r ? `fit ${r1(score)}` : null,
    r && m ? roomEffectText(r, m) : null,
    place.length ? (r ? 'Tap to swap' : 'Tap to place') : !r ? 'No loose relic fits' : null,
  ];
  const open = place.length ? (e: { currentTarget: HTMLElement }) => setAt(e.currentTarget) : undefined;
  return (
    <span className="rsock" data-testid="relic-socket">
      {r
        ? <Slot state="filled" size="sm" label={lines[0]!} tip={lines} onClick={open}><span className="rs-in"><TypeIcon type={r.type} className="rs-ic" /><StarRow n={r.craftsmanship} size="xs" tip={false} /></span></Slot>
        : <Slot state={place.length ? 'empty' : 'ghost'} size="sm" icon={askPic} label={lines[0]!} tip={lines} onClick={open} />}
      {r && <Fit r={r} wants={wants} />}
      {take && <button type="button" className="rs-x" aria-label={`Take ${r!.name} out`} {...tip([take.label], { named: true })} onClick={() => send(take)}>×</button>}
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title={r ? 'Swap' : 'Place'} testid="relic-pop">
        <div className="rs-picks">{place.map(c => <PlaceRow key={c.id} s={s} c={c} slot={slot} send={send} done={() => setAt(null)} />)}</div>
        {unfit && <span className="note small">{unfit}</span>}
      </Popover>
    </span>
  );
}

/** The old name (Merc, Housing): the socket, a closed one as a locked Slot with its reason. `compact` is accepted and changes nothing. */
export function RelicSlot(p: { s: GameState; cs: Choice[]; send: Send; slot: RelicSlotRef; compact?: boolean }) {
  return <RelicSocket s={p.s} cs={p.cs} send={p.send} slot={p.slot} closed />;
}

// ------------------------------------------------------------ traits and attributes (v4's emoji, ui-ai.md "Icons")

/** X2: a trait's glyph and an attribute's, from the engine's one icon registry (data/icons.ts). */
export const traitIcon = (kind: string, name: string): string => traitGlyph(kind, name);
export const ATTR_ICON: Record<string, string> = ATTR_GLYPH;
export const ATTR_DOES: Record<string, string> = { STR: 'damage', DEX: 'attack speed', CON: 'HP', INT: 'non-battle skills', CHA: 'quest gold' };

export const unitOf = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id);
export const relicWhere = (s: GameState, r: Relic): string => (!r.slot ? 'not placed' : r.slot.kind === 'building' ? r.slot.building : `${r.slot.kind === 'room' ? 'Room' : 'Cell'} ${r.slot.index + 1}`);

// ------------------------------------------------------------ Materials, relics and where a relic fits (D-0427, D-0426 item 5)

/** A quality as a chip: "Style: Tribal ★★★"; lit when a slot wants it. */
export function QChip({ q, hit, craft }: { q: Quality; hit?: boolean; craft?: number }) {
  return <QualityStar group={q.group} value={q.value} star={q.star} hit={hit} eff={craft != null ? effStar(q, craft) : undefined} />;
}
/** A Material's chips (relics.md section 1): its Value, its qualities, its traits, then the Types it suits (its Type leans). */
export function MaterialChips({ g }: { g: Material }) {
  const lean = g.leans.filter(l => l.hit && l.kind !== 'Type').map(l => `${l.group}:${l.name}`);
  return (
    <>
      <div className="qchips"><ValueChip value={g.value} />{g.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} lean={lean.includes(`${q.group}:${q.value}`)} />)}
        {g.traits.map(t => <span key={t} className="chip tr">{traitText(t)}</span>)}</div>
      {typeLeans(g).length > 0 && <div className="qchips">
        {typeLeans(g).map(l => <LeanChip key={l.name} l={l} material extra="The Forge orders this Type first" />)}
      </div>}
    </>
  );
}
/** A Material as a card (the forge shelf, Stock, Unknowns); a button when it picks it. */
export function MaterialCard({ g, sel, onPick, children }: { g: Material; sel?: boolean; onPick?: () => void; children?: ReactNode }) {
  const body = <><span className="row"><b>🪨 {g.name}</b> <StarRow n={g.star} tip={[`Star ${starNum(g.star)}`, 'its rarity']} focus /></span><MaterialChips g={g} />{g.text && <span className="note small flav">{g.text}</span>}{children}</>;
  return onPick ? <button type="button" className={`matcard${sel ? ' sel' : ''}`} onClick={onPick} aria-pressed={sel}>{body}</button> : <div className={`matcard${sel ? ' sel' : ''}`}>{body}</div>;
}
/** A relic's card: Type, Craftsmanship, qualities, traits with their effects (the forge's reveal, Stock). */
/** A relic inline (Unknowns, Stock's placed list): its Craftsmanship as a star row, its qualities as quality stars, its traits. */
export function RelicChips({ r }: { r: Relic }) {
  return (
    <span className="chips">
      <StarRow n={r.craftsmanship} tip={[`Craftsmanship ${starNum(r.craftsmanship)}`]} focus />
      <ValueChip value={r.value} />
      {r.qualities.map((q, i) => <QChip key={i} q={q} craft={r.craftsmanship} />)}
      {r.traits.map(t => <span key={t} className="chip tr">{traitText(t)}</span>)}
    </span>
  );
}
export function RelicCard({ r, s, children, luck, expected }: { r: Relic; s: GameState; children?: ReactNode; luck?: string; expected?: number }) {
  return (
    <div className="relcard">
      <div className="row spread"><span><b><TypeIcon type={r.type} /> {r.name}</b> <span className="note">· {r.type}</span> <ValueChip value={r.value} /></span><span className="chip">{relicWhere(s, r)}</span></div>
      <div className="row">Craftsmanship <StarRow n={r.craftsmanship} size="lg" tip={[`Craftsmanship ${starNum(r.craftsmanship)}`]} focus />
        {expected != null && <span className="note small row">(shown {expected}★, Material <Stars n={r.star} />)</span>}
        {luck && <span className={luck === 'lucky' ? 'lucky' : luck === 'unlucky' ? 'unlucky' : 'note small'}>{luck}</span>}</div>
      <div className="qchips">{r.qualities.map((q, i) => <QChip key={i} q={q} craft={r.craftsmanship} />)}</div>
      <div className="qchips">{r.traits.length ? r.traits.map(t => <span key={t} className="chip tr">{traitText(t)}</span>) : <span className="note small">No traits.</span>}</div>
      {r.text && <span className="note small flav">{r.text}</span>}
      {children}
    </div>
  );
}
/** A slot's wants as chips, lit where the relic holds that quality (the mock's "where it fits"). */
function WantChips({ s, f, r }: { s: GameState; f: SlotFit; r: Relic }) {
  const ws = slotWants(s, f.slot);
  if (!ws.length) return null;
  const held = slotFit(r, ws).held;
  return <div className="qchips">{ws.map((w, i) => <span key={i} className={`chip${held[i] ? ' hit' : ''}`}>{w.group}: {w.value}</span>)}</div>;
}
/**
 * D-0426 item 5: every open slot as seen from one relic: its asked Type, what is there now, the score and the gain; with `cs`, a Place / Swap button per fitting slot (the engine's listed placeRelic choice). The
 * slots of the wrong Type fold away under one line. `expected`: a draft's expected relic (no buttons; forge.md "where it would fit").
 */
export function FitList({ s, r, cs, send, expected }: { s: GameState; r: Relic; cs?: Choice[]; send?: Send; expected?: boolean }) {
  const fs = slotFits(s, r), ok = fs.filter(f => f.fits), off = fs.filter(f => !f.fits);
  const choiceOf = (f: SlotFit): Choice | undefined => cs?.find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === r.id && sameSlot(c.cmd.slot, f.slot));
  return (
    <div className="fitlist">
      {ok.length ? ok.map((f, i) => {
        const c = choiceOf(f);
        return (
          <div key={i} className="fitrow">
            <div className="row spread">
              <span><b>{f.name}</b> <span className="note small">takes {f.ask.join(' or ')}</span></span>
              <span className="mono fitscore">{`${f.score}${f.cur ? ` (${f.gain >= 0 ? '+' : ''}${f.gain})` : ''}`}</span>
            </div>
            <span className="note small">{expected ? 'expected: ' : ''}{f.effect}{f.cur ? ` · now ${f.cur.name}, score ${f.now}` : ' · empty'}</span>
            <WantChips s={s} f={f} r={r} />
            {cs && send && <div className="row end"><ChoiceBtn c={c} send={send} kind={`small${f.cur ? '' : ' go'}`} why="Not listed now">{f.cur ? `Swap out ${f.cur.name}` : 'Place here'}</ChoiceBtn></div>}
          </div>
        );
      }) : <p className="note">No open slot takes a {r.type} now.</p>}
      {off.length > 0 && <details className="offlist"><summary className="note small">Wrong Type for {off.length} slot{off.length > 1 ? 's' : ''}</summary>
        {off.map((f, i) => <div key={i} className="note small">{f.name}: takes {f.ask.join(' or ')}</div>)}</details>}
    </div>
  );
}

/** A signed change ("+0.4", "−0.6"). */
export const signed = (n: number): string => (n > 1e-9 ? `+${r1(n)}` : n < -1e-9 ? `−${r1(-n)}` : '0');

/**
 * D-0348, D-0451: every good with its stock and this week's forecast (made, used, net, after), how many weeks it lasts and where it
 * is made: the engine's stockView lines. The Stock screen (the same read in the text UI's Stock; the left bar shows them by group).
 * `focus`: the good the left bar's Goods list opened the Stock on, lit and scrolled to.
 */
export function GoodsTable({ goods, compact, focus }: { goods: GoodLine[]; compact?: boolean; focus?: string | null }) {
  if (!goods.length) return <p className="note">No goods.</p>;
  return (
    <div className="scroll"><table className={`tbl${compact ? ' compact' : ''}`}>
      <thead><tr><th>Good</th><th className="num">Stock</th><th className="num">Made / wk</th><th className="num">Used / wk</th><th className="num">Net</th><th className="num">After</th><th>Made at</th></tr></thead>
      <tbody>{goods.map(g => (
        <tr key={g.good} data-good={g.good} className={`${g.low ? 'warnrow' : ''}${focus === g.good ? ' focusrow' : ''}`}>
          <td className="nw"><GoodIcon good={g.good} /> {g.good} <span className="note small">T{g.tier || '?'}</span></td>
          <td className="num"><b>{r1(g.stock)}</b></td>
          <td className="num">{g.made ? r1(g.made) : '–'}</td>
          <td className="num">{g.used ? r1(g.used) : '–'}</td>
          <td className={`num ${g.low ? 'bad' : g.net > 0 ? 'good' : ''}`}>{signed(g.net)}{g.weeks != null ? <span className="note small"> · {g.weeks} wk</span> : null}</td>
          <td className="num">{r1(g.after)}</td>
          <td className="note">{g.madeAt}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}
