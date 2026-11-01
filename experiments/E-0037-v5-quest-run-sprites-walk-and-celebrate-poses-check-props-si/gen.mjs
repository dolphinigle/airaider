// E-0037: hero sheets with walk + celebrate (six figures), check props (2x2), a side-view ground strip.
//   node gen.mjs hero <id> | props | ground      (gpt-image-2, low; prints cost)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const STYLE = `Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights. Vivid saturated colors.`;
const HEROES = {
  wolf: 'a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs), silver-grey fur with a white chest, a confident fanged grin, a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, a curved sabre',
  lion: 'a tall, broad-shouldered lionkin battle mage with a thick golden mane, warm amber fur, a calm proud smile, flowing deep-blue robes with silver trim over a muscular chest, a leather belt with pouches, sandals, a wooden staff topped with a fire crystal',
  archer: 'a lean, athletic young human huntress with a short auburn ponytail, freckles and a sharp grin, a green hooded leather jerkin, bracers, fitted trousers and soft boots, a longbow and a quiver on her back',
  boar: 'a stocky, heavily muscled boarkin knight with dark brown bristly fur, short tusks, a gruff kind face, battered steel plate armor over a padded red tunic, a big round shield and a short mace',
};
const hero = d => `Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a splash portrait plus five in-battle sprites for a side-view auto-battler.
Subject: ${d}. The same character, identical design, drawn six times in a row with wide empty gaps between them:
1 (left, tallest, filling the full image height): splash art, a dynamic action pose toward the viewer, with bright light streaks and sparks.
2: battle sprite, idle, full body in three-quarter view facing right, standing ready.
3: battle sprite, walk, mid-stride walking to the right, one leg forward.
4: battle sprite, attack, striking forward to the right.
5: battle sprite, hurt, flinching back from a blow from the right.
6: battle sprite, celebrate, cheering in victory with the weapon raised high.
Sprites 2 to 6 share one scale and baseline, each about 65% of the image height, with a wide empty margin on every side.
${STYLE} A strong rim light on the splash.
Background: plain flat solid magenta (#FF00FF); the image holds only the six figures and the splash's effects.`;
const PROPS = `Use: four props for a side-view anime auto-battler, where a hero walking right meets an obstacle: a 2x2 grid of four separate panels.
Each panel: one prop, side view, centered on the panel's bottom third, about 60% of the panel height, with a wide empty margin.
Top left: a closed treasure chest, iron-banded wood with a heavy padlock.
Top right: the same chest open, gold coins and a glowing gem spilling out.
Bottom left: a spike trap, rusty iron spikes jutting from a cracked stone floor plate.
Bottom right: an ancient standing rune stone with faintly glowing blue carvings.
${STYLE}
Background: plain flat solid magenta (#FF00FF) in every panel.`;
const GROUND = `Use: a wide side-view background for an anime auto-battler, where heroes walk from left to right along the ground.
Scene: a sunny forest road in a fantasy borderland: a dirt path running straight across the lower third, grass and wildflowers at its edges, tree trunks and bushes behind, soft distant hills and blue sky above. Even daylight, no characters, no text. The left and right edges match so the image can tile horizontally.
Style: bright modern anime background art, clean painted shapes, soft cel shading, vivid saturated colors.`;
const [kind, id] = process.argv.slice(2);
const job = kind === 'hero' ? { prompt: hero(HEROES[id]), size: '1920x640', tag: 'hero-' + id }
  : kind === 'props' ? { prompt: PROPS, size: '1024x1024', tag: 'props' } : { prompt: GROUND, size: '1536x640', tag: 'ground' };
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt: job.prompt, size: job.size, quality: 'low', n: 1 }) });
const j = await r.json();
if (!j.data) { console.error('FAIL', job.tag, r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', job.tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage; console.log('ok', job.tag, job.size, 'out', u.output_tokens, 'cost $' + ((u.input_tokens * 5 + u.output_tokens * 30) / 1e6).toFixed(4));
