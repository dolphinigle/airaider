# E-0528 part B: paired samples (same input, both models)


## chat

### chat, seed 1

**grok-4.3 (none)**

```json
{
 "text": "Fine. Roof leaks. Coin still short.",
 "face": "neutral"
}
```

**grok-4.7 (minimal)**

```json
{
 "text": "Holding up. Guild Hall work is quiet, and quiet suits me. The people I owe still want their coin, but I am not running.",
 "face": "neutral"
}
```

### chat, seed 2

**grok-4.3 (none)**

```json
{
 "text": "They swing axes like they never held one before. Two weeks and they might be useful.",
 "face": "serious"
}
```

**grok-4.7 (minimal)**

```json
{
 "text": "They look willing, Captain. I keep my head down and do my share at the yard. If a recruit needs a hand with the loads, I can show the way without making a fuss.",
 "face": "serious"
}
```

### chat, seed 3

**grok-4.3 (none)**

```json
{
 "text": "I grew up on the north road. My family moved camp every month, lived in tents, stole what we needed.",
 "face": "neutral"
}
```

**grok-4.7 (minimal)**

```json
{
 "text": "I grew up on the north road, in cold woods where folk took what travelers left behind. Hunger kept us sharp. I learned to watch, to move quiet, and to finish what I start. That is why I want steady pay, and why I do the work you set before me.",
 "face": "serious"
}
```


## look

### look, seed 1

**grok-4.3 (default)**

```json
{
 "look": 1,
 "clothes": "a long black priest robe torn at the hem over a crimson under-robe, bone prayer beads on a cord, fitted black trousers, straw sandals",
 "colours": [
  7,
  5,
  9
 ],
 "gear": 1,
 "carried": [
  "bow"
 ],
 "name": "Korean ex-priest archer",
 "body": "a bara powerhouse build: massive shoulders and chest under the fitted robe, thick arms, a thick waist, broad fair skin at his wrists below the wide sleeves",
 "face": "a Korean face: black hair in a topknot under a black official's cap, a short beard, fair skin, disdainful single-lidded eyes, a straight nose, a haughty mature face",
 "details": "a long scar across the chest, prayer bead bracelet",
 "expression": "cold cruel gaze",
 "posture": "",
 "vignette": "an abandoned temple hall with broken altar and scattered scrolls",
 "poses": {
  "splash": {
   "from": 2,
   "line": "full draw aimed up the diagonal: front foot planted, back heel up, the body arched back, the bow aimed steeply up the diagonal, the face turned to the viewer"
  },
  "idle": {
   "from": 2,
   "line": "weapon upright at the side: feet apart, the bow held upright at the right side by the grip, the free hand loose at the hip, a level look to the right"
  },
  "windup": {
   "from": 1,
   "line": "bow upright, string half drawn: side-on to the right, feet apart, an arrow nocked, the bow raised upright before the body, the string half drawn to the chest, eyes narrowed"
  },
  "attack": {
   "from": 2,
   "line": "side-on, shot loosed level: side-on on the left, feet planted, the bow loosed level to the right, the arrow just leaving it, one eye narrowed"
  },
  "hurt": {
   "from": 1,
   "line": "weapon hugged to the chest, eyes shut: stumbling back onto the rear foot, the bow hugged to the chest, eyes squeezed shut, top burst open on the chest"
  },
  "victory": {
   "from": 1,
   "line": "gloves pulled tight, a cruel smile: heels together, pulling one glove tight finger by finger at chest height, the bow at the hip, eyes half-lidded, a sweet cruel smile"
  },
  "serious": {
   "from": 1,
   "line": "arms folded, cold stare: feet apart, arms folded, the bow slung on the back, chin down, a cold stare to the right"
  },
  "leisure": {
   "from": 1,
   "line": "reading one small book: Standing, ankles crossed, one small book held open in one hand at chest height, the bow leaning upright against the shoulder, a faint absorbed smile"
  },
  "rest": {
   "from": 1,
   "line": "seiza, slow breathing: Kneeling on the heel
```

**grok-4.7 (minimal)**

```json
{
 "look": "fallen priest: a calm cruel priest of the old capital who still judges men as if heaven answers him",
 "clothes": "bare-chested beneath an open faded white priest robe, a blood-red sash knotted hard at the waist over a white belly band, fitted black trousers, iron bracers, and worn straw sandals",
 "colours": [
  7,
  8,
  "temple white #f4efe4"
 ],
 "gear": 1,
 "carried": [
  "bow"
 ],
 "name": "Easterner priest archer",
 "body": "a bara powerhouse: massive chest and shoulders, thick arms, sculpted abs, a thick waist, heavy legs, broad fair skin",
 "face": "a Korean face: black hair in a severe topknot, a short black beard, fair skin, cold single-lidded eyes, a straight scarred nose, a hard thin mouth, a haughty mature face",
 "details": "a pale chest scar, one broken prayer bead",
 "expression": "a cold cruel half-smile, chin lifted",
 "posture": "",
 "vignette": "a ruined capital shrine, cracked stone lanterns, and torn red banners",
 "poses": {
  "splash": {
   "from": 3,
   "line": "Feet apart, weight on one leg, arms folded high, the bow upright in the crook of one arm, chin lifted, a cruel stare down."
  },
  "idle": {
   "from": 1,
   "line": "Weight on one hip, feet apart, the bow upright in one hand, the other hand on his hip, chin tilted, a calm cruel look right."
  },
  "windup": {
   "from": 1,
   "line": "Side-on right, feet planted apart, one hand gripping the upright bow, the other half-drawing the nocked string to his chest, eyes cold."
  },
  "attack": {
   "from": 2,
   "line": "Side-on on the left, feet planted, both hands still on the bow loosed level right, the arrow just leaving, one eye narrowed."
  },
  "hurt": {
   "from": 1,
   "line": "Stumbling onto his rear foot, both hands hugging the bow, eyes shut, robe bursting open, sleeve and trouser-leg tears, trousers whole."
  },
  "victory": {
   "from": 1,
   "line": "Heels together, one hand smoothing the sash at his chest, the bow upright at his hip in the other, eyes half-lidded, a cruel smile."
  },
  "serious": {
   "from": 1,
   "line": "Feet apart, arms folded, the bow slung upright on his back, chin down, a cold unblinking stare to the right."
  },
  "leisure": {
   "from": 3,
   "line": "Standing, weight on one leg, one prayer bead held up in two fingers, other hand at his side, the bow slung on his back, hushed."
  },
  "rest": {
   "from": 1,
   "line": "Kneeling on his heels, knees together, both hands on his thighs, back straight, the bow leaning upright aga
```

### look, seed 2

**grok-4.3 (default)**

```json
{
 "look": "rival: a zealous outcast sailor who hurls fire at any who slight her kin",
 "clothes": 1,
 "colours": [
  5,
  1,
  7
 ],
 "gear": 3,
 "carried": [
  "staff"
 ],
 "name": "Dragonkin fire zealot",
 "body": "a slender, tall adult build: long legs, a slim waist, a small high bust, slim arms, small straight indigo horns, a slim pale-blue-scaled dragon tail, pale skin",
 "face": "long straight dark-indigo hair with a red cord tied in it, pale skin, determined grey-blue eyes with slit pupils, a small plaster on one cheek, a mature face",
 "details": "silver hoop earring through one horn tip",
 "expression": "fierce determined glare",
 "posture": "",
 "vignette": "a windswept cliff with crashing waves and a burning brazier",
 "poses": {
  "splash": {
   "from": 1,
   "line": "floating a hand's width off the ground, legs together, the bronze siphon-staff in one hand, fire circling the body, hair drifting up, eyes on the viewer"
  },
  "idle": {
   "from": 1,
   "line": "feet apart, the bronze siphon-staff held upright at the right side, the free hand loose at the hip, a level look to the right"
  },
  "windup": {
   "from": 2,
   "line": "side-on, front foot forward, the bronze siphon-staff drawn back beside the ear, elbow up, the free arm pointed to the right to aim, eyes narrowed"
  },
  "attack": {
   "from": 3,
   "line": "a long lunge to the right, back leg straight, the bronze siphon-staff thrust out level at full reach, eyes hard"
  },
  "hurt": {
   "from": 2,
   "line": "rocked onto one heel, a forearm up before the face, the bronze siphon-staff low, a hiss, tears on sleeves and trouser legs"
  },
  "victory": {
   "from": 1,
   "line": "front foot forward, one fist pumped up to shoulder height, mouth open in a cheer, the bronze siphon-staff held low"
  },
  "serious": {
   "from": 1,
   "line": "feet planted, the bronze siphon-staff held up before the chest in both hands, staring right, unblinking"
  },
  "leisure": {
   "from": 2,
   "line": "standing, feet apart, one tankard raised to head height in a toast, the other fist on the hip, the bronze siphon-staff slung on the back"
  },
  "rest": {
   "from": 1,
   "line": "kneeling upright on both knees, the bronze siphon-staff leaning upright against the shoulder",
   "a": "ladle tipping water over head",
   "b": "shaking head, droplets flying"
  },
  "work": {
   "from": 2,
   "line": "standing, feet apart, one ledger open on the forearm, writing with a quill, the bronze siphon-staff slung on
```

**grok-4.7 (minimal)**

```json
{
 "look": "zealot: a cast-out sailor who burns rivals' names off every chart she keeps",
 "clothes": "a fitted black high-collared sailor coat left open over a rust-red cropped bodice, a short black slit skirt over fitted black breeches, a pale-gold sash knotted at the waist, and tall black sea boots",
 "colours": [
  1,
  7,
  6
 ],
 "gear": 3,
 "carried": [
  "siphon-staff"
 ],
 "name": "Dragonkin sea firecaster",
 "body": "pale-skinned slender adult: long legs, slim waist, small high bust, lean arms, short charcoal horns, whip-thin teal tail",
 "face": "long straight dark-teal hair with one eye half-hidden behind a long fringe, pale skin, sly grey eyes with slit pupils, a sly cruel smirk, a mature face",
 "details": "a thin burn scar across one collarbone, one gold hoop",
 "expression": "a sharp zealous glare and cruel smirk",
 "posture": "",
 "vignette": "a burning dock at dusk, coiled rope, a cracked chart chest, drifting sparks",
 "poses": {
  "splash": {
   "from": 2,
   "line": "A deep lunge across the panel, the siphon-staff swept back in both hands, coat streaming, fierce zealous eyes locked on the viewer."
  },
  "idle": {
   "from": 1,
   "line": "Feet apart, the siphon-staff held upright at her right side, free hand loose at the hip, a level sharp glare right."
  },
  "windup": {
   "from": "own",
   "line": "A long lunge starting, back leg planted, the siphon-staff cocked back beside her shoulder, free palm aiming right, eyes narrowed."
  },
  "attack": {
   "from": 3,
   "line": "A long lunge to the right, back leg straight, the siphon-staff thrust out level at full reach, eyes hard and burning."
  },
  "hurt": {
   "from": 2,
   "line": "Rocked onto one heel, forearm up before her face, the siphon-staff held low, a hiss; tears on sleeves, coat, and breeches below the knee."
  },
  "victory": {
   "from": 1,
   "line": "Front foot forward, one fist pumped to shoulder height, mouth open in a fierce cheer, the siphon-staff held low in the other hand."
  },
  "serious": {
   "from": 3,
   "line": "Feet apart, the siphon-staff pointed down toward the right, free hand behind her back, the smile gone, a cold unblinking stare."
  },
  "leisure": {
   "from": 2,
   "line": "Standing, feet apart, one tankard raised to head height, foam slopping, fist on her hip, siphon-staff slung on her back, a fierce grin."
  },
  "rest": {
   "from": "own",
   "line": "Kneeling in seiza, both hands resting on her thighs, the siphon-staff leaning upright against h
```

### look, seed 3

**grok-4.3 (default)**

```json
{
 "look": "kamidere: zealous northern entertainer who crafts sacred tools and demands reverence from all",
 "clothes": 3,
 "colours": [
  3,
  1,
  8
 ],
 "gear": 3,
 "carried": [
  "hammer"
 ],
 "name": "Nordic zealous artisan",
 "body": "a slender adult build: a slim waist, a modest bust, long legs, slim arms, pale skin at the throat and on her bare forearms",
 "face": "a Nordic face: a long straight nose, high broad cheekbones, a soft chin, deep-set pale blue eyes, long ice-blond hair in a single plait, pale skin, a mature face",
 "details": "a small silver hoop earring in one ear",
 "expression": "proud zealous smile",
 "posture": "",
 "vignette": "a river town workshop with scattered tools and carved wooden idols on a bench",
 "poses": {
  "splash": {
   "from": 1,
   "line": "standing tall on wide-planted feet, the hammer planted upright before her, both hands stacked on its top, chin high, a challenging look at the viewer"
  },
  "idle": {
   "from": 1,
   "line": "weight on one hip, feet apart, the hammer upright in one hand, the other hand on the hip, chin tilted, a knowing smile to the right"
  },
  "windup": {
   "from": 1,
   "line": "feet set apart, front foot toward the right, the hammer drawn back upright beside the cheek, point up, the free hand forward, eyes narrowed"
  },
  "attack": {
   "from": 1,
   "line": "a level sweep to the right on a bent front leg, the hammer swung at full reach, jaw set"
  },
  "hurt": {
   "from": 2,
   "line": "twisted aside on one foot by the blow, the hammer flung out for balance, a yelp, tears on her sleeves and stockings"
  },
  "victory": {
   "from": 1,
   "line": "heels together, pulling one glove tight finger by finger at chest height, the hammer at the hip, eyes half-lidded, a sweet cruel smile"
  },
  "serious": {
   "from": 1,
   "line": "feet apart, the hammer planted point-down in front, both hands stacked on its top, chin down, a hard glare to the right"
  },
  "leisure": {
   "from": 2,
   "line": "standing, weight on one leg, one small keepsake held up to the light between two fingers, the hammer slung on the back, wide-eyed and hushed"
  },
  "rest": {
   "from": 1,
   "line": "kneeling on the heels, knees together, the hands on the thighs, the back straight, the hammer leaning upright against the shoulder",
   "a": "eyes closed, breathing in",
   "b": "a slow breath out, the shoulders dropping"
  },
  "work": {
   "from": 2,
   "line": "kneeling on one knee beside one small stool, knocking 
```

**grok-4.7 (minimal)**

```json
{
 "look": "kamidere: river-town singer who names herself a minor goddess and demands worship for every crafted gift she gives",
 "clothes": "a cream linen bodice with a covered neckline and long split sleeves, a bare midriff, a short straw-gold skirt over opaque cream shorts, a hearth-red sash, red wrist ribbons, cream stockings, and birch-bark sandals laced to the knee",
 "colours": [
  1,
  7,
  3
 ],
 "gear": 2,
 "carried": [
  "shipwright's axe"
 ],
 "name": "Northerner divine craftswoman",
 "body": "a slender adult build: slim waist, modest bust, long legs, slim arms, pale skin on her bare midriff and throat",
 "face": "a Nordic face: pale skin, a long straight nose, high broad cheekbones, a soft chin, deep-set pale blue eyes, long ice-blond hair in one plait, a mature face",
 "details": "a river-pearl earring and a thin collarbone scar",
 "expression": "chin lifted in a zealous stage smile",
 "posture": "",
 "vignette": "A lantern-lit river wharf, stacked planks, and a half-built skiff.",
 "poses": {
  "splash": {
   "from": 2,
   "line": "One foot slid behind in a stage curtsy, one hand on her chest, the shipwright's axe held low at her side, chin high, zealous eyes on the viewer."
  },
  "idle": {
   "from": 1,
   "line": "Weight cocked on one hip, feet apart, the shipwright's axe upright in one hand, the other hand on her hip, chin tilted, a knowing smile right."
  },
  "windup": {
   "from": 2,
   "line": "Side-on, feet apart, the shipwright's axe drawn across her body to the opposite hip, edge out, ready to sweep right, eyes narrowed right."
  },
  "attack": {
   "from": 1,
   "line": "A level sweep to the right on a bent front leg, the shipwright's axe swung at full reach, back foot planted, jaw set, eyes hard."
  },
  "hurt": {
   "from": 1,
   "line": "Rocked onto her heels by a blow from the right, one hand to her chest, the axe held up, sleeves, sash and stockings torn, a scandalized gasp."
  },
  "victory": {
   "from": 2,
   "line": "A small stage curtsy, one foot behind, one hand on her chest, the shipwright's axe low at her side, chin high, a prim divine smile."
  },
  "serious": {
   "from": 2,
   "line": "Feet apart, the shipwright's axe pointed down toward the right, her free hand behind her back, the smile gone, a cold zealous stare."
  },
  "leisure": {
   "from": 1,
   "line": "Standing, one hip out, one small hand mirror at her face, her other hand fixing a lock, the axe slung on her back, smug."
  },
  "rest": {
   "from": 1,
 
```
