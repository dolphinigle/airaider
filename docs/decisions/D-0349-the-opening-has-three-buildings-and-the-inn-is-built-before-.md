---
id: D-0349
title: The opening has three buildings and the Inn is built before staffing
status: superseded
date: 2026-11-04
decided-by: designer
supersedes: [D-0347]
superseded-by: D-0352
evidence: []
sources: []
---

## Context

Latest designer ruling, verbatim:

> change so inn isnt bilt from start. the worker slot shouldbe unlocked from start. instead the inn shouldnt be built. as start make it so the only rooms are dormitory, work yard, and war room. player should be encouraged to build the library next automatically so that they can build other rooms. recruiting should be possible via tickets EVEN WITHOUT inn built.

The designer then requested "ready for /compact first." Record the target before implementation resumes.

## Decision

- A new game has only Dormitory, Work Yard and War Room built.
- Farm and Inn are not prebuilt. Keep their existing starting research unlocks.
- The Inn's first Recruiter slot comes with building the Inn at T1, as other Jobs do. Supersede D-0347's paid T2 first-slot gate.
- Automatically encourage building the Library next; it remains unlocked at start and opens research for further rooms. Exact guidance presentation is an implementation detail, still to build.
- Recruit-ticket reveal and hiring work without any Inn. The Inn is a staffed source of new tickets once built, not a prerequisite for using tickets.

## Consequences

Implementation pending at the compaction checkpoint. Change the starting building list, restore the Inn first-slot data/logic and compatible saves, add opening guidance in both UIs, and verify ticket recruitment with no Inn. Preserve the summed goods bar (D-0348), five-percent skill attribute factor (D-0346), fewer rolled skill slots (D-0345) and profile principles (D-0343/D-0344).

The earlier generic locked-slot idle-warning correction (E-0064) was tested and can remain, but its historical T2 Recruiter fixtures no longer define the target. Existing saves should preserve built buildings; the new three-building layout is for new games. Current founder seed traits/art should remain valid because starters are rolled before base/board work; verify rather than re-search automatically.
