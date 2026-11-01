// E-0033 (run 2: art style changed to the designer's Live A Hero-like reference; run 1 was Darkest Dungeon): v5 foe family sprites, one normal and one boss sheet per family (D-0310), on gpt-image-1-mini low (D-0209).
// v4's sprite method (D-0210): one prompt, three dictated poses, magenta background, cut apart by v4/tools/sprites/split.py.
//   node sheet.mjs <key[,key…]>   → raw/<key>-sheet.png, samples/<key>-idle|attack|hurt.png; prints the API's usage and cost
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const MODEL = 'gpt-image-1-mini', SIZE = '1536x1024';
const QUALITY = process.argv[3] || 'low';   // run 3: low | medium (designer: prompt or quality?)
const fguard = 'braced against the impact from the right, knees bent, leaning slightly back';

// drawn facing right like v4's sheets; the game mirrors foes
const FOE = {
  // run 3: the attractiveness-focused variant of 'humanoid' (outfit and body chosen for appeal, not a scruffy raider)
  'humanoid-hot': { style: 'polished anime gacha splash-art quality, kemono character design, attractive and charismatic characters with idealized heroic proportions, clean lineart, bright saturated colors, soft cel shading',
    who: 'a very handsome, attractive wolfkin man, tall and muscular with a broad chest, narrow waist and strong arms, sleek silver-grey fur, a charming confident smirk and bright blue eyes, wearing a stylish open-chested black leather coat with gold trim, fitted dark trousers and tall boots, wielding an elegant curved sabre',
    attack: 'lunging forward to the right, slashing the curved sabre out ahead with motion streaks, coat flaring',
    defend: `the sabre held up horizontally in front of the chest as a guard, ${fguard}` },
  'humanoid': { who: 'a handsome muscular wolfkin raider with grey fur, a wolf head, sharp confident grin, leather harness and fur-trimmed shoulder guard, wielding a curved sabre',
    attack: 'lunging forward to the right, slashing the curved sabre out ahead with motion streaks, fangs bared',
    defend: `the sabre held up horizontally in front of the face as a guard, ${fguard}` },
  'undead': { who: 'a gaunt skeleton warrior in rusted chainmail scraps with a notched sword and a cracked round shield, faint cold glow in its eye sockets',
    attack: 'lunging forward to the right, slashing the notched sword out ahead with motion streaks',
    defend: `the cracked round shield raised in front of the skull, sword held low behind it, ${fguard}` },
  'undead-boss': { who: 'a towering lich king in rotted royal robes with a rusted crown, a skeletal face with burning pale eyes, holding a tall bone staff topped with a glowing skull; drawn a little smaller than the panel so the staff fits',
    attack: 'casting forward to the right: the bone staff thrust out ahead, a burst of pale cold magic pouring from the skull toward the right, robes blown back',
    defend: `the bone staff held across the body in both skeletal hands like a ward, a faint pale shimmer before it, ${fguard}` },
};

async function one(key) {
  const m = FOE[key];
  const prompt = `A character pose sheet for a 2D side-view turn-based dungeon RPG, in the art style of ${m.style || 'a modern Japanese mobile gacha RPG with kemono characters: clean confident lineart, bright saturated colors, soft cel shading, attractive stylish characters with strong heroic anatomy and expressive faces, polished and vibrant'}. The picture is split into three equal side-by-side panels by two thin straight vertical pure white lines running the full height; no other lines, no frames or borders around the panels or the picture. The SAME character is drawn once in each panel, identical design in all three (same face, armor, clothing, colors, weapon, proportions and scale), all facing right, whole body visible head to feet, feet on the same baseline. Each figure stays completely inside its own panel with a margin of magenta all around it; weapons, streaks and sparks stop short of the panel lines and never cross them; draw the character small, about two thirds of the panel's height, so the widest pose (the attack) fits its panel with room to spare, and use that same scale in all three panels. The character: ${m.who}.
LEFT panel, IDLE: standing in a ready combat stance, weapon held ready.
MIDDLE panel, ATTACK: ${m.attack}.
RIGHT panel, DEFEND: ${m.defend}.
Background: flat solid pure magenta (#FF00FF) everywhere, no ground line, no cast shadow under the feet, no text, no labels, no frames. Each figure fully solid and opaque. Motion streaks and impact sparks are white or pale yellow only, never pink or magenta.`;
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, background: 'opaque', n: 1 }) });
  const j = await r.json();
  if (!j.data) { console.error('FAIL', key, r.status, JSON.stringify(j).slice(0, 300)); return; }
  for (const d of ['raw', 'samples/run3']) fs.mkdirSync(path.join(here, d), { recursive: true });
  const sheet = path.join(here, 'raw', `${key}-${QUALITY}-sheet.png`);
  fs.writeFileSync(sheet, Buffer.from(j.data[0].b64_json, 'base64'));
  const px = execFileSync('python3', [path.resolve(here, '../../v4/tools/sprites/split.py'), sheet, path.join(here, 'samples', 'run3', `${key}-${QUALITY}`)]).toString().trim();
  console.log('ok', key, MODEL, QUALITY, SIZE, 'usage', JSON.stringify(j.usage), 'sizes', px);
}
for (const k of process.argv[2].split(',')) await one(k);
