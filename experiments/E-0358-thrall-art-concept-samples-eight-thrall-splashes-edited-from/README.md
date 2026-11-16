---
id: E-0358
title: Thrall art concept samples: eight thrall splashes edited from merc splashes
date: 2026-11-16
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the D-0861 thrall concept (rags, a keepsake, a job piece, restraints weighted by temperament, the temperament in pose and faces) draw as an attractive, SFW captive worker who is still recognisably the merc, from one edit of the merc splash?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0861]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0861 sets the thrall art concept with the designer (2026-11-16): RimWorld/Kenshi prisoner rags with a little of the person's background and job, one keepsake in their old colour, restraints of iron, rope, hide and sometimes wood, weighted by one of 20 temperaments, and the temperament shown in the pose and the four faces. Before writing a 378-row thrall table, eight splashes test whether one image edit of the person's merc splash draws it: the same person, the merc outfit and weapon gone, the rags and restraints as written, the temperament readable, the image attractive and plainly SFW (no fetish reading of the restraints, hide never drawn as glossy leather).

What would change our minds: the edit keeping the merc outfit or weapon (then text-only generation from the spec), restraints that read as fetish gear (cut that piece or its wording), temperaments that don't read apart (rework the pose lines), or the rags flattening the appeal.

## Setup

- Eight thrall specs in `thrall-specs.json`, each overriding the E-0354 merc spec of the same id: four men, four women, one of each human race per gender, eight temperaments (Dangerous, Docile, Captured noble, Masochistic, Cold, Charmer, Resentful, Fearful) and all three restraint weights. Only work-skill rows (their thrall set keeps the merc row's person); one hide collar (the Cold embroideress).
- `thrall.mjs`: `render` writes `prompts/`; `direct <run>` sends each prompt with the merc splash (E-0354 `raw/full/<id>-splash.png`) to images/edits, gpt-image-2.5-sunburst, medium, 1024x1024, direct (trials go direct, D-0587). The prompt is the E-0206 splash prompt (`splashFacesPrompt`) filled from the merged spec, with a REF line in front (redraw this person as a thrall, the merc outfit and gear left out) and a THRALL line after (the restraints are plain working gear).
- `temperaments.json`: the 20 temperaments, each with its restraint weight and the merc archetypes (all 134 of `v5/src/engine/data/archetypes.json`) that map to it.
- A context-free Opus cold read of the eight rendered prompts before the spend: `cold-read.md`.
## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Result

Run `t1` (2026-11-16, direct, medium): 8 edits, $0.211 in all (about $0.026 each). Review page: https://claude.ai/artifact/5EJzwQxtx416mCnbQ9YESk (built by `page.py t1 <out>` with `page-template.html` and `notes.json`). The cold read (`cold-read.md`) fixed the shared lines before the spend: the keepsake excepted from "leave the reference's outfit out", dull matte iron and undyed cloth, each restraint only of its named material, no front ring or long chain on the collars where it read as a leash point, the body chain over one shoulder instead of round the chest (a harness reading), the cook's personality without "bawdy, shameless", the scholar's face given an age.

- **Same person, new outfit: 8 of 8.** Face, hair, skin and build carry over from the merc splash; the merc outfit and weapon are gone on all 8; every keepsake drew.
- **Temperament reads on all 8** in pose and faces: Dangerous (calm chilling smile, fully chained), Docile (sunny wave under a log, blushing shocked face), Captured noble (haughty in ruined opera finery), Masochistic (grinning with the hammer, nothing sexual), Cold (blank), Charmer (wink), Resentful (scowl), Fearful (clutching books).
- **Collar ring by default:** the model drew a front O-ring on every iron collar, including the 3 written "plain". The ring is the collar detail with a fetish reading, so a plain collar needs firmer wording ("a plain smooth iron band riveted shut at the back") and the ring stays a deliberate pick.
- **Hide works:** the one rawhide collar drew as rough stitched tan hide.
- **Closest to the line:** the Fearful scholar (the smock tore open at the chest although tears belong to the hurt pose; frightened face; ringed collar) and the Charmer cook (deep neckline, wink, ringed collar). Proposed re-rolls: both, with the plain collar and the scholar's smock whole at the chest.
- Minor: the salt miner's salt crust drew as speckled skin; the Cold embroideress is the palest image.


**Round 2, run `t2`, plus a redesign (2026-11-16, direct, medium, text generations from their own specs, no reference image).** The designer ruled that a thrall row is a new character, never the merc on its slot (D-0862), that restraints are for the defiant and follow per-temperament proportions (D-0863, tuned in D-0864), and that collars hang loose and low, varied in style. So the opera thrall was redesigned as a new person (a Japanese court poet, Captured noble, one plain riveted band; `easterner-man/artistry#2`, in `raw/t1`), and 8 entirely new characters were drawn (`#t2` ids): wolfkin arena thrall (Defiant, heavy), orc feed-carrier (Cheerful survivor, none), elf shrine-keeper (Serene, none), catkin dice-sharp (Schemer, middle), dragonkin quarry thrall (Enduring, light), Mediterranean cooper (Earnest worker, none), European sickroom nurse (Resigned, light), Slavic archer (Dramatic, light). A cold read (`cold-read-t2.md`) made the closing THRALL line follow each spec (no restraint or collar words for a rags-only thrall, which had invited the model to add one), moved chained hands to the waist, dropped the animal cue, gave every hand one object. Cost: 9 generations, about $0.018 each ($0.16). A crash in the run script (a merc-copy step for new characters) killed seven in-flight requests after the first image saved; those calls may have been billed without an image (at most about $0.12); fixed before the rerun.

- All 9 read as their temperament; three of the eight in rags only; every race is covered.
- Collars: loose and low on all three collared t2 thralls and varied (broad iron collar, thin low ring, rawhide cord worn like a necklace). The wolfkin's collar still grew a front ring with a dangling link that was not written: plain collars need firmer wording in the table prompts.
- Review page version 2 (same link): round 2 on top, round 1's pairs below.


**Round 3, run `t3`: one per temperament (2026-11-16, direct, medium, text generations).** The designer: Defiant means "dislike slavery", so angry faces; and "one per temperament". A face guide for all 20 temperaments went into `temperaments.json` (splash, neutral, happy, serious, shocked; a Defiant thrall's happy face is a mocking sneer), and 12 new characters filled every temperament not yet sampled under the current rules, the Defiant wolf redone angry. The cold read (`cold-read-t3.md`) removed the literal "masochistic" from the prompt (now "hardy toiler"), took the bare shoulder and half-lidded eyes off the chained elf (a pin-up reading), dropped the iron words where a thrall wears only rope or rawhide, aged the shy catkin's and the obsessive brewer's faces, and called the dragonkin's band a collar. The collar line now ends "its front smooth and plain all the way round". Cost: 12 x about $0.0174 = $0.21.

- All 20 temperaments now have a new-character sample (12 from t3, 7 from t2, the court poet); review page version 3 (same link), the 20 on top.
- None of the 5 collars in t3 grew a front ring: the firmer wording works.
- Restraint mix across the 20: 6 rags only, 7 one piece, 4 middle, 3 heavy.
- Proposed re-roll: the Shy catkin, whose face reads young.


**Run `t4`: struggle and broken chains (2026-11-16, direct, 3 generations, $0.053).** A Defiant Nordic rower wrenching his wrist chain taut (with a front ring and broken chain on his collar, D-0865), a Menacing orc calmly pulling his chain taut, and a Defiant runaway whose wrist chain is snapped. All three read; the orc's bending link barely shows; the runaway's written bruises drew, so bruises stay out of the table. Page version 4.


**Run `s1`: sprite sheets for 8 thralls (2026-11-16, direct, medium, $0.28).** The designer: "pick 8 then generate the spries". Picks across temperaments and restraint weights: Defiant rower (heavy), Menacing elf sorceress (heavy), Docile orc porter (middle), Masochistic quarry-hauler (heavy), Schemer catkin (middle), Enduring dragonkin miner (light), Charmer drummer (light), Devoted wolfkin cook (none). Each got the 14 sheet poses in `thrall-specs.json` (`sheet`), written to E-0206 `pose-writer-rules.md`; `thrall.mjs sheet` sends the stand-in height template and the thrall splash to images/edits as E-0354 `run.mjs` does. The cold read (`cold-read-sheets.md`) found that the template walk (legs wide, arms swinging, "the weapon carried as in idle") breaks chained wrists and fettered ankles and invents weapons, so each thrall gets its own walk (`walkA`, `walkB`, swapped into the prompt); it also placed the feet in every attack and wind-up, kept long tools upright in narrow boxes, capped shoulder loads at head height, dropped boots and outer layers from a barefoot woman's hurt line, and removed added jewellery.

- All 8 sheets hold the character, the restraints and the carried item in every box; chained wrists move together; fettered thralls take short steps.
- Flags: the Menacing elf reads young in the mini style (proposed re-roll: fuller build, sharper mature face); the rower's wrist chain disappears in the attack.
- Page version 5: the sheets on top, each beside its splash.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
