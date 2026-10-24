// D-0210: every placeholder sprite (merc and foe) has three poses, base, attacking, damaged; placeholders on gpt-image-1.5 medium (D-0209).
// Merc pose sprites, method B (designer, 2026-10-24: "B is far better"): ONE prompt draws idle, attack and defend of the
// same merc on flat magenta; split.py cuts the figures out by outline. Poses are dictated, never left to the model.
//   node sheet.mjs <key[,key…]|all>   (merc-* or foe-*) [--model gpt-image-1-mini] [--quality medium] [--out sheet-test] [--short]
// Without --out it installs into public/sprites/ (<key>.png = idle, <key>-attack.png, <key>-hurt.png) and updates manifest.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const MODEL = opt('model', 'gpt-image-1.5'), QUALITY = opt('quality', 'medium'), OUT = opt('out', null);   // placeholders: 1.5 medium, never high (D-0209, D-0210)
const pub = path.resolve(here, '../../public/sprites');

const guard = 'braced against the impact from the right, knees bent, leaning slightly back, gritting teeth';
const fguard = 'braced against the impact from the right, knees bent, leaning slightly back';
const MERC = {
  'merc-twohanded': { who: 'a battle-worn mercenary with a two-handed greatsword, fur-trimmed cloak, leather and plate, headband',
    attack: 'a huge diagonal downward slash: both hands on the greatsword hilt, the blade sweeping down and forward to the right with motion streaks, torso twisted into the swing, front knee deeply bent in a long lunge, back leg stretched straight behind',
    defend: `blocking an incoming blow with the greatsword: both hands on the hilt, the blade held horizontally in front of the chest and face as a guard, angled slightly up, ${guard}` },
  'merc-polearm': { who: 'a mercenary soldier with a long spear-halberd, padded gambeson, kettle helm',
    attack: 'a deep forward lunge to the right: both hands driving the spear-halberd straight forward, shaft horizontal at chest height, back leg stretched straight, front knee deeply bent',
    defend: `blocking an incoming blow with the spear-halberd: both hands holding the shaft horizontally across the body in front of the chest, ${guard}` },
  'merc-shield': { who: 'a knightly mercenary with a one-handed sword and a battered round shield, chain mail and a great helm',
    attack: 'a shield bash: the round shield thrust forward to the right in front of the chest with the shoulder driving behind it, the sword arm cocked back high behind the head ready to strike, stepping forward',
    defend: `blocking an incoming blow with the shield: the round shield raised high in front of the body facing right, shoulder pressed behind it, sword held low and back, ${guard}` },
  'merc-dualwield': { who: 'a lithe mercenary rogue with a short blade in each hand, dark leather armor, red scarf',
    attack: 'a double slash in a low crouch: lunging to the right, the front blade slashing horizontally forward at shoulder height with a motion streak, the back blade held reversed and trailing behind the hip, front knee deeply bent',
    defend: `blocking an incoming blow with both blades crossed in an X in front of the face, ${guard}` },
  'merc-singleweapon': { who: 'a duelist mercenary with a rapier, long dark coat, wide-brimmed hat',
    attack: 'a full fencing lunge to the right: the sword arm fully straight forward with the rapier horizontal pointing right, the free hand raised high behind for balance, back leg straight, front knee deeply bent, coat flaring',
    defend: `parrying an incoming blow: the rapier raised almost vertical in front of the body to deflect a strike from the right, free hand back for balance, ${guard}` },
  'merc-unarmed': { who: 'a bare-chested martial artist mercenary with wrapped fists, topknot, red sash, scarred',
    attack: 'a powerful straight punch: the front fist fully extended forward to the right at face height, the other fist pulled back tight at the hip, torso rotated into the punch, stepping forward',
    defend: `guarding against an incoming blow: both forearms raised and crossed in front of the face, fists clenched, ${guard}` },
  'merc-shooting': { who: 'a hooded mercenary archer with a longbow and a quiver on the back, ragged cloak',
    attack: 'releasing an arrow: the bow arm fully extended to the right holding the longbow upright, the string hand just released and pulled back past the cheek, the arrow flying off to the right with a streak, feet planted wide',
    defend: `defending against an incoming blow: the longbow held horizontally in both hands across the body in front of the chest as a guard, ${guard}` },
  'merc-throwing': { who: 'a hooded mercenary skirmisher with throwing axes, a bandolier of knives across the chest, red sash',
    attack: 'mid-throw: the throwing arm swung forward and fully extended to the right, a throwing axe just leaving the hand and spinning off to the right, the body leaning forward, the back foot lifting off the ground',
    defend: `blocking an incoming blow: a throwing axe raised in front of the face in one hand to catch the strike from the right, the other forearm up beside it, ${guard}` },
  'merc-mage': { who: 'a mercenary battle-mage in a tattered hooded robe with a gnarled wooden staff',
    attack: 'casting a spell: the staff raised high in the back hand, the front hand thrust forward to the right with the palm open, a burst of bright pale-blue magical energy erupting from the palm toward the right, robe blown back',
    defend: `blocking an incoming blow with the staff: both hands holding it horizontally across the body in front of the chest, a faint pale shimmer of a magic barrier in front of it, ${guard}` },
};

// foes face LEFT (the squad is on the left): attacks go left, blows come from the right
const FOE = {
  'foe-fodder': { who: 'a small wretched hunched dungeon minion with a rusty knife, ragged, feral',
    attack: 'lunging forward to the right, stabbing the rusty knife out at arm\'s length, teeth bared',
    defend: `cowering behind its raised free forearm, knife held close to its chest, hunched even lower, ${fguard}` },
  'foe-skirmisher': { who: 'a lean hooded cutthroat with two curved knives, ragged dark cloak, masked face',
    attack: 'springing forward to the right in a low leap, both curved knives slashing out ahead with motion streaks',
    defend: `both curved knives crossed in an X in front of the masked face, crouched, ${fguard}` },
  'foe-striker': { who: 'a hooded enemy archer with a crude bow, ragged cloak, quiver on the back',
    attack: 'releasing an arrow to the right: the bow arm fully extended to the right, the string hand pulled back past the cheek, the arrow flying off to the right with a streak',
    defend: `the crude bow held horizontally in both hands across the chest as a guard, ${fguard}` },
  'foe-caster': { who: 'a robed hooded sorcerer with sickly glowing green hands, face hidden in shadow',
    attack: 'casting to the right: one arm thrust forward to the right with the palm open, a burst of sickly green magic erupting from it toward the right, robe blown back',
    defend: `both glowing hands raised in front of the hood, a faint green ward shimmering before them, ${fguard}` },
  'foe-horror': { who: 'a twisted eldritch abomination with too many yellow eyes, a gaping fanged mouth and writhing tendrils',
    attack: 'lurching forward to the right, the gaping mouth wide open and tendrils lashing out ahead to the right',
    defend: `recoiling and curling in on itself, tendrils wrapped in front of its many eyes, ${fguard}` },
  'foe-marker': { who: 'a masked enemy scout in a ragged coat holding a hooked chain',
    attack: 'hurling the hooked chain forward to the right, the chain whipping out in a long arc with the hook flying ahead',
    defend: `the chain pulled taut between both fists in front of the face as a guard, ${fguard}` },
  'foe-payoff': { who: 'a brutal enemy executioner with a hooked cleaver, black hood with eye holes, bloodstained apron',
    attack: 'a huge overhead chop to the right: both hands bringing the hooked cleaver down and forward to the right with motion streaks, stepping into the blow',
    defend: `the hooked cleaver held up flat in front of the hooded face in both hands as a guard, ${fguard}` },
  'foe-healer': { who: 'a gaunt plague-doctor-like enemy with a beaked mask, long dark coat, swinging a smoking censer on a chain',
    attack: 'swinging the smoking censer forward to the right in a wide arc, trailing smoke, the other hand clawing forward',
    defend: `the beaked mask turned away, the coat sleeve raised across the face, the censer pulled close, ${fguard}` },
  'foe-summoner': { who: 'a hunched enemy occultist raising a bone totem hung with candles and charms, dark robes',
    attack: 'thrusting the bone totem forward to the right, its candles flaring, a swirl of pale spirit smoke pouring out toward the right',
    defend: `the bone totem held across the body in both hands like a ward, candles guttering, ${fguard}` },
  'foe-bruiser': { who: 'a hulking enemy brawler with a spiked club, scarred bald head, fur and leather',
    attack: 'a huge sideways swing to the right: both hands sweeping the spiked club forward to the right with motion streaks, torso twisted into it',
    defend: `the spiked club held up horizontally in both hands in front of the chest as a guard, ${fguard}` },
  'foe-guard': { who: 'a heavily armored enemy shieldbearer with a tall spiked tower shield and a short sword, great helm',
    attack: 'a shield charge to the right: driving the tall spiked tower shield forward to the right with the shoulder behind it, the short sword raised behind',
    defend: `crouched fully behind the tall spiked tower shield planted in front of it, shoulder pressed into it, ${fguard}` },
  'foe-brute': { who: 'a huge hulking ogre-like monster with a tree-trunk club, twice the size of a man, pale scarred hide', wide: true,
    attack: 'a massive overhead smash to the right: the tree-trunk club brought down in front of it to the right with motion streaks, one huge foot stomping forward',
    defend: `the tree-trunk club held up across the face in both huge hands, hunched behind it, ${fguard}` },
  'foe-boss': { who: 'a towering terrifying boss: an armored warlord fused with an eldritch horror, crown of horns, enormous blade, tendrils from its armor; drawn a little smaller than the panel so the blade fits', wide: true,
    attack: 'a colossal two-handed overhead chop: the enormous blade raised high and coming down in front of it, tendrils lashing, the whole pose compact enough to fit its panel',
    defend: `the enormous blade raised vertically in front of its horned head, tendrils curled around it, ${fguard}` },
};

const ALL = { ...MERC, ...FOE };
const facesOf = k => (FOE[k] ? 'left' : 'right');

async function one(key) {
  const m = ALL[key], face = 'right';   // every sheet is drawn facing right; foes are mirrored on install
  const prompt = `A character pose sheet for a 2D side-view turn-based dungeon RPG, in the art style of Darkest Dungeon: heavy black ink outlines, gothic hand-painted look, muted desaturated colors, deep shadows, grim mood. The picture is split into three equal side-by-side panels by two thin straight vertical pure white lines running the full height; no other lines, no frames or borders around the panels or the picture. The SAME character is drawn once in each panel, identical design in all three (same face, hair, armor, clothing, colors, weapon, proportions and scale), all facing ${face}, whole body visible head to feet, feet on the same baseline. Each figure stays completely inside its own panel with a margin of magenta all around it; weapons, streaks and sparks stop short of the panel lines and never cross them; scale the character so the widest pose (the attack) fits its panel, and use that same scale in all three panels. The character: ${m.who}.
LEFT panel, IDLE: standing in a ready combat stance, weapon held ready.
MIDDLE panel, ATTACK: ${m.attack}.
RIGHT panel, DEFEND: ${m.defend}.
Background: flat solid pure magenta (#FF00FF) everywhere, no ground line, no cast shadow under the feet, no text, no labels, no frames. Each figure fully solid and opaque. Motion streaks and impact sparks are white or pale yellow only, never pink or magenta.`;
  // cheap models lose track of long prompts: a short version, same three dictated poses
  const short = `Character pose sheet in the art style of Darkest Dungeon (black ink outlines, gothic, muted colors). The same character drawn three times in a row, small, full body, with wide empty space around each figure; nothing touches the edges or another figure. Character: ${m.who}. All facing ${face}. Left: idle, ready stance. Middle: attack, ${m.attack}. Right: defend, ${m.defend}. Plain flat solid magenta background (#FF00FF). No text, no ground, no shadows.`;
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: MODEL, prompt: args.includes('--short') ? short : prompt, size: '1536x1024', quality: QUALITY, background: 'opaque', n: 1 }) });
  const j = await r.json();
  if (!j.data) { console.error('FAIL', key, r.status, JSON.stringify(j).slice(0, 300)); return null; }
  const dir = path.resolve(here, OUT || 'sheets'); fs.mkdirSync(dir, { recursive: true });
  const sheet = path.join(dir, `${key}-sheet.png`);
  fs.writeFileSync(sheet, Buffer.from(j.data[0].b64_json, 'base64'));
  const px = JSON.parse(execFileSync('python3', [path.join(here, 'split.py'), sheet, path.join(dir, key)]).toString());
  console.log('ok', key, MODEL, QUALITY, JSON.stringify(px));
  return { dir, px };
}
function install(key, { dir, px }) {
  if (FOE[key]) for (const p of ['idle', 'attack', 'hurt'])   // foes face left in the game
    execFileSync('python3', ['-c', `from PIL import Image, ImageOps; f='${path.join(dir, key)}-${p}.png'; ImageOps.mirror(Image.open(f)).save(f)`]);
  fs.copyFileSync(path.join(dir, `${key}-idle.png`), path.join(pub, `${key}.png`));
  for (const p of ['attack', 'hurt']) fs.copyFileSync(path.join(dir, `${key}-${p}.png`), path.join(pub, `${key}-${p}.png`));
  const mf = path.join(pub, 'manifest.json'), man = JSON.parse(fs.readFileSync(mf, 'utf8'));
  // px: each pose's size in sheet pixels; all three share one scale, so the GUI scales them by the idle height
  man[key] = { file: `${key}.png`, faces: facesOf(key), wide: !!ALL[key].wide, poses: { attack: `${key}-attack.png`, hurt: `${key}-hurt.png` }, px };
  fs.writeFileSync(mf, JSON.stringify(man, null, 2) + '\n');
}
// 'all' = every merc without poses yet (re-run to retry failures); or a comma list of keys
const have = JSON.parse(fs.readFileSync(path.join(pub, 'manifest.json'), 'utf8'));
// --install <dir>: install an already split sheet from <dir> without generating
if (args[0] === '--install') { const [dir, key] = [path.resolve(here, args[1]), args[2]]; const sz = f => { const b = fs.readFileSync(f); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
  const px = Object.fromEntries(['idle', 'attack', 'hurt'].map(p => [p, sz(path.join(dir, `${key}-${p}.png`))])); install(key, { dir, px }); console.log('installed', key); process.exit(0); }
const keys = args[0] === 'all' ? Object.keys(ALL).filter(k => !have[k]?.poses) : args[0].split(',');
if (!keys.every(k => ALL[k])) { console.error('unknown merc key'); process.exit(1); }
const queue = [...keys];
await Promise.all([0, 1].map(async () => { while (queue.length) { const k = queue.shift(); const res = await one(k); if (res && !OUT) install(k, res); } }));
