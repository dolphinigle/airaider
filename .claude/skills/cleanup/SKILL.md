---
name: cleanup
description: Free disk space by moving finished work's pictures, sounds and packs to Backblaze, safely. Use when the designer types /cleanup, says the disk is full, or asks to clean up, archive, or move things to Backblaze; also when a session finishes a big picture run and wants its drafts off the disk.
---

# Cleanup: finished pictures to Backblaze

`/cleanup` = do all of it. `/cleanup look` = steps 1 and 2 only, then a table. `/cleanup <folder or E-id>` = only that. Pictures that stay but are still PNG: the `to-webp` skill.

What is stored already: `docs/archive.md`. The tool: `tools/art-archive/cold.py` (`-h` lists its commands). Bucket and key are set up; never print or ask for the key.

## The rules

1. **Ask who made it.** Every folder `1` to `5` has its own session. A folder's drafts go only after its session says they are finished; no answer means it stays.
2. **Uploaded, compared, then removed.** `store` downloads each part again and compares it. Only `cold.py free --go` removes; never `rm`. It re-reads every file and keeps any that changed.
3. **Only media goes.** Texts, tables, prompts, receipts, scripts and pages stay, so the work can still be read.
4. **Never remove:** the final sets (`airaider-splash-v6`, `airaider-enemies-v6`, `airaider-events/pics`, `airaider-bulge/fixes`), `assets/`, what the game reads in `airaider-assets/`, anything a running job writes, `v5/saves`. A final set may be stored as a second copy; it leaves only when its WebP is in place (`to-webp`).
5. **Not for this skill, ask the designer:** `~/.codex` and session logs, folders nobody knows, git worktrees, the play folder `1`, sound when only pictures were asked for.

## The steps

**1. Look.** In parallel, each under a minute:

```bash
df -h /mnt/work /home
cd /mnt/work/airaider && ls -d */ | grep -vE '^(assets|[1-5])/' | xargs -P 3 -I{} timeout 50 du -sh {}
cd ~/airaider-data/experiments && ls -d */ | xargs -P 3 -n 12 timeout 50 du -s | sort -rn | head -40
python3 tools/art-archive/cold.py list
```

Read `docs/now/*.md` for what is live. Take what is large and not in `list`.

**2. Ask.** `ListAgents`, match sessions to folders (`~/.claude/sessions/<pid>.json` has `name` and `cwd`), and send each one message: its large folders by name with sizes, "for each: DONE or KEEP, with the exact subfolders to keep; delete and upload nothing yourself; name anything of yours I missed". Nobody in a folder: judge from its README status and `docs/now/<n>.md`, and put what is unclear to the designer. When two folders disagree, the one that made it decides; when either says a script still reads it, it stays.

**3. List.** One text file a set, in `~/airaider-data/art-archive/cold/lists-<date>/`: folders inside the root, one a line, `-folder` to leave one out. Then check, before anything is sent:
- `cold.py plan <root> --under list.txt`: files and size.
- Who still reads it: `git grep -n 'E-0605[^ ]*/raw/'` over docs, v5, v6, tools, experiments, and symlinks that point inside (every folder's `experiments/E-*/raw` link is normal).
- Accepted pictures exist in `docs/img` or the assets repo, not only in `raw/`.

**4. Store,** in the background at low priority. One `store` at a time on this machine; the same line carries on after a stop.

```bash
nice -n 19 ionice -c3 python3 tools/art-archive/cold.py store <set> <root> --under list.txt \
  --note "what it is; paths as in <root>" --work ~/airaider-data/art-archive/cold/work
```

Root: `~/airaider-data` for experiments (so paths start with `experiments/E-…`), else the folder itself. `--work` keeps its 2.5 GB of parts off the small system disk. Set names: what it is and the month, `concept-art-2026-12`; never reuse one.

**5. Test one file back:** `cold.py restore <set> --to <new scratch folder> --only <one path>`, compare with `cmp`.

**6. Free.** `cold.py free <set>` counts, `cold.py free <set> --go` removes and leaves an `ARCHIVED.md` where the pictures were. Ask the owner again if hours have passed since its answer. "A second name elsewhere" means a hard link (the Codex picture cache, `tools/art-archive/README.md`): that space returns only when the other name goes too.

**7. Record.** One row a set in `docs/archive.md` (what, where it was, what is still local), commit, push. Tell the designer in a few lines: `df` before and after, what went, what stayed and why, what waits on them.

## Getting something back

`python3 tools/art-archive/cold.py restore <set> --to <new folder> [--only <text in the path>]`; `cold.py show <set>` lists its files.
