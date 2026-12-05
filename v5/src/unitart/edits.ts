// D-1103 points 1044, 1083 (docs/design/unit-art.md section 3): every written-look line the splash is drawn from, as the player sees and
// rewrites it (Merc.lookEdits), and those lines read from and put back on a spec. Light on purpose: the web imports it.

import { LOOK_MAX } from '../engine/index';
import type { LookEdits, LookField, LookKey } from '../engine/types';
import type { ArtSpec } from './build';

export { LOOK_MAX };

/** prompt-final DEFAULT_FACES: a face the writer left out or that failed the check (the splash prompt draws it). */
export const DEFAULT_FACES = {
  neutral: 'a calm, relaxed resting face, the mouth closed',
  happy: 'a confident, self-assured grin, the chin up',
  serious: 'a hard stare, the brows lowered, the jaw set',
  shocked: 'eyes wide, the mouth open in a gasp, a big sweat drop on the brow, a flush across the cheeks',
};
const MOOD_KEYS = ['neutral', 'happy', 'serious', 'shocked'] as const;
const PLAIN_KEYS = ['name', 'body', 'face', 'expression', 'personality', 'details', 'clothes', 'gear'] as const;

/** The look lines in the card's order: each key, its edit field and its label. */
export const LOOK_ROWS: readonly { key: LookKey; field: LookField; label: string }[] = ([
  ['name', 'Concept'], ['body', 'Body'], ['face', 'Face'], ['expression', 'Expression'], ['personality', 'Personality'], ['details', 'Details'],
  ['clothes', 'Clothes'], ['gear', 'Gear'], ['colours', 'Colours'], ['pose', 'Splash pose'],
  ['neutral', 'Calm face'], ['happy', 'Happy face'], ['serious', 'Serious face'], ['shocked', 'Shocked face'],
] as const).map(([key, label]) => ({ key, field: `look${key.charAt(0).toUpperCase()}${key.slice(1)}` as LookField, label }));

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
  return out;
}

/** The player's look lines over a spec, each where the splash prompt reads it (an empty edit leaves the spec's own line). */
export function applyLookEdits<T extends Partial<ArtSpec>>(sp: T, e: LookEdits | undefined): T {
  const v = (k: LookKey): string | undefined => (typeof e?.[k] === 'string' && e[k]!.trim() ? e[k]!.trim() : undefined);
  if (!e || !LOOK_ROWS.some(r => v(r.key))) return sp;
  const out: Partial<ArtSpec> = { ...sp };
  for (const k of PLAIN_KEYS) { const x = v(k); if (x) out[k] = x; }
  const c = v('colours'); if (c) out.colors = parseColours(c, sp.colors);
  const p = v('pose'); if (p) out.poses = { ...(sp.poses ?? {}), splash: p } as ArtSpec['poses'];
  if (MOOD_KEYS.some(m => v(m))) out.faces = { ...(sp.faces ?? {}), ...Object.fromEntries(MOOD_KEYS.flatMap(m => (v(m) ? [[m, v(m)!]] : []))) };
  return out as T;
}
