---
id: D-1256
title: Splash tables keep pose and vignette in separate columns with larger painted settings
status: accepted
date: 2026-12-11
decided-by: designer
supersedes: []
amends: [D-1255]
superseded-by:
evidence: [E-0501, E-0502]
sources: []
---

## Context

The designer viewed the two E-0502 subscription samples on their ChatGPT Page, accepted the pictures and requested a full table update. The live art session records its separate vignette field in D-1103 point1401.

## Decision

The designer, verbatim:

> "looks good. if the vignette can be slightly larger (covering almost everything except the edges) would be good too"
>
> "ok pls update the entire concept / splash etc table with vignettes. it should be a separate column. so the splash now has two things: the pose and the vignette"

Update the complete merc and thrall concept/splash tables. The splash has two independent authored descriptions: the character's pose and its vignette. Keep scenery out of the pose description. Map the vignette column to the shared ArtSpec.vignette string rather than concatenating scenery into poses.splash.

Include larger painted settings that cover nearly the whole splash region, fading to transparency at the edges. Keep smaller variants for variety. Preserve clear full-body/face composition and the separate portrait column. Work, combat and quieter moments remain a varied mix. Retain all images, approved options, mappings and frozen inputs. This full table update schedules no redraw or further image trial.

## Consequences

The two accepted pictures stay unchanged as frozen E-0502 evidence. Resume E-0501's full catalog and independent text review, with exact pose/vignette columns and per-ID diffs. Reuse the other session's canonical field and writer/edit plumbing. Existing art can continue to show its original scenery while the authored table records the future proposed vignette.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
