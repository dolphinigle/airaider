// E-0408: the painting prompt for a layout JSON (the World Map page's prompt, filled in).   node prompt.mjs layout-1.json
import fs from 'node:fs';
const LAND = {
  sea: 'dark blue is open sea', lake: 'light blue is a lake', tundra: 'white is snowy tundra and ice',
  taiga: 'slate blue-green is snowy pine forest', forest: 'green is deep forest', jungle: 'very dark green is dense jungle',
  plains: 'pale yellow-green is open grassland', riverlands: 'bright green is farmland and meadows with winding rivers',
  hills: 'brown is rolling hills', mountains: 'grey is high rocky mountains', volcanic: 'dark red is a great volcano of black rock and glowing lava',
  marsh: 'olive green is marshland with reeds and pools', waterside: 'pale sand is beaches and coastal dunes',
  savanna: 'yellow-olive is dry savanna with lone acacia trees', desert: 'orange is a sand desert with dunes',
};
function where(W, H, cells) {
  const x = cells.reduce((s, i) => s + i % W, 0) / cells.length / W, y = cells.reduce((s, i) => s + Math.floor(i / W), 0) / cells.length / H;
  const ns = y < .34 ? 'north' : y > .66 ? 'south' : '', ew = x < .34 ? 'west' : x > .66 ? 'east' : '';
  return ns && ew ? ns + '-' + ew : ns || ew || 'centre';
}
// v1: the first prompt. v2: the scale of a whole continent (point 456: "the forest looks tiny"). v3: v2 seen straight down.
const OPEN = {
  v1: 'Paint this colour layout as a beautiful hand-painted fantasy world map for a video game, seen from high above at a slight angle. Soft painterly brushwork, rich natural colour, the feel of a storybook atlas. The painting fills the whole image, edge to edge.',
  v2: 'Paint this colour layout as a beautiful hand-painted fantasy world map for a video game: a whole continent, hundreds of miles across, seen from very high above at a slight angle. Soft painterly brushwork, rich natural colour. The painting fills the whole image, edge to edge.\n\nThe scale is vast. Each forest is a broad unbroken canopy made of countless tiny trees, reading as one deep green mass. Mountains are long ranges of many small peaks. Deserts are wide dune seas, rivers are thin winding lines. Every tree, house and rock is tiny, the size of a few brushstrokes.',
  v3: 'Paint this colour layout as a beautiful hand-painted fantasy world map for a video game: a whole continent, hundreds of miles across, seen from straight above, like a painted satellite view. Soft painterly brushwork, rich natural colour. The painting fills the whole image, edge to edge.\n\nThe scale is vast. Each forest is a broad unbroken canopy made of countless tiny trees, reading as one deep green mass. Mountains are long ranges of many small peaks. Deserts are wide dune seas, rivers are thin winding lines. Every tree, house and rock is tiny, the size of a few brushstrokes.',
};
const DETAIL = {
  v1: 'Small details everywhere: dirt roads linking the settlements, tiny villages and farms, old ruins, lone towers, bridges, a few ships on the sea.',
  v2: 'A few thin roads link the settlements; tiny villages, farms and ruins are dots in the land; a few tiny ships on the sea.',
};
// v4 (round 2, point 456): v2's scale, and the layout carries words: what each area is, written on it.
function promptLabelled(j) {
  const used = [...new Set(j.bio)], seen = new Set(), key = [];
  for (const l of j.labels) if (!seen.has(l.text)) { seen.add(l.text); key.push(`- ${l.text}: ${l.phrase}.`); }
  return [
    OPEN.v2,
    '',
    'The layout is a labelled sketch. Keep it: every coloured area becomes that kind of land, in the same place, shape and size. The colours mean:',
    ...used.map(b => '- ' + LAND[b]),
    '',
    'The words written on the layout say what stands in each area. Paint what each word means right where the word is, blended into the land there. The words are notes for you only.',
    '',
    'The red words mark the great cities, each painted on its red dot, no wider than the dot area:',
    ...j.homes.map(h => `- ${h.label}: ${h.landmark}.`),
    '',
    'The black words mark what fills that part of the land:',
    ...key,
    '',
    DETAIL.v2,
    '',
    'The finished painting shows only the land, the sea and the places: no words, letters, numbers, labels, borders, grid lines, compass rose, frame, legend, dots or outlines.',
  ].join('\n');
}
// v5 (round 3, point 457): every place outlined and named in tiny text on the layout; each city a red circle sized to the city.
function promptPlaces(j) {
  const used = [...new Set(j.bio)];
  return [
    OPEN.v2,
    '',
    'The image you are given is a planning sketch of this map, at the painting\'s own size. Keep it: every coloured area becomes that kind of land, in the same place, shape and size. The colours mean:',
    ...used.map(b => '- ' + LAND[b]),
    '',
    'Thin dark lines divide the land into places, and the tiny black words inside each place name what is there, for example "Ooze swamp", "Barrow woods", "Statue garden" or "Sunken engines". Paint each place as its name says, small, inside its own area and blended into the land around it, so the whole map reads as one natural landscape dotted with these places.',
    '',
    'The red circles are the great cities. Each city fills its circle and no more, so their sizes differ: a small camp has a small circle, a great capital a large one.',
    ...j.homes.map(h => `- ${h.label}: ${h.size}, ${h.landmark}.`),
    '',
    'Everything keeps one scale: a city is far larger than a village or a camp, and a single house or tree is a tiny speck.',
    '',
    'The lines, circles and words are notes for you only. The finished painting shows only the land, the sea and the places: no words, letters, numbers, labels, lines, circles, borders, grid, compass rose, frame or legend.',
  ].join('\n');
}
// v6 (round 5, point 460): v5 on the round 4 input (plain looks), with the scale spelled out as a ladder from specks to cities.
function promptLooks(j) {
  const used = [...new Set(j.bio)];
  return [
    'Paint this planning sketch as a beautiful hand-painted fantasy world map for a video game: a whole continent, hundreds of miles across, seen from very high above at a slight angle. Soft painterly brushwork, rich natural colour. The painting fills the whole image, edge to edge.',
    '',
    'Keep the sketch: every coloured area becomes that kind of land, in the same place, shape and size. The colours mean:',
    ...used.map(b => '- ' + LAND[b]),
    '',
    'Thin dark lines divide the land into places, and the tiny black words inside each place say what is there, for example "spider-infested forest", "frozen vampire ice palace" or "orc war camp". Paint each place as its words say, inside its own area and blended into the land around it, so the whole map reads as one natural landscape dotted with these places.',
    '',
    'The red circles are the great cities. Each city fills its circle and no more:',
    ...j.homes.map(h => `- ${h.label}: ${h.size}, ${h.landmark}.`),
    '',
    'Scale, from smallest to largest. Keep it the same everywhere on the map:',
    '- A single tree, house, rock or tent is a tiny speck, a few brushstrokes. Trees are never drawn large: forests, jungles and savanna are textures of countless tiny trees.',
    '- Each place in an area (a ruin, a camp, a tower, a village, a temple) is a small cluster that covers about a third of its area, with open land around it.',
    '- The great cities are the largest buildings on the map, each filling its red circle; a small camp or village circle stays small.',
    '- Mountain ranges, forests, deserts and lakes are the largest features, spanning many areas.',
    '',
    'The lines, circles and words are notes for you only. The finished painting shows only the land, the sea and the places: no words, letters, numbers, labels, lines, circles, borders, grid, compass rose, frame or legend.',
  ].join('\n');
}
// v7 (round 6, point 461): v6 with a grander scale, so a forest is hundreds of trees wide.
function promptGrand(j) {
  return promptLooks(j)
    .replace('a whole continent, hundreds of miles across, seen from very high above at a slight angle.',
      'a whole continent, a thousand miles across, seen from the edge of the sky at a slight angle, the way a high mountain eagle would never see it: everything is far below and very small.')
    .replace('- A single tree, house, rock or tent is a tiny speck, a few brushstrokes. Trees are never drawn large: forests, jungles and savanna are textures of countless tiny trees.',
      '- A single tree, house, rock or tent is a dot, barely visible. Every forest and jungle is hundreds of trees across, a fine dense texture like moss or velvet, never a few big trees. Savanna trees are scattered dots. Mountains are long ranges of many small peaks, each peak small.')
    .replace('- Each place in an area (a ruin, a camp, a tower, a village, a temple) is a small cluster that covers about a third of its area, with open land around it.',
      '- Each place in an area (a ruin, a camp, a tower, a village, a temple) is a tiny cluster covering about a fifth of its area, with plenty of open land around it, yet still showing what makes it that place.');
}
export function prompt(j, v = 'v1') {
  if (v === 'v4') return promptLabelled(j);
  if (v === 'v7') return promptGrand(j);
  if (v === 'v6') return promptLooks(j);
  if (v === 'v5') return promptPlaces(j);
  const used = [...new Set(j.bio)], big = v !== 'v1';
  return [
    OPEN[v],
    '',
    'Keep the layout: every coloured area becomes that kind of land, in the same place, shape and size. The colours mean:',
    ...used.map(b => '- ' + LAND[b]),
    '',
    'Special places, each marked on the layout. Paint each one where its mark is, in place of the mark:',
    ...j.homes.map(h => `- The red dot in the ${h.where}: ${h.landmark}, ${big ? 'a great city seen from very high, no wider than the dot' : 'small, seen from above'}.`),
    ...j.regions.map(r => `- Inside the magenta outline in the ${where(j.W, j.H, r.cells)}: ${r.mood}.`),
    '',
    big ? DETAIL.v2 : DETAIL.v1,
    '',
    'The finished painting shows only the land, the sea and the places: no text, letters, numbers, labels, borders, grid lines, compass rose, frame, legend, dots or outlines.',
  ].join('\n');
}
if (import.meta.url === 'file://' + process.argv[1]) process.stdout.write(prompt(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))));
