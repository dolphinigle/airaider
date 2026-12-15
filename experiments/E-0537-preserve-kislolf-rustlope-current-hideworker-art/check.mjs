import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
try {
  const page = await browser.newPage();
  await page.route('**/ai/**', route => route.abort());
  await page.route('**/e0537-check', route => route.fulfill({ contentType: 'text/html', body: '<body style="background:#30343c;color:white;font:18px sans-serif"><h1>Wolfkin thrall hideworker</h1></body>' }));
  await page.addInitScript(() => { localStorage['airaider.v5.ai'] = 'off'; });
  await page.goto('http://localhost:5499/e0537-check');
  const receipt = await page.evaluate(async () => {
    const { artBase, mercFace, mercPlay } = await import('/src/web/look.ts');
    const { sharedLookId } = await import('/src/unitart/shared.ts');
    const unit = { traits: [{ kind: 'race', name: 'wolfkin' }, { kind: 'gender', name: 'man' }, { kind: 'style', name: 'Unorthodox', skill: 'Melee' }], skills: { Survival: { star: 5, level: 1, xp: 0 } }, archetypes: ['knight templar'], disposition: 'Menacing', thrall: true, art: 'wolfkin-man/thrall-survival', heightCm: 190 };
    const id = sharedLookId(unit), base = artBase(unit);
    if (id !== 'wolfkin-man/thrall-survival-6' || base !== 'img/units/shared/wolfkin-man/thrall-survival-6') throw Error(JSON.stringify({id,base}));
    const suffixes = ['splash', 'face', 'face-happy', 'face-serious', 'face-shocked', 'idle', 'idle-b', 'walk', 'walk-b', 'rest', 'rest-b', 'work', 'work-b', 'leisure', 'serious', 'celebrate', 'hurt', 'windup', 'attack'];
    const images = [];
    for (const suffix of suffixes) {
      const response = await fetch(`/${base}-${suffix}.webp`);
      if (!response.ok) throw Error(`${suffix}: ${response.status}`);
      const bitmap = await createImageBitmap(await response.blob());
      images.push({ suffix, width: bitmap.width, height: bitmap.height }); bitmap.close();
    }
    const fx = await (await fetch(`/${base}.fx.json`)).json();
    const spec = await (await fetch(`/${base}.spec.json`)).json();
    for (const suffix of ['splash', 'idle', 'attack']) {
      const image = document.createElement('img'); image.src = `/${base}-${suffix}.webp`;
      image.style.height = '320px'; image.style.objectFit = 'contain'; document.body.append(image);
    }
    await Promise.all([...document.images].map(image => image.decode()));
    return { id, base, face: mercFace(unit, 'happy'), walk: mercPlay(unit, 'walk'), images, effects: Object.keys(fx.frames), spec: spec.name };
  });
  assert.equal(receipt.id, 'wolfkin-man/thrall-survival-6');
  assert.equal(receipt.base, 'img/units/shared/wolfkin-man/thrall-survival-6');
  assert.equal(receipt.images.length, 19);
  assert.equal(receipt.spec, 'Wolfkin thrall hideworker');
  await page.screenshot({ path: new URL('./raw/browser.png', import.meta.url).pathname, fullPage: true });
  writeFileSync(new URL('./raw/browser.json', import.meta.url), JSON.stringify(receipt, null, 2) + '\n');
  console.log(`${receipt.id}: production lookup and 19 browser image decodes pass`);
} finally { await browser.close(); }
