// D-1103 points 1044, 1083 (docs/design/unit-redraw.md section 3): every written-look line the splash is drawn from (point 1258: and every
// sprite pose line the sheet is drawn from), as the player sees and
// rewrites it (Merc.lookEdits), and those lines read from and put back on a spec. Light on purpose: the web imports it.

import { LOOK_MAX } from '../engine/index';
import type { LookEdits, LookField, LookKey, PoseKey } from '../engine/types';
import type { ArtSpec, SpriteArt } from './build';

export { LOOK_MAX };

/** prompt-final DEFAULT_FACES: a face the writer left out or that failed the check (the splash prompt draws it). */
export const DEFAULT_FACES = {
  neutral: 'a calm, relaxed resting face, the mouth closed',
  happy: 'a confident, self-assured grin, the chin up',
  serious: 'a hard stare, the brows lowered, the jaw set',
  shocked: 'eyes wide, the mouth open in a gasp, a big sweat drop on the brow, a flush across the cheeks',
};
/** D-1103 point 1401 (a full background since point 1599): the splash's scene when the look names none (an older look): what the splash prompt draws then. */
export const DEFAULT_VIGNETTE = 'where they are (the place the pose names, else a place that fits them), up to the room they are in';
const MOOD_KEYS = ['neutral', 'happy', 'serious', 'shocked'] as const;
const PLAIN_KEYS = ['name', 'body', 'face', 'expression', 'personality', 'details', 'clothes', 'gear', 'vignette', 'animal', 'tail'] as const; // vignette: D-1103 point 1401

/** The look lines in the card's order: each key, its edit field and its label. */
export const LOOK_ROWS: readonly { key: LookKey; field: LookField; label: string }[] = ([
  ['name', 'Concept'], ['body', 'Body'], ['animal', 'Animal'], ['face', 'Face'], ['tail', 'Tail'], ['expression', 'Expression'], ['personality', 'Personality'], ['details', 'Details'],
  ['clothes', 'Clothes'], ['gear', 'Gear'], ['colours', 'Colours'], ['pose', 'Splash pose'], ['vignette', 'Splash scene'],
  ['neutral', 'Calm face'], ['happy', 'Happy face'], ['serious', 'Serious face'], ['shocked', 'Shocked face'],
] as const).map(([key, label]) => ({ key, field: `look${key.charAt(0).toUpperCase()}${key.slice(1)}` as LookField, label }));

/** D-1103 points 1258, 2455: the sprite lines in the sheet's order (v6's, sheetPrompt), each key (also its edit field), its label and its
 *  field in the spec's sprites. */
export const POSE_ROWS: readonly { key: PoseKey; field: PoseKey; label: string; line: keyof SpriteArt }[] = ([
  ['poseIdle', 'Idle', 'idle'], ['poseSad', 'Sad', 'sad'], ['poseLeisure', 'Leisure', 'leisure'], ['poseRest', 'Rest', 'rest'], ['poseSurprised', 'Surprised', 'surprised'], ['poseTorn', 'Torn clothes', 'torn'],
  ['poseAngry', 'Angry', 'angry'], ['poseTalk', 'Talk', 'talk'], ['poseCelebrate', 'Celebrate', 'celebrate'], ['poseWorkA', 'Work A', 'a'], ['poseWorkB', 'Work B', 'b'], ['poseOther', 'Silhouette at work', 'other'],
  ['poseWalk', 'Walk, carrying', 'carry'], ['poseWindup', 'Wind-up', 'windup'], ['poseAttack', 'Attack', 'attack'],
] as const).map(([key, label, line]) => ({ key, field: key, label, line }));

/** The colour scheme as the splash prompt says it: "crimson, bone white and black". */
export const colourText = (cs: ArtSpec['colors'] | undefined): string =>
  (cs ?? []).map(c => (Array.isArray(c) ? c[0] : c)).join(', ').replace(/, ([^,]*)$/, ' and $1');
/** A colours line back to the spec's [name, hex] pairs: split on commas and the last "and"; a name kept keeps its hex. */
export function parseColours(text: string, old: ArtSpec['colors'] | undefined): ArtSpec['colors'] {
  const hex = new Map((old ?? []).filter(Array.isArray).map(([n, h]) => [n.toLowerCase(), h]));
  return text.split(/\s*,\s*|\s+and\s+/i).map(x => x.trim()).filter(Boolean).map(n => [n, hex.get(n.toLowerCase()) ?? ''] as [string, string]);
}

/** Every look line a spec holds, as the splash prompt reads it (a missing face: the default the prompt draws). */
export function lookText(sp: Partial<ArtSpec> | Record<string, unknown> | undefined): LookEdits {
  const s = (sp ?? {}) as Partial<ArtSpec>, out: LookEdits = {};
  for (const k of PLAIN_KEYS) { const v = s[k]; if (typeof v === 'string' && v.trim()) out[k] = v; }
  const c = colourText(s.colors); if (c) out.colours = c;
  if (typeof s.poses?.splash === 'string' && s.poses.splash.trim()) out.pose = s.poses.splash;
  if (s.body || s.poses) for (const m of MOOD_KEYS) out[m] = s.faces?.[m] || DEFAULT_FACES[m];
  if ((s.body || s.poses) && !out.vignette) out.vignette = DEFAULT_VIGNETTE; // point 1401
  return out;
}

/** D-1103 point 1258: every sprite line a spec holds, as the sheet prompt reads it (none on a look drawn before point 2455). */
export function poseText(sp: Partial<ArtSpec> | Record<string, unknown> | undefined): LookEdits {
  const a = ((sp ?? {}) as Partial<ArtSpec>).sprites?.art, out: LookEdits = {};
  for (const r of POSE_ROWS) { const v = a?.[r.line]; if (typeof v === 'string' && v.trim()) out[r.key] = v; }
  return out;
}

/** The player's look lines over a spec, each where the splash prompt reads it (an empty edit leaves the spec's own line); point 1258:
 *  the pose lines where the sheet prompt reads them. */
export function applyLookEdits<T extends Partial<ArtSpec>>(sp: T, e: LookEdits | undefined): T {
  const v = (k: LookKey | PoseKey): string | undefined => (typeof e?.[k] === 'string' && e[k]!.trim() ? e[k]!.trim() : undefined);
  const pe = POSE_ROWS.filter(r => v(r.key));
  if (!e || (!LOOK_ROWS.some(r => v(r.key)) && !pe.length)) return sp;
  const out: Partial<ArtSpec> = { ...sp };
  for (const k of PLAIN_KEYS) { const x = v(k); if (x) out[k] = x; }
  const c = v('colours'); if (c) out.colors = parseColours(c, sp.colors);
  if (v('clothes')) delete out._cover; // D-1103 point 2034: what covers the chest was said of the old clothes
  const own = (['clothes', 'colours', 'personality'] as const).filter(k => v(k)); if (own.length) out._own = [...new Set([...(sp._own ?? []), ...own])]; // clothes stand as typed; the other two are said in the splash only when the player wrote them
  // the splash pose names the expression in its own sentence: a new expression goes into the kept pose too
  const x0 = sp.expression?.trim(), x1 = v('expression'), ps = sp.poses?.splash;
  if (x1 && x0 && ps?.includes(x0)) out.poses = { ...sp.poses, splash: ps.replace(x0, x1) } as ArtSpec['poses'];
  const p = v('pose'); if (p) out.poses = { ...(sp.poses ?? {}), splash: p } as ArtSpec['poses'];
  if (MOOD_KEYS.some(m => v(m))) out.faces = { ...(sp.faces ?? {}), ...Object.fromEntries(MOOD_KEYS.flatMap(m => (v(m) ? [[m, v(m)!]] : []))) };
  if (pe.length) out.sprites = { ...sp.sprites, art: { ...sp.sprites?.art, ...Object.fromEntries(pe.map(r => [r.line, v(r.key)!])) } };
  return out as T;
}
