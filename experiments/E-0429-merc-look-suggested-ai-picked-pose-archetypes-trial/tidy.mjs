// E-0429 v76 (the designer: "check if the prompt has any other conraditiond / confusing / misleaidng"): the Luna-written spec fields go into
// prompt-final's sentences mid-line, so a field that starts with a capital article or ends with a full stop breaks them ("with A tall
// adult", "bursts..", "sigh.."). tidy() lower-cases a leading article and drops trailing full stops and semicolons; nothing else changes.
// write.py's build() does the same for specs written from now on.
const clean = s => typeof s !== 'string' ? s : s.trim().replace(/[.;\s]+$/, '').replace(/^(A|An|The)\b/, m => m.toLowerCase());
const lowerFirst = s => typeof s !== 'string' ? s : clean(s).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase());
export function tidy(sp) {
  const t = JSON.parse(JSON.stringify(sp));
  for (const k of ['body', 'face', 'details', 'clothes', 'gear', 'personality']) t[k] = clean(t[k]);
  t.expression = lowerFirst(t.expression);  // the audit: "make him distinctive; Dreamy amusement" (each of these is spliced mid-sentence)
  for (const [k, v] of Object.entries(t.poses)) {
    if (typeof v === 'string') t.poses[k] = lowerFirst(v);  // "facing right, Feet apart"
    else for (const f of ['pose', 'a', 'b']) if (v[f]) v[f] = lowerFirst(v[f]);
  }
  for (const k of Object.keys(t.faces ?? {})) t.faces[k] = lowerFirst(t.faces[k]);
  return t;
}
// v76: tidy, then the contradiction audit's spec fixes (spec-fixes-v76.json, Claude's, each with its reason), field by field
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const FIX = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'spec-fixes-v76.json'), 'utf8'));
export function v76spec(sp, merc) {
  const t = tidy(sp), f = FIX[merc] ?? {};
  for (const [k, v] of Object.entries(f)) {
    if (k.startsWith('_')) continue;
    if (k === 'poses') for (const [pk, pv] of Object.entries(v)) t.poses[pk] = typeof pv === 'string' ? pv : { ...t.poses[pk], ...pv };
    else t[k] = v;
  }
  return t;
}
