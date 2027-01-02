# Three captives and three thralls: what the model was given, and its answer

2 January 2027, gpt-6-luna, effort low, $0.0017. Recipes: card 4, thrall-words 2.

## Captive 1: a wolfkin man who works wood

**Given**

```json
{
 "company": "Brotherhood of Chains",
 "who": {
  "name": "Harl Dunmoor",
  "gender": "man",
  "race": "Wolfkin",
  "archetypes": [
   "gentle-giant"
  ],
  "traits": [
   "Strong"
  ],
  "skills": [
   "crafting",
   "handling animals"
  ],
  "standing": "captive"
 },
 "from": "bought at the Captive Market",
 "backgrounds": [
  {
   "key": "farmer",
   "jobs": [
    "shepherd",
    "ploughman"
   ]
  },
  {
   "key": "craftsman",
   "jobs": [
    "carpenter",
    "cooper"
   ]
  },
  {
   "key": "hunter",
   "jobs": [
    "fur trapper",
    "gamekeeper"
   ]
  }
 ]
}
```

**Answer**

- **background:** farmer
- **archetypes:** gentle-giant
- **about:** A careful shepherd with strong hands
- **biography:** He tended sheep and mended their hurdles, working patiently around lambs and using his strength to haul timber. A border patrol caught him on the road.
- **shown-as:** Shepherd

## Captive 2: a southern woman who steals

**Given**

```json
{
 "company": "Brotherhood of Chains",
 "who": {
  "name": "Sefa Marrun",
  "gender": "woman",
  "race": "Southerner",
  "archetypes": [
   "braggart"
  ],
  "traits": [
   "Greedy"
  ],
  "skills": [
   "sneaking and tricks",
   "bargaining"
  ],
  "standing": "captive"
 },
 "from": "given by the Orc Horde",
 "backgrounds": [
  {
   "key": "thief",
   "jobs": [
    "pickpocket",
    "burglar"
   ]
  },
  {
   "key": "merchant",
   "jobs": [
    "spice seller",
    "pawnbroker"
   ]
  },
  {
   "key": "sailor",
   "jobs": [
    "smuggler",
    "ship's cook"
   ]
  }
 ]
}
```

**Answer**

- **background:** thief
- **archetypes:** opportunist / smooth-talker
- **about:** A quick-fingered market pickpocket
- **biography:** Sefa picked pockets in the southern markets, using small tricks and easy bargains to leave with more than she paid for. An Orc patrol caught her after a stallholder recognized her.
- **shown-as:** Pickpocket

## Captive 3: an elf who heals

**Given**

```json
{
 "company": "Brotherhood of Chains",
 "who": {
  "name": "Ilvaren Moss",
  "gender": "man",
  "race": "Elf",
  "archetypes": [
   "zen-master"
  ],
  "traits": [
   "Patient"
  ],
  "skills": [
   "treating wounds",
   "growing things"
  ],
  "standing": "captive"
 },
 "from": "bought at the Captive Market",
 "backgrounds": [
  {
   "key": "healer",
   "jobs": [
    "village healer",
    "army surgeon"
   ]
  },
  {
   "key": "farmer",
   "jobs": [
    "herb grower",
    "orchard keeper"
   ]
  },
  {
   "key": "priest",
   "jobs": [
    "temple priest",
    "chapel keeper"
   ]
  }
 ]
}
```

**Answer**

- **background:** farmer
- **archetypes:** zen-master
- **about:** A patient herb grower
- **biography:** He grew healing herbs beside a village road and treated cuts for travelers, taking each task slowly and never turning away the poor. A raiding band seized him and carried him to the market.
- **shown-as:** Herb grower

## Thrall 3: defiant

**Given**

```json
{
 "who": {
  "name": "Kessra Vane",
  "gender": "woman",
  "race": "Westerner",
  "archetypes": [
   "blunt"
  ],
  "traits": [
   "Brave"
  ],
  "skills": [
   "fighting up close",
   "smithing"
  ],
  "disposition": "defiant",
  "background": "Blacksmith",
  "standing": "thrall"
 }
}
```

**Answer**

- **speech:** loud, sharp, unbowed
- **orders/put-to-bed:** I'll heal. Don't call it surrender.
- **skill/everyday-remark:** This stew could use less water. / That hinge needs a proper hammering.
- **skill/given-a-relic:** Fits well enough. I didn't ask for it. / A fine blade. Still not your friend.
- **skill/own-page:** I was setting that loose rivet straight. / Come to watch, or have a job?
- **skill/put-to-work:** Fine. Point me at the work. / I'll do it. Don't expect thanks.
- **skill/sent-on-a-quest:** Pack the whetstone. The road eats edges. / I'll come back. Keep the forge warm.

## Thrall 4: fearful

**Given**

```json
{
 "who": {
  "name": "Pim Oddwick",
  "gender": "man",
  "race": "Catfolk",
  "archetypes": [
   "coward"
  ],
  "traits": [
   "Quiet"
  ],
  "skills": [
   "cooking",
   "tailoring"
  ],
  "disposition": "fearful",
  "background": "Cook",
  "standing": "thrall"
 }
}
```

**Answer**

- **speech:** Nervous, quick, apologetic
- **orders/put-to-bed:** Sorry, should I lie down now?
- **skill/everyday-remark:** Sorry, the stew's thin; is that trouble? / Rain's coming through the west seam, I think.
- **skill/given-a-relic:** Sorry, this cloak fits; may I keep it? / This needle's fine; is it really mine?
- **skill/own-page:** I was mending cuffs; did I do wrong? / Sorry, did you need me for something?
- **skill/put-to-work:** Yes, I'll start the stitching. Am I in trouble? / Sorry, I'll get the pots ready now.
- **skill/sent-on-a-quest:** I'll pack thread and food; will we come back? / Sorry, who's coming with us on the road?

## Thrall 5: cheerful

**Given**

```json
{
 "who": {
  "name": "Ragnild Torv",
  "gender": "woman",
  "race": "Northerner",
  "archetypes": [
   "team-mom-dad"
  ],
  "traits": [
   "Kind"
  ],
  "skills": [
   "mining",
   "leading people"
  ],
  "disposition": "cheerful-survivor",
  "background": "Miner",
  "standing": "thrall"
 }
}
```

**Answer**

- **speech:** bright, chatty, upbeat
- **orders/put-to-bed:** All right, a warm bed sounds lovely!
- **skill/everyday-remark:** This stew's warm, and that's a fine start. / Rain makes the mine smell fresh, doesn't it?
- **skill/given-a-relic:** Oh, look at that! It fits just right. / A gift to wear? I'll keep it close.
- **skill/own-page:** I was sorting stones; found a pretty one. / Got a minute? Tell me what's new.
- **skill/put-to-work:** Lovely, I'll get everyone moving together. / I'll start where the stone breaks easiest.
- **skill/sent-on-a-quest:** I'll pack extra bread; roads get hungry. / Let's take the high road and come home smiling.
