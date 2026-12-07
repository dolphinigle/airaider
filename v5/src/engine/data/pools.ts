// E-0470 (D-1103 points 1186, 1187): the written pools that replace the end-week card call and the twelve stock clients: each LOCATION's
// quest titles and crier's shouts (about fourteen, three for each kind of foe it hosts and a few naming none), and the side quests' givers
// (2000 general, 200 a faction). Written once by Sonnet (experiments/E-0470-*/run.mts), merged into the two JSON files; dealt by hash.
import cards from './quest-cards.json';
import givers from './quest-givers.json';

export interface CardText { foe: string; title: string; hook: string } // foe: the enemy type it names, 'none' for one naming none
export const QUEST_CARDS = cards as Record<string, CardText[]>;
export const QUEST_GIVERS = givers as { general: string[]; factions: Record<string, string[]> };
