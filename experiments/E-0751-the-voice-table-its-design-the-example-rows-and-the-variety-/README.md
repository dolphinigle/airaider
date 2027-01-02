---
id: E-0751
title: The voice table: its design, the example rows and the variety checks
date: 2026-12-29
status: running
type: lab
question: How should the table of all 383 voices and their texts be made, and which checks keep it varied?
verdict:
decisions: [D-1103]
commit:
---

## Question

Point 3843: design the table (the character voice first, then all the texts) and the variety checks, before anything is filled. Settled rules: [voices.md](../../docs/design/voices.md), [tables.md](../../docs/design/tables.md).

## Setup

- `table.txt`: one entry a person: `## name | man`, `Voice | the sentence Gemini gets`, then a row a kind of noise, as in E-0749 `sets.txt`. The fights' directions are not written: code adds them.
- `variety.py`: the checks code can do; its limits stand at the top (*Claude's numbers*).
- `blind.py SEED`: "guess who": the sets without names, and everybody of their groups to choose from, for a reader (Haiku) -> `raw/blind.txt`.
- `tab.py`: the tab "The table" of https://claude.ai/artifact/3tNjTv9fhh4fKQRafRYjJF, built by E-0749 `page.py`.

## Result

**Proposed, nothing accepted yet.** Filled in two passes: all 383 voices side by side, then the texts. Three personalities as examples, him and her: sweetheart, the stoic, Cheerful survivor (thrall).

- **The draft voices are too alike:** 45 findings, such as 15 women in their thirties with a "low" voice. They are written again in pass 1.
- **Guess who, round 1:** 7 of 10 right. Wrong: the sweetheart him (scarves and supper belong to the team dad) and both stoics (duty lines any professional would say). Those three written again.

**Guess who, round 2:** 7 of 10 again. The sweetheart him now right; her taken for the team mom, the stoic her for a kuudere (both right as second pick), the stoic him for a penitent. Proposed: the right one among the first two picks.

**Which words for a voice does Gemini play?** (point 3846; `qualities.py`, `measure.py`, `qtab.py`; tab "Which words work".) 44 voices, three lines each: the plain person, 12 textures for him and her, 12 ways of speaking, 6 whole characters. None refused; 44 voices in five minutes (about ten a minute) on a day that had already made others, so voices do not seem to share the clips' 100 a day; 132 clips by Batch for $0.024, the voices about $0.66. Measured against the plain voice (one voice a word, so chance plays in): nasal, raspy, crisp, booming, high clearly change something; hoarse, husky on him hardly anything. **Waits for the designer's ears.**

Google's library of 2,150 ready voices (`library.py`) shows the words Google uses itself: voices.md section 5.

**The designer's verdicts on the words:** voices.md section 5. **Then all 383 voices written with the words that work** (E-0749 `voices.txt`; the first draft in `raw/voices-draft1.txt`): `variety.py` found 45 faults in the old draft, none in the new one; a fresh reader (Opus) set each beside Who and Talks and found 31, 29 of them mended (the crybaby stays tender: she sobs only when scared). Shown in the tab "The voices", waiting.

**Google's 2,150 ready voices read** (point 3851): only 71 different phrases among 2,120 of them; the ideas are in voices.md section 5.

**Twelve of Google's keywords, second listening test** (`MORE` in `qualities.py`, `run_more.sh`; tab "More words"): 24 voices, 72 clips, about $0.40. All twelve work (point 3855; voices.md section 5). The table done again: 118 of the 383 voices changed, `variety.py` finds nothing (the version before: `raw/voices-draft2.txt`).

**From scratch, by keywords** (point 3857): the versions above were changed word by word; now `keywords.txt` gives each person an age, two or three heard keywords and the personality, chosen anew; `keywords.py` checks and makes the sentences. This is the version on the page. A fresh reader (Opus) then found 27 to cast better, mostly pairs who would sound the same; all 27 changed.

**Ten to hear** (2026-12-30, the designer: "ok demo a few first.", "by demo i mean 3-4 voicelines each / demo like 10"): `demo.py`, ten voices far apart, five him and five her, four lines each; all 40 clips made, none refused, about $0.16. Tab "Ten voices"; waits for the designer's ears. "Robotic" is heard here for the first time (thrall: Brainwashed, her).

**The ears on the ten, and the tropes** (2026-12-30, point 3859): eight good; dumb muscle must be *lumbering*, sweetheart sounded like a big sister and breathy blurred her words. Both made again (tab "Ten voices", first three rows). Then all 199 entries read beside their trope pages by five readers (Opus): `tropes.txt` (which page), `tropes.py` (fetches from All The Tropes; tvtropes.org answers 403), `raw/tropes/brief.md`. **60 voices in 45 entries changed** (`changes.py`, tab "What changed"), mostly young women given breathy, silky, velvety or intimate, which sound like a grown-up seductress. Who and Talks changed in two entries only (dumb muscle, sweetheart). No reader found an example line that no longer fits.

**One by one** (point 3860): the pass above read 40 entries at a time and was told most were fine: it found one text to mend. The second: `raw/tropes2/brief.md`, ten readers, 19 or 20 entries each, the trope's heart written down (`N-heart.txt`) before ours was opened, a verdict for every name (`answers.json`): about half had a real miss. `apply_tropes.py` puts them in, with Claude's overrules at its top. Both passes together: 122 of 199 entries, 76 Who, 81 Talks, 53 lines, 99 voices (`changes.py`). *Lesson:* a checker who sees our text first finds it fine; make them write what they expect first, and give no hint how many changes are wanted.

**Ten more to hear** (point 3861): dumb muscle and sweetheart (second try) are good. `demo.py` `W3`: yandere, nemuidere, smug tease, crybaby, kanedere (her); chuunibyou, zen master, paper tiger, laid-back, sweetheart (him). Tab "Ten more voices". All 40 clips made, none refused. One is far too long: "Is it over yet?" with the direction *yawning* lasts 8.7 s (sleepy voice and yawn together).

**Quips that fit any text** (point 3864): the ten more voices are "very good"; the nervous and thankful lines were too specific. `awakening_quips.py` (the script counted again: one clip in front of 18 different lines, median); the rule is in voices.md section 6. `quips.py`: Thankful, Flustered, Worried, Scared, Sad, Surprised on eight voices already made, 64 of 64 clips, $0.0075, 0.2 to 2.4 s; tab "Quips". Shortest: the crybaby's "But..." (0.2 s). `table.txt`: the three example personalities written again the same way (73 rows).

**Four full sets** (point 3867): `full.txt` (paper tiger him, smug tease her, thrall Fearful her) and the Cheerful survivor, him, from `table.txt`; `full.py voices | send | get`; 200 of 200 clips, $0.030 and one new voice ($0.015), a tab each, first on the page. Long ones: the survivor's sigh (4.5 s), the tease's laugh (3.9 s). Waits for the designer's ear.

**Never bare** (point 3868): `oneword.py` records the bare lines of the four sets again with the word of their kind; 108 clips, and the two long ones asked for again (the tease's laugh, the survivor's sigh); the four tabs play the new ones ("ok redo all four with this").

**Bare is better** (point 3870): heard both ways, the designer takes the first recording: "ok fine u win, previuos one is better". `oneword.USE = False`: the four tabs play the clips of `full.py` again. The told clips stay in `raw/demo/clips` (`*-word.wav`).

**All texts written** (2026-12-30; brief `raw/write/brief.md`). 370 new sets in `sets/01.txt` to `15.txt` (with E-0749 `sets.txt`, `table.txt` and `full.txt`: 383), each with a line of its *own sounds*. Awakening's script counted once more (`awakening_quips.py` and its openings a character): each of its people has two or three sounds of their own, the rest is plain; the last line is the most personal. Its battle shouts are not in the script and were not found as text. 15 writers (Opus), a group each, `write.py deal | check NN | all`. The first group brought things and little stories into the click answers ("I've put salt in your pockets."); a table of wrong and right in the brief mended that for all.

**A stranger's read** (`sense.py deal | apply`, brief `raw/sense/brief.md`): 15 fresh readers saw every set beside real lines its person says on the screen at that moment (E-0684) and changed about 1,600 of 18,500 clips. Commonest faults: an Asking clip that is itself another question or a reply ("Says who?"), a clip that takes an event for granted, a joke that tires in Hello.

**Checks:** `write.py all`: no fault in any set; between sets only the two gagged ones share their muffles. `common.py`: 1,071 different Hellos of 1,137, 1,108 different quest answers, 377 different last lines of 379. 77% of the dialogue clips have no direction. **Guess who** (`guess.py`, Haiku, names hidden, chosen from the 8 to 24 of their group; the gagged left out): 369 of 379 right at the first pick, 377 among the first two. Missed: the beast friend her (taken for a deredere), the sweetheart him (a nice guy).

Not checked: how any of the new sets sounds. Page: tab "All texts" (`texts.py`).

**All rules checked** (2026-12-30; `rules.py`, brief `raw/rules/brief.md`). By code: 54 directions and pauses mended (two ways of speaking in one clip; "is...fine" without a space). Then eight fresh readers: seven took a few kinds of noise each across all sets, one read the 68 thrall sets. They wrote 3,361 changes, most of them only for variety, and a sample showed that variety had made lines worse ("What a gentle hand." for "How kind."). So every new wording, but for the thrall reader's and those for safety, was judged against the old one by six judges who did not know which was which (`judge.py`): **the old line won 2,184 of 3,023.** 1,120 changes went in (`sense.py everywhere`), about 35 overruled by hand. What was really broken: *Asking* clips that were a reply or a question of their own (about 230), thralls who ordered the leader about or talked like a hired merc, quest answers as if the leader came along, about 25 lines that could be heard as sexual. Left as they are: 53 changes proposed for sets the designer has heard (listed by `sense.py everywhere`, `raw/rules/final-mend-done.txt`).

**Guess who once more** on the changed texts, by three Haiku readers (five groups each): 365 of 379 at the first pick, 372 among the first two.

**Four more sets heard** (`full2.py`): himbo him, yandere her, thrall Menacing him, thrall Broken will her; 200 clips, $0.03 and three voices $0.05. A machine that wrote down 160 of them: the words are right in all but a few ("I'll... come..." of Broken will is heard as "how come"). Long: the himbo's first Hurt 2.5 s, Menacing's hum 3.7 s.

## The recording (point 3885)

`bulk.py run` (unit `airaider-voices`, started with `raw/voices/go.sh`, goes on after a stop; log `raw/voices/run.log`; `bulk.py report`): makes a voice, sends its 50 clips by Batch, five sets a batch, checks length and silence, has Gemini Flash write down the words of the set's clips in one numbered call ($0.0024 a set), asks again for a bad clip at most twice. Clips: `raw/voices/<who>/<kind>-<n>.wav`, `voice.wav` is Google's sample. The voices heard and 511 takes of them are kept. The page's tab "Hear everybody": `hear.py`, then E-0749 `page.py`, then `raw/page/index.html` and the changed `raw/page/h/*.json`.

**Google's limit on making voices:** after about 135 on 29 December (Pacific time) nearly every call was refused (429, "exceeded your current quota"), one got through every few minutes; clips by Batch went on. Probably a daily number that starts again at midnight Pacific (15:00 here). Voices made from a description cannot be made without storing them (only cloned ones can), so the 200 a project hold.

**The four dispositions of B37 first** (2026-12-31, 01:08; log `raw/voices/b37.log`): their texts were already written from the new personalities, read once more, nothing changed. Marked `first` in `state.json`. In the ten minutes `bulk.py` keeps asking after the day's limit, four new voices got through: Enduring him and her, Protector him, Still in charge her (200 clips, none at fault, $0.10). Still in charge him is the accepted one. Left: Protector her, Snitch him and her, first in the queue at the next run.

**Broken will, Gagged defiant and Gagged obedient are out** (point 4044; 2026-12-31): out of `voices.txt`, `keywords.txt`, `sets/15.txt` and the queue (`state.json`, under `out`), and Broken will, her, out of the assets repo. 377 sets, 132 done.

**31 December, 15:02 to 16:06: 102 more** (log `raw/voices/run.log`), Protector her and Snitch him and her with them, so B37 is recorded. Three clips are marked at fault and are right (two laughs and "Fifty-fifty", which the listener wrote as "50-50"). **Four sets are the wrong sex,** though the sentence and the gender given to Google were right: Loyal retainer her (30 December), Know-it-all, Spoiled rich and Cynic him. Gemini Flash heard it and the pitch agrees (`pitch.py`: 130 Hz for the woman, 288, 242 and 214 for the men; others: men about 113, women about 195). `bulk.py redo` put them aside (`raw/voices-wrong-sex`), out of the game's folder, first in the next run. 230 of 377 done, $5.70 spent.

## Next

The rest of the voices, as Google lets them -> the page -> the designer hears -> the clips into the assets repo.
