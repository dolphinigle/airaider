// E-0516 step 6: the game's names the compiled events may use (run from v5: npx tsx ../experiments/E-0516-*/names.mts > names.json)
import { BUILDING_NAMES, GOOD_NAMES, BACKGROUNDS, PERSONALITY_PAIRS, BODY_AXES, BODY_TYPES, MARKS, MOODS, RACES, ALL_SKILLS, NEEDS, LEDGER, LOCATIONS } from '../../v5/src/engine/data';
import { FACTIONS } from '../../v5/src/engine/data/factions';
import { ARCHETYPES, TEMPERAMENTS } from '../../v5/src/engine/roster/archetypes';
import { P } from '../../v5/src/engine/params';
import { DIFFICULTIES } from '../../v5/src/engine/difficulty';
const out = {
  buildings: BUILDING_NAMES, jobs: Object.fromEntries(LEDGER.buildings.map(b => [b.name, b.jobs.map(j => j.name)])),
  goods: GOOD_NAMES, backgrounds: Object.keys(BACKGROUNDS), personality: PERSONALITY_PAIRS.flat(),
  body: [...BODY_AXES.flat(), 'Very Handsome', 'Very Beautiful', 'Very Ugly', 'Beautiful', 'Tall', 'Short'], bodyTypes: [...BODY_TYPES], marks: [...MARKS], moods: [...MOODS],
  races: [...RACES], skills: [...ALL_SKILLS], needs: [...NEEDS, 'ThrallFood', 'Discipline', 'Wellbeing'],
  factions: FACTIONS.map(f => ({ id: f.id, name: f.name, race: f.race })), archetypes: ARCHETYPES.map(a => a.name), temperaments: [...TEMPERAMENTS],
  standings: (P as any).prestige?.standings?.map((x: [number, string]) => x[1]) ?? [], difficulties: DIFFICULTIES,
  biomes: [...new Set((LOCATIONS as any[]).map(l => l.biome))].sort(),
};
console.log(JSON.stringify(out, null, 1));
