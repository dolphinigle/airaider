// D-1214 (docs/design/unit-redraw.md section 4 step 3): the spec check, a port of E-0354's spec-check.mjs for one spec with structured
// errors ({slot, msg}: 'splash', 'face-<mood>', or 'field'), and its fallbacks (no re-roll): a failing splash takes a plain standing line, a
// face the prompt's own (DEFAULT_FACES). Field errors (face, body, gear, clothes) are recorded, not fixed. The sprites' lines have their
// own check (server/unitart/sprites.ts).

import type { ArtSpec } from './build';
import { tidy } from './tidy';
import { MOODS } from './write';

export interface SpecError { slot: string; msg: string }
export interface SpecCheck { errors: SpecError[]; warnings: string[] }
export interface CheckReport { errors_first: SpecError[]; by_slot: Record<string, string[]>; fallback: string[]; errors_after: SpecError[]; warnings: string[] }

const words = (s: string | undefined) => (s ?? '').trim().split(/\s+/).filter(Boolean).length;
const CLING = /\b(skin-?tight|tight|thin|clinging|sheer|silk|silky|form-fitting|painted-on)\b/i;
const GP = /\b(held (high|aloft|up|in)|raised|overhead|aloft|brandish\w*|twirl\w*|whirl\w*|in (one|his|her|each) (hand|paw|fist)|in both hands|in the other|over (his|her) shoulder|fanned|braced|floating above|spraying|spitting|flickers?|prowling|coiling around|swung|streaming)\b/i;
const OFF = /\b(takes? off|shrug\w* off|rolled up|rolls up|set aside (his|her) (hat|coat|cloak))\b/i;
const FOE = /\b(the foe|the enemy|an enemy|(his|her) (opponent|foe|enemy|rival)|the opponent)\b/i;
const HAIR = /\b(chest|body|belly|arm|leg|forearm) hair|\bhairy\b|treasure trail|smooth-chested|hairless/i;
const COVERS = /\b(apron|tabard|flap|sash ends?|loin flap|front panel|faulds|tassets|hakama|kimono|robes?|kilt|skirt|long tunic|sarong|hanging (down )?(over|in front))\b/i;
const HIDES = /\b(tucked|cross(ed|ing) (his )?legs|legs crossed|knee (raised|drawn up|up)|across (his )?(crotch|groin|hips)|in front of (his )?(crotch|groin|hips))\b/i;
const HUMAN_RACES = ['northerner', 'westerner', 'easterner', 'southerner'];
const PHRASE = 'whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape';
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** E-0354 spec-check.mjs on one spec. */
export function specCheck(sp: ArtSpec): SpecCheck {
  const errors: SpecError[] = [], warnings: string[] = [];
  const err = (slot: string, msg: string) => errors.push({ slot, msg });
  const p = sp.poses ?? ({} as ArtSpec['poses']);
  for (const f of ['name', 'body', 'face', 'details', 'clothes', 'gear', 'personality', 'expression', 'persona'] as const) if (!sp[f]?.trim?.()) err('field', `empty ${f}`);
  if (!sp.height_cm) err('field', 'no height_cm');
  // the gear line goes into every cell of the sprite prompt: what is carried, never a pose
  const gp = GP.exec(sp.gear ?? '');
  if (gp) err('field', `gear holds a pose: "${gp[0]}"`);
  const lines: Record<string, string | undefined> = { splash: p.splash };
  if (!p.splash?.trim()) err('splash', 'empty pose splash');
  else { const n = words(p.splash); if (n < 12 || n > 40) warnings.push(`splash ${n} words (target 12-22)`); }
  // a tongue out in one line at most: the first (pose slots in order, then the faces) stays, each later one fails
  const tongues = [...(/\btongue\b/i.test(p.splash ?? '') ? ['splash'] : []), ...MOODS.filter(m => /\btongue\b/i.test(sp.faces?.[m] ?? '')).map(m => `face-${m}`)];
  for (const k of tongues.slice(1)) err(k, `tongue in ${tongues.length} lines (max one pose)`);
  for (const m of Object.keys(sp.faces ?? {})) if (!(MOODS as readonly string[]).includes(m)) err(`face-${m}`, `faces.${m} is not a mood`);
  const kit = sp._kit ?? [];
  // D-1103 point 1040: the singular names it too ("a Thrown Axe" for the kit's "Thrown Axes"; the writer's throw was failed and replaced)
  const named = (noun: string, v: string): boolean => [noun, noun.replace(/es$/i, ''), noun.replace(/s$/i, '')].some(n => n.length > 2 && new RegExp(`\\b${esc(n)}\\b`, 'i').test(v));
  for (const noun of kit) for (const [k, v] of Object.entries(lines)) if (!named(noun, v ?? '')) err(k, `${k} does not place the ${noun}`);
  if (/\bcompanion|familiar|at (his|her) side|on (his|her) (arm|shoulder)\b/i.test(sp.gear ?? '')) warnings.push('gear has a companion but no _companion');
  if (sp.gender === 'man') {
    for (const part of sp.clothes.split(/,|;/)) if (/\b(bulge|full at the front|well filled|filled out)\b/i.test(part) && CLING.test(part)) err('field', `bulge on clinging cloth: "${part.trim()}"`);
    if (/\bbulge\b/i.test(sp.clothes) && /\b(shaped|outline|defined)\b/i.test(sp.clothes)) err('field', 'bulge shaped');
  }
  if (OFF.test(p.splash ?? '')) err('splash', 'splash: a pose changes the clothes');
  const HUMAN = HUMAN_RACES.includes(sp.race), sh = sp._sheet ?? ({} as ArtSpec['_sheet']);
  if (HUMAN) {
    const op = /^(an? [^:,;]+?) face\b/i.exec(sp.face ?? '');
    if (!op) err('field', 'face does not open with "a <people> face" (it becomes the people in the subject line)');
    if (!/\bskin\b/i.test(sp.face ?? '')) err('field', 'face does not name the skin colour');
    if (!/\bskin\b/i.test(sp.body ?? '')) err('field', 'body does not carry the skin colour (from body_note)');
    if (/^an? (desert-dweller|dweller|warrior|fighter|merchant|noble)\b/i.test(op?.[1] ?? '')) warnings.push(`face opener names a role, not a people: "${op![1]}"`);
  }
  for (const [k, v] of Object.entries(lines)) { const f = FOE.exec(v ?? ''); if (f) warnings.push(`${k} names an enemy figure ("${f[0]}"): it can be drawn; say "to the right"`); }
  const allText = [sp.body, sp.face, sp.details, sp.clothes, p.splash].join(' ');
  const hair = HAIR.exec(allText);
  if (HUMAN && sp.gender === 'man' && sp.race !== 'northerner' && hair) err('field', `body hair named on a ${sp.race} man ("${hair[0]}"): leave it to the drawer`);
  if (sp.race === 'northerner' && sp.gender === 'man' && sh.body_hair === 'no' && hair) err('field', 'body_hair no but the spec names body hair');
  if (sp.gender === 'man' && HUMAN) {
    const large = sh.bulge === 'large', front = sp.clothes.replace(/with nothing hanging from it/gi, '');
    if (large && !sp.clothes.includes(PHRASE)) err('field', 'large bulge: clothes lack the fixed phrase word for word');
    if (!large && /\b(bulge|bulges|full at the front|genital|filled out|package)\b/i.test(sp.clothes)) err('field', 'no bulge on this row: clothes carry bulge words');
    const cov = COVERS.exec(front);
    if (large && cov) err('field', `large bulge but something covers the front: "${cov[0]}"`);
    if (large && HIDES.test(p.splash ?? '')) err('splash', 'large bulge: the splash hides the front (tucked or crossed legs, a raised knee, something across the hips)');
  }
  if (!['human', ...HUMAN_RACES, 'elf', 'orc'].includes(sp.race) && /beast/.test(sp.skill?.toLowerCase() ?? '')) err('field', 'beast form on a natural-weapons race');
  return { errors, warnings };
}

/** check.py check: the spec as drawn (failing slots fallen back, tidied again) and the report. */
export function checkSpec(spec: ArtSpec): { spec: ArtSpec; check: CheckReport } {
  const sp = structuredClone(spec), first = specCheck(sp), by: Record<string, string[]> = {};
  for (const e of first.errors) (by[e.slot] ??= []).push(e.msg);
  // D-1103 point 1372 (the designer: "or does it have some stupid "checker" again that defaults when the pose is bad"): a slot falls back only
  // for what breaks a rule (empty, a second tongue, the clothes changed, a weapon raised in a narrow cell, a face that is no mood); what a
  // line leaves out (no feet or stance named, the kit's item not placed) or a line repeated is reported, never replaced: a crawling thrall's
  // poses the player asked for (its lore) had all fallen back to stock standing poses with the kit's item
  const REPORT_ONLY = / does not place the /;
  const fell = Object.keys(by).filter(s => s !== 'field' && by[s]!.some(msg => !REPORT_ONLY.test(msg)));
  for (const s of fell) {
    if (s.startsWith('face-')) delete (sp.faces as Record<string, string>)[s.slice(5)];
    else if (s === 'splash') { // its ideas are other people's pictures (point 2034): a plain line of its own
      const [he, his] = sp.gender === 'woman' ? ['she', 'her'] : ['he', 'his'];
      sp.poses.splash = `${he} stands tall${sp._kit[0] ? ` with the ${sp._kit[0]}` : ''}, ${sp.expression || 'calm and sure'}, ${his} face and eyes on the viewer`;
    }
  }
  const drawn = fell.length ? tidy(sp) : sp;
  const after = fell.length ? specCheck(drawn).errors : first.errors;
  return { spec: drawn, check: { errors_first: first.errors, by_slot: by, fallback: fell, errors_after: after, warnings: first.warnings } };
}
