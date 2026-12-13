# Brief: the four picture concepts of each event (E-0516, D-1103 point 1505)

You are adding the **four picture concepts ("takes")** to events of a fantasy mercenary-company management game (the player runs a
fort, hires mercs, keeps thralls and captives, sends a squad on quests). Every event is shown with one full painted picture; each event
has four, and the cast's genders pick which one shows. Your takes are the plan the picture prompts are written from later.

The designer, verbatim: "i notice a trend, all the image expressions are samey. i think you want to add to the concept table the image
concepts too for all 4 of each event. then do check theyre VARIED. not all smiling, etc"; "say it has two participants. you can use our
current system of archetypes to randomly assign two archetypes"; "same with body types". Earlier rulings that still hold: "do VARY them
so its less boring, i.e., dont have them in the same "scenario" just different genders"; the art "MAY feature hot men/women as
apporpriate. and most improtantly: VARIETY"; "also do vary the races involved in the iamges."; "give orc women lower piroity".

## Your input
Your chunk file (named in your task) holds one line per event: `concept` (its facts and its moment, written already) and `deal`: its four
takes, each already dealt a **genders** line (who is a man or a woman), a **beat** (which part of the moment it shows), a **framing**, a
**light**, and its **figures**. Each figure has a role ({A}, {B}, "other" or "figure N"), a gender, a **people** (one of the nine:
northerner, westerner, easterner, southerner, wolfkin, catfolk, elf, dragonkin, orc) and an **actor**: a whole character row from the
game's Unit Art Roster (point 1508: "for the actors / archetypes etc i want u to make it like that table"), a merc design (its name, look,
skin, body, fur, archetype family, personality, clothing and colours, its clothing fitting the picture's tone) or, for a thrall or captive,
a thrall design (its rags, restraints, keepsake and job piece). The table was built to the game's quotas and art rules, so the actors are
already varied: keep them.

## What you write, for each take
- **Keep every dealt value** (gender, people, actor, beat, framing, light). The actor's look, body, fur and colours stay as written; its
  clothing stays unless the place fixes the clothes (a bathhouse: towels; a river swim: wet or stripped to the waist; a feast: the same
  clothes, no armour at supper), and its weapons and gear show only where the moment has them. Say the clothing as worn here in
  `wears` (a short phrase from the actor's clothing, or its rags for a thrall). Change one only when the concept fixes it: a
  trigger or the cast names that unit's people, body or personality ("the orc", "a Hunk", "a Shy thrall": use that), or the light cannot
  happen there (indoors: show the dealt weather through a window or door; a winter event keeps snow, cold light or dusk, never summer sun).
  Wolfkin and catfolk are humans with wolf or cat ears and a tail (never furry women; furry men only as kemono); dragonkin have horns and
  some scales; elves pointed ears; orcs green skin and tusks; the four human peoples by their looks.
- **expression** for each figure: specific and visible, coming from its actor's personality and archetype, the moment and the beat: "jaw set, eyes narrowed",
  "mouth open mid-shout", "biting her lip, looking away", "deadpan, one eyebrow up", "eyes shut, dead tired", "wide-eyed, startled",
  "smug half-lidded look", "tearful but holding it in", "scowling at the floor", "awed, mouth slightly open". **Smiles are rare, not banned:** at most
  two of an event's four takes may have a smiling, grinning or laughing {A} (or first figure), and across your whole chunk about 10-20%
  of all figures smile, grin or laugh (a good event's peak may well show joy: proud, relieved, delighted, a quiet smile). A bad event's figures rarely smile at all (unless an archetype like sadist or smug fits).
- **pose** for each figure: a body action, varied (crouching, mid-swing, slumped on a bench, pointing, hauling, arms crossed, turning away).
- **place**: the spot in the scene this take shows; each of the four takes a different spot (the yard by the well, the kitchen doorway,
  the wall walk, the river bank...), all fitting the concept.
- **picture**: 1-2 plain sentences of what the picture shows: who (by role and people) does what, where, in that light and framing.
  The four takes must read as four different pictures, not one scene with the genders swapped.
- Extra people: the dealt "other" figure is an onlooker you may use or drop; a group take may add a background crowd.
- **Thralls and captives**: worn rags, a keepsake, a job piece; restraints only iron, rope or hide (never "leather"); never the sexualised
  one in a hot picture. **Unknowns and strangers who may join** (the Unknowns family): drawn from behind, far off or in shadow, face hidden.
- **The three picture tones** (point 1507; the concept's `picture`): **slice** = ordinary, unglamorised people in plain clothes in an
  everyday moment; **middle** = hot people in an ordinary everyday moment, in flattering everyday outfits that show a little skin (short
  sleeves, miniskirts, shorts, fitted tops, open collars; no bare chests, no deep cleavage); **hot** = hot people in a hot moment (bare
  chests and arms on men; cleavage, bare shoulders, thigh slits on women; no nudity). Write each take's picture to its tone. Adults only,
  never childlike, for every picture.
- No writing, letters or numbers in any picture.

## Output
Append JSON Lines to `/home/irvan/airaider/4/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/takes/<your chunk>.jsonl`,
one line per event, in batches of about 15 events as you go (never hold everything to the end), in the chunk's order:
{"id":"BU-118","takes":[{"take":1,"genders":"A a man, the others men","beat":"...","framing":"...","light":"...","place":"...","figures":[{"role":"{A}","gender":"man","people":"southerner","row":"(the actor's row, copied)","wears":"...","expression":"...","pose":"..."}],"picture":"..."}, ...4 takes]}
Every line valid JSON; every event of your chunk once, with exactly four takes. When done, run
`python3 check_takes.py takes/<your chunk>.jsonl` in that folder, fix what it flags, and reply in under 120 words: events done, the
smile share it printed, and anything you could not fit. Do not edit any other file.
