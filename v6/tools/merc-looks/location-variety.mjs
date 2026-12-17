import { applyFreshLocations, familyFor } from './location-pool.mjs';
// Count places independently of the prose, props and lighting used to describe them.
const arena = /\b(?:arena|colosseum|coliseum|amphitheat(?:er|re))s?\b/i;
const canonical = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function checkLocations(looks) {
  const groups = new Map(), totals = {}, skills = {};
  for (const look of looks) {
    const { id, skill, vignette, splashScene } = look;
    const place = splashScene?.location;
    if (!id || !skill || !/^[a-z][a-z-]*$/.test(place ?? '') || !vignette?.trim()) {
      throw new Error('Missing location or setting for ' + id);
    }
    const family = familyFor(place);
    if (arena.test(vignette) && family !== 'colosseum') throw new Error('Arena disguised as ' + place + ' for ' + id);
    const key = id.replace(/-\d+$/, '');
    if (!groups.has(key)) groups.set(key, { places: new Set(), prose: new Set() });
    const { places, prose } = groups.get(key);
    const scene = canonical(vignette);
    if (places.has(family) || prose.has(scene)) throw new Error('Repeated location in ' + key + ': ' + family);
    places.add(family);
    prose.add(scene);
    totals[family] = (totals[family] ?? 0) + 1;
    const distribution = skills[skill] ??= {};
    distribution[family] = (distribution[family] ?? 0) + 1;
  }
  return { count: looks.length, groups: groups.size, totals, skills };
}

// Never reinterpret a legacy setting on a rebuild. Restore previously dealt locations,
// then deal only genuinely new IDs, with those siblings already occupying their venues.
export function stageNewLocations(looks, previous) {
  const batch = [];
  for (const [id, row] of Object.entries(looks)) {
    if (row.designerApproved || row.legacyKey || (row.origin && row.origin !== 'new')) continue;
    const prior = previous[id];
    if (!row.splashScene?.location && prior) {
      if (!prior.splashScene?.location) continue;
      row.splashScene = prior.splashScene;
      row.vignette = prior.vignette;
    }
    batch.push({ ...row, id });
  }
  applyFreshLocations(batch);
  const report = checkLocations(batch);
  for (const { id, splashScene, vignette } of batch) Object.assign(looks[id], { splashScene, vignette });
  return report;
}
