// E-0450. Render a look's authored ArtSpec into the subscription image tool's two inputs.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSpec } from '../../../v5/src/unitart/build';
import { SHEET_TEMPLATE, sheetPrompt, splashPrompt } from '../../../v5/src/unitart/prompts';

export function offlinePrompts(spec: ArtSpec): { splash: string; sheet: string } {
  return {
    splash: splashPrompt(spec),
    sheet: sheetPrompt(spec)
      .replace('rough layout guide', 'exact layout guide')
      .replace('the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite',
        'same foot placement, chest lifted high, shoulders pulled back, with a visible change in arm and gear silhouette from idle A'),
  };
}

export function writePrompts(spec: ArtSpec, dir: string): void {
  const prompts = offlinePrompts(spec);
  mkdirSync(dir, { recursive: true });
  for (const [part, prompt] of Object.entries(prompts)) {
    writeFileSync(resolve(dir, `${part}-prompt.txt`), prompt + '\n');
    console.log(`${part}: ${prompt.split(/\s+/u).length} words`);
  }
  writeFileSync(resolve(dir, 'spec.json'), JSON.stringify(spec, null, 2) + '\n');
  copyFileSync(fileURLToPath(new URL(`../../../v5/server/unitart/${SHEET_TEMPLATE}`, import.meta.url)), resolve(dir, 'template.png'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , input, dir] = process.argv;
  if (!input || !dir) throw new Error('Usage: tsx prompts.ts spec.json work-dir');
  writePrompts(JSON.parse(readFileSync(input, 'utf8')) as ArtSpec, dir);
}
