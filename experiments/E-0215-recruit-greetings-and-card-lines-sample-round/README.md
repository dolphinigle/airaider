---
id: E-0215
title: Recruit greetings and card lines: sample round
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the recruit call's new greeting (D-0594) and reworked first speech example (D-0598) give short, in-character lines spoken to the leader, a captive's as a captive's, on the Sonnet stand-in?
verdict: "Automatic bar passed on all three rounds: 16/16 greetings pass the check (shipped round: mean 13.6 words, max 17), every card line and remark kept and every card line addressed to the leader, captives defiant, pleading or sullen by their traits. The card line copies its example opener ('Checking on me?' 6, then 4, then 5 of 16); mood traits (Pessimist, Depressive) make many lines gloomy. Tone is the designer's read of sheet.md (pending)."
decisions: [D-0594, D-0598, D-0616, D-0617, D-0618, D-0619, D-0622]
commit:                   # the code/dialogue-lines commit of Job 1
---

## Question

D-0594 adds a `greeting` field to the recruit (reveal) call: the unit's first words to the leader on meeting, by its traits, perhaps nodding to how it was met; a captive greets as a captive. D-0598 makes the first speech example the merc card's line to the leader looking in on it (the designer's "Hey cutie, checking up on me?"), the second a plain remark. The tone is the designer's to judge; this round gives them samples.

Automatic bar, fixed before running: every greeting passes `greetingUtterance` (22 words, 140 characters, no digits or markup); every card line is spoken to the leader; captives read as captives. One prompt fix round at most.

## Setup

- **Build:** branch `code/dialogue-lines` (Job 1 of the brief), the game's own `recruitPrompt` and `checkReply`.
- **Run:** `PREFIX=r3 v5/node_modules/.bin/tsx experiments/E-0215-…/lab.mts` (`--dry` prints the prompts). Answers cached in `raw/<PREFIX>-sonnet-*.json` (gitignored), single-shot, never re-rolled.
- **Model:** Sonnet (medium effort) through `claude -p --json-schema` (`v5/src/ai/claude.ts`, the game's transport, 180 s timeout). No OpenAI, not the game's proxy.
- **Units (hard-coded in `lab.mts`):** 12 recruits and 4 captives made with `newMerc` from seed 2151, each given one lead personality trait (Lustful, Proud, Cruel, Greedy, Craven, Zealous, Cynical, Gregarious, Quiet, Kind, Lazy, Reckless; captives Wrathful, Craven, Deceitful, Lazy) beside one of its rolled ones, and a hand-written ticket line ("a fighter pulled from a burning wagon", "a bound bandit spitting curses"), then the reveal's own `recruitRequest`.
- **Rounds:** r1, the first prompt (one card-line example; the captive state in the card's opening line). r2, the fix round: three card-line examples ("Hey cutie, checking up on me?", "Boss! Got work for me?", "Back again? I'm fine.") and the captive state said only in the greeting line (D-0340 keeps it out of the card's introduction). r3, the shipped prompt: a zero-context reader found "the company's leader" undefined and the card line's moment unclear, so the greeting line now comes first and names "the leader of the mercenary company", and the card line is "to that leader looking in on them later" (wording only, no new rule).
- **Prompts:** rendered in full in `v5/test/prompts/recruit.txt` and `recruit-captive.txt`.

## Result

| | r1 | r2 | r3 (shipped) |
|---|---|---|---|
| greetings passing the check | 16/16 | 16/16 | 16/16 |
| greeting words, mean / max | 12.5 / 16 | 13.1 / 16 | 13.6 / 17 |
| card line words, mean | 6.7 | 6.1 | 5.7 |
| card lines with "Checking on ..." | 6/16 | 4/16 | 5/16 |
| card lines opening "Back again?" | 0 | 4/16 | 1/16 |
| remarks about soup or stew (the remark example's "soup again") | 7/16 | 8/16 | 5/16 |
| fields rejected | none | none | none |

- **Greetings (r3)** read in character and spoken to the leader; most nod to how they were met: "I'd have got out myself, but fine, you have my thanks. Probably." (Proud, pulled from a burning wagon), "Oh no, you found me. Please don't shout. I'll be useful, I swear." (Craven, hiding in the hay loft), "You're the one who bought the round! Bless you, friend. I'll gladly follow such kindness." (Gregarious), "Well, well. You look like trouble, and I like trouble. Lead on, but slowly." (Lustful, Lazy).
- **Captives** are captives: "Untie me, curse you! ...Please. I'll not run, just don't hit me." (Wrathful, Craven), "Go on, gloat. I'll still be smiling when these irons come off." (Deceitful, Cruel), "Tied to a post. Wonderful. I can wait; you'll untie me eventually." (Lazy, Patient).
- **Card lines** are all to the leader: "Come in. Are you hurt?" (Kind), "Well hello, boss. Come to warm me?" (Lustful), "Work, or prayer? Both, likely." (Zealous). The model copies an example opener: "Checking on me?" 6 of 16 in r1, 4 (plus 4 "Back again?") in r2, 5 in r3. Left at that: one fix round, and the designer's own line is the anchor.
- **Weak spots:** mood traits darken many lines (5 of 12 recruits carry Pessimist or Depressive: "We'll probably die, but faithfully.", "Back again? We're doomed anyway."); r03 (Cruel, Sanguine) speaks of itself by name in both its lines ("Pay fairly, and Isolde will gladly hurt anyone you like."); the second remark still leans on "soup again" (as before this change, E-0195).
- **Stock lines (AI off):** every personality trait has two greetings and two card lines, the plain unit three, captives three defiant, three pleading, three sullen, and four card lines; all in `v5/src/engine/quest/dialogue.ts`, each sample's own stock line under it on the sheet.

The designer's sheet: `sheet.md` (round 3, the shipped prompt: each unit's traits, how it was met, tone, greeting, card line, second remark and its stock lines); rounds 1 and 2 in `samples/r1-sheet.md`, `samples/r2-sheet.md`. Data: `samples/cards.json` (r3), `samples/r1-cards.json`, `samples/r2-cards.json`.

## Verdict

The fields work on the stand-in and the check passes everything; whether the tone is right (gloomy moods, the copied openers) is the designer's read of `sheet.md`.

## Next

On the designer's marks: if the copied openers bother them, deal one card-line example by hash per recruit (variety from dealt inputs, the E-0195 lesson) rather than adding words.

## Ideal lines, hand-written (2026-11-14, D-0613)

After the second round (in E-0216) the designer asked for the ideal first: "can you ask opus to generate the ideal dialogues first in the artifact then ill review, once we get the ideal we can figure out the prompt (or rather you)", and "make sure the agent do check nikke/fire emblem heroes,/live a hero for what passes as acceptable \"greetings\"". An Opus writer wrote `ideal-lines.json`: Set A, the 12 sample recruits (an ideal greeting, an alternative, a card line each); Set B, one recruit a personality trait (24); and `research`, 54 real lines said when a character is first obtained (Fire Emblem Heroes 19, from fireemblemwiki.org; Goddess of Victory: NIKKE 20, from the Nikke International fandom wiki's Voicelines pages; Live A Hero 15, from the Japanese fan wiki wikiwiki.jp/live-a-hero, translated by the writer and marked so), with what the three games' lines have in common: the name, a role word or plain skill, one clause of attitude toward the player; none predicts defeat or tells the player to expect little.

Shown to the designer as version 3 of the private artifact (the review page). **Verdict: waiting for the designer's marks. No prompt work until the ideal is agreed; then the recruit prompt, its dealt examples and the stock tables are fitted to the agreed lines.**

### Revision after the designer's read (2026-11-14, D-0614)

The designer: "not everyone has to say their name. the dialogues feels too much people pleaser though, its weird. our settings is different than feh/nikke/etc where the recruits wANTS the join, here its a combination, sure some WANTS to join, but others are like \"i heard this opportunity\" etc?" and "in particular really missing mean responses. dont we have the archetypes / personas?". `ideal-lines.json` was rewritten: every greeting has a `stance` (heard you're hiring, strictly business, sizing you up, you need me, owes you, nowhere better to be, trial run, eager: none over a fifth of a set, eager the rarest), `named` (half give the first name) and `mean` (5 of 12 in Set A, 9 of 24 in Set B, 19 of 36 in Set C); a new **Set C** is written from 36 rows of the unit art table (E-0208: archetype family, personality, twist; 35 families, 18 from the mean or cold ones), to show what an archetype and a twist give against one trait word; and the research gained 14 verbatim first-meeting lines of Mount & Blade: Warband tavern companions (mountandblade.fandom.com), the closer model for this setting: the recruit opens with its own situation or a question, only braggarts lead with a name, nobody flatters the player, the skill comes as a plain fact with the recruit's own terms. The writer's note: Set C reads clearly stronger than Set B, because a twist gives each line a concrete situation and gives the meanness a reason.

Shown as version 4 of the review page. **Verdict: waiting for the designer's marks, and for the designer's word on whether a merc gets an archetype and a twist of its own.**

## The archetype list and the trait pools (2026-11-14, D-0616, D-0617)

For the Persona rework the designer asked for "a FULL LIST of character archetypes (eg from tvtropes, etc)" and then set the mapping: a pool of several archetypes for each personality trait, six dealt evenly over a unit's traits, the AI free to mix. An Opus researcher wrote `archetypes.json`: **129 archetypes** (each with aliases, a one-line meaning, a family, a gender where the word has one, its source, whether the art table has it, a sample Persona, the traits whose pools hold it and the traits it clashes with), `byTrait` (24 pools of 10 to 12; an archetype sits in 1 to 4 pools; at most 3 of a family in a pool), 12 mixed and 6 single example Personas each from a real deal, and a simulated deal over every legal combination of two and three traits (2,024 combinations x 300 seeds = 607,200 deals): every unit gets six, none is never dealt, the most-offered is earnest hard worker at 8.9%. Sources really read: All The Tropes (the TV Tropes fork; tvtropes.org itself refused), TheSmartLocal's and Lingopie's dere lists, Wikipedia (stock character, commedia dell'arte, miles gloriosus, gyaru, himbo, chuunibyou, tsundere), Theophrastus' Characters (Project Gutenberg), and the game's art table (62 of its 63 families map to an archetype or an alias). The researcher's caveat: for many entries the source page only lists the trope and the one-line meaning is the researcher's own.

Shown to the designer as the private artifact "Archetype Pools" (https://claude.ai/artifact/RjjzHB5EXVnV1tFaVx5Qf1). **Verdict: waiting for the designer's cuts and moves; nothing built.** Claude's two calls on the researcher's open points: the deal filters gendered words by the unit's gender; the AI may mix any two of its six, across traits.

### The designer's rulings on the labels (2026-11-14)

"do this: for each chracter in live a hero and nikke, assign them an archetype or find their archetype. then ensure that archetype is in the list.", "also for each, if its a combination fo two (eg hero otaku) do split them", "but for the splits propose to me first." The split proposal (compound labels into atoms) was put in chat; the designer's rulings, verbatim: "mad scientist keep. brilliant -> genius good. heartless sellsword keep. psycho good. mercenary should change to mercenary professional or something -- is professional here? masochist good. coward good. jerk good. cynic good. secret pervert keep, too funny. affably evil good, keep. noble demon kinda unsure, probaly ok. workaholic good. earnest rookie keep both rookie and earnest rookie. idealist ogod. grump good. smug tease keep, add tease. smug good. blunt good. snob good. spoiled rich add. schemer good. rogue good. braggart good. slacker good. saint good. shameless flirt keep. cynic good, jaded add. deadpan snarker keep. tough survivor keep. consummate professional keep. wild barbarian keep. big sister ensure is there (onee-san archetype)." and "gentle giant is fine".

Applied as: brilliant but lazy → genius (+ slacker); psycho for hire → psycho; in it for the money → mercenary professional (heartless sellsword and consummate professional kept); combat sadomasochist → masochist; the three cowards → coward; jerk with a heart of gold → jerk; knight in sour armor and jaded cynic → cynic, jaded added; noble demon removed (read from "probaly ok"; Claude's reading); earnest hard worker → workaholic; rookie added beside earnest rookie; wide-eyed idealist → idealist; gruff grump → grump; tease added beside smug tease; smug snake → smug; brutally honest → blunt; spoiled rich snob → snob, spoiled rich added; smiling schemer → schemer; lovable rogue → rogue; braggart soldier → braggart; lazy slacker → slacker; holy saint → saint; hero otaku → otaku (the designer's own example); onee-san keeps its name with "big sister" as its first alias; gentle giant kept. Labels the designer did not name (strict disciplinarian, strict perfectionist, silent protector, extreme doormat, proud warrior, big brother mentor, boisterous bruiser, innocent sweetheart) are left as they were. The researcher rebuilds the pools, reruns the deal simulation and writes a `renames` map so the two character files (Nikke, Live A Hero), assigned with the old labels, can be translated.

### The two games' characters and the second round of label rulings (2026-11-14)

Two Opus researchers assigned every character an archetype (one, or two for a blend) from the list: `nikke-characters.json` (149 characters, from the Nikke fandom wiki's API) and `lah-characters.json` (124, from the Japanese Live A Hero wiki, translated by the researcher; the English spellings are its romanisations). `scripts/translate.py` relabels a file to the current list (`*-v2.json`), `scripts/page.py` builds the page. Between them the files proposed seven new labels. The designer's rulings, verbatim:

> inuedere good. spendthrift good. adventurer should change to thrillseeker or something like that. by-the-book good. big kid bad. glutton good. revolutionary bad. team mom change to team mom/dad. otaku should probably change to either nerd or obsessed with something or both. the unruled labels up to u.

Applied as: **added** inudere, spendthrift, thrill-seeker (the proposed adventurer, renamed), by-the-book, glutton (Claude's reading of "glutton good": its own archetype beside foodie, as with the other "good" labels; the alternative was an alias of foodie); **not added** big kid, revolutionary (their characters keep their other label or the nearest one); **team mom → team mom/dad**, any gender (a woman is dealt "team mom", a man "team dad"); **otaku → nerd**, with obsessive kept as the "obsessed with something" one (Claude's choice of "both"). The unruled labels, Claude's call: strict disciplinarian → disciplinarian, strict perfectionist → perfectionist, extreme doormat → doormat, innocent sweetheart → innocent (sweetheart is already its own), big brother mentor → big brother (the pair of big sister); silent protector, proud warrior and boisterous bruiser keep their names (stock names, like the designer's kept "wild barbarian" and "tough survivor").

## The Persona build and its sample round (2026-11-14, D-0619)

**Built** (branch `code/persona-archetype`): `scripts/export.py` writes the engine's `v5/src/engine/data/archetypes.json` (134 archetypes: name, meaning, gender, gendered words, clashes; the 24 pools). `v5/src/engine/roster/archetypes.ts` deals six by hash of `${seed}:${id}` (6 / 3+3 / 2+2+2 over the personality traits; clashes, duplicates and the other gender's words skipped; "team mom" / "team dad"), no rng draw; a rolled unit's Persona is the first dealt archetype's name and `m.archetypes` holds it (the AI-off fallback; the golden did not move). The recruit call lists the six, each with the trait that dealt it and its meaning, asks `archetypes` (one or two of them, just before `persona` in the schema) and a Persona of two to five words, a word added only for a personality trait the archetypes leave out; the D-0548 openers are gone. The check: one or two distinct dealt names; the Persona one line of 4 to 60 characters, a closing full stop dropped. A test deals every legal hand of one, two and three traits (2,048) for each gender on three seeds: always six distinct, from the hand's pools, evenly spread, none clashing, no wrong-gender word.

**Run:** `ROUND=2 v5/node_modules/.bin/tsx experiments/E-0215-…/persona-lab.mts` (`--dry` writes only the cold-read prompts, `samples/persona-prompts.txt`: a one-, a two- and a three-trait recruit and a captive). 30 hard-coded recruits (p01-p30: 8 of one personality trait, 12 of two, 10 of three; 15 women, 15 men; all 24 traits; rolled mood and body traits kept) from seed 2152, Sonnet stand-in, single-shot, cached in `raw/persona-r<N>-sonnet-*.json`. Every input and every field the call wrote is kept: `samples/persona-round1.json`/`.md`, `samples/persona-round2.json`/`.md`. Counts: `scripts/persona_counts.py <N>`, checked by eye.

**Round 1** (the first prompt). No field rejected in any of the 30 replies; no sample copied word for word. 27 of 30 Personas are two to five words (p03 "Kuudere" is one; p22 and p29, "... with a kind heart", are six). 29 use every archetype they claim by its word (p01 took cool guy and wrote "Unflappable"). 15 carry a tail: 11 name a personality trait the archetypes do not show (every three-trait unit, and p20 "Gregarious braggart"): right by the rule; but 3 of the 8 one-trait units added a word from another trait (p02 "Tough opportunist", a body trait; p06 "Pessimistic lecher" and p07 "Optimistic chuunibyou", moods) and p01's "Unflappable" is a corollary. Two tails were tacked on after a comma ("Hinedere sadist, greedy", "Innocent dandere, Quiet"). **The prompt fault, fixed once:** a one-trait unit's six all show its one trait, so its line now has no tail sentence (it read "if one of their personality traits (Lustful) is not the trait of what you took" as a call to add something), and the tail's place is said: one plain word in front, or a "with a ..." phrase at the end.

**Round 2** (the fixed prompt, shipped). No field rejected; no sample copied. 27 of 30 are two to five words (p02 "Opportunist" is one; p22 "Shundere workaholic with a kind heart" and p24 "Dandere kuudere with an honest streak" are six). 28 use every archetype they claim by its word (p04 wrote loose cannon as "Explosive bully", p06 onee-san as "big sister", its alias). Tails: the 10 three-trait units each add their third trait, every one a trait the archetypes leave out ("Greedy hinedere kamidere", "Chaste honor-bound crusader", "Lazy delinquent femme fatale"); 11 of the 12 two-trait units take one archetype from each trait and stand alone ("Gyaru blood knight", "Vengeful crusader", "Sadistic heartless sellsword"), p15 added "Cold" (a corollary of heartless sellsword); one-trait units mostly mix their two ("Deadpan kuudere", "Shrinking violet dandere", "Laid-back freeloader"), but the mood still leaks into two as a synonym (p06 "Gloomy lecher big sister", Pessimist; p07 "Sunny chuunibyou", Optimist). No comma tails. The model mixes two archetypes in 28 of 30 (round 1: 24).

| id | traits | gender | took | Persona (round 2) |
|---|---|---|---|---|
| p01 | Brave | man | tough survivor (Brave) + cool guy (Brave) | Cool tough survivor |
| p02 | Craven | woman | opportunist (Craven) | Opportunist |
| p03 | Calm | man | kuudere (Calm) + deadpan snarker (Calm) | Deadpan kuudere |
| p04 | Wrathful | woman | loose cannon (Wrathful) + bully (Wrathful) | Explosive bully |
| p05 | Humble | man | dandere (Humble) + shrinking violet (Humble) | Shrinking violet dandere |
| p06 | Lustful | woman | lecher (Lustful) + onee-san (Lustful) | Gloomy lecher big sister |
| p07 | Zealous | man | chuunibyou (Zealous) | Sunny chuunibyou |
| p08 | Lazy | woman | laid-back (Lazy) + freeloader (Lazy) | Laid-back freeloader |
| p09 | Proud, Kind | woman | chuunibyou (Proud) + gentle giant (Kind) | Chuunibyou gentle giant |
| p10 | Patient, Cruel | man | sadist (Patient) + heartless sellsword (Cruel) | Sadistic heartless sellsword |
| p11 | Reckless, Gregarious | woman | blood knight (Reckless) + gyaru (Gregarious) | Gyaru blood knight |
| p12 | Quiet, Honest | man | the stoic (Quiet) + the reliable one (Honest) | Reliable stoic |
| p13 | Stubborn, Greedy | woman | miser (Stubborn) + rogue (Greedy) | Miser rogue |
| p14 | Fickle, Lustful | man | casanova (Fickle) + lecher (Lustful) | Casanova lecher |
| p15 | Cynical, Diligent | woman | heartless sellsword (Cynical) + disciplinarian (Diligent) | Cold disciplinarian sellsword |
| p16 | Chaste, Temperate | man | saint (Chaste) + zen master (Temperate) | Saint zen master |
| p17 | Deceitful, Brave | woman | femme fatale (Deceitful) + blood knight (Brave) | Femme fatale blood knight |
| p18 | Kind, Lazy | man | deredere (Kind) + glutton (Lazy) | Deredere glutton |
| p19 | Wrathful, Zealous | woman | crusader (Zealous) + vengeful (Wrathful) | Vengeful crusader |
| p20 | Gregarious, Deceitful | man | braggart (Deceitful) + tease (Gregarious) | Braggart tease |
| p21 | Proud, Cruel, Greedy | man | kamidere (Cruel) + hinedere (Proud) | Greedy hinedere kamidere |
| p22 | Humble, Kind, Diligent | woman | shundere (Humble) + workaholic (Diligent) | Shundere workaholic with a kind heart |
| p23 | Brave, Reckless, Lustful | man | tough survivor (Brave) + bad boy (Lustful) | Reckless tough survivor bad boy |
| p24 | Craven, Quiet, Honest | woman | dandere (Craven) + kuudere (Quiet) | Dandere kuudere with an honest streak |
| p25 | Calm, Patient, Cynical | man | kuudere (Calm) + cynic (Cynical) | Patient kuudere cynic |
| p26 | Stubborn, Zealous, Chaste | woman | honor-bound (Stubborn) + crusader (Zealous) | Chaste honor-bound crusader |
| p27 | Fickle, Gregarious, Temperate | man | smooth talker (Gregarious) + gentleman (Temperate) | Fickle gentleman smooth talker |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent (Wrathful) + femme fatale (Deceitful) | Lazy delinquent femme fatale |
| p29 | Kind, Cynical, Fickle | man | saint (Kind) + cynic (Cynical) | Fickle saint cynic |
| p30 | Proud, Quiet, Diligent | woman | kuudere (Quiet) + workaholic (Diligent) | Proud kuudere workaholic |

**Verdict: left for the designer.** The shape holds on the stand-in: short, archetype words, the two-trait units stand alone, the three-trait units add exactly the trait left out. Open for the designer's read: whether a mood word ("Gloomy", "Sunny") may tint a one-trait unit's Persona (D-0619 leaves the mood out of the deal; the prompt names only personality traits, yet the model reads the Traits line), and whether six-word "with a ... heart" tails are fine. Round 2's full cards (names, greetings, card lines, bios) for the next job, the ideal greetings for these same mercs: `samples/persona-round2.md`.

## The recruit prompt fitted to the plain register, and its sample round (2026-11-14, D-0622)

**Built** (branch `code/persona-archetype`, phase 1: the recruit call only). The engine deals each merc's recruit request a `stance` by hash of `${seed}:${id}` (no rng; the golden did not move): spread over heard you're hiring, strictly business, sizing you up, you need me, nowhere better to be and trial run (3 each), eager rare (1), and a Stranger met from a quest's ticket (the company got it out of trouble) "owes you" half the time; and `named` (about half). A captive gets neither (D-0613). The check's D-0610 name rule is gone. The prompt: the gacha and "as an offer" wording out; the greeting is the first thing they say out loud to the leader, a stranger: very short everyday sentences, a dealt opener they may start with, the name when dealt, what they do in plain words from their skills, one remark or question on a dealt topic coloured by the stance (a plain gloss said about them), 8 to 18 words, the Persona in the manner only. The card line is small talk, 3 to 9 words. The Persona is one archetype, or two that pull different ways, two to four words, one plain word in front of a lone archetype. Samples: the eight designer-approved greetings and the Erik line, nine plain gold card lines and "Hey cutie, checking up on me?", each with its Persona, one of each dealt per call; six Persona samples from the designer's list. The system line drops "gritty" and says people talk plainly, as real people do. The cold read (a zero-context Opus agent, on `samples/persona-prompts.txt`) found the stance line untied to the greeting and warned a named sample could leak a name into an unnamed greeting (it never did: 0 of 14).

**Run:** `ROUND=3 TAG=3c v5/node_modules/.bin/tsx experiments/E-0215-…/persona-lab.mts`, the same 30 recruits, inputs and ids as round 2 (checked field by field), the wagon's survivors met as a quest's find, the rest at the Inn. Three prompts, one commit each in this folder's history: 3, the first; 3b, after fix 1; 3c, after fix 2, kept as `samples/persona-round3.json`/`.md`.

- **Round 3:** "Hey" opened 17 of 30 greetings (the filler list), food was the remark in 14, the stance gloss was spoken back ("You're lucky I'm here" 4 times for "you need me"). By Claude's read 24 of 30 greetings pass "who says that?".
- **Round 3b** (fix 1: the opener left to the model, the remark coloured by the stance, glosses said about them): "Hm" opened 23 of 30, the pay took 12 remarks, and three "Is the pay any good, or just X?" jabs. Worse.
- **Round 3c** (fix 2: the prompt deals an opener and a topic by hash, like the samples): openers spread (Well 6, Hey 5, Hello 5, Hm 4, Um 3, Oh 2, none 5). Named 16 of 16 dealt, unnamed 0 of 14 named. Greetings 12 to 19 words (one over 18). No field rejected.

**Round 3c judged against the bar (Claude's read; the designer reads the lines next):**

- **Greetings: 24 of 30 pass.** Fail: p03 "Heard you need people. I cook, and I run well. Is the bed warm?" (skill list read off); p09 "Hello. I shoot a bow. I can scare people too. Will this pay, or go wrong?" (odd phrasing, nobody says it); p10 "Well. Falk. I make tools and I'm good at scaring folk. Is the pay slow, or just late?" (quip built on wordplay); p16 "Um, hello. I know herbs and mend wounds. Is that stew for everyone, or just you?" (a saint's jab, out of character); p26 "Selka. I read old writing and I lead. That tent will leak. You need me." (non sequitur, stance recited); p27 "Well, well. The boss. I shoot and I read weather. You need me, so pay well?" (stance recited, wordplay).
- **Still open:** "You need me" is said outright by 3 of the 4 "you need me" mercs; the pay is in 11 of 30 greetings although a topic is dealt; skills come out as a list, and Intimidation as scaring people in 6 greetings ("I scare people too").
- **Card lines: 27 of 30 pass.** Fail: p20 "Don't worry, I've got this. Mostly." and p23 "Just burning the onions. On purpose, mostly." (the "Mostly." punchline beat), p28 "Watching the garden? Rain does the work." (aphorism-like).
- **Personas:** 21 one archetype, 9 two; all two to four words. One stacked third word on a pair (p01 "Wry survivor knight", which also cuts knight in shining armor, as p23 "Bad boy knight" does); one near-synonym pair (p08 freeloader + nemuidere, "Drowsy freeloader"); two lone archetypes with a front word that repeats them ("Cruel sadist", "Greedy miser": right by the dealing trait, redundant in meaning); p22 wrote shundere as "Gloomy". Round 2 had two archetypes in 28 of 30.

**Verdict: left for the designer** (the lines beside the gold: `samples/persona-round3.md` and `gold-lines-v2.json`, same ids). The register moved: no taglines, no backstory, short plain sentences, the name and stance as dealt. What fails is a handful of built jabs ("or just X", "Mostly."), the stance said outright, and the pay as a default topic.

### Round 4: the person put back (coordinator's pass on round 3c, 2026-11-14)

The coordinator's read of 3c: the register is plain, but the character is gone and the lines are samey (pay or stew in most, stance phrases said back, two skills listed, "Hm." / "Well." openers, lone archetypes with a synonym in front). One pass, as asked: `speech` is two tone words and one verbal habit; a new `cares` field (in the call only, not stored), the one small everyday thing they care about most, comes before the greeting; the greeting opens the way the habit does or with nothing, says ONE thing they do (old trade, how they fight, or one skill), and closes on what they care about, said with the habit; the card line and remark are about the care too; each stance is an attitude, shown "in their own words"; the dealt opener and topic go; the greeting samples carry their Persona, speech and cares (Isra: sleepy, slow, trails off; lunch and naps). Persona: two unlike archetypes, the first as a describing word ("Stoic himbo", "Deadpan sweetheart", "Smug opportunist", "Cynical kuudere", "Genki femme fatale"), or one alone or with a word for another trait ("Friendly blood knight"), two or three words, four at most. Prompt 3,887 characters (the test limit raised to 4,100; the captive's to 2,800). Run: `ROUND=4 TAG=4`, the same 30 inputs, `samples/persona-round4.json`/`.md`.

**Judged (Claude's read):**

- **Greetings: 17 of 30 pass** (3c: 24), but they now carry a person: a care and a habit each ("Oh, sorry. I farmed turnips. Is there somewhere I could keep seedlings? Just for a while, maybe."; "Hello. I'm Wirga. I mend things. Could I look after your tools, if that's all right?"). Fail, mostly the habit forced in: p01 "Still standing, and heard you're hiring. ..." (catchphrase as an opener); p04 "... You need me. Is my hair messy?" (stance recited); p07 "What a masterpiece of a fire! ..." (forced habit); p09 "It'll rain soon. I shoot a bow. Does this company even keep dry socks?" (odd concern for a stranger); p10 "Who's asking? Falk. ... Who's been near that lock?" (habit with no question asked); p15 "... What does a bed cost here? Everything costs." (aphorism tag); p17 "Heard you're hiring, darling. ... Is the pay good, darling?" (habit twice); p18 "Sigh. You're the boss? ..." (says "Sigh" aloud); p19 "Landsman. Isaeth. ... Is your rope kept dry?" (odd address and concern); p25 "Figures. Heard you're hiring. ..." (nothing to figure yet); p26 "Mark me. Sevra. ..." (archaic catchphrase); p28 "Runt. I'm Dagra. ... Any free cot, runt?" (habit twice); p30 "... I used to break knees. Now I shoot. ..." (backstory recited).
- **Closing topics:** no topic holds more than 4 (the pay 4, a bed or cot 4, food 3; 3c: the pay 11). The `cares` list is echoed a little ("a good spar", "dry socks", "dry boots", "her hair").
- **Stance phrases copied: 21 of 30.** Every "heard you're hiring" merc says it (7), every "nowhere better to be" one says "Nowhere else to go" (5), every "you need me" one says "You need me" / "You'll want me" (4), "I'll try it a while" (3 of 3), "pay you back" (2 of 2). The attitude wording is still spoken back.
- **Speech habits:** 11 of 30 are "calls everyone X" (darling 4, friend 3), the shape of the sample; the habit then appears in every line, often twice in one.
- **Card lines: 26 of 30 pass** (fail: p01 "Still standing. ...", p10 "Checking the lock. Who's asking?", p19 "Landsman, quiet. ...", p26 "Praying. Mark me, you'll want it too."). Remarks (not shown to players) turned to sayings in 7 ("Never trust a thin purse, darling.").
- **Personas:** 17 two archetypes, 13 one; all two to four words. Synonym front word 1 ("Greedy miser"; 3c: 2); stacked third word 1 ("Chatty gentlemanly trickster"); 4 drop a taken archetype for a mood word ("Raging beauty", "Gloomy team mom", "Sunny saint", "Gloomy zealot"). Good pairs: "Stoic mercenary", "Deadpan saint", "Superstitious opportunist", "Cynical saint", "Frosty workaholic", "Teasing braggart".
- **Name:** 16 of 16 dealt named give it, 0 of 14 unnamed. Greetings 13 to 18 words.

**Verdict: left for the designer.** Round 4 trades plainness for character: every merc now has a habit and a care, the topics spread, but a third of greetings over-play the habit (a catchphrase as the opener, the pet name twice) and the stance is still said back in its own words. Both read as one class: an instruction word the model turns into a line. Next, if the designer wants this direction: the habit shown at most once a line, and the stance carried by the dealt greeting sample (a sample per stance) rather than a description.

