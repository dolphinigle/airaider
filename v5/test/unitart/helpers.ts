// Shared by the unitart tests: E-0429's folders, its mercs as ArtInput, and a stub writer answer (idea 1 everywhere).
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Deal } from '../../src/unitart/deal';
import type { SpriteArt } from '../../src/unitart/build';
import type { ArtInput } from '../../src/unitart/input';
import { MOODS } from '../../src/unitart/write';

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
    workSkills: m.work_skills, body: dl.body, heightCm: dl.height_cm,
    ...(dl.furry ? { fur: dl.furry } : {}), job: dl.work,
  };
}

/** The sprite lines a writer gives (sprites.ts); each fits both the ideas' and the lines' length. */
export const SPRITE_LINES: SpriteArt = {
  who: 'A lean man with short black hair', idle: 'he spins the staff on one finger, smiling', sad: 'he sits hunched over a broken string', leisure: 'he juggles three small brass weights, laughing', rest: 'he sleeps against his staff, mouth open',
  talk: 'he points at a small open map, grinning', angry: 'he snaps a quill in both hands, scowling', surprised: 'he stumbles back on one foot, eyes wide', torn: 'one sleeve ripped open', celebrate: 'he throws his hat up and cheers loudly',
  a: 'he lifts a hammer high over an anvil', b: 'he strikes the hammer down on the anvil', other: '', windup: 'he coils back, the staff low behind him', attack: 'he lunges right and thrusts the staff out', carry: 'Staff over the right shoulder', swing: 'left', grip: 'both hands',
};

/** A writer answer that takes idea 1 for every field. */
export function stubAnswer(d: Deal, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    look: 1, clothes: 1, colours: [1, 2, 3], gear: 1, carried: [], name: 'Test fighter', body: 'a lean build, warm brown skin',
    face: 'a Persian face: warm brown skin, dark eyes, short black hair', details: 'a small scar on the chin', expression: 'a calm smile',
    posture: '', kind: 'attitude', splash: d.poses.splash?.[0]?.line ?? 'he stands tall, his face turned to the viewer', faces: Object.fromEntries(MOODS.map((m, i) => [m, d.suggest.faces?.[0]?.[i] ?? 'a calm look'])), ...over,
  };
}
