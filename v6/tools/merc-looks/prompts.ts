// Render offline art with the live splash and sprite styles (E-0483).
import { constants, copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSpec } from '../../../v5/src/unitart/build';
import { sheetPrompt, splashPrompt } from '../../../v5/src/unitart/prompts';
import { sheetPrompt as archivedSheetPrompt, splashPrompt as archivedSplashPrompt } from './offline-v5-prompts';

const OFFLINE_TEMPLATE = fileURLToPath(new URL(
  '../../../experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/t-v76-idle-mag.png', import.meta.url,
));

const ARCHIVED_TEMPLATE = fileURLToPath(new URL(
  '../../../experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/t-v76-idle.png', import.meta.url,
));

function linkTemplate(path: string, template: string): void {
  if (existsSync(path)) {
    if (!readFileSync(path).equals(readFileSync(template))) {
      throw new Error('Prepared work has a different template: ' + path);
    }
    return;
  }
  try {
    linkSync(template, path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error;
    copyFileSync(template, path, constants.COPYFILE_EXCL);
  }
}

export const kitDescription = (gear: string): string => gear.split(/\. Finish the carried tools/u, 1)[0]!;
export const primaryKit = (gear: string): string => kitDescription(gear).split(/ (?:and|with) /u, 1)[0]!.replace(/^(?:a|an|the) /u, '');

export const CONCISE_SHEET_STYLE = 'e0450-concise-sheet-v1';
export type OfflinePromptSpec = ArtSpec & { _offlineSheetStyle?: typeof CONCISE_SHEET_STYLE };

function conciseSheet(spec: ArtSpec, ink: string): string {
  const pose = spec.poses;
  const kit = kitDescription(spec.gear);
  const tool = primaryKit(kit);
  const object = kit.split(' and ', 2)[1] ?? 'the ' + tool;
  const active = (action: string) => action
    .replace(/the weapon hand/gi, 'the hand holding the ' + tool)
    .replace(/\bthe small object from the kit\b/gi, object)
    .replace(/\bthe sample or tool\b/gi, 'the ' + tool)
    .replace(/\bthe (?:work kit|outdoor kit|ranged weapon|striking tool|training gear|working utensil|working tool|signal gear|tool|kit)\b/gi, 'the ' + tool)
    .replace(/\bthe fragile kit\b/gi, 'the ' + tool)
    .replace(/\bits head or blade beside the face\b/gi, 'the working end beside the face')
    .replace(/[.;\s]+$/, '');
  const hurt = spec.gender === 'woman'
    ? 'Tear sleeves, loose layers or cloth below the knee in hurt. The bust and waist-to-knee layers stay whole and opaque.'
    : 'Only in hurt, tear open the top to show the adult chest or fray outer straps. Keep the lower garment fastened and opaque from waist to mid-thigh.';
  const tail = /\btail\b/i.test(spec.body) ? ' Keep the tail outside clothing.' : '';
  const skin = spec.furry === 'scales' ? ' Show scales on exposed limbs and chest.' : spec.furry === true ? ' Show fur on exposed limbs and chest.' : '';
  return [
    'Draw one 1280 × 1008 sheet of 14 full-body anime game sprites. Input 1 is the exact cyan layout and adult stand-in poses. Replace its figures at their size and ground line. Input 2 gives the approved splash and faces. Copy that attractive adult’s face, build, outfit, colors and gear throughout.' + tail + skin,
    'Keep the thin cyan separators only between cells. Use five cells across each of the first two rows, then three narrow cells and one double-width cell. Keep every silhouette clear of the cyan and outer edges except where the feet, seat or grounded prop meet the baseline. Cyan never joins along the outer edge.',
    'Keep the standing head-to-heel scale fixed. Walking changes the legs, not the body size. Sitting and crouching lower the pose at that same scale. Keep each pair centered on the same body anchor. Use compact adult proportions, about 3.5 heads tall, and sharp full-size lineart.',
    'Equipment: ' + kit + '. Show the ' + tool + ' with a clear silhouette in both work poses and whenever the action uses it. Put it in the working hand or visibly braced for the task. Keep its shape and color consistent through each pair.',
    'Top row, left to right:',
    '1 Idle A. Face right in three-quarter view. ' + active(pose.idle) + '.',
    '2 Idle B. Same planted feet. Raise the near forearm toward the shoulder and angle the ' + tool + ' up, chest upright, like the second stand-in.',
    '3 Leisure. ' + active(pose.leisure) + '.',
    '4 Rest A. ' + active(pose.rest.pose) + ', ' + active(pose.rest.a) + '.',
    '5 Rest B. Same rest position, ' + active(pose.rest.b) + '.',
    'Middle row, left to right:',
    '6 Serious. ' + active(pose.serious) + '.',
    '7 Hurt. ' + active(pose.hurt) + '. ' + hurt,
    '8 Victory. ' + active(pose.victory) + '.',
    '9 Work A. ' + active(pose.work.pose) + ', ' + active(pose.work.a) + '.',
    '10 Work B. The same ' + tool + ' and task, with a visibly different arm and tool position. ' + active(pose.work.b) + '.',
    'Bottom row, left to right:',
    '11 Walk A. Stride right, near heel ahead and far toe behind. Carry the ' + tool + ' low.',
    '12 Walk B. Pass right, weight on the straight far leg and near knee lifted. Keep the same low carry.',
    '13 Wind-up. ' + active(pose.windup ?? 'Draw the striking arm back') + '.',
    '14 Attack. Anchor at the left of the wide cell. ' + active(pose.attack) + '. Small effects end close to the striking hand or implement.',
    'All other poses keep the outfit opaque and intact. Draw one figure per cell with their named gear plus at most one task prop, such as food in a pan. Use abstract marks for lettering.',
    ink,
    'Background: fully transparent in every cell; retain only the figures, their gear, short effects and the internal cyan separators.',
  ].join('\n');
}

export function offlinePrompts(spec: OfflinePromptSpec): { splash: string; sheet: string } {
  // The explicit E-0450 comparison arm remains reproducible as an archival preview.
  if (spec._offlineSheetStyle === CONCISE_SHEET_STYLE) {
    const draft = archivedSheetPrompt({ ...spec, gear: kitDescription(spec.gear) });
    const ink = draft.split('\n').find(line => line.startsWith('Ink and paint:'));
    if (!ink) throw new Error('Missing archived ink instruction');
    return { splash: archivedSplashPrompt(spec), sheet: conciseSheet(spec, ink) };
  }

  return {
    splash: splashPrompt(spec).replace('; carrying empty hands', '; hands empty'),
    sheet: sheetPrompt({ ...spec, gear: kitDescription(spec.gear) })
      .replace('; carrying empty hands', '; hands empty')
      .replace('the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it',
        'the exact full-size 1280 by 1008 sprite layout: draw the sprites at the size and position of the stand-ins')
      .replace('the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite',
        'a ready stance on the same planted feet: straighten the chest, lift and bend the near forearm toward the shoulder, and angle any held gear up within the cell')
      .replace('the weapon carried as in idle', 'keeping hands and any carried kit low')
      .replace('the weapon carried the same way', 'keeping the same low carry'),
  };
}

export function writePrompts(spec: OfflinePromptSpec, dir: string): void {
  const prompts = offlinePrompts(spec);
  mkdirSync(dir, { recursive: true });
  linkTemplate(resolve(dir, 'template.png'), spec._offlineSheetStyle ? ARCHIVED_TEMPLATE : OFFLINE_TEMPLATE);
  for (const [part, prompt] of Object.entries(prompts)) {
    writeFileSync(resolve(dir, `${part}-prompt.txt`), prompt + '\n');
    console.log(`${part}: ${prompt.split(/\s+/u).length} words`);
  }
  writeFileSync(resolve(dir, 'spec.json'), JSON.stringify(spec, null, 2) + '\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , input, dir] = process.argv;
  if (!input || !dir) throw new Error('Usage: tsx prompts.ts spec.json work-dir');
  writePrompts(JSON.parse(readFileSync(input, 'utf8')) as OfflinePromptSpec, dir);
}
