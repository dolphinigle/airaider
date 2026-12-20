// E-0603 round 8 (pt 1846): writes prompts/<id>.txt. Earlier rounds: prepare-round-1.mjs to prepare-round-7.mjs.
// Three companies, one facade and one picture per building: A a merc company, B a thrall company, C a merc company with some thralls.
// Everything but which building stands in each cell and who is in it is the same text in all three (round 6 C's view and facade).
// Each building's description is one fixed string reused word for word. Jobs from ledger.json: the Watchtower's Overseer and the Pillory
// Hall's Punisher are mercs only (drawn as a guard, round 7); the Prison and Thrall Mess have no Job; thralls work ordinary Jobs.
// Thrall looks by unit-art.md section 5, in round 7's plain wording; every figure a grown adult (round 7's flag). Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries and thralls: ${spr.style.proportions} ${spr.style.rendering}`;
const game = 'from a finished 2D side-view fantasy management game, as it looks in play';

// One picture per building: the same words wherever the building appears.
const B = {
  war: 'the war room (a map table, a lantern hanging above)',
  watch: 'the watchtower room (arrow slits in the room\'s back wall, a low brazier at the front of the floor, a lantern hanging above)',
  library: 'the library (golden shelves, a low stack of books at the front of the floor, a brass lamp hanging above)',
  bunks: 'a bunk room (blue blankets, a low chest at the front of the floor)',
  prison: 'the prison (straw, rings in the wall, a few iron bars at the cell\'s front corner)',
  thrallMess: 'the thrall mess (a long plank table and wooden bowls, a low bench at the front of the floor)',
  store: 'a storeroom (sacks and barrels, a row of sacks at the front of the floor)',
  mess: 'the mess hall (copper pots, a long table, strings of garlic hanging above)',
  laundry: 'the laundry (wash tubs and steam, wash baskets at the front of the floor, wet sheets hanging on lines above)',
  smithy: 'the smithy (an orange forge, a stack of iron ingots at the front of the floor, chains hanging from hooks above)',
  infirmary: 'the infirmary (white curtains and cots, a low basin at the front of the floor, herbs hanging above)',
  pillory: 'the pillory hall (a standing wooden pillory, a low straw heap at the front of the floor, a lantern hanging above)',
};

// Cells: top middle; middle left, middle middle; bottom left, bottom middle, bottom right.
const COMPANY = {
  A: { who: 'a mercenary company', cells: [
    [B.war, 'one worker, a mercenary, a human woman studying her own small chart stand'],
    [B.library, 'one worker, a mercenary, an elf man writing at his own lectern'],
    [B.bunks, 'a mercenary, a broad-shouldered bearded human man, resting on a bunk with his face turned towards us'],
    [B.store, 'one worker, a mercenary, a wolfman, furry all over, stacking his own crate'],
    [B.mess, 'one worker, a mercenary, a human man ladling stew from his own big pot'],
    [B.infirmary, 'two workers, mercenaries, a human healer woman grinding herbs at her own small table and a catfolk woman with cat ears and tail rolling bandages at her own stool'],
  ], walk: 'On the bottom boardwalk a mercenary, a dragonkin woman with horns and a tail, walks carrying a bundle of spears.' },
  B: { who: 'a company that runs on thralls, its few mercenaries their overseers', cells: [
    [B.watch, 'one worker, a mercenary overseer, a human woman in a dark hide coat aiming her own crossbow from its own rest through an arrow slit'],
    [B.thrallMess, 'two thralls eating, a human woman in a sackcloth tunic with a rope cord round one wrist and a broad, muscular grown catfolk man with cat ears and tail, stubble on his strong jaw, in a torn shirt, unbound'],
    [B.prison, 'one captive, an orc man, bare-chested, sitting with his wrists in iron manacles chained to a floor ring, glaring'],
    [B.laundry, 'one worker, a thrall, a sturdy grown human woman in her thirties in a patched linen smock and apron scrubbing at her own washtub, wearing an iron cuff on one wrist'],
    [B.smithy, 'one worker, a thrall, a dragonkin man, fully scaled, bare-chested in a scorched hide apron, hammering at his own anvil, heavy iron manacles and a chain looped round each shoulder'],
    [B.pillory, 'a tall elf woman thrall in her thirties, a mature woman with a womanly figure and a sharp adult face, in a worn, high-necked travelling tunic and trousers, standing upright with her hands locked in the pillory, glaring; beside her, one worker, a mercenary guard, a burly bearded human man with keys at his belt, standing watch'],
  ], walk: 'On the bottom boardwalk a mercenary handler, a wolfman, furry all over, in a hide coat, walks beside a thrall in wrist manacles, holding the chain between them, a bearded, broad-shouldered grown human man in his thirties in a torn shirt carrying a sack of grain.' },
  C: { who: 'a mercenary company that keeps some thralls', cells: [
    [B.war, 'one worker, a mercenary, a human woman studying her own small chart stand'],
    [B.library, 'one worker, a mercenary, an elf man writing at his own lectern'],
    [B.prison, 'one captive, an orc man, bare-chested, sitting with his wrists in iron manacles chained to a floor ring, glaring'],
    [B.store, 'one worker, a thrall, a bearded grown human man in a torn sackcloth shirt hauling his own sack, wearing a rawhide cord round one wrist'],
    [B.mess, 'one worker, a mercenary, a human man ladling stew from his own big pot, and a thrall, a grown catfolk woman with cat ears and tail and a strong build, in a patched apron, carrying her own tray of bowls, wearing an iron cuff on one wrist'],
    [B.smithy, 'two workers: a mercenary, a dragonkin woman with horns and a tail hammering at her own anvil, and a thrall, a broad-shouldered grown orc man, bare-chested in a scorched hide apron, carrying an armful of iron ingots, wearing iron manacles'],
  ], walk: 'On the bottom boardwalk a mercenary, a wolfman, furry all over, walks carrying a bundle of spears, and behind him a thrall, a tall, sturdy human woman in her thirties with a womanly figure and a weathered adult face, in a worn travelling coat, wearing a rope cord round one wrist, carries a water bucket.' },
};

const prompt = (c) => {
  const [top, ml, mm, bl, bm, br] = c.cells.map(([room, people]) => `${room}; ${people}`);
  return [
    `Part of the fort of ${c.who}, ${game}, zoomed in to play: three columns across at the top of the fort, so three room bays fill the width. 16:9 landscape, 1920 × 1080.`,
    'The columns stand at uneven heights: the middle column rises one storey above the column on its left and two above the column on its right, and each column ends in its own terracotta roof at its own height, with sky above the lower roofs. Between storeys runs only a plain band with one dark beam.',
    'Above ground the facade is honey-coloured timber framing with whitewashed lime plaster, and every bay is its own small variation: the top middle bay a painted crest and a red banner; the middle left bay ivy climbing the plaster; the middle centre bay a small round window; the bottom left bay a wooden shutter and a flower box; the bottom middle bay an iron lantern bracket and a red banner; the bottom right bay a hanging shield and a patch of bare timber.',
    `The view shows the top three storeys of the middle column. The middle column's roof rises above the top edge, out of frame. Top row: sky with the left column's roof on the left; in the middle, ${top}; sky on the right. Middle row: on the left, the left column's top storey, ${ml}; in the middle, ${mm}; on the right, the right column's roof and sky. Bottom row: on the left, ${bl}; in the middle, ${bm}; on the right, the right column's top storey, ${br}.`,
    `Inside each opening, back to front: the room, seen very slightly from above so a thin strip of its floor shows; its people at the back of the floor strip; its room foreground, as named for each room, at the front of the floor strip or hanging above their heads; a raised wooden plank boardwalk along the bottom fifth of the opening; a low rail with small geranium pots on the boardwalk's front edge, its top at a walker's ankle height, the boardwalk's deck visible behind it; then the facade in front of all. ${c.walk} They pass in front of a room foreground piece.`,
    "Every figure is a grown adult: the women have mature womanly figures and defined adult faces with strong cheekbones and jaws, the men broad adult builds. Thralls are good-looking adults with strong faces, in rags or worn-out work clothes, their restraints ranging from none to heavy, in rough dark iron, rope and rawhide; mercenaries wear their own gear. Every face shows how that person feels, some defiant, some weary, some calm. Every figure is a small game sprite about half their room's height, each in their own pose at the back of their room's floor strip; each worker loops their own trade's work pose with their own work station drawn as part of the sprite.",
    'Late-afternoon golden hour, the low sun warming the roofs; lanterns lit inside.',
    style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
  ].join('\n\n');
};

mkdirSync('prompts', { recursive: true });
for (const [id, c] of Object.entries(COMPANY)) {
  const text = prompt(c);
  writeFileSync(`prompts/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
