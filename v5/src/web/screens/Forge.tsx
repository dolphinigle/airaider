// The Forge, the relic forge's own building (D-0427, D-0802, D-0803; docs/design/forge.md; ui-language.md): an anvil, not a form.
// Top: the Forge's one Forger place (JobSlots: the listed assign / unassign) and the week's verdict, written: the Forge's work
// against the Material's need, and whether a relic is made as this week ends (or what stops it). Left, the shelf: the Materials
// held, each with its need written; a press puts one on the Forge (fm), Take off removes it (fcl). Centre, the anvil: the
// Material on the Forge and its order: the expected Craftsmanship as a big star row over a soft low-to-high band, the Type tiles
// (fty, each named), the Skill tiles (🎲 chance first, fsk0) and a star Stepper (fst). Right, the fits. Under it, what would raise
// the Forge's work (unbought or switched-off upgrades), written. After a week that made a relic, the reveal: the relic with a Lucky!
// or Unlucky ribbon, the slot guide, and Place or Swap on its fits. Every number is the engine's (forgePreview, forgeWork,
// forgeRaises, the choices' previews, askedBy, slotFits, lastForged); every button a listed choice; Rest keeps the rest reachable.

import type { Choice, GameState, Material, Merc, Relic, RelicSlotRef } from '../../engine/types';
import { RELIC_SKILLS, RELIC_TYPES } from '../../engine/data';
import {
  FORGE, askedBy, buildCost, costText, draftRelic, equipText, figText, forgeLines, forgeNeed, forgeOpen, forgePreview, forgeRaises, forgeWork, lastForged, normDraft, qualityGlyph, raiseLine, relicSlotGuide,
  skillLean, skillLeans, slotFit, slotFits, slotWants, traitText, typeCostText, typeLeans, type ForgePreview, type SlotFit,
} from '../../engine/index';
import { KIND_ICON, buildingImg, byId, r1 } from '../look';
import { ChoiceBtn } from '../ui';
import { LeanChip, QualityStar, StarRow, starNum } from '../icons';
import { qualityIcon } from '../AttrIcon';
import { Badge, Chip, PortraitCard, ScreenHead, Stepper, tip } from '../kit';
import { Rest, relicWhere, sameSlot, unitOf } from './parts';
import { JobSlots } from './JobSlots';
import { goStep, screenPath } from './common';
import type { ScreenProps } from './props';
import './forge.css';
import { SkillIcon } from '../SkillIcon';
import { TypeIcon } from '../TypeIcon';

type Send = (c: Choice) => void;
const MAT = KIND_ICON.material ?? '🪨';
/** A Craftsmanship cost as a chip's number: "−½★", "−1½★", else one decimal ("−0.3★"). Display only. */
const minus = (x: number): string => `−${Math.abs(x * 2 - Math.round(x * 2)) < 0.02 ? starNum(Math.round(x * 2) / 2) : `${r1(x)}★`}`;
const half = (x: number): number => Math.max(0.5, Math.round(x * 2) / 2);
/** A choice's forge preview (forgeChoices' previewOf). */
const pv = (c: Choice | undefined): { expected?: number; gold?: number; need?: number } => (c?.preview ?? {}) as { expected?: number; gold?: number; need?: number };
/** The engine's sentence about what the strike rolls unaimed (forgeLines). */
const rolledLine = (s: GameState): string | null => forgeLines(s).map(l => l.trim()).find(l => l.startsWith('Rolled as it is made'))?.replace(/^Rolled as it is made, not aimable: /, '') ?? null;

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
        <Shelf s={s} cs={cs} send={send} on={d?.material ?? null} />
        <div className="fg-anvil" data-testid="forge-anvil">
          {d && p ? <Anvil s={s} cs={cs} send={send} p={p} />
            : last ? <NewRelic s={s} r={last.relic} luck={last.luck} expected={last.expected} />
              : s.roster.materials.length || !s.roster.tickets.some(t => t.kind === 'material')
                ? <p className="fg-empty"><span aria-hidden="true">{MAT}</span> {s.roster.materials.length ? 'Put a Material on the Forge' : 'No Material held: quests drop them now and then, and the Market sometimes has one'}</p>
                : <p className="fg-empty" data-testid="forge-identify"><span aria-hidden="true">{MAT}</span> A Material Unknown waits: identify it on the Unknowns screen first
                  {screenPath(s, 'unknowns') && <button type="button" className="btn small go" data-testid="forge-to-unknowns" onClick={() => goStep(s, 'unknowns', act)}>To Unknowns ▸</button>}</p>}
        </div>
      </div>
      <div className="fg-side">
        {fitsOf && <Fits s={s} cs={cs} send={send} r={fitsOf.r} live={fitsOf.live} />}
        <Raises s={s} />
      </div>
      <Rest cs={cs} send={send} handled={['forgeDraft', 'forgeClear', 'placeRelic', 'assign', 'unassign']} />
    </section>
  );
}

// ------------------------------------------------------------ the Forger and the week's verdict

/** The Forger place and, written out, the Forge's work this week against the Material's need and what the week will do. */
function Top({ s, cs, send, p }: { s: GameState; cs: Choice[]; send: Send; p: ForgePreview | null }) {
  const b = s.base.buildings[FORGE]!, fw = forgeWork(s), f = fw.forger;
  const pct = p && p.need > 0 ? Math.min(100, (p.work / p.need) * 100) : 0;
  const verdict = p ? (p.why ? `Nothing will be made this week: ${p.why}.` : `A relic will be made as this week ends (${p.gold} gold, paid then).`)
    : f.unit && !fw.away ? `${f.name} works the Forge with no Material on it: nothing will be made this week.` : 'Put a Material on the Forge and give it a Forger: the relic is made as the week ends.';
  return (
    <div className="fg-top" data-testid="forge-top">
      <div className="fg-forger">
        <span className="fg-cap">Forger</span>
        <JobSlots s={s} b={b} cs={cs} send={send} />
        <span className="fg-wtext">{f.unit ? <>{f.name} works at <SkillIcon skill={f.skill} /> {f.skill} {f.level}{fw.away ? ' (away this week)' : ''}</> : 'Any craft: the Forger works at the skill the ordered Type reads'}</span>
      </div>
      <div className="fg-need" data-testid="forge-need">
        {p ? <>
          <span className="fg-ntext">Work <b>{figText(p.work)}</b> of the <b>{figText(p.need)}</b> this Material needs{p.short > 0 ? <>: <b className="fg-short">{Math.round(p.short * 100)}% short</b>, each cost ×{Math.round(p.mult * 100) / 100}, a wider spread</> : <>: <b className="fg-ok">met</b>, more work adds nothing</>}</span>
          <span className={`fg-meter${p.short > 0 ? ' short' : ''}`} aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
        </> : <span className="fg-ntext">The Forge's work this week: <b>{figText(fw.work)}</b></span>}
        <span className={`fg-verdict${p?.why || (!p && f.unit) ? ' warn' : ''}`} data-testid="forge-verdict">{verdict}</span>
      </div>
    </div>
  );
}

/** D-0802 item 8: what would raise the Forge's work, written: each unbought or switched-off upgrade, a gold level, the relic slot. */
function Raises({ s }: { s: GameState }) {
  const rs = forgeRaises(s);
  if (!rs.length) return null;
  return (
    <div className="fg-raises" data-testid="forge-raises">
      <span className="fg-cap">Raise the Forge's work (Research screen)</span>
      <ul>{rs.map(r => <li key={r.label}>{raiseLine(r)}</li>)}</ul>
    </div>
  );
}

// ------------------------------------------------------------ the shelf

function Shelf({ s, cs, send, on }: { s: GameState; cs: Choice[]; send: Send; on: string | null }) {
  const ms = s.roster.materials, off = byId(cs, 'fcl');
  if (!ms.length) return <div className="fg-shelf none" data-testid="forge-shelf"><span className="fg-mi" aria-hidden="true">{MAT}</span><span className="fg-wtext">No Material held</span></div>;
  return (
    <div className="fg-shelf" data-testid="forge-shelf">
      <span className="fg-cap">Materials held</span>
      {ms.map(g => {
        const c = cs.find(x => x.cmd.t === 'forgeDraft' && x.id.startsWith('fm') && x.cmd.material === g.id), sel = on === g.id, e = pv(c);
        return (
          <div key={g.id} className={`fg-matbox${sel ? ' on' : ''}`}>
            <button type="button" className={`fg-mat${sel ? ' on' : ''}`} data-testid="forge-mat" aria-pressed={sel} disabled={!c && !sel}
              {...tip([g.name, `Base star ${starNum(g.star)}, level ${g.level}`, e.expected != null && `as it is: about ${e.expected}★ for 🪙${e.gold}`, g.text])} onClick={() => c && send(c)}>
              <span className="fg-mi" aria-hidden="true">{MAT}</span>
              <span className="fg-mlabel">{g.name}</span>
              <StarRow n={g.star} tip={false} />
              <MatChips g={g} />
              <span className="fg-mneed">needs work {figText(forgeNeed(g))}</span>
              <span className="fg-mstate">{sel ? 'On the Forge' : 'Put on the Forge'}</span>
            </button>
            {sel && off && <ChoiceBtn c={off} send={send} kind="small">Take off</ChoiceBtn>}
          </div>
        );
      })}
    </div>
  );
}

/** A Material's chips as icons (forge.md rule 1, D-0466 item 5, D-0472 item 7): its found qualities (a lean's dot on the leaned
 * ones), then its Type and Skill leans with their strength badges, the Type's forge cost in the tip. */
function MatChips({ g }: { g: Material }) {
  const lean = g.leans.filter(l => l.star != null).map(l => `${l.group}:${l.name}`);
  return (
    <span className="fg-qs">
      {g.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} lean={lean.includes(`${q.group}:${q.value}`)} />)}
      {typeLeans(g).map(l => <LeanChip key={`t${l.name}`} l={l} material extra={`At the forge: ${typeCostText(g, l.name as never)}`} />)}
      {skillLeans(g).map(l => <LeanChip key={`s${l.name}`} l={l} material />)}
    </span>
  );
}

// ------------------------------------------------------------ the anvil (a draft)

function Anvil({ s, cs, send, p }: { s: GameState; cs: Choice[]; send: Send; p: ForgePreview }) {
  const g = p.material, d = p.draft;
  const typeLine = p.lines.find(l => l.label.startsWith('Type')), skillLine = p.lines.find(l => l.label.startsWith('Skill'));
  const rolled = rolledLine(s);
  return <>
    <div className="fg-mhead">
      <span className="fg-mi big" aria-hidden="true">{MAT}</span>
      <span className="fg-mname">{g.name}</span>
      <StarRow n={g.star} tip={[`Base star ${starNum(g.star)}`, 'it becomes Craftsmanship']} focus />
      <MatChips g={g} />
    </div>

    <div className="fg-key">
      <Expected p={p} />
      <span className="fg-costs">
        {typeLine && <Chip size="sm" tone="bad" icon={<TypeIcon type={d.type} />} n={minus(typeLine.cost * p.mult)} text={d.type} tip={[typeLine.label, p.short ? `×${r1(p.mult)}: the Forge is short of the need` : null]} />}
        {skillLine && <Chip size="sm" tone="bad" icon={<SkillIcon skill={d.skill ?? ''} />} n={minus(skillLine.cost * p.mult)} text={d.skill ?? ''} tip={[skillLine.label, p.short ? `×${r1(p.mult)}: the Forge is short of the need` : null]} />}
        {!typeLine && !skillLine && <span className="fg-wtext">No picks: no Craftsmanship cost</span>}
      </span>
      <span className="fg-exptext">Expected Craftsmanship <b>{r1(p.expected)}★</b>, typically {r1(p.low)} to {r1(p.high)}</span>
    </div>

    <div className="fg-pick">
      <span className="fg-cap">Type</span>
      <div className="fg-tiles types">
        {RELIC_TYPES.map((t, i) => <TypeTile key={t} s={s} p={p} t={t} c={byId(cs, `fty${i + 1}`)} send={send} />)}
      </div>
    </div>

    <div className="fg-pick">
      <span className="fg-cap">Skill</span>
      <div className="fg-tiles skills">
        <SkillTile p={p} k={null} c={byId(cs, 'fsk0')} send={send} />
        {RELIC_SKILLS.map((k, i) => <SkillTile key={k} p={p} k={k} c={byId(cs, `fsk${i + 1}`)} send={send} cost={d.skill === k && skillLine ? skillLine.cost * p.mult : undefined} />)}
      </div>
      <span className="fg-step fg-wtext" data-testid="forge-skill-name">
        {d.skill ? <><SkillIcon skill={d.skill} /> {d.skill} {starNum(d.stars)}</> : '🎲 Left to chance (usually a Skill lean, 1★)'}
        {skillLeans(g).length > 0 && <> · leans {skillLeans(g).map(l => l.name).join(', ')}</>}
      </span>
      {d.skill && (
        <span className="fg-step" data-testid="forge-stars">
          <Stepper value="" unit={<StarRow n={d.stars} tip={false} />} minusC={byId(cs, `fst${d.stars - 1}`)} plusC={byId(cs, `fst${d.stars + 1}`)} send={send}
            tip={[`${d.skill} ${starNum(d.stars)}`, `up to ${starNum(p.cap)} on this Material`, 'each star above 1 costs more Craftsmanship']} why={`up to ${starNum(p.cap)}`} />
        </span>
      )}
    </div>

    <div className="fg-foot">
      <Forger s={s} p={p} />
      {rolled && <span className="fg-wtext">🎲 Rolled as it is made: {rolled}</span>}
      <span className="fg-go">🪙 {p.gold} gold, paid as it is made</span>
    </div>
  </>;
}

/** The key number: the expected Craftsmanship as a big star row over the Material's stars (ghosted), over a soft low-to-high band. */
function Expected({ p }: { p: ForgePreview }) {
  const at = (x: number) => `${Math.max(0, Math.min(100, (x / 5) * 100))}%`;
  const lines = [`Expected Craftsmanship ${r1(p.expected)}★`, `typically ${r1(p.low)} to ${r1(p.high)}`, `the Material's ${starNum(p.material.star)}${p.cost > 0 ? `, picks −${r1(p.cost)}★` : ', no picks'}`];
  return (
    <span className="fg-exp" data-testid="forge-expected" role="img" tabIndex={0} {...tip(lines)}>
      <span className="fg-stars">
        <span className="fg-ghost"><StarRow n={p.material.star} size="lg" tip={false} /></span>
        <StarRow n={half(p.expected)} size="lg" tip={false} />
      </span>
      <span className="fg-band" aria-hidden="true">
        <span className="fg-range" style={{ left: at(p.low), width: `calc(${at(p.high)} - ${at(p.low)})` }} />
        <span className="fg-mark" style={{ left: at(p.expected) }} />
      </span>
    </span>
  );
}

function TypeTile({ s, p, t, c, send }: { s: GameState; p: ForgePreview; t: (typeof RELIC_TYPES)[number]; c?: Choice; send: Send }) {
  const on = p.draft.type === t, n = askedBy(s, t), e = pv(c);
  // the engine's preview of the order with this Type: its Type line × the Forge's shortfall at this Type's skill, the number the anvil's chip shows once picked
  const q = on ? p : forgePreview(s, { ...p.draft, type: t }), line = q?.lines.find(l => l.label.startsWith('Type')), cost = q && line ? line.cost * q.mult : 0;
  const lines = [
    t, typeCostText(p.material, t), q?.short && cost > 0 ? `×${r1(q.mult)}: the Forge is short of the need` : null,
    n.open ? `${n.open} empty slot${n.open > 1 ? 's' : ''} take it` : n.all ? `${n.all} taken slot${n.all > 1 ? 's' : ''} take it` : 'no open slot takes it',
    q ? `the Forger at ${q.forger.skill} ${q.forger.level}: work ${figText(q.work)} of ${figText(q.need)}` : null,
    !on && e.expected != null ? `expected ${e.expected}★` : null,
  ];
  return (
    <button type="button" className={`fg-tile ty${on ? ' on' : ''}`} data-testid="forge-type" data-type={t} data-open={n.open} aria-pressed={on} disabled={!on && !c}
      {...tip(lines)} onClick={() => c && send(c)}>
      <TypeIcon type={t} className="fg-tg" />
      <span className="fg-tn">{t}</span>
      {n.open > 0 && <span className="fg-tb"><Badge kind="relic" n={n.open} tip={[`${n.open} empty slot${n.open > 1 ? 's' : ''} take it`]} /></span>}
      {cost > 0 && <span className="fg-tc">{minus(cost)}</span>}
    </button>
  );
}

function SkillTile({ p, k, c, send, cost }: { p: ForgePreview; k: string | null; c?: Choice; send: Send; cost?: number }) {
  const on = p.draft.skill === k, lean = k ? skillLean(p.material, k) : 0, e = pv(c);
  const strength = k ? skillLeans(p.material).find(l => l.name === k)?.strength : undefined;
  const lines = k
    ? [k, lean ? `${strength ? strength.charAt(0).toUpperCase() + strength.slice(1) : 'A'} Skill lean: cheaper` : null, !on && e.expected != null ? `expected ${e.expected}★` : null]
    : ['Left to chance', 'usually a Skill lean, 1★; costs nothing', !on && e.expected != null ? `expected ${e.expected}★` : null];
  return (
    <button type="button" className={`fg-tile sk${on ? ' on' : ''}${lean ? ' lean' : ''}${k ? '' : ' dice'}`} data-testid="forge-skill" data-skill={k ?? ''} data-lean={lean ? 1 : 0}
      aria-pressed={on} disabled={!on && !c} aria-label={k ?? 'Left to chance'} {...tip(lines)} onClick={() => c && send(c)}>
      <span className="fg-tg" aria-hidden="true">{k ? <SkillIcon skill={k} /> : '🎲'}</span>
      <span className="fg-tn">{k ?? 'Chance'}</span>
      {cost != null && cost > 0 && <span className="fg-tc">{minus(cost)}</span>}
    </button>
  );
}

/** The Forger as one face badge with its working level at the ordered Type's skill, and the work against the need, written. */
function Forger({ s, p }: { s: GameState; p: ForgePreview }) {
  const f = p.forger, m = f.unit ? unitOf(s, f.unit) : undefined;
  return (
    <span className={`fg-who${p.short ? ' short' : ''}`} data-testid="forge-forger">
      {m && <PortraitCard m={m} size="xs" tip={[]} />}
      <span className="fg-wg" aria-hidden="true"><SkillIcon skill={f.skill} /></span>
      <b>{f.unit ? f.name : 'No Forger'}</b>
      <span className="fg-wl">{f.skill} {f.level}</span>
      {p.short ? <span className="fg-short">⚠ {Math.round(p.short * 100)}% short ×{r1(p.mult)}</span> : <span className="fg-ok">✓ need met</span>}
    </span>
  );
}

// ------------------------------------------------------------ the new relic and its fits

function NewRelic({ s, r, luck, expected }: { s: GameState; r: Relic; luck: string; expected: number }) {
  const ribbon = luck === 'lucky' ? 'Lucky!' : luck === 'unlucky' ? 'Unlucky' : null;
  return (
    <div className={`fg-relic${ribbon ? (luck === 'lucky' ? ' up' : ' down') : ''}`} data-testid="forge-relic">
      {ribbon && <span className="fg-ribbon">{ribbon}</span>}
      <TypeIcon type={r.type} className="fg-rg" />
      <span className="fg-mname" {...tip([r.name, r.type])}>{r.name}</span>
      <span className="fg-rtype" data-testid="forge-relic-type">{r.type}</span>
      <StarRow n={r.craftsmanship} size="lg" tip={[`Craftsmanship ${starNum(r.craftsmanship)}`, `expected ${expected}★`, `the Material's ${starNum(r.star)}`, r.text]} focus />
      <span className="fg-qs">
        {r.qualities.map((q, i) => <QualityStar key={i} group={q.group} value={q.value} star={q.star} />)}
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
  if (slot.kind === 'equip') return unitOf(s, slot.unit);
  if (slot.kind === 'building') return undefined;
  const id = s.base.buildings[slot.kind === 'room' ? 'Dormitory' : 'Captive Quarters']?.rooms[slot.index]?.occupant;
  return id ? unitOf(s, id) : undefined;
};
const KIND_MARK: Record<RelicSlotRef['kind'], string> = { building: '', room: '🛏', cell: '⛓', equip: '🤚' };

/** The slots that take this relic's Type: faces and building pictures, lit when it holds every want, each with its gain; `live` (a forged loose relic): Place or Swap. */
function Fits({ s, cs, send, r, live }: { s: GameState; cs: Choice[]; send: Send; r: Relic; live: boolean }) {
  const fs = slotFits(s, r).filter(f => f.fits);
  return (
    <div className="fg-fits" data-testid="forge-fits">
      <span className="fg-fhead" role="img" tabIndex={0} {...tip(['Where it fits', live ? 'Place it, or keep it: Stock places it later' : 'with the expected Craftsmanship; the traits come as it is made'])}>🎯 <span className="fg-cap">{live ? 'Where it fits: place it now or later from Stock' : 'Where it would fit'}</span></span>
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
    f.slot.kind === 'equip' ? equipText(r, m) : f.effect,
    f.cur ? `now ${f.cur.name}${f.now != null ? `, fit ${f.now}` : ''}` : 'empty',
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
      {f.gain != null
        ? <Chip size="sm" tone={f.gain > 0 ? 'ok' : f.gain < 0 ? 'bad' : 'plain'} icon="🎯" n={`${f.gain > 0 ? '+' : ''}${r1(f.gain)}`} tip={['Fit gain', f.cur ? `${f.now} → ${f.score}` : `${f.score} in an empty slot`, f.effect]} />
        : <Chip size="sm" icon="🤚" tip={['Equipped', equipText(r, m)]} />}
      {live && <span data-testid="fit-place"><ChoiceBtn c={c} send={send} kind={`small${f.cur ? '' : ' go'}`} why="Not listed now">{f.cur ? 'Swap' : 'Place'}</ChoiceBtn></span>}
    </div>
  );
}
