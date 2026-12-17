---
id: D-1247
title: Game media lives in its own repo airaider-assets, cloned once at ~/airaider/assets and linked into every folder
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The four working folders (`~/airaider/1` to `4`, D-1103 points 898, 902) are each a full clone of the code repo. From 2026-12-04 the v6 soundtrack masters (606 `.ogg`, 2.1 GB) were committed there, beside the unit art (`v5/public/img/units`, 23.6k files, 1 GB) and voice clips (45 MB): 4 GB of the 4 GB tracked. A routine `git pull` in folder 2 downloaded about 800 MB at 0.8 MB/s, and every folder pays that again. The designer, 2026-12-06, verbatim: "i thought we structured it so that things like music etc isnt copied?", "ok in that case i want u to fix the structure so these "copies" of /1/ arent copying the datas.", then "so i think what you should do instaed, is have a SEPARATE github for assets only. so we still commit assets etc, but its only downloaded ONCE in this machine" and "in one of the folders in .." and "then fix the code so it uses assets there. same structure works for v6."

## Decision

(designer) **Game media has its own GitHub repo, [dolphinigle/airaider-assets](https://github.com/dolphinigle/airaider-assets) (private), cloned once at `~/airaider/assets`. Media is still committed and pushed, there; the machine downloads it once.**

Claude's build:
- The assets repo mirrors the code repo's paths. `tools/assets.txt` lists them: `v6/apps/game/music/audio`, `v5/public/img/units`, `v5/public/audio/voice`. Each is gitignored in the code repo and is a link in every folder to the same path in `~/airaider/assets`, so the code, v5 (Vite) and v6 (Godot `res://music/audio`) read the same paths as before.
- `rec.mjs links` makes the links at session start and, through `tools/githooks` (post-merge, post-checkout, post-rewrite; `core.hooksPath tools/githooks`, now set in all four folders and by `tools/setup-clone.sh`), after every pull. A folder that still has a real folder at a listed path moves what the clone lacks into it, drops what it already has at the same size, and keeps a differing file in `~/airaider-data/leftovers`.
- The pre-commit hook refuses a code commit adding a file over 10 MB or 50 MB in all (`--no-verify` overrides), then runs `rec.mjs check` as before.
- Vite allows `~/airaider/assets` (it serves a linked file by its real path); the music check script copies with `-L`.

## Consequences

- New media (music masters, unit art, voice clips) is committed and pushed in `~/airaider/assets`, not in the code repo; a new media folder goes in `tools/assets.txt`, `.gitignore` and the assets repo.
- The code repo's history keeps the old 4 GB (a fresh clone still downloads it once); future pulls no longer carry media. Shrinking that history would need a rewrite and force push, not done.
- Code and media are not pinned to each other: every folder sees the assets clone's current state.
- Other media stores (`~/airaider-assets`: locations, hold, sound, generated art, music sources; 50 GB) are unchanged and still local only.

## Options considered

- One local store, not in git (built first, the same day): one copy, but no backup or history for media. Replaced by the designer's assets repo.
- Git LFS: the usual tool, but each clone still fetches its own copy and GitHub's free LFS quota is 1 GB.
- A git submodule: pins media per code commit, but each folder would check out its own copy again.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
