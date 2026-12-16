// Loads a look added by add_played.py the way the game does, in a browser, and decodes its 19 pictures.
//   (in v5/) npx vite --port 5499 --strictPort      then: node v6/tools/merc-looks/check-played.mjs catkin-man/frost-magic-7 [out.json]
import { chromium } from '../../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const [id, out] = process.argv.slice(2);
const look = JSON.parse(readFileSync(new URL('./looks.json', import.meta.url), 'utf8'))[id];
const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
try {
  const page = await browser.newPage();
  await page.route('**/ai/**', route => route.abort());
  await page.route('**/look-check', route => route.fulfill({ contentType: 'text/html', body: '<body></body>' }));
  await page.addInitScript(() => { localStorage['airaider.v5.ai'] = 'off'; });
  await page.goto('http://localhost:5499/look-check');
  for (const archetype of look.archetypes) {
    const receipt = await page.evaluate(async ({ look, archetype }) => {
      const { artBase } = await import('/src/web/look.ts');
      const { sharedLookId } = await import('/src/unitart/shared.ts');
      const race = look.race === 'catkin' ? 'catfolk' : look.race; // the art tables' word
      const unit = { traits: [{ kind: 'race', name: race }, { kind: 'gender', name: look.gender }, { kind: 'style', name: look.style, skill: look.skill }],
        skills: { [look.skill]: { star: 5, level: 1, xp: 0 } }, archetypes: [archetype], heightCm: look.heightCm };
      const id = sharedLookId(unit), base = artBase(unit), images = [];
      if (id !== look.id) return { id, base, images, effects: [], spec: '' };
      for (const suffix of ['splash', 'face', 'face-happy', 'face-serious', 'face-shocked', 'idle', 'idle-b', 'walk', 'walk-b', 'rest', 'rest-b',
        'work', 'work-b', 'leisure', 'serious', 'celebrate', 'hurt', 'windup', 'attack']) {
        const response = await fetch(`/${base}-${suffix}.webp`);
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error(`/${base}-${suffix}.webp: ${response.status} ${response.headers.get('content-type')}`);
        const bitmap = await createImageBitmap(await response.blob());
        images.push({ suffix, width: bitmap.width, height: bitmap.height });
      }
      const [fx, spec] = await Promise.all(['fx', 'spec'].map(async x => (await fetch(`/${base}.${x}.json`)).json()));
      return { id, base, images, effects: Object.keys(fx.frames), spec: spec.name };
    }, { look: { ...look, id }, archetype });
    assert.equal(receipt.id, id); assert.equal(receipt.base, `img/units/shared/${id}`);
    assert.equal(receipt.images.length, 19); assert.equal(receipt.spec, look.name);
    if (out) writeFileSync(out, JSON.stringify(receipt, null, 2) + '\n');
    console.log(`${id}: shown for ${archetype}, 19 pictures decode`);
  }
} finally { await browser.close(); }
