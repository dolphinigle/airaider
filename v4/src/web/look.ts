// Presentation lookups: sprites, icons, status names, family tints. No rules here.
import { STACK_EMOJI, STATE_EMOJI, TOKEN_EMOJI } from '../engine/params';
import { BAD_STACKS, BAD_STATES, BAD_TOKENS } from '../engine/fight/core';
import type { Ability, StatusKey, Unit } from '../engine/types';

export interface SpriteEntry { file: string; faces: 'left' | 'right'; wide: boolean }
export type Manifest = Record<string, SpriteEntry>;

let manifest: Manifest | null = null;
let loading: Promise<Manifest> | null = null;
export function loadManifest(): Promise<Manifest> {
  if (manifest) return Promise.resolve(manifest);
  loading ??= fetch('/sprites/manifest.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})).then((m: Manifest) => (manifest = m));
  return loading;
}

export function spriteKey(u: Unit): string {
  if (u.side === 'merc') return `merc-${u.style ?? 'unarmed'}`;
  if (u.boss) return 'foe-boss';
  return `foe-${(u.role ?? 'fodder').toLowerCase()}`;
}
export function spriteUrl(m: Manifest | null, u: Unit): string | null {
  const e = m?.[spriteKey(u)];
  return e ? `/sprites/${e.file}` : null;
}

export const FAMILY_TINT: Record<string, string> = {
  Bandits: 'sepia(0.35) saturate(1.25) hue-rotate(-12deg)',
  Cult: 'sepia(0.45) hue-rotate(225deg) saturate(1.7)',
  Undead: 'sepia(0.35) hue-rotate(55deg) saturate(0.7) brightness(1.08)',
  Beasts: 'sepia(0.5) hue-rotate(-25deg) saturate(1.6)',
  Constructs: 'sepia(0.35) hue-rotate(165deg) saturate(1.4)',
};
export const FAMILY_COLOR: Record<string, string> = { Bandits: '#c98a52', Cult: '#b07ad8', Undead: '#9fc29a', Beasts: '#d9a441', Constructs: '#7fb0d6' };

const SKILL_ICON: Record<string, string> = {
  'Two-handed': '🪓', Polearm: '🔱', 'Weapon and Shield': '🛡️', 'Dual Wield': '⚔️', 'Single Weapon': '🗡️', Unarmed: '👊', Shooting: '🏹',
  Throwing: '🎯', Fire: '🔥', Frost: '❄️', Lightning: '⚡', Holy: '✨', Dark: '🌑', Defender: '🏰', Berserk: '😡', Executioner: '🪓',
  Survivor: '🩹', Precision: '🎯', Warfare: '⚔️', Leadership: '📯', Performance: '🎻', 'Animal Companion': '🐺', 'Dirty Fighting': '🧪',
  Retaliation: '↩️', Stealth: '🌘', Doctor: '⚕️', Alchemy: '⚗️', Concentration: '🧘', Carousing: '🍺', 'Beast Blood': '🐾', 'Ancient Blood': '🐉',
  Generic: '✊',
};
export const skillIcon = (ab: Ability): string => SKILL_ICON[ab.skill] ?? '⚔️';

const STACK_ICON: Record<string, string> = { bleed: '🩸', poison: '🧪', burn: '🔥', chilled: '❄️', shocked: '⚡', regen: '💚' };
const TOKEN_ICON: Partial<Record<string, string>> = { stun: '💫', strength: '💪', keen: '🗡️', blessed: '🍀', block: '🛡️', dodge: '💨', weak: '🥀', cursed: '🕯️', vulnerable: '🎯', haste: '⏩', slow: '🐌', ward: '🔰', empowered: '💥', echo: '🔁', lingering: '⏳', deathward: '🪦' };
const STATE_ICON: Partial<Record<string, string>> = { taunt: '🎭', stealth: '🌑', riposte: '↩️', marked: '🎯', guarded: '🤝', leech: '🦇', steeled: '🧱', frostguard: '❄️', vengeful: '😤' };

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
  steeled: 'Steeled', frostguard: 'Frostguard', vengeful: 'Vengeful', guarded: 'Guarded', marked: 'Marked', bleed: 'Bleed', poison: 'Poison',
  burn: 'Burn', chilled: 'Chilled', shocked: 'Shocked', regen: 'Regen',
};
// text-default symbols get the emoji presentation selector so they render as icons, not glyphs
const emojiPresent = (x: string): string => x.replace(/([\u2694\u2744\u26a1\u2620\u21a9\u2b07\u2295\u23e9\u23ea])(?!\ufe0f)/gu, '$1\ufe0f');
export const statusEmoji = (k: StatusKey): string =>
  emojiPresent((TOKEN_EMOJI as Record<string, string>)[k] ?? (STATE_EMOJI as Record<string, string>)[k] ?? (STACK_EMOJI as Record<string, string>)[k] ?? '•');
export const isBad = (k: StatusKey): boolean =>
  BAD_TOKENS.has(k as never) || BAD_STATES.has(k as never) || BAD_STACKS.has(k as never);

export const DMG_COLOR: Record<string, string> = { Physical: '#ff5a48', Fire: '#ff8a3d', Frost: '#8fd3ff', Lightning: '#f5e663', Chaos: '#b98bff' };

export const pct = (x: number): string => `${Math.round(x * 100)}%`;
