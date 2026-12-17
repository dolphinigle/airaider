// Render offline art with the live splash and sprite styles (E-0483).
import { eventFinish } from './event-finish.mjs';
import { directSplash } from './splash-composition.mjs';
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

/** Keep the illustrated equipment in sprite poses as solid props. The stage draws their effects. */
export const spriteKitText = (text: string): string => text
  .replace(/burning-edged/gi, 'ember-red-edged')
  .replace(/ wreathed in shadow/gi, ' with a dark finish')
  .replace(/jar of crackling lightning/gi, 'sealed lightning jar')
  .replace(/cauldron bubbling(?: with colours)?/gi, 'cauldron with colored enamel')
  .replace(/glowing lily staff/gi, 'lily-headed staff')
  .replace(/with a floating stone/gi, 'with its solid stone resting at the staff head')
  .replace(/and a brass dial box/gi, 'and a brass dial box clipped to the belt');

export function kitMotion(kit: string): 'blowpipe' | 'tube' | 'slingstaff' | 'sling' | 'bolas' | 'worn' | 'floating' | undefined {
  if (/\bblowpipe\b/i.test(kit)) return 'blowpipe';
  if (/\bshoulder tube\b/i.test(kit)) return 'tube';
  if (/\bslingstaff\b/i.test(kit)) return 'slingstaff';
  if (/\bbolas\b/i.test(kit)) return 'bolas';
  if (/\bsling$/i.test(kit)) return 'sling';
  if (/\bgauntlets?\b|\bspools?\b.*\bfingers?\b/i.test(kit)) return 'worn';
  if (/\bfloating\b/i.test(kit)) return 'floating';
}

export type SplashScene = {
  plan?: string;
  kind?: 'quiet' | 'work' | 'combat';
  phase?: string;
  posture?: ArtSpec['posture'];
};

export const CONCISE_SHEET_STYLE = 'e0450-concise-sheet-v1';
export const INSET_LAYOUT = 'inset-layout-v1';
export type OfflinePromptSpec = ArtSpec & {
  _offlineSheetStyle?: typeof CONCISE_SHEET_STYLE;
  _offlineArtLayout?: typeof INSET_LAYOUT;
  _offlineSplashPlan?: string;
};

const INSET_TEMPLATE = fileURLToPath(new URL('./t-inset-mag.png', import.meta.url));

export function layoutTemplate(spec: OfflinePromptSpec): string {
  return spec._offlineArtLayout === INSET_LAYOUT ? INSET_TEMPLATE
    : spec._offlineSheetStyle ? ARCHIVED_TEMPLATE : OFFLINE_TEMPLATE;
}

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

export function offlinePrompts(spec: OfflinePromptSpec, equipment?: { splash: string; sheet: string }, finish: 'event' | 'legacy' = 'event'): { splash: string; sheet: string } {
  // The explicit E-0450 comparison arm remains reproducible as an archival preview.
  if (spec._offlineSheetStyle === CONCISE_SHEET_STYLE) {
    const draft = archivedSheetPrompt({ ...spec, gear: kitDescription(spec.gear) });
    const ink = draft.split('\n').find(line => line.startsWith('Ink and paint:'));
    if (!ink) throw new Error('Missing archived ink instruction');
    return { splash: archivedSplashPrompt(spec), sheet: conciseSheet(spec, ink) };
  }

  const gear = spriteKitText(kitDescription(spec.gear));
  const motion = kitMotion(primaryKit(spec.gear));
  const carry = motion === 'worn' ? 'wearing' : motion === 'floating' ? 'accompanied by' : 'carrying';
  const inset = spec._offlineArtLayout === INSET_LAYOUT;
  const base = splashPrompt(spec, inset, equipment?.splash).replace('; carrying empty hands', '; hands empty');
  const staged = spec._offlineSplashPlan ? directSplash({ splashScene: { plan: spec._offlineSplashPlan } }, base) : base;
  const splash = finish === 'event' && spec._offlineSplashDelivery === 'opaque-panel-v1'
    ? eventFinish(staged, 'opaque') : staged;
  return {
    splash: motion === 'worn' ? splash.replace(`; carrying ${spec.gear}`, `; wearing ${spec.gear}`) : splash,
    sheet: sheetPrompt({ ...spec, gear }, inset, equipment?.sheet)
      .replace('; carrying empty hands', '; hands empty')
      .replace(`; carrying ${gear}`, `; ${carry} ${gear}`)
      // The shared sheet formatter turns layout boxes into cells. Preserve actual props.
      .replace(/\b(music|dial) cell\b/g, '$1 box')
      .replace('the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it',
        'the full-size 1280 by 1008 layout: draw the sprites at the stand-ins’ scale')
      .replace("Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cell, how far the attack reaches (its burst shape only marks that reach): replace it with the character in that cell's pose, and leave no stand-in and no burst.",
        'The stand-ins mark scale and ground position. The wide-cell burst guides aim and placement. Draw the character at the reach of its pose and leave the guides out.')
      .replace('Each A and B pair, and the wind-up with the attack, are animation frames: the same character at the same size, the body in the same spot inside its cell (in the wide cell, at its left), only the pose changing. The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines. In the wide cell the attacker stands in the left half and strikes to the right. The wind-up and the attack are shown by the pose and the weapon alone, well inside the cell.',
        'Keep one scale and a common ground anchor, with natural rise, lean and foot travel around it. The walk alternates step and passing with distinct leg outlines. In the wide cell the attacker is positioned in the left half and aims or strikes right.')
      .replace('The feet, the seat when sitting, and anything set on the ground rest on the cell\'s bottom edge; everything else stays inside its cell, clear of every line and every image edge. In the bottom row the cell\'s bottom edge is the image\'s bottom edge: the feet stand on it and no line is drawn there.',
        'Ground the supporting feet, knees, seat or objects on the cell baseline. Lifted feet stay clear. Keep other parts inside the separators. The bottom row uses the image edge as its unmarked baseline.')
      .replace('the same work with the same tool, object and carried items, at the other end of its motion (the arms, hands and tool clearly moved from work A, not just the face)',
        'the other end of the same task with the same gear and materials (the acting limb or tool visibly moves, supported gear stays steady)')
      .replace('The leisure, rest and work cells show only the character, what they hold and at most one small object: the game places them on a building tile that brings the furniture and the room.',
        'Keep named equipment and materials as worn, held, stowed, leaning or grounded as the pose requires, including worn pouches. Leisure, rest and work may add one small optional prop.')
      .replace('Effects: every cell shows only the character and what it holds.',
        'Effects: every cell shows the character with their named gear and materials.')
      .replace('the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite',
        'a ready stance on the same planted feet: straighten the chest, lift and bend the near forearm toward the shoulder, and angle any held gear up within the cell')
      .replace('the weapon carried as in idle', 'keeping hands and any carried kit low')
      .replace('the weapon carried the same way', 'keeping the same low carry'),
  };
}

export function writePrompts(spec: OfflinePromptSpec, dir: string): void {
  const prompts = offlinePrompts(spec);
  mkdirSync(dir, { recursive: true });
  linkTemplate(resolve(dir, 'template.png'), layoutTemplate(spec));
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
