// Exercise the final output, including the thrall renderer's own pose rows.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OPAQUE_SPLASH } from '../../v5/src/unitart/prompts.ts';
import { specFor } from '../../v6/tools/merc-looks/prepare.ts';
import { INSET_LAYOUT, offlinePrompts } from '../../v6/tools/merc-looks/prompts.ts';
import { render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare.ts';

const read = (path: string) => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const { style, idleB } = read('v5/src/unitart/sprite-prompt.json');
const clean = Object.values(read('v5/src/unitart/illustration-style.json')).join('\n');
for (const kind of ['merc', 'thrall']) {
  let count = 0;
  const lengths: number[] = [];
  const rows = read('v6/tools/' + kind + '-looks/looks.json');
  for (const [id, row] of Object.entries<any>(rows)) {
    if (row.legacyKey || row.designerApproved || (kind === 'thrall' && row.origin !== 'new')) continue;
    const { sheet, splash } = kind === 'thrall' ? render(row, THRALL_GEAR) : offlinePrompts({
      ...specFor(id, row), _offlineSplashDelivery: OPAQUE_SPLASH, _offlineArtLayout: INSET_LAYOUT,
    });
    assert.ok(splash.includes(clean), id);
    assert.ok(sheet.includes('Style: ' + style.proportions + ' ' + style.rendering), id);
    assert.equal(sheet.split(idleB).length, 2, id);
    assert.doesNotMatch(sheet, /heaved up|angle any held gear up|distinct limb positions within each pair/i, id);
    assert.match(sheet.split('\n').at(-1)!, /^Background: .*#FF00FF/, id);
    lengths.push(sheet.trim().split(/\s+/).length);
    count++;
  }
  assert.ok(count);
  console.log(kind, count, 'sheets, words', Math.min(...lengths), Math.max(...lengths));
}
