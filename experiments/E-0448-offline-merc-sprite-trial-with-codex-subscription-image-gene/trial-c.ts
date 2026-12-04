import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { splashPrompt, sheetPrompt } from '../../v5/src/unitart/prompts';
import type { ArtSpec } from '../../v5/src/unitart/build';

const splashSpec: ArtSpec = {
  _sheet: { body: 'athletic', bulge: 'none', body_hair: 'no', look_family: 'precision tailor' },
  name: 'Korean guild tailor', race: 'easterner', gender: 'woman', skill: 'Tailoring', furry: false,
  body: 'a sturdy athletic adult build and strong forearms',
  face: 'a Korean face: warm golden-brown skin, dark almond eyes, a straight black bob with one silver streak, and a small beauty mark below the right eye',
  details: 'a single brass thimble on a cord at her collar',
  clothes: 'a fully buttoned persimmon-red fitted work jacket with rolled sleeves, a short indigo apron, charcoal trousers, and ankle boots',
  gear: 'compact closed brass tailor shears and a small folded ivory fabric swatch',
  colors: [['persimmon red', '#c64031'], ['deep indigo', '#293c58'], ['ivory', '#f6e4c1'], ['brass', '#b18449']],
  persona: 'perfectionist', personality: 'exacting and tireless', expression: 'a focused appraising squint',
  height_cm: 169,
  faces: {
    neutral: 'an appraising squint, mouth closed',
    happy: 'a rare broad grin with the chin lifted',
    serious: 'pinched brows and a stern frown',
    shocked: 'wide eyes and a small open gasp',
  },
  poses: {
    splash: 'holds the ivory swatch up by one corner to inspect its hem, her closed shears low in the other hand',
    idle: 'stands with her closed shears near her hip and one hand on the apron',
    windup: 'draws back the arm holding her closed shears',
    attack: 'plants her front foot and makes a short sweeping strike to the right with the closed shears',
    hurt: 'recoils to the left with one forearm raised and her closed shears low',
    victory: 'raises her closed shears just beside her head with a triumphant grin',
    serious: 'stands arms crossed, inspecting something to the right with knitted brows',
    leisure: 'holds a small ivory swatch up to the light with both hands',
    rest: { pose: 'sits cross-legged, holding her folded swatch in her lap', a: 'looks down at her lap, shoulders low', b: 'tilts her head up and raises her shoulders with a quiet breath' },
    work: { trade: 'Tailoring', pose: 'kneels with a folded ivory fabric swatch across one knee', a: 'opens the compact brass shears at the edge', b: 'closes the shears a little farther along the cut' },
  },
  _kit: [],
};
const sheetSpec: ArtSpec = {
  ...splashSpec,
  body: splashSpec.body + ' with warm golden-brown skin',
  poses: {
    ...splashSpec.poses,
    splash: splashSpec.poses.splash + ', standing squarely on both feet',
    windup: 'steps back onto her left foot and draws her arm back with the closed shears pointed down',
    hurt: 'recoils to the left, back foot set on the ground, with one forearm raised and her closed shears low',
    victory: 'stands feet wide and raises her closed shears just beside her head with a triumphant grin',
    serious: 'stands with feet square and arms crossed, inspecting something to the right with her chin out and brows knitted',
    leisure: 'stands on both feet holding a small ivory swatch up to the light with both hands',
    rest: { ...splashSpec.poses.rest, pose: 'sits cross-legged on the ground with her shoulders relaxed, holding her folded swatch on her lap' },
    work: { ...splashSpec.poses.work, pose: 'kneels on one knee with her other foot planted and a folded ivory fabric swatch across her raised thigh' },
  },
};
for (const [part, spec] of Object.entries({ splash: splashSpec, sheet: sheetSpec })) {
  writeFileSync(join(__dirname, 'raw', 'c', part + '-spec.json'), JSON.stringify(spec, null, 2) + '\n');
}
for (const [part, prompt] of Object.entries({ splash: splashPrompt(splashSpec), sheet: sheetPrompt(sheetSpec) })) {
  writeFileSync(join(__dirname, 'raw', 'c', part + '-prompt.txt'), prompt + '\n');
  console.log(part, prompt.trim().split(/\s+/).length);
}
