---
id: E-0046
title: v5 ability names read as attack names
date: 2026-11-03
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which name line makes the abilities call name moves the way a fantasy game names attacks (Great Cleave), not trade metaphors (Whaler's Due)?
verdict: Variant M ships as D-0335: names come from the move's effect and mods, the merc's personality picks among candidates, and the trade and backstory stay out of the call; Sonnet gets ~18-21 of 24 right.
decisions: [D-0335]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-11-03): "battle abilities name now doesnt feel like attack name. E.g., \"whale's due\" for greatsword. great names are like maybe things like Great Cleave etc right?" The old line asked for a name "in X's voice, from their weapon or old trade", which pulls toward the trade. We would change our minds if the new lines still gave non-attack names in more than a few of 24.

## Setup

- `lab.mts` (variant A) and `lab-b.mts` (variant B) re-run the 24 latest logged abilities prompts from `v5/saves/ai-calls.jsonl`, swapping only the name line. Run them from `v5/` with `npx tsx ../experiments/E-0046-*/lab.mts`.
- Model: Haiku, as the stand-in for Luna.
- Both lines drop "in X's voice" and "or old trade".
  - **A:** "the way a fantasy game names an attack: a word for the blow itself (cleave, sweep, thrust, smash, volley, bolt, slash, burst…) with one from their <weapon>."
  - **B:** "the way a fantasy game names an attack: the word for the blow that fits the weapon and the move, with one from their <weapon>."
- Output goes to `raw/new.txt` (A) and `raw/b.txt` (B).

## Result

**Old (logged; Luna, Haiku, Sonnet):** Whaler's Due, Bone Setter, Open Ledger, Warded Margins, Set It Hard, Slit the Purse, Cold Snuff. Fewer than half read as attacks.

**A (Haiku):** Crossguard Cleave, Pommel Smash, Venom Volley, Rock Smash, Crescent Slash, Shiv Volley, True Edge Sweep, Kite Sweep, Fever Smash.
- 23 of 24 read as attacks.
- The listed words stick: 8 of 24 use Thrust (one of them a bow), and 5 use Smash.
- One miss returned a person's name (Lisbet).

**B (Haiku):** Great Sunder, Reaping Slash, Bedrock Smash, Shiv Hail, Leeching Darts, Festering Fist, Long Draw Shot, Quick Knife Hamstring, Hook and Cleave.
- More varied, and about 19 of 24 read as attacks.
- Misses: Fuller Set, Deep Wick Pare, Forked Storm Drain, Due Bowshot, and Whaler's Lone Edge (the trade still leaks in).

**C (designer's line, verbatim; `lab-c.mts`):** "name: the move's name in a fantasy game that fits the unit, for example, something that the unit can be reasonably imagine shout as they launch the attack. If there are mods, you can use that as part of this name". The designer turned down A's dealt blow words ("i dont like you suggesting blow words").
- Some names are shout-like: Break Their Nerve!, Pine Rot Rain!, Pier-Stone Crush.
- The trade and backstory drive most of them: Interest Due!, Settle the Ledger, Owed Wages Sweep, Harvest What's Owed!, Dockside Rot, Whaler's Tidesplitter. About 10 of 24 read as attacks.

**D (C, with "fits the unit's fighting style and the move"; `lab-d.mts`):** much the same. Settle the Ledger!, Pay the Ferry Sweep, Salt in the Wound!, Whaler's Lone Drop; some good ones (Marrow Splitter, Quarry Crusher, Copper Rain!).

**E (C verbatim, with the trade and backstory left out of this call's input, so the first line reads "Name, a mercenary: wolfkin man."; `lab-e.mts`):** Howling Moonfall, Bedrock Break!, Fang Through the Pack, Vial Rain!, Taste the Rot!, Gut the Beast!, Needle Rain, Blade Rain, Tusk Sweep, Kite Wall Sweep, Boar Spear Skewer, Frostfang Sweep.
- About 22 of 24 read as attack names.
- The race now flavors many of them (moon, fang and maw on the wolfkin).
- The model adds "!" to about 8 of 24.

**F (designer 2026-11-03: deal three words per move as an "e.g.", never forced, in the input so the rule text stays fixed; `lab-f.mts`):**
- Each deal line gains "(e.g. Crush, Slam, Maul)", dealt by a hash from a pool per move shape, plus spell words for magic.
- The name line reads: "name it as a fantasy-skill name: something the character could reasonably shout, and intuitive. You can include a word like the e.g. ones by the move. If it has mods, you can use them in the name too."
- Results: Quarry Maul, Knife Rain!, Purse Nick, Burning Oil Cleave, Hexed Dart Scatter, Warded Sweep. The trade still leaks: Pay What You Owe!, Reap What's Owed, Ward the Ledger!, Bonesetter's Heavy Crush.

**G (F, with the trade and backstory left out of this call's input; `lab-g.mts`):**
- Results: Stonebreaker Maul, Venom Rain, Knife Rain, Greatfang Carve, Bloodhowl Hew, Tusk Pierce, Lone Stalker's Snipe, Festering Hex, Bulwark Cleave, Break Their Nerve.
- About 20 of 24 work.
- Misses: Wolfsbane Cleaving Carve, True Flurry and Slayer Trim. Mod names are used word for word.
- Wolf words stay common on wolfkin.

**H (designer 2026-11-03, verbatim, no e.g. words, full bio in the input; `lab-h.mts`, Haiku):** "Name it as a fantasy-skill name. It should allow someone who only read the ability name to get a rough idea of what the skill does, so things like "Flag the Gate!" is terrible, but "Cleave of the Sea" or even just "Great Cleave" is better. Lore-wise, the mercenary names their own skills, so take their bio into account."
- Results: Whale-Cut Blow, Marrow Splitter, Barrens Vial Rain, Rimeset Blow, Joint Skewer, Copper Knife Rain, Hedge Scatter, Lamp-Oil Skewer.
- Misses: Paid Before the Bodies, Ward of the Hill Stacks, Landlord's Due Shot, Sickle's Due, Slip of the Wick, Salt in the Wound.
- About 15 of 24 tell the move.

**H with Sonnet (`lab-h-sonnet.mts`, an upper bound; Luna sits between Haiku and Sonnet on prose, per memory):**
- Results: Whale-Felling Blow, Barrens Flask Scatter, Saltdock Rockbreaker, Lantern-Oil Skewer, Ferrypole Sweep, Hedgewizard's Dart Flurry, Bonesetter's Heavy Blow, Ferryman's Guarding Sweep, Grave Nick, Frozen Wick Trim.
- About 21 of 24 tell the move.
- Its habit is "<Trade>'s <move>", which repeats on one merc (Bonesetter's ×4).
- Misses: Reap What Is Owed, Rearmost Contract Arrow.

**I (H + a style line; `lab-i-haiku.mts`, `lab-i-sonnet.mts`).** The designer on H: "all them sounds uhh, uncanny? feels wrong? "kampungan" in indo? i think you want to write something to prevent them". Added after H's line: "Make it sound cool, like a signature move in a polished fantasy RPG: grand and stylish. Take the bio's flavor (homeland, beast, element, temper) and leave its chores and household things out."
- **Haiku:** Tidebreaker's Cleave, Harpoon of the Drowned Moon, Brinewake Hammerfall, Crescent of the Hungry Wolf, Starfall of the Open Road, Wrath of the Broken Lance. No homely names are left. Many take the "X of the Y" shape, some are long (Rimefang Maul of the Sunken Fen), and a few no longer tell the move (Reckoning of the Blue Flax).
- **Sonnet:** Leviathan's Fall Strike, Sweep of the Frozen Ford, Brinebreaker Blow, Saltvein Crushing Blow, Hillwolf's Warding Thrust, Pyre Tide Great Sweep, Winterwolf Bonebreaker Strike, Cutpurse's Sapping Throw. About 22 of 24 are grand and tell the move. "Unerring" (from the Accurate mod) repeats.

**J (designer 2026-11-03: "It should be named AFTER what the skill effect is, not necessarily the merc background, but among the name candidates think what the merc in his personality will name it"; `lab-j-*.mts`).**
- The line reads: "a fantasy-skill name for the move, named after what the move does, so someone who reads only the name gets a rough idea of it ("Great Cleave", "Cleave of the Sea"). The mercenary names their own skills: think of a few names, then pick the one this merc, with their personality, would choose. Make it sound cool, like a signature move in a polished fantasy RPG."
- The lab adds a "Personality: X, Y." input line, dealt by hash from the 12 pairs, because logged prompts carry none. The real abilities call has none today.
- **Results:** names say what the move does (Pierce Through the Line, Swift Hamstring Throw, Bedrock Breaker, Skewer Through, Burning Line Skewer). But without I's flavor sentence, homely names return: Debt Collected from the Last Rank, Swift Final Payment, Snuff the Wick, Sickbed Blow.

**K (J plus "grand and stylish, taking the merc's flavor (homeland, beast, element, temper) and leaving chores and household things out"; `lab-k-*.mts`).**
- **Sonnet:** Leviathan's Felling, Marshwolf Bonebreaker, Saltbone Breaker, Rimewolf's Fracture, Unmending Frost Harpoon, Pyre-Hook Impalement, Reckless Thunderbolt, Reckless Dartstorm, Ruinous Hamstring Throw, Toll of the Frozen Tide. Personality shows in the names (Reckless, Pitiless, Merciless). About 21 of 24 work.
- **Haiku:** runs long (Creditor's Unhealing Arrow of the Rear Rank, Salt-Shadow Reaper's Last Shot).

**L (designer 2026-11-03: no Cleave examples, no "make it sound cool", personality examples instead; `lab-l-*.mts`; full bio and a lab personality line):**
- The line reads: "a fantasy-skill name for the move. Based on the move's effect (and mods), think of a few names that tell what it does, then pick the one this merc, with their personality, would choose. For example, humble people give plain, standard names; proud people grand ones; cruel people menacing ones."
- **Results:** the trade leaks back in, on both models: Whaler's Blow, Collect the Debt, Snuff the Wick, Bonesetter's Cut, Kettle Boil-Over. Plain names do appear (Dart Volley, Frost Sweep, Nowhere to Run).

**M (L, with the trade and backstory left out; `lab-m-*.mts`):**
- **Results:** the names tell the move and follow the personality.
  - Plain for the humble: Wide Swing, Heavy Swing, Greatsword Sweep, Scattered Darts, Hamstring Throw.
  - Menacing for the cruel: Skewer Them Both, Mercy Denied, Open Vein, Gut and Pin, Festering Cull.
  - Grand for the proud: Shieldmother's Wrath, Gravefrost Fury, Toll of Steel.
- **New miss: idiom quips** (Off You Go, Whatever Sticks, Pay Dirt, Cold Comfort, Take the Edge Off). About 18 of 24 work on Sonnet.

## Verdict

- **The lever is the input, not the wording.** Every line that kept the merc's trade and backstory produced trade names (Whaler's Due, Collect the Debt).
- **The fix:** leaving them out and giving the personality instead turned the names toward the move and the merc's temper.
- **Shipped as D-0335:** variant M plus "It is a name, not a saying", for the idiom misses.

## Next

Optional. The follow-up it suggests.
