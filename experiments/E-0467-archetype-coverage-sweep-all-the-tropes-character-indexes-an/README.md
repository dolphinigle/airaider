---
id: E-0467
title: archetype coverage sweep: All The Tropes character indexes and ten games' casts mapped onto the 136 archetypes
date: 2026-12-06
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: Do the 136 live unit archetypes cover every personality archetype in the trope indexes and in ten games' casts, and if not, which ones are missing?
verdict: Not quite. Five strong gaps (born leader, rival, penitent, haunted veteran, blind loyalist), four medium (reluctant hero, ambitious, hero worshipper, joker; the last two now sit only as aliases), four weak ones, and about ten near-duplicate archetypes to merge. 671 of 781 personality tropes and 262 of 314 characters are already covered.
decisions: []             # none yet: the gap list waits on the designer
commit: c29b59b9a         # the archetypes.json read (unchanged at 008ac4063)
---

## Question

The designer, 2026-12-06, verbatim: "ok while waiting, lets figure ouf if the unit archetypes are sufficient. we have a bunch right? ... pls check if the archetypes are all there. for example, is the archetype of the guy whose blind loyal to his leader (eg heishous in limbus) is in one of the archeytpes? etc" and then "for these, i think we scoured tvtropes for tropes right? are these missing? or did you just not do a thorough job there?"

The live list (`v5/src/engine/data/archetypes.json`, 136 archetypes) comes from E-0215. That sweep read All The Tropes' Stock Characters page and about a dozen indexes, three dere lists, Wikipedia and Theophrastus, then mapped the Nikke and Live A Hero casts. It missed the blind loyalist the designer names. It also folded real archetypes in as aliases. An alias never reaches the AI, so a folded trope is effectively missing.

This sweep goes index by index through All The Tropes and maps ten more games' casts. **What would change our minds:** if nearly every personality trope and character mapped cleanly, the list would be sufficient and only the blind loyalist would need adding. Many stretch fits that cluster on the same few personalities mean real gaps.

**The bar:** a gap is a personality the AI cannot express with any existing archetype, or with a pair of them (the recruit call lets the AI mix two). Plot roles, bodies, jobs, powers, habits and past events are not personalities (D-0616: a Persona is a nature, never a habit, a hobby or an event from the past). A gap gets a plain-English name; the trope name goes in the notes.

## Setup

**Tropes: the whole category tree, through the wiki's API.** tvtropes.org refuses scripts (HTTP 403, as in E-0215) and was not tried again; All The Tropes (allthetropes.org), its fork, was read through the MediaWiki API (`https://allthetropes.org/w/api.php`). Responses were cached, the HTTP client is in `scripts/cat.py` and the category pull in `scripts/pull.py`.

- **`list=categorymembers`, the full member list of 117 categories:**
  - Stock Characters and its subcategories: Always Female, Always Male, Usually Female, Unisex Tropes, Con Man, Elders, Hired Guns, Index of Pupils and Proteges, Loser Archetype, Love Interests, Mentors, Mentor Archetype, Normal People, Sidekick, Stock Japanese Characters, Tomboy, Villains, Youngsters.
  - Characterization Tropes and its personality subcategories: Character Flaw Index, Virtue Index, Ego, Extraversion, Introversion, The Jerk Index, Cynicism, Idealism, The Only Righteous Index of Fanatics, Oh Great a Snark Index, Anger, Fear, Happiness, Sadness, Madness, Intelligence, Love, Motivation Index, Heel Face Index, Knight in Shining Tropes, Pacifist, Tropes About Perverts, Emotion, Internal Conflict, Feminine Ideals, Admiration, Hatred, Index With a Heart of Gold, Envy and Jealousy, Mary Sue, More Than Meets the Eye, Hidden Badass, Goals and Objectives, Identity, Introspection, Smile, Gratitude, Blame, Disgust, Does Not Like This Index, Backstory, Character Development, Kindness from Strangers.
  - Others: Loyalty Tropes, Hero Tropes, Anti-Hero, Anti-HEROES, Comedic Hero, Comedy Tropes (1,295 members, scanned with gag and sound titles filtered out), Authority, Redemption, Harem Characters, Ice Queen Characters, Servant, The Index Team, Five-Man Band, Silence, Seekers, Princely, Princess, Rich Kids, Masculinity, Femininity, Vanity, These Tropes Love to Brag, Badass Servant, Laughter, Corruption, Schoolteachers, Stock British Characters, Western Characters, Mysterious Woman, Unrequited Love, Split Personality, Good Is Dumb, Character Reaction Index, Sir Index of Tropes, Index of Shame, Index Has a Point, Panic, Loyal Animal Companion, Tsundere, Kuudere, Yandere, Dandere, Anime Fan Speak, Trope Names from Japanese, Friendship, Military and Warfare, Betrayal, Sibling, Foil, Characters As Device (975 members).
- **Totals:** 6,300 unique titles, all read by eye. The lists are in `raw/list1.txt` to `raw/list4.txt` and `raw/all-titles-scanned.json`.
- **`action=parse` (wikitext) on about 90 trope pages,** to check the definitions behind the gap calls (`scripts/defs.py`): the loyalty, rival, atoner, veteran, leader, pacifist, mentor, anti-hero, joker and fan tropes.
- **`action=query&titles=`** checked several hundred candidate trope names that were not in the lists, to see which pages exist.

**Dere types.** All The Tropes has pages only for Tsundere, Kuudere, Yandere and Dandere, and no dere index. The rest came from https://fictionhorizon.com/?p=90715 (20 types; WebFetch) plus E-0215's Lingopie and TheSmartLocal lists. A WebSearch for a complete list found nothing better.

**Games.** Two Opus forks each mapped half the casts onto the 136 names: one or two archetypes per character, a fit of good or stretch, and a gap name for every stretch. A shared list of seed gap names kept the two halves consistent. Their raw output is in `work/characters-a.json` and `work/characters-b.json`. `scripts/merge.py` merges them into `characters.json`, renames gaps to the final names and adds the coordinator's second read (`alsoGaps`). That second read is gap evidence on 15 characters still rated good, such as Yusuke (aesthete) and Linhardt (reluctant hero). The casts:

| Game | Characters | Good | Stretch |
|---|---|---|---|
| Limbus Company (12 Sinners, Dante, Vergilius, Charon, 11 alternate-ID groups) | 26 | 18 | 8 |
| Arknights | 52 | 44 | 8 |
| Fire Emblem: Three Houses (every student, Ashen Wolves, staff) | 44 | 38 | 6 |
| Genshin Impact | 59 | 50 | 9 |
| Tokyo Afterschool Summoners | 31 | 29 | 2 |
| Baldur's Gate 3 | 14 | 10 | 4 |
| Dragon Age: Origins | 9 | 7 | 2 |
| Dragon Age: Inquisition | 12 | 10 | 2 |
| Mass Effect 1-3 | 24 | 20 | 4 |
| Darkest Dungeon (hero classes and the Ancestor) | 18 | 15 | 3 |
| Persona 5 Royal (party and confidants) | 25 | 21 | 4 |
| **Total** | **314** | **262** | **52** |

**Fetched and failed.**
- **Fetched:** https://limbuscompany.wiki.gg/wiki/Heishou_Pack, which confirms the Pack's absolute loyalty to the lord whatever the member's own views; https://bg3.wiki/wiki/Minthara; https://darkestdungeon.wiki.gg/wiki/Shieldbreaker; and three web searches.
- **Failed:** https://housamo.wiki/Category:Transients (403), https://tokyoafterschoolsummoners.fandom.com/wiki/Kengo (402), https://megamitensei.fandom.com/wiki/Shinya_Oda (402: Fandom refuses scripts), and trojantimes.org's dere guide (DNS failure).
- **Empty or missing on All The Tropes:** Category:Rivalry Tropes, Teamwork Tropes and Leadership Tropes are empty. Category:Comedic Hero, Feminine Ideals, Rich Kids, Vanity Tropes and Ice Queen Characters have no trope pages. There are no pages named Born Leader, Good Soldier, Blind Loyalty, Fanatical Loyalty, Hopeless Romantic, Free Spirit, Social Climber, Pragmatic Hero, Disney Anti-Hero, or most dere names. The Stock_Characters page is a redirect to its category.

**Rerun:** `python3 scripts/pull.py "<Category>" ...` (writes a members JSON), `python3 scripts/defs.py "<Trope>" ...`, then `python3 scripts/tropes.py` (writes `tropes.json` from the judged list inside it) and `python3 scripts/merge.py` (writes `characters.json` and `gaps.json`).

## Result

**Tropes (`tropes.json`).** Of the 6,300 titles, 781 are ways a person is. Judged against the 136 archetypes:

| Status | Count | Meaning |
|---|---|---|
| covered | 516 | one archetype says it |
| blend | 155 | two archetypes together say it |
| folded | 16 | sits only as an alias of an archetype whose meaning differs |
| missing | 94 | no archetype or pair says it |

The 110 folded or missing tropes cluster on 13 personalities, below. **Dere types** are fully covered: every dere maps to an archetype or an alias whose meaning holds. The exception is goudere, misfiled under earnest rookie.

**Characters (`characters.json`).** 262 of 314 fit well. The 52 stretches cluster on the same 13 personalities. Twenty-one archetypes were never picked for any of the 314 characters. Most are villain or comic types that party casts lack, and that a mercenary roster still wants: affably evil, bad boy, bully, chuunibyou villain, control freak, curmudgeon, dandere, doormat, dumb muscle, freeloader, gyaru, himedere, lecher, opportunist, paper tiger, rookie, secret pervert, sourpuss, spendthrift, yandere, yottadere.

**The designer's example.** The blind loyalist is **missing**. The nearest archetype, loyal retainer ("solemn, dutiful and devoted unto death to the one they serve"), is devotion with its own honour. The Heishou Pack, Gravel and Kujou Sara have handed their conscience to the lord. The forks mapped Hubert, Dedue and Catherine as loyal retainer and rated them good. The Heishou IDs, Gravel and Sara are stretches.

**The gap list (`gaps.json`), ranked.** Evidence is the folded or missing tropes, then the characters rated stretch, plus the coordinator's second read. Every gap is any gender.

| # | Proposed name | Meaning | Tropes | Characters | Not the same as |
|---|---|---|---|---|---|
| 1 | **born leader** | Takes charge without being asked; people fall in behind them, and they carry the weight of every one. | 14: The Leader, A Father to His Men (now a daddy alias), The Captain, Colonel Badass, Commanding Coolness, Benevolent Boss... | 10: Amiya, SilverAsh, Siege, Theresa, Edelgard, Beidou, Mavuika, Gyumao, Shepard (paragon), Joker (P5) | daddy and big brother (both men-only) protect the young; the reliable one is leaned on; kamidere and control freak demand obedience |
| 2 | **rival** | Competitive to the bone; must win at everything and has one person they simply have to beat. | 14: The Rival, Competition Freak, Spirited Competitor (now under woman-only tomboy), Sore Loser, Always Second Best, Driven by Envy... | 5 + 1: Swire, Ferdinand, Kengo, Akechi, Shinya; Leonie | tomboy is woman-only; proud warrior wants glory, blood knight the fight itself |
| 3 | **penitent** | Carries a wrong they once did; works quietly to make up for it and never quite forgives themselves. | 9: The Atoner, Must Make Amends, Guilt Complex, Redemption Quest, Reformed Criminal, It's All My Fault... | 7 + 2: Gilbert, the Dark Urge, Blackwall, Mordin, Thane, Highwayman, Abomination (self-loathing); Gregor, Xiao | honor-bound has never broken its code; shundere is gloom without cause |
| 4 | **haunted veteran** | The war never ended for them; grim and steady, but old memories still catch them off guard. | 7: Shell-Shocked Veteran, Returning War Vet, Survivor Guilt, Broken Hero, Heartbroken Badass, Hurting Hero... | 7: Gregor, Old G Corp. Head Manager (a Gregor ID), Dimitri, Xiao, Loghain, Cullen, Man-at-Arms | jaded is weariness, tough survivor shrugs hardship off, the stoic hides feeling by discipline |
| 5 | **blind loyalist** | Gives their leader total obedience; the boss's word is their conscience, and they do whatever is asked without a second thought. | 7: Psycho Supporter, Just Following Orders, My Country Right or Wrong, The Dragon, Praetorian Guard, Corporate Samurai, Failure Knight | 5: the three Heishou Pack branches, Gravel, Kujou Sara | loyal retainer keeps its own honour; by-the-book follows rules, not a person; inudere is affection; flatterer fawns for gain |
| 6 | **reluctant hero** | Never wanted this fight or this job; would rather be anywhere else, but steps up when it matters. | 11: I Just Want to Be Normal, Reluctant Warrior, Martial Pacifist, Actual Pacifist, Reluctant Ruler, Halfhearted Henchman... | 2 + 2: Dante, Kokomi; Linhardt, Alistair | coward runs; nervous wreck is anxious, not unwilling; gentle giant is slow to anger, not against fighting |
| 7 | **ambitious** | Hungry to rise; every job, friend and favour is a rung on the ladder to the top. | 4 (+3 halves): Ambition Is Evil, The Starscream, The Usurper, Bastard Understudy; Lady Macbeth, Self-Made Man, I Just Want to Be Special | 3 + 4: Gale, Minthara, Sae; SilverAsh, Edelgard, Ningguang, Vivienne | kamidere is already sure they are on top; schemer plots without climbing; opportunist follows the winner |
| 8 | **hero worshipper** (split from nerd) | Idolises someone they look up to, copies them, and lights up at a word of praise from them. | 8: Hero Worshipper, Big Brother Worship, Fan Boy, Ascended Fanboy, Like a God to Me, I Just Want to Be You... | 2 + 2: Leonie, Mishima; Don Quixote, Alois | nerd reads as a hobby otaku; inudere is puppy affection for anyone kind |
| 9 | **joker** (split from trickster) | Always cracking jokes and terrible puns; clowns around to keep everyone laughing, even at the worst moments. | 5: Class Clown, Plucky Comic Relief, Wacky Guy, The Idiot From Osaka, Non-Ironic Clown | 3: Alois, Cyno, Alistair | trickster pranks and outwits; deadpan snarker is dry; showman wants applause |
| 10 | old hand (weak) | Seasoned veteran who teaches the young ones the hard way and is quietly proud when they grow. | 9: Mentor Archetype, The Obi-Wan, Old Soldier, Sergeant Rock, Veteran Instructor, Sink-or-Swim Mentor... | 1 + 1: Jaheira; Vergilius | big brother (alias mentor) and daddy are men's words; onee-san teases. Making big brother any gender may be enough |
| 11 | ruthless pragmatist (weak) | Does whatever works; mercy, honour and rules come second to getting it done. | 3: Combat Pragmatist, Unscrupulous Hero, The Unfettered | 1 + 1: Shepard (renegade); Minthara | knight templar needs a creed; close to heartless sellsword + consummate professional |
| 12 | free spirit (weak) | Goes where the wind blows; hates ties, rules and cages, and lives for being free. | 6: The Drifter, New Age Retro Hippie, I Just Want to Be Free, Rebellious Spirit... | 3: Ling, Venti, Kazuha | laid-back + thrill-seeker gets close |
| 13 | aesthete (weak) | Lives for beauty; judges every person, meal and fight by whether it is beautiful. | 3: Doing It for the Art, Mad Artist, Starving Artist | 3 + 1: Ryōshū, Dusk, Kaveh; Yusuke | borderline hobby, which D-0616 keeps out of a Persona |

**Notes on the gap list:**
- **The past:** penitent and haunted veteran name a past, so per D-0616 they are written as present natures: guilt and amends, and being haunted. The bio keeps the event.
- **Pools and temperaments:** `gaps.json` suggests, for each gap, the personality traits whose pools could hold it and an art temperament. These are Claude's suggestions, not rulings.

**Considered and not proposed** (in `gaps.json`):
- **scared but brave (Cowardly Lion):** once reluctant hero exists, nervous wreck + reluctant hero says it.
- **chatterbox:** E-0215 cut gossip as a habit, and no character needed it.
- **Already said by one archetype:**
  - good soldier: by-the-book's own meaning
  - dutiful heir: honor-bound
- **Already said by a pair or by existing archetypes:**
  - strategist: genius + schemer
  - prude: disciplinarian + zealot
  - determinator: obsessive + tough survivor
  - hedonist: covered in pairs
  - envious: covered by rival and yandere
- **Turned down by the designer in E-0215:** big kid and revolutionary. Their tropes go to genki + airhead and to born leader.

**Aliases to split out or fix:**

| Alias | Now under | Should go to | Why |
|---|---|---|---|
| class clown | trickster | joker | pranks are not clowning |
| hero worshipper, fanboy, fangirl, starstruck fan | nerd | hero worshipper | nerd reads as hobby |
| cowardly lion | coward | nervous wreck + reluctant hero, or its own "scared but brave" | coward is "own skin first" |
| spirited competitor | tomboy | rival | tomboy is woman-only |
| a father to his men | daddy | born leader | the trope is a commander |
| mentor | big brother | old hand, or make big brother any gender | big brother is man-only |
| goudere | earnest rookie | drop | misfiled: the overbearing suitor |
| absent-minded professor | mad scientist | drop (genius + cloudcuckoolander) | scatterbrained, not reckless |
| fatalist | death seeker | drop | The Fatalist believes in destiny |
| good soldier, the determinator, knight in sour armor | by-the-book, earnest rookie, cynic | stay | covered, or the designer's ruling (knight in sour armor) |

**Near-duplicates to merge** (none ruled by the designer):
- **lecher / lusty:** one archetype in two moods.
- **grump / curmudgeon / sourpuss:** three complainers. The designer ruled "grump good".
- **kuudere / the stoic:** the most-used pair, at 15 and 22 picks.
- **dandere / shrinking violet:** dandere was never picked.
- **himedere / spoiled rich:** himedere was never picked.
- **braggart / paper tiger:** paper tiger was never picked.
- **nemuidere into slacker:** laid-back stays as the calm one.
- **zealot / crusader.**
- **deredere / sweetheart.**
- **The three chuunibyou:** chuunibyou villain was never picked.

The designer explicitly kept smug tease and tease, rookie and earnest rookie, foodie and glutton, the three sellswords, cynic and jaded, and schemer and manipulator, so those are not proposed.

## Verdict

The list is close but not sufficient, and the first sweep was not thorough. It read only about 15 of the roughly 117 personality categories now read, so it missed the leader, loyalty, redemption, veteran and rivalry clusters. Five personalities are real holes that both the tropes and the casts need: **born leader, rival, penitent, haunted veteran and blind loyalist**, the designer's example. Four more are medium: **reluctant hero, ambitious, hero worshipper and joker**. The last two exist today only as aliases the AI never sees. Four are weak (old hand, ruthless pragmatist, free spirit, aesthete), and about ten near-duplicates could merge to make room. Nothing is built. The gap list, the split-outs and the merges wait on the designer's cuts, as in E-0215.

## Built and closed (D-1103 point 1145)

The designer: "ok ad all. just making sure, this is ALL of the archetypes right? you did NOT miss any in the sweep, and this is thorough? i dont want to come back to this topic egn".
- **All 13 added** by `scripts/add.py` (straight into E-0215's archetypes-v2.json, as D-0955 added the chuunibyou pair; then E-0215's export.py). 149 archetypes. Each new one sits in two or three trait pools. Five pools reach 15; the rest are 12 to 14. In a deal simulation (every legal pair of traits, 40 seeds, both genders: 21,120 deals) every recruit gets six. Each new archetype shows up in 3.8% to 7.1% of deals; the average is 6/149, 4.0%, and the most-dealt stays laid-back at 8.4%. The aliases that named a new one moved to it (class clown, fanboy and the rest, spirited competitor, a father to his men, mentor, cowardly lion). Goudere, absent-minded professor and fatalist were dropped as misfiled. The merges are not part of "add" and were not made.
- **Closing check (`closure/`):** a fresh agent read 13 differently shaped sources: Jung, Vogler, the Enneagram, the Major Arcana, Theophrastus, commedia dell'arte, D&D 5e traits, CK3, RimWorld, Darkest Dungeon, Battle Brothers, current anime archetype lists, and five more casts. It mapped 435 items, and **found no gap**: 238 match one archetype, 148 a pair, 30 one of the new 13, and 19 are not personalities. The closest calls are curious (nerd + thrill-seeker), peacemaker (sweetheart + zen master) and chatterbox (cut in E-0215). Two meanings were reworded on its advice. Hero worshipper no longer says "lights up at praise" (that is inudere). Loyal retainer now "keeps their own honour", which sets it apart from the blind loyalist. Its confidence is high. About half its items came from memory where pages would not load: CK3, Battle Brothers, Jung, Vogler, the Arcana and the extra casts.
- **Voices:** 26 new sets (13 × man and woman), written to E-0365's writer-brief and recorded per item as D-0954.

## Next

- Show the designer the ranked list, the split-outs and the merges, as before→after, the way E-0215 did. Then write a proposed decision for the ones they keep.
- **Building the kept ones:**
  - Add them to `archetypes.json` (E-0215's `scripts/export.py` path) with a meaning, clashes, talk and temperament.
  - Place them in the trait pools. The pools are 10 to 13 each, so merges or bigger pools make the room.
  - Rerun the deal test.
- **Uncertain:**
  - Most personalities in `characters.json` come from model knowledge, and only five wiki pages were checked. Tokyo Afterschool Summoners and the Limbus alternate IDs are the least certain.
  - Whether a stretch is a real gap is a judgement call. The forks rated generously, so the coordinator's second read adds gap evidence on 15 characters they rated good.
  - The trope verdicts are the coordinator's read of each trope's definition. The roughly 90 definitions checked are the gap-deciding ones.
