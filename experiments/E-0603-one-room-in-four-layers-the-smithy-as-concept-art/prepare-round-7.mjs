// E-0603 round 7 (archived; round 8 is prepare.mjs) (pt 1845): writes prompts/<id>.txt. Earlier rounds: prepare-round-1.mjs to prepare-round-6.mjs.
// Round 6 C (play zoom on the stepped top, every bay's facade its own) is the reference. A: the merc company, round 6 C's prompt as it was.
// B: the same view for a thrall company (one master to about four thralls; its captive buildings, balance.md R11, R37): its own facade
// (Claude's, as a scenario's own art set, pt 1808), its rooms with real Jobs (ledger.json: Watchtower Overseer and Pillory Hall Punisher
// are mercs only; the Prison and Thrall Mess have no Job; thralls work the Laundry and the Smithy). Thrall looks by unit-art.md section 5:
// rags or worn-out clothes, restraints of varied weight in iron, rope and rawhide; never the word that gets refused (pt 245).
// Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries and thralls: ${spr.style.proportions} ${spr.style.rendering}`;
const game = 'from a finished 2D side-view fantasy management game, as it looks in play';

const A = readFileSync('prompts/round-6/C.txt', 'utf8').trimEnd();

const B = [
  `Part of the fort of a company that runs on thralls, ${game}, zoomed in to play: three columns across at the top of the fort, so three room bays fill the width. 16:9 landscape, 1920 × 1080.`,
  'The columns stand at uneven heights: the middle column rises one storey above the column on its left and two above the column on its right, and each column ends in its own dark slate roof at its own height, with sky above the lower roofs. Between storeys runs only a plain band with one dark beam.',
  'The facade is soot-stained grey stone and dark tarred timber, and every bay is its own small variation, no two neighbours alike: iron bars across a small window, an iron ring with a short chain bolted to the stone, a torch in an iron bracket, a rough wooden shutter, a black hound crest painted on a board, crossed spears, moss in the cracks, a coil of rope on a hook. Dark red banners hang on only two bays in view.',
  "The view shows the top three storeys of the middle column. The middle column's roof rises above the top edge, out of frame. Top row: sky with the left column's roof on the left; the watchtower room in the middle (arrow slits and a brazier; one worker, a mercenary overseer, a human woman in a dark hide coat aiming her own crossbow from its own rest through an arrow slit in the side wall; room foreground: a low brazier, a lantern hanging above); sky on the right. Middle row: the thrall mess on the left, the left column's top storey (a long plank table and wooden bowls; two thralls eating, a human woman in a sackcloth tunic with a rope cord round one wrist and a catfolk man with cat ears and tail in a torn shirt, unbound; room foreground: a low bench at the front of the floor); the prison in the middle (straw on the floor, rings in the wall; one captive, an orc man, bare-chested, sitting with his wrists in iron manacles chained to a floor ring, glaring; room foreground: a few iron bars at the cell's front corner and a straw heap); on the right, the right column's roof and sky. Bottom row: the laundry on the left (wash tubs and steam; one worker, a thrall, a human woman in a patched linen smock and apron scrubbing at her own washtub, an iron cuff on one wrist; room foreground: wash baskets at the front of the floor and wet sheets hanging on lines above); the smithy in the middle (an orange forge; one worker, a thrall, a dragonkin man, fully scaled, bare-chested in a scorched hide apron, hammering at his own anvil, heavy iron manacles and a chain looped round each shoulder; room foreground: a stack of iron ingots at the front of the floor and chains hanging from hooks above); the pillory hall on the right, the right column's top storey (a wooden pillory; an elf woman thrall in worn travelling clothes locked in it by the wrists, glaring; one worker, a mercenary guard, a burly human man with keys at his belt, standing watch; room foreground: a low straw heap and a lantern hanging above).",
  "Inside each opening, back to front: the room, seen very slightly from above so a thin strip of its floor shows; its workers and occupants at the back of the floor strip; its room foreground, as named for each room, at the front of the floor strip or hanging above their heads; a raised wooden plank boardwalk along the bottom fifth of the opening, its back lip hiding the bases of the room foreground; a low rail of rough planks and dark iron rods on the boardwalk's front edge, its top at a walker's ankle height, the boardwalk's deck visible behind it; then the facade in front of all. On the bottom boardwalk a mercenary handler, a wolfman, furry all over, in a hide coat, walks beside a thrall in wrist manacles, holding the chain between them, a bearded, broad-shouldered grown human man in his thirties in a torn shirt carrying a sack of grain; they pass in front of a room foreground piece.",
  'Every figure is a grown adult with an adult face and build. The thralls are good-looking adults with strong faces, in rags or worn-out work clothes, their restraints ranging from none to heavy, in rough dark iron, rope and rawhide; each face shows how that person feels about this moment, some defiant, some weary, some calm. Every worker, mercenary and thrall is a small game sprite about half their room\'s height. Each is in their own pose at the back of their room\'s floor strip; each worker loops their own trade\'s work pose with their own work station drawn as part of the sprite.',
  'Late-afternoon golden hour, the low sun on the slate roofs; torches and braziers lit inside.',
  style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
].join('\n\n');

mkdirSync('prompts', { recursive: true });
for (const [id, text] of Object.entries({ A, B })) {
  writeFileSync(`prompts/round-7/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
