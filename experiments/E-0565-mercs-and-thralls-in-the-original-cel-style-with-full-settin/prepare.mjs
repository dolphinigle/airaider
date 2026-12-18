import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = f => fs.readFileSync(f,'utf8').trim();
const live = read('blidger.txt');
const EVENT_STYLE = live.split('\n').at(-1); // Keep the original A control after C ships.
const event = 'Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow; a clear composition that reads at a glance, the figures and their one action standing out from a simple background; crisp dark lineart with soft shading, the light and colours fitting this scene\'s mood, weather and hour, like the key art of a fantasy anime game. No text, letters or numbers anywhere.';
const styles = {
 A:'crisp dark lineart with soft shading, the light and colours fitting this scene\'s mood, weather and hour, like the key art of a fantasy anime game.',
 B:'bright Japanese mobile RPG anime art. Smooth clean digital colouring, sharp controlled linework, hard-edged cel shadows, glossy highlights and a clear rim of light. Expressive anime eyes, bold simple shapes in the hair and fur. The light and colours fit this scene\'s mood, weather and hour.',
 C:'bright Japanese mobile RPG anime art. Smooth clean digital colouring, crisp controlled linework, hard-edged cel shadows, glossy highlights and a clear rim of light. Richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows. The light and colours fit this scene\'s mood, weather and hour.',
 D:'Japanese fantasy RPG anime art with bold tapered contours and two clear tones of cel shading. Draw faces with clean open shapes, expressive brows and bright eyes. Shape hair and fur into sculpted locks. Keep fine ink strokes for the deepest folds and worn materials. The light and colours fit this scene\'s mood, weather and hour.'
};
function write(id,body,isEvent=false) {
 const base = isEvent ? event : EVENT_STYLE;
 assert(body.endsWith(base));
 for(const [letter,style] of Object.entries(styles)){
  const prompt=body.replace(styles.A,style);
  assert.equal(prompt.replace(style,styles.A),body);
  assert(prompt.includes(style));
  fs.writeFileSync('prompts/'+id+letter+'.txt',prompt+'\n');
 }
}
write('01',live);
function unit(id,sex,kemono,subject,pose,faces) {
 const he=sex==='man';
 const frame=live.split('\n')[0].replace(', kemono',kemono?', kemono':' (1:1)');
 const strip=live.split('\n')[2].split('Top to bottom:')[0].replace('same man','same '+sex);
 write(id,[frame,'Left: a full painted scene to every edge, with '+(he?'his':'her')+' whole figure from head to feet. '+subject+' '+(he?'He':'She')+' is a grown adult with a mature adult face and adult proportions. '+pose,
 strip+'Top to bottom: '+faces,EVENT_STYLE].join('\n'));
}
unit('02','man',true,'An attractive catkin archer, a furry anthro cheetah with dark spots on dust-coloured fur, cream muzzle, black tear lines, orange eyes and rounded ears. A muscular athletic build with broad shoulders, tight waist, long legs and a black-ringed tail.','He wears tight dun cloth wraps, an indigo belt and quiver, mint armbands and an indigo shooting glove. He springs sideways drawing a horn recurve bow to his cheek, eyes calculating. At sunrise on the windy sandstone ramparts.','a cool level stare; a lopsided grin; a low snarl; ears flattened in disbelief.');
unit('03','woman',false,'A beautiful elf pixie-caller, tall and willowy with light muscle, long pointed ears, freckled golden skin, spring-green eyes and waist-length grass-blonde hair threaded with tiny braids.','She wears an ivy-green leaf halter and a purple petal skirt over fitted shorts, honey cord around bare ankles. She twirls a hollow acorn charm, laughing as a spiral of purple and honey-gold pixie lights follows her hand. On a misty evening beside a mossy stone bridge in a forest.','an amused half-smile; laughing with delight; a furious pout; wide-eyed surprise.');
unit('04','man',false,'A handsome Nordic axe smith with ruddy skin, thick copper beard, short copper-blond braid and clear blue eyes. Massive bara build with huge shoulders, heavy pecs and thick powerful forearms.','He wears a grey wool shirt with orange trim off one shoulder, tan trousers, a leather forearm guard and sturdy boots. He slams a cross-peen hammer onto a glowing axe head, sparks flying, jaw set. At midnight in a brick forge with the furnace roaring.','a patient stare; a booming laugh; teeth clenched in anger; a stunned blank stare.');
unit('05','man',true,'A handsome dragonkin chanting monk, a fully scaled anthro dragon, golden-brown scales, cream jaw, broad blunt snout, curled dark honey horns and kind brown eyes. Huge heavy-set bear build, thick arms, broad soft chest, big solid belly and heavy scaled tail.','He wears a flowing marigold robe lined in blue, brown shoulder drape, carved wooden belt and sandals. Chanting peacefully, he strikes a bronze bowl with a padded striker, soft blue rings rising from it. On a mountainside stone terrace at snowy daybreak.','a serene smile; beaming with delight; a stern scowl; eyes round in alarm.');
unit('06','man',true,'A gentle wolfkin bell founder thrall, a furry anthro wolf with warm tan fur, thick white cheek ruffs, a white blaze between slate-blue eyes and one folded ear tip. A towering bara build with very broad shoulders, heavy pecs, thick white forearms and big careful hands.','He wears a pleated soot-grey wool tunic with a burnt-orange yoke, bare shins and paws, one plain dark iron cuff on his right wrist. He swings a small bronze handbell, head tilted to catch the note, smiling softly. In a sunlit brick bell foundry at noon.','a shy closed-mouth smile; a delighted grin; a troubled frown; startled ears pricked.');
unit('07','woman',false,'A beautiful Chinese wedding-dress maker thrall in her thirties with a curvy build, fair skin, high cheekbones, deep brown almond eyes and glossy black hair in a low side chignon.','She wears a worn wine satin mermaid dress, rose-beige capped sleeves, gold knotted closures and a wrist pincushion. With a composed smile she sweeps a long bolt of ivory silk out across a cutting table. In a plaster-walled tailoring shop on a rainy morning.','a composed gaze; a quiet smile; cool disapproval; one eyebrow raised high.');
const events=[
 ['08','At dusk in a stone hall, a broad furry wolfman with a russet muzzle plays a lute beside an open door. A shy human woman thrall in a patched blue dress sits on a little stool in the doorway, leaning into the music with a hesitant smile.','warm'],
 ['09','Night in a torchlit white plaster town square. A muscular bronze-skinned Southern man in a linen shirt stands bent in a wooden pillory, neck and wrists locked in the board, chin raised in defiance. A furious elf woman merc wrenches the iron locking pin out with both hands. A stocky guard shouts from the steps.','tense'],
 ['10','At night in a glasshouse by oil lantern light, a woman with grey wolf ears and a bristling tail holds a leafy mandrake at arm’s length. Its pale forked root kicks and screams. She leans in and screams straight back at it, eyes wild, soil flying.','comic'],
 ['11','Hard rain on the wet sand of an empty arena. A huge dark-red scaled anthro dragonman in grey rags and an iron collar has caught a whip round his raised forearm and hauls on it, eyes burning. Opposite him a grey-bearded merc in soaked leather leans back on the handle, boots sliding. Raindrops fly from the taut whip.','grim'],
 ['12','At dusk on a burned watchtower under a blood-red sky, a huge grey furry wolfman crouches on smoking stone rubble, holding a bloodied axe, one hand pressed to a gash on his ribs. His ears lie flat and his amber eyes fix on the tree line. A lean East Asian woman beside him kneels to reload a crossbow, glancing up at him.','grim']
];
for(const [id,scene,mood] of events){
 const frame="A wide landscape event illustration, 1536 × 1024 pixels (3:2, wider than tall), for a fantasy mercenary-company management game, shown on the event's card: one clear moment, read at a glance, the main action in the middle third.";
 const people="The only people in the picture are the ones described above; the rest of the place is empty. They are striking, attractive adults, drawn as appealingly as the heroes of a popular fantasy gacha game, dressed for the weather and the work in worn leather, wool and linen, and every face shows plainly what that person feels about what is happening to them at this very moment. The mood of the place and the light is "+mood+'.';
 const dark=' Staged as dark fantasy: a bold, dynamic pose, deep shadows, one hard light cutting the figures out of the dark, real danger in the air.';
 write(id,[frame,scene,people+(mood==='grim'||mood==='tense'?dark:''),event].join('\n\n'),true);
}
