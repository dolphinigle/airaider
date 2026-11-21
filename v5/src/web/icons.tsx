// X2 (the E-0127 ticket puller the designer approved): icons over text. "for the traits, IMAGES (icons) instead of texts. texts bad.
// same for skills, IMAGES (icons) better that i can hover. for the star, '4star) is not very exciting? give it color, make it four
// adjacent stars or something? same for the 'probably' things, should be icons. text bad. skip the word FLAVOR."
// Icon tiles (the engine's one registry, data/icons.ts; the border shape shows the group), coloured star rows (half stars, tier
// colour and size; the number only in the tooltip), strength badges that read without colour, lean chips, one tooltip layer
// (hover, keyboard focus, long-press) and the Icon key. Display only: every fact and number comes from the engine.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lean, LeanResult, Merc, Strength } from '../engine/types';
import { SKILL_ATTR, type JobDef, type SkillName } from '../engine/data';
import type { IconShape } from '../engine/index';
import {
  P, skillAttrText, BASE_GLYPH, ICON_SETS, NO_LEANS_GLYPH, STRENGTHS, WHO_GLYPH, jobWho, leanIcon, leanShape, leanTip, qualityGlyph, raceLabel, skillGlyph, strengthText, ticketFlavor, traitGlyph, unitIcons, starColor, VALUE_GLYPH, valueStar,
} from '../engine/index';
import { tip } from './kit/tip';
import { Modal } from './kit/frames';
import { qualityIcon } from './AttrIcon';
import { TypeIcon } from './TypeIcon';
import { SkillIcon } from './SkillIcon';
import { SET_KIND, TraitArt } from './TraitArt';
import './icons.css';

/** A star as words, for tooltips only: "4½★". */
export const starNum = (n: number): string => `${Math.floor(n + 1e-9) || ''}${n - Math.floor(n + 1e-9) > 0.25 ? '½' : ''}★`;
/** A star's tier, 1 to 5 (the colour band of icons.css's .t1 to .t5): the star rows and the PortraitCard frame. Display only. */
export const tierOf = (n: number): number => (n >= 5 - 1e-9 ? 5 : n >= 4 - 1e-9 ? 4 : n >= 3 - 1e-9 ? 3 : n >= 2 - 1e-9 ? 2 : 1);

/** Tooltip props for an icon: kit/tip.ts's `tip` (the #tip layer's `data-tip`, an aria-label with the same words), focusable, an image role. */
export function tipProps(lines: (string | false | null | undefined)[], focus = true): Record<string, unknown> {
  return { ...tip(lines), role: 'img', ...(focus ? { tabIndex: 0 } : {}) };
}
export { tip, TIP_ATTR } from './kit/tip';

const STAR_D = 'M12 2l2.9 6.26 6.85.74-5.1 4.63 1.42 6.75L12 16.9l-6.07 3.48 1.42-6.75L2.25 9l6.85-.74z';
const Star = ({ empty }: { empty?: boolean }) => <svg viewBox="0 0 24 24" className={empty ? 'e' : undefined} aria-hidden="true"><path d={STAR_D} /></svg>;
export type StarSize = 'xs' | 'sm' | 'md' | 'lg';
/** A row of star shapes: one a whole star, a half-filled star for a half; colour and size by tier (1 bronze, 2 green, 3 blue, 4 purple, 5 gold). `tip` false: decorative (the chip around it carries the tooltip). */
export function StarRow({ n, size = 'sm', tip, focus = false }: { n: number; size?: StarSize; tip?: string[] | false; focus?: boolean }) {
  if (!n) return null;
  const whole = Math.floor(n + 1e-9), half = n - whole > 0.25, cls = `sr ${size} t${tierOf(n)} rc-${starColor(n)}`; // D-0996: the fill in its star's rarity colour
  const body = <>{Array.from({ length: whole }, (_, i) => <Star key={i} />)}{half && <span className="hs"><Star empty /><span><Star /></span></span>}</>;
  if (tip === false) return <span className={cls} aria-hidden="true">{body}</span>;
  return <span className={cls} {...tipProps(tip ?? [starNum(n)], focus)}>{body}</span>;
}

/** The strength badges (E-0127): read by shape and fill first, colour second: a solid shield with a check, a three-quarter pie in a ring, a two-fifths pie in a dashed ring. */
export function StrengthIcon({ s }: { s: Strength }) {
  if (s === 'guaranteed') return <svg className="sv S-G" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.2 17.6 4.2V9.8c0 4.6-3.4 7.7-7.6 9-4.2-1.3-7.6-4.4-7.6-9V4.2Z" /><path className="ck" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M6.2 10.1l2.6 2.6 5-5.5" /></svg>;
  if (s === 'likely' || s === 'veryLikely' || s === 'nearSure') { // D-0946, D-1068: the given strengths, a pie of their share in a bold ring
    const f = P.tickets.strength[s], a = 2 * Math.PI * f, x = 10 + 6.2 * Math.sin(a), y = 10 - 6.2 * Math.cos(a);
    return <svg className="sv S-L" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.4" fill="none" stroke="currentColor" strokeWidth="2.4" /><path fill="currentColor" d={`M10 10V3.8A6.2 6.2 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`} /></svg>;
  }
  if (s === 'probably') return <svg className="sv S-P" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path fill="currentColor" d="M10 10V3.8A6.2 6.2 0 1 1 3.8 10Z" /></svg>;
  return <svg className="sv S-M" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2.6 1.9" /><path fill="currentColor" d="M10 10V3.8A6.2 6.2 0 0 1 13.64 15.02Z" /></svg>;
}
export const StrengthBadge = ({ s }: { s: Strength }) => <span className="sb" {...tipProps([strengthText(s)])}><StrengthIcon s={s} /></span>;
/** The hit tick and miss cross in a lean chip's corner. */
export const HitMark = ({ hit }: { hit: boolean }) => hit
  ? <svg className="mk" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.5" className="mkh" /><path d="M4.4 8.3l2.4 2.4 4.8-5.2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  : <svg className="mk" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.5" className="mkm" /><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>;

/** An icon tile: the glyph in the group's border shape. `tip` (the name first) makes it hoverable and focusable; `lean` puts the gold dot on it (it came from a lean). */
export function Icon({ shape, glyph, tip, lean, big }: { shape: IconShape; glyph: ReactNode; tip?: string[]; lean?: boolean; big?: boolean }) {
  const cls = `ic g-${shape}${lean ? ' lean' : ''}${big ? ' big' : ''}`;
  return tip ? <span className={cls} {...tipProps(tip)}>{glyph}</span> : <span className={cls} aria-hidden="true">{glyph}</span>;
}
/** D-0842, D-0844: who can take a Job as icon tiles, the way a relic shows its icons: 🧑 mercs, ⛓ thralls, one tile a kind it takes; the words (jobWho) in the tip and the aria-label. `small`: a compact row. */
export function JobWhoIcons({ j, small }: { j: JobDef; small?: boolean }) {
  const w = jobWho(j), name = w.text.charAt(0).toUpperCase() + w.text.slice(1);
  return (
    <span className={`whoic${small ? ' sm' : ''}`} data-testid="job-who" data-who={j.who} {...tipProps([name, `who can take the ${j.name} Job`])}>
      {w.kinds.map(k => <Icon key={k} shape="who" glyph={WHO_GLYPH[k]} />)}
    </span>
  );
}
/** A skill as an icon with its star row (cards, the reveal): the name and star in the tooltip. */
export function SkillStar({ name, star, battle, lean, level }: { name: string; star: number; battle?: boolean; lean?: boolean; level?: number }) {
  return (
    <span className={`sk${lean ? ' lean' : ''}`} {...tipProps([`${name} ${starNum(star)}`, `${battle ? 'Battle skill' : 'Skill'}${lean ? ', from a lean on the Unknown' : ''}`, SKILL_ATTR[name as SkillName] ? skillAttrText(name as SkillName) : null, level != null && `Level ${Math.floor(level)}`])}> {/* D-1102 point 3: its attribute */}
      <Icon shape={battle ? 'battle' : 'skill'} glyph={<SkillIcon skill={name} />} lean={lean} /><StarRow n={star} size="xs" tip={false} />{level != null && <b className="sklv">{Math.floor(level)}</b>}
    </span>
  );
}
/** A trait as an icon (race, gender, body, mark, personality, mood): the name and kind in the tooltip. */
export const TraitIcon = ({ kind, name, lean, extra }: { kind: string; name: string; lean?: boolean; extra?: string }) =>
  <Icon shape="trait" glyph={<TraitArt kind={kind} name={name} />} lean={lean} tip={[kind === 'race' ? raceLabel(name) : name.charAt(0).toUpperCase() + name.slice(1), `${kind.charAt(0).toUpperCase() + kind.slice(1)}${lean ? ', from a lean on the Unknown' : ''}`, extra ?? '']} />;
/** A found or forged quality as an icon with its star row. */
export function QualityStar({ group, value, star, lean, hit, eff }: { group: string; value: string; star: number; lean?: boolean; hit?: boolean; eff?: number }) {
  // relics.md section 4: `eff` the stars it works at (held to the Craftsmanship): shown filled, the base after it written ("/4★")
  const held = eff != null && eff < star;
  return (
    <span className={`sk${hit ? ' qhit' : ''}${held ? ' qheld' : ''}`} {...tipProps([`${group}: ${value} ${starNum(star)}`, held ? `works at ${starNum(eff!)}: the Craftsmanship holds it` : '', lean ? 'from a lean on the Unknown' : '', hit ? 'a quality this slot wants' : ''])}>
      <Icon shape={group === 'Skill' ? 'skill' : 'quality'} glyph={qualityIcon(group, value, qualityGlyph(group, value))} lean={lean} /><StarRow n={held ? eff! : star} size="xs" tip={false} />
      {held && <span className="qcap">{eff! <= 0 ? "0" : ""}/{starNum(star)}</span>}
    </span>
  );
}
/** D-1096 (relics.md section 1): the Value quality as a chip: the coin glyph, its stars and the gold, written. */
export function ValueChip({ value, size = 'xs' }: { value: number; size?: StarSize }) {
  const st = valueStar(value);
  return (
    <span className="sk qval" {...tipProps([`Value ${starNum(st)}: ${Math.round(value)} gold`, 'its price is its star\'s base price + this; a small bonus on its effect (+3% a Value star)'])}>
      <Icon shape="quality" glyph={VALUE_GLYPH} /><StarRow n={st} size={size} tip={false} /><span className="qgold">{Math.round(value)}</span>
    </span>
  );
}

/**
 * A lean chip: [hit or miss mark] [strength badge] [icon tile] [its star row, or after a hit where it landed with ▲ above the
 * floor]. The tooltip carries the words (group, name, star, strength, what it did). `material`: a Material's Type and Skill
 * leans, kept for the forge (never struck).
 */
export function LeanChip({ l, material, noLand, extra }: { l: Lean | LeanResult; material?: boolean; noLand?: boolean; extra?: string }) {
  const res = 'hit' in l ? l : null, forge = material && l.kind === 'Type', mark = res && !forge;
  const landed = res?.hit && res.got != null && !noLand, above = landed && l.star != null && res!.got! > l.star;
  const lucky = res && !res.hit && res.got != null && l.star != null && res.got >= l.star;
  return (
    <span className={`ln${mark ? (res!.hit ? ' hit' : ' miss') : ''}`} {...tipProps([...leanTip(l, material), extra])}>
      {mark && <span className="cm"><HitMark hit={res!.hit} /></span>}
      <StrengthIcon s={l.strength} /><Icon shape={leanShape(l)} glyph={qualityIcon(l.group, l.name, leanIcon(l))} />
      {landed ? <><StarRow n={res!.got!} size="xs" tip={false} />{above && <span className="upm" aria-hidden="true">▲</span>}</> : l.star != null && <StarRow n={l.star} size="xs" tip={false} />}
      {lucky && <span className="luck" aria-hidden="true">🍀</span>}
    </span>
  );
}
/** A ticket's or a unit's leans as chips; none: the dice chip (everything rolls free). */
export function LeanChips({ leans, material }: { leans: readonly (Lean | LeanResult)[]; material?: boolean }) {
  return <span className="chips">{leans.length ? leans.map((l, i) => <LeanChip key={i} l={l} material={material} />) : <span className="ln" {...tipProps(['No leans', 'everything rolls free'])}><Icon shape="none" glyph={NO_LEANS_GLYPH} /></span>}</span>;
}
/** A Material ticket's star chip: its rarity (relics.md section 1). */
export const BaseStar = ({ n }: { n: number }) =>
  <span className="ln base" {...tipProps([`Star ${starNum(n)}: its rarity`, 'the Forger\'s skill sets the relic\'s Craftsmanship'])}><Icon shape="base" glyph={BASE_GLYPH} /><StarRow n={n} size="xs" tip={false} /></span>;
/** A ticket's star: a Material's real base star, a unit ticket's label computed from its leans. */
export function TicketStar({ kind, star, size = 'sm' }: { kind: string; star: number; size?: StarSize }) {
  return kind === 'material' ? <StarRow n={star} size={size} tip={[`Star ${starNum(star)}`, 'its rarity']} focus />
    : <StarRow n={star} size={size} tip={[`Star ${starNum(star)}`, 'a label computed from the leans']} focus />;
}
/** The flavor line under a ticket's chips, italic and unlabelled (D-0467: it never carries a fact the chips lack). */
export const Flavor = ({ t }: { t: { text: string } }) => <p className="tflav">{ticketFlavor(t)}</p>;
/** An Unknown's place number (the engine's ticketNo), the "#n" the pull cards' "Ticket #n" points at; nothing for a ticket not on the list. */
const TicketNo = ({ no }: { no?: number }) => (no ? <span className="tnum">#{no}</span> : null);
/** A ticket as every list shows it: its place number (an Unknown), kind icon, its star, its lean chips (a Material's base star chip first), the flavor line. */
export function TicketLine({ t, kindIcon, after, no }: { t: { kind: string; star: number; text: string; leans?: Lean[] }; kindIcon: string; after?: ReactNode; no?: number }) {
  return (
    <div className="tline">
      <div className="row"><TicketNo no={no} /><span aria-hidden="true">{kindIcon}</span>{t.kind !== 'material' && <TicketStar kind={t.kind} star={t.star} />}{after}</div>
      <div className="chips">{t.kind === 'material' && <BaseStar n={t.star} />}<LeanChips leans={t.leans ?? []} material={t.kind === 'material'} /></div>
      <Flavor t={t} />
    </div>
  );
}

/** A unit's starred skills and who they are as icons (the engine's unitIcons; the pull card's rows). */
export function UnitIcons({ m }: { m: Merc }) {
  const { skills, traits } = unitIcons(m);
  return <span className="chips">{skills.map(k => <SkillStar key={k.name} name={k.name} star={k.star} battle={k.battle} lean={k.lean} />)}{traits.map(t => <TraitIcon key={t.name} kind={t.kind} name={t.name} lean={t.lean} />)}</span>;
}
/** A unit's starred skills as icons with their star rows, best first (the roster's small cards: the designer, "the roster scren should
 *  also show their skill stars in their small cards"); `max` keeps the row short. */
export function SkillStars({ m, max }: { m: Merc; max?: number }) {
  const { skills } = unitIcons(m), xs = max ? skills.slice(0, max) : skills;
  return xs.length ? <span className="chips sk-stars" data-testid="skill-stars">{xs.map(k => <SkillStar key={k.name} name={k.name} star={k.star} battle={k.battle} lean={k.lean} />)}</span> : null;
}
/** Who a unit is as icons only (race, gender, body, marks), for under a name on the merc card and the roster; names on hover. */
export function WhoIcons({ m }: { m: Merc }) {
  const { traits } = unitIcons(m);
  return traits.length ? <span className="sks who-icons">{traits.map(t => <TraitIcon key={t.name} kind={t.kind} name={t.name} lean={t.lean} />)}</span> : null;
}
/** A ticket in one inline run (a line of other things, the Run's banked line): kind icon, its star, its lean chips; no flavor. */
export const TicketChips = ({ t, kindIcon, no }: { t: { kind: string; star: number; leans?: Lean[] }; kindIcon: string; no?: number }) => (
  <span className="chips"><TicketNo no={no} /><span aria-hidden="true">{kindIcon}</span>{t.kind === 'material' ? <BaseStar n={t.star} /> : <TicketStar kind={t.kind} star={t.star} size="xs" />}<LeanChips leans={t.leans ?? []} material={t.kind === 'material'} /></span>
);

// ------------------------------------------------------------ the tooltip layer: instant on hover and focus, long-press on touch

export function TipLayer() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tip = ref.current!;
    let on: HTMLElement | null = null, timer = 0, lp = 0, lastTouch = 0, fired = false;
    const show = (el: HTMLElement, autoHide = false) => {
      on = el; clearTimeout(timer);
      const lines = (el.dataset.tip ?? '').split('\n');
      const nodes: Node[] = [];
      lines.forEach((x, i) => { if (i) nodes.push(document.createElement('br'), document.createTextNode(x)); else { const b = document.createElement('b'); b.textContent = x; nodes.push(b); } });
      tip.replaceChildren(...nodes);
      tip.style.left = '0px'; tip.style.top = '0px'; tip.hidden = false;
      const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = `${Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)))}px`;
      let y = r.top - h - 8; if (y < 8) y = r.bottom + 8;
      tip.style.top = `${Math.round(y)}px`;
      if (autoHide) timer = window.setTimeout(hide, 3000);
    };
    const hide = () => { on = null; tip.hidden = true; clearTimeout(timer); };
    const of = (t: EventTarget | null): HTMLElement | null => (t instanceof Element ? (t.closest('[data-tip]') as HTMLElement | null) : null);
    const over = (e: MouseEvent) => { if (Date.now() - lastTouch < 900) return; const el = of(e.target); if (el === on) return; if (el && el.dataset.tip) show(el); else hide(); };
    const focusIn = (e: FocusEvent) => { const el = of(e.target); if (el && el === e.target && el.dataset.tip) show(el, Date.now() - lastTouch < 900); };
    const focusOut = (e: FocusEvent) => { if (on && on === e.target) hide(); };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      lastTouch = Date.now(); fired = false; clearTimeout(lp);
      const el = of(e.target); if (!el) { hide(); return; }
      lp = window.setTimeout(() => { fired = true; show(el, true); }, 420);
    };
    const up = () => clearTimeout(lp);
    const click = (e: MouseEvent) => { if (fired && Date.now() - lastTouch < 1200) { fired = false; e.preventDefault(); e.stopPropagation(); } };
    const scroll = () => { if (on) { if (on.isConnected) show(on); else hide(); } };
    const menu = (e: MouseEvent) => { if (of(e.target) && Date.now() - lastTouch < 1200) e.preventDefault(); };
    document.addEventListener('mouseover', over); document.addEventListener('focusin', focusIn); document.addEventListener('focusout', focusOut);
    document.addEventListener('pointerdown', down); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    document.addEventListener('click', click, true); document.addEventListener('scroll', scroll, true); document.addEventListener('contextmenu', menu);
    window.addEventListener('resize', hide);
    return () => {
      document.removeEventListener('mouseover', over); document.removeEventListener('focusin', focusIn); document.removeEventListener('focusout', focusOut);
      document.removeEventListener('pointerdown', down); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      document.removeEventListener('click', click, true); document.removeEventListener('scroll', scroll, true); document.removeEventListener('contextmenu', menu);
      window.removeEventListener('resize', hide);
    };
  }, []);
  return <div id="tip" ref={ref} role="tooltip" hidden />;
}

// ------------------------------------------------------------ the Icon key

export function IconKey({ dark }: { dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const it = (vis: ReactNode, name: string) => <div className="kitem" key={name}>{vis}<span>{name}</span></div>;
  return (
    <>
      <button type="button" className={`${dark ? 'sbtn' : 'btn small'} keybtn`} onClick={() => setOpen(true)}>Icon key</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Icon key" wide testid="icon-key">
        <div className="keybody">
          <section><h3>How sure a lean is</h3><div className="kgrid">{STRENGTHS.map(k => it(<StrengthIcon s={k} />, strengthText(k)))}</div></section>
          <section><h3>Stars</h3><div className="kgrid">{[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map(n => it(<StarRow n={n} tip={false} />, starNum(n)))}</div></section>
          <section><h3>Tile shapes</h3><div className="kgrid">
            {it(<Icon shape="skill" glyph={<SkillIcon skill="Doctor" />} />, 'Skill')}
            {it(<Icon shape="battle" glyph={<SkillIcon skill="Melee" />} />, 'Battle skill')}
            {it(<Icon shape="trait" glyph={<TraitArt kind="body" name="Strong" />} />, 'Trait')}
            {it(<Icon shape="quality" glyph={qualityGlyph('Element', 'Fire')} />, 'Found quality')}
            {it(<Icon shape="type" glyph={<TypeIcon type="Tool" />} />, 'Material Type')}
            {it(<Icon shape="base" glyph={BASE_GLYPH} />, 'Base star (becomes Craftsmanship)')}
          </div></section>
          <section><h3>Marks</h3><div className="kgrid">
            {it(<span className="ln hit" aria-hidden="true"><span className="cm"><HitMark hit /></span><StrengthIcon s="guaranteed" /><Icon shape="skill" glyph={<SkillIcon skill="Doctor" />} /><StarRow n={3} size="xs" tip={false} /></span>, 'Lean hit')}
            {it(<span className="ln miss" aria-hidden="true"><span className="cm"><HitMark hit={false} /></span><StrengthIcon s="probably" /><Icon shape="skill" glyph={<SkillIcon skill="Cooking" />} /></span>, 'Lean missed')}
            {it(<span className="luck" aria-hidden="true">🍀</span>, 'Missed, rolled anyway')}
            {it(<span className="row" aria-hidden="true"><StarRow n={4} size="xs" tip={false} /><span className="upm">▲</span></span>, 'Landed above the lean')}
            {it(<Icon shape="skill" glyph={<SkillIcon skill="Smithing" />} lean />, 'From a lean')}
            {it(<Icon shape="none" glyph={NO_LEANS_GLYPH} />, 'No leans')}
            {it(<span className="upb" aria-hidden="true">⤴</span>, 'Climbed above its base star')}
          </div></section>
          {ICON_SETS.map(set => <section key={set.label}><h3>{set.label}</h3><div className="kgrid">{set.names.map(n => it(<Icon shape={set.shape} glyph={set.shape === 'skill' || set.shape === 'battle' ? <SkillIcon skill={n} /> : SET_KIND[set.label] ? <TraitArt kind={SET_KIND[set.label]!} name={n} /> : qualityIcon(set.label, n, set.glyph(n))} />, n.charAt(0).toUpperCase() + n.slice(1)))}</div></section>)}
        </div>
      </Modal>
    </>
  );
}
