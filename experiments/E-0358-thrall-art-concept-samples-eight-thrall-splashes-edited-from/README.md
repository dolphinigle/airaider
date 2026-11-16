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

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
