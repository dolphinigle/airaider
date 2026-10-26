// What a first-time player needs to read the screen: one plain line per status, term, foe mod, trait and injury, and ability text in
// words. Display only: meanings come from design/statuses.md and the data tables; every number is read from params or the data.
import { P } from '../engine/params';
import { FOE_MODS, splitMod, FAMILIES } from '../engine/data/foes';
import { TRAITS } from '../engine/data/traits';
import { INJURIES } from '../engine/data/injuries';
import { describe } from '../cli/screen';
import type { Ability, StatusKey, Unit } from '../engine/types';

const pc = (x: number): string => `${Math.round(x * 100)}%`;

/** what each status does (design/statuses.md); tokens spend a copy per trigger, stacks tick per action, states last turns */
export const STATUS_HELP: Record<StatusKey, string> = {
  strength: '+50% damage on its next attack (Strength+ +75%).',
  weak: '−50% damage on its next attack (Weak+ −75%).',
  blessed: '+20 points heads chance on its next coin flip (+30 for Blessed+).',
  cursed: '−20 points heads chance on its own flips; coins flipped against a Cursed foe get +20 points (30 for Cursed+). Adds with Blessed: 50 + 20 + 20 = 90%.',
  keen: '+50% crit chance on its next attack (Keen+: a sure crit).',
  block: '−50% damage from the next hit taken (Block+ −75%).',
  vulnerable: '+50% damage from the next hit taken (Vulnerable+ +75%).',
  dodge: '50% to dodge the next attack (Dodge+ 75%).',
  ward: 'Stops the next bad token or stack that would land.',
  stun: 'Skips its next turn.',
  haste: 'Acts first next round.',
  slow: 'Acts last next round.',
  physicalVuln: 'Physical Defense −50% (can go below 0).',
  fireVuln: 'Fire Defense −50% (can go below 0).',
  frostVuln: 'Frost Defense −50% (can go below 0).',
  lightningVuln: 'Lightning Defense −50% (can go below 0).',
  chaosVuln: 'Chaos Defense −50% (can go below 0).',
  festering: 'DoT resistance −50%: Bleed, Burn and Poison hurt more.',
  deathward: 'Prevents the injury for reaching Death\'s Door, once.',
  grievous: 'Healing received −50% (shields still work).',
  grappled: 'Can\'t be moved; grapple payoffs hit it harder.',
  empowered: '+50% power on its next action of any kind.',
  lingering: 'Its next action\'s statuses last longer (+1 count, copy or turn).',
  echo: 'Its next action fires twice.',
  riposte: 'Strikes back at every attack it takes.',
  taunt: 'Foes must target it.',
  stealth: 'Foes can\'t single it out while others stand (area attacks still hit); ends when it deals damage.',
  leech: 'Its attacks heal it for 15% of the damage dealt.',
  steeled: 'Gains no stress.',
  frostguard: 'Every attacker gets Chilled.',
  vengeful: 'Each attack it takes gives it 1 Strength.',
  guarded: 'An ally takes every attack meant for it.',
  marked: 'Mark payoffs deal more to it.',
  dread: 'Gains stress each turn; a foe loses some of its max HP instead.',
  bleed: 'Physical damage each turn, for its turns left.',
  poison: 'Chaos damage each turn, for its turns left.',
  burn: 'Fire damage each turn, for its turns left.',
  chilled: 'Each hit of its next damaging actions is cut by the potency.',
  shocked: 'The next direct hit it takes deals +potency.',
  regen: 'Heals each turn, for its turns left.',
};
const STACKS = new Set<StatusKey>(['bleed', 'poison', 'burn', 'chilled', 'shocked', 'regen']);
const STATES = new Set<StatusKey>(['riposte', 'taunt', 'stealth', 'leech', 'steeled', 'frostguard', 'vengeful', 'guarded', 'marked', 'dread']);
/** a status chip's tooltip: name, what it does, and what its number means */
export function statusTip(k: StatusKey, name: string, count?: string | number | null, turns?: number): string {
  const n = count != null && count !== '' ? String(count).replace(/t$/, '') : '';
  const what = STACKS.has(k) ? `${n ? ` · ${n} ${k === 'chilled' ? 'less on each of its attacks' : k === 'shocked' ? 'more on the next hit it takes' : k === 'regen' ? 'healed each turn' : 'damage each turn'}` : ''}${turns != null ? `, ${turns} ${k === 'chilled' ? 'attack' : 'turn'}${turns === 1 ? '' : 's'} left` : ''}` : STATES.has(k) ? (n ? ` · ${n} turn${n === '1' ? '' : 's'} left` : '') : (n ? ` · ${n} cop${n === '1' ? 'y' : 'ies'}: each trigger spends one` : '');
  return `${name}${what}\n${STATUS_HELP[k] ?? ''}`;
}

/** the game's core terms, for tooltips and hints (numbers from params) */
export const TERM = {
  stress: `Stress 0–100, carried between quests. It rises from foe stress attacks, a crit taken (+${P.stressCritTaken}), being downed (+${P.stressDowned}), an ally downed (+${P.stressAllyDowned}), failed checks and retreats (+${P.stressRetreat}). At 100 the merc acts on its own, further stress costs HP, and it refuses quests. Rest (−${P.camp.rest} a week) and the Tavern (−${P.base.calmStress}) bring it down.`,
  deathsDoor: `Death's Door: at 0 HP the merc stays standing (it deals ${pc(P.ddDamageLess)} less) and takes an injury. Every hit taken on Death's Door is another injury; with ${P.injuryCap} injuries the next hit kills for good. Any heal above 0 HP brings it back. Retreat to save it.`,
  injury: `Injuries: a lasting flaw each, kept until the Infirmary treats it. ${P.injuryCap} injuries and a hit on Death's Door kill the merc.`,
  hp: 'HP. Wounds carry from node to node within a quest; every quest starts at full HP.',
  mercStar: 'Merc stars (1–5): talent. Higher-star mercs roll higher-star skills, which level faster and roll better ability mods.',
  questStar: 'Quest stars: difficulty. Each star makes the foes tougher and the checks need one more head; the loot is better.',
  prestige: 'Company Prestige: the company\'s tier. Raise it with gold once its deed is done. Tiers unlock building levels, bigger squads and starred quests. Click to see the ladder.',
  tickets: 'Tickets: a recruit ticket is spent at the Recruiting Hall to meet a recruit (hiring is free); a material ticket at the Mine (taking the material is free; the Forge makes it into a kit for gold).',
  gold: 'Gold: quest rewards. Spent at the Forge, the Tavern and Infirmary, the Merchant, on buildings and Legendary Prestige.',
  squad: 'Squad size: how many mercs a quest takes. Prestige III raises it to 4.',
  coins: 'Coins: the skill and stats give a merc coins; each number on a card flips its share of them (an 80% hit flips 8 of 10). Each heads is 1 damage, 1 HP healed or 1 potency.',
  xp: 'XP: won quests give merc XP. A full bar means a level up is ready at the Training Hall (free, takes no week; the week cannot end while one waits, D-0264).',
  defense: 'Foe families resist one damage type (25% less) and are weak to another (25% more).',
  rank: 'Ranks: rank 1 is the front. Each ability works only from some ranks and reaches only some foe ranks.',
};

/** a foe mod's meaning (data/foes.ts FOE_MODS text) */
export function modTip(name: string): string {
  const { base, plus } = splitMod(name), m = FOE_MODS[base];
  if (!m) return name;
  return `${name}: ${(plus ? m.text[1] : m.text[0]) ?? m.text[0]}`;
}
export const traitTip = (name: string): string => (TRAITS[name] ? `${name}: ${TRAITS[name]!.text}` : name);
export const injuryTip = (name: string): string => `${name}: ${INJURIES[name]?.text ?? 'an injury'}. The Infirmary treats it.`;
export function familyTip(f: string): string {
  const d = FAMILIES[f];
  if (!d) return f;
  const weak = Object.entries(d.defense ?? {}).filter(([, v]) => (v ?? 0) < 0).map(([k]) => k), res = Object.entries(d.defense ?? {}).filter(([, v]) => (v ?? 0) > 0).map(([k]) => k);
  return `${f}: weak to ${weak.join('/') || '—'} (takes more), resists ${res.join('/') || '—'} (takes less).${d.twist && !d.twist.startsWith('none') ? ` ${d.twist}.` : ''}`;
}

// ------------------------------------------------------------ ability text in words

const ABBR: [RegExp, string][] = [
  [/\bPhys\b/g, 'Physical'], [/\bLight\b/g, 'Lightning'], [/\bStr\b/g, 'Strength'], [/\bBless\b/g, 'Blessed'], [/\bCurse\b/g, 'Cursed'],
  [/\bPhysVuln\b/g, 'Physical Vulnerability'], [/\bFireVuln\b/g, 'Fire Vulnerability'], [/\bFrostVuln\b/g, 'Frost Vulnerability'], [/\bLightVuln\b/g, 'Lightning Vulnerability'],
  [/\bChaosVuln\b/g, 'Chaos Vulnerability'], [/\bVuln\b/g, 'Vulnerable'], [/\bFester\b/g, 'Festering'], [/\bEmpower\b/g, 'Empowered'], [/\bLinger\b/g, 'Lingering'],
  [/\bChill\b/g, 'Chilled'], [/\bShock\b/g, 'Shocked'], [/\bfwd\b/g, 'forward'], [/\bAnyElem\b/g, 'any element'], [/\bBlood\b(?= )/g, 'bloodline'],
];
/** what a card's target is beyond its ranks, in words: the rank circles (Reach) show the ranks, the sides and "all"; '' when they say it all */
export function targetNote(t: Ability['target']): string {
  if (t.side === 'self') return '';
  const who = t.side === 'ally' ? 'ally' : 'foe', whos = t.side === 'ally' ? 'allies' : 'foes';
  const area = ({ pair: `two neighbouring ${whos}`, arc: `one ${who} and its neighbours`, chain: '', bounce: '' } as Record<string, string>)[t.area ?? ''] ?? '';
  const pick = ({ lowestHp: `the most wounded ${who} (lowest HP %)`, random: `a random ${who}, rolled when used`, marked: 'a Marked foe, any rank', lastAttacker: 'the last foe that hit you, any rank' } as Record<string, string>)[t.pick ?? ''] ?? '';
  return [area, pick, t.adjacent ? 'an ally next to you' : '', t.other ? 'not yourself' : '', t.withBehind ? 'you and the ally behind you' : ''].filter(Boolean).join(', ');
}

/**
 * The CLI's compact ability line in words, without its ranks (the rank circles show them): "r1-3→foe r1-2 · 60% Phys · Bleed 30%×3 · cd 2" →
 * "60% power, Physical · …". With the merc holding it, each number is its coins (D-0255): "🪙8 Phys · Bleed 🪙3×3" → "🪙8 damage, Physical · Bleed: 🪙3 damage each turn, 3 turns".
 */
export function plainDescribe(ab: Ability, u?: Unit): string {
  let s = describe(ab, (_, t) => targetNote(t), u);
  s = s.replace(/(\d+)% (Phys|Fire|Frost|Light|Chaos|Blood|AnyElem)\b/g, '$1% power, $2');
  s = s.replace(/🪙(\d+) (Phys|Fire|Frost|Light|Chaos|Blood|AnyElem)\b/g, '🪙$1 damage, $2');
  s = s.replace(/\b(Bleed|Poison|Burn) 🪙(\d+)×(\d+)/g, '$1: 🪙$2 damage each turn, $3 turns');
  s = s.replace(/\bChill 🪙(\d+)×(\d+)/g, "Chilled: the target's next $2 attacks deal 🪙$1 less");
  s = s.replace(/\bShock 🪙(\d+)/g, 'Shocked: the next hit it takes deals 🪙$1 more');
  s = s.replace(/\bRegen 🪙(\d+)×(\d+)/g, 'Regen: heals 🪙$1 each turn, $2 turns');
  // a stack: "Bleed 25%×3" → "Bleed: 25% of the damage each turn, 3 turns" (D-0225: sized by the damage, whatever the element)
  s = s.replace(/\b(Bleed|Poison|Burn) (\d+)%×(\d+)/g, '$1: $2% of the damage each turn, $3 turns');
  s = s.replace(/\bChill (\d+)%×(\d+)/g, "Chilled: the target's next $2 attacks deal $1% of this damage less");
  s = s.replace(/\bShock (\d+)%/g, 'Shocked: the next hit it takes deals $1% of this damage more');
  s = s.replace(/\bRegen (\d+)%×(\d+)/g, 'Regen: heals $1% each turn, $2 turns');
  s = s.replace(/ (\d+)t\b/g, (_, n: string) => ` ${n} turn${n === '1' ? '' : 's'}`);
  s = s.replace(/\bcd (\d+)/g, 'cooldown $1');
  for (const [re, w] of ABBR) s = s.replace(re, w);
  return s;
}
