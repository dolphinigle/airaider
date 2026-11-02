// E-0041: run 3 = D-0319's prompt verbatim (E-0037 gen3.mjs) with only the subject, the work line and a per-sheet splash pose changed. Four samples for a fixed unit art set (race x gender x top skill), made hot; the D-0319 sheet and prompt from E-0037 run 5.
//   node gen.mjs <wolfkin|human|elf|catfolk>
//   node gen.mjs spec <specs file, e.g. wolfkin-man|foes> <name or skill>   (sampling: one full spec, the same prompt as specs-page.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compose } from './tables.mjs';
import { UNITS, subject } from './units.mjs';
import { sheet as sheetV2, foeSheet } from './prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const HEROES = {
  wolfkin: ['a hot, ruggedly handsome wolfkin mercenary man with a heavily muscled bara build (huge chest, broad shoulders, thick arms and thighs, defined abs), warm golden-tan fur with a cream chest, bright blue eyes, a cocky fanged grin, a battle harness of red leather straps across his bare chest, a short fur-trimmed cape, fitted leather pants and heavy boots, a huge two-handed greatsword', 'mining: swinging a pickaxe at a chunk of rock', 'leaping down from above toward the viewer, greatsword raised overhead for a crushing blow, seen from a low angle'],
  human: ['a hot, hunky human mercenary man in his late twenties with a chiseled jaw, stubble, swept-back dark hair and a confident smile, a tall muscular athletic build, a fitted sleeveless gambeson open at the collar showing his chest, a steel pauldron on one shoulder, leather bracers, fitted trousers and boots, a longsword and a round steel shield', 'smithing: hammering a glowing blade on a small anvil', 'kneeling on one knee with the shield planted beside him, sword resting on his shoulder, looking up at the viewer with a confident smile'],
  elf: ['a gorgeous, alluring elf sorceress woman with long silver hair, pointed ears, violet eyes and a sly smile, a slim curvy figure, an elegant fitted midnight-blue gown with a high slit and a bare-shouldered neckline, silver jewelry, thigh-high boots, a crystal staff glowing with frost', 'brewing alchemy: pouring a glowing potion between glass flasks at a small table', 'turned half away, glancing back over her shoulder at the viewer, one hand trailing a swirl of frost, staff held behind her'],
  catkin: ['a sexy, athletic catkin rogue woman: a human woman with cat ears, human skin and face and no fur, messy orange hair, green eyes, a playful smirk with one small fang, a toned curvy figure, a cropped black leather corset top, a short cape, fitted leather leggings with knife belts, soft boots, twin curved daggers', 'cooking: stirring a steaming pot over a small campfire', 'crouched low like a cat about to pounce, daggers crossed in front of her, seen from the side at ground level'],
};
const STYLE = `Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.`; // D-0319's prompt verbatim (E-0037 gen2.mjs GRIDW / gen3.mjs)
const POSES = { // run 4: each sheet deals one variant per slot, so sheets don't share poses
  wolfkin: ['standing tall with the greatsword resting on his shoulder', 'a huge two-handed overhead chop down to the right', 'knocked off balance, one knee buckling, shielding his face with a raised forearm', 'flexing both arms and roaring with joy'],
  human: ['standing relaxed, sword point down, shield on his arm, chin up', 'a forward thrust behind the raised shield', 'doubled over from a blow to the gut, one hand pressed to his side, wincing', 'laughing with a fist pumped in the air'],
  elf: ['standing with one hand on her hip, staff held loosely at her side', 'thrusting the staff forward, a burst of frost shooting from its tip', 'thrown backward by a blast, hair whipping, one arm flung up to her face', 'twirling in a happy spin, the staff held overhead'],
  catkin: ['standing in a loose, playful stance, one dagger flipped in her hand', 'a fast lunging double slash with both daggers', 'spun half around by the hit, head snapped aside, one eye shut in pain', 'jumping up with both daggers raised, tail swishing'],
};
// designer, 2026-11-02: "kemono (furry)" only for furry units
// run 7 (designer: "ok try that style next"): one concrete era-and-medium reference plus a lighting mood, per OpenAI's guide and community advice, in place of the stack of technique words.
const STYLE2 = `Style: polished 2D character art from a 2020s Japanese mobile gacha RPG: clean anime cel shading, crisp lineart, bright saturated colors, bright even lighting.`;
const STYLE_NOW = process.env.STYLE === '2' ? STYLE2 : STYLE;
const sheet = ([who, work, splash], [idle, attack, hurt, cheer], furry) => `Use: one character's art sheet for a Japanese anime mobile gacha game${furry ? ' with kemono (furry) heroes' : ''}: a splash portrait plus six in-battle sprites for a side-view auto-battler.
Subject: ${who}. The same character, identical design, drawn seven times.
Layout: the left third of the image holds the splash; the right two thirds hold the six sprites in a grid of 3 columns and 2 rows, one sprite centered in each cell, with wide empty gaps between cells.
Splash (left third, filling its full height): ${splash}, with bright light streaks and sparks.
Top row, left to right: 1 idle, full body in three-quarter view facing right, ${idle}; 2 walk, mid-stride walking to the right, one leg forward; 3 attack to the right, ${attack}.
Bottom row, left to right: 4 hurt by a blow from the right, ${hurt}; 5 celebrate, ${cheer}; 6 working at their trade, ${work}, side view facing right.
All six sprites face right, toward the enemy side, and share one scale, each standing on its cell's bottom edge, the tallest about 85% of the cell height, every sprite whole inside its own cell.
${STYLE_NOW}
Background: plain flat solid magenta (#FF00FF); the image holds only the seven figures, their tools and the splash's effects.`;
// run 5: node gen.mjs <race> <man|woman> <skill...> composes from tables.mjs; the old ids (run 1-4) still work.
const [id, gender, ...skillWords] = process.argv.slice(2);
let ARGS, specTag;
if (id === 'spec') { const want = skillWords.join(' ').toLowerCase(), sp = JSON.parse(fs.readFileSync(path.join(here, 'specs', `${gender}.json`), 'utf8')).find(s => s.name.toLowerCase() === want || s.skill.toLowerCase() === want);
  if (!sp) { console.error('no spec', gender, want); process.exit(1); }
  ARGS = null; globalThis.PROMPT = gender === 'foes' ? foeSheet({ who: subject(sp), ...sp.poses }) : sheetV2({ who: subject(sp), furry: sp.furry, posture: sp.posture, race: sp.race, gender: sp.gender, foe: false, ...sp.poses }); specTag = sp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
else if (gender) { const c = compose(id, gender, skillWords.join(' ')); ARGS = [[c.subject, c.work, c.splash], [c.idle, c.attack, c.hurt, c.cheer], !!c.fur]; fs.writeFileSync(path.join(here, 'raw', `${id}-${gender}.json`), JSON.stringify(c, null, 1)); }
else if (UNITS[id]) { const u = UNITS[id]; ARGS = null; globalThis.PROMPT = sheetV2({ who: subject(u), furry: u.furry, ...u.poses }); } // run 8+: prompt.mjs
else ARGS = [HEROES[id], POSES[id], true];
const tag = specTag ? specTag + (process.env.RUN ? '-' + process.env.RUN : '') : (gender ? `${id}-${gender}` : id) + (process.env.RUN ? '-' + process.env.RUN : '');
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt: ARGS ? sheet(...ARGS) : globalThis.PROMPT, size: '2048x1024', quality: process.env.QUALITY || 'low', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', id, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${tag}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', tag, process.env.QUALITY || 'low', 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
