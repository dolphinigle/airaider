// E-0450. Render a look's authored ArtSpec into the subscription image tool's two inputs.
import { constants, copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSpec } from '../../../v5/src/unitart/build';
import { sheetPrompt, splashPrompt } from '../../../v5/src/unitart/prompts';

const OFFLINE_TEMPLATE = fileURLToPath(new URL(
  '../../../experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/t-v76-idle.png', import.meta.url,
));

function linkTemplate(path: string): void {
  if (existsSync(path)) {
    if (!readFileSync(path).equals(readFileSync(OFFLINE_TEMPLATE))) {
      throw new Error('Prepared work has a different template: ' + path);
    }
    return;
  }
  try {
    linkSync(OFFLINE_TEMPLATE, path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error;
    copyFileSync(OFFLINE_TEMPLATE, path, constants.COPYFILE_EXCL);
  }
}

export const kitDescription = (gear: string): string => gear.split(/\. Finish the carried tools/u, 1)[0]!;
export const primaryKit = (gear: string): string => kitDescription(gear).split(/ (?:and|with) /u, 1)[0]!.replace(/^(?:a|an|the) /u, '');

export function offlinePrompts(spec: ArtSpec): { splash: string; sheet: string } {
  return {
    splash: splashPrompt(spec),
    sheet: sheetPrompt({ ...spec, gear: kitDescription(spec.gear) })
      .replace('a rough layout guide', 'an exact layout guide')
      .replace('the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite',
        'a ready stance on the same planted feet: straighten the chest, lift and bend the near forearm toward the shoulder, and angle the familiar gear up within the cell')
      .replace('the arms, hands and tool clearly moved from work A, not just the face',
        'move one arm and the tool to a clearly different position readable at game size, keeping the same equipment')
      .replace('the weapon carried as in idle', 'carrying the same kit low')
      .replace('the weapon carried the same way', 'keeping the same low carry')
      .replace(' The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines.', '')
      .replace('The wind-up and the attack show at most a short burst just leaving the hand or weapon, well inside the cell, like the wide cell\'s stand-in burst; the game adds the big effects later.',
        'Any attack effect is a short burst at the hand or tool, entirely within the cell.'),
  };
}

export function writePrompts(spec: ArtSpec, dir: string): void {
  const prompts = offlinePrompts(spec);
  mkdirSync(dir, { recursive: true });
  linkTemplate(resolve(dir, 'template.png'));
  for (const [part, prompt] of Object.entries(prompts)) {
    writeFileSync(resolve(dir, `${part}-prompt.txt`), prompt + '\n');
    console.log(`${part}: ${prompt.split(/\s+/u).length} words`);
  }
  writeFileSync(resolve(dir, 'spec.json'), JSON.stringify(spec, null, 2) + '\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , input, dir] = process.argv;
  if (!input || !dir) throw new Error('Usage: tsx prompts.ts spec.json work-dir');
  writePrompts(JSON.parse(readFileSync(input, 'utf8')) as ArtSpec, dir);
}
