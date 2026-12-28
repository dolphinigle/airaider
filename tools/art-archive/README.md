# Offline art archive

> **Since 2026-12-26 the archive is Google Drive: see [below](#the-archive-in-google-drive-coldpy-drivepy-2026-12-26).** **Send nothing new to Backblaze.** **Everything there has moved and is compared (2026-12-28); once the designer has deleted the bucket, `b2.py`, `archive.py`, `move_b2.py` and the rest of this page can go.** The rest of this page is only for reading back the older unit-art originals there, until they have moved.

[D-1269](../../docs/decisions/D-1269-archive-completed-offline-unit-art-originals-in-private-back.md) keeps exact, uncut source PNGs recoverable outside the game. The game reads published WebPs in `airaider-assets`. Building and playing require no cloud credentials. A completed run can include holds. Archiving an image does not approve it for play.

## Access from any current checkout on this PC

The project uses private Backblaze B2 bucket `airaider`, endpoint `https://s3.us-east-005.backblazeb2.com`, prefix `airaider-art/v1/`. The tool automatically loads the art machine owner's shared configuration from `~/.config/airaider/art-b2.json`. Leave the configuration file closed. No additional setup is needed in other clones under this user.

Run the following from a current checkout to list verified manifest IDs. Each line identifies one complete archive. An in-progress transfer has no manifest until its objects have been checked.

```bash
python3 tools/art-archive/archive.py list
```

To confirm read access end to end, restore the two-file E-0529 live trial into a fresh private directory. This uses about 6 MB. The tool verifies both downloads. The expected originals are `merc/catkin-man/animal-companion-4/{splash,sheet}.png`. The full cohort has a different manifest ID.

```bash
trial=2ff3c965b00533545d7d9acc9a1882813a456ae009468c54c181a06afb6c7ffd
check=$(mktemp -d)
python3 tools/art-archive/archive.py restore "$trial" --to "$check/art"
printf 'Restored under %s\n' "$check/art"
```

The verified manifest ID belongs in the experiment record. Compare it to the one listed by the tool. For the E-0508 bulk run check `~/airaider-data/art-archive/e0508-merc/completed.json` and the [E-0529 record](../../experiments/E-0529-validate-a-reversible-backblaze-archive-of-completed-unit-ar/README.md). A partial progress file is insufficient proof of completion. Never start a second writer if the service is active.

If the grant has expired, the file is absent on a new machine, or access is denied, report the specific issue. The owner can run the setup command below locally with a new restricted key. Never request the key in chat. Do not substitute the machine's AWS account. The game itself needs no Backblaze access.

## Setup for a new machine or a replacement key

1. Create a [private B2 bucket](https://www.backblaze.com/docs/cloud-storage-create-and-manage-buckets) dedicated to this project. Use lowercase letters, numbers and hyphens for the name. The project bucket is `airaider`. Setup discovers the S3 endpoint automatically. Leave automatic deletion of current files off.
2. Create a [standard application key](https://www.backblaze.com/docs/cloud-storage-application-keys) scoped to just that bucket, **Read and Write**, file name prefix `airaider-art/` including the trailing slash. Leave **Allow List All Bucket Names** off. Store the key ID and the one-time application key in a password manager. The web console's write permission can also allow deletion. Protect this credential.
3. From the checkout run `python3 tools/art-archive/archive.py setup --bucket airaider` in a private terminal. Enter only the key ID (`keyID`) and application key (`applicationKey`). Never put keys in chat, command arguments, environment files in the checkout or logs. The machine-local configuration is `~/.config/airaider/art-b2.json` with mode 0600. Never print this file. Setup uses [Backblaze account authorization](https://www.backblaze.com/apidocs/b2-authorize-account) over HTTPS to identify the bucket, endpoint and permissions. It saves the validated configuration locally. A restore trial tests actual object access. [Revoke](https://www.backblaze.com/docs/cloud-storage-create-and-manage-app-keys) and replace any key exposed in chat or logs.

Use Python 3.10+ on Linux and AWS CLI v2. The tool runs the CLI against the B2 S3 endpoint with isolated credentials. Never use the default AWS profile, change global settings or use a generic sync command. Stay under `airaider-art/v1/`. There is no remote delete operation. Use a single archive writer across hosts. The installed CLI checks existence before writing and cannot atomically exclude a competing writer.

## The archive in Google Drive (`cold.py`, `drive.py`; 2026-12-26)

**New archives go to the designer's Google Drive, `Archives/airaider`, never to Backblaze** (D-1103 point 2644). The routine, with who to ask and what must stay, is the [cleanup skill](../../.claude/skills/cleanup/SKILL.md); PNG sets that stay: [to-webp](../../.claude/skills/to-webp/SKILL.md). What is stored: [docs/archive.md](../../docs/archive.md).

- **`cold.py`** stores a folder's pictures, sounds and packs (texts, tables and code stay) as plain files under `Archives/airaider/<set>/`, compares every file's SHA-256 with Google's, lists, restores, and frees the local copies (`free <set>` counts, `--go` removes). A set's list is in `~/airaider-data/art-archive/cold/sets/` and in `Archives/airaider/_lists/`.
- **`drive.py`** is the way in: rclone (`~/.local/bin/rclone`) with a one-hour token from a gcloud sign-in of its own (`~/.config/airaider/gcloud-drive`, never the machine's normal gcloud, which is the company's), tied to the `Archives` folder (`~/.config/airaider/drive.json`). Calls count on the Google project `airaider-archive-78960`. Signed out: it prints the line the designer runs. Never print a token.
- **`move_b2.py`** moves everything in Backblaze to Drive, unpacked; `status` shows how far. It removes nothing in Backblaze; that waits for the designer's word after the last comparison. Then `b2.py`, `archive.py`, `move_b2.py` and the rest of this page can go.
- **`to_webp.py`** writes a checked WebP beside each finished PNG; `free <set> --if-webp` then removes the stored PNGs.
- After a change: `python3 -m unittest tools/art-archive/test_cold.py`.

## Each art handoff

At the end of each unit-art batch, report which jobs are terminal, publication and hold counts, eligible original count, archive status and remaining disk space. Check the task's authorization before transferring art externally. Report any pending cloud step with the cohort path in the local board. Keep working on unrelated approved tasks if the archive is unavailable. Never infer publication, archival or permission to delete from a finished queue.

Use a completed, idle cohort with E-0508-style source receipts. A plan reads only local files. New queues should produce the same role outcomes and terminal records. Other layouts, including older enemies and locations, need an explicit, tested mapping from admitted sources to their hashes before transfer. Never recurse over raw trees for upload. Keep logs, reference material, templates, prompts, specs, receipts, and generated review boards local. Keep the exact published game copies in the assets repo.

Run from the project root. For the completed E-0508 mercs use the inherited v5 work directory, even though controller v10 completed it. For the next cohort replace the work path and choose a new archive directory per run.

```bash
archive=tools/art-archive/archive.py
work=$(realpath experiments/E-0508-*/raw/fresh-production-v5/work)
plans="$HOME/airaider-data/art-archive/e0508-merc"
mkdir -p -m 700 "$plans"
python3 "$archive" plan "$work" --limit 1 --out "$plans/trial.json"
```

Plan outputs are create-only. If a plan already exists, check the root and use the saved plan when it still matches the job. Inspect the trial plan for a receipt-matched source. With authorization, test the entire path first.

```bash
python3 "$archive" upload "$plans/trial.json"
python3 "$archive" list
# Copy the returned manifest digest, then test discovery without the local plan.
read -r -p "Trial manifest digest " trial_digest
python3 "$archive" restore "$trial_digest" --to "$plans/trial-restored"
```

Use an absent destination for each restore. Compare the returned files with the originals by relative path and SHA-256. Once verified, plan the whole cohort. Reconcile counts, held items and bytes against the run before uploading.

```bash
python3 "$archive" plan "$work" --out "$plans/all.json"
python3 "$archive" upload "$plans/all.json" --resume-dir "$plans/progress"
```

The tool keys the original bytes by SHA-256 and reads them back before committing the remote manifest. On interruption, rerun the same command with the unchanged plan and progress directory. The progress file binds already verified objects to the archive, bucket and endpoint. A resumed upload still checks local originals. For the managed E-0508 upload use the existing service instead of launching a second command. Stop on mismatches, missing credentials, or authorization errors. Never overwrite an unexpected object, retry a generation, or call a vision model to recover a missing file.

## Restore and space reclamation

For a single look, provide its exact path from the cohort. This downloads only the verified manifest and that look's archived PNGs. For example, use the trial ID above or the completed full archive ID.

```bash
one=$(mktemp -d)
python3 tools/art-archive/archive.py restore "$trial" --look merc/catkin-man/animal-companion-4 --to "$one/art"
```

Record the cohort, manifest digest, counts, verified bytes and restore-test result in the experiment handover. Local plans contain the source root. The portable remote index contains relative paths, sizes and hashes. Record the verified digest separately so another machine can select and verify the right archive.

```bash
python3 tools/art-archive/archive.py list
mkdir -p -m 700 "$HOME/airaider-data/recovery"
read -r -p "Verified manifest digest " digest
python3 tools/art-archive/archive.py restore "$digest" --to "$HOME/airaider-data/recovery/$digest"
```

A restore stages PNGs in a fresh tree. For replay, match each original to the recorded role hash and return it to the original relative path under the correct work root. Never overwrite conflicting files. Keep the original receipts and other inputs, including the splash used as the reference for the sheet. Preserve all holds and the one-read rule.

**E-0529 has one authorized follow-up** for the original 958 published mercs only. The [E-0529 service and restore checks](../../experiments/E-0529-validate-a-reversible-backblaze-archive-of-completed-unit-ar/README.md#published-merc-originals-only) run after the full transfer. Check `~/airaider-data/art-archive/e0508-merc/eviction.json` and the service journal before reporting any reclaimed space. The full manifest is the restore source for removed PNGs. Keep the 662 held sets local for E-0536. This permission does not carry forward to future cohorts.

**The Codex image cache holds a second link of every subscription original.** `codex exec` keeps each drawn picture in `~/.codex/generated_images/<thread>/exec-*.png`, and the workers hardlink the admitted ones into their work folders (receipt-resuming versions add more names, such as `fresh-thrall-production-v1` to `v3`). An eviction that removes only single-link files therefore frees almost nothing: E-0530's Dec 20 pass freed 22 MB of 5.2 GB. The 2026-12-20 reclaim (`~/airaider-data/art-archive/reclaim-2026-12-20/`, receipt `evict2.json`) reran the pinned inventories, B2 listing and independent restore, then removed every name of each installed original once all names were found in the cache or the cohort's own `fresh-*` work folders. Do the same for future cohorts: count the cache names, and skip any file with a name elsewhere. Cache pictures with a byte-identical copy in an experiment folder are redundant (`b_copies.py` there removed 1,222, 3.98 GB). Cache pictures with no other copy can be what a paused worker's cache recovery needs (E-0548), and they are not receipt-matched originals, so they stay unless the designer decides otherwise.

**Uploading leaves local files in place.** To reclaim space, separately agree on the exact scope. First confirm a completed, inactive cohort, a verified remote manifest, a successful independent restore, matching current local hashes and recoverability of any hardlinked originals. Stop if any active worker or recovery process needs the files. Shared raw storage affects every clone. Only count actual free-space change. Never remove cache trees, receipts, held evidence, or game files as a shortcut. An off-machine original with no remaining local copy would be the only copy. Decide whether to retain a second backup before eviction.
