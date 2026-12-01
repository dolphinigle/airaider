// E-0429 tidy.mjs, whole: the written fields go into the image prompts' sentences mid-line, so a field that starts with a capital
// article or ends with a full stop breaks them ("with A tall adult", "bursts.."). clean() lower-cases a leading article and drops
// trailing full stops and semicolons; lowerFirst() also lower-cases a leading capital (poses, faces and the expression open mid-sentence).

import type { ArtSpec } from './build';

export const clean = (s: string): string => s.trim().replace(/[.;\s]+$/, '').replace(/^(A|An|The)\b/, m => m.toLowerCase());
export const lowerFirst = (s: string): string => clean(s).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase());

/** A tidied copy of a spec. */
export function tidy<S extends Pick<ArtSpec, 'poses' | 'faces'>>(sp: S): S {
  const out = structuredClone(sp), t = out as unknown as Record<string, unknown>;
  for (const k of ['body', 'face', 'details', 'clothes', 'gear', 'personality']) if (typeof t[k] === 'string') t[k] = clean(t[k] as string);
  if (typeof t.expression === 'string') t.expression = lowerFirst(t.expression);
  const poses = t.poses as Record<string, string | Record<string, string>>;
  for (const [k, v] of Object.entries(poses)) {
    if (typeof v === 'string') poses[k] = lowerFirst(v);
    else for (const f of ['pose', 'a', 'b']) if (v[f]) v[f] = lowerFirst(v[f]);
  }
  const faces = (t.faces ?? {}) as Record<string, string>;
  for (const k of Object.keys(faces)) if (typeof faces[k] === 'string') faces[k] = lowerFirst(faces[k]);
  return out;
}
