// D-1103 point 1617. The company's name: picked at a new game (an idea is filled in, the dice deals another), changed any time with the `nameCompany`
// command. Shown by both UIs and given to the AI calls that speak of the company (report, quest run, talk).

import { hash } from '../util';
import type { GameEvent, GameState } from '../types';

export const COMPANY_NAME_MAX = 28;
const IDEAS = [
  'The Grey Lanterns', 'The Iron Wolves', 'The Last Watch', 'The Red Pennants', 'The Broken Crowns', 'The Long Road Company', 'The Black Kettles',
  'The Free Spears', 'The Winter Crows', 'The Oak Shields', 'The Lucky Bastards', 'The Salt Riders', 'The Stone Hounds', 'The River Blades',
  'The Silver Boars', 'The Wayfarers', 'The Crooked Lances', 'The Ember Guard', 'The Hill Foxes', 'The Northgate Company', 'The Copper Hawks',
  'The Old Banners', 'The Storm Oxen', 'The Quiet Drums',
] as const;

/** An idea for a name, by any number (the seed at a new game, a random one for the dice). */
export const companyIdea = (n: number): string => IDEAS[hash(`company:${n}`) % IDEAS.length]!;
/** A typed name made safe to show and to put in a prompt: one line, no markup or quotes, cut to the limit; '' when nothing is left. */
export const cleanCompany = (x: string): string => x.replace(/[{}<>[\]*_#|`"\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, COMPANY_NAME_MAX).trim();
/** The company's name (a save from before names: its seed's idea). */
export const companyName = (s: Pick<GameState, 'companyName' | 'seed'>): string => s.companyName ?? companyIdea(s.seed);
/** The name for an AI call, as a spread: left out when it holds a digit (a reply with a digit is refused, text/ai.ts line). */
export const companyForAi = (s: Pick<GameState, 'companyName' | 'seed'>): { company?: string } => { const n = companyName(s); return /\d/.test(n) ? {} : { company: n }; };

export function nameCompany(s: GameState, name: string, ev: GameEvent[]): void {
  const n = cleanCompany(name);
  if (!n) { ev.push({ t: 'error', text: 'The company needs a name.' }); return; }
  s.companyName = n;
  ev.push({ t: 'info', text: `The company is now called ${n}.` });
}
