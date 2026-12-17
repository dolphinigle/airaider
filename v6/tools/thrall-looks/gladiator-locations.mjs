import { readFileSync } from 'node:fs';
import { checkLocations } from '../merc-looks/location-variety.mjs';

const scenes = JSON.parse(readFileSync(new URL('./gladiator-locations.json', import.meta.url)));
const landmarks = {
  jungle: /jungle|vines|root bridge/, 'salt-flats': /salt|brine/, graveyard: /cemetery|graves/,
  mines: /mine|seam/, canyon: /canyon|gorge/, colosseum: /colosseum/, moor: /moor|barrows/,
  cell: /\bcell\b/, catacombs: /catacomb|crypt|ossuary/, 'flooded-temple': /temple|shrine/,
  ship: /deck/, coast: /headland|tide|surf|cove/, rooftops: /roof/, manor: /manor/,
  'frozen-lake': /lake/,
};

// E-0552 pilot bounds. Check the final authored scenes after all wardrobe and pose passes.
export function checkGladiators(looks) {
  const batch = Object.keys(scenes).map(id => {
    const row = looks[id], place = row?.splashScene?.location;
    if (row?.id !== id || row.origin !== 'new' || row.designerApproved || row.legacyKey ||
        !landmarks[place]?.test(row.vignette.toLowerCase())) throw new Error('Wrong location or eligibility for ' + id);
    if (place !== 'colosseum' && /\b(arena|the stands|colosseum)\b/i.test([row.splash, row.concept, row.spec.personality].join(' '))) {
      throw new Error('Conflicting arena direction for ' + id);
    }
    return row;
  });
  const report = checkLocations(batch);
  const combinations = new Set(batch.map(row => [row.race, row.gender, row.splashScene.location].join('/')));
  if (combinations.size !== batch.length) throw new Error('Repeated location for the same race and gender');
  if (batch.length !== 49 || new Set(batch.map(row => row.vignette)).size !== batch.length ||
      Object.keys(report.totals).length < 12 || Math.max(...Object.values(report.totals)) > 5) {
    throw new Error('Gladiator location mix has narrowed');
  }
  for (const skill of ['Melee', 'Magic', 'Ranged', 'Spirit']) {
    const counts = report.skills[skill] ?? {};
    if (Object.keys(counts).length < 8 || Math.max(...Object.values(counts)) > 2) {
      throw new Error('Repeated gladiator locations for ' + skill);
    }
  }
  return report;
}

export function stageGladiators(looks) {
  for (const [id, { location, vignette, action, kind }] of Object.entries(scenes)) {
    const row = looks[id];
    if (!row?.concept.includes('a gladiator performing') || !action || action.includes(';')) {
      throw new Error('Missing gladiator role or invalid splash action for ' + id);
    }
    // Keep the expression and restraint clauses, including the short ankle chain.
    row.splash = [action, ...row.splash.split('; ').slice(1)].join('; ');
    row.splashScene = { ...row.splashScene, kind, location };
    row.vignette = vignette;
    row.concept = row.concept.replace(/a gladiator performing .*? drills in the hold's arena/, 'a gladiator');
    row.spec.personality = row.spec.persona + '; ' + row.concept;
  }
  return checkGladiators(looks);
}
