// Shared pieces for the base screens (stage 7, part 2): leftover choices (text parity), a unit's relic (D-1179), building pictures, trait
// icons and small reads. Pure rendering: every button sends a listed choice (D-0201); numbers come from state, previews and
// the engine's read helpers.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, Command, GameState, Lean, Merc, Quality, Quest, Relic, StepResult } from '../../engine/types';
import { TypeIcon } from '../TypeIcon';
import { typeLabel } from '../../engine/data';
import { P, choices, holdOrder, modChips, ATTR_GLYPH, canHoldRelic, heldRelicLine, holderOf, relicFor, relicMenuOpen, relicOf, traitGlyph, traitWants, placeBuys, placeBuyName, buildingTree, type GoodLine, type LevelGate } from '../../engine/index';
import { QualityStar, StarRow, ValueChip, starNum, tipProps } from '../icons';
import { MOD_ICON, TYPE_ICON, buildingImg, findChoice, goodIcon, hireWarning, r1 } from '../look';
import { GoodIcon } from '../GoodIcon';
import { ChoiceBtn, type Send } from '../ui';
import { Badge, Chip, Cost, Gauge, IconBtn, Modal, Popover, Slot, tip } from '../kit';
export { LeanChips } from '../icons';
import './base.css';
import './relics.css'; // D-1179: UnitRelic's badges

/** D-1189 (D-1103 point 774): the Morale (Terror) the next level and the one after need, as chips from levelGate's `ahead` (green once
 *  reached, red when out of reach over the manpower limit): "🙂 42 Lv 6  🙂 55 Lv 7". */
export function AheadChips({ g, size = 'sm' }: { g: LevelGate; size?: 'sm' | 'md' }) {
  if (!g.ahead.length) return null;
  const icon = g.stat === 'Terror' ? '⛓' : '🙂';
  return (
    <span className="k-ahead" data-testid="gate-ahead">
      {g.ahead.filter(a => a.need !== 0).map(a => ( /* a level that needs no Morale (Lv 2) shows no chip */
        <Chip key={a.level} size={size} icon={icon} n={a.need ?? '—'} text={`Lv ${a.level}`} tone={a.need != null && g.morale >= a.need ? 'ok' : 'plain'} short={a.need == null}
          tip={[`Lv ${a.level}`, a.need != null ? `needs ${g.stat} ${r1(a.need)}` : 'out of reach while over the manpower limit', a.need != null ? (g.morale >= a.need ? 'reached' : `${r1(a.need - g.morale)} to go`) : null]} />
      ))}
    </span>
  );
}

/** A quest's enemy type's Weak / Resist as chips (the contract poster's, and the fight stage's top row); D-1000: Weak a flat x2; D-1185: Resist a flat x0.5, no star. */
export function TypeChips({ q }: { q: Quest }) {
  return <>
    {q.weak && <Chip size="sm" tone="ok" icon={<><span className="qb-tri up">▲</span>{TYPE_ICON[q.weak]}</>} tip={[`Weak: ${typeLabel(q.weak)}`, `${typeLabel(q.weak)} hits x${P.fight.typeWeak}`]} />}
    {q.resist && <span className="qb-modchip" data-testid="mod-chip" data-mod="Resist"><Chip size="sm" tone="bad" icon={<><span className="qb-tri down">▼</span>{TYPE_ICON[q.resist]}</>} tip={[`Resist: ${typeLabel(q.resist)}`, `${typeLabel(q.resist)} hits x${P.fight.typeResist}`]} /></span>}
  </>;
}
/** A quest's battle traits as chips, each tip with the class it wants (D-0556 item 7); no stars (R99). */
export function ModChips({ q }: { q: Quest }) {
  const want = traitWants(q);
  return <>{modChips(q).map(c => (
    <span key={c.mod} className="qb-modchip" data-testid="mod-chip" data-mod={c.mod}>
      <Chip size="sm" icon={MOD_ICON[c.mod] ?? '❔'} tip={[c.mod, c.text, want.find(w => w.trait === c.mod)?.wants]} />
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

export const byPos = (s: GameState): BuildingState[] => holdOrder(s).map(n => s.base.buildings[n]!);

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

// ------------------------------------------------------------ a unit's relic, read only (D-1179: every relic action is on the Relic menu)

/**
 * D-1179: walk to the Relic menu through listed choices only (back until the base lists it, at most four hops, as walkToResearch), then
 * pick `unit` there (its rpu choice) when given.
 */
export function walkToRelics(cs: Choice[], act: (cmd: Command) => StepResult | null, unit?: string): void {
  let now = cs;
  for (let hop = 0; hop < 5; hop++) {
    if (unit) { const pick = now.find(c => c.cmd.t === 'open' && c.cmd.screen === 'relics' && c.cmd.id === unit); if (pick) { act(pick.cmd); return; } }
    const go = now.find(c => c.cmd.t === 'open' && c.cmd.screen === 'relics' && !c.cmd.id);
    const step = go ?? now.find(c => c.cmd.t === 'back'), r = step ? act(step.cmd) : null;
    if (!r) return;
    if (go && !unit) return;
    now = choices(r.state);
  }
}

/**
 * D-1179: the relic a unit holds, read only (building, room and cell screens, the unit card): its Type picture and stars, its name and
 * one key number (power), "Wrong Type: half effect" and "works from week N" in the open; empty, the Type it wants faint. With `act`, a
 * Relic menu button that opens the menu on this unit (once the Reliquary stands). `compact`: the picture and badges only, the line in
 * the tip and the label.
 */
export function UnitRelic({ s, u, cs, act, compact }: { s: GameState; u: Merc; cs?: Choice[]; act?: (cmd: Command) => StepResult | null; compact?: boolean }) {
  const r = relicOf(s, u.id), f = r ? relicFor(s, u, r) : null, line = heldRelicLine(s, u);
  const go = act && cs && relicMenuOpen(s) && canHoldRelic(s, u.id) ? () => walkToRelics(cs, act, u.id) : undefined;
  const lines = [r ? `${r.name}` : 'No relic', line, `wants ${u.relicType}`, go ? 'Tap for the Relic menu' : null];
  return (
    <span className="ur" data-testid="unit-relic">
      {r
        ? <Slot state="filled" size="sm" label={line} tip={lines} onClick={go}><span className="rs-in"><TypeIcon type={r.type} className="rs-ic" /><StarRow n={r.star} size="xs" tip={false} /></span></Slot>
        : <Slot state="ghost" size="sm" icon={<TypeIcon type={u.relicType} className="k-slot-pic" />} label={line} tip={lines} onClick={go} />}
      {f && <span className="ur-pow" {...tip(['Power', `${f.power}`, 'the stars that land on this unit'])}>⚡{f.power}</span>}
      {f?.wrong && <span className="ur-wrong">Wrong Type: half effect</span>}
      {f?.works && <span className="ur-works">works from week {f.works}</span>}
      {!compact && <span className="ur-line note small">{r ? f!.effect : line}</span>}
      {go && !compact && <button type="button" className="btn small" data-testid="unit-relic-menu" onClick={go}>🏺 Relic menu ▸</button>}
    </span>
  );
}

// ------------------------------------------------------------ traits and attributes (v4's emoji, ui-ai.md "Icons")

/** X2: a trait's glyph and an attribute's, from the engine's one icon registry (data/icons.ts). */
export const traitIcon = (kind: string, name: string): string => traitGlyph(kind, name);
export const ATTR_ICON: Record<string, string> = ATTR_GLYPH;
export const ATTR_DOES: Record<string, string> = { STR: 'damage', DEX: 'attack speed', CON: 'HP', INT: 'non-battle skills', CHA: 'quest gold' };

export const unitOf = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id);
export const relicWhere = (s: GameState, r: Relic): string => (r.holder ? `held by ${holderOf(s, r)?.name ?? '?'}` : 'in the stock'); // D-1179

// ------------------------------------------------------------ relics (D-1178, D-1179)

/** A quality as a chip: "Style: Tribal ★★★"; lit when it lands on a unit. */
export function QChip({ q, hit }: { q: Quality; hit?: boolean }) {
  return <QualityStar group={q.group} value={q.value} star={q.star} hit={hit} />;
}
/** A relic inline (Unknowns, Stock's placed list): its star as a star row, its Value and its qualities as quality stars. */
export function RelicChips({ r }: { r: Relic }) {
  return (
    <span className="chips">
      <StarRow n={r.star} tip={[`Star ${starNum(r.star)}`, 'its rarity']} focus />
      <ValueChip value={r.value} />
      {r.qualities.map((q, i) => <QChip key={i} q={q} />)}
    </span>
  );
}
/** A relic's card (a find's reveal, Stock): Type and subtype, star, Value, qualities. */
export function RelicCard({ r, s, children }: { r: Relic; s: GameState; children?: ReactNode }) {
  return (
    <div className="relcard">
      <div className="row spread"><span><b><TypeIcon type={r.type} /> {r.name}</b> <span className="note">· {r.type}{r.subtype ? ` (${r.subtype})` : ''}</span> <ValueChip value={r.value} /></span><span className="chip">{relicWhere(s, r)}</span></div>
      <div className="row">Star <StarRow n={r.star} size="lg" tip={[`Star ${starNum(r.star)}`, 'its rarity']} focus /></div>
      <div className="qchips">{r.qualities.map((q, i) => <QChip key={i} q={q} />)}</div>
      {r.text && <span className="note small flav">{r.text}</span>}
      {children}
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

/** 🌳 Upgrades: the open choice to a room's own upgrade screen (D-1192), on its card and on every room screen the hold opens (D-1103 point 950);
 *  the count of what it can buy now as a Badge, the same as the hold's ▲N. Nothing when the room is not built. */
export function Upgrades({ s, name, cs, send, label }: { s: GameState; name: string; cs: Choice[]; send: Send; label?: boolean }) {
  const go = findChoice(cs, 'open', c => c.screen === 'research' && c.id === name);
  if (!go) return null;
  const ready = buildingTree(s, name).ready;
  return <span data-testid="card-upgrades" data-building={name}><IconBtn icon="🌳" tip={[label ? `${name}: upgrades` : 'Upgrades', ready ? `▲${ready} can be bought now` : 'nothing to buy now']} badge={ready || undefined} c={go} send={send} /></span>;
}
