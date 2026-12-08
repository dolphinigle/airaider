// D-1103 point 1189: a Prestige building's unique bonus is Effectiveness, a background "feels good" effect. Each building reads one share
// of the company, 0 to 1, against its most at the end of the game (Lv 21: the ladder's last row, the last row's manpower limit, every
// good, the top favour, the Morale the top level asks), read from the params so it rescales when they move; its Effectiveness is
// P.prestige.bonusEff x the share (P.prestige.bonusPairEff for the Guild Hall and the Colosseum, whose shares sum to at most one).
// The designer: "it should be a background effect and the game notifies that exactly", "in general all these \"share of\" should all
// be based on maximum possible on T21".
import type { GameState } from '../types';
import { P } from '../params';
import { GOODS, GOOD_NAMES } from '../data';
import { FACTIONS } from '../data/factions';
import { favour } from '../factions';
import { manpowerAt, rungAt } from './ladder';
import { prestigeInUse, relicsInUse } from './rules';
import { valueStar } from '../roster/value';
import { ALL_SKILLS } from '../data/content';

export interface BonusRead { share: number; eff: number; words: string; now: string }

const LAST = (): number => P.prestige.ladder.rungs.length;
/** The manpower limit at the end of the game (every rung of the ladder paid). */
export const endManpower = (): number => manpowerAt(LAST());
/** The Prestige held at the end of the game (the ladder's last row). */
export const endPrestige = (): number => rungAt(LAST() - 1);
/** Every good a base can make (one with a source). */
const makeable = (): string[] => GOOD_NAMES.filter(g => (GOODS[g]?.sources ?? []).length > 0);
const top = (xs: readonly number[]): number => xs[xs.length - 1] ?? 1;
const avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const r1 = (x: number): number => Math.round(x * 10) / 10;

/** What each building's bonus grows with, in words (the card and the Prestige breakdown). */
export const BONUS_WORDS: Record<string, string> = {
  Library: 'the Prestige spent', Garden: 'the kinds of goods made this week', 'Guild Hall': 'the mercs in the company',
  Colosseum: 'the thralls in the company', Museum: 'the Value stars of the relics held', Salon: 'favour with the factions',
  Zoo: "the company's Morale (or its thralls' Terror, if higher)", 'Tournament Grounds': "the company's average level",
  Armory: 'the skills a merc or thrall holds at 5★', Port: 'the gold earned over the game',
};

/** The Guild Hall's and the Colosseum's yardstick (point 1262): the end's manpower, or the roster's whole manpower when that is more. */
const pairYard = (s: GameState): number => Math.max(endManpower(), s.roster.mercs.length + P.base.thrallHousing * s.roster.thralls.length);

/** A Prestige building's unique bonus now: its share, 0 to 1, the Effectiveness it adds, and what it reads in words. */
export function uniqueBonus(s: GameState, name: string): BonusRead | null {
  const words = BONUS_WORDS[name];
  if (!words) return null;
  const pair = name === 'Guild Hall' || name === 'Colosseum';
  let share = 0, now = '';
  switch (name) {
    case 'Library': { // Prestige spent (in use: it moves only with a purchase, so the recount and its projection agree; held moved with the bonus itself)
      const h = prestigeInUse(s), m = endPrestige(); share = h / m; now = `${Math.round(h)} of ${Math.round(m)} Prestige spent`; break;
    }
    case 'Garden': { const all = makeable(), made = all.filter(g => (s.base.flows[g]?.made ?? 0) > 0).length; share = made / all.length; now = `${made} of ${all.length} kinds`; break; }
    // D-1103 point 1262 (the designer: "guild hall AND colosseum combined will never exceed 60% right? thats the principle"): both shares read
    // the same yardstick, the end's manpower or the roster's whole manpower if more (over the limit, or a difficulty's extra), so they sum to at most 1
    case 'Guild Hall': { const n = s.roster.mercs.length, m = pairYard(s); share = n / m; now = `${n} mercs of a manpower of ${r1(m)}`; break; }
    case 'Colosseum': { const n = s.roster.thralls.length, mp = n * P.base.thrallHousing, m = pairYard(s); share = mp / m; now = `${n} thralls (${r1(mp)} manpower) of ${r1(m)}`; break; }
    case 'Museum': { // the designer: "museum should be based on the sum of relic value stars equipped, not relic quality star": the relics held,
      // their Value stars summed, against the end's manpower limit of units each holding a top-Value relic
      const sum = relicsInUse(s).reduce((a, r) => a + valueStar(r.value), 0), most = Math.round(endManpower() * P.relic.valueRows.length);
      share = sum / most; now = `${sum} Value stars held of ${most}`; break;
    }
    case 'Salon': {
      const cap = top(P.factions.ladder), sum = FACTIONS.reduce((a, f) => a + Math.min(cap, Math.max(0, favour(s, f.id))), 0);
      share = sum / (FACTIONS.length * cap); now = `${Math.round(sum)} favour of ${FACTIONS.length * cap}`; break;
    }
    case 'Zoo': {
      const mo = avg(s.roster.mercs.map(m => m.morale ?? 0)) / top(P.morale.forLevel), te = avg(s.roster.thralls.map(m => m.morale ?? 0)) / top(P.morale.terrorForLevel);
      share = Math.max(mo, te);
      now = te > mo ? `Terror ${Math.round(te * top(P.morale.terrorForLevel))} of ${top(P.morale.terrorForLevel)}` : `Morale ${Math.round(mo * top(P.morale.forLevel))} of ${top(P.morale.forLevel)}`;
      break;
    }
    case 'Tournament Grounds': { // D-1103 point 1189: the company's average level against P.prestige.bonusLevel (the designer:
      // "average level is good, lets do that. HOWEVER, make the \"cap\" 25 instead." / "remember 20 is a soft cap" / "22 is what a player can
      // reasonably achieve. 23 is pushing it. 24 is basicaly impsosible")
      const a = avg([...s.roster.mercs, ...s.roster.thralls].map(m => m.level)), cap = P.prestige.bonusLevel;
      share = a / cap; now = `average level ${r1(a)} of ${cap}`; break;
    }
    case 'Armory': { // D-1103 point 1279 (the designer: "number of skills whom you have a merc/thrall with a 5* on that skill"): of every skill
      const units = [...s.roster.mercs, ...s.roster.thralls], n = ALL_SKILLS.filter(k => units.some(u => (u.skills[k]?.star ?? 0) >= 5)).length;
      share = n / ALL_SKILLS.length; now = `${n} of ${ALL_SKILLS.length} skills at 5★`; break;
    }
    case 'Port': { // D-1103 point 1279 (the designer: "TOTAL gold acquired throughout the game (capped, compute the expected gold you get by time you
      // reach T21 as X. when you reach X, you should get 90% of the efficiency. should follow a log distribution or something that makes it
      // impossible to reach 100%)"): 1 - 10^(-earned / X), X the paper's gold coming in by Lv 21 (P.prestige.bonusGold): 90% at X, 99% at 2X
      const g = s.goldEarned ?? 0, X = P.prestige.bonusGold;
      share = 1 - Math.pow(10, -g / X); now = `${Math.round(g).toLocaleString('en-US')} gold earned (90% at ${X.toLocaleString('en-US')})`; break;
    }
  }
  share = Math.max(0, Math.min(1, share));
  return { share, eff: share * (pair ? P.prestige.bonusPairEff : P.prestige.bonusEff), words, now };
}
