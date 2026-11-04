// E-0041: the four units, specified by hand (designer: "i asked u to make these four units first not the entire thing").
// The designer reviews these on the page (page.mjs builds it) before any image is made ("DONT generate until i say so").
// gen.mjs builds the subject line from them; the fixed template and style line are in gen.mjs (D-0319's style, verbatim).
// `changed` lists the fields changed in the latest review round, so the page can mark them.

export const UNITS = {
  wolfkin: {
    name: 'Wolfkin berserker', img: 'run16', race: 'wolfkin', gender: 'man', skill: 'Two-handed', build: 'bara', furry: true,
    body: 'a heavily muscled bara furry build: huge chest, broad shoulders, thick arms and thighs, defined abs',
    face: 'husky-toned fur: grey and white with a dark husky mask over the eyes and a white muzzle and chest, ice-blue eyes',
    personality: 'boisterous, cocky, big-hearted; shouts a lot',
    expression: 'a cocky grin, laughing loudly',
    colors: [['crimson red', '#b3202a'], ['husky grey and white', '#9aa3ad'], ['dark brown leather', '#4a2f1e']],
    clothes: 'a battle harness of red leather straps across his chest, a short fur-trimmed red cape, tight-fitting brown leather pants with a visible bulge at the crotch, heavy fur-cuffed boots',
    gear: 'an oversized, heavy two-handed greatsword',
    details: 'a scar across his muzzle',
    poses: {
      splash: 'leaping down from above toward the viewer, greatsword raised overhead for a crushing blow, seen from a low angle',
      idle: 'a wide stance with his weight on the back leg, chest pushed out, the greatsword resting on his shoulder',
      attack: 'a huge two-handed overhead chop down to the right',
      hurt: 'defending: the greatsword held flat across his body to block, braced and grimacing, visible tears in his pants showing his muscular legs underneath, the cape torn',
      cheer: 'flexing both arms and roaring with joy',
      work: 'mining, taking a break: wiping the sweat from his brow with one forearm, a pickaxe resting on his shoulder, a pile of broken rock beside him',
    },
    changed: ['body', 'clothes'],
  },
  human: {
    name: 'Human knight', race: 'human', gender: 'man', skill: 'Weapon and Shield', build: 'tall, broad, armored',
    body: 'a tall, broad-chested, solidly muscled build with a thick neck',
    face: 'short-cropped black hair, steel-grey eyes, a strong clean-shaven square jaw, no helmet so the face shows',
    personality: 'stoic, dutiful, quietly kind',
    expression: 'a calm, unreadable stare; at most the faintest smile',
    colors: [['polished steel', '#b8c0c8'], ['deep navy', '#1f2d55'], ['gold trim', '#c9a23a']],
    clothes: 'full plate armor: a polished steel breastplate with gold trim, layered pauldrons, gauntlets and greaves, a navy tabard with a gold lion over the plate, a navy half-cape',
    gear: 'a longsword and a steel heater shield painted with a gold lion',
    details: 'a thin scar across his chin',
    poses: {
      splash: 'striding forward in three-quarter view, shield raised on the near arm, longsword drawn back on the far side ready to strike, cape streaming behind, seen from a slightly low angle',
      idle: 'a ready guard with knees bent, shield forward toward the right, sword held low behind it',
      attack: 'a heavy downward cut over the top of his raised shield',
      hurt: 'bracing behind his shield as it takes a blow, one knee bent, a pauldron dented and the tabard torn',
      cheer: 'raising his sword in a knightly salute, the faintest proud smile',
      work: 'smithing, between strikes: holding a freshly forged blade up to the light to inspect its edge, beside an anvil',
    },
    changed: ['splash', 'idle'],
  },
  elf: {
    name: 'Elf cryomancer', race: 'elf', gender: 'woman', skill: 'Frost Magic', build: 'tall willowy',
    body: 'a tall, slender, willowy figure with long legs and a gentle curve at the hips',
    face: 'long straight silver hair, long pointed ears, violet eyes',
    personality: 'mysterious, tired',
    expression: 'a half-lidded, drowsy stare, mouth slightly open',
    colors: [['midnight blue', '#1d2a5c'], ['silver', '#c9ccd6'], ['ice blue glow', '#8fd8f5']],
    clothes: 'an elegant fitted midnight-blue gown with a high slit and bare shoulders, silver filigree, long detached sleeves, thigh-high silver-trimmed boots',
    gear: 'a crystal staff glowing with frost',
    details: 'a thin silver circlet, a beauty mark under one eye',
    poses: {
      splash: 'floating a little above the ground, body turned three-quarters with the hips tilted, hair and gown drifting upward, head tilted toward the viewer with a drowsy half-lidded gaze, one hand trailing a swirl of frost, the staff held loosely on a diagonal in the other',
      idle: 'standing with one hand on her hip, staff held loosely at her side',
      attack: 'casting a spell: one hand raised with ice shards forming and flying to the right, the staff held at her side',
      hurt: 'the gown torn at the side and one shoulder, holding the torn fabric up to cover herself, flustered, looking away',
      cheer: 'a whimsical little twirl, glancing off the other way with a small aloof smile',
      work: 'facing forward with sleepy eyes, slowly pouring one glowing chemical into another flask at a small table',
    },
    changed: ['splash'],
  },
  catkin: {
    name: 'Catkin blade dancer', race: 'catkin', gender: 'woman', skill: 'Dual Wield', build: 'short, toned, lithe',
    body: 'a short, toned, athletic and lithe figure',
    face: 'a human face with cat ears and no fur, short messy orange hair, green eyes',
    personality: 'mischievous, restless, cheeky',
    expression: 'a playful smirk showing one small fang, often winking',
    colors: [['black leather', '#1b1a1f'], ['bright orange', '#f08a24'], ['ribbon red', '#d42a3a']],
    clothes: 'a cropped black leather corset top, a short orange-lined black cape, fitted black leggings with knife belts, soft ankle boots',
    gear: 'twin curved daggers',
    details: 'freckles across her nose, a red ribbon choker with a little bell',
    poses: {
      splash: 'mid-leap through the air toward the viewer, daggers spread wide, cape flaring, tail curling',
      idle: 'standing on her toes with her weight on one hip, one dagger spinning on a fingertip',
      attack: 'a spinning double slash, body twisted, both daggers trailing arcs',
      hurt: 'knocked back onto one hand, a top strap snapped and the leggings torn, one arm across her chest to cover herself',
      cheer: 'a cheeky victory pose: a peace sign by her winking eye, daggers in the other hand',
      work: 'cooking, tasting: crouched by a campfire pot, sipping from a ladle with her eyes closed happily',
    },
    changed: ['splash'],
  },
  dragonkin: {
    name: 'Dragonkin warlord', img: 'run15', race: 'dragonkin', gender: 'man', skill: 'Polearm', build: 'dragon hunk', furry: 'scales',
    body: 'a fully scaled anthro dragon with a towering, heavily muscled build: a huge chest of smooth belly scales, broad shoulders, thick scaled arms and thighs, a powerful tail',
    face: 'a dragon head with a strong horned snout and swept-back horns, deep crimson scales with a cream-gold belly and throat, glowing amber eyes, a short black mane',
    personality: 'arrogant, regal, possessive; secretly protective',
    expression: 'a haughty half-lidded smirk showing one fang',
    colors: [['crimson scales', '#9e1b1b'], ['obsidian black', '#1a1416'], ['gold', '#c9a23a']],
    clothes: 'an open-chested black and gold warlord coat with a high collar and long tails, a gold pauldron on one shoulder, a wide crimson sash, fitted black leather pants with a visible bulge at the crotch, armored boots',
    gear: 'a great halberd with a gold blade shaped like a dragon wing',
    details: 'gold rings on his horns, a ruby earring',
    poses: {
      splash: 'a deep lunge toward the viewer, the halberd swept back in both hands ready to cleave, tail lashing behind, coat tails flaring, seen from a slightly low angle',
      idle: 'weight on one leg, the halberd planted beside him, free hand on his hip, chin raised',
      attack: 'a wide sweeping halberd cleave to the right, body twisted into the swing',
      hurt: 'driven back onto one knee, bracing on the halberd shaft, snarling, the coat torn open and the pauldron knocked loose',
      cheer: 'arms spread wide, roaring a laugh with smoke curling from his nostrils',
      work: 'leading, between orders: one foot up on a crate, pointing ahead with the halberd, coat tails blowing',
    },
    changed: ['all'],
  },
};

const colorText = cs => cs.map(c => c[0]).join(', ').replace(/, ([^,]*)$/, ' and $1');
// Fur research (E-0041 run 20): name the animal ("anthro wolf") and say what covers the chest ("his furry chest", never "bare"); muscle words carry fur; mass words for bara.
const ANTHRO = { wolfkin: 'anthro wolf', catkin: 'anthro cat' }; // catkin men are furry (designer, 2026-11-03)
// Persona families render as plain words; a family named after a costume word (bishop -> mitre and robes) gets its look-neutral sense here.
const PERSONA_TEXT = { 'bishop cynic': 'bad-boy cynic', 'lecher': 'charming flirt' };
const personaText = p => PERSONA_TEXT[p.toLowerCase()] ?? p.toLowerCase();
export const subject = u => `${u.tone === 'fearsome' ? 'a fearsome' : 'an attractive'} ${u.name.toLowerCase()}${u.furry === true && ANTHRO[u.race] ? `, an ${ANTHRO[u.race]} ${u.gender},` : ''} with ${u.body}; ${u.face}; ${u.expression}; personality: ${u.persona ? personaText(u.persona) + ' archetype, ' : ''}${u.personality}; ${u.details}; wearing ${u.clothes}; carrying ${u.gear}; color scheme: ${colorText(u.colors)}`;
