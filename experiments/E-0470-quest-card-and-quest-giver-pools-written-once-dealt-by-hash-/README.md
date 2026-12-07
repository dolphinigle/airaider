---
id: E-0470
title: quest card and quest giver pools: written once, dealt by hash, no card AI call
date: 2026-12-07
status: done
type: lab
question: Can written pools (Sonnet, once) replace the end-week quest card call and the side-quest givers, every card dealt text naming its own foe type, and can the run call name the foes in order?
verdict: Yes. 2043 general givers, ~200 a faction, 5185 cards over all 360 LOCATIONs; 3150 of 3150 sampled cards dealt pool text naming their foe type; the run call names foes in order once each foe has its own key (11 of 16 Haiku departures renamed, the rest echoed the look, harmless).
decisions: []
commit:
---

## Question

The designer (D-1103 points 1186, 1187): nobody reads the card titles, hooks or side-quest givers, so drop the end-week card call and deal written text; foes picked by the engine, named by the run (quest runner) call. Would change our minds: pools too thin to cover each LOCATION's foe types (cards falling back to stock text), or the run call naming foes out of order.

## Setup

- `run.mts run` (from v5): Sonnet through the local claude CLI (`callClaude`, sonnet, 600 s), 75 jobs two at a time: 21 general giver batches of 100 by theme, 18 faction batches (two halves of each of the nine factions: officials and common folk), 36 card batches of ten LOCATIONs each (fourteen {foe, title, hook} a LOCATION: three a foe type, the rest naming none). Prompts verbatim in `run.mts`. Raw answers in `raw/` (gitignored).
- `run.mts merge`: givers kept if a role phrase ("a/an/the ...", no digit, under sixty letters), deduped over all pools; cards kept if the shout ends in "!", no digit, no "Elite", the title once a LOCATION. Writes `v5/src/engine/data/quest-givers.json` and `quest-cards.json`.
- Coverage: 150 seeds, a new game and a hard game each, three weeks of boards (3150 cards, raids at home aside): is each card's title from its LOCATION's pool and naming its foe type?
- `lab.mts`: Haiku as the game-AI stand-in, departures on seeds 1-8, card 0 (easy) and card 2 (medium); the run call's `names` and intro. Two zero-context Opus cold reads of `v5/test/prompts/run.txt`.

## Result

- Pools: 2043 general givers (1947 after the dedupe of twenty batches; a 21st, roads and waystations, topped it up), 196-199 a faction, 5185 cards, 14-15 a LOCATION, every LOCATION's every foe type covered (the five-foe LOCATIONs have no "none" entries, unused: every card's type has its own).
- Coverage: 3150 of 3150 cards dealt pool text, all naming their own foe type (a faction card keeps its envoy's stock hook, the title from the pool).
- Run naming, first prompt (a list "in order: a; b; c"): on a five-foe card Haiku read a look's own comma ("Ancestor jade-spear warrior, ancestor spirit (male)") as a foe and every later name slid one foe down. The cold read also found "first" ambiguous and the kind of name unclear (a personal name or a kind). Fixed: each foe under its own key (f1, f2 ...), "a kind of foe in new words (not the words given, not a person's name)".
- Run naming, keyed: all 16 in order; 11 renamed, 5 echoed the look (the fallback is the same look, so nothing is lost). The run prompt rose to about 2750 characters at most (cap 2800); the card call it replaces was about 3000 a board.

Samples (cards):
- `stronghold/ghosts` (Ghosts): **Wraith At The Gate**: Escort travelers past the wraith at the feast hall's gate!
- `wastes/wolfkin-tribes` (none): **Scent Post Mystery**: Find what fouled the scent posts at the Noon Nose Stones!
- `stronghold/orc-horde` (Beasts): **Bear on the Hitch Road**: A bear stalks the Bent-Horn approach; escort herders through!
- `wastes/dragon-throne` (Gargoyles): **Living Statues Walk**: Living statues block the Scute Road; smash their warding idols!
- `waterside/elven-woods` (Beasts): **Boar Under the Boards**: A boar tears up planks on the boardwalks; hunt it down!
- `otherworld/slavers` (Bandits): **Desert Road Outlaws**: Clear the bandits ambushing buyers outside the demon bazaar's gate!

Givers: a dockhands' guild steward, the prior of the frontier priory, a young heir of a trading house, a travelling dentist, a hedge-mage fearing her old master, a temple almoner, the weighmaster, the old woodward, the guild beadle of the ropewalk, a lamplighter of the old city

Faction givers:
- jarldom: a glassblower from the south slope, a knife-grinder from the lower stairs, the Jarl's second daughter
- kingdom: a stable-master at a wayside inn, a tapestry weaver, a peddler of court gossip
- empire: the owner of a cramped inn at the ford, a tanner downwind of the city, a falconer's widow
- isles: a conch-horn blower, the steward of a hilltop villa, the guild-mistress of potters
- tribes: a scarred warrior of the deep forest, a bell-less goatherd, the keeper of the tribe's tallies
- bazaar: the chief of the rug-sellers' hall, the well-warden of the oasis, the Bazaar Master's spymaster
- woods: the tutor of the noble young, a pale lorekeeper with trembling hands, a lady of the silverbark house
- throne: a dealer in cracked claw-caps, a dragonkin court physician, a widow of a dead hoard-counter
- horde: a trader in stolen church bells, a horde scout-master, a boot-maker who sews from raider hides

Lab (keyed):

## seed 2 card 0: Pale Lords of the Lodge (Vampires, easy) ok
- Dragonkin blood-sworn glaive (male) -> Scaled Spearman
- Giant vampire bat -> Dusk Flyer
- Ruby-wand vampire (male) -> Crimson Sorcerer
  intro: Pale lords here. My magic supposedly fails.
## seed 3 card 2: Secure the ancestor mound (Beasts, medium) ok
- Cave bear -> Cavern Growler
- Dire badger -> Burrow Ripper
- Thunder bison -> Storm Ox
- Ridge huntsman, northerner (male) -> Snow Reaver
- Catkin musk-pot trapper (female) -> Musk Prowler
- boss on "Brute" -> Grand Brute
  intro: Beasts at the ancestor mound. Easy coin!
  intro: Bears and bison. Someone always gets hurt.
## seed 6 card 2: Ancestor Totems Wake (Spirits, medium) ok
- Ancestor jade-spear warrior, ancestor spirit (male) -> Jade Shade
- Thorn sprite -> Briar Imp
- Wolfkin bear-shaman (male) -> Pelt Warden
- Catkin totem shaman (female) -> Whisker Seer
- Catkin totem shaman (female) -> Claw Seer
- boss on "Jailer" -> Grand Jailer
  intro: Storm, standing stones, angry spirits. Could be worse.
  intro: Holy light means nothing to them. Stubborn lot.

## Verdict

Written pools serve the cards and givers fully; the card AI call and its prompt are removed (D-1103 point 1186, closes FT-021). The run call names the foes with one key a foe (point 1187).
