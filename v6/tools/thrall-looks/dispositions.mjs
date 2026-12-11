// Direction coordinates are activity, warmth, composure, deference and vigilance.
// The face quartet stays in character through the game's neutral/happy/serious/shocked slots.
const directions = {
  'Blind loyalty': [[1, 2, 1, 2, 1], 'steadfast follower', 'a level eager gaze with the face turned toward a cue', 'a swift smile of recognition', 'eyes fixed straight ahead and jaw set', 'eyes snap wide with one brow raised'],
  Brainwashed: [[0, 1, 0, 2, -2], 'fixed cheerful calm', 'a fixed bright smile and slightly unfocused eyes', 'the same smile widens as the shoulders relax', 'smile held narrow under level hazy eyes', 'the smile arrests as both eyebrows rise'],
  'Broken will': [[-2, -1, -1, 2, -2], 'quiet and depleted', 'lowered eyelids and a slack mouth with a lowered chin', 'a small weak smile with the gaze still down', 'the mouth pressed shut as the chin dips', 'shallow open mouth and a flinch through the shoulders'],
  'Captured noble': [[0, -1, 2, -1, 1], 'wounded courtly dignity', 'straight neck and a composed reserved mouth', 'a slight formal smile with head lifted', 'a sharp imperious stare at eye level', 'one startled brow high over a tight mouth'],
  Charmer: [[1, 2, 2, -1, 1], 'social and knowing', 'one eyebrow arched over a knowing half smile', 'an open crooked grin and lifted cheek', 'smile gone, eyes measuring the moment', 'head tips back with both brows raised'],
  'Cheerful survivor': [[2, 2, 1, 0, 0], 'lively and buoyant', 'a bright uneven grin and alert eyes', 'a broad unguarded smile', 'cheeks lower and brow settles into concentration', 'wide eyes and an open laugh of surprise'],
  Cold: [[-1, -2, 2, -1, 0], 'reserved and unreadable', 'cool steady eyes with a neutral mouth', 'the corner of the mouth lifts a little', 'still face and cool narrow eyes', 'eyes open wide for a beat, lips remain flat'],
  'Content in slavery': [[-1, 2, 2, 2, -1], 'glad of a familiar routine', 'at ease with a closed smile and soft eyelids', 'an unhurried smile with lifted cheeks', 'gaze settles and the mouth straightens', 'a small startle followed by a puzzled open mouth'],
  Defiant: [[2, -2, -1, -2, 1], 'angry and unbowed', 'a hard glare and compressed lips', 'a mocking sideways grin', 'teeth bared with drawn eyebrows', 'eyes widen in an angry recoil'],
  Devoted: [[0, 2, 2, 2, 0], 'warm and dedicated', 'an open steady gaze and small warm smile', 'a wide relieved smile', 'gentle brow tightens with resolve', 'startled open lips and a lifted chin'],
  Docile: [[-1, 1, 0, 2, 0], 'unassuming and cooperative', 'soft downward eyes and an accepting expression', 'a shy smile that lifts one cheek', 'quiet concentration with lips held together', 'head withdraws and eyes grow round'],
  Dramatic: [[2, 2, -1, -1, 0], 'theatrical and expansive', 'head tilted and one expressive brow high', 'an expansive laugh with shoulders thrown back', 'an emphatic frown with the chin forward', 'mouth agape and both eyebrows thrown high'],
  'Earnest worker': [[1, 1, 2, 1, 0], 'hardworking and practical', 'a forward attentive gaze with a slight expectant smile', 'a relieved broad smile of a finished task', 'brows draw down toward a point of concentration', 'blinks wide with lips parted in surprise'],
  Enduring: [[-1, 1, 2, 0, 0], 'patient and durable', 'a tired gaze and a small steady smile', 'weathered cheeks rise into a slow grin', 'a firm mouth under settled brows', 'eyes go wide briefly beneath a heavy brow'],
  Fearful: [[0, -1, -2, 1, 2], 'anxious and watchful', 'eyes searching under raised inner brows', 'a fleeting relieved smile and lowered shoulders', 'jaw trembling lightly as eyebrows draw together', 'round eyes and open mouth in a sharp flinch'],
  'Gagged defiant': [[2, -2, -1, -2, 1], 'angry and unbowed', 'a pointed glare and closed tight jaw', 'one cheek lifts with a bitter smirk', 'jaw bunches as the brows close down', 'a wide angry stare and a sharply withdrawn chin'],
  'Gagged obedient': [[-1, 0, 0, 2, 0], 'quiet and acquiescent', 'eyes lowered and lips lightly closed', 'a restrained closed-mouth smile', 'eyebrows angle inward above a level closed mouth', 'eyes open wide and shoulders lift, lips together'],
  Longing: [[-2, 0, -1, 0, -1], 'homesick and faraway', 'eyes focused in the distance above a downturned mouth', 'a faraway smile softens the cheeks', 'sorrow gathers under a fixed stare', 'eyes return sharply to the viewer and lips part'],
  Masochistic: [[1, 1, 2, 1, 0], 'proud of hard work', 'a calm proud smile and chin lifted after hard work', 'a satisfied broad grin with shoulders square', 'brows draw close in concentration', 'a startled blink and head tilt'],
  Menacing: [[-1, -2, 2, -2, 2], 'calm and threatening', 'a slow cool smile beneath a flat deliberate stare', 'one cheek lifts while the unblinking gaze holds', 'eyes narrow and the smile closes', 'chin lifts a little as eyes lock forward'],
  Obsessive: [[0, 1, 0, 1, 2], 'intense and fixated', 'narrow focused eyes and a faint smile held in place', 'lips curve further while the eyes hold their point', 'frown draws in without moving the gaze', 'eyes widen suddenly and shoulders tilt forward'],
  'Perfectly trained': [[0, 0, 2, 2, 1], 'precise and practiced', 'chin level, attentive eyes and a precise composed mouth', 'a small measured smile', 'eyes steady under level eyebrows, jaw set', 'eyes widen while the chin stays level'],
  Resentful: [[0, -2, 0, -2, 1], 'bitter and brooding', 'a turned-down mouth and a sharp sideways stare', 'one lip corner draws back into a tight smirk', 'deep knit brows and pressed lips', 'head recoils but the glare holds'],
  Resigned: [[-2, -1, 1, 1, -1], 'weary and matter of fact', 'hooded tired eyes and a quietly settled mouth', 'a faint brief smile without lifting the chin', 'eyes narrow slightly and the jaw firms', 'a slow lifted brow and slightly parted lips'],
  Schemer: [[0, -1, 2, -2, 2], 'observant and calculating', 'sharp eyes and one corner of the mouth held higher', 'head inclines with an apprising little grin', 'eyes move to the side and mouth settles shut', 'quick widened eyes beneath a crooked brow'],
  Serene: [[-2, 2, 2, 1, -1], 'unhurried and centered', 'relaxed eyelids and a soft level smile', 'cheeks rise slowly into a warm smile', 'quietly lowered brows above an even gaze', 'a small surprised mouth and a gentle head tilt'],
  Shy: [[-1, 0, -1, 1, 1], 'guarded but gentle', 'eyes glance aside and the chin tucks slightly', 'a quick smile with one shoulder lifted', 'chin remains tucked, eyelids lower in resolve', 'eyes grow round and the head dips toward one shoulder'],
  Unruffled: [[-1, 0, 2, 0, -1], 'easy under pressure', 'an even gaze and relaxed uneven mouth', 'a measured smile with one eyebrow up', 'flat steady eyes and a level mouth', 'one high brow and an interested little blink'],
  Violent: [[2, -2, -2, -2, 2], 'volatile and easily angered', 'sharp restless eyes and an immediately set jaw', 'a sudden hard grin with the chin jutting', 'flared nostrils and teeth bared under a lowered brow', 'eyes snap wide as the head jerks back'],
  Willing: [[0, 2, 1, 2, 0], 'calm and choosing the work', 'a quiet open smile with shoulders relaxed', 'a sure satisfied grin', 'even brow and focused lips', 'one raised brow and an open startled smile'],
};

export const direction = Object.fromEntries(Object.entries(directions).map(([key, [axes, description, expression, happy, serious, shocked]]) =>
  [key, { axes, description, expression, faces: { neutral: expression, happy, serious, shocked } }]));

export function distance(a, b) {
  const left = direction[a].axes;
  const right = direction[b].axes;
  return left.reduce((sum, coordinate, index) => sum + (coordinate - right[index]) ** 2 * [1, 1, 1, 1, 0.7][index], 0);
}

const angry = new Set(['Defiant', 'Gagged defiant', 'Resentful', 'Violent', 'Menacing']);
const vulnerable = new Set(['Broken will', 'Fearful', 'Longing', 'Shy', 'Gagged obedient']);
const buoyant = new Set(['Brainwashed', 'Cheerful survivor', 'Charmer', 'Content in slavery', 'Dramatic']);
const service = new Set(['Blind loyalty', 'Brainwashed', 'Content in slavery', 'Devoted', 'Docile', 'Gagged obedient', 'Perfectly trained', 'Willing']);
const openlyAngry = new Set(['Defiant', 'Gagged defiant', 'Resentful', 'Violent']);
const tiredOrBlank = new Set(['Enduring', 'Resigned', 'Cold', 'Broken will', 'Longing']);

export function opposed(a, b) {
  if (a === b) return false;
  return (angry.has(a) && (vulnerable.has(b) || service.has(b)))
    || (angry.has(b) && (vulnerable.has(a) || service.has(a)))
    || (buoyant.has(a) && vulnerable.has(b))
    || (buoyant.has(b) && vulnerable.has(a))
    || (a === 'Masochistic' && openlyAngry.has(b))
    || (b === 'Masochistic' && openlyAngry.has(a))
    || (a === 'Brainwashed' && tiredOrBlank.has(b))
    || (b === 'Brainwashed' && tiredOrBlank.has(a));
}

export function fitCost(a, b) {
  const gap = distance(a, b);
  return gap + Math.max(0, gap - 15) * 3 + (opposed(a, b) ? 120 : 0);
}

const NAMES = ['none', 'light', 'middle', 'heavy'];

function choiceFor(group, name, weight) {
  return group.looks
    .filter(look => look.restraint.weight === weight)
    .sort((a, b) => fitCost(name, a.temperament) - fitCost(name, b.temperament) || a.slot - b.slot)[0];
}

// Add a group using a least-cost reassignment path through four weight quotas.
// The edge i -> j is the least-cost previously assigned group that can move from i to j.
function assignWeight(groups, name, targets, shares) {
  const filled = [0, 0, 0, 0];
  const assignment = new Map();
  const candidates = new Map();
  const cost = (group, weight) => fitCost(name, candidates.get(group)[weight].temperament);
  for (const group of groups) {
    const choices = NAMES.map((weight, i) => shares[i] ? choiceFor(group, name, weight) : undefined);
    candidates.set(group, choices);
    const own = group.looks.find(look => look.temperament === name && shares[NAMES.indexOf(look.restraint.weight)]);
    if (own) {
      const lock = NAMES.indexOf(own.restraint.weight);
      assignment.set(group, { weight: lock, look: own, locked: true });
      filled[lock]++;
    }
  }

  for (const group of groups) {
    if (assignment.has(group)) continue;
    const choices = candidates.get(group);
    const edges = Array.from({ length: 4 }, () => Array(4).fill(undefined));
    for (const [previousGroup, assigned] of assignment) {
      if (assigned.locked) continue;
      const current = assigned.weight;
      candidates.get(previousGroup).forEach((option, next) => {
        if (next === current || !option) return;
        const price = cost(previousGroup, next) - cost(previousGroup, current);
        if (!edges[current][next] || price < edges[current][next].price) {
          edges[current][next] = { group: previousGroup, next, price };
        }
      });
    }

    let best;
    function visit(weights, moves, price) {
      const end = weights.at(-1);
      // Ordinary compromises are cheaper than a quota miss. An opposite expression
      // is more costly than the miss and gets recorded if no better option exists.
      const total = price + 40 * Math.pow(Math.max(0, filled[end] - targets[end] + 1), 0.25);
      if (!best || total < best.total) best = { weights, moves, total };
      edges[end].forEach((move, next) => {
        if (move && !weights.includes(next)) visit([...weights, next], [...moves, move], price + move.price);
      });
    }
    choices.forEach((option, weight) => {
      if (option) visit([weight], [], cost(group, weight));
    });
    if (!best) throw new Error(`${group.key}: no eligible ${name} look`);
    for (const move of best.moves) {
      assignment.set(move.group, { weight: move.next, look: candidates.get(move.group)[move.next], locked: false });
    }
    assignment.set(group, { weight: best.weights[0], look: choices[best.weights[0]], locked: false });
    filled[best.weights.at(-1)]++;
  }
  return { assignment, filled };
}

export function mapDispositions(groups, shares) {
  const audit = {};
  for (const [name, weights] of Object.entries(shares)) {
    const unrounded = weights.map(n => n * groups.length / 100);
    const target = unrounded.map(Math.floor);
    const order = target.map((n, index) => [index, unrounded[index] - n]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    const residual = groups.length - target.reduce((a, b) => a + b, 0);
    for (const [index] of order.slice(0, residual)) target[index]++;
    const { assignment, filled } = assignWeight(groups, name, target, weights);
    const meanFitDistance = [...assignment.values()].reduce((sum, value) => sum + distance(name, value.look.temperament), 0) / groups.length;
    audit[name] = { target, actual: filled, meanFitDistance: Math.round(meanFitDistance * 10) / 10 };
    for (const group of groups) group.dispositions[name] = assignment.get(group).look.id;
  }
  return audit;
}
