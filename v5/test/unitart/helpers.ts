// Shared by the unitart tests: E-0429's folders, its mercs as ArtInput, and a stub writer answer (idea 1 everywhere).
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Deal } from '../../src/unitart/deal';
import type { ArtInput } from '../../src/unitart/input';
import { MOODS, SLOTS } from '../../src/unitart/write';

const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const NAME = 'experiments/E-0429-merc-look-suggested-ai-picked-pose-archetypes-trial';
export const E = resolve(REPO, NAME);
/** E-0429's gitignored outputs (rendered prompts): this checkout's, else the main checkout's beside it; undefined when neither has them. */
export const RAW = [resolve(E, 'raw'), resolve(REPO, '../airaider', NAME, 'raw')].find(d => existsSync(resolve(d, 'sep')));
export const json = <T = any>(p: string): T => JSON.parse(readFileSync(resolve(E, p), 'utf8')) as T;

/** E-0429 mercs.json + a deal's dealt part, as the facts write.py's render reads. */
export function e0429Input(id: string, deal = json(`deals/${id}.json`)): ArtInput {
  const m = json<any[]>('mercs.json').find(x => x.id === id), dl = deal.dealt;
  return {
    id, name: m.name, race: m.race, gender: m.gender, background: m.background,
    ...(m.battle.length ? { weapon: m.weapon } : {}), styles: m.fight_style ? [m.fight_style] : [], battle: m.battle,
    traits: [...m.personality, ...m.body_traits, ...m.mark], personality: m.personality,
    archetypes: m.archetypes, persona: m.persona, bio: m.bio, ...(m.lore ? { lore: m.lore } : {}),
    workSkills: m.work_skills, body: dl.body, heightCm: dl.height_cm, bulge: dl.bulge === 'large',
    ...(dl.furry ? { fur: dl.furry } : {}), job: dl.work,
  };
}

/** A writer answer that takes idea 1 for every field and pose. */
export function stubAnswer(d: Deal, over: Record<string, unknown> = {}): Record<string, unknown> {
  const poses: Record<string, unknown> = {};
  for (const k of SLOTS) {
    const ab = d.poses[k]?.[0]?.line.match(/(.*?)\s*A:\s*(.*?)\s*\/\s*B:\s*(.*)/);
    poses[k] = { from: 1, line: ab ? ab[1] : d.poses[k]?.[0]?.line ?? '', ...(k === 'rest' || k === 'work' ? { a: ab?.[2] ?? 'a', b: ab?.[3] ?? 'b' } : {}) };
  }
  return {
    look: 1, clothes: 1, colours: [1, 2, 3], gear: 1, carried: [], name: 'Test fighter', body: 'a lean build, warm brown skin',
    face: 'a Persian face: warm brown skin, dark eyes, short black hair', details: 'a small scar on the chin', expression: 'a calm smile',
    posture: '', poses, faces: Object.fromEntries(MOODS.map(m => [m, { from: 1, line: d.poses[`face-${m}`]?.[0]?.line ?? '' }])), ...over,
  };
}
