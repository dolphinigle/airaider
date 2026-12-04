import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ALL_SKILLS, BATTLE_SKILLS, GENDERS, RACES, WORK_SKILLS } from '../../v5/src/engine/data/content';
import { ARCHETYPES, ARCHETYPE_POOLS, archetypeName, dealArchetypes } from '../../v5/src/engine/roster/archetypes';

const legacyTables = readdirSync(join(__dirname, '..')).find(name => name.startsWith('E-0354-'));
assert(legacyTables);
const legacyDir = join(__dirname, '..', legacyTables, 'table');
const legacyFiles = readdirSync(legacyDir).filter(name => name.endsWith('.json'));
const legacyRows = legacyFiles.flatMap(file => {
  const rows: { key: string; class: string }[] = JSON.parse(readFileSync(join(legacyDir, file), 'utf8'));
  assert.equal(new Set(rows.map(row => row.key)).size, rows.length);
  return rows;
});

assert.equal(new Set(ARCHETYPES.map(archetype => archetype.name)).size, ARCHETYPES.length);
assert.equal(new Set(ALL_SKILLS).size, ALL_SKILLS.length);

const counts = GENDERS.map(gender => {
  const eligible = ARCHETYPES.filter(archetype => archetype.gender === 'any' || archetype.gender === gender);
  const names = new Set(eligible.map(archetype => archetype.name));
  const witnessed = new Set<string>();

  // One legal personality trait suffices to witness every eligible canonical
  // archetype as the offline first pick for this gender.
  for (const trait of Object.keys(ARCHETYPE_POOLS)) {
    for (let seed = 0; seed < 256; seed++) {
      const first = dealArchetypes(`${seed}:m1`, [trait], gender)[0];
      if (first) witnessed.add(archetypeName(first.name)!);
    }
  }
  assert.deepEqual(witnessed, names);
  return { gender, archetypes: names.size, sheets: RACES.length * ALL_SKILLS.length * names.size };
});

const sheets = counts.reduce((sum, row) => sum + row.sheets, 0);
console.log({
  races: RACES.length,
  skills: { work: WORK_SKILLS.length, combat: BATTLE_SKILLS.length, total: ALL_SKILLS.length },
  archetypes: {
    any: ARCHETYPES.filter(archetype => archetype.gender === 'any').length,
    womenOnly: ARCHETYPES.filter(archetype => archetype.gender === 'woman').length,
    menOnly: ARCHETYPES.filter(archetype => archetype.gender === 'man').length,
  },
  legacy: {
    tables: legacyFiles.length,
    rows: legacyRows.length,
    workRows: legacyRows.filter(row => row.class === 'Work').length,
    combatStyleRows: legacyRows.filter(row => row.class !== 'Work').length,
  },
  counts,
  sheets,
  sourceDraws: { spriteSheets: sheets, splashWithFaces: sheets, total: 2 * sheets },
  spriteCrops: 14 * sheets,
  splashAndFaceCrops: 5 * sheets,
});
