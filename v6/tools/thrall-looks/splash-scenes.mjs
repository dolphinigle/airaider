// A few look slots use the actual task or a class-appropriate attack as their splash.
import { sceneOrder } from '../merc-looks/splash-scenes.mjs';
import { ensureVignetteVariety, vignetteFor } from '../merc-looks/splash-settings.mjs';

const workProps = {
  Nature: 'a few small seed pots close to the working foot',
  Athletics: 'one low, grounded stack of split logs and a rope coil',
  Cooking: 'a low side stool holding a bowl and a folded cloth',
  Crafting: 'a shallow scrap basket by one foot',
  Tailoring: 'a squat sewing box with a folded fabric offcut on its lid',
  Mining: 'three ore fragments at the foot of one low split boulder',
  Artistry: 'a small open case set beside the foot',
  Negotiation: 'a low crate with two plain wrapped parcels',
  Leadership: 'a little rack of three short painted tally pegs',
  Intimidation: 'one short yard marker weighted at its base',
  Lore: 'a short stack of two plain bound books near the heel',
  Roguery: 'one low wooden box with a blank-backed card on top',
  'Animal Handling': 'a small tack chest shut beside the feet',
  Doctor: 'a squat wooden box carrying folded clean linen',
  Alchemy: 'two stoppered vials held upright in a small weighted block',
  Survival: 'a low cluster of rounded stones with a folded trail cloth',
};
const lower = text => text.charAt(0).toLowerCase() + text.slice(1);
const smithActions = [
  ['impact', 'strikes a metal bar flat on an anvil with the short smithing hammer, steadying its cool end with the free hand and both knees bent'],
  ['impact', 'strikes the near edge of an iron blank on the anvil, free hand pinning its cool end as the front knee takes the weight of the blow'],
  ['rebound', 'lifts the short smithing hammer just clear of the metal bar it has struck on the anvil, free hand steadying the cool end while the torso straightens'],
];
const smithScene = id => {
  const [phase, action] = smithActions[sceneOrder(id + '/forge') % smithActions.length];
  return { phase, action };
};
const attack = {
  Melee: 'a low practice pad off the leading hip',
  Ranged: 'a waist-low practice stand with a small straw mark',
  Magic: 'one ground-set stone catching a palm-wide ring of light',
  Spirit: 'one low candle beside the leading foot',
};

const standalone = {
  'drawing a fiddle stroke': 'draws the bow toward its tip, chin bracing the fiddle against one shoulder and knees loose over both planted feet',
  'dusting a relic': 'kneels by a squat grounded relic and draws the brush sideways across its front lip',
  'mixing a dense binder': 'leans into a short stirring stroke with both feet down, free hand steadying the grounded cup',
  'preparing a vial transfer': 'lifts the upper vial away from the mouth of the lower one, keeping the receiving hand steady at the waist',
  'setting a small loop': 'kneels with one foot planted and draws the snare loop tight between both hands beside the raised knee',
  'stirring stock': 'kneels beside a grounded cookpot and pulls the ladle through the stock to the near rim',
  'watering a sprout': 'rocks onto the front heel and tilts the watering can with both hands, pouring a short stream over the sprout',
  'weaving a basket base': 'kneels with the willow ring flat on the raised thigh and folds a strip under the next crossing',
};

function standaloneWork(look) {
  const [motion, ...restraint] = lower(look.poses['work-b']).split('; ');
  const action = standalone[look.families.work] ?? motion
    .replace('ledger balanced as before', 'ledger braced along the forearm')
    .replace('feet stay in the same stance', 'feet stay planted')
    .replace('feet holding their original stance', 'feet planted')
    .replace('legs still in the braced stance', 'feet braced')
    .replace(/stance (?:unchanged|steady)/g, 'both feet planted')
    .replace('held at the same height', 'held at chest height')
    .replace(/\b(?:the )?same /g, 'the ');
  const ankles = /, keeping the ankles close enough for the short ankle chain$/.exec(motion)?.[0] ?? '';
  return [action + (standalone[look.families.work] ? ankles : ''), ...restraint].join('; ');
}

function workScene(look) {
  const props = workProps[look.workTrade];
  if (!props) return;
  return { phase: look.families.work, action: standaloneWork(look), props };
}

function combatScene(look) {
  if (!attack[look.skill]) return;
  const action = lower(look.poses.attack);
  if (look.skill === 'Ranged') {
    const [motion, carry, ...rest] = action.split('; ');
    const release = motion.replace(/,? (?:fingers around the piece|the piece still in hand|piece against the fingertips|gripping the piece at shoulder height)/g, '');
    const supported = carry.replace(/ with (a .+?) in the throwing hand(?=,|$)/, '; opens the throwing fingers to send $1 across the panel');
    return { phase: 'release', action: [release, supported, ...rest].join('; '), props: attack.Ranged };
  }
  return { phase: look.families.attack, action, props: sceneOrder(look.id + '/set') % 3 ? attack[look.skill] : undefined };

}

export function applyThrallSplashScene(looks) {
  const group = looks[0].id.replace(/-\d+$/, '');
  const choice = sceneOrder(group) % 6;
  const options = looks.filter(look => look.origin === 'new').sort((a, b) => sceneOrder(a.id) - sceneOrder(b.id));
  const topSkill = options[0].skill;
  const hasAction = topSkill === 'Smithing' || choice < (attack[topSkill] ? 4 : 3);
  for (const look of hasAction ? options : []) {
    const combat = choice !== 0 && Object.hasOwn(attack, topSkill);
    // Smithing uses the hammer row and all other smith concepts keep their own quieter pose.
    const scene = combat ? combatScene(look) : topSkill === 'Smithing'
      ? look.families.work === 'seating a rivet' && smithScene(look.id) : workScene(look);
    if (!scene) continue;
    const reach = topSkill === 'Smithing' && look.restraint.ankles
      ? ', feet kept within the short ankle chain’s reach' : '';
    const ball = topSkill === 'Smithing' && look.restraint.ball ? '; the iron ball remains grounded beside the rear foot' : '';
    look.splash = scene.action + reach + ball + '; ' + look.spec.expression;
    look.splashScene = {
      kind: combat ? 'combat' : 'work', phase: scene.phase,
      posture: /\bkneels\b|\bhalf kneel\b|\b(?:rear |one )knee (?:down|on the ground|and forward foot grounded)\b/.test(scene.action) ? 'kneeling' : undefined,
    };
    look.vignette = vignetteFor({ skill: combat ? topSkill : look.workTrade, variation: sceneOrder(look.id + '/size'),
      props: scene.props, forge: topSkill === 'Smithing' });
    break;
  }
  for (const look of looks) {
    if (look.splashScene) continue;
    look.vignette = vignetteFor({ skill: look.workTrade, variation: sceneOrder(look.id + '/size/' + look.temperament) });
  }
  ensureVignetteVariety(looks, (look, variation) => vignetteFor({ skill: look.workTrade, variation }));
}
