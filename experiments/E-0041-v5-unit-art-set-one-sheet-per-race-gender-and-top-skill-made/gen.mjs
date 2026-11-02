// E-0041: four samples for a fixed unit art set (race x gender x top skill), made hot; the D-0319 sheet and prompt from E-0037 run 5.
//   node gen.mjs <wolfkin|human|elf|catfolk>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const HEROES = {
  wolfkin: ['a hot, ruggedly handsome wolfkin mercenary man with a heavily muscled bara build (huge chest, broad shoulders, thick arms and thighs, defined abs), charcoal-black fur with a cream chest, ice-blue eyes, a cocky fanged smirk, a battle harness of leather straps across his bare chest, a fur-trimmed half cape, fitted dark leather pants and heavy boots, a huge two-handed greatsword', 'mining: swinging a pickaxe at a chunk of rock'],
  human: ['a hot, hunky human mercenary man in his late twenties with a chiseled jaw, stubble, swept-back dark hair and a confident smile, a tall muscular athletic build, a fitted sleeveless gambeson open at the collar showing his chest, steel pauldron on one shoulder, leather bracers, fitted trousers and boots, a longsword and a round steel shield', 'smithing: hammering a glowing blade on a small anvil'],
  elf: ['a gorgeous, alluring elf sorceress woman with long silver hair, pointed ears, violet eyes and a sly smile, a slim curvy figure, an elegant fitted midnight-blue gown with a high slit and a bare-shouldered neckline, silver jewelry, thigh-high boots, a crystal staff glowing with frost', 'brewing alchemy: pouring a glowing potion between glass flasks at a small table'],
  catfolk: ['a sexy, athletic catfolk rogue woman with orange-and-cream fur, green eyes, a playful fanged grin, a toned curvy figure, a cropped black leather corset top, a short cape, fitted leather leggings with knife belts, soft boots, twin curved daggers', 'cooking: stirring a steaming pot over a small campfire'],
};
const STYLE = `Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.`;
const sheet = ([who, work]) => `Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a splash portrait plus six in-battle sprites for a side-view auto-battler.
Subject: ${who}. The same character, identical design, drawn seven times.
Layout: the left third of the image holds the splash; the right two thirds hold the six sprites in a grid of 3 columns and 2 rows, one sprite centered in each cell, with wide empty gaps between cells.
Splash (left third, filling its full height): a dynamic action pose toward the viewer, with bright light streaks and sparks.
Top row, left to right: 1 idle, full body in three-quarter view facing right, standing ready; 2 walk, mid-stride walking to the right, one leg forward; 3 attack, striking forward to the right.
Bottom row, left to right: 4 hurt, flinching back from a blow from the right; 5 celebrate, cheering in victory with the weapon raised high; 6 working at their trade, ${work}, side view facing right.
All six sprites share one scale, each standing on its cell's bottom edge, the tallest about 85% of the cell height, every sprite whole inside its own cell.
${STYLE}
Background: plain flat solid magenta (#FF00FF); the image holds only the seven figures, their tools and the splash's effects.`;
const id = process.argv[2];
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt: sheet(HEROES[id]), size: '2048x1024', quality: 'low', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', id, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${id}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', id, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
