// Shared pieces for the base screens (stage 7, part 2): leftover choices (text parity), relic slots, building pictures, trait
// icons and small reads. Pure rendering: every button sends a listed choice (D-0201); numbers come from state, previews and
// the engine's read helpers.

import { useState, type ReactNode } from 'react';
import type { BuildingState, Choice, GameState, Merc, Relic, RelicSlotRef, Want } from '../../engine/types';
import { askText, equipText, relicIn, relicSummary, slotName, slotOpen, slotScore, slotWants, starText, unfitText } from '../../engine/index';
import { buildingImg } from '../look';
import { ChoiceBtn, type Send } from '../ui';
import './base.css';

export const byPos = (s: GameState): BuildingState[] => Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos);
export const sameSlot = (a: RelicSlotRef | null | undefined, b: RelicSlotRef): boolean => !!a && JSON.stringify(a) === JSON.stringify(b);

/**
 * Every listed choice this screen does not draw elsewhere (text parity, D-0201): anything the engine offers here stays one
 * click away even when a screen has no widget for it yet.
 */
export function Rest({ cs, send, handled, title = 'More actions' }: { cs: Choice[]; send: Send; handled: string[]; title?: string }) {
  const rest = cs.filter(c => c.id !== 'back' && !handled.includes(c.cmd.t));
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
  if (!slotOpen(s, slot)) return compact ? <span className="slotrelic" title="No relic slot yet">–</span> : null;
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
