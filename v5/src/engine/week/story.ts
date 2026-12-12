// D-1103 point 1461 (the designer: "end of week should pick a random base worker and give it a tiny story with tiny effect (eg a random
// +1 or -1 morale) (eg x baked some delicious cookies this week)" / "(it should be ai written and written in the same prompt that have
// dialogues)"): each week one merc who worked at a base building this week gets a tiny story, good or bad, and the matching moodlet:
// +1 or −1 Morale through the next week (P.moodlets.kinds storyUp / storyDown, a fixed Morale). The worker and the sign are hashed (no
// s.rng draw); the report's AI call writes the story (text/ai.ts reportRequest), a stock line stands until it lands (and with the AI off).

import type { GameState, WeekReport, WeekStory } from '../types';
import { giveMoodlet } from '../relations/moodlets';
import { findMerc, hash } from '../util';

/** The stock stories (the AI off, or until its reply lands): {name} the merc's first name, {building} where it worked. */
const STOCK: Record<'up' | 'down', string[]> = {
  up: [
    '{name} had a good day at the {building} and came back smiling.',
    '{name} found a quicker way to do the work at the {building}.',
    '{name} got a word of thanks for the work at the {building}.',
    '{name} finished early at the {building} and had time to rest.',
    'Everything went smoothly for {name} at the {building} this week.',
    '{name} made something at the {building} that came out just right.',
  ],
  down: [
    '{name} had a rough day at the {building}.',
    '{name} hurt a thumb at the {building}. Nothing serious, just sore.',
    '{name} spoiled a batch at the {building} and had to start again.',
    '{name} lost a favourite tool somewhere in the {building}.',
    '{name} slipped in a puddle at the {building} and got soaked.',
    'Nothing went right for {name} at the {building} this week.',
  ],
};

/** The week's story (after the notes): a hashed merc among those who worked a base Job this week (report.xp 'work'), its sign by hash;
 *  gives its moodlet for the next week. None when no merc worked at the base. */
export function weekStory(s: GameState, r: WeekReport): WeekStory | undefined {
  const key = `${s.seed}:${r.week}:story`;
  const workers = Object.entries(r.xp ?? {}).filter(([id, x]) => x.did === 'work' && x.at && findMerc(s, id) && !findMerc(s, id)!.thrall)
    .map(([id, x]) => ({ id, at: x.at! })).sort((a, b) => (a.id < b.id ? -1 : 1));
  if (!workers.length) return undefined;
  const w = workers[hash(`${key}:who`) % workers.length]!, m = findMerc(s, w.id)!, up = hash(`${key}:up`) % 2 === 0;
  const pool = STOCK[up ? 'up' : 'down'], text = pool[hash(`${key}:line`) % pool.length]!.replace('{name}', m.name.split(' ')[0]!).replace('{building}', w.at);
  giveMoodlet(m, up ? 'storyUp' : 'storyDown', r.week + 1); // through the next week (the week's Morale is already set)
  return { unit: m.id, building: w.at, up, text };
}
