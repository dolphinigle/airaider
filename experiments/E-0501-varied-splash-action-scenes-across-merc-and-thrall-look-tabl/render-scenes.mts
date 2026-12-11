// Render complete draft prompts in a fresh E-0501 raw directory, with no provider.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { specFor } from '../../v6/tools/merc-looks/prepare';
import { offlinePrompts } from '../../v6/tools/merc-looks/prompts';
import { render as thrallPrompts } from '../../v6/tools/thrall-looks/prepare';

const raw = fileURLToPath(new URL('./raw/', import.meta.url));
const version = process.argv[2];
if (!/^render-v[1-9]\d*$/.test(version ?? '')) throw new Error('Choose a fresh render-vN directory.');
const output = resolve(raw, version!);
if (existsSync(output)) throw new Error('Select a fresh raw directory.');
const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const words = (text: string) => text.trim().split(/\s+/u).length;
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const index = [];

for (const kind of ['merc', 'thrall'] as const) {
  const before = read(resolve(raw, 'before-v1', kind + '.json'));
  const catalog = read(fileURLToPath(new URL(`../../v6/tools/${kind}-looks/looks.json`, import.meta.url)));
  const render = kind === 'merc'
    ? (id: string, look: Parameters<typeof specFor>[1]) => {
      const spec = { ...specFor(id, look), _offlinePoseDelivery: 'webp-q95-v1' };
      return { spec, ...offlinePrompts(spec) };
    }
    : (_: string, look: Parameters<typeof thrallPrompts>[0]) => thrallPrompts(look);
  for (const [id, look] of Object.entries(catalog)) {
    const row = look as { vignette?: string; legacyKey?: string; designerApproved?: boolean };
    assert(row.vignette, kind + ' missing authored vignette: ' + id);
    if (row.legacyKey || row.designerApproved) continue;
    const prompts = render(id, look as never);
    const baseline = render(id, before[id]);
    assert.equal(prompts.sheet, baseline.sheet, kind + ' sprite prompt drift: ' + id);
    assert(prompts.splash.includes('Vignette:') && !prompts.splash.includes('Ink and paint:'));
    const vignette = prompts.splash.split('\n').find(line => line.startsWith('Vignette:'));
    assert(vignette?.includes(row.vignette), kind + ' authored vignette missing from its own prompt line: ' + id);
    assert.equal(vignette.includes('Keep the setting compact'), row.vignette.startsWith('a small '), 'Incorrect vignette scale: ' + id);
    assert(!prompts.splash.split('\n').find(line => line.startsWith('Splash:'))?.includes(row.vignette), 'Vignette leaked into pose: ' + id);
    assert(prompts.splash.split('\n').at(-1)?.startsWith('Background: fully transparent'));
    assert(prompts.sheet.split('\n').at(-1)?.startsWith("Background: every cell's background is one plain, flat, pure magenta"));
    const directory = resolve(output, kind, id);
    assert(!relative(output, directory).startsWith('..' + sep));
    mkdirSync(directory, { recursive: true });
    for (const [role, prompt] of [['splash', prompts.splash], ['sheet', prompts.sheet]]) {
      writeFileSync(resolve(directory, role + '-prompt.txt'), prompt + '\n');
    }
    const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
    index.push({ kind, id, changedSplash: prompts.splash !== baseline.splash,
      conceptSha256: digest(json({ id, ...(look as object) })), specSha256: digest(json(prompts.spec)),
      splashWords: words(prompts.splash), sheetWords: words(prompts.sheet),
      splashSha256: digest(prompts.splash + '\n'), sheetSha256: digest(prompts.sheet + '\n') });
  }
}
writeFileSync(resolve(output, 'index.json'), JSON.stringify(index, null, 2) + '\n');
for (const kind of ['merc', 'thrall']) {
  const entries = index.filter(row => row.kind === kind);
  const range = (field: 'splashWords' | 'sheetWords') => {
    const lengths = entries.map(row => row[field]);
    return [Math.min(...lengths), Math.max(...lengths)];
  };
  console.log(JSON.stringify({ kind, rendered: entries.length, splashChanged: entries.filter(row => row.changedSplash).length,
    splashWords: range('splashWords'), sheetWords: range('sheetWords'), sheetTextChanges: 0 }));
}
