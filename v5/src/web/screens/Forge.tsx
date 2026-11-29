// The Forge, the relic forge's own building (D-0427, D-0802, D-0803, D-1096; docs/design/relics.md, forge.md; ui-language.md): an anvil, not a form.
// Top: the Forge's one Forger place (JobSlots: the listed assign / unassign) and the week's verdict, written. Left, the shelf: the Materials
// held, each with its Value written; a press puts one on the Forge (fm); below, the relics the Forger as planned would raise (fr, re-forge);
// Take off removes it (fcl). Centre, the anvil: what is on the Forge: the key number is the Craftsmanship the Forger gives (a big star row),
// the Value after the Type pick's cut, the qualities at the stars they will work at, the Type tiles (fty). Right, the fits. After a week
// that made (or re-forged) a relic, the reveal and Place or Swap on its fits. Every number is the engine's (forgePreview, the choices'
// previews, askedBy, slotFits, lastForged); every button a listed choice; Rest keeps the rest reachable.

import type { Choice, GameState, Material, Merc, Relic, RelicSlotRef } from '../../engine/types';
import { RELIC_TYPES } from '../../engine/data';
import {
  P, FORGE, askedBy, buildCost, costText, draftRelic, effStar, forgeOpen, forgePreview, forgerNow, lastForged, normDraft, qualityGlyph, relicSlotGuide,
  slotFit, slotFits, slotWants, traitText, typeLeans, valueStar, type ForgePreview, type SlotFit,
} from '../../engine/index';
import { KIND_ICON, buildingImg, byId, r1 } from '../look';
import { ChoiceBtn } from '../ui';
import { LeanChip, QualityStar, StarRow, ValueChip, starNum } from '../icons';
import { qualityIcon } from '../AttrIcon';
import { Badge, Chip, PortraitCard, ScreenHead, tip } from '../kit';
import { Rest, relicWhere, sameSlot, unitOf } from './parts';
import { JobSlots } from './JobSlots';
import { goStep, screenPath } from './common';
import type { ScreenProps } from './props';
import './forge.css';
import { SkillIcon } from '../SkillIcon';
import { TypeIcon } from '../TypeIcon';

type Send = (c: Choice) => void;
const MAT = KIND_ICON.material ?? '🪨';
/** A choice's forge preview (forgeChoices' previewOf). */
const pv = (c: Choice | undefined): { craft?: number; value?: number; valueStar?: number } => (c?.preview ?? {}) as { craft?: number; value?: number; valueStar?: number };
const cut = (): number => Math.round(P.relic.pickCut * 100);
/** A Craftsmanship as stars, "0★" for none (starNum writes 0 as a bare ★). */
const cstar = (c: number): string => (c > 0 ? starNum(c) : '0★');

export function Forge({ s, cs, send, act }: ScreenProps) {
  const b = s.base.buildings[FORGE], d = normDraft(s, s.roster.draft), p = d && forgePreview(s, d), last = lastForged(s);
  if (!forgeOpen(s) || !b) return <section className="screen"><ScreenHead title="Forge" cs={cs} send={send} /><p className="fg-empty"><span aria-hidden="true">🔨</span> {s.base.research.includes(FORGE) ? `Build the Forge on the Base (${costText(buildCost(FORGE))})` : `Research the Forge (Prestige tab), then build it (${costText(buildCost(FORGE))})`}</p></section>;
  const loose = last && !last.relic.slot ? last.relic : null;
  const fitsOf: { r: Relic; live: boolean } | null = loose && !d ? { r: loose, live: true } : d && p ? { r: draftRelic(s, d)!, live: false } : loose ? { r: loose, live: true } : null;
  return (
    <section className="screen" data-screen="forge">
      <ScreenHead title="Forge" icon="🔨" cs={cs} send={send} />
      <Top s={s} cs={cs} send={send} p={p} />
      <div className="fg nofits">
        <Shelf s={s} cs={cs} send={send} on={d?.material ?? d?.relic ?? null} />
        <div className="fg-anvil" data-testid="forge-anvil">
          {d && p ? <Anvil s={s} cs={cs} send={send} p={p} />
            : last ? <NewRelic s={s} r={last.relic} reforged={last.reforged} />
              : s.roster.materials.length || !s.roster.tickets.some(t => t.kind === 'material')
                ? <p className="fg-empty"><span aria-hidden="true">{MAT}</span> {s.roster.materials.length ? 'Put a Material on the Forge' : 'No Material held: they come as loot from quests and requests, and the Market sometimes has one'}</p>
                : <p className="fg-empty" data-testid="forge-identify"><span aria-hidden="true">{MAT}</span> A Material Unknown waits: identify it on the Unknowns screen first
                  {screenPath(s, 'unknowns') && <button type="button" className="btn small go" data-testid="forge-to-unknowns" onClick={() => goStep(s, 'unknowns', act)}>To Unknowns ▸</button>}</p>}
        </div>
      </div>
      <div className="fg-side">
        {fitsOf && <Fits s={s} cs={cs} send={send} r={fitsOf.r} live={fitsOf.live} />}
      </div>
      <Rest cs={cs} send={send} handled={['forgeDraft', 'forgeClear', 'placeRelic', 'assign', 'unassign']} />
    </section>
  );
}

// ------------------------------------------------------------ the Forger and the week's verdict

/** The Forger place and, written out, the Craftsmanship its skill gives and what the week will do. */
function Top({ s, cs, send, p }: { s: GameState; cs: Choice[]; send: Send; p: ForgePreview | null }) {
  const b = s.base.buildings[FORGE]!, fw = forgerNow(s, p?.draft.type ?? null), f = fw.forger;
  const verdict = p ? (p.why ? `Nothing will be made this week: ${p.why}.` : p.reforge ? 'The relic will be re-forged as this week ends.' : 'A relic will be made as this week ends.')
    : f.unit && !fw.away ? `${f.name} works the Forge with nothing on it: nothing will be made this week.` : 'Put a Material on the Forge and give it a Forger: the relic is made as the week ends.';
  return (
    <div className="fg-top" data-testid="forge-top">
      <div className="fg-forger">
        <span className="fg-cap">Forger</span>
        <JobSlots s={s} b={b} cs={cs} send={send} />
        <span className="fg-wtext">{f.unit ? <>{f.name} works at <SkillIcon skill={f.skill} /> {f.skill} {f.level}{fw.away ? ' (away this week)' : ''}</> : 'Any craft: the Forger works at the skill the ordered Type reads'}</span>
      </div>
      <div className="fg-need" data-testid="forge-need">
        <span className="fg-ntext">The Forger's skill sets the Craftsmanship: Lv 5 1★, Lv 9 2★, Lv 13 3★, Lv 17 4★, Lv 21 5★{f.unit ? <>; {f.name}: <b>{cstar(f.craft)}</b></> : ''}</span>
        <span className={`fg-verdict${p?.why || (!p && f.unit) ? ' warn' : ''}`} data-testid="forge-verdict">{verdict}</span>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ the shelf

function Shelf({ s, cs, send, on }: { s: GameState; cs: Choice[]; send: Send; on: string | null }) {
  const ms = s.roster.materials, off = byId(cs, 'fcl');
  const re = cs.filter(c => c.cmd.t === 'forgeDraft' && c.id.startsWith('fr'));
  const onRelic = s.roster.relics.find(r => r.id === on);
  return (
    <div className="fg-shelf" data-testid="forge-shelf">
      <span className="fg-cap">Materials held</span>
      {!ms.length && <span className="fg-wtext"><span aria-hidden="true">{MAT}</span> No Material held</span>}
      {ms.map(g => {
        const c = cs.find(x => x.cmd.t === 'forgeDraft' && x.id.startsWith('fm') && x.cmd.material === g.id), sel = on === g.id, e = pv(c);
        return (
          <div key={g.id} className={`fg-matbox${sel ? ' on' : ''}`}>
            <button type="button" className={`fg-mat${sel ? ' on' : ''}`} data-testid="forge-mat" aria-pressed={sel} disabled={!c && !sel}
              {...tip([g.name, `Star ${starNum(g.star)}: its rarity`, `Value ${starNum(valueStar(g.value))}: ${g.value} gold`, e.craft != null && `as it is: Craftsmanship ${cstar(e.craft)}`, g.text])} onClick={() => c && send(c)}>
              <span className="fg-mi" aria-hidden="true">{MAT}</span>
              <span className="fg-mlabel">{g.name}</span>
              <StarRow n={g.star} tip={false} />
              <MatChips g={g} />
              <span className="fg-mstate">{sel ? 'On the Forge' : 'Put on the Forge'}</span>
            </button>
            {sel && off && <ChoiceBtn c={off} send={send} kind="small">Take off</ChoiceBtn>}
          </div>
        );
      })}
      {(re.length > 0 || onRelic) && <span className="fg-cap">Re-forge a relic (raise its Craftsmanship)</span>}
      {onRelic && (
        <div className="fg-matbox on">
          <span className="fg-mat on" data-testid="forge-reforge-on"><TypeIcon type={onRelic.type} className="fg-mi" /><span className="fg-mlabel">{onRelic.name}</span><StarRow n={onRelic.craftsmanship} tip={false} /><span className="fg-mstate">On the Forge</span></span>
          {off && <ChoiceBtn c={off} send={send} kind="small">Take off</ChoiceBtn>}
        </div>
      )}
      {re.map(c => {
        const r = s.roster.relics.find(x => c.cmd.t === 'forgeDraft' && x.id === c.cmd.relic)!, e = pv(c);
        return (
          <button key={c.id} type="button" className="fg-mat" data-testid="forge-reforge" {...tip([r.name, `Craftsmanship ${starNum(r.craftsmanship)} → ${starNum(e.craft ?? 0)}`, 'Re-forging costs only the Forger\'s week'])} onClick={() => send(c)}>
            <TypeIcon type={r.type} className="fg-mi" />
            <span className="fg-mlabel">{r.name}</span>
            <span className="fg-mstate"><StarRow n={r.craftsmanship} size="xs" tip={false} /> → <StarRow n={e.craft ?? 0} size="xs" tip={false} /></span>
          </button>
        );
      })}
    </div>
  );
}

/** A Material's chips as icons (relics.md section 1): its Value, its qualities (a lean's dot on the leaned ones), its traits, then its Type leans. */
function MatChips({ g, craft }: { g: Material; craft?: number }) {
  const lean = g.leans.filter(l => l.hit && l.kind !== 'Type').map(l => `${l.group}:${l.name}`);
  return (
    <span className="fg-qs">
      <ValueChip value={g.value} />
      {g.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} lean={lean.includes(`${q.group}:${q.value}`)} eff={craft != null ? effStar(q, craft) : undefined} />)}
      {g.traits.map(t => <Chip key={t} size="sm" icon="✨" text={t} tip={[traitText(t)]} />)}
      {typeLeans(g).map(l => <LeanChip key={`t${l.name}`} l={l} material />)}
    </span>
  );
}

// ------------------------------------------------------------ the anvil (an order)

function Anvil({ s, cs, send, p }: { s: GameState; cs: Choice[]; send: Send; p: ForgePreview }) {
  if (p.reforge) {
    const r = p.relic!;
    return <>
      <div className="fg-mhead">
        <TypeIcon type={r.type} className="fg-mi big" />
        <span className="fg-mname">{r.name}</span>
        <ValueChip value={r.value} />
      </div>
      <div className="fg-key">
        <Craft p={p} />
        <span className="fg-exptext">Re-forged: Craftsmanship <b>{cstar(r.craftsmanship)}</b> → <b>{cstar(p.craft)}</b>; nothing else changes</span>
        <span className="fg-qs">{r.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} eff={effStar(q, p.craft)} />)}</span>
      </div>
      <div className="fg-foot"><Forger s={s} p={p} /></div>
    </>;
  }
  const g = p.material!, d = p.draft;
  return <>
    <div className="fg-mhead">
      <span className="fg-mi big" aria-hidden="true">{MAT}</span>
      <span className="fg-mname">{g.name}</span>
      <StarRow n={g.star} tip={[`Star ${starNum(g.star)}`, 'its rarity']} focus />
    </div>

    <div className="fg-key">
      <Craft p={p} />
      <span className="fg-costs">
        <ValueChip value={p.value} size="sm" />
        {p.picks ? <Chip size="sm" tone="bad" icon={<TypeIcon type={d.type} />} n={`−${cut()}%`} text="Value" tip={[`The Type pick cuts the value ${cut()}%`, `${g.value} → ${p.value} gold`]} />
          : <Chip size="sm" tone="ok" icon={<TypeIcon type={d.type} />} n="0%" text="Value" tip={[`It leans to ${d.type}: the Type pick is free`, `${g.value} → ${p.value} gold`]} />}
      </span>
      <span className="fg-exptext">Its qualities work at most at the Craftsmanship:</span>
      <MatChips g={g} craft={p.craft} />
    </div>

    <div className="fg-pick">
      <span className="fg-cap">Type</span>
      <div className="fg-tiles types">
        {RELIC_TYPES.map((t, i) => <TypeTile key={t} s={s} p={p} t={t} c={byId(cs, `fty${i + 1}`)} send={send} />)}
      </div>
    </div>

    <div className="fg-foot">
      <Forger s={s} p={p} />
      <span className="fg-wtext">🎲 Rolled as it is made: a {Math.round(P.relic.extraQuality * 100)}% chance of one more quality</span>
    </div>
  </>;
}

/** The key number: the Craftsmanship the relic will have, a big star row (0★: the Forger has no skill at the Type's craft yet). */
function Craft({ p }: { p: ForgePreview }) {
  return (
    <span className="fg-exp" data-testid="forge-craft" role="img" tabIndex={0} {...tip([`Craftsmanship ${cstar(p.craft)}`, `${p.forger.unit ? `${p.forger.name}'s ${p.forger.skill} ${p.forger.level}` : 'no Forger'}`, 'a quality works at most at this many stars'])}>
      <span className="fg-cap">Craftsmanship</span>
      <span className="fg-stars">{p.craft > 0 ? <StarRow n={p.craft} size="lg" tip={false} /> : <b>0★</b>}</span>
    </span>
  );
}

function TypeTile({ s, p, t, c, send }: { s: GameState; p: ForgePreview; t: (typeof RELIC_TYPES)[number]; c?: Choice; send: Send }) {
  const on = p.draft.type === t, n = askedBy(s, t), e = pv(c), craft = on ? p.craft : e.craft;
  const free = !p.reforge && !!p.material && typeLeans(p.material).some(l => l.name === t); // D-1172: a Type the Material leans to is free
  const lines = [
    t, n.open ? `${n.open} empty slot${n.open > 1 ? 's' : ''} take it` : n.all ? `${n.all} taken slot${n.all > 1 ? 's' : ''} take it` : 'no open slot takes it',
    craft != null ? `Craftsmanship ${cstar(craft)} at this Type's craft` : null,
    p.reforge ? null : free ? 'the Material leans to it: no value cut' : `the Type pick cuts the value ${cut()}%`,
  ];
  return (
    <button type="button" className={`fg-tile ty${on ? ' on' : ''}`} data-testid="forge-type" data-type={t} data-open={n.open} aria-pressed={on} disabled={!on && !c}
      {...tip(lines)} onClick={() => c && send(c)}>
      <TypeIcon type={t} className="fg-tg" />
      <span className="fg-tn">{t}{free ? ' · no cut' : ''}</span>
      {n.open > 0 && <span className="fg-tb"><Badge kind="relic" n={n.open} tip={[`${n.open} empty slot${n.open > 1 ? 's' : ''} take it`]} /></span>}
      {craft != null && <span className="fg-tc">{cstar(craft)}</span>}
    </button>
  );
}

/** The Forger as one face badge with its working level at the ordered Type's skill. */
function Forger({ s, p }: { s: GameState; p: ForgePreview }) {
  const f = p.forger, m = f.unit ? unitOf(s, f.unit) : undefined;
  return (
    <span className="fg-who" data-testid="forge-forger">
      {m && <PortraitCard m={m} size="xs" tip={[]} />}
      <span className="fg-wg" aria-hidden="true"><SkillIcon skill={f.skill} /></span>
      <b>{f.unit ? f.name : 'No Forger'}</b>
      <span className="fg-wl">{f.skill} {f.level}</span>
    </span>
  );
}

// ------------------------------------------------------------ the new relic and its fits

function NewRelic({ s, r, reforged }: { s: GameState; r: Relic; reforged: boolean }) {
  return (
    <div className={`fg-relic${reforged ? ' up' : ''}`} data-testid="forge-relic">
      {reforged && <span className="fg-ribbon">Re-forged</span>}
      <TypeIcon type={r.type} className="fg-rg" />
      <span className="fg-mname" {...tip([r.name, r.type])}>{r.name}</span>
      <span className="fg-rtype" data-testid="forge-relic-type">{r.type}</span>
      <StarRow n={r.craftsmanship} size="lg" tip={[`Craftsmanship ${starNum(r.craftsmanship)}`, `the Material's star ${starNum(r.star)}`, r.text]} focus />
      <span className="fg-qs">
        <ValueChip value={r.value} />
        {r.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} eff={effStar(q, r.craftsmanship)} />)}
        {r.traits.map(t => <Chip key={t} size="sm" icon="✨" text={t} tip={[traitText(t)]} />)}
      </span>
      {r.slot && <span className="fg-where"><Badge kind="pin" tip={['Placed', relicWhere(s, r)]} /> {relicWhere(s, r)}</span>}
      <SlotGuide s={s} />
    </div>
  );
}

/** D-0798 item 3: where a relic goes, written out: each kind of slot, open now or what opens it (the engine's relicSlotGuide, as the text UI). */
export function SlotGuide({ s }: { s: GameState }) {
  return <ul className="note fg-guide" data-testid="slot-guide">{relicSlotGuide(s).map(l => <li key={l}>{l}</li>)}</ul>;
}

const housingOf = (s: GameState, slot: RelicSlotRef): Merc | undefined => {
  if (slot.kind === 'building') return undefined;
  const id = s.base.buildings[slot.kind === 'room' ? 'Dormitory' : 'Prison']?.rooms[slot.index]?.occupant;
  return id ? unitOf(s, id) : undefined;
};
const KIND_MARK: Record<RelicSlotRef['kind'], string> = { building: '', room: '🛏', cell: '⛓' };

/** The slots that take this relic's Type: faces and building pictures, lit when it holds every want, each with its gain; `live` (a forged loose relic): Place or Swap. */
function Fits({ s, cs, send, r, live }: { s: GameState; cs: Choice[]; send: Send; r: Relic; live: boolean }) {
  const fs = slotFits(s, r).filter(f => f.fits);
  return (
    <div className="fg-fits" data-testid="forge-fits">
      <span className="fg-fhead" role="img" tabIndex={0} {...tip(['Where it fits', live ? 'Place it, or keep it: Stock places it later' : 'at the Craftsmanship it will have'])}>🎯 <span className="fg-cap">{live ? 'Where it fits: place it now or later from Stock' : 'Where it would fit'}</span></span>
      {fs.length ? <div className="fg-fgrid">{fs.map((f, i) => <FitTile key={i} s={s} f={f} r={r} c={live ? cs.find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === r.id && sameSlot(c.cmd.slot, f.slot)) : undefined} live={live} send={send} />)}</div>
        : <p className="fg-nofit" data-testid="forge-nofit"><TypeIcon type={r.type} /> No open slot takes {/^[AEIOU]/.test(r.type) ? 'an' : 'a'} {r.type} yet</p>}
    </div>
  );
}

function FitTile({ s, f, r, c, live, send }: { s: GameState; f: SlotFit; r: Relic; c?: Choice; live: boolean; send: Send }) {
  const wants = slotWants(s, f.slot), fit = slotFit(r, wants), lit = fit.of > 0 ? fit.hits === fit.of : true;
  const m = housingOf(s, f.slot), b = f.slot.kind === 'building' ? s.base.buildings[f.slot.building] : undefined;
  const lines = [
    f.name, `takes ${f.ask.join(' or ')}`,
    wants.length ? `wants ${wants.map((w, i) => `${fit.held[i] ? '✓' : '·'} ${w.value}`).join(' ')}` : null,
    f.effect,
    f.cur ? `now ${f.cur.name}, fit ${f.now}` : 'empty',
  ];
  return (
    <div className={`fg-fit${lit ? ' lit' : ''}`} data-testid="forge-fit">
      <span className="fg-fpic" role="img" tabIndex={0} {...tip(lines)}>
        {b ? <img className="fg-bimg" src={buildingImg(b.name, b.tier)} alt="" draggable={false} />
          : m ? <PortraitCard m={m} size="sm" name={false} level={false} tip={[]} />
            : <span className="fg-fnone" aria-hidden="true">{KIND_MARK[f.slot.kind]}</span>}
        {KIND_MARK[f.slot.kind] && (b || m) && <span className="fg-fk" aria-hidden="true">{KIND_MARK[f.slot.kind]}</span>}
        {f.cur && <span className="fg-fcur" aria-hidden="true"><TypeIcon type={f.cur.type} /></span>}
      </span>
      {wants.length > 0 && <span className="fg-wants" aria-hidden="true">{wants.map((w, i) => <span key={i} className={fit.held[i] ? 'hit' : ''}>{qualityIcon(w.group, w.value, qualityGlyph(w.group, w.value))}</span>)}</span>}
      <Chip size="sm" tone={f.gain > 0 ? 'ok' : f.gain < 0 ? 'bad' : 'plain'} icon="🎯" n={`${f.gain > 0 ? '+' : ''}${r1(f.gain)}`} tip={['Fit gain', f.cur ? `${f.now} → ${f.score}` : `${f.score} in an empty slot`, f.effect]} />
      {live && <span data-testid="fit-place"><ChoiceBtn c={c} send={send} kind={`small${f.cur ? '' : ' go'}`} why="Not listed now">{f.cur ? 'Swap' : 'Place'}</ChoiceBtn></span>}
    </div>
  );
}
