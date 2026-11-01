// E-0037 run 5: the mock's four heroes on the D-0319 sheet (splash left, six poses 3x2 at 2048x1024, low); the sixth pose works the hero's best non-battle skill.
//   node gen3.mjs <wolf|lion|archer|boar>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const HEROES = {
  wolf: ['a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs), silver-grey fur with a white chest, a confident fanged grin, a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, a curved sabre', 'smithing: hammering a glowing blade on a small anvil'],
  lion: ['a tall, broad-shouldered lionkin battle mage with a thick golden mane, warm amber fur, a calm proud smile, flowing deep-blue robes with silver trim over a muscular chest, a leather belt with pouches, sandals, a wooden staff topped with a fire crystal', 'studying lore: reading a large glowing tome held open in both hands'],
  archer: ['a lean, athletic young human huntress with a short auburn ponytail, freckles and a sharp grin, a green hooded leather jerkin, bracers, fitted trousers and soft boots, a longbow and a quiver on her back', 'gathering herbs: kneeling to cut wild herbs into a wicker basket with a small sickle'],
  boar: ['a stocky, heavily muscled boarkin knight with dark brown bristly fur, short tusks, a gruff kind face, battered steel plate armor over a padded red tunic, a big round shield and a short mace', 'mining: swinging a pickaxe at a chunk of rock'],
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
fs.writeFileSync(path.join(here, 'raw', `d319-${id}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', id, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
