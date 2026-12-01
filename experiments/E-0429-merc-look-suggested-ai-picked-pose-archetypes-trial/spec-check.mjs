// E-0429: E-0354's spec check, unchanged but for the folder (SPECDIR, default specs/). E-0354 spec check (from E-0213's, plus the human races, the bulge (D-0838) and body hair): node spec-check.mjs [<race>-<gender> ...]   (no args: every specs/*.json, plus the cross-table checks)
// Checks what code can see of E-0206 pose-writer-rules.md in the written specs. ERR fails (exit 1); WARN is for the writer to read.
// Writer-only helper fields (never sent to the model): _kit = the carried items' nouns that must appear in every pose ("maul"),
// _companion = the companion's noun ("wolverine"), named in every pose; _beast = the beast form's noun, named in the wind-up and the attack;
// _flushed = true when the merc's flush never leaves (then every pose and all four faces carry it).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, process.env.SPECDIR || 'specs');
const tables = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
let errs = 0, warns = 0;
const err = (id, m) => { errs++; console.log('ERR ', id, m); };
const warn = (id, m) => { warns++; console.log('WARN', id, m); };
const words = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
const FEET = /\b(feet|foot|knees?|kneel\w*|sit\w*|seated|cross-legged|stance|crouch\w*|squat\w*|legs?|heels?|toes?|paws?|strid\w*|tiptoe\w*|planted|steps?|stepping|lunge\w*|leap\w*|mid-air|springs?|springing|hover\w*|float\w*|curled|lying|perched|boots?|hooves|hips? cocked|weight on|stand\w*|walk\w*)\b/i;
const HIGH = /\b(over (his|her) (shoulder|head)|across (his|her) shoulders|on (his|her) shoulders?|overhead|above (his|her) head|raised high|held high|high above|thrust (up|skyward)|to the sky|skyward)\b/i;
const CLING = /\b(skin-?tight|tight|thin|clinging|sheer|silk|silky|form-fitting|painted-on)\b/i;
const MOODS = ['neutral', 'happy', 'serious', 'shocked'];
const all = {};
for (const t of tables) {
  const specs = JSON.parse(fs.readFileSync(path.join(dir, t + '.json'), 'utf8'));
  for (const [key, sp] of Object.entries(specs)) {
    if (key.startsWith('_')) continue;
    const id = `${t}/${key}`; all[id] = sp; const p = sp.poses || {};
    for (const f of ['name', 'body', 'face', 'details', 'clothes', 'gear', 'personality', 'expression', 'persona']) if (!sp[f]?.trim?.()) err(id, `empty ${f}`);
    if (!sp.height_cm) err(id, 'no height_cm');
    // the gear line goes into every box of the sprite prompt: what is carried, never a pose (E-0213: "held high", "whirling overhead")
    const GP = /\b(held (high|aloft|up|in)|raised|overhead|aloft|brandish\w*|twirl\w*|whirl\w*|in (one|his|her|each) (hand|paw|fist)|in both hands|in the other|over (his|her) shoulder|fanned|braced|floating above|spraying|spitting|flickers?|prowling|coiling around|swung|streaming)\b/i;
    if (GP.test(sp.gear || '')) err(id, `gear holds a pose: "${sp.gear.match(GP)[0]}"`);
    const narrow = { idle: p.idle, windup: p.windup, hurt: p.hurt, victory: p.victory, serious: p.serious, leisure: p.leisure, rest: p.rest?.pose, work: p.work?.pose };
    const lines = { splash: p.splash, ...narrow, attack: p.attack };
    for (const [k, v] of Object.entries(lines)) {
      if (!v?.trim()) { err(id, `empty pose ${k}`); continue; }
      const n = words(v);
      if (n < 12 || n > 40) warn(id, `${k} ${n} words (15-30)`);
    }
    for (const f of ['a', 'b']) { if (!p.rest?.[f]?.trim()) err(id, `empty rest.${f}`); if (!p.work?.[f]?.trim()) err(id, `empty work.${f}`); }
    if (!p.work?.trade?.trim()) err(id, 'empty work.trade');
    for (const [k, v] of Object.entries(narrow)) {
      if (!v) continue;
      if (HIGH.test(v)) err(id, `${k}: raised or shouldered in a narrow box: "${v.match(HIGH)[0]}"`);
      if (!FEET.test(v + ' ' + (k === 'rest' ? p.rest.a + ' ' + p.rest.b : k === 'work' ? p.work.a + ' ' + p.work.b : ''))) err(id, `${k}: no feet or stance named`);
    }
    if (!FEET.test(p.splash || '') && !sp.posture) warn(id, 'splash: no feet or stance named');
    const poseText = Object.values(lines).join(' | ') + ' | ' + [p.rest?.a, p.rest?.b, p.work?.a, p.work?.b].join(' | ');
    const tongue = Object.entries({ ...lines, ...(sp.faces || {}) }).filter(([, v]) => /\btongue\b/i.test(v || '')).length;
    if (tongue > 1) err(id, `tongue in ${tongue} lines (max one pose)`);
    for (const m of Object.keys(sp.faces || {})) if (!MOODS.includes(m)) err(id, `faces.${m} is not a mood`);
    if (sp._flushed) { // an always-flushed merc (the sheet's look never leaves: E-0211's commandant); a blush in the splash only is not
      for (const [k, v] of Object.entries(lines)) if (!/\b(blush\w*|flush\w*|red-cheeked|pink-cheeked|cheeks? (burning |still )?(pink|red))\b/i.test(v || '')) err(id, `expression is flushed but ${k} is not`);
      for (const m of MOODS) if (!/\b(blush\w*|flush\w*|red-cheeked|pink-cheeked|cheeks? (burning |still )?(pink|red))\b/i.test(sp.faces?.[m] || '')) err(id, `expression is flushed but faces.${m} is not`);
    }
    const kit = [].concat(sp._kit || []), comp = sp._companion, beast = sp._beast;
    if (!sp._kit) warn(id, 'no _kit (the carried items to check; [] for none)');
    for (const noun of kit) for (const [k, v] of Object.entries(lines)) if (!new RegExp(`\\b${noun}`, 'i').test(v || '')) err(id, `${k} does not place the ${noun}`);
    if (/\bcompanion|familiar|at (his|her) side|on (his|her) (arm|shoulder)\b/i.test(sp.gear) && !comp) warn(id, 'gear has a companion but no _companion');
    if (comp) for (const [k, v] of Object.entries(lines)) if (!new RegExp(`\\b${comp}`, 'i').test(v || '')) err(id, `${k} does not place the ${comp}`);
    if (sp.transform) {
      if (!beast) err(id, 'transform row without _beast');
      else for (const k of ['windup', 'attack']) if (!new RegExp(`\\b${beast}|\\bbeast`, 'i').test(lines[k] || '')) err(id, `${k} does not show the ${beast}`);
      if (!/\b(two-in-one|behind (him|her)|at (his|her) back|mirror\w*)\b/i.test(p.splash || '')) err(id, 'beast-form splash is not two-in-one (the beast behind)');
    }
    if (sp.gender === 'man') {
      for (const part of sp.clothes.split(/,|;/)) if (/\b(bulge|full at the front|well filled|filled out)\b/i.test(part) && CLING.test(part)) err(id, `bulge on clinging cloth: "${part.trim()}"`);
      if (/\bbulge\b/i.test(sp.clothes) && /\b(shaped|outline|defined)\b/i.test(sp.clothes)) err(id, 'bulge shaped');
      if (/\b(breechclout|loincloth|low-slung|low on (his|the) hips)\b/i.test(sp.clothes) && !/\b(tied|knotted|holds|holding|in place|still (on|fastened|buckled))\b/i.test(p.hurt || '')) warn(id, 'hurt: the belt holding up the low garment is not said to stay tied');
    }
    if (/\b(takes? off|shrug\w* off|rolled up|rolls up|set aside (his|her) (hat|coat|cloak))\b/i.test(poseText)) err(id, 'a pose changes the clothes');
    // E-0354: human races read from the words; the bulge phrase; body hair (Northern men only)
    const HUMAN = ['northerner', 'westerner', 'easterner', 'southerner'].includes(sp.race), sh = sp._sheet || {};
    if (HUMAN) {
      const op = /^(an? [^:,;]+?) face\b/i.exec(sp.face || '');
      if (!op) err(id, 'face does not open with "a <people> face" (it becomes the people in the subject line)');
      if (!/\bskin\b/i.test(sp.face || '')) err(id, 'face does not name the skin colour');
      if (!/\bskin\b/i.test(sp.body || '')) err(id, 'body does not carry the skin colour (from body_note)');
      if (/^an? (desert-dweller|dweller|warrior|fighter|merchant|noble)\b/i.test(op?.[1] || '')) warn(id, `face opener names a role, not a people: "${op[1]}"`);
    }
    for (const [k, v] of Object.entries(lines)) if (/\b(the foe|the enemy|an enemy|(his|her) (opponent|foe|enemy|rival)|the opponent)\b/i.test(v || '')) warn(id, `${k} names an enemy figure ("${v.match(/\b(the foe|the enemy|an enemy|(his|her) (opponent|foe|enemy|rival)|the opponent)\b/i)[0]}"): it can be drawn; say "to the right"`);
    const HAIR = /\b(chest|body|belly|arm|leg|forearm) hair|\bhairy\b|treasure trail|smooth-chested|hairless/i;
    const allText = [sp.body, sp.face, sp.details, sp.clothes, ...Object.values(lines), p.rest?.a, p.rest?.b, p.work?.a, p.work?.b].join(' ');
    if (HUMAN && sp.gender === 'man' && sp.race !== 'northerner' && HAIR.test(allText)) err(id, `body hair named on a ${sp.race} man ("${allText.match(HAIR)[0]}"): leave it to the drawer`);
    if (sp.race === 'northerner' && sp.gender === 'man') {
      if (['standard', 'light'].includes(sh.body_hair) && !/hair|trail|dusting/i.test(sp.body || '')) err(id, `body_hair ${sh.body_hair} but body does not name it`);
      if (sh.body_hair === 'no' && HAIR.test(allText)) err(id, 'body_hair no but the spec names body hair');
    }
    const PHRASE = 'whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape';
    const bulgeRow = sp.gender === 'man' && (HUMAN || sp._bulge_redo);
    if (bulgeRow) {
      const large = sh.bulge === 'large';
      if (large && !sp.clothes.includes(PHRASE)) err(id, 'large bulge: clothes lack the fixed phrase word for word');
      if (!large && /\b(bulge|bulges|full at the front|genital|filled out|package)\b/i.test(sp.clothes)) err(id, 'no bulge on this row: clothes carry bulge words');
      if (large && /\b(apron|tabard|flap|sash ends?|loin flap|front panel|faulds|tassets|hakama|kimono|robes?|kilt|skirt|long tunic|sarong|hanging (down )?(over|in front))\b/i.test(sp.clothes.replace(/with nothing hanging from it/ig, ''))) err(id, `large bulge but something covers the front: "${sp.clothes.replace(/with nothing hanging from it/ig, '').match(/\b(apron|tabard|flap|sash ends?|loin flap|front panel|faulds|tassets|hakama|kimono|robes?|kilt|skirt|long tunic|sarong|hanging (down )?(over|in front))\b/i)[0]}"`);
      if (large && /\b(tucked|cross(ed|ing) (his )?legs|legs crossed|knee (raised|drawn up|up)|across (his )?(crotch|groin|hips)|in front of (his )?(crotch|groin|hips))\b/i.test(p.splash || '')) err(id, 'large bulge: the splash hides the front (tucked or crossed legs, a raised knee, something across the hips)');
    }
    if (!['human', 'northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc'].includes(sp.race) && /beast/.test(sp.skill?.toLowerCase() || '')) err(id, 'beast form on a natural-weapons race');
  }
}
// per-table posture spread (E-0213: the first six tables had 37% cross-legged rests): cross-legged at most 1 in 6 rests and 1 in 8 leisure
for (const t of tables) {
  const rows = Object.entries(all).filter(([id]) => id.startsWith(t + '/')).map(([, sp]) => sp.poses || {});
  const cl = s => /cross-legged/i.test(s || '');
  const r = rows.filter(p => cl(p.rest?.pose)).length, l = rows.filter(p => cl(p.leisure)).length;
  if (r > Math.ceil(rows.length / 6)) warn(t, `${r} cross-legged rests (at most ${Math.ceil(rows.length / 6)})`);
  if (l > Math.ceil(rows.length / 8)) warn(t, `${l} cross-legged leisure poses (at most ${Math.ceil(rows.length / 8)})`);
}
// cross-row checks: the same line twice; splashes that open alike within a table
const seen = new Map(), opens = new Map();
for (const [id, sp] of Object.entries(all)) {
  const p = sp.poses || {};
  for (const [k, v] of Object.entries({ splash: p.splash, idle: p.idle, serious: p.serious, victory: p.victory, leisure: p.leisure, rest: p.rest?.pose, work: p.work?.pose })) {
    const n = (v || '').toLowerCase().replace(/\b(his|her|the|a|an)\b/g, '').replace(/\s+/g, ' ').trim();
    if (!n) continue;
    if (seen.has(n)) err(id, `${k} repeats ${seen.get(n)} word for word`); else seen.set(n, `${id} ${k}`);
  }
  const t = id.split('/')[0], o = t + '|' + (p.splash || '').toLowerCase().split(/\s+/).slice(0, 4).join(' ');
  if (opens.has(o)) warn(id, `splash opens like ${opens.get(o)}: "${o.split('|')[1]}"`); else opens.set(o, id);
}
console.log(`${Object.keys(all).length} specs, ${errs} errors, ${warns} warnings`);
process.exit(errs ? 1 : 0);
