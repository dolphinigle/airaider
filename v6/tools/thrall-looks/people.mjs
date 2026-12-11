const shapes = {
  man: {
    bara: 'massively muscular adult man with broad heavy shoulders, thick arms and powerful thighs',
    hunk: 'strong V-tapered adult man with wide shoulders, a full chest and long sturdy legs',
    musclegut: 'heavy muscular adult man with a thick chest, large solid belly and sturdy legs',
    bear: 'big broad adult man with a heavy waist, wide back and thick forearms',
    mature: 'solid mature adult man with a weighted middle and broad strong arms',
    lean: 'long-limbed fit adult man with a firm chest and wiry work-built arms',
    slender: 'tall lithe adult man with long firm limbs and a graceful posture',
  },
  woman: {
    voluptuous: 'full-figured adult woman with a full bust, rounded hips and powerful legs',
    curvy: 'shapely adult woman with rounded hips, a clear waist and toned legs',
    muscular: 'strong adult woman with broad shoulders and defined arms and thighs',
    athletic: 'toned athletic adult woman with strong shoulders and a grounded stance',
    slender: 'tall willowy adult woman with strong long legs and a refined mature bearing',
    thick: 'full-built adult woman with a substantial waist, full thighs and strong arms',
  },
};

const jaws = ['square jaw', 'high cheekbones and a rounded chin', 'broad chin and prominent cheeks',
  'full cheeks and a firm chin', 'diamond-shaped jaw', 'long jaw and angular cheeks',
  'rounded jaw and a prominent brow', 'broad face tapering at the chin', 'long chin and flat cheekbones'];
const noses = ['broad straight nose', 'low broad nose', 'prominent aquiline nose', 'wide blunt nose',
  'straight high nose', 'rounded nose with a low bridge', 'strong hooked nose', 'wide nose with a bent bridge'];
const eyes = ['wide-set dark brown eyes', 'level slate-grey eyes', 'long-lidded amber eyes', 'deep-set hazel eyes',
  'alert warm brown eyes', 'narrow deep brown eyes', 'clear dark eyes under straight brows', 'grey-green eyes under arched brows',
  'widely spaced black-brown eyes', 'heavy-lidded olive-brown eyes', 'deep copper-brown eyes'];
const details = ['a small beauty mark high on one cheek', 'faint freckles along the nose', 'one visibly crooked eyebrow',
  'a shallow healed nick over one eyebrow', 'two fine lines beside the mouth', 'one distinct cheek dimple',
  'a single plain metal ear stud', 'dark freckles on the temples', 'pronounced laugh lines', 'broad even eyebrows'];
const haircuts = {
  man: ['close-cropped at the sides with a textured top', 'swept back over a widow’s peak', 'coiled in a short topknot',
    'cut to the jaw and tucked behind the ears', 'pulled into a low tie', 'closely shaved with a narrow side part',
    'in short loose curls', 'shorn with thick sideburns', 'in loose waves above the collar', 'braided into two short ties',
    'smoothed back in a blunt cut', 'cut short with one forelock'],
  woman: ['in a rolled low chignon', 'in two loose braids', 'cut in a strong jaw-length bob', 'combed back into a high tie',
    'cut in short tight curls', 'in a blunt crop with one long forelock', 'tied in a wrapped side braid',
    'in a thick bun with a center part', 'lying in loose shoulder-length waves', 'bound in a knot above the nape',
    'in a short swept cut', 'in a long straight braid over one shoulder'],
};
const matureHair = ['close grey stubble', 'a trimmed square beard', 'a narrow moustache', 'a pointed short goatee',
  'a clean-shaven jaw', 'a short wide beard', 'a thick moustache and close shave', 'a small chin beard'];
const furHeads = {
  wolfkin: ['a wide wolf head with high triangular ears and a straight muzzle', 'a long blunt wolf muzzle and one rounded ear tip',
    'a square wolf head, broad raised ears and a low heavy muzzle', 'a pointed wolf muzzle and a wide cheek ruff',
    'upright medium wolf ears, a heavy jaw and an angled long muzzle', 'a large wolf head with a short heavy muzzle and a thick neck ruff'],
  catkin: ['a broad feline muzzle and rounded black-tipped ears', 'a blunt tomcat muzzle and wide-set short feline ears',
    'long feline cheek tufts, high tufted ears and a strong feline muzzle', 'a square feline muzzle, triangular ears and wide whisker pads',
    'a sloping feline muzzle with prominent cheek fur and upright ears', 'a short feline muzzle with a wide brow and broad triangular ears'],
  dragonkin: ['a square dragon snout and two broad swept-back horns', 'a long tapering dragon snout and thick ridged horns',
    'a broad dragon snout with a high brow ridge and short flared horns', 'a long blunt dragon snout with two staggered horn ridges',
    'a heavy dragon jaw with forward-pointing horns', 'a noble high-bridged dragon snout, star-shaped brow plates and folded-back horns'],
};
const earsHorns = {
  wolfkin: ['short pricked wolf ears', 'wide tall wolf ears', 'medium wolf ears with darker tips', 'upright wolf ears edged in lighter hairs'],
  catkin: ['broad rounded cat ears', 'high tufted cat ears', 'small upright cat ears with dark edges', 'wide-backed triangular cat ears'],
  dragonkin: ['short smooth swept horns', 'dark ridged horns with outward tips', 'amber horns curved back close to the crown',
    'tall blunt horns angled behind the head', 'two pale side horns with small ridges'],
  elf: ['long high pointed ears', 'long pointed ears angled back', 'prominent pointed ears with slight upturned tips', 'straight tapered ears'],
  orc: ['two strong lower tusks', 'two broad curved lower tusks', 'smooth lower tusks of uneven length', 'two short blunt lower tusks'],
};

const complexion = /\b(?:(?:pale|fair|freckled|warm|deep|light|dark|dusky|weathered|cool|very|snow-pale|porcelain(?:-fair|-pale)?|marble-fair|rosy|ruddy|sun-[\w-]+|wind-[\w-]+|soot-smudged|olive|tan|tanned|brown|golden|copper|rose|russet|pink|umber|ivory|bronze|beige|rich|medium|dusty|bright|soft|[\w-]+-(?:green|brown|tan)|green|leathery|smooth|orc)\s+){1,6}skin\b/gi;
const tail = /\b(?:an?|one) (?:[\p{L}-]+ ){0,8}(?:wolf|cat|dragon|scaled|scaly|furred|furry|striped|ringed)?\s*tail\b/iu;

export function deriveAppearance(source, stockSpec, select, salt) {
  const { race, gender, heritage, skin, body } = source;
  const actualFur = gender === 'man' && (race === 'wolfkin' || race === 'catkin');
  const scaled = gender === 'man' && race === 'dragonkin';
  const shape = shapes[gender][body] ?? shapes[gender][gender === 'man' ? 'hunk' : 'athletic'];
  const traits = [jaws, noses, eyes, details].map((options, i) => select(options, salt + '/features/' + i));
  const hint = stockSpec.face.split(',').map(x => x.trim());
  const tailCue = tail.exec(stockSpec.body)?.[0] ?? (race === 'wolfkin' ? 'a full wolf tail' : race === 'catkin' ? 'a long cat tail' : 'a strong dragon tail');
  const skinCue = [...stockSpec.face.matchAll(complexion), ...stockSpec.body.matchAll(complexion)][0]?.[0]
    ?? (race === 'orc' ? 'warm moss-green orc skin' : skin ? skin + ' skin' : 'lightly tanned skin');
  if (actualFur || scaled) {
    const coat = new RegExp(scaled ? '\\bscales\\b' : '\\bfur\\b', 'i');
    const colorIndex = hint.findIndex(x => coat.test(x) && !/\bno |fur over (?:his|the) crown|^(?:an? )?human face|\bhair\b|\bcrown fur\b|\bwhiskers\b/i.test(x));
    let markings = hint[colorIndex]
      ?? (scaled ? 'olive-bronze scales with a pale sand throat' : race === 'wolfkin' ? 'smoke-grey fur with a pale ruff' : 'brown tabby fur with a pale bib');
    if (colorIndex !== -1 && /\b(?:on|over|along|across|around)\b/i.test(markings)) {
      const bodyPart = '(?:ears?|tail|chest|belly|neck|shoulders?|arms?|back|muzzle|throat|face)';
      const continuation = new RegExp(`^(?:the )?${bodyPart}(?: and (?:the )?${bodyPart})?$`, 'i');
      for (let i = colorIndex + 1; continuation.test(hint[i] ?? ''); i++) markings += ', ' + hint[i];
    }
    const head = select(furHeads[race], salt + '/head');
    const extra = scaled ? 'the same scales cover all exposed limbs and chest' : 'the same short fur covers all exposed limbs and chest';
    return {
      furry: scaled ? 'scales' : true, face: [head, markings, traits[2], 'a mature face', traits[3]].join(', '),
      body: [shape, markings, extra, tailCue].join(', '), complexion: markings,
      hair: head, build: body, tail: tailCue, heritage: null,
    };
  }

  const identityOpener = /^an? ([^:;,]+?) face\s*:/i.exec(stockSpec.face)?.[0];
  const human = ['northerner', 'westerner', 'easterner', 'southerner'].includes(race);
  // Retain the accepted older person's visible ethnic description, rather than
  // interpreting this table's sometimes empty complexion or coarse heritage fields.
  const opener = human ? (identityOpener ?? `a ${heritage ?? 'Western'} face:`) + ' ' : '';
  const hairstyle = select(haircuts[gender], salt + '/hair');
  const colors = human && (race === 'easterner' || race === 'southerner')
    ? ['black', 'blue-black', 'dark brown', 'warm black', 'brown-black']
    : ['ash-brown', 'dark auburn', 'black', 'deep brown', 'silver-grey', 'warm chestnut', 'dark blond', 'copper-brown'];
  const hair = select(colors, salt + '/hair-color') + ' hair ' + hairstyle;
  const racePart = earsHorns[race] ? select(earsHorns[race], salt + '/race') : '';
  const tailPart = ['wolfkin', 'catkin', 'dragonkin'].includes(race) ? tailCue : '';
  const northernHair = race === 'northerner' && gender === 'man' && source.body_hair !== 'no'
    ? source.body_hair === 'light' ? 'light natural body hair on the forearms and chest' : 'natural body hair on the forearms and chest'
    : '';
  return {
    furry: false, complexion: skinCue, tail: tailPart, build: body, hair: hairstyle, heritage: heritage ?? null,
    face: opener + [traits[0], traits[1], traits[2], skinCue, hair, racePart,
      gender === 'man' ? select(matureHair, salt + '/face-hair') : '', traits[3], 'a mature adult face'].filter(Boolean).join(', '),
    body: [shape, skinCue, northernHair, tailPart].filter(Boolean).join(', '),
  };
}

const metal = ['rough hammered iron', 'dull riveted iron', 'brushed dark iron'];
const hide = ['tan rough rawhide tied with cord', 'brown rough rawhide with saddle stitching'];
const lowers = ['rough full-length work trousers', 'patched knee-length breeches', 'thick cloth shorts reaching mid-thigh',
  'straight work trousers with wrapped ankles', 'loose canvas breeches over wrapped shins'];

const cleaned = text => text.replaceAll(/\bleather\b/gi, 'rough hide')
  .replaceAll(/\b(?:ripped|ragged|torn|tattered|frayed|shredded)\b/gi, 'patched')
  .replaceAll(/\btiny\b/gi, 'small')
  .replaceAll(/\b(?:kid|child|young|teenage|petite)\b/gi, 'adult');

export function adaptOutfit(idea, gender, race, pick, salt) {
  const isKin = ['catkin', 'dragonkin', 'wolfkin'].includes(race);
  const source = cleaned(idea.rags.trim().replace(/^[A-Z]/, char => char.toLowerCase()).replace(/[.;\s]+$/, ''));
  const fit = /\b(?:skirt|loincloth|kilt)\b/i.test(source) ? 'skirt or wrap'
    : /\b(?:waistcoat|vest|jerkin|jacket|bodice)\b/i.test(source) ? 'layered with trousers'
    : /\bsleeveless\b/i.test(source) ? 'sleeveless with trousers'
    : /\b(?:smock|tunic|apron|robe)\b/i.test(source) ? 'long top with trousers'
    : /\b(?:fitted|snug|laced|tied)\b/i.test(source) ? 'fitted with trousers' : 'work shirt and trousers';
  const lowerCover = /\b(?:leggings|shorts|breech\w*|trousers|pants)\b/i;
  const addCover = gender === 'woman' && /\b(?:open at the chest|under the bust|bare chest|deep neckline)\b/i.test(source);
  const safeTop = source.replace(/\b(?:a )?bare chest\b/gi, gender === 'woman' ? 'a high opaque cloth shirt' : isKin
    ? race === 'dragonkin' ? 'a bare scaled chest' : 'a bare furry chest' : 'a bare chest')
    .replace(/\b(?:leather|rubber)\b/gi, 'rough hide');
  let clothes = safeTop;
  if (addCover) clothes += ', an opaque undershirt covers the bust';
  if (gender === 'woman' && /\b(?:skirt|loincloth|kilt)\b/i.test(source) && !lowerCover.test(source)) {
    clothes += ', opaque short work trousers cover the upper thighs';
  }
  if (!/\b(?:shorts|trousers|pants|breech\w*|skirt|kilt|leggings|loincloth|wrap skirt)\b/i.test(clothes)) clothes += ', ' + pick(lowers, salt + '/lower');
  if (isKin && !/tail[- ]?(?:hole|slit|opening)|cut for a tail/i.test(clothes)) clothes += ', a plain opening behind the waistband keeps the tail clear';
  return { clothes, fit };
}

const spareCuts = {
  'work shirt and trousers': 'a faded high-buttoned linen work shirt with rolled sleeves, straight thick canvas trousers and wrapped shoes',
  'layered with trousers': 'a close linen shirt beneath a short sleeveless padded vest, straight cloth breeches and soft worn boots',
  'sleeveless with trousers': 'a belted opaque sleeveless work tunic, gathered long wool trousers and simple flat shoes',
  'long top with trousers': 'a sturdy mid-thigh split smock over opaque fitted work trousers and short flat boots',
  'fitted with trousers': 'a tightly laced opaque work jerkin, patched knee-length breeches and calf wraps',
  'skirt or wrap': 'a plain high-neck work shirt, a knee-length cloth wrap over full opaque leggings and wrapped sandals',
};

export function varyOutfit(selected, previous, race, pick, salt) {
  if (previous.filter(fit => fit === selected.fit).length < 2) return selected;
  const unused = Object.entries(spareCuts).filter(([fit]) => !previous.includes(fit));
  const [fit, base] = pick(unused, salt + '/spare-cut');
  return {
    ...selected, fit, clothes: base + (['catkin', 'dragonkin', 'wolfkin'].includes(race)
      ? ', an opening behind the waistband for the tail' : ''),
  };
}

export function mountKeepsake(phrase) {
  const object = cleaned(phrase.trim().replace(/[.;\s]+$/, ''));
  if (/\b(?:thread|ribbon|cord|string|strip|cloth|lock of hair|cravat|tassel)\b/i.test(object)) {
    return object + ', knotted into a short loop on the outer belt';
  }
  if (/\b(?:token|coin|signet|badge|ring|medal|pendant|button|amulet)\b/i.test(object)) {
    return object + ', captured in a small stitched cloth mount at the shoulder';
  }
  return object + ', visible inside a shallow buttoned mesh pouch on the belt';
}

export function restraintFor(weight, gender, entry, pick, salt, ordinals, priorSignatures) {
  const low = 'hanging low on the collarbones with clear space at the throat';
  const raw = pick(hide, salt + '/hide');
  const iron = pick(metal, salt + '/iron');
  if (weight === 'none') return { weight, signature: 'none', worn: '', cue: '', ankles: false };
  if (weight === 'light') {
    const cuff = pick([true, false], salt + '/light');
    return cuff
      ? { weight, signature: 'rawhide cuffs', worn: `a pair of unlinked cuffs of ${raw}`, cue: '', ankles: false }
      : { weight, signature: 'loose collar', worn: `a plain thin ${iron} collar ${low}`, cue: '', ankles: false };
  }
  if (weight === 'middle') return {
    weight, signature: 'collar and manacles',
    worn: `a plain collar of ${raw} ${low} and separate ${iron} wrist manacles`,
    cue: '', ankles: false,
  };

  const signatures = [
    ['shoulder loops', 'two rough iron chains looped over the shoulders and under the arms, joined behind the shoulder blades'],
    ['shoulder loops', 'two rough iron chains looped over the shoulders and under the arms, joined behind the shoulder blades'],
    ['cross-chain', 'one rough iron chain crossing over a shoulder and under the opposite arm'],
    ['iron bracers', 'heavy iron bracers reaching over the lower forearms, linked by loose links below the elbows'],
    ['collar-to-wrist chain', 'a dark iron chain falling from the collar to the short chain between the wrists'],
    ['wrist bar', 'a short iron bar keeping both wrist bracers a little apart'],
    ['upper-torso chain', 'a rough iron chain running around the upper torso and below both shoulders'],
  ];
  const harness = ['gladiator chain harness', 'a loose X of plain iron chain crossing the upper chest, joined in a broad plain ring'];
  // Both arms stay free for paired or long implements. Reserve the restrictive
  // wrist signatures for a few compact work stations that can be performed close together.
  const closeHands = entry.combat !== 'Ranged' && (entry.trade === 'Roguery' && entry.kind === 'pinch' || entry.title === 'Vein marker');
  const available = signatures.filter(([key]) => closeHands || !['wrist bar', 'collar-to-wrist chain', 'iron bracers'].includes(key));
  if (gender === 'man' || ordinals.heavyWomen % 60 === 0) available.push(harness);
  const distinctive = available.filter(([signature]) => !priorSignatures.includes(signature));
  const [signature, piece] = pick(distinctive.length ? distinctive : available, salt + '/signature');
  const ankles = ordinals.heavy % 5 < 2;
  const ball = ankles && Math.floor(ordinals.heavy / 5) % 4 === 0;
  const ankleText = ankles ? ', iron ankle fetters linked by a short slack chain' + (ball ? ' and a small iron ball that rests beside the trailing foot' : '') : '';
  const wrists = ['wrist bar', 'collar-to-wrist chain', 'iron bracers'].includes(signature)
    ? 'keeping both hands within a forearm’s reach'
    : 'the wrist manacles stay separate and the hands can move independently';
  return {
    weight, signature, ankles, ball,
    worn: `a broad ${iron} collar ${low}, thick wrist manacles and ${piece}${ankleText}`,
    cue: `${signature} visible, ${wrists}`,
  };
}

export function usableIdea(idea) {
  const label = idea.look.split(':')[0];
  return !/\b(?:young|youngest|child|boy|girl|teen(?:age)?|petite|mistress|harlot|slaver)\b/i.test(label)
    && !/\b(?:hair|hoop earrings|hat|circlet|belt|sash|scarf|collar|bare neck)\b/i.test(idea.keepsake)
    && !/\b(?:blindfold|gag|brand|latex|nipple|crotchless|chains?|bindings?|manacles|cuffs|collar)\b/i.test(idea.rags);
}

export const oldLifeLabel = idea => idea.look.split(':')[0].trim().replace(/^(?:a|an|the) /i, '');
