import { directSplash as retainedSplash } from '../merc-looks/splash-direction.mjs';
import { directSplash } from '../merc-looks/splash-composition.mjs';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sprite from '../../../v5/src/unitart/sprite-prompt.json';
import type { ArtSpec } from '../../../v5/src/unitart/build';
import { FULL_SPLASH_BACKGROUND, noBulge, OPAQUE_SPLASH } from '../../../v5/src/unitart/prompts';
import { INSET_LAYOUT, kitDescription, layoutTemplate, offlinePrompts, primaryKit, spriteKitText, type OfflinePromptSpec, type SplashScene } from '../merc-looks/prompts';

const ROWS = [
  ['idle', 'idle-b', 'leisure', 'rest', 'rest-b'],
  ['serious', 'hurt', 'celebrate', 'work', 'work-b'],
  ['walk', 'walk-b', 'windup', 'attack'],
] as const;
const ROLES = ROWS.flat();
type Role = (typeof ROLES)[number];
const LABELS: Record<Role, string> = {
  idle: 'Idle A', 'idle-b': 'Idle B', leisure: 'Leisure', rest: 'Rest A', 'rest-b': 'Rest B',
  serious: 'Serious', hurt: 'Hurt', celebrate: 'Victory', work: 'Work A', 'work-b': 'Work B',
  walk: 'Walk A rightward', 'walk-b': 'Walk B rightward', windup: 'Attack wind-up', attack: 'Wide attack rightward',
};
type Look = {
  name: string;
  race: string;
  gender: 'man' | 'woman';
  skill: string;
  origin: 'stock' | 'new';
  legacyKey: string | null;
  spec: Omit<ArtSpec, 'poses'>;
  splash: string;
  splashScene?: SplashScene;
  vignette?: string;
  workTrade: string;
  poses: Record<Role, string>;
  restraint: {
    weight: 'none' | 'light' | 'middle' | 'heavy';
    signature: string;
    worn: string;
    cue?: string;
    ankles?: boolean;
    ball?: boolean;
  };
};

const ASSETS = ['spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png'] as const;
const MANIFEST = 'prepared.json';
const digest = (value: Buffer | string) => createHash('sha256').update(value).digest('hex');
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const phrase = (value: string) => value.trim().replace(/[.;]+$/, '');
const words = (value: string) => value.trim().split(/\s+/u).length;
export const THRALL_GEAR = 'thrall-gear-v1';
type Profile = boolean | typeof THRALL_GEAR;
const rendererVersion = (profile: Profile) => profile === THRALL_GEAR ? THRALL_GEAR : profile ? INSET_LAYOUT : 'thrall-art-v2';

function workClothes(clothes: string): string {
  const text = phrase(clothes);
  return /\b(torn|tattered|ragged|frayed|shredded|scorched|slashed)\b/i.test(text) ? text : `ragged work clothes: ${text}`;
}

function equipmentFor(look: Look, sheet: boolean): string {
  const clothes = workClothes(look.spec.clothes);
  const gear = phrase(sheet ? spriteKitText(kitDescription(look.spec.gear)) : look.spec.gear);
  const worn = phrase(look.restraint.worn);
  const visibility = sheet ? 'Draw each worn piece clearly in every cell.' : 'Draw each worn piece clearly on the full figure.';
  const work = sheet ? 'Show the working tools clearly in Work A and Work B.' : 'Show the tool used by the full-body pose clearly.';
  return [
    `Outfit: ${sheet ? noBulge(clothes) : clothes}.`,
    worn ? `Restraints: ${worn}. ${visibility}` : 'Restraints: unbound.',
    `${sheet ? 'Carried kit' : 'Kit'}: ${gear}. ${work}`,
  ].join('\n');
}

function restraintInCell(restraint: Look['restraint']) {
  if (restraint.weight === 'none') return 'Unbound';
  if (restraint.weight === 'light') return restraint.signature;
  if (restraint.weight === 'middle') return 'Collar and separate wrist manacles';
  return ['Collar', 'wrist manacles', restraint.signature,
    ...(restraint.ankles ? ['linked ankle fetters'] : []), ...(restraint.ball ? ['grounded iron ball'] : []),
  ].join(', ');
}

function specFor(look: Look) {
  const { spec, poses, restraint } = look;
  for (const [a, b] of [['rest', 'rest-b'], ['work', 'work-b'], ['walk', 'walk-b'], ['windup', 'attack']] as const) {
    if (phrase(poses[a]) === phrase(poses[b])) throw new Error(`${look.name}: repeated ${a} and ${b}`);
  }
  const worn = phrase(restraint.worn);
  const ragged = workClothes(spec.clothes);
  const body = spec.body.replace(/^(.+?) adult (man|woman)(?: with |(?=,|$))/i,
    (_, shape: string) => `an adult ${look.gender}'s ${shape} build, `).replace(/,\s*,\s*/g, ', ');
  const personality = [...new Set(spec.personality.split(/\s*;\s*/).map(phrase))];
  return {
    ...spec,
    body,
    ...(look.splashScene?.posture ? { posture: look.splashScene.posture } : {}),
    ...(look.vignette?.trim() ? { vignette: look.vignette.trim() } : {}),
    details: phrase(spec.details),
    persona: personality.includes(phrase(spec.persona)) ? '' : spec.persona,
    personality: personality.join('; '),
    clothes: worn ? `${ragged}; wearing ${worn}` : `${ragged}; unbound`,
    poses: {
      splash: phrase(look.splash), idle: poses.idle, walk: poses.walk, windup: poses.windup,
      attack: poses.attack, hurt: poses.hurt, victory: poses.celebrate, serious: poses.serious, leisure: poses.leisure,
      rest: { pose: '', a: poses.rest, b: poses['rest-b'] },
      work: { trade: look.workTrade, pose: '', a: poses.work, b: poses['work-b'] },
    },
    _offlinePoseDelivery: 'webp-q95-v1' as const,
  } satisfies ArtSpec & { _offlinePoseDelivery: string };
}

function removeSharedRestraint(text: string, restraint: Look['restraint']) {
  const short = text.replace(/, keeping the ankles close enough for the short ankle chain$/i, '');
  return restraint.cue ? phrase(short.replace(`; ${restraint.cue}`, '')) : phrase(short);
}

function kinSkin(look: Look) {
  if (look.gender !== 'woman') return '';
  if (look.race === 'dragonkin') {
    return 'Her face, torso and limbs have human skin. Keep the named horns and scales on her tail.';
  }
  if (look.race === 'wolfkin' || look.race === 'catkin') {
    return 'Her face, torso and limbs have human skin. Keep her named ears and furry tail.';
  }
  return '';
}

// Old experiments replay the alpha-portrait prompt that was issued at the time.
export function renderBeforeEventFinish(look: Look, profile: Profile = false, fullSplash = look.origin === 'new') {
  return render(look, profile, fullSplash, 'legacy');
}

export function render(look: Look, profile: Profile = false, fullSplash = look.origin === 'new', finish: 'event' | 'legacy' = 'event') {
  const explicitGear = profile === THRALL_GEAR;
  const spec: OfflinePromptSpec & ReturnType<typeof specFor> & { _offlineThrallPrompt?: typeof THRALL_GEAR } = {
    ...specFor(look), ...(profile ? { _offlineArtLayout: INSET_LAYOUT } : {}),
    ...(explicitGear ? { _offlineThrallPrompt: THRALL_GEAR } : {}),
    ...(fullSplash ? { _offlineSplashDelivery: OPAQUE_SPLASH } : {}),
  };
  const live = offlinePrompts(spec, explicitGear ? { splash: equipmentFor(look, false), sheet: equipmentFor(look, true) } : undefined, finish);
  // Heavy sets keep their per-cell parts under D-0913.
  const cue = !explicitGear || look.restraint.weight === 'heavy' ? restraintInCell(look.restraint) : '';
  const implement = explicitGear ? spriteKitText(primaryKit(look.spec.gear)) : '';
  const skin = kinSkin(look);
  const prefixes = ['Top row, left to right:', 'Middle row, left to right:', 'Bottom row, left to right:'];
  const lines = live.sheet.split('\n');
  for (const [index, row] of ROWS.entries()) {
    const start = lines.findIndex(line => line.startsWith(prefixes[index]!));
    if (start < 0) throw new Error('The shared sheet renderer changed its row labels');
    const active = row.map((role, cell) => {
      const position = index * 5 + cell + 1;
      // Pt 1797 supersedes the separate ready pose in the saved tables.
      const authored = role === 'idle-b' ? phrase(sprite.idleB) : removeSharedRestraint(look.poses[role], look.restraint);
      const text = explicitGear ? authored.replace(/\bthe small implement\b/g, () => `the ${implement}`) : authored;
      const pose = text.charAt(0).toUpperCase() + text.slice(1);
      const repeated = pose.toLowerCase().includes(cue.toLowerCase());
      const hurt = role === 'hurt' ? look.gender === 'woman'
        ? ' Sleeves and outer edges may rip. Her bust, hips and lower garment stay fully covered and opaque.'
        : ` Rip the top open across his chest or roughen loose straps.${spec.furry ? ` His chest keeps the same ${spec.furry === 'scales' ? 'scales' : 'fur'}.` : ''} His lower garment stays fastened and opaque.`
        : '';
      return `${position} ${LABELS[role]}. ${pose}.${cue && !repeated ? ` ${cue}.` : ''}${hurt}`;
    });
    lines[start] = [prefixes[index], ...active].join('\n');
  }
  const subject = lines.findIndex(line => line.startsWith('Subject:'));
  if (subject < 0) throw new Error('The shared sheet renderer changed its subject label');
  const identity = explicitGear ? 'Keep the belt pouch and its keepsake from the splash.'
    : 'Every sprite keeps the adult identity, prisoner rags, job piece and keepsake from the splash.';
  const range = look.restraint.ankles ? 'Keep steps and stances within the ankle chain’s reach.' : '';
  const ball = look.restraint.ball ? 'The iron ball remains ground-supported beside the linked ankles.' : '';
  const wrist = /wrist bar|collar-to-wrist chain|iron bracers/i.test(look.restraint.signature) ? 'Both hands work within the wrist link’s reach.' : '';
  lines.splice(subject + 1, 0, ...[identity, skin, range, ball, wrist].filter(Boolean));
  if (ROLES.some(role => /floor[- ]ring/i.test(look.poses[role]))) {
    lines.splice(subject + 1, 0, 'Only the authored rest pose shows a floor-ring attachment.');
  }
  const animation = lines.findIndex(line => line.startsWith('The rest, work and walk pairs,'));
  if (animation < 0) throw new Error('The shared sheet renderer changed its animation line');
  lines[animation] = 'Keep a common ground anchor. Show distinct limb positions in walk, work and rest pairs. The wide attack starts in the left half and acts to the right with the named tool or hand gesture.';
  const compose = look.splashScene?.plan ? directSplash : retainedSplash;
  let splash = fullSplash ? compose(look, live.splash) : live.splash;
  if (skin) splash = splash.replace('\nLayout:', `\n${skin}\nLayout:`);
  if (!spec.posture && /\b(crouch\w*|kneel\w*|seated|sit(?:s|ting)?|squat\w*|low over one heel)\b/i.test(look.splash)) {
    splash = fullSplash
      ? splash.replace('painted space around the figure, including above the head and below the feet',
        'painted space below the feet and beside the figure, with extra headroom for the low pose at natural adult scale')
      : splash.replace('about a tenth of the image height empty above the head and below the feet',
        'about a tenth of the image height clear below the feet, with more room above the head to keep the low pose at natural adult scale');
  }
  const prompts = { splash, sheet: lines.join('\n') };
  const background = splash.split('\n').at(-1);
  const expectedBackground = fullSplash ? background === FULL_SPLASH_BACKGROUND
    : background?.startsWith('Background: fully transparent');
  if (prompts.splash.includes('Ink and paint:') || !expectedBackground ||
      !lines.at(-3)?.startsWith('Ink and paint:') || !lines.at(-2)?.startsWith('Effects:') ||
      !lines.at(-1)?.startsWith('Background: every cell\'s background is one plain, flat, pure magenta (#FF00FF)')) {
    throw new Error('The shared splash or opaque sheet rendering policy changed');
  }
  return { spec, ...prompts };
}

function retained(id: string, directory: string, profile: Profile) {
  const path = resolve(directory, MANIFEST);
  if (!existsSync(path)) return false;
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  if (manifest.id !== id || ASSETS.some(name => digest(readFileSync(resolve(directory, name))) !== manifest.sha256?.[name])) {
    throw new Error(`The saved preparation does not match ${id} in ${directory}`);
  }
  if (profile && manifest.renderer !== rendererVersion(profile)) throw new Error('Use a fresh work directory for a different renderer');
  console.log(`Existing prepared inputs retained for ${id}`);
  return true;
}

export function prepare(id: string, look: Look, directory: string, profile: Profile = false) {
  if (look.origin !== 'new' || look.legacyKey) throw new Error(`Use the preserved source for stock look ${id}`);
  if (existsSync(directory) && readdirSync(directory).length) throw new Error(`Use a fresh version directory for ${id}`);
  const { spec, splash, sheet } = render(look, profile);
  const inputs = {
    'spec.json': json(spec), 'concept.json': json({ id, ...look }),
    'splash-prompt.txt': splash + '\n', 'sheet-prompt.txt': sheet + '\n', 'template.png': readFileSync(layoutTemplate(spec)),
  };
  mkdirSync(dirname(directory), { recursive: true });
  const stage = mkdtempSync(resolve(dirname(directory), '.prepare-'));
  try {
    for (const name of ASSETS) writeFileSync(resolve(stage, name), inputs[name]);
    const manifest = {
      id, renderer: rendererVersion(profile),
      words: { splash: words(splash), sheet: words(sheet) },
      sha256: Object.fromEntries(ASSETS.map(name => [name, digest(inputs[name])])),
    };
    writeFileSync(resolve(stage, MANIFEST), json(manifest));
    renameSync(stage, directory);
    console.log(JSON.stringify(manifest));
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function main() {
  const [, , id, path, option] = process.argv;
  if (option && option !== '--inset-layout' && option !== '--inset-thrall-gear') throw new Error(`Unknown option: ${option}`);
  const profile = option === '--inset-thrall-gear' ? THRALL_GEAR : option === '--inset-layout';
  if (!id || (!path && id !== '--audit')) throw new Error('Usage: tsx prepare.ts LOOK_ID WORK_DIR [--inset-layout|--inset-thrall-gear] or --audit');
  const directory = path && resolve(path);
  if (directory && retained(id, directory, profile)) return;
  const looks = JSON.parse(readFileSync(new URL('./looks.json', import.meta.url), 'utf8')) as Record<string, Look>;
  if (id === '--audit') {
    const counts = Object.values(looks).filter(look => look.origin === 'new').map(look => {
      const { splash, sheet } = render(look);
      return { splash: words(splash), sheet: words(sheet) };
    });
    if (!counts.length) throw new Error('No new looks in the catalog');
    const range = (key: 'splash' | 'sheet') => [Math.min(...counts.map(row => row[key])), Math.max(...counts.map(row => row[key]))];
    console.log(JSON.stringify({ rendered: counts.length, splashWords: range('splash'), sheetWords: range('sheet') }));
    return;
  }
  const look = looks[id];
  if (!look) throw new Error(`Unknown look ID: ${id}`);
  prepare(id, look, directory!, profile);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
