// The base's prices and gates: buildings and their levels, slots, beds, the Forge's gear cap, the Mine, the Training Hall, hiring,
// the Merchant's price, Company Prestige. design/base.md Buildings, Company Prestige, Prices (D-0129, D-0133, D-0134, D-0163);
// equipment.md Prices (D-0155). Every number in P.base.

import { P } from '../params';
import type { BuildingKey, Campaign, Unit } from '../types';
import { Pv } from '../campaign/board';
import { deedMet, deedText, roman, squadSize, TITLES } from '../campaign/board';

const B = P.base;
const g = (n: number): number => Math.max(1, Math.round(n));
/** a gold sink's price: D-0264 moved the Training Hall's share of spending onto every other price */
const gs = (n: number): number => g(n * B.sinkScale);
const curve = (s: number): number => P.camp.starStep ** (2 * (s - 1)); // ×1.3 per half star above 1★ (D-0133)

export const BUILDINGS: BuildingKey[] = ['Notice Board', 'Barracks', 'Recruiting Hall', 'Infirmary', 'Tavern', 'Merchant', 'Forge', 'Mine', 'Training Hall'];
export const BUILDING_EMOJI: Record<BuildingKey, string> = {
  'Notice Board': '📋', Barracks: '🛏', 'Recruiting Hall': '🎟', Infirmary: '⚕', Tavern: '🍺', Merchant: '🛒', Forge: '⚒', Mine: '⛏', 'Training Hall': '🎯',
};

const living = (camp: Campaign): Unit[] => camp.roster.filter(u => !u.dead);
/** company level = the top merc level (v4-scope Terms, working); it prices buildings and Prestige */
export const companyLevel = (camp: Campaign): number => Math.max(1, ...living(camp).map(u => u.level));
/** the roster's median level, rounded down (hire price, Mine and Merchant materials, D-0163) */
export function medianLevel(camp: Campaign): number {
  const ls = living(camp).map(u => u.level).sort((a, b) => a - b);
  return ls.length ? ls[Math.floor((ls.length - 1) / 2)]! : 1;
}
export const lvl = (camp: Campaign, b: BuildingKey): number => camp.buildings[b] ?? 1;

// ------------------------------------------------------------ building levels (D-0133: never above the Prestige tier)

export const maxLevel = (b: BuildingKey): number => B.bldMax[b] ?? 1;
/** level k costs 0.4 P(company level) × 1.8^(k−1) */
export const upgradePrice = (camp: Campaign, b: BuildingKey): number => gs(B.bldCost * Pv(companyLevel(camp)) * B.bldGrowth ** lvl(camp, b));
/** why the next level can't be bought, or null */
export function upgradeBlock(camp: Campaign, b: BuildingKey): string | null {
  const next = lvl(camp, b) + 1;
  if (next > maxLevel(b)) return 'max level';
  if (next > camp.tier) return `needs Prestige ${roman(next)}`;
  if (camp.gold < upgradePrice(camp, b)) return 'not enough gold';
  return null;
}
/** what the building does at its level (and the next) */
export function buildingText(camp: Campaign, b: BuildingKey, at = lvl(camp, b)): string {
  switch (b) {
    case 'Notice Board': return '3 quests a week + the reserve slot';
    case 'Barracks': return `${beds(camp, at)} beds`;
    case 'Recruiting Hall': return 'pull recruit tickets, hire recruits';
    case 'Infirmary': return `treat one injury, ${slots(camp, 'Infirmary', at)} beds a week (costs the merc's week)`;
    case 'Tavern': return `−${B.calmStress} stress, ${slots(camp, 'Tavern', at)} seats a week (costs the merc's week)`;
    case 'Merchant': return `${stockSize(camp, at)} items a week`;
    case 'Forge': return `forge kits up to Lv ${gearMax(camp, at)}; hone`;
    case 'Mine': return 'pull material tickets here: see the material, take it free or let it go'; // D-0216 → D-0236: it digs nothing
    case 'Training Hall': return 'level ups, free and mandatory before the week ends';
  }
}

// ------------------------------------------------------------ what each level gives

export const beds = (camp: Campaign, at = lvl(camp, 'Barracks')): number => B.beds + B.bedsPer * (at - 1);
export const slots = (camp: Campaign, b: 'Infirmary' | 'Tavern', at = lvl(camp, b)): number => B.slots + B.slotsPer * (at - 1);
export const stockSize = (camp: Campaign, at = lvl(camp, 'Merchant')): number => B.stock + B.stockPer * (at - 1);
export const gearMax = (camp: Campaign, at = lvl(camp, 'Forge')): number => B.gearMax + B.gearMaxPer * (at - 1);
export const mineRate = (camp: Campaign, at = lvl(camp, 'Mine')): number => B.mineRate + B.mineRatePer * (at - 1);
export const mineStar = (camp: Campaign, at = lvl(camp, 'Mine')): number => B.mineStar + B.mineStarPer * (at - 1);
/** D-0274: the Merchant's ticket star odds at a tier: 8 weights (of 100) for 1, 1½, 2, 2½, 3, 3½, 4, 4½★ (index k = star 1 + k/2); the
 *  tier's row up to X; each Legendary tier past X moves 0.5% from 1★ to 4½★, 1★ never below 15%. Never 5★ */
export const STOCK_STARS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5];
export function stockOdds(tier: number): number[] {
  const rows = B.stockStarOdds, row = [...rows[Math.min(tier, rows.length) - 1]!, 0];
  const top = Math.min(Math.max(0, row[0]! - B.stockFloor1), B.stockLegendary45 * Math.max(0, tier - rows.length));
  row[0] = row[0]! - top; row[7] = top;
  return row;
}

// ------------------------------------------------------------ prices (D-0133, D-0155)

export const treatPrice = (u: Unit): number => gs(B.treat * Pv(u.level));
export const calmPrice = (u: Unit): number => gs(B.calm * Pv(u.level));
export const forgePrice = (kitLevel: number, star: number): number => gs(B.forge * Pv(kitLevel) * B.forgeStep ** (star - 1));
export const honePrice = (kitLevel: number): number => gs(B.hone * Pv(kitLevel));
export const shopPrice = (value: number): number => gs(value * B.merchantK);

// ------------------------------------------------------------ Company Prestige (D-0134, base.md)

/** tier k costs 0.12 P(top merc level) × 1.4^(k−2) */
export const prestigePrice = (camp: Campaign, tier = camp.tier + 1): number => gs(B.prestige * Pv(companyLevel(camp)) * B.prestigeGrowth ** (tier - 2));
export const titleOf = (tier: number): string => (tier <= 10 ? TITLES[tier]! : `Legendary Company ${roman(tier - 9)}`);
/** what a tier unlocks: building levels, quest stars, merchant stock, squads, the title */
export function tierUnlocks(tier: number): string[] {
  const out: string[] = [`title: ${titleOf(tier)}`];
  if (tier <= 5) out.push(`building levels up to ${tier}`);
  if (squadSize(tier) > squadSize(tier - 1)) out.push(`squads of ${squadSize(tier)}`);
  if (tier === P.camp.mediumTier) out.push('Medium quests'); // D-0260
  if (tier === P.camp.marathonTier) out.push('Marathon quests');
  const odds = P.camp.starOdds, i = Math.min(tier, odds.length) - 1, j = Math.min(tier - 1, odds.length) - 1;
  if (j >= 0 && odds[i]!.join() !== odds[j]!.join()) {
    const top = odds[i]!.reduce((m, w, k) => (w > 0 ? k + 1 : m), 1), prevTop = odds[j]!.reduce((m, w, k) => (w > 0 ? k + 1 : m), 1);
    out.push(top > prevTop ? `${top}★ quests` : 'starred quests more often');
  }
  if (tier > 1) out.push(tier <= B.stockStarOdds.length ? 'rarer Merchant stock' : `Merchant 4½★ tickets ${stockOdds(tier)[7]}%`); // D-0270 → D-0274
  return out;
}
export interface PrestigeInfo { next: number; price: number; auto: boolean; deed: string; met: boolean; unlocks: string[]; title: string; block: string | null }
/** the next tier's cost, deed and unlocks, always shown (base.md) */
export function prestigeInfo(camp: Campaign): PrestigeInfo {
  const next = camp.tier + 1, auto = next <= P.camp.autoTierTo, price = auto ? 0 : prestigePrice(camp), met = deedMet(camp, next);
  // D-0256: a deed tier comes by itself, so it is never bought
  const block = auto ? 'comes by itself when the deed is met' : !met ? 'deed not met' : camp.gold < price ? 'not enough gold' : null;
  return { next, price, auto, deed: deedText(next), met, unlocks: tierUnlocks(next), title: titleOf(next), block };
}
