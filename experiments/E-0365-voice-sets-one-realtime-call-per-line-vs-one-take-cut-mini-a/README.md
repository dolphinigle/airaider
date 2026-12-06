---
id: E-0365
title: voice sets: one realtime call per line vs one take cut, mini and full
date: 2026-11-17
status: done
type: lab
question: Does voicing a set one realtime call per line or sound (no cutter) beat one take chopped, on price and on sound, on mini and full?
verdict: "Per item beats one take cut (same price, no cutter, item re-rolls; full 96 of 96 clean); archetype-led directions make one voice play different people; extremes of pitch, temperament words and raspy work; age, plain deep/light and fast speech do not (D-0954)"
decisions: [D-0954, D-0955]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (verbatim): "previously for dialogue we ask ai to generate verything then chop things up. in practice, these feels very weird, probably the chopper is bad. so try picking a voice then making it several calls instead, one for each line/grunt. then compare the price, and for quality just open an artifact with both so ill be the judge." and "do try on both the mini and the ful version". What would change our minds: per-item calls costing much more (instructions repeat in every call), or one set's twelve calls sounding like different people.

## Setup

- `run.mjs`: E-0293's sets (`sets-men.json`, `sets-women.json`, unchanged: voice, direction, lines, cues). One fresh realtime session per item: instructions = the set's direction + that item's cue ("Say only the line the user gives, exactly as written, once"); the user message is the item alone. The clip is trimmed to its voiced stretch (E-0293's trim). Verbatim check from the model's own transcript (no whisper).
- Models: gpt-realtime-2.1-mini and gpt-realtime-2.1, same E-0293 prices. `RT_MODEL=... node run.mjs <ids>`.
- 8 sets: tsundere, grump, blood knight, flatterer, masochist (men); genki, onee-san, nerd (women). Four of them (blood knight, flatterer, masochist, nerd) never passed E-0293's cutter in four takes.
- Compared against the shipped one-take clips, `E-0293 raw/full/cut/`. `build-page.py` + `page-template.html` build the listening page (each set and method peak-normalised to -3 dBFS, mp3 embedded).

## Result

| Method | $ a set | Clean items |
|---|---|---|
| one take, cut (E-0293, full) | $0.036 a take, $0.049 a set with the 1.3 takes sets needed | 4 of the 8 sets fail the cutter (missing or overlong clips) |
| one take, cut (mini) | $0.010 a take | (E-0293 sample round) |
| per item, mini | $0.011 | 94 of 96: masochist "Does it hurt?" was answered as a question (7.4 s of chat), nerd "Field trip!" ran 10.6 s; one re-roll each fixed both ($0.0017) |
| per item, full | $0.035 | 96 of 96 word for word, every line under 3.5 s and every sound under 2.5 s |

- Per item costs the same as one take: the audio output dominates, and per-item clips carry no two-second gaps, which offsets the repeated instructions. For 251 sets: about $8.70 full, $2.80 mini.
- A bad item is re-rolled alone (about $0.001 mini, $0.003 full) instead of a whole set's take.
- Listening page: https://claude.ai/artifact/Rkc6EQuUiEA8j9Htzg7Ysp. Whether a set still sounds like one person across twelve calls is the designer's ear.

## Verdict

On price and reliability, per item wins: same cost, no cutter, item-level re-rolls, and the full model got all 96 items clean, including the four sets the cutter never fixed. Mini is a third of the price but went off-script twice in 96 (once it chatted back). Sound quality waits on the designer's listen.

**The designer's verdict (2026-11-17, verbatim):** "ok per entry is DEFINITELY better. in particular, things like raspy etc is a lot clearer here. ok lets redo them with full, and probably we want to also add voices for thralls too." Next: review the style toolbox now that the qualities carry (the designer asked for the list and suggestions first), then the 251-set redo per item on full, then thrall voices.

## Round 2 and 3: one voice, many characters (2026-11-17)

The designer (verbatim): "our previous experiment of making them trying to sound a certain way was not using the full model and not using only one line. Try these, 6 samples each first for each category: making voice sounds by archetype (eg onee-san, genki, tsundere), then by voice way (smoky, etc), then by temperament (giggly, sultry, like the one you had). dont make them voice the same line ofc, make the lines appropraite for each. and use two voices for each, a man and a female, and the SAME voices. we want to see if we can make the same voices sound different." Then "you can also try making them sound older, younger, etc." and, on "Ara ara": "tone is like high low high low, not low high low high."

- **Round 2** (`sampler.mjs`, run before that note): 28 qualities (baseline, 5 retests of words E-0291 rejected in one-take tests, 14 new, 4 accents, 4 thrall moods) on cedar and coral, the same three items each, one call per item on full: 176 calls, $0.68. It also holds the ara fix: two cue wordings (`ara-notes`, `ara-mymy`) on the onee-san's voice and direction, two takes each. E-0293's `sets-women.json` onee-san cues now spell the fall ("each 'ara' falls: high on 'A', dropping low on 'ra'"), and its lines are written "Ara, ara~".
- **Round 3** (`cast.json`, `cast.mjs`): 6 entries in each of By archetype (onee-san / onii-san, genki, tsundere, kuudere, chuunibyou, yandere), By voice way (smoky, husky, raspy, gravelly, breathy, booming), By temperament (giggly, sultry, sleepy, deadpan, nervous, haughty) and By age (20, 30, 45, 60, 75, 90), plus a plain baseline. Every entry has its own two lines, a laugh or hum and a hurt or attack sound, each with its own cue, on the same cedar (man) and coral (woman): 200 calls, $0.59.
- Page (`build-cast-page.py` + `cast-template.html`): https://claude.ai/artifact/UQtNp4Yn29mq26U7kPF96D. The designer judges by ear; no self-scoring (the designer: "no need to judge the quality yoruself").

**The designer on round 3 (verbatim):** "great: genki, kuudere, raspy. temperament in general great too. age doesnt work. try: over the top for chuunibyou. try deep/light voice instrucitons. try brooding / expanding on kuudere, kuudere is excellent sounds like differnet person". So: archetype directions with explicit cues carry (genki, kuudere best), raspy carries per item on both voices, the temperament words work, age words do not.

- **Round 4** (`cast4.json`, `CAST=cast4.json node cast.mjs`): chuunibyou made over the top (two wordings), deep and light voice instructions (very deep, deep, light, very light), and the kuudere family (brooding, melancholic, icy, aloof noble, stoic soldier, mysterious, world-weary), and (the designer: "also add a sweet, slow talker, fast talker") sweet, slow talker and fast talker (the auctioneer wording); the round-3 chuunibyou and kuudere as references; same cedar and coral, own lines and cues. 144 calls, $0.46. Page (`CAST=cast4.json TITLE="Voice Cast Round Four" python3 build-cast-page.py`): https://claude.ai/artifact/KXovroD6XoBcL9dSD7Wb6Z

**The designer on round 4 (verbatim):** "chunibyou vs max are about the same, depends on the dialogue. but yea both good. i think you want two-three versions of chuunibyou personality (pls add to archetype list): the chuunibyou villain and the chuunibyou hero. very deep works, deep dont. very light works. i think just have very deep, normal, very light. ok i think the archetype-based one is best. eg icy, aloof noble all sounds different. fast talker doesnt work, try: sure-sure-on-it-gotcha-done maybe." Recorded as D-0954 (method and toolbox) and D-0955 (the two archetypes, in the game's deal).

- **Round 5** (`cast5.json`): the fast talker with hyphen-joined lines in three wordings (round-4 direction; "one breath"; longer lines), and voices for the new chuunibyou hero and villain. 40 calls, $0.17. Page: https://claude.ai/artifact/XfjuCGvpbeggvPKCFw1ZPB

**The designer on round 5 (verbatim):** "ok remove the fast talker, never worked." Fast speech is out of the toolbox entirely: the redo drops the `very-fast` tag (13 sets in E-0293) and its wording.

- **Round 6, the grunt lab** (`cast6.json`, `CAST=cast6.json node cast.mjs`): six slots (hurt, angry, base, happy, surprised, attack), two sounds each, each written four ways on cedar and coral with one plain direction: **bare** punctuation ("...!") with an emotion cue; **spelled** sayable sound text ("Hk!", "Tch.", "Hngh!") with an emotion cue (how the sets are written now); **spelled + mouth**, the same text with a cue for what the mouth and breath do; **described**, no text, only a bracketed stage direction (its own system prompt: make only that sound, no words). 96 calls, $0.20. Page: https://claude.ai/artifact/KFboTaWGEYuhnsgANFvR1M. In described mode the model's transcript shows what it chose: mostly the obvious spelling ("Hmph.", "Hngh!", "Mm?"), but twice it wrote stage text ("*sharp inhale*", "*Gasp*") and once a word ("—huh?!"); bare "..." was once voiced as "Hmph." and once as "Mmm.". Waiting on the designer's ear.

**The designer on round 6 (verbatim):** "ok all good. do this way then. pls record. then once done pls recap what you are going to rewrite etc, then go ahead and rewrite the dialogues/instructions for ALl of them." Claude's reading: all four ways voiced acceptably, and "this way" is the plan round 6 tested: each sound is a sayable sound spelled in letters (never bare punctuation, no leading pause), and its cue says what the mouth and breath do, then the feeling. Stage directions alone are not used: the model sometimes transcribed them as stage text ("*sharp inhale*"), a risk for a 3,000-clip run.

**The rewrite (2026-11-17):** `writer-brief.md` (this folder) carries every ruling: archetype-led directions and the D-0954 toolbox (raspy on both genders, temperament words, very deep and very light; no fast speech, age words, plain deep or light), QUIPS (most lines 1 to 2 words, 3 when needed, 4 only for theatrical archetypes, at least 75% 1-to-2), the reply rule, the round-6 sound rules, short cues (a line in 1 to 2 s, a sound under 1 s). `check-sets.py` checks it; on E-0293's sets it finds 62% of lines at 1 to 2 words, 13 fast-speech sets and 12 sounds starting with a pause. Two Opus writers: men (127 merc sets incl. chuunibyou hero and villain, and 20 thrall sets) and women (128 and 20). Thrall sets: `thrall-<temperament>--<gender>`.

**The designer during the rewrite (verbatim):** "also remove \"slow talker\", it was really bad. i think instead just make them sound deep and wamr" and "thrall sets should be exactly the same with merc sets. we dont hwant to ahve separate formats". So `slow` leaves the toolbox (and slow wording leaves directions and cues); calm, lazy, gentle and laid-back sets get `deep-warm` ("a deep, warm voice") at a normal pace. Thrall sets have the merc format exactly: job x2, quest x2, thanks x2, six sounds, 12 cues, plus `temperament`. Brief and checker updated, both writers told mid-run.

**The rewritten sets (2026-11-17):** `sets-men.json` (127), `sets-women.json` (128), `thralls-men.json` (20), `thralls-women.json` (20), all in the merc format. `check-sets.py` passes all 295 with no notes: 88% of the 1,770 lines are 1 to 2 words (357 one-word, 1,194 two-word, 209 three-word, 10 four-word, all four-word ones theatrical); accents on about a third (cockney 20, southern 19, posh-uk 15, russian 15, scottish 14, australian 12, uk 10); no fast or slow wording (the old slow sets are `deep-warm`; kamidere man `very-deep`); every sound spelled in letters with a mouth-and-breath cue. The writers' source text is in the session scratchpad (`e365-men/`, `e365-women/`). Text review page (each item beside the E-0293 line it replaces, `build-sets-page.py`): https://claude.ai/artifact/Wo9tBTboeughxq3hTg3yhA. **Next:** the designer reads it; then the per-item run on full (about 3,540 calls, about $10), port, and wire thrall sets by temperament.

**The redo run (2026-11-17, the designer: "ok looks good. go"):** `RT_MODEL=gpt-realtime-2.1 CONC=6 node run.mjs` (no ids = all 295 sets, out `raw/redo/`), 3,540 calls, **$8.75** for the first pass (cost.json; about $0.03 a set). 29 calls timed out (re-run); 6 clips went off script, all re-rolled: 2 chatty replies, 2 small extras ("(sniff)", a dash), and psycho woman's "Break stuff?" and "Yay, blood!", refused twice as violent ("I can't help with that"). The class: a direction "thrilled by violence" plus a gore word trips the model's refusal; the set now reads "thrilled by chaos and danger" with "Ooh, fun?" and "A fight? Yay!" (psycho man's "A fight?!" passed), and the whole set was re-voiced. 9 line clips over 3 s re-rolled; 4 still run 3.0 to 3.2 s (mood swinger, the Dramatic thrall, the villain's "Kukuku... at last."), none near 5 s. First takes kept in `raw/redo-first/`. Ported with `node v5/scripts/port-voices.mjs` (now reads `raw/redo`): 295 full sets, 3,540 clips, 52 MB. Thralls play their temperament's set (`voiceSetOf`, the archetype's `temperament`, exported from E-0358 `temperaments.json`; chuunibyou hero and villain mapped to Dramatic). GUI check `test/gui/voice.mjs` passes; 931 tests pass. Listening pages: men https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh, women https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb, thralls https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh.

## Findings (recap, 2026-11-17)

- One call per item beats one take cut: same price, no cutter, item-level re-rolls, qualities like raspy carry clearer (the designer).
- Full over mini: full clean 96 of 96, mini 94 of 96 (it once chatted back).
- Archetype-led directions with per-item cues make one stock voice play different people (genki, kuudere, icy, aloof noble best); temperament words work; raspy works on both genders.
- Pitch: only the extremes move (very deep, very light); plain deep and light, and age words, do nothing audible.
- Fast speech never works on gpt-realtime-2.1, in any wording (auctioneer, one breath, hyphen-joined lines).

**The designer before the redo (2026-11-17, verbatim):** "archetype x gender is good. temperament x gender also good. But ehe existing dialogues some doenst reallyw ork. for example, for thins like ...! etc i think you need to give voice direction, like what are they supposed to say here? actually i think you should xperiment a little first with the grunts so you know the rules. before that /compact first. ALSO some of the dialogues have to be rewritten, especially the ones that are longer than 5s? these are supposed to be quips not full sentences. so longest is like 3-4 words (eg chuunibyou ones CAN) but most should be 1-2. QUIPS!"

**Next, in order:**
1. A grunt lab (round 6): how to write and cue the six wordless sounds so the model voices a real sound. A bare "...!" or "Hm." gives it nothing to say: the item text must be a sayable sound ("Hngh!", "Hah!", "Tch.") and the cue must say what the mouth does (a sharp gasp through the teeth, a grunt from the chest). Find the rules, write them into the writer brief.
2. Rewrite the lines as QUIPS: most 1 to 2 words, at most 3 to 4 (chuunibyou and other theatrical archetypes may); every clip from E-0293 over about 5 s gets rewritten; lines are a merc's quick reply, not a sentence.
3. Writers revise all 255 sets (archetype x gender, D-0761, incl. chuunibyou hero and villain, D-0955) to archetype-led directions and the D-0954 toolbox (no fast speech).
4. The per-item run on full (about $9), port, then 40 thrall sets (temperament x gender, about $1.40; the designer: "temperament x gender of course").

**The 13 new archetypes (2026-12-06, D-1103 point 1145, E-0467):** 26 sets (born leader to aesthete, man and woman) written to `writer-brief.md` by one Opus writer and appended to `sets-men.json` and `sets-women.json`. check-sets.py had no notes on them: 85% of the 156 lines are 1 or 2 words, and 9 sets carry an accent. Recorded with `RT_MODEL=gpt-realtime-2.1 node run.mjs <ids>`: 313 calls with the re-roll, $0.75. The first pass at CONC=6 hit the 200k tokens-per-minute limit, so the 120 failed clips were rerun at CONC=2. One clip came back silent and was re-rolled; its first take is in `raw/redo-first/`. Ported with `ONLY=<ids> node v5/scripts/port-voices.mjs` (the new ONLY env leaves the other 295 sets as they are), committed in airaider-assets 48c82122: 321 full sets. check-sets.py still reads the pre-split `/home/irvan/airaider/v5` path; run a copy with the folder's root.
