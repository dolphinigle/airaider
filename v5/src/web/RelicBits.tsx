// D-1236, D-1237, D-1238 (relics.md; D-1103 point 994: "minimize texts, like the [EPIC] text is probably unnecessary, instead of 4* just
// have four <> symbols"): the relic's pieces every screen draws the same way. A relic's star as star symbols (StarRow), its Value as coins,
// its rarity (its rarest mod's tier) as the colour of its border and glow (RARITY_COLOR, never the word), its three slots as mod chips (the
// mod's icon, its number from the engine's modText, its own small stars, the chip edged in its entry's rarity colour) or empty sockets.
// Display only: every number is the engine's (modText at the Reliquary's Effectiveness, relicFor's lands).

import type { ReactNode } from 'react';
import type { Relic, RelicMod } from '../engine/types';
import { RELIC_MOD } from '../engine/data';
import { P } from '../engine/params';
import { modText, modTier, relicTier } from '../engine/roster/relics';
import { valueStar } from '../engine/roster/value';
import { RARITY_COLOR } from '../engine/loot/table';
import { namesOf } from '../engine/week/research';
import { SkillIcon } from './SkillIcon';
import { AttrIcon } from './AttrIcon';
import { TypeIcon } from './TypeIcon';
import { StarRow, starNum, tipProps } from './icons';
import './relicbits.css';

/** The rarity colour class of a tier (tokens.css .rc-*: sets --rc); no mod yet: grey. */
export const rarityClass = (tier: number): string => `rc-${RARITY_COLOR[Math.max(0, Math.min(RARITY_COLOR.length - 1, tier))] ?? 'grey'}`;
/** A relic's rarity colour class: its rarest mod's (relicTier). */
export const relicRc = (r: Pick<Relic, 'mods'>): string => rarityClass(relicTier(r));
/** A high tier glows (Epic and up, tier 6+). */
export const glowClass = (tier: number): string => (tier >= 8 ? ' rg-hot' : tier >= 6 ? ' rg-warm' : '');

/** A mod's icon: the skill's, the attribute's, the building's, a sword for damage, a heart for HP, a smile for Morale, a coin with a down arrow for Thrifty. */
export function ModIcon({ mod }: { mod: string }) {
  const d = RELIC_MOD[mod];
  if (!d) return <span className="gi-emo" aria-hidden="true">❔</span>;
  switch (d.kind) {
    case 'skill': return <SkillIcon skill={d.skill!} />;
    case 'attr': return <AttrIcon attr={d.attr!} />;
    case 'building': return <span className="gi-emo" aria-hidden="true">{namesOf(d.building!).icon || '🏠'}</span>;
    case 'damage': return <span className="gi-emo" aria-hidden="true">⚔️</span>;
    case 'hp': return <span className="gi-emo" aria-hidden="true">❤️</span>;
    case 'morale': return <span className="gi-emo" aria-hidden="true">🙂</span>;
    case 'thrifty': return <span className="rm-thrifty" aria-hidden="true"><span className="gi-emo">🪙</span><i>↓</i></span>;
  }
}

/** modText split: its number ("+1.5", "+18%", "−18%") and the rest ("Melee", "Smithy", "goods"). */
export function modParts(m: RelicMod, e = 1, text?: string): { num: string; what: string } {
  const t = text ?? modText(m, e), i = t.indexOf(' ');
  return i < 0 ? { num: t, what: '' } : { num: t.slice(0, i), what: t.slice(i + 1) };
}
/** The mod's name for the tip ("Melee", "Strong", "Smithy", "Thrifty"). */
export const modName = (mod: string): string => RELIC_MOD[mod]?.name ?? mod;

/**
 * One filled slot: the mod's icon, its number (and, not `small`, what it acts on), its own stars small; edged in its entry's rarity
 * colour. `fit`: with a unit picked, lit (true) or dimmed (false).
 */
export function ModChip({ m, e = 1, fit, small, text, delay }: { m: RelicMod; e?: number; fit?: boolean | null; small?: boolean; text?: string; delay?: number }) {
  const t = modTier(m), p = modParts(m, e, text);
  const cls = `rm ${rarityClass(t)}${glowClass(t)}${small ? ' sm' : ''}${fit === true ? ' fit' : fit === false ? ' miss' : ''}`;
  return (
    <span className={cls} data-testid="relic-mod" data-mod={m.mod} data-fit={fit == null ? undefined : String(fit)} style={delay != null ? { animationDelay: `${delay}ms` } : undefined}
      {...tipProps([`${modName(m.mod)} ${starNum(m.star)}`, fit === false ? 'does nothing on this unit' : null], false)}>
      <span className="rm-ic"><ModIcon mod={m.mod} /></span>
      <b className="rm-n">{p.num}</b>
      {!small && p.what && <span className="rm-what">{p.what}</span>}
      <StarRow n={m.star} size="sm" tip={false} />
    </span>
  );
}
/** An empty slot: a socket drawn empty (an exalt orb can fill it). */
export const EmptySlot = ({ small }: { small?: boolean }) => <span className={`rm rm-none${small ? ' sm' : ''}`} data-testid="relic-slot-empty" {...tipProps(['Empty slot: an Exalt orb fills it'], false)}><span className="rm-hole" aria-hidden="true" /></span>;

/** A relic's three slots: its mods, then the empty ones. `lands`: relicFor's, per mod. `spin` replays the chips' arrival (an orb's use). */
export function ModSlots({ mods, e = 1, lands, small, spin, row }: { mods: readonly RelicMod[]; e?: number; lands?: readonly boolean[] | null; small?: boolean; spin?: number; row?: boolean }) {
  const empty = Math.max(0, P.relic.slots - mods.length);
  return (
    <span className={`rm-slots${small ? ' sm' : ''}${row ? ' row' : ''}${spin ? ' spin' : ''}`} key={spin ?? 0} data-testid="relic-slots">
      {mods.map((m, i) => <ModChip key={`${m.mod}${i}`} m={m} e={e} fit={lands ? lands[i] ?? null : null} small={small} delay={spin ? 120 + i * 140 : undefined} />)}
      {Array.from({ length: empty }, (_, i) => <EmptySlot key={`e${i}`} small={small} />)}
    </span>
  );
}

/** The Value as coins: one coin a Value star (a small one for a half), then the gold. */
export function Coins({ value, gold = true }: { value: number; gold?: boolean }) {
  const st = Math.max(1, valueStar(value)), whole = Math.floor(st + 1e-9), half = st - whole > 0.25;
  const opens = Object.entries(P.relic.valueGate).filter(([, g]) => g <= st).map(([k]) => k).join(', ');
  return (
    <span className="rv" data-testid="relic-value" {...tipProps([`Value ${starNum(st)}`, `rolls ${opens} mods`], false)}>
      <span className="rv-coins" aria-hidden="true">{Array.from({ length: whole }, (_, i) => <span key={i} className="rv-c">🪙</span>)}{half && <span className="rv-c half">🪙</span>}</span>
      {gold && <b className="rv-g">{Math.round(value)}</b>}
    </span>
  );
}

/** A relic's picture in its rarity ring (its subtype's picture, else its Type's). */
export function RelicArt({ r, className = '' }: { r: Pick<Relic, 'type' | 'subtype' | 'mods'>; className?: string }) {
  const t = relicTier(r);
  return <span className={`rr ${rarityClass(t)}${glowClass(t)} ${className}`}><TypeIcon type={r.type} subtype={r.subtype} className="rr-pic" /></span>;
}

/** A relic in one compact row (the unit card, Stock, a reveal, the Market): its picture in its rarity ring, stars, coins, chips. */
export function RelicMini({ r, e = 1, lands, coins = true, children }: { r: Relic; e?: number; lands?: readonly boolean[] | null; coins?: boolean; children?: ReactNode }) {
  return (
    <span className="rmini" data-testid="relic-mini" data-relic={r.id}>
      <RelicArt r={r} className="sm" />
      <span className="rmini-col">
        <span className="rmini-top"><StarRow n={r.star} size="xs" tip={[r.name]} />{coins && <Coins value={r.value} />}</span>
        <ModSlots mods={r.mods} e={e} lands={lands} small />
      </span>
      {children}
    </span>
  );
}

/** A relic's big face (a reveal card, Stock): the picture in its rarity ring, the name, stars and coins, the slots in full. */
export function RelicFace({ r, e = 1, lands, children }: { r: Relic; e?: number; lands?: readonly boolean[] | null; children?: ReactNode }) {
  return (
    <div className={`rface ${relicRc(r)}${glowClass(relicTier(r))}`} data-testid="relic-face" data-relic={r.id}>
      <div className="rface-top">
        <RelicArt r={r} className="lg" />
        <div className="rface-id">
          <b className="rface-name">{r.name}</b>
          <StarRow n={r.star} size="md" tip={[starNum(r.star)]} focus />
          <Coins value={r.value} />
        </div>
      </div>
      <ModSlots mods={r.mods} e={e} lands={lands} />
      {children}
    </div>
  );
}
