---
id: E-0215
title: Recruit greetings and card lines: sample round
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the recruit call's new greeting (D-0594) and reworked first speech example (D-0598) give short, in-character lines spoken to the leader, a captive's as a captive's, on the Sonnet stand-in?
verdict: "Automatic bar passed on all three rounds: 16/16 greetings pass the check (shipped round: mean 13.6 words, max 17), every card line and remark kept and every card line addressed to the leader, captives defiant, pleading or sullen by their traits. The card line copies its example opener ('Checking on me?' 6, then 4, then 5 of 16); mood traits (Pessimist, Depressive) make many lines gloomy. Tone is the designer's read of sheet.md (pending)."
decisions: [D-0594, D-0598]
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
