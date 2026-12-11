# Thrall voice set writer brief (E-0494; D-0761, D-0954; D-1103 points 1141, 1383, 1384)

**E-0365's `writer-brief.md` applies in full** (the format, the direction rules, the toolbox, the quip rules, the reply rule, the sound rules, the cue rules, the voices). Its thrall part, verbatim from the designer: "thrall sets should be exactly the same with merc sets. we dont hwant to ahve separate formats". This page adds what changed for thralls since 2026-11-17. Read both before writing.

## The sets

One set per thrall disposition and gender, `thrall-<disposition-hyphenated>--<man|woman>`, with `"temperament": "<disposition>"` after the id (the field keeps its E-0365 name). The dispositions are `TEMPERAMENTS` in `v5/src/engine/roster/archetypes.ts` (30 since D-1103 point 1383): the 20 temperaments (recorded in E-0365) and the ten captivity dispositions in `CAPTIVITY_DISPOSITIONS`, each with a gloss there (trope sources: `experiments/E-0467-*/captivity.md`). None is limited to one gender, so every disposition gets a man's and a woman's set.

## When a thrall speaks (what the six lines answer)

- **job**: the leader puts the thrall in a Job slot.
- **quest**: the leader picks the thrall for a quest (D-1103 point 1124) or a merc loan.
- **thanks**: the leader gives the thrall a relic from the Reliquary, or puts it in a Patient bed (D-0784; point 1124).
- The six sounds: the four faces (a report or paper comment, point 1140), hurt and attack (a fight).

## Added rules

0. **The thrall knows it is a thrall** (the designer, 2026-12-11, verbatim: "\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls"). Every line is said by someone who knows they are held and speaks from that place. They may resent it, sulk, glare or obey grudgingly (Defiant, Violent, Resentful), or be glad of it (Devoted, Content in slavery, Willing), but they never demand or bargain for freedom ("Unchain me", "Owe you."), never order the leader about ("Lead.", "Don't push."), and never talk like a free hired merc (a hired hand's banter, "Course, guv."). A quest is a trip out under orders, never freedom. Pushing back is inside the rule: a dare, a sneer, a threat (the designer, on Defiant's "Make me.", verbatim: "make me is fine").
0b. **Generic, mostly grunts** (the designer, 2026-12-11, verbatim: "making sure the dialogues are fine and not too specific. rmb these should serve mostly as grunts and stuffs"). A clip plays over every occasion of its event, so a line names no job, place, object, time or situation: a job line fits any Job, a quest line any quest or loan, a thanks line both a relic given and a Patient bed (D-0784; no "I'll treasure it", "Splendid tool!", "Ooh, pretty!"). Most lines are a grunt or one or two words.
1. **"master" is allowed, where the disposition suits it** (the designer, 2026-12-11, verbatim: first "dont have master there because player can be master or mistress", then "i think master is fine then. master still kinda work for mistress"). Use it in a few sets whose thrall would say it (Perfectly trained, Blind loyalty, Willing, Brainwashed), one line a set, never in every set. Never "mistress" (it names the leader's gender), and no title of rank ("captain", "chief", "guv", "boss", "sir": the clips are recorded once and shared by every company; the avatar's own title, D-1103 point 914, cannot reach a recorded clip).
2. **Directions avoid words that can trip the voice model's refusal.** In E-0365 a direction that said "thrilled by violence", together with a gore word in the line, was refused twice. So a direction names the disposition by what the voice does: **Violent** is "a volatile thrall"; **Content in slavery** is "a contented thrall"; the gagged ones are "a silenced defiant / obedient thrall". No direction or cue says violence, blood, kill, gag, bound, slave or slavery. `check-thralls.py` lists them.
3. **Gagged defiant and Gagged obedient: muffles only** (the designer, 2026-12-11, verbatim: "and gagged defiant and gagged obedient (so their \"voices\" are just muffles)"). All twelve items, the six lines too, are muffled sounds spelled in letters with no vowel: m, n, h, f, p, g, r, hyphens and punctuation ("Mmph!", "Mm-mm!", "Mm-hm.", "Nngh!"). The direction says the lips stay pressed shut and every sound is a hum through the nose. Every cue starts "lips shut:", then says what the nose and throat do and what the sound means by its tune: two sharp falling notes are a "no", a low-then-high pair a "yes", a hum jumping up a question. Defiant: angry, jerky, loud protests and a mocking snort-laugh. Obedient: gentle, agreeing, sing-song hums.
4. **Each new disposition sounds unlike its nearest recorded one.**

| New | Nearest recorded | The difference to play |
|---|---|---|
| Broken will | Resigned, Brainwashed | Resigned sighs and is dry; Brainwashed is flat and calm, split mid-word; Broken will is frightened: one or two words, the first sound stuttered, trailing off, every word hard ("Y-yes...", "W-work...") |
| Perfectly trained | Earnest worker | Earnest is keen and proud; Perfectly trained is drilled, formal, clipped, correct |
| Content in slavery | Cheerful survivor, Docile | Cheerful survivor is plucky against hardship; Docile is simple; Content is homely and well fed, at ease |
| Longing | Shy, Resigned | wistful and homesick, lifting only at the thought of outside |
| Brainwashed | Devoted | Devoted is warm and real; Brainwashed is the same too-sweet tone on every line, even the angry sound |
| Willing | Devoted, Serene | calm and settled, glad not to choose; neither adoring nor serene |
| Blind loyalty | Devoted | fervent, loud and instant, a sworn bodyguard's pride |
| Violent | Menacing, Defiant | Menacing is cold and calm, Defiant mocks; Violent is hot, tense and about to snap (growls, roars) |

5. **Accents:** cockney and southern are near their cap of about 20 sets across the mercs and thralls (E-0365); use the others.

6. **Cues** (three fresh Opus reads, 2026-12-11): never "soft", "softly", "quietly" or "barely there" for how a line or sound is said (the model hears quiet; "a soft smile" is a face, and fine), and nothing that pulls a sound toward a moan (a masochist's "relishing the strain", a long warm fading hum from a gagged mouth): say "warm", "gentle", "small", "cold", "lazy", and keep hums short.

## Check

`python3 check-thralls.py` (this folder; E-0365's checks plus the rules above) on every thrall file, and fix each note.
