// Chains' and elixir's art (D-1103 points 1814-1823): two goods icons and two production tiles, a second take of each. Two 2x2 sheets on the
// Codex subscription's image tool (draw.sh). Prompts: E-0541's icon and tile prompts unchanged, only the goods' lines are new.
//   node gen.mjs   writes prompts/<sheet>.txt. draw.sh <sheet> draws raw/<sheet>.png. cut.py cuts into the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const ICON_STYLE = 'Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const G = { Farm: 'brown tilled soil', Pasture: 'green pasture grass with a bit of straw', 'Work Yard': 'trampled brown dirt yard', Smithy: 'dark sooty stone floor',
  'Alchemy Lab': 'purple-grey flagstone floor', Atelier: 'warm wooden plank floor' };

/** Sheets of [good, line]; '#2' marks a second take (samples only). Ids fixed here. */
export const ICONS = {
  'icons-1': [
    ['chains', 'a short heavy chain of four big thick dark iron links, curving in an S, ending in one open round iron shackle.'],
    ['elixir', 'a round-bellied crystal flask with gold bands and a gold star-shaped stopper, full of glowing magenta-pink elixir with one bright swirl of light inside.'],
    ['chains#2', 'a neat round coil of thick dark iron chain with big links, its last link hanging loose in front.'],
    ['elixir#2', 'a tall slim faceted crystal bottle with a gold neck and gold foot, full of glowing magenta-pink elixir, two small golden sparkles beside it.'],
  ],
};
/** [building, file key, line]: a recipe's own picture is "<good>--<inputs>" (look.ts recipeFile). */
export const TILES = {
  'tiles-1': [
    ['Smithy', 'chains', 'an iron anvil with a half-forged glowing orange chain link on it, a long heavy dark iron chain of big links draped across and coiled on the floor, tongs and a hammer beside it, and a pair of finished open iron shackles.'],
    ['Alchemy Lab', 'elixir', 'a brass stand holding a big round crystal flask of glowing magenta-pink elixir with a gold stopper, beside a brown mandrake root shaped like a little grumpy man, a red potion bottle and a clay pot of golden honey with a dipper.'],
    ['Smithy', 'chains#2', 'a wooden rack hung with rows of finished heavy dark iron chains with big links, beside a small glowing coal forge and a stack of grey iron bars.'],
    ['Alchemy Lab', 'elixir#2', 'a copper still dripping glowing magenta-pink elixir into a row of small gold-stoppered crystal bottles, with a sliced brown mandrake root with green leaves and a clay pot of golden honey.'],
  ],
};

const iconPrompt = s => `Use: four separate game icons of trade goods for a fantasy colony-management game. They are shown small (about 32 to 48 px) beside numbers, so each must read at a glance.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${ICONS[s].map(([, l], i) => `Icon ${i + 1}: ${l}`).join('\n')}
${ICON_STYLE}
Background: fully transparent everywhere around and between the icons, with no shadow on it.`;
const tilePrompt = s => `Use: four separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${TILES[s].map(([b, , l], i) => `Panel ${i + 1}: on ${G[b]}: ${l}`).join('\n')}
Farm animals where a panel names them; no people. Each panel keeps a similar scale of detail.
${STYLE}`;

export const SHEETS = { ...Object.fromEntries(Object.keys(ICONS).map(s => [s, [() => iconPrompt(s), true]])), ...Object.fromEntries(Object.keys(TILES).map(s => [s, [() => tilePrompt(s), false]])) };

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [name, [mk]] of Object.entries(SHEETS)) fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), mk());
}
