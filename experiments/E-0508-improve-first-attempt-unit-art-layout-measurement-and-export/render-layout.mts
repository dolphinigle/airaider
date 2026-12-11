// Freeze both full prompt arms and check the pre-existing approved arm byte-for-byte.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INSET_LAYOUT, offlinePrompts } from '../../v6/tools/merc-looks/prompts';
import { specFor } from '../../v6/tools/merc-looks/prepare';
import { render as thrallPrompts } from '../../v6/tools/thrall-looks/prepare';

const version = process.argv[2];
const legacyIndex = process.argv[3];
assert(/^layout-v[1-9]\d*$/.test(version ?? '') && legacyIndex, 'Pass layout-vN and the frozen E-0501 render index');
const output = fileURLToPath(new URL(`./raw/${version}/`, import.meta.url));
assert(!existsSync(output), 'Use a fresh version directory');
const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const words = (prompt: string) => prompt.trim().split(/\s+/u).length;
const kinds = ['merc', 'thrall'] as const;
const roles = ['splash', 'sheet'] as const;
type Baseline = {
  kind: (typeof kinds)[number]; id: string; conceptSha256: string; specSha256: string;
  splashSha256: string; sheetSha256: string;
};
const baseline = JSON.parse(readFileSync(legacyIndex!, 'utf8')) as Baseline[];
const results = [];

for (const kind of kinds) {
  const catalog = JSON.parse(readFileSync(new URL(`../../v6/tools/${kind}-looks/looks.json`, import.meta.url), 'utf8'));
  for (const entry of baseline.filter(row => row.kind === kind)) {
    const { id } = entry;
    const look = catalog[id];
    const concept = { id, ...look };
    assert.equal(sha(json(concept)), entry.conceptSha256, `${id} authored concept drifted`);
    const render = (inset: boolean) => {
      if (kind === 'thrall') return thrallPrompts(look, inset);
      const spec = {
        ...specFor(id, look), _offlinePoseDelivery: 'webp-q95-v1',
        ...(inset ? { _offlineArtLayout: INSET_LAYOUT } : {}),
      };
      return { spec, ...offlinePrompts(spec) };
    };
    const previous = render(false);
    const revised = render(true);
    const { _offlineArtLayout, ...sameSpec } = revised.spec;
    assert.equal(_offlineArtLayout, INSET_LAYOUT);
    assert.equal(sha(json(previous.spec)), entry.specSha256, `${id} legacy spec drifted`);
    assert.deepEqual(sameSpec, previous.spec, `${id} revised prompt changed the authored character or pose`);
    assert(revised.splash.split('\n').find(line => line.startsWith('Vignette:'))?.includes(look.vignette));
    assert(!revised.splash.includes('Ink and paint:') && !revised.sheet.includes(look.vignette));
    assert(revised.splash.split('\n').at(-1)?.startsWith('Background: fully transparent'));
    assert.deepEqual(revised.sheet.split('\n').slice(-3), previous.sheet.split('\n').slice(-3));
    assert(revised.sheet.includes('Tuck backswings in') && !revised.sheet.includes('the image edge as its unmarked baseline'));
    const target = resolve(output, kind, id);
    mkdirSync(target, { recursive: true });
    const reference = { kind, id, compact: /^(?:a )?small\b/i.test(look.vignette), posture: revised.spec.posture ?? 'upright' };
    const prompts = Object.fromEntries(roles.map(role => {
      assert.equal(sha(previous[role] + '\n'), entry[`${role}Sha256`], `${id} legacy ${role} prompt drifted`);
      for (const [tag, arm] of [['legacy', previous], ['inset', revised]] as const) {
        writeFileSync(resolve(target, `${tag}-${role}.txt`), arm[role] + '\n');
      }
      return [role, { legacyWords: words(previous[role]), insetWords: words(revised[role]), sha256: sha(revised[role] + '\n') }];
    }));
    results.push({ ...reference, ...prompts });
  }
}

writeFileSync(resolve(output, 'index.json'), json(results));
for (const kind of kinds) {
  const rows = results.filter(row => row.kind === kind);
  const range = (values: number[]) => [Math.min(...values), Math.max(...values)];
  console.log(JSON.stringify({
    kind, rendered: rows.length, compact: rows.filter(row => row.compact).length,
    words: Object.fromEntries(roles.map(role => [role, {
      legacy: range(rows.map(row => row[role]!.legacyWords)), inset: range(rows.map(row => row[role]!.insetWords)),
    }])),
  }));
}
