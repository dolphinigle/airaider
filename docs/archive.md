# The archive: what is in Google Drive

Pictures, sounds and packs of finished work, moved off this machine (D-1103 points 2305, 2644). They are plain files in the designer's Google Drive (dolphinigle@gmail.com), **`Archives/airaider/<set>/`**, under the same paths they had here. Texts, tables and scripts stay in their folders. Get files back with `python3 tools/art-archive/cold.py restore <set> --to <new folder> [--only <text in the path>]`; `show <set>` lists what is in one, `list` says where each set is. To add to it: the [cleanup](../.claude/skills/cleanup/SKILL.md) and [to-webp](../.claude/skills/to-webp/SKILL.md) skills. How it works: [tools/art-archive](../tools/art-archive/README.md).

**Moving from Backblaze (since 2026-12-26):** the sets below went to the private bucket `airaider` first and move to Drive one after another; `restore` finds a set wherever it is.

| Set | What it holds | Was in | Local copy |
|---|---|---|---|
| `v6-splash-sources` | What the final unit splashes were merged from (E-0626): pictures, cut faces, redos; 33,214 files, 43 GB | `/mnt/work/airaider-splash` | gone; `pics` and `keyed` there lead to the finals in `airaider-splash-v6`; `pages/`, `posestudy/` and `replaced/` stay |
| `v6-bulge-sources` | The same for the 603 men of E-0627, with the trials; 4.7 GB | `/mnt/work/airaider-bulge` | gone; `pics` and `keyed` there lead to the finals; `fixes/` stays (redraws) |
| `old-experiments` | Pictures and sounds of the experiments that were finished before 15 December (91 of them had any, E-0033 to E-0526) and the old music replacement run; 69,047 files, 33 GB. Take one with `--only experiments/E-0213` | `airaider-data/experiments` | texts stay; each folder has an `ARCHIVED.md` |
| `enemy-art-run` | The enemy and quest-room drawing run of folder 2: raw sheets, tries, rejected and old frames; 42,604 files, 26 GB | `2/.enemy-art-run` | the finished frames (`game-arch`) and the rooms the game uses (`airaider-assets/locations`) stay |
| `art-store-sources` | Raw quest-room pictures, the sound libraries and the music sources and candidates; 9,824 files, 43 GB | `airaider-assets/sound`, `v6/music-sources`, `v6/music-candidates`, `locations/*/*/raw` | their texts stay, and so do the sounds the game uses (`sound/picked`) and the cut rooms |
| `e0656-covers-sources` | The source sheets of the v6 covers (E-0656), with the earlier tries and references; 0.9 GB | `airaider-data/experiments/E-0656-.../raw` | still here too; the finished set is in the assets repo, `v6/covers` |
