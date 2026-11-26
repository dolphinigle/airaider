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
export function prompt(j) {
  const used = [...new Set(j.bio)];
  return [
    'Paint this colour layout as a beautiful hand-painted fantasy world map for a video game, seen from high above at a slight angle. Soft painterly brushwork, rich natural colour, the feel of a storybook atlas. The painting fills the whole image, edge to edge.',
    '',
    'Keep the layout: every coloured area becomes that kind of land, in the same place, shape and size. The colours mean:',
    ...used.map(b => '- ' + LAND[b]),
    '',
    'Special places, each marked on the layout. Paint each one where its mark is, in place of the mark:',
    ...j.homes.map(h => `- The red dot in the ${h.where}: ${h.landmark}, small, seen from above.`),
    ...j.regions.map(r => `- Inside the magenta outline in the ${where(j.W, j.H, r.cells)}: ${r.mood}.`),
    '',
    'Small details everywhere: dirt roads linking the settlements, tiny villages and farms, old ruins, lone towers, bridges, a few ships on the sea.',
    '',
    'The finished painting shows only the land, the sea and the places: no text, letters, numbers, labels, borders, grid lines, compass rose, frame, legend, dots or outlines.',
  ].join('\n');
}
if (import.meta.url === 'file://' + process.argv[1]) process.stdout.write(prompt(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))));
