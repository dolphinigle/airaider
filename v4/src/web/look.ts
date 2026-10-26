// Presentation lookups: sprites, icons, status names, family tints. No rules here.
import { STACK_EMOJI, STATE_EMOJI, TOKEN_EMOJI } from '../engine/params';
import { BAD_STACKS, BAD_STATES, BAD_TOKENS } from '../engine/fight/core';
import type { Ability, StatusKey, Unit } from '../engine/types';
import { INJURIES } from '../engine/data/injuries';

export type Pose = 'idle' | 'attack' | 'hurt';
interface Px { w: number; h: number }
export interface SpriteEntry { file: string; faces: 'left' | 'right'; wide: boolean; poses?: Partial<Record<Pose, string>>; px?: Partial<Record<Pose, Px>> }
export type Manifest = Record<string, SpriteEntry>;

let manifest: Manifest | null = null;
let loading: Promise<Manifest> | null = null;
export function loadManifest(): Promise<Manifest> {
  if (manifest) return Promise.resolve(manifest);
  // a failed or empty load is never cached, so the screens' hooks can retry it
  loading ??= fetch('/sprites/manifest.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})).then((m: Manifest) => {
    if (Object.keys(m).length) manifest = m;
    else loading = null;
    return m;
  });
  return loading;
}

// a weapon skill names its sprite style (ARCHITECTURE.md Sprites); a magic-only merc is the mage
const WEAPON_STYLE: Record<string, string> = {
  'Two-handed': 'twohanded', Polearm: 'polearm', 'Weapon and Shield': 'shield', 'Dual Wield': 'dualwield', 'Single Weapon': 'singleweapon',
  Unarmed: 'unarmed', Shooting: 'shooting', Throwing: 'throwing',
};
/** a merc's sprite style: its weapon skill if it has one, else its first attack's skill, else the mage (display only) */
function mercStyle(u: Unit): string {
  const w = Object.keys(u.skills ?? {}).find(k => WEAPON_STYLE[k]);
  if (w) return WEAPON_STYLE[w]!;
  const atk = u.abilities.find(a => a.hit);
  return (atk && WEAPON_STYLE[atk.skill]) ?? 'mage';
}
export function spriteKey(u: Unit): string {
  if (u.side === 'merc') return `merc-${u.skills || u.abilities.length ? mercStyle(u) : u.style ?? 'unarmed'}`;
  if (u.boss) return 'foe-boss';
  return `foe-${(u.role ?? 'fodder').toLowerCase()}`;
}
/** every placeholder sprite has three poses (D-0210): base, attacking, damaged */
export function poseUrl(m: Manifest | null, u: Unit, pose: Pose = 'idle'): string | null {
  const e = m?.[spriteKey(u)];
  if (!e) return null;
  return `/sprites/${pose === 'idle' ? e.file : e.poses?.[pose] ?? e.file}`;
}
export const spriteUrl = (m: Manifest | null, u: Unit): string | null => poseUrl(m, u, 'idle');
/** a pose's size against the base pose, so the three poses scale together (a wide attack pose is wider, not squashed) */
export function poseScale(m: Manifest | null, u: Unit, pose: Pose): { idleWH: number; h: number } | null {
  const px = m?.[spriteKey(u)]?.px;
  const i = px?.idle, p = px?.[pose] ?? i;
  if (!i || !p) return null;
  return { idleWH: i.w / i.h, h: p.h / i.h };
}

export const FAMILY_TINT: Record<string, string> = {
  Bandits: 'sepia(0.35) saturate(1.25) hue-rotate(-12deg)',
  Cult: 'sepia(0.45) hue-rotate(225deg) saturate(1.7)',
  Undead: 'sepia(0.35) hue-rotate(55deg) saturate(0.7) brightness(1.08)',
  Beasts: 'sepia(0.5) hue-rotate(-25deg) saturate(1.6)',
  Constructs: 'sepia(0.35) hue-rotate(165deg) saturate(1.4)',
};
// a mage's robe takes its element's colour, so a squad of mages tells apart (display only)
const ELEMENT_TINT: Record<string, string> = {
  Fire: 'sepia(0.45) saturate(1.9) hue-rotate(-18deg)',
  Frost: 'sepia(0.4) hue-rotate(165deg) saturate(1.6)',
  Lightning: 'sepia(0.55) hue-rotate(12deg) saturate(1.7) brightness(1.12)',
  Holy: 'sepia(0.35) saturate(0.7) brightness(1.32)',
  Dark: 'sepia(0.45) hue-rotate(225deg) saturate(1.5) brightness(0.92)',
};
/** the CSS filter a unit's sprite wears: a foe its family's tint, a mage merc its first element's */
export function spriteTint(u: Unit): string | undefined {
  if (u.side === 'foe') return u.family ? FAMILY_TINT[u.family] : undefined;
  if (spriteKey(u) !== 'merc-mage') return undefined;
  const el = Object.keys(u.skills ?? {}).find(k => ELEMENT_TINT[k]) ?? u.abilities.find(a => a.hit && ELEMENT_TINT[a.skill])?.skill;
  return el ? ELEMENT_TINT[el] : undefined;
}
export const FAMILY_COLOR: Record<string, string> = { Bandits: '#c98a52', Cult: '#b07ad8', Undead: '#9fc29a', Beasts: '#d9a441', Constructs: '#7fb0d6' };

const SKILL_ICON: Record<string, string> = {
  'Two-handed': '🪓', Polearm: '🔱', 'Weapon and Shield': '🛡️', 'Dual Wield': '⚔️', 'Single Weapon': '🗡️', Unarmed: '👊', Shooting: '🏹',
  Throwing: '🎯', Fire: '🔥', Frost: '❄️', Lightning: '⚡', Holy: '✨', Dark: '🌑', Defender: '🏰', Berserk: '😡', Executioner: '🪓',
  Survivor: '🩹', Precision: '🎯', Warfare: '⚔️', Leadership: '📯', Performance: '🎻', 'Animal Companion': '🐺', 'Dirty Fighting': '🧪',
  Retaliation: '↩️', Stealth: '🌘', Doctor: '⚕️', Alchemy: '⚗️', Concentration: '🧘', Carousing: '🍺', 'Beast Blood': '🐾', 'Ancient Blood': '🐉',
  Generic: '✊',
};
/** a card's own skill icon: a support card shows its own skill, not the attack skill it flips (skillLabel) */
export const skillIcon = (ab: Ability): string => SKILL_ICON[ab.rider?.skill ?? ab.skill] ?? '⚔️';

const STACK_ICON: Record<string, string> = { bleed: '🩸', poison: '🧪', burn: '🔥', chilled: '❄️', shocked: '⚡', regen: '💚' };
const TOKEN_ICON: Partial<Record<string, string>> = { stun: '💫', strength: '💪', keen: '🗡️', blessed: '🍀', block: '🛡️', dodge: '💨', weak: '🥀', cursed: '🕯️', vulnerable: '🎯', haste: '⏩', slow: '🐌', ward: '🔰', empowered: '💥', echo: '🔁', lingering: '⏳', deathward: '🪦' };
const STATE_ICON: Partial<Record<string, string>> = { taunt: '🎭', stealth: '🌑', riposte: '↩️', marked: '🎯', guarded: '🤝', leech: '🦇', steeled: '🧱', frostguard: '❄️', vengeful: '😤', dread: '😱' };

/** the big icon on an ability button: what the card mainly does, read from its data (the skill shows as a corner badge) */
export function abilityIcon(ab: Ability): string {
  if (ab.emoji) return ab.emoji;
  if (ab.rider) { const sup = utilityIcon(ab.rider.effects); if (sup) return sup; }
  const effects = [...(ab.rider?.effects ?? []), ...ab.effects];
  for (const e of effects) {
    if (e.k === 'heal') return '💚';
    if (e.k === 'cleanse') return '💧';
    if (e.k === 'state' && STATE_ICON[e.state]) return STATE_ICON[e.state]!;
    if (e.k === 'stack' && STACK_ICON[e.stack]) return STACK_ICON[e.stack]!;
    if (e.k === 'token' && e.token === 'stun') return '💫';
  }
  if (ab.hit && ab.target.area === 'all') return '💥';
  if (ab.hit) {
    if (effects.some(e => e.k === 'push' || e.k === 'pull')) return '💨';
    return skillIcon(ab);
  }
  return utilityIcon(effects) ?? skillIcon(ab);
}

function utilityIcon(effects: Ability['effects']): string | null {
  for (const e of effects) {
    if (e.k === 'heal') return '💚';
    if (e.k === 'cleanse') return '💧';
    if (e.k === 'shield') return '🛡️';
    if (e.k === 'state' && STATE_ICON[e.state]) return STATE_ICON[e.state]!;
    if (e.k === 'token' && TOKEN_ICON[e.token]) return TOKEN_ICON[e.token]!;
    if (e.k === 'step' || e.k === 'allyStep' || e.k === 'swapPair') return '👣';
    if (e.k === 'cooldowns' || e.k === 'extraTurn') return '⌛';
    if (e.k === 'stress') return '🕊️';
  }
  return null;
}

export const STATUS_NAME: Record<StatusKey, string> = {
  strength: 'Strength', weak: 'Weak', blessed: 'Blessed', cursed: 'Cursed', keen: 'Keen', block: 'Block', vulnerable: 'Vulnerable', dodge: 'Dodge',
  ward: 'Ward', stun: 'Stun', haste: 'Haste', slow: 'Slow', physicalVuln: 'Physical Vuln.', fireVuln: 'Fire Vuln.', frostVuln: 'Frost Vuln.',
  lightningVuln: 'Lightning Vuln.', chaosVuln: 'Chaos Vuln.', festering: 'Festering', deathward: 'Deathward', grievous: 'Grievous', grappled: 'Grappled',
  empowered: 'Empowered', lingering: 'Lingering', echo: 'Echo', riposte: 'Riposte', taunt: 'Taunt', stealth: 'Stealth', leech: 'Leech',
  steeled: 'Steeled', frostguard: 'Frostguard', vengeful: 'Vengeful', guarded: 'Guarded', marked: 'Marked', dread: 'Dread', bleed: 'Bleed', poison: 'Poison',
  burn: 'Burn', chilled: 'Chilled', shocked: 'Shocked', regen: 'Regen',
};
// text-default symbols get the emoji presentation selector so they render as icons, not glyphs
const emojiPresent = (x: string): string => x.replace(/([\u2694\u2744\u26a1\u2620\u21a9\u2b07\u2295\u23e9\u23ea])(?!\ufe0f)/gu, '$1\ufe0f');
export const statusEmoji = (k: StatusKey): string =>
  emojiPresent((TOKEN_EMOJI as Record<string, string>)[k] ?? (STATE_EMOJI as Record<string, string>)[k] ?? (STACK_EMOJI as Record<string, string>)[k] ?? '•');
export const isBad = (k: StatusKey): boolean =>
  BAD_TOKENS.has(k as never) || BAD_STATES.has(k as never) || BAD_STACKS.has(k as never);

// injury icons for display: the data's icon unless the emoji font lacks it (🩻 draws as a box)
const INJURY_ICON: Record<string, string> = { 'Cracked Ribs': '🤕' };
export const injuryIcon = (name: string): string => INJURY_ICON[name] ?? INJURIES[name]?.emoji ?? '🩹';

export const DMG_COLOR: Record<string, string> = { Physical: '#ff5a48', Fire: '#ff8a3d', Frost: '#8fd3ff', Lightning: '#f5e663', Chaos: '#b98bff' };

export const pct = (x: number): string => `${Math.round(x * 100)}%`;
