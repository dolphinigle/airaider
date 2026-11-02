// E-0041 run 5: the tables a unit sheet is composed from (race x gender x top skill), with the rest dealt by a hash of the combination.
// The subject line = attractiveness word + body + race look + face (hair/fur, eyes, expression, detail) + outfit (skill, in a palette) + weapon or tool.
// The style line stays D-0319's verbatim (gen.mjs); only these parts change per sheet.

export const RACES = {
  human: { look: 'human', hair: ['dark brown', 'black', 'auburn', 'sandy blond', 'copper red', 'ash brown'], skin: ['fair', 'olive', 'tanned', 'deep brown'] },
  elf: { look: 'elf with long pointed ears', hair: ['silver', 'platinum blond', 'pale gold', 'raven black', 'moonlight white'], skin: ['porcelain', 'fair', 'light golden'] },
  catkin: { look: 'catkin: a human with cat ears, human skin and face and no fur', hair: ['orange', 'black', 'cream', 'calico orange and black', 'grey', 'chocolate brown'], skin: ['fair', 'tanned', 'olive'] },
  wolfkin: { look: 'wolfkin (an anthro wolf, furry)', fur: ['golden-tan fur with a cream chest', 'charcoal fur with a white chest', 'silver-grey fur with a white chest', 'russet fur with a cream muzzle', 'snow-white fur', 'dark brown fur with a tan chest'] },
  dragonkin: { look: 'dragonkin: a human with small swept-back horns, a dragon tail and patches of scales on the cheeks, forearms and shoulders', hair: ['crimson', 'black', 'teal', 'bronze', 'white'], skin: ['tanned with crimson scales', 'olive with emerald scales', 'pale with sapphire scales', 'deep brown with golden scales'] },
  orc: { look: 'orc with small tusks and pointed ears', hair: ['black', 'dark brown', 'shaved sides with a black topknot', 'grey-streaked black'], skin: ['grey-green skin', 'olive-green skin', 'ash-grey skin', 'jade-green skin'] },
};

// Body types: the sheet deals one, so the roster isn't all one build. Each carries its attractiveness word.
export const BODIES = {
  man: [
    ['hot', 'a heavily muscled bara build (huge chest, broad shoulders, thick arms and thighs, defined abs)'],
    ['hunky', 'a tall, broad-shouldered muscular build with a narrow waist'],
    ['handsome', 'a lean, athletic swimmer\'s build with defined abs'],
    ['rugged', 'a stocky, thick-set bear-like build, big belly over solid muscle, hairy chest'],
    ['dashing', 'a tall, slim, elegant build with long legs'],
    ['handsome', 'a wiry, compact build, all sinew and quick muscle'],
  ],
  woman: [
    ['gorgeous', 'a curvy hourglass figure'],
    ['sexy', 'a toned, athletic figure with defined abs'],
    ['stunning', 'a tall, powerfully muscled amazon build with broad shoulders and strong thighs'],
    ['pretty', 'a slim, petite figure'],
    ['voluptuous', 'a soft, full-figured build with wide hips and thick thighs'],
    ['alluring', 'a long-limbed, willowy figure'],
  ],
};

export const EXPRESSIONS = ['a cocky smirk', 'a warm, easy grin', 'a sly, knowing smile', 'a stern, brooding look', 'a playful wink', 'a fierce battle grin', 'a calm, confident smile', 'a teasing grin with the tongue poking out', 'a cool, half-lidded gaze'];
export const EYES = ['bright blue', 'emerald green', 'amber', 'violet', 'grey', 'golden', 'deep brown', 'crimson'];
export const DETAILS = {
  man: ['a scar across one eyebrow', 'a single gold earring', 'tribal tattoos on the arms', 'a short beard', 'freckles across the nose', 'an eyepatch', 'bandaged hands', 'a war-paint stripe under the eyes', 'a stubbled jaw', 'a topknot', 'a chest tattoo'],
  woman: ['a scar across one eyebrow', 'a single gold earring', 'tribal tattoos on the arms', 'a braid with small beads', 'freckles across the nose', 'an eyepatch', 'a leather choker', 'a war-paint stripe under the eyes', 'a silver nose ring', 'a flower tucked behind one ear', 'a beauty mark'],
};
export const PALETTES = ['crimson and gold', 'black and silver', 'forest green and brown leather', 'royal blue and white', 'purple and gold', 'teal and bronze', 'white and red', 'midnight blue and silver', 'orange and black', 'emerald and gold'];

// Skills: [role, outfit (the palette fills {p}), weapon or tool, work line]. Battle skills have no trade of their own, so each pairs with one for the working pose.
export const SKILLS = {
  'Two-handed': ['berserker', 'a battle harness of {p} leather straps across a bare chest, a fur-trimmed half cape, fitted leather pants, heavy boots', 'a huge two-handed greatsword', 'mining: swinging a pickaxe at a chunk of rock'],
  'Polearm': ['lancer', 'a sleeveless {p} tabard over a fitted mail shirt, bracers, fitted trousers, greaves', 'a long spear with a pennant', 'gathering: cutting wheat with a sickle into a bundle'],
  'Weapon and Shield': ['shield knight', 'a fitted sleeveless {p} gambeson open at the collar, one steel pauldron, leather bracers, fitted trousers and boots', 'a longsword and a round steel shield', 'smithing: hammering a glowing blade on a small anvil'],
  'Dual Wield': ['blade dancer', 'a cropped {p} leather top, a short cape, fitted leggings with knife belts, soft boots', 'twin curved blades', 'cooking: stirring a steaming pot over a small campfire'],
  'Single Weapon': ['duelist', 'an open-chested {p} duelist coat, a sash, fitted breeches, tall boots', 'a slender rapier', 'performance: playing a lute with one foot up on a crate'],
  'Unarmed': ['brawler', 'bare-chested in {p} martial-arts trousers and a sash, wrapped hands and feet', 'bare fists in wraps', 'athletics: hauling a heavy crate onto one shoulder'],
  'Shooting': ['archer', 'a fitted {p} hooded jerkin with a bare midriff, a quiver belt, fitted trousers, soft boots', 'a longbow', 'survival: skinning game hung from a branch'],
  'Throwing': ['skirmisher', 'a sleeveless {p} vest crossed by bandoliers of throwing knives, fitted shorts, wrapped shins', 'throwing knives and axes', 'crafting: carving a wooden bowl with a knife'],
  'Fire Magic': ['pyromancer', 'a revealing {p} robe open down the front, a gold belt, bare arms with glowing runes, sandals', 'a staff crowned with a fire crystal', 'alchemy: heating a glowing flask over a small burner'],
  'Frost Magic': ['cryomancer', 'an elegant fitted {p} gown with a high slit and bare shoulders, silver jewelry, thigh-high boots', 'a crystal staff glowing with frost', 'alchemy: pouring a glowing potion between glass flasks at a small table'],
  'Lightning Magic': ['stormcaller', 'a short {p} coat with a high collar over a bare chest, fitted pants, storm-blue sashes', 'a forked rod crackling with lightning', 'lore: reading a large glowing tome held open in both hands'],
  'Holy Magic': ['paladin priest', 'a fitted {p} vestment with a gold sun emblem, a half breastplate, a long cape', 'a sun-topped mace and a prayer book', 'doctoring: wrapping a bandage around a patient\'s arm'],
  'Dark Magic': ['warlock', 'a tight {p} outfit of leather and lace with a high collar and bare midriff, a tattered cape', 'a bone wand trailing shadow', 'lore: inking a sigil on a scroll at a small desk'],
  'Animal Companion': ['beastmaster', 'a {p} fur-and-leather ranger outfit with bare arms, a hide kilt, fur boots, a bone necklace', 'a wolf companion at their side', 'animal handling: brushing a horse'],
  'Nature': ['herbalist', 'a {p} linen tunic with rolled sleeves, an apron of pouches, fitted trousers, sandals', 'a sickle and a herb basket', 'nature: kneeling to cut wild herbs into a wicker basket'],
  'Athletics': ['porter', 'a sleeveless {p} undershirt, rolled work trousers, a wide belt, sturdy boots', 'a heavy coil of rope over one shoulder', 'athletics: hauling a heavy crate onto one shoulder'],
  'Mining': ['miner', 'a sweat-stained open {p} work shirt, suspenders, a lamp helmet, heavy boots', 'a pickaxe', 'mining: swinging a pickaxe at a chunk of rock'],
  'Cooking': ['cook', 'a {p} sleeveless cook\'s top, a long apron, rolled trousers, a bandana', 'a big ladle and a cleaver', 'cooking: stirring a steaming pot over a small campfire'],
  'Crafting': ['carpenter', 'an open {p} work vest over a bare chest, a tool belt, rolled trousers', 'a hammer and a hand saw', 'crafting: sawing a plank on a trestle'],
  'Tailoring': ['tailor', 'a stylish fitted {p} waistcoat with rolled shirtsleeves, a measuring tape around the neck', 'scissors and a spool of thread', 'tailoring: stitching a cloak on a small table'],
  'Survival': ['scout', 'a {p} hooded leather scout outfit with fur trim and bare arms, a bedroll on the back', 'a hunting knife and a snare', 'survival: skinning game hung from a branch'],
  'Performance': ['bard', 'a flamboyant {p} doublet open at the chest, a feathered hat, fitted trousers', 'a lute', 'performance: playing a lute with one foot up on a crate'],
  'Negotiation': ['merchant', 'a rich {p} coat with gold buttons over an open shirt, rings on the fingers', 'a coin purse and a ledger', 'negotiation: counting coins into neat stacks on a table'],
  'Leadership': ['captain', 'a long {p} officer\'s coat with epaulettes, open over a fitted shirt, a sash, tall boots', 'a captain\'s sabre and a rolled map', 'leadership: pointing out a plan on a map spread on a barrel'],
  'Intimidation': ['enforcer', 'a spiked {p} leather vest over a bare chest, studded bracers, heavy boots, chains', 'a spiked club', 'intimidation: slamming a fist on a table, looming over it'],
  'Lore': ['scholar', 'a fitted {p} scholar\'s robe open at the collar, round spectacles pushed up, ink-stained fingers', 'a thick tome and a quill', 'lore: reading a large glowing tome held open in both hands'],
  'Smithing': ['blacksmith', 'a heavy {p} leather apron over a bare chest, thick gloves, rolled trousers', 'a smith\'s hammer and tongs', 'smithing: hammering a glowing blade on a small anvil'],
  'Roguery': ['rogue', 'a fitted {p} hooded leather outfit with a short cape, lockpicks on the belt', 'a pair of daggers', 'roguery: picking the lock of a small chest'],
  'Animal Handling': ['tamer', 'a {p} riding outfit, a fitted vest with bare arms, gloves, riding boots', 'a whip and a bag of treats', 'animal handling: brushing a horse'],
  'Doctor': ['healer', 'a fitted {p} healer\'s coat with rolled sleeves, a satchel of bandages and vials', 'a satchel of bandages and a vial', 'doctoring: wrapping a bandage around a patient\'s arm'],
  'Alchemy': ['alchemist', 'a {p} alchemist\'s coat with bare arms, goggles on the head, belts of vials', 'a bubbling flask', 'alchemy: pouring a glowing potion between glass flasks at a small table'],
};

// Pose pools: the sheet deals one per slot. Attack follows the weapon, so it is generic here; the weapon line makes it fit.
export const SPLASH = [
  'leaping down from above toward the viewer, weapon raised for a crushing blow, seen from a low angle',
  'kneeling on one knee, weapon resting on the shoulder, looking up at the viewer with a confident smile',
  'turned half away, glancing back over the shoulder at the viewer',
  'crouched low about to pounce, weapon ready, seen from the side at ground level',
  'charging straight at the viewer mid-stride, hair and clothes streaming back',
  'standing tall with the weapon planted, arms crossed, seen from a low heroic angle',
  'leaning back against a wall, weapon propped beside them, relaxed and inviting',
  'spinning mid-swing, the weapon trailing an arc of light',
  'sitting on a crate, one knee up, weapon across the lap, smiling down at the viewer',
  'reaching out a hand toward the viewer as if inviting them along',
  'a close bust shot, weapon over the shoulder, winking at the viewer',
  'stretching with both arms overhead after a fight, weapon at their feet',
];
export const IDLE = ['standing tall with the weapon resting on the shoulder', 'standing relaxed, weapon held low, chin up', 'one hand on the hip, weapon held loosely at the side', 'arms crossed, weapon slung on the back', 'a loose, bouncy ready stance', 'leaning on the planted weapon', 'flexing one arm with a grin, weapon in the other hand', 'standing guard, weapon raised before the body'];
export const ATTACK = ['a big overhead strike down to the right', 'a fast lunge forward to the right', 'a wide sweeping strike to the right', 'a rising upward strike to the right', 'a powerful two-step thrust to the right', 'a spinning strike ending to the right'];
export const HURT = ['knocked off balance, one knee buckling, shielding the face with a raised forearm', 'doubled over from a blow to the gut, one hand pressed to the side, wincing', 'thrown backward, arms flung out, feet leaving the ground', 'spun half around by the hit, head snapped aside, one eye shut in pain', 'staggering back, clutching a wounded arm', 'stumbling to one knee, weapon dropping low, gasping', 'reeling back with a hand on the jaw', 'hunched behind the weapon, braced and grimacing'];
export const CHEER = ['flexing both arms and roaring with joy', 'laughing with a fist pumped in the air', 'twirling in a happy spin, weapon overhead', 'jumping up with both arms raised', 'giving a thumbs-up and a wink', 'resting the weapon on the shoulder with a proud grin, one hand on the hip', 'blowing a kiss to the viewer', 'thrusting the weapon skyward with a victory shout'];

// A stable pick by a hash of the combination (never random), offset per slot so slots don't move together.
export function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; } // FNV-1a + murmur finalizer, so similar keys spread
export const pick = (arr, key, slot) => arr[hash(key + '|' + slot) % arr.length];

export function compose(race, gender, skill) {
  const key = `${race}|${gender}|${skill}`;
  const R = RACES[race], [role, outfit, gear, work] = SKILLS[skill];
  const [word, body] = pick(BODIES[gender], key, 'body');
  const palette = pick(PALETTES, key, 'palette');
  const look = R.fur ? `${pick(R.fur, key, 'fur')}` : `${pick(R.hair, key, 'hair')} hair, ${pick(R.skin, key, 'skin')} skin`;
  const parts = {
    word, body, palette, look, fur: !!R.fur,
    eyes: pick(EYES, key, 'eyes'), expression: pick(EXPRESSIONS, key, 'expr'), detail: pick(DETAILS[gender], key, 'detail'),
    outfit: outfit.replace('{p}', palette), gear, work, role,
    splash: pick(SPLASH, key, 'splash'), idle: pick(IDLE, key, 'idle'), attack: pick(ATTACK, key, 'attack'), hurt: pick(HURT, key, 'hurt'), cheer: pick(CHEER, key, 'cheer'),
  };
  parts.subject = `a ${word} ${R.look} ${role} ${gender} with ${body}, ${look}, ${parts.eyes} eyes, ${parts.expression} and ${parts.detail}, wearing ${parts.outfit}, carrying ${gear}`;
  return parts;
}
