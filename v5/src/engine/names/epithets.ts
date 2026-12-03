// engine/names/epithets: D-1186, what the company comes to call a unit ("Bryn the Unbroken"; E-0418 names-spec.md section 5; D-1103 point 737:
// "epithtet is a good idea, just make suer ites not annoying"; "epithet flavor only"). One table read off the chronicle at the week's end.
// Flavor only: no bonus, no unlock, no number. The quiet rules: none in a unit's first eight weeks; at most one new epithet across the
// company a week (the rarest feat first, a tie to the longest-serving); one per unit, kept for good (a rarer feat never replaces it); said
// once, as one line of the week report (no popup, no sound); shown on the unit card with its reason and in the chronicle; never in fights,
// the tray or quest text; never shared by two living units (the row's next word, or it waits). The AI is handed it only for a big moment.

import { P } from '../params';
import type { GameState, Memory, Merc } from '../types';
import { hash } from '../util';
import { remember } from '../chronicle';

/** What a row reads: the unit, its chronicle entries (as who), and the game. */
interface Ctx { s: GameState; u: Merc; mine: Memory[] }
/** One row of the table: its rarity tier (the chronicle's: Uncommon 2, Rare 4, Epic 6, Legendary 8), when it fires, its words (one dealt
 *  per unit), and the reason the card shows under it. */
export interface EpithetRow { id: string; rarity: number; fires: (c: Ctx) => boolean; words: (c: Ctx) => string[]; why: (c: Ctx) => string }

const count = (c: Ctx, kind: string, f: (e: Memory) => boolean = () => true): number => c.mine.filter(e => e.kind === kind && f(e)).length;
const gender = (u: Merc): string => u.traits.find(t => t.kind === 'gender')?.name ?? 'man';
/** A skill's word (D-1103 point 947: at level 10, was 5 stars), one per skill (the spec's Deadeye, the Wall, Firebrand, Beastfriend, Silvertongue, Lightfingers, Anvilhand; the rest Claude's). */
export const SKILL_WORD: Record<string, string> = {
  Melee: 'the Wall', Ranged: 'Deadeye', Magic: 'Firebrand', Spirit: 'the Radiant',
  Nature: 'Greenhand', Athletics: 'the Swift', Cooking: 'Stewmaster', Crafting: 'Quickhands', Tailoring: 'the Needle', Mining: 'Deepdelver',
  Artistry: 'Brightbrush', Negotiation: 'Silvertongue', Leadership: 'the Captain', Intimidation: 'the Grim', Lore: 'the Learned',
  Smithing: 'Anvilhand', Roguery: 'Lightfingers', 'Animal Handling': 'Beastfriend', Doctor: 'the Mender', Alchemy: 'the Brewer', Survival: 'the Wayfinder',
};
/** A Nightmare boss's word, one per enemy type (the spec's Dragonbane, Ghostbane, Bonebreaker; the rest Claude's). */
export const FOE_WORD: Record<string, string> = {
  Greenskins: 'Goblinbane', Vampires: 'Vampirebane', Skeletons: 'Bonebreaker', Ghosts: 'Ghostbane', Constructs: 'Ironbreaker', Gargoyles: 'Stonebreaker',
  Spirits: 'Spiritbane', Slimes: 'Slimebane', Demons: 'Demonbane', Cultists: 'Cultbreaker', Eldritch: 'the Unshaken', 'Ensorcelled thralls': 'Chainbreaker',
  Soldiers: 'Shieldbreaker', Tribesmen: 'Warbreaker', Inquisitors: 'the Unbowed', Insects: 'Swarmbane', Plants: 'Thornbane', Mermen: 'Tidebane',
  Beasts: 'Beastbane', Dragons: 'Dragonbane', Bandits: 'Banditbane', Unknown: 'the Unafraid',
  // D-1218's new types (Claude's)
  Zombies: 'Gravebane', Devils: 'Devilbane', Celestials: 'the Defiant', Golems: 'Golembreaker', Slavers: 'Shacklebreaker',
  'Northern Jarldom': 'Jarlbreaker', 'Western Kingdom': 'Crownbreaker', 'Eastern Empire': 'Throneshaker', 'Southern Isles': 'Reefbreaker',
  'Wolfkin Tribes': 'Wolfbane', 'Catfolk Bazaar': 'Knifebreaker', 'Elven Woods': 'Oakfeller', 'Dragon Throne': 'Hoardbreaker', 'Orc Horde': 'Hordebreaker',
};
/** D-1103 point 947: the skills at level P.epithets.skillLevel (10) or more (was a 5★ skill), highest first */
const fiveStar = (c: Ctx): string[] => Object.entries(c.u.skills).filter(([, v]) => (v?.level ?? 0) >= P.epithets.skillLevel).sort(([, a], [, b]) => (b?.level ?? 0) - (a?.level ?? 0)).map(([k]) => k).filter(k => SKILL_WORD[k]);
const nightmareFoes = (c: Ctx): string[] => c.mine.filter(e => e.kind === 'quest_won' && e.about?.difficulty === 'nightmare' && e.about.foe).map(e => e.about!.foe!);

/** The epithet table (names-spec.md section 5), rarest last. */
export const EPITHETS: EpithetRow[] = [
  { id: 'quests', rarity: 2, fires: c => count(c, 'quest_won') >= P.epithets.quests, words: () => ['the Steady', 'Old Hand', 'the Seasoned'], why: () => `won ${P.epithets.quests} quests with the company` },
  { id: 'healed', rarity: 2, fires: c => count(c, 'healed') >= P.epithets.healed, words: () => ['the Scarred', 'the Stubborn', 'the Unbroken'], why: () => `wounded and healed ${P.epithets.healed} times` },
  { id: 'spared', rarity: 2, fires: c => count(c, 'quest_lost') >= P.epithets.lost, words: () => ['the Lucky', 'Thrice-Spared'], why: () => `came home from ${P.epithets.lost} lost quests` },
  { id: 'unchained', rarity: 4, fires: c => count(c, 'joined', e => e.about?.ref === 'pens') + count(c, 'freed') > 0, words: () => ['the Unchained', 'Freeborn'], why: () => 'came in a captive and was won over' },
  { id: 'year', rarity: 4, fires: c => c.s.week - c.u.joined >= P.epithets.years * P.calendar.yearWeeks, words: c => ['the Faithful', 'the Old Guard', gender(c.u) === 'woman' ? 'Greycloak' : 'Greybeard'], why: () => `${P.epithets.years} years with the company` },
  { id: 'hardBoss', rarity: 4, fires: c => count(c, 'quest_won', e => e.about?.difficulty === 'hard') >= P.epithets.hardWins, words: () => ['the Bold', 'the Fearless', 'Giantkiller'], why: () => `on the squad that beat ${P.epithets.hardWins} Hard bosses` },
  { id: 'skill', rarity: 6, fires: c => fiveStar(c).length > 0, words: c => fiveStar(c).map(k => SKILL_WORD[k]!), why: c => `${fiveStar(c)[0]} reached level ${P.epithets.skillLevel}` },
  { id: 'nightmareBoss', rarity: 6, fires: c => nightmareFoes(c).some(f => FOE_WORD[f]), words: c => nightmareFoes(c).map(f => FOE_WORD[f]).filter((w): w is string => !!w), why: c => `on the squad that beat a Nightmare boss (${nightmareFoes(c)[0]})` },
  { id: 'finder', rarity: 6, fires: c => count(c, 'found', e => (e.about?.star ?? 0) >= 5 && e.people.some(p => p.id === c.u.id && p.role === 'who')) > 0, words: () => ['Goldhand', 'the Finder'], why: () => 'found a Legendary thing' },
  { id: 'first', rarity: 8, fires: c => count(c, 'first', e => e.about?.ref === 'nightmare') > 0, words: () => ['the First', 'the Legend'], why: () => "on the squad of the company's first Nightmare win" },
];

/** A shown name with its epithet ("Bryn Halvorsen the Unbroken"): the unit card, the roster and the chronicle; never a fight or the tray. */
export const withEpithet = (u: Pick<Merc, 'name' | 'epithet'>): string => (u.epithet ? `${u.name} ${u.epithet.word}` : u.name);
/** The week report's one line. */
export const epithetLine = (u: Pick<Merc, 'name' | 'epithet'>): string => `The company has started calling ${u.name.split(' ')[0]} ${u.epithet!.word}.`;

/**
 * The week's end (week/index.ts resolveWeek): at most one new epithet across the company. Each unit with none, eight weeks in or more, takes
 * its rarest row that fires and has a word no living unit carries (the row's words dealt in an order hashed per unit); the rarest such feat
 * wins the week, a tie to the longest-serving. Writes the chronicle's entry; returns the report's line (none: []).
 */
export function epithetWeek(s: GameState): string[] {
  const living = [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? []), ...s.roster.met];
  const held = new Set(living.flatMap(u => (u.epithet ? [u.epithet.word] : [])));
  const chronicle = s.chronicle ?? [];
  let best: { u: Merc; row: EpithetRow; word: string; why: string } | null = null;
  for (const u of [...s.roster.mercs, ...s.roster.thralls]) {
    if (u.epithet || s.week - u.joined < P.epithets.minWeeks) continue;
    const c: Ctx = { s, u, mine: chronicle.filter(e => e.people.some(p => p.id === u.id && p.role === 'who')) };
    for (const row of [...EPITHETS].sort((a, b) => b.rarity - a.rarity)) {
      if (!row.fires(c)) continue;
      const ws = [...new Set(row.words(c))].sort((a, b) => hash(`${s.seed}:${u.id}:${a}`) - hash(`${s.seed}:${u.id}:${b}`));
      const word = ws.find(w => !held.has(w));
      if (!word) continue; // every word of the row carried by a living unit: a lesser row, or it waits
      if (!best || row.rarity > best.row.rarity || (row.rarity === best.row.rarity && u.joined < best.u.joined)) best = { u, row, word, why: row.why(c) };
      break;
    }
  }
  if (!best) return [];
  best.u.epithet = { word: best.word, why: best.why, week: s.week, rarity: best.row.rarity };
  remember(s, { kind: 'epithet', people: [{ id: best.u.id, role: 'who' }], about: { ref: best.row.id, name: best.word }, line: best.why, rarity: Math.max(best.row.rarity, P.memories.chronicleFrom) });
  return [epithetLine(best.u)];
}
