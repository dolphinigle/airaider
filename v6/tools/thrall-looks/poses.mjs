export const roles = [
  'idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate',
  'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack',
];

const carry = {
  lever: ['keeps the implement diagonally along one forearm, working end low', 'tilts the implement inward to keep its end by the ribs'],
  hand: ['holds the implement by its grip beside the working thigh', 'brings the grip inward with the wrist level'],
  pinch: ['cups the small implement securely in the near palm', 'draws the closed palm up beside the ribs'],
  brace: ['cradles the implement from below against one hip', 'shifts the supporting elbows inward and raises it against the ribs'],
  vessel: ['supports the vessel upright with the bail low and its side steadied', 'takes the vessel higher against the body with its opening level'],
  fragile: ['steadies the implement between both palms, just below the ribs', 'turns the implement up toward the sternum with both elbows tucked in'],
  paired: ['holds the two implements together securely against the lower ribs', 'cradles the same pair higher along both forearms'],
  soft: ['carries the material gathered along the lower forearm', 'folds the material up against the body with the opposite wrist'],
};

const idle = [
  ['high-to-low', 'stands high on the front leg with the rear knee soft', 'sinks a little through the knees and draws the rear elbow in'],
  ['braced-turn', 'sets the hips square and turns the shoulders a little away', 'unwinds the shoulders toward the front and shifts the hips back'],
  ['lean-and-rise', 'leans from the waist with the weight on the forward heel', 'straightens the neck and rocks onto the rear leg'],
  ['heel-rock', 'stands right-facing with one heel slightly raised', 'plants that heel, turns the ribs toward the viewer and brings the elbow out'],
  ['coiled-open', 'lowers both knees with a three-quarter twist to the right', 'lifts the right shoulder and straightens the forward leg'],
  ['shoulder-drop', 'squares both shoulders and tucks the chin', 'lets one shoulder drop visibly, straightens the chin and rolls the hips toward it'],
  ['rear-brace', 'plants the rear foot and brings both shoulders behind the front knee', 'shifts onto the front heel and draws the ribs toward it'],
];

const rest = [
  ['ankle-fold', 'lowers one knee to the ground with the other foot planted, props the working forearm on that thigh', 'settles the hip back onto the rear heel, raises the head and draws the working forearm down the same thigh'],
  ['seated-lean', 'sits on the ground with both knees loosely bent, torso tipped backward', 'leans the torso forward and shifts both elbows over the knees while the seat stays grounded'],
  ['side-fold', 'sits on one grounded hip with both knees drawn toward that side, neck stretched to the left', 'turns the head and chest to the right, one shoulder lifting off its resting angle'],
  ['heel-sit', 'sits on the heels with both knees touching the ground and the elbows resting above the thighs', 'rises off the heels into a low tall kneel, elbows drawing inward to the ribs'],
  ['high-kneel', 'rests with one knee against the ground and the other foot angled forward, upright at the waist', 'drops the nearer shoulder and folds the chest forward toward the bent thigh'],
  ['seated-exhale', 'sits with both feet on the ground and one knee a little higher, chin raised and elbows by the ribs', 'draws the chin down and rolls the near shoulder over the high knee'],
];

const leisure = [
  ['turn', 'turns the upper body to examine the worn working grip in the light'],
  ['shake', 'shifts weight to the rear foot and shakes out one tired shoulder'],
  ['balance', 'balances on one leg for a stretch, moving the other heel clear of the ground'],
  ['inspect', 'sits briefly on one heel and studies the fold of the working clothes'],
  ['air', 'lifts the chin to feel the air and opens the shoulders on planted feet'],
  ['roll', 'rolls one ankle above the ground in a shallow one-knee crouch'],
  ['turn-away', 'turns the shoulder away from the work side and looks back at the viewer'],
];

const serious = [
  ['set-square', 'plants both feet, sets the shoulders level and fixes the eyes directly to the right'],
  ['peer', 'pushes the chin forward, turns one shoulder inward and peers to the right beneath settled brows'],
  ['square-rear', 'shifts the weight to the rear heel and squares the face toward the right'],
  ['lower', 'brings the head low behind one shoulder, gaze fixed to the right and knees slightly bent'],
  ['brace-close', 'turns the forward hip in, stands taller and holds the jaw firm'],
  ['stoop', 'bends from the waist with weight over the front foot and holds a focused sideways stare'],
  ['measure', 'stands at a three-quarter angle to the right with one eye narrowed and both forearms drawn close'],
];

const celebrate = [
  ['lift', 'rises tall on the front heel with a bright expression, elbows lifting to present the completed kit'],
  ['bow', 'bows from the waist with one foot a short pace ahead, lifting the face with a satisfied smile'],
  ['sway', 'lets out a small laugh and rocks back so one shoulder rises and the other drops'],
  ['proud', 'squares the shoulders and lifts the chin, feet solid, with a proud half-smile'],
  ['turn', 'swings one heel around, turns the chest toward the viewer and smiles with evident relief'],
  ['settle', 'drops into a breathless half crouch on both heels with a small victorious grin'],
  ['check', 'leans back a little to inspect the work, eyebrows high and a wry smile breaking through'],
];

const hurt = [
  ['side-fold', 'folds sideways at the ribs, near knee bent firmly and eyes half-closed in a wince'],
  ['back-step', 'rocks back on the rear foot with the forward heel lifted, mouth tight and shoulders thrown off square'],
  ['chin-hide', 'braces both heels and tucks the chin behind one raised shoulder, eyes squeezed shut'],
  ['knee-drop', 'braces on one knee with the opposite foot planted, shoulders pitched forward and jaw clenched'],
  ['turn-off', 'turns the chest away sharply and keeps the near boot firmly down, eyebrows pinched and teeth tight'],
  ['stoop-side', 'bows over the forward thigh and draws one elbow close to protect the ribs, jaw tight'],
  ['recoil', 'leans away from the right with the knees bent and the chest pulled upward, flinching'],
];

const walk = [
  ['step-pass', 'Steps right with the near heel ahead, the far foot still back on the toe and hips between both feet', 'Passes on the far foot, near knee bending toward the next step and shoulders turned a little toward the viewer'],
  ['lift-place', 'Leads right with the near knee just lifted and weight upright on the far foot', 'Sets that heel down ahead and leans the torso toward it, far foot drawn up behind'],
  ['watchful-tread', 'Sets a short deliberate rightward step, both knees soft and shoulders lowered', 'Passes the far foot beneath the hips, its toes clear of the ground and the ribs rising'],
  ['heel-and-pivot', 'Travels right with the near foot reaching heel-first and the chest lightly turned away', 'Brings the far foot past the planted heel, chest turning forward and far knee visibly lifted'],
  ['low-march', 'Moves right in a bent-knee step, front foot planted and trailing heel visibly up', 'Raises the passing foot beneath the belly and brings the body higher over the supporting foot'],
  ['drag-step', 'Moves right with the near foot leading and the trailing heel about to leave the ground', 'Bends the trailing knee, drawing its toe clear in a short passing step while the lead foot supports the weight'],
];

const bodyStrikes = [
  ['shoulder-drive', 'turns the right shoulder inward and settles onto the rear heel with the kit held tight to the ribs', 'steps right and rolls the shoulder forward in a compact check, keeping the kit tight against the ribs'],
  ['heel-snap', 'sets all the weight on the left foot and draws the near heel a little below the hips with the kit held tight to the ribs', 'keeps one foot planted and snaps the free heel out low to the right, the kit tight to the ribs'],
  ['elbow-turn', 'bends both knees and draws the near elbow behind the chest with the kit braced along the far forearm', 'turns the ribs right and leads with the near elbow close to the body, the kit braced along the far forearm'],
  ['low-drive', 'drops the hips and closes the shoulders around the kit just above the waist', 'rises through the front leg in a quick forward drive to the right, knees and shoulders opening together while the kit stays held just above the waist'],
  ['side-step-check', 'shifts back from the right, stance narrow with the kit cradled against the near hip', 'slides one foot right and checks with the braced forearms, keeping the kit seated against the near hip'],
];

const toolStrikes = [
  ['short-sweep', 'holds the implement diagonally low with its head behind the wrist and angles the shoulders away', 'turns right and carries the working head low across the front in a short sweep, torso still to the left'],
  ['downward-beat', 'cocks the implement level beside the shoulder, elbows bent within the silhouette', 'leans right and drops the working head in a compact diagonal beat, head ending below the hip'],
  ['turned-arc', 'turns the ribs back with the implement carried across the forearm, working end tucked inward', 'unwinds right and draws the implement out in a short rising arc, head no higher than the shoulder'],
];

const castingStrikes = [
  ['open-close-weave', 'plants the rear foot and lowers the gaze with both elbows closed over the kit', 'turns the kit right through a short horizontal conjuring sign, opening the shoulders and placing the near heel'],
  ['upward-sign', 'sets the kit near the waist and draws both hands down with heels planted and knees bent', 'straightens one leg and raises the kit in both hands in an upward conjuring sign to the right, eyes fixed along the new line'],
  ['low-sigil', 'crouches a little with the kit drawn across the near hip', 'swings the held kit down and forward to the right as the ribs tilt sharply, front heel firm'],
  ['crossed-presentation', 'holds the kit close under the far shoulder and turns the hip away', 'unwinds right and presents the kit flat in front with both forearms braced and one knee leading'],
  ['firm-descent', 'sets the kit upright below the chin and rises a little over the front foot', 'pulls the kit from chin height down in a decisive casting stroke to the right, grounding both heels and fixing the gaze along the stroke'],
  ['free-palm-sign', 'rests the kit under the far arm and gathers the open palm near the collarbone, weight on the rear heel', 'plants the near heel and stretches the open palm forward toward the right in a casting gesture; the kit tucked under the far arm'],
  ['two-finger-mark', 'keeps the kit cradled along the far forearm, near elbow drawn back and both knees bent', 'extends two fingers and traces a compact downward sign to the right with both heels grounded; the kit steady along the far forearm'],
];

const spiritStrikes = [
  ['witness-roll', 'stands tall with the kit flat between both hands and head tipped just below horizontal', 'rolls the head and shoulders right and sweeps the kit outward at waist height in a compact signaling gesture'],
  ['offering-rise', 'drops into a low kneel with the kit raised over the forward thigh', 'rises off the forward thigh and presents the kit level to the right, both wrists turning upward'],
  ['watchful-halt', 'draws the kit under the near elbow and braces both soles, torso half turned away', 'turns a bare open palm out toward the right and lowers the kit under the other forearm, both heels grounded'],
  ['grounded-invocation', 'crouches with the kit cupped between both hands beneath the chin, weight over the near heel', 'straightens the legs and tilts the kit and face together toward the right, forearms separated from the chest'],
  ['reverent-turn', 'lowers the head with the kit held flush to the ribs, one leg braced behind', 'turns off the back foot and opens the forearms, presenting the kit to the right just below shoulder height'],
];

const rangedStrikes = [
  ['low-toss', 'sets the throwing wrist low near the rear thigh and tips the hips back', 'straightens the forward knee and sweeps the throwing hand low toward the right, fingers around the piece'],
  ['side-cast', 'turns the ribs away, drawing the throwing hand sideways at waist height', 'turns back toward the right with the throwing elbow straightening at waist height, the piece still in hand'],
  ['close-flick', 'braces the rear foot with the throwing wrist folded close to the chest', 'shifts to the forward heel and flicks the throwing wrist out toward the right at chest height, piece against the fingertips'],
  ['rising-cast', 'sets the throwing elbow back beside the ribs while keeping the hand below shoulder height', 'raises the forearm on a short upward diagonal to the right, gripping the piece at shoulder height'],
  ['half-kneel-toss', 'settles onto the rear knee with the opposite foot planted and the throwing hand drawn in', 'keeps the rear knee and forward foot grounded while the throwing hand extends to the right from the shoulder'],
];

const lowerLead = line => line.charAt(0).toLowerCase() + line.slice(1);
const join = (...parts) => parts.filter(Boolean).join('; ');
const item = (entry, text) => text.replace(/\b(?:the|same) (?:implement|kit|vessel|material|two implements|pair)\b/g, entry.gear.replace(/^(?:a|an) /, 'the '));
const support = (entry, phase) => item(entry, carry[entry.kind][phase]);

function adapt(text, restraint, moving) {
  if (!restraint.ankles) return text;
  const limit = text.replaceAll(/(?:long|wide|high deliberate|wide deliberate) (step|stride)/gi, 'short $1')
    .replaceAll(/steps wide/gi, 'takes a short side step')
    .replaceAll(/in a wide stance/gi, 'with feet a short pace apart')
    .replaceAll(/both feet around/gi, 'both feet near')
    .replaceAll(/takes a careful heel-first step/gi, 'takes a short heel-first step')
    + ', keeping the ankles close enough for the short ankle chain';
  return restraint.ball ? limit + (moving ? '; the small iron ball trails low by the rear foot'
    : '; the small iron ball rests on the ground beside the rear foot') : limit;
}

// select() is seeded and reserves motion families independently inside each group.
export function writePoses(entry, restraint, combat, select, voice) {
  const ready = select('idle', idle);
  const atRest = select('rest', rest);
  const freeTime = select('leisure', leisure.filter(([key]) => !restraint.ankles || !['roll', 'balance'].includes(key)));
  const focus = select('serious', serious);
  const joy = select('celebrate', celebrate);
  const hit = select('hurt', hurt);
  const stride = select('walk', walk);
  const singleHand = ['pinch', 'hand', 'soft', 'brace'].includes(entry.kind);
  const strikeOptions = combat === 'Magic' ? castingStrikes.filter(([key]) => singleHand || !['free-palm-sign', 'two-finger-mark'].includes(key))
    : combat === 'Spirit' ? spiritStrikes.filter(([key]) => key !== 'watchful-halt' || ['pinch', 'hand', 'soft'].includes(entry.kind))
    : combat === 'Ranged' ? rangedStrikes
    : ['lever', 'hand'].includes(entry.kind) ? [...toolStrikes, ...bodyStrikes] : bodyStrikes;
  const strike = select('attack', strikeOptions.filter(([key]) => !restraint.ankles || key !== 'heel-snap'));
  const idleCarry = support(entry, 0);
  const liftCarry = support(entry, 1);
  const restraintReach = restraint.cue?.includes('forearm’s reach') ? 'both restrained hands stay within a forearm’s reach' : '';
  const role = (text, extra, moving) => {
    const stance = item(entry, text).replace(/\bboot\b/gi, 'foot').replace(/\bboots\b/gi, 'feet');
    return adapt(join(stance, extra, restraintReach), restraint, moving);
  };
  const grounded = entry.kind === 'lever'
    ? item(entry, 'the implement lies along the ground beside the resting knee')
    : item(entry, 'the kit stays cradled just above the lap with both hands');
  const rangedCarry = combat === 'Ranged' ? entry.gear.replace(/^(?:a|an) /, 'the ')
    + ' stays close to the non-throwing side with ' + entry.throwPiece + ' in the throwing hand' : '';
  const poses = {
    idle: role(ready[1], join(idleCarry, voice.faces.neutral)),
    'idle-b': role(ready[2], liftCarry),
    leisure: role(freeTime[1], idleCarry),
    rest: role(atRest[1], grounded),
    'rest-b': role(atRest[2], grounded),
    serious: role(focus[1], join(idleCarry, voice.faces.serious)),
    hurt: role(hit[1], liftCarry, true),
    celebrate: role(joy[1], join(liftCarry, voice.faces.happy), true),
    work: role(entry.a),
    'work-b': role(entry.b),
    walk: role(stride[1], idleCarry, true),
    'walk-b': role(stride[2], idleCarry, true),
    windup: role(strike[1], rangedCarry),
    attack: role(strike[2], rangedCarry, true),
  };
  const splash = adapt(join(entry.splash, voice.expression), restraint, true);
  return {
    splash,
    poses: Object.fromEntries(roles.map(name => [name, lowerLead(poses[name])])),
    families: {
      idle: ready[0], rest: atRest[0], leisure: freeTime[0], serious: focus[0], celebrate: joy[0],
      hurt: hit[0], walk: stride[0], attack: strike[0], work: entry.family, kit: entry.kind,
    },
  };
}
