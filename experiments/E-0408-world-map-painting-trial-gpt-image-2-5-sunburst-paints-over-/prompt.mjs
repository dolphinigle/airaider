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
export function prompt(j, v = 'v1') {
  if (v === 'v4') return promptLabelled(j);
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
