// D-1214 (docs/design/unit-redraw.md section 4 step 3): the spec check, a port of E-0354's spec-check.mjs for one spec with structured
// errors ({slot, msg}: a pose slot, 'face-<mood>', or 'field'), and E-0429 check.py's fallbacks (no re-roll): a failing pose slot takes
// its first dealt idea's line with the carried noun put in, the splash a plain standing line, the wind-up and a face the template's own lines (prompt-final's WINDUP,
// DEFAULT_FACES). Field errors (face, body, gear, clothes) are recorded, not fixed.

import type { ArtSpec, PoseAB } from './build';
import type { Deal } from './deal';
import { tidy } from './tidy';
import { MOODS, SLOTS } from './write';

export interface SpecError { slot: string; msg: string }
export interface SpecCheck { errors: SpecError[]; warnings: string[] }
export interface CheckReport { errors_first: SpecError[]; by_slot: Record<string, string[]>; fallback: string[]; errors_after: SpecError[]; warnings: string[] }

const words = (s: string | undefined) => (s ?? '').trim().split(/\s+/).filter(Boolean).length;
const FEET = /\b(feet|foot|knees?|kneel\w*|sit\w*|seated|cross-legged|stance|crouch\w*|squat\w*|legs?|heels?|toes?|paws?|strid\w*|tiptoe\w*|planted|steps?|stepping|lunge\w*|leap\w*|mid-air|springs?|springing|hover\w*|float\w*|curled|lying|perched|boots?|hooves|hips? cocked|weight on|stand\w*|walk\w*)\b/i;
const HIGH = /\b(over (his|her) (shoulder|head)|across (his|her) shoulders|on (his|her) shoulders?|overhead|above (his|her) head|raised high|held high|high above|thrust (up|skyward)|to the sky|skyward)\b/i;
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

/** A slot's whole text (a rest or work pose with its two frames). */
const slotText = (sp: ArtSpec, k: string): string => {
  const v = (sp.poses as Record<string, string | PoseAB | undefined>)[k];
  return typeof v === 'string' ? v : v ? [v.pose, v.a, v.b].join(' ') : '';
};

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
  const narrow: Record<string, string | undefined> = { idle: p.idle, windup: p.windup, hurt: p.hurt, victory: p.victory, serious: p.serious, leisure: p.leisure, rest: p.rest?.pose, work: p.work?.pose };
  const lines: Record<string, string | undefined> = { splash: p.splash, ...narrow, attack: p.attack };
  for (const [k, v] of Object.entries(lines)) {
    if (!v?.trim()) { err(k, `empty pose ${k}`); continue; }
    const n = words(v);
    if (n < 12 || n > 40) warnings.push(`${k} ${n} words (target ${k === 'splash' ? '12-22' : '12-18'})`);
  }
  for (const f of ['a', 'b'] as const) { if (!p.rest?.[f]?.trim()) err('rest', `empty rest.${f}`); if (!p.work?.[f]?.trim()) err('work', `empty work.${f}`); }
  if (!p.work?.trade?.trim()) err('work', 'empty work.trade');
  for (const [k, v] of Object.entries(narrow)) {
    if (!v) continue;
    const hi = HIGH.exec(v);
    if (hi) err(k, `${k}: raised or shouldered in a narrow box: "${hi[0]}"`);
    if (!FEET.test(v + ' ' + (k === 'rest' ? `${p.rest.a} ${p.rest.b}` : k === 'work' ? `${p.work.a} ${p.work.b}` : ''))) err(k, `${k}: no feet or stance named`);
  }
  // a tongue out in one line at most: the first (pose slots in order, then the faces) stays, each later one fails
  const tongues = [...SLOTS.filter(k => /\btongue\b/i.test(slotText(sp, k))), ...MOODS.filter(m => /\btongue\b/i.test(sp.faces?.[m] ?? '')).map(m => `face-${m}`)];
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
    if (/\b(breechclout|loincloth|low-slung|low on (his|the) hips)\b/i.test(sp.clothes) && !/\b(tied|knotted|holds|holding|in place|still (on|fastened|buckled))\b/i.test(p.hurt ?? '')) warnings.push('hurt: the belt holding up the low garment is not said to stay tied');
  }
  for (const k of SLOTS) if (OFF.test(slotText(sp, k))) err(k, `${k}: a pose changes the clothes`);
  const HUMAN = HUMAN_RACES.includes(sp.race), sh = sp._sheet ?? ({} as ArtSpec['_sheet']);
  if (HUMAN) {
    const op = /^(an? [^:,;]+?) face\b/i.exec(sp.face ?? '');
    if (!op) err('field', 'face does not open with "a <people> face" (it becomes the people in the subject line)');
    if (!/\bskin\b/i.test(sp.face ?? '')) err('field', 'face does not name the skin colour');
    if (!/\bskin\b/i.test(sp.body ?? '')) err('field', 'body does not carry the skin colour (from body_note)');
    if (/^an? (desert-dweller|dweller|warrior|fighter|merchant|noble)\b/i.test(op?.[1] ?? '')) warnings.push(`face opener names a role, not a people: "${op![1]}"`);
  }
  for (const [k, v] of Object.entries(lines)) { const f = FOE.exec(v ?? ''); if (f) warnings.push(`${k} names an enemy figure ("${f[0]}"): it can be drawn; say "to the right"`); }
  const allText = [sp.body, sp.face, sp.details, sp.clothes, ...Object.values(lines), p.rest?.a, p.rest?.b, p.work?.a, p.work?.b].join(' ');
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
  // the same line twice within the spec
  const seen = new Map<string, string>();
  for (const [k, v] of Object.entries({ splash: p.splash, idle: p.idle, serious: p.serious, victory: p.victory, leisure: p.leisure, rest: p.rest?.pose, work: p.work?.pose })) {
    const n = (v ?? '').toLowerCase().replace(/\b(his|her|the|a|an)\b/g, '').replace(/\s+/g, ' ').trim();
    if (!n) continue;
    if (seen.has(n)) err(k, `${k} repeats ${seen.get(n)} word for word`); else seen.set(n, k);
  }
  return { errors, warnings };
}

/** check.py fallback_line: the slot's first dealt idea, its carried noun put in (a rest or work idea split into its A and B frames). */
export function fallbackLine(slot: string, deal: Deal, kit: string[]): string | PoseAB {
  let a = deal.poses[slot]?.[0]?.line ?? '';
  if (slot === 'hurt') a = a.split(';')[0]!; // the idea ends with both genders' tears; the sheet prompt says this merc's own
  const noun = kit[0];
  if (noun && deal.kit === 'companion') { // D-1103 point 939: the noun is the companion creature, at the boots, never in hand
    a = a.replace(/\bthe companion\b/g, `the ${noun}`);
    if (!a.includes(noun)) a = a.includes('. A:') ? a.replace('. A:', `, the ${noun} at the boots. A:`) : `${a}, the ${noun} at the boots`;
  } else if (noun) {
    a = a.replace(/\bthe (weapon|focus|tool|throwing weapon)\b/g, `the ${noun}`);
    if (!a.includes(noun)) a = a.includes('. A:') ? a.replace('. A:', `, the ${noun} slung on the back. A:`) : `${a}, the ${noun} at the hip`;
  }
  if (slot !== 'rest' && slot !== 'work') return a;
  const m = /(.*?)\s*A:\s*(.*?)\s*\/\s*B:\s*(.*)/s.exec(a);
  const [pose, A, B] = m ? [m[1]!.replace(/[ .]+$/, ''), m[2]!, m[3]!] : [a, 'the start of the motion', 'the end of the motion'];
  return { pose: pose.charAt(0).toLowerCase() + pose.slice(1), a: A.replace(/\.+$/, ''), b: B.replace(/\.+$/, '') };
}

/** check.py check: the spec as drawn (failing slots fallen back, tidied again) and the report. */
export function checkSpec(spec: ArtSpec, deal: Deal): { spec: ArtSpec; check: CheckReport } {
  const sp = structuredClone(spec), first = specCheck(sp), by: Record<string, string[]> = {};
  for (const e of first.errors) (by[e.slot] ??= []).push(e.msg);
  // D-1103 point 1372 (the designer: "or does it have some stupid "checker" again that defaults when the pose is bad"): a slot falls back only
  // for what breaks a rule (empty, a second tongue, the clothes changed, a weapon raised in a narrow cell, a face that is no mood); what a
  // line leaves out (no feet or stance named, the kit's item not placed) or a line repeated is reported, never replaced: a crawling thrall's
  // poses the player asked for (its lore) had all fallen back to stock standing poses with the kit's item
  const REPORT_ONLY = /: no feet or stance named$| does not place the | repeats .* word for word$/;
  const fell = Object.keys(by).filter(s => s !== 'field' && by[s]!.some(msg => !REPORT_ONLY.test(msg)));
  for (const s of fell) {
    if (s === 'windup') delete sp.poses.windup;
    else if (s.startsWith('face-')) delete (sp.faces as Record<string, string>)[s.slice(5)];
    else if (s === 'work') sp.poses.work = { trade: sp.poses.work.trade, ...(fallbackLine('work', deal, sp._kit) as PoseAB) };
    else if (s === 'splash') { // its ideas are other people's pictures (point 2034): a plain line of its own
      const [he, his] = sp.gender === 'woman' ? ['she', 'her'] : ['he', 'his'];
      sp.poses.splash = `${he} stands tall${sp._kit[0] ? ` with the ${sp._kit[0]}` : ''}, ${sp.expression || 'calm and sure'}, ${his} face and eyes on the viewer`;
    } else (sp.poses as Record<string, unknown>)[s] = fallbackLine(s, deal, sp._kit);
  }
  const drawn = fell.length ? tidy(sp) : sp;
  let after = fell.length ? specCheck(drawn).errors : first.errors;
  // a wind-up left out takes the template's own line
  if (fell.includes('windup')) after = after.filter(e => !(e.slot === 'windup' && (e.msg === 'empty pose windup' || e.msg.startsWith('windup does not place'))));
  return { spec: drawn, check: { errors_first: first.errors, by_slot: by, fallback: fell, errors_after: after, warnings: first.warnings } };
}
