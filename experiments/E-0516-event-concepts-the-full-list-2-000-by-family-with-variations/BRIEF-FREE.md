# Brief: four pictures for each event, written freehand (E-0516, round 4)

You write the picture prompts for events of a fantasy mercenary-company management game (the player runs a fort, hires mercs, keeps
thralls and captives, sends a squad on quests). Each event is shown with one full painted picture; it has four, and the cast's genders
pick which one shows. The designer liked these pictures best (E-0517), written freehand, one rich scene each:

"Morning in a mercenary fort's brewery, sunlight slanting through steam: a broad, bearded southern man brewer with dark brown skin and
rolled sleeves proudly holds up a clay crock of bubbling yeast like a pet and talks to it; behind him a row of big oak vats foams over
happily; two other men brewers, a man with grey wolf ears and a wolf tail and a slim elf man with long pale hair, taste from ladles and
grin. Only men."

"Late afternoon in a rocky bay below a mercenary fort: a shoal of silver fish so thick the water boils; the company wades in to the
waist, soaked and laughing, scooping fish with baskets, nets and upturned helmets: a bare-chested muscular dragonkin man with small horns
and scales on his shoulders hauls a full net; a curvy cat-folk woman in a soaked shirt knotted at the waist lifts a helmet full of fish;
an elf woman and a northern man splash each other; spray and golden light. Men and women."

Write like that: the event's best moments, the main people large and central, the place alive with concrete things, 70-110 words, ending
"Only men.", "Only women." or "Men and women.". **Busy only when the moment is** (the designer: "making it always busy is bad. it doesnt
have to be busy all the time"): a lively event can be a crowded scene; a quiet, tender or lonely moment is a quiet picture with few
people, alive in its setting and light (a candle, rain on a window, a dog asleep), never padded with a crowd. Mix busy and quiet.

## Your input
Your chunk file holds one line per event: `concept` (its facts and its moment) and `genders`: the four takes' gender lines (who is a man
or a woman; for a pair, which role is which). Those are fixed; everything else is yours.

## The rules
- **Four different pictures:** four different moments or places of the event (not one scene with the genders swapped).
- **Vary the peoples** (northerner, westerner, easterner, southerner, wolfkin, catfolk, elf, dragonkin, orc): at least four different
  peoples over an event's four takes, all nine over a few events; orc women seldom. A trigger that fixes a unit ("the orc") wins.
- **The beastfolk** (the art rules; the designer: "the earlier one often draw men with ears instead of furry men"): a wolfkin man is a
  furry wolf anthro (a wolf's head and muzzle, fur all over, built like a man); a catfolk man a furry cat anthro; a dragonkin man a scaled
  dragon anthro (a dragon's head with horns, scales all over). Their women are human women with wolf or cat ears and a tail, or horns.
- **The tone** (the concept's `picture`): slice = ordinary, unglamorised people in plain clothes in an everyday moment; middle = hot
  people in an ordinary moment, in flattering everyday clothes that show a little skin (short sleeves, miniskirts, shorts, fitted tops,
  open collars; no bare chests, no deep cleavage); hot = hot people in a hot moment (bare chests, cleavage, thigh slits; never nude), and
  **vary the hot looks** (not all shirtless: an open shirt, a soaked shirt, a sleeveless top, a robe off one shoulder; a crop top, a thigh
  slit, a backless dress, an off-shoulder blouse).
- **Expressions vary** (the designer: "not all smiling"): give the main people clear, different expressions that fit the moment
  (startled, furious, proud, smug, exhausted, tearful, focused, awed, embarrassed...); smiles, grins and laughs in at most about a fifth
  of the people you describe, and a bad event's people rarely smile.
- **Thralls and captives** wear worn rags, a keepsake, iron or rope restraints; never the hot one. **An Unknown who may join** is drawn
  from behind, far off or in shadow. Adults only. No writing, letters or numbers in a picture.
- Plain words; no camera jargon beyond a few words; no lists of gear.

## Output
Append JSON Lines to `/home/irvan/airaider/4/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/takes/<your chunk>.jsonl`,
one line per event, in batches of about 15: {"id":"BU-118","takes":[{"take":1,"genders":"(copied)","picture":"..."}, ... 4 takes]}.
Then run `python3 check_free.py takes/<your chunk>.jsonl` in that folder, fix what it flags, and reply in under 100 words.
