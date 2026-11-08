// Shared pieces for the base screens (stage 7, part 2): leftover choices (text parity), relic slots, building pictures, trait
// icons and small reads. Pure rendering: every button sends a listed choice (D-0201); numbers come from state, previews and
// the engine's read helpers.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, GameState, Lean, Material, Merc, Quality, Relic, RelicSlotRef, Want } from '../../engine/types';
import { RELIC_NODE, askText, equipText, relicIn, relicSummary, slotFits, slotName, slotOpen, slotScore, slotWants, starText, traitText, unfitText, STRENGTH_WORD, leanChance, leanText, skillLeans, typeCostText, typeLeans, type GoodLine, type SlotFit } from '../../engine/index';
import { buildingImg, goodIcon, r1 } from '../look';
import { ChoiceBtn, type Send } from '../ui';
import './base.css';

export const byPos = (s: GameState): BuildingState[] => Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos);
export const sameSlot = (a: RelicSlotRef | null | undefined, b: RelicSlotRef): boolean => !!a && JSON.stringify(a) === JSON.stringify(b);

/**
 * Every listed choice this screen does not draw elsewhere (text parity, D-0201): anything the engine offers here stays one
 * click away even when a screen has no widget for it yet.
 */
export function Rest({ cs, send, handled, title = 'More actions', skip = [] }: { cs: Choice[]; send: Send; handled: string[]; title?: string; skip?: string[] }) {
  const rest = cs.filter(c => c.id !== 'back' && !skip.includes(c.id) && !handled.includes(c.cmd.t));
  if (!rest.length) return null;
  return (
    <details className="box rest">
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

/** A relic slot (building, room, cell or a merc's equipped slot, D-0300, D-0427): the Type it takes, the relic and its score (equipped: its effect), take it out, or place one (the engine's choices and their projections; only relics that fit are offered). */
export function RelicSlot({ s, cs, send, slot, compact }: { s: GameState; cs: Choice[]; send: Send; slot: RelicSlotRef; compact?: boolean }) {
  if (!slotOpen(s, slot)) return compact
    ? <span className="row"><span className="slotrelic" title="No relic slot yet">–</span><span className="note small">relic slot not open · takes {askText(s, slot)}</span></span>
    : <span className="note small">{slot.kind === 'building'
      ? `Relic slot closed: research ${RELIC_NODE} (opens once a building reaches tier 2); it will take ${askText(s, slot)}.`
      : `Relic slot not open yet (an upgrade of the ${slot.kind === 'cell' ? 'Captive Quarters' : 'Dormitory'}, bought on Research); it will take ${askText(s, slot)}.`}</span>;
  const r = relicIn(s, slot), wants = slotWants(s, slot);
  const place = cs.filter(c => c.cmd.t === 'placeRelic' && sameSlot(c.cmd.slot, slot));
  const take = cs.find(c => c.cmd.t === 'unplaceRelic' && r && c.cmd.relic === r.id);
  return (
    <div className={`relicslot${compact ? ' compact' : ''}`}>
      <div className="row">
        <span className={`slotrelic${r ? ' full' : ''}`} title={r ? relicSummary(r) : 'Empty relic slot'}>{r ? '🏺' : '+'}</span>
        {r ? <span><b>{r.name}</b> <span className="stars">{starText(r.star)}</span> <span className="note">{slot.kind === 'equip' ? equipText(r, s.roster.mercs.find(m => m.id === slot.unit)) : `score ${Math.round(slotScore(r, wants) * 10) / 10}`}</span></span>
          : <span className="note">empty</span>}
        {take && <ChoiceBtn c={take} send={send} kind="small">Take out</ChoiceBtn>}
      </div>
      {dimsOf(take).length > 0 && <span className="warnline small">Taking it out dims next week: {dimsOf(take).map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}</span>}
      <span className="note small">takes {askText(s, slot)}{slot.kind === 'equip' ? ' · its Skill and Attribute qualities work on the merc' : ` · wants ${wantText(wants)}`}</span>
      {unfitText(s, slot) && <span className="note small">{unfitText(s, slot)}</span>}
      <ChoiceSelect list={place} send={send} label="Place a relic" placeholder={r ? 'Swap in a relic…' : 'Place a relic…'} render={c => c.label.replace(/^Place /, '')} />
    </div>
  );
}

// ------------------------------------------------------------ traits and attributes (v4's emoji, ui-ai.md "Icons")

const RACE_ICON: Record<string, string> = { human: '🧑', wolfkin: '🐺', catfolk: '🐱', elf: '🧝', dragonkin: '🐉', orc: '👹' };
const KIND_TRAIT_ICON: Record<string, string> = { race: '🧬', gender: '⚥', background: '📜', body: '💪', mark: '✳️', personality: '🎭', mood: '🌤️', injury: '✚' };
export const traitIcon = (kind: string, name: string): string =>
  kind === 'race' ? RACE_ICON[name.toLowerCase()] ?? '🧬' : kind === 'gender' ? (/woman/i.test(name) ? '♀' : '♂') : KIND_TRAIT_ICON[kind] ?? '•';
export const ATTR_ICON: Record<string, string> = { STR: '💪', DEX: '🤸', CON: '❤️', INT: '🧠', CHA: '💬' };
export const ATTR_DOES: Record<string, string> = { STR: 'damage', DEX: 'attack speed', CON: 'HP', INT: 'non-battle skills', CHA: 'quest gold' };

export const unitOf = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id);
export const relicWhere = (s: GameState, r: Relic): string => (!r.slot ? 'not placed' : r.slot.kind === 'building' ? r.slot.building : r.slot.kind === 'equip' ? slotName(s, r.slot) : `${r.slot.kind === 'room' ? 'Room' : 'Cell'} ${r.slot.index + 1}`);

// ------------------------------------------------------------ Materials, relics and where a relic fits (D-0427, D-0426 item 5)

/** A quality as a chip: "Style: Tribal ★★★"; lit when a slot wants it. */
export function QChip({ q, hit }: { q: Quality; hit?: boolean }) {
  return <span className={`chip q${hit ? ' hit' : ''}`}>{q.group}: {q.value} <span className="stars">{starText(q.star)}</span></span>;
}
/** A Material's chips (forge.md rule 1, D-0466): its found qualities, then its Type and Skill leans with their strengths (the forge's cost by strength). */
export function MaterialChips({ g }: { g: Material }) {
  return (
    <>
      <div className="qchips">{g.qualities.map((q, i) => <QChip key={i} q={q} />)}</div>
      <div className="qchips">{typeLeans(g).map(l => <span key={l.name} className="chip aff" title={`A Type lean: forging it as this Type costs less by its strength (${typeCostText(g, l.name as never)})`}>{leanText(l)}</span>)}{skillLeans(g).map(l => <span key={l.name} className="chip lean" title="A Skill lean: naming this Skill is cheaper by its strength; an unaimed forge usually follows one">{leanText(l)}</span>)}</div>
    </>
  );
}
/** D-0466, D-0467: a ticket's leans as chips, each with its strength word. */
export function LeanChips({ leans }: { leans: readonly Lean[] }) {
  return <span className="qchips">{leans.length ? leans.map((l, i) => <span key={i} className={`chip lean s-${l.strength}`} title={`${STRENGTH_WORD[l.strength]}: ${Math.round(leanChance(l) * 100)}% it applies${l.star != null ? '; its star rolls from the lean up' : ''}`}>{leanText(l)}</span>) : <span className="chip">no leans</span>}</span>;
}
/** A Material as a card (the forge shelf, Stock, Unknowns); a button when it picks it. */
export function MaterialCard({ g, sel, onPick, children }: { g: Material; sel?: boolean; onPick?: () => void; children?: ReactNode }) {
  const body = <><span><b>🪨 {g.name}</b> <span className="stars">{starText(g.star)}</span> <span className="note small">L{g.level}</span></span><MaterialChips g={g} />{g.text && <span className="note small flav">{g.text}</span>}{children}</>;
  return onPick ? <button type="button" className={`matcard${sel ? ' sel' : ''}`} onClick={onPick} aria-pressed={sel}>{body}</button> : <div className={`matcard${sel ? ' sel' : ''}`}>{body}</div>;
}
/** A relic's card: Type, Craftsmanship, qualities, traits with their effects (the forge's reveal, Stock). */
export function RelicCard({ r, s, children, luck, expected }: { r: Relic; s: GameState; children?: ReactNode; luck?: string; expected?: number }) {
  return (
    <div className="relcard">
      <div className="row spread"><span><b>🏺 {r.name}</b> <span className="note">· {r.type} · L{r.level}</span></span><span className="chip">{relicWhere(s, r)}</span></div>
      <div className="row">Craftsmanship <span className="bigstar">{starText(r.craftsmanship)}</span>
        {expected != null && <span className="note small">(shown {expected}★, Material {starText(r.star)})</span>}
        {luck && <span className={luck === 'lucky' ? 'lucky' : luck === 'unlucky' ? 'unlucky' : 'note small'}>{luck}</span>}</div>
      <div className="qchips">{r.qualities.map((q, i) => <QChip key={i} q={q} />)}</div>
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
  return <div className="qchips">{ws.map((w, i) => <span key={i} className={`chip${r.qualities.some(q => q.group === w.group && q.value === w.value) ? ' hit' : ''}`}>{w.group}: {w.value}</span>)}</div>;
}
/**
 * D-0426 item 5: every open slot as seen from one relic: its asked Type, what is there now, the score (or, for an equipped slot,
 * what it does) and the gain; with `cs`, a Place / Swap button per fitting slot (the engine's listed placeRelic choice). The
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
              <span className="mono fitscore">{f.score != null ? `${f.score}${f.cur ? ` (${f.gain! >= 0 ? '+' : ''}${f.gain})` : ''}` : 'equip'}</span>
            </div>
            <span className="note small">{expected ? 'expected: ' : ''}{f.effect}{f.cur ? ` · now ${f.cur.name}${f.now != null ? `, score ${f.now}` : `: ${f.curEffect}`}` : ' · empty'}</span>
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
 * is made: the engine's stockView lines. The Stock screen and the resource panel's expanded list (the same read in the text UI's Stock).
 */
export function GoodsTable({ goods, compact }: { goods: GoodLine[]; compact?: boolean }) {
  if (!goods.length) return <p className="note">No goods.</p>;
  return (
    <div className="scroll"><table className={`tbl${compact ? ' compact' : ''}`}>
      <thead><tr><th>Good</th><th className="num">Stock</th><th className="num">Made / wk</th><th className="num">Used / wk</th><th className="num">Net</th><th className="num">After</th><th>Made at</th></tr></thead>
      <tbody>{goods.map(g => (
        <tr key={g.good} className={g.low ? 'warnrow' : ''}>
          <td className="nw">{goodIcon(g.good)} {g.good} <span className="note small">T{g.tier || '?'}</span></td>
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
