// The Smithy's forge (D-0427; docs/design/forge.md; ui-language.md): an anvil, not a form. Left, the shelf: Material cards (icon,
// star row, quality chips); a press puts one on the anvil (fm). Centre, the anvil: the Material, then ONE key number, the expected
// Craftsmanship as a big star row over a soft low-to-high band (the Material's stars ghosted behind it, so every pick visibly
// shrinks it); the Type tiles (fty), each with its open-slot Badge, its −½★ cost and the best forger in its tip; the Skill tiles
// (🎲 chance first, fsk0; leaned skills glow) and a star Stepper (fst); the forger as one face badge, the rolled extras as 🎲, and
// Forge 🪙n (fgo) or its reason. Right, the fits: the slots that take this Type as faces and building pictures, lit when the draft
// holds every want, each with its gain; after the strike the new relic lands with a Lucky! or Unlucky ribbon and the fits get
// Place and Swap (the listed rel choices). Every number is the engine's (forgePreview, the choices' previews, bestForger, askedBy,
// slotFits, lastForged, forgeLines); every button a listed choice; Rest keeps the rest reachable.

import type { Choice, GameState, Material, Merc, Relic, RelicSlotRef } from '../../engine/types';
import { RELIC_SKILLS, RELIC_TYPES } from '../../engine/data';
import {
  askedBy, bestForger, draftRelic, equipText, forgeLines, forgeOpen, forgePreview, lastForged, normDraft, qualityGlyph, relicSlotGuide,
  skillGlyph, skillLean, skillLeans, slotFit, slotFits, slotWants, traitText, typeCostText, typeLeans, type ForgePreview, type SlotFit,
} from '../../engine/index';
import { KIND_ICON, buildingImg, byId, r1 } from '../look';
import { ChoiceBtn } from '../ui';
import { LeanChip, QualityStar, StarRow, starNum } from '../icons';
import { qualityIcon } from '../AttrIcon';
import { Badge, Chip, PortraitCard, ScreenHead, Stepper, tip } from '../kit';
import { Rest, relicWhere, sameSlot, unitOf } from './parts';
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
const pv = (c: Choice | undefined): { expected?: number; gold?: number } => (c?.preview ?? {}) as { expected?: number; gold?: number };
/** The engine's sentence about what the strike rolls unaimed (forgeLines), for the 🎲's tip. */
const rolledLine = (s: GameState): string | null => forgeLines(s).map(l => l.trim()).find(l => l.startsWith('Rolled on commit'))?.replace(/^Rolled on commit, not aimable: /, '') ?? null;

export function Forge({ s, cs, send, act }: ScreenProps) {
  const d = normDraft(s, s.roster.draft), p = d && forgePreview(s, d), last = lastForged(s);
  if (!forgeOpen(s)) return <section className="screen"><ScreenHead title="Forge" cs={cs} send={send} /><p className="fg-empty"><span aria-hidden="true">⚒</span> {s.base.buildings.Smithy ? "Buy the Smithy's Relic Forge upgrade" : 'Build the Smithy, then buy its Relic Forge upgrade'}</p></section>;
  const loose = last && !last.relic.slot ? last.relic : null;
  const fitsOf: { r: Relic; live: boolean } | null = loose ? { r: loose, live: true } : d && p ? { r: draftRelic(s, d)!, live: false } : null;
  return (
    <section className="screen" data-screen="forge">
      <ScreenHead title="Forge" icon="⚒" cs={cs} send={send} />
      <div className={`fg${fitsOf ? '' : ' nofits'}`}>
        <Shelf s={s} cs={cs} send={send} on={d?.material ?? null} />
        <div className="fg-anvil" data-testid="forge-anvil">
          {d && p ? <Anvil s={s} cs={cs} send={send} p={p} />
            : last ? <NewRelic s={s} r={last.relic} luck={last.luck} expected={last.expected} />
              : s.roster.materials.length || !s.roster.tickets.some(t => t.kind === 'material')
                ? <p className="fg-empty"><span aria-hidden="true">{MAT}</span> {s.roster.materials.length ? 'Pick a Material' : 'Materials drop from quests now and then'}</p>
                : <p className="fg-empty" data-testid="forge-identify"><span aria-hidden="true">{MAT}</span> A Material Unknown waits: identify it on the Unknowns screen first
                  {screenPath(s, 'unknowns') && <button type="button" className="btn small go" data-testid="forge-to-unknowns" onClick={() => goStep(s, 'unknowns', act)}>To Unknowns ▸</button>}</p>}
        </div>
        {fitsOf && <Fits s={s} cs={cs} send={send} r={fitsOf.r} live={fitsOf.live} />}
      </div>
      <Rest cs={cs} send={send} handled={['forgeDraft', 'forge', 'placeRelic']} />
    </section>
  );
}

// ------------------------------------------------------------ the shelf

function Shelf({ s, cs, send, on }: { s: GameState; cs: Choice[]; send: Send; on: string | null }) {
  const ms = s.roster.materials;
  if (!ms.length) return <div className="fg-shelf none" data-testid="forge-shelf"><span className="fg-mi" aria-hidden="true">{MAT}</span></div>;
  return (
    <div className="fg-shelf" data-testid="forge-shelf">
      {ms.map(g => {
        const c = cs.find(x => x.cmd.t === 'forgeDraft' && x.id.startsWith('fm') && x.cmd.material === g.id), sel = on === g.id, e = pv(c);
        return (
          <button key={g.id} type="button" className={`fg-mat${sel ? ' on' : ''}`} data-testid="forge-mat" aria-pressed={sel} disabled={!c && !sel}
            {...tip([g.name, `Base star ${starNum(g.star)}, level ${g.level}`, e.expected != null && `forged as is: about ${e.expected}★ for 🪙${e.gold}`, g.text])} onClick={() => c && send(c)}>
            <span className="fg-mi" aria-hidden="true">{MAT}</span>
            <StarRow n={g.star} tip={false} />
            <MatChips g={g} />
          </button>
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
  const g = p.material, d = p.draft, go = byId(cs, 'fgo');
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
        {typeLine && <Chip size="sm" tone="bad" icon={<TypeIcon type={d.type} />} n={minus(typeLine.cost * p.mult)} tip={[typeLine.label, p.short ? `×${r1(p.mult)}: the forger is short` : null]} />}
        {skillLine && <Chip size="sm" tone="bad" icon={<SkillIcon skill={d.skill ?? ''} />} n={minus(skillLine.cost * p.mult)} tip={[skillLine.label, p.short ? `×${r1(p.mult)}: the forger is short` : null]} />}
      </span>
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
      {d.skill && (
        <span className="fg-step" data-testid="forge-stars">
          <Stepper value="" unit={<StarRow n={d.stars} tip={false} />} minusC={byId(cs, `fst${d.stars - 1}`)} plusC={byId(cs, `fst${d.stars + 1}`)} send={send}
            tip={[`${d.skill} ${starNum(d.stars)}`, `up to ${starNum(p.cap)} on this Material`, 'each star above 1 costs more Craftsmanship']} why={`up to ${starNum(p.cap)}`} />
        </span>
      )}
    </div>

    <div className="fg-foot">
      <Forger s={s} p={p} />
      {rolled && <span className="fg-dice" role="img" tabIndex={0} {...tip(['Rolled on the strike', rolled])}>🎲</span>}
      <span className="fg-go" data-testid="forge-go">
        <ChoiceBtn c={go} send={send} kind="go big" why={p.why ? `Cannot forge: ${p.why}` : 'Not listed now'}>Forge 🪙{p.gold}</ChoiceBtn>
      </span>
      {p.why && <span className="fg-why">⚠ {p.why}</span>}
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
  const on = p.draft.type === t, n = askedBy(s, t), b = bestForger(s, t), e = pv(c);
  // the engine's preview of the draft with this Type: its Type line × its own forger's shortfall, the number the anvil's chip shows once picked
  const q = on ? p : forgePreview(s, { ...p.draft, type: t }), line = q?.lines.find(l => l.label.startsWith('Type')), cost = q && line ? line.cost * q.mult : 0;
  const lines = [
    t, typeCostText(p.material, t), q?.short && cost > 0 ? `×${r1(q.mult)}: the forger is short` : null,
    n.open ? `${n.open} empty slot${n.open > 1 ? 's' : ''} take it` : n.all ? `${n.all} taken slot${n.all > 1 ? 's' : ''} take it` : 'no open slot takes it',
    `${skillGlyph(b.skill)} ${b.unit ? b.name : 'nobody'}, ${b.skill} ${b.level}${b.level >= p.threshold ? ' ✓' : ` (needs ${p.threshold})`}`,
    !on && e.expected != null ? `expected ${e.expected}★` : null,
  ];
  return (
    <button type="button" className={`fg-tile${on ? ' on' : ''}`} data-testid="forge-type" data-type={t} data-open={n.open} aria-pressed={on} disabled={!on && !c}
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
      aria-pressed={on} disabled={!on && !c} {...tip(lines)} onClick={() => c && send(c)}>
      <span className="fg-tg" aria-hidden="true">{k ? <SkillIcon skill={k} /> : '🎲'}</span>
      <span className="fg-tn">{k ?? 'Chance'}</span>
      {cost != null && cost > 0 && <span className="fg-tc">{minus(cost)}</span>}
    </button>
  );
}

/** The forger as one face badge: who lends the skill, ✓ at the threshold, or how short and the cost multiplier. */
function Forger({ s, p }: { s: GameState; p: ForgePreview }) {
  const f = p.forger, m = f.unit ? unitOf(s, f.unit) : undefined;
  const lines = [`${f.unit ? f.name : 'Nobody'}: ${f.skill} ${f.level}`, `a ${starNum(p.material.star)} Material needs ${p.threshold}`,
    p.short ? `${p.short} short: each cost ×${r1(p.mult)}, a wider spread` : 'met: more skill adds nothing'];
  return (
    <span className={`fg-who${p.short ? ' short' : ''}`} data-testid="forge-forger" role="img" tabIndex={0} {...tip(lines)}>
      {m && <PortraitCard m={m} size="xs" tip={[]} />}
      <span className="fg-wg" aria-hidden="true"><SkillIcon skill={f.skill} /></span>
      {f.unit && <b>{f.name}</b>}
      <span className="fg-wl">{f.level}</span>
      {p.short ? <span className="fg-short">⚠ {p.short} short ×{r1(p.mult)}</span> : <span className="fg-ok" aria-hidden="true">✓</span>}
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
      <span className="fg-fhead" role="img" tabIndex={0} {...tip(['Where it fits', live ? 'Place it, or keep it: Stock places it later' : 'with the expected Craftsmanship; the strike adds traits'])}>🎯</span>
      {fs.length ? <div className="fg-fgrid">{fs.map((f, i) => <FitTile key={i} s={s} f={f} r={r} c={live ? cs.find(c => c.cmd.t === 'placeRelic' && c.cmd.relic === r.id && sameSlot(c.cmd.slot, f.slot)) : undefined} live={live} send={send} />)}</div>
        : <p className="fg-nofit" data-testid="forge-nofit"><TypeIcon type={r.type} /> No open slot takes {/^[AEIOU]/.test(r.type) ? 'an' : 'a'} {r.type}</p>}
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
