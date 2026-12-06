# E-0467 closure: a completeness check against sources the sweep did not use

**Question.** Can the 136 live archetypes plus the 13 being added express every common character personality? This check uses sources shaped differently from All The Tropes and the ten game casts.

**Answer.** No new gap. Every item in 13 sources maps to one archetype, a natural pair, or one of the 13. A few are not natures at all. Two of the 13 are near-duplicates of a pair that already exists, and two more partly overlap (below).

## Method

- **The bar.** It is the same as E-0467's. An item is covered if one archetype says it, or if two together say it naturally. Plain trait words are allowed only as a modifier, never to carry the core of the item. Roles, jobs, bodies, habits, past events and stances count as "not a nature" (D-0616).
- **What was mapped.** Each source was read item by item, and each item was mapped onto the archetype names in `v5/src/engine/data/archetypes.json` and `gaps.json`. A script checked every name used, and none was unknown.
- **Which sources.** The sources are value systems, game trait tables, ancient and stage stock types, and five casts the sweep did not map. They are deliberately unlike trope indexes.
- **Not redone.** The All The Tropes categories and the twelve casts were not mapped again. For borderline candidates I checked E-0467's `tropes.json` verdicts, for example Constantly Curious, Motor Mouth, Actual Pacifist and Inferiority Superiority Complex.
- **Files.** `closure.json` holds every item with its verdict and a tally per source. It also lists the nearest misses, the duplicate flags, and the outside evidence for each of the 13.

## Sources: read versus from memory

| Source | Items | How it was read |
|---|---|---|
| Theophrastus, *Characters* (30) | 30 | **Fetched.** Project Gutenberg 58242: table of contents and opening definitions. |
| Commedia dell'arte | 15 | **Fetched.** Wikipedia (first 100k characters). |
| Enneagram, 9 types with levels | 27 | **Partly fetched.** Type keywords from enneagraminstitute.com, and the type 9 levels; the levels for types 1-8 from memory. |
| D&D 5e background tables | 83 | **Partly fetched.** Basic Rules 2014 (six backgrounds, paraphrased by the fetcher); Charlatan, Entertainer, Guild Artisan, Hermit, Outlander, Sailor and Urchin from memory of the PHB. |
| RimWorld traits | 28 | **Fetched.** rimworldwiki.com. |
| Darkest Dungeon quirks | 33 | **Partly fetched.** Quirks from darkestdungeon.wiki.gg; afflictions and virtues from memory. |
| Anime archetypes, dere types, internet types | 36 | **Partly fetched.** whatnerd.com (16 types), pedestrian.tv and search snippets; the rarer dere names from memory. |
| Crusader Kings 3 traits | 27 | **Mostly memory.** The wiki would not render; a search confirmed seven trait names. |
| Battle Brothers traits | 22 | **Memory.** The wikis returned 402 and 403. |
| Jung 12 archetypes | 12 | **Memory.** |
| Vogler archetypes | 8 | **Memory.** |
| Persona Major Arcana | 22 | **Memory.** megatenwiki returned 403. |
| Disco Elysium, Hades 1-2, Honkai: Star Rail, FFXIV, Fire Emblem Engage | 97 | **Memory.** No character pages fetched. |

**Tally (all 435 items).**

| Verdict | Items |
|---|---|
| Covered by one live archetype | 238 |
| Blend of two live archetypes | 148 |
| Said by one of the 13 | 30 |
| Not a nature | 19 |
| **Gap** | **0** |

tvtropes.org was not tried again (it returned 403 in both E-0215 and E-0467). The search found no post-2013 TV Tropes personality trope that the internet-type lists did not already cover: golden retriever, himbo, cinnamon roll, gremlin, woobie and main character syndrome all map.

## Gaps

**Strong: none. Weak: none.**

The nearest misses, which I tested hardest:

| # | Candidate | Sources | Says it | Why it is not a gap |
|---|---|---|---|---|
| 1 | **Curious / inquisitive** | 5: Enneagram 5, Jung Sage and Explorer, the Darkest Dungeon Curious quirk, D&D Sage and Guild Artisan, ATT Constantly Curious | nerd + thrill-seeker (the explorer-scholar), nerd + genius (the investigator), innocent + nerd (wide-eyed) | Nerd's meaning is a love of knowing aimed at one thing, and a second archetype widens it. This is the one item where a reasonable judge could disagree. If the designer wants curiosity as a named nature, the cheapest fix is to reword nerd ("wants to know how everything works, and gushes about it"), not to add an archetype. |
| 2 | **Peacemaker / mediator** | 3: Enneagram 9, the D&D Acolyte, Persona Temperance | sweetheart + zen master; team mom/dad + laid-back | Kind to everyone, plus serene and patient, is the mediator. |
| 3 | **Chatterbox / gossip** | Theophrastus (Garrulous Man, Bore, Newsmonger), the D&D Entertainer, ATT Motor Mouth | genki, deredere or know-it-all with the word talkative | A manner of talking. E-0215 already cut it as a habit, and the designer can revisit that, but it is a ruling, not a hole. |
| 4 | **Ascetic, insecure, envious, pacifist, hopeless romantic, fatalist, everyman** | 2 to 4 each | each says it by a pair, by kekkondere, or by rival or reluctant hero once added | Details are in `closure.json` under `nearestMisses`. |

**Gender coverage.** Every man-only archetype has an any-gender or woman counterpart that carries the same nature:

| Man-only | Counterpart |
|---|---|
| bad boy | delinquent |
| cool guy | kuudere |
| daddy | team mom/dad |
| gentleman | yamato nadeshiko |
| aloof prince | ice queen |
| nice guy | sweetheart |
| himbo | airhead |
| big brother | onee-san |

The one real gender hole is the older tough-love teacher, which old hand fills.

## The 13: outside support and duplicates

**Outside support.** This is the number of the 13 sources here that need each of the 13, counted from `closure.json`:

| Archetype | Sources |
|---|---|
| ambitious | 7 |
| born leader, penitent, aesthete | 6 each |
| free spirit | 5 |
| rival, haunted veteran, old hand | 4 each |
| blind loyalist, hero worshipper, joker, ruthless pragmatist | 3 each |
| reluctant hero | 1 (Honkai: Star Rail's Huohuo and Phainon) |

- **Reluctant hero has the least outside support.** Its case still rests on E-0467's pacifist tropes.
- **Aesthete is better supported than E-0467's "weak" rating suggests.** Its sources are Jung's Creator, Enneagram 4, the D&D Beauty ideal, RimWorld's Tortured artist, Disco Elysium's Art cop and Conceptualization, and Argenti, Orpheus and Ruan Mei.

**Duplicate flags:**

| New archetype | Overlaps | Strength | Note |
|---|---|---|---|
| **blind loyalist** | loyal retainer + by-the-book | high | "Devoted unto death to the one they serve" plus "follows orders to the letter and buries their own wants" nearly says "the boss's word is their conscience". The designer named it, so keep it, but then reword loyal retainer to say it keeps its own judgement, or the two will blur. |
| **ruthless pragmatist** | heartless sellsword + consummate professional | high | The only difference is coin versus results. It is the best cut if pool room is short. |
| free spirit | laid-back + thrill-seeker | medium | It earns its slot only as the any-gender rebel who hates cages, since bad boy is man-only. |
| old hand | big brother (alias mentor, man only), zen master (alias elderly sensei), disciplinarian (alias drill sergeant) | medium | It is needed only as the any-gender tough-love teacher. |
| hero worshipper | inudere | low | Drop "lights up at a word of praise" from its meaning. Inudere already "lives for praise". |
| haunted veteran | the stoic + nervous wreck | low | The pair is jumpy, but not haunted by memory. It stays distinct. |

## Confidence

High that no common personality is missing. Of the 416 items that are natures, about two-thirds map to a single archetype (268, counting the 13). The other 148 map to pairs that read naturally. The only item a strict judge might call a gap is curiosity, and the fix for it is a one-line reword of nerd.

The weak points:
- About half the items were mapped from memory: CK3, Battle Brothers, Jung, Vogler, the Persona arcana, part of the D&D tables, and all five casts. These are well-known lists, so an omission is likelier than a wrong item.
- The verdicts are one coordinator's reading, with no blind second reader.
- The pair test assumes the recruit call's AI blends two meanings faithfully. That has not been measured here.
