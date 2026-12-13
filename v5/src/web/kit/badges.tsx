// Badge (ui-language.md section 3): a 20px round corner icon from one registry. Screens never invent another status glyph; skill
// and trait glyphs still come from the engine registry (engine/data/icons.ts).

import { tip } from './tip';
import { num } from './chips';
import './kit.css';

export interface BadgeDef { glyph: string; name: string; tone: 'plain' | 'bad' | 'warn' | 'level' | 'count' }
/** Every status badge: its glyph, its name (the tip's first line when the caller gives none) and its look. */
export const BADGES = {
  away: { glyph: '🥾', name: 'Away', tone: 'plain' },            // on the quest or on loan (the face dims too)
  training: { glyph: '🎯', name: 'Training', tone: 'plain' },     // D-1103 point 1472: in a running lesson (teaching or learning): its seat idles, the face dims, as away
  idle: { glyph: '💤', name: 'Idle', tone: 'plain' },            // no Job, or a building with nobody working
  hurt: { glyph: '🩹', name: 'Hurt', tone: 'bad' },              // + n injuries
  hungry: { glyph: '🍽', name: 'Hungry', tone: 'warn' },         // + the Food-short streak
  thirsty: { glyph: '🥤', name: 'Thirsty', tone: 'warn' },       // + the Drink-short streak
  hungryLeaving: { glyph: '🍽', name: 'Leaving: Food short', tone: 'bad' },    // the streak one short week from leaving (red ring)
  thirstyLeaving: { glyph: '🥤', name: 'Leaving: Drink short', tone: 'bad' },  // the same for Drink
  level: { glyph: '⤒', name: 'Can level up', tone: 'level' },    // glows
  lock: { glyph: '🔒', name: 'Locked', tone: 'plain' },          // the reason in the tip
  warn: { glyph: '⚠', name: 'Needs attention', tone: 'warn' },
  short: { glyph: '❗', name: 'Not served', tone: 'bad' },        // a need or good not served (red ring)
  lowEff: { glyph: '🔻', name: 'Efficiency under 100%', tone: 'warn' },
  relic: { glyph: '🏺', name: 'Open relic socket', tone: 'plain' },
  capped: { glyph: '🔝', name: 'Skill at its limit', tone: 'plain' }, // a worker whose Job skill has reached its star's cap: it grows very slowly here
  thrall: { glyph: '⛓', name: 'Thrall', tone: 'plain' },
  pin: { glyph: '📌', name: 'Placed', tone: 'plain' },          // a relic that would be pulled out
  new: { glyph: '✨', name: 'New', tone: 'plain' },              // rare or new
  count: { glyph: '', name: 'Count', tone: 'count' },            // a red number (doors, tabs)
} as const satisfies Record<string, BadgeDef>;
export type BadgeKind = keyof typeof BADGES;
export const BADGE_KINDS = Object.keys(BADGES) as BadgeKind[];

/** A round status badge; `n` adds a number (hurt's injuries, a hunger streak) or is the whole badge (count). */
export function Badge({ kind, n, tip: t }: { kind: BadgeKind; n?: number; tip?: (string | false | null | undefined)[] }) {
  const d: BadgeDef = BADGES[kind];
  const lines = t ?? [d.name, kind === 'count' && n != null ? num(n) : null];
  const wide = n != null && kind !== 'count';
  return (
    <span className={`k-badge b-${d.tone}${wide ? ' wide' : ''}`} role="img" {...tip(lines)}>
      {d.glyph && <span className="k-bg" aria-hidden="true">{d.glyph}</span>}
      {n != null && <span className="k-bn">{num(n)}</span>}
    </span>
  );
}
