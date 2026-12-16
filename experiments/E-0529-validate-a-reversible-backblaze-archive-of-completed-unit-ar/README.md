---
id: E-0529
title: Validate a reversible Backblaze archive of completed unit art originals
date: 2026-12-15
status: done
type: lab
question: Can agents inventory completed originals and restore their exact bytes without copying unrelated files?
verdict: Live private B2 upload and restore reproduced both originals byte for byte.
decisions: [D-1269]
commit: 0ba76b31f
---

## Question

E-0451 preserved evidence when reclaiming space. E-0508 depends on exact original hashes. We need a private off-machine copy with a discoverable index. Any change to the PNG bytes or inclusion of worker logs would disqualify the procedure.

## Setup

From the project root on the E-0529 revision based on 0ba76b31f, run the following offline tests.

```sh
python3 -B -m unittest discover -s tools/art-archive
python3 -B experiments/E-0529-*/offline-pair.py
```

The second command substitutes a disposable local CLI executable for the network client and reads the first eligible E-0508 pair. It exercises planning, repeat upload, enumeration and a fresh restore by remote manifest digest. Neither command uses real credentials, makes a provider request or modifies existing art.

## Result

The 22 tests passed, including automatic bucket and endpoint discovery from simulated Backblaze authorization, wrong-bucket rejection and hidden credential entry. They include mixed merc and thrall receipts, held and incomplete pairs, changed sources, link rejection, corrupted downloads, unsafe restore paths, duplicate content, CLI isolation and setup. The Catkin man Animal Companion 4 splash and sheet total 5,932,016 bytes. Both matched the originals byte for byte after recovery from the simulated store. The live run used the [B2 handoff](../../tools/art-archive/README.md) on the private bucket `airaider` in `us-east-005`. The live ACL contained only the owner with full control. AWS CLI 2.7.21 returned empty stdout on empty listings and an exact 404 with a retry annotation on missing objects. The adapter handles these responses and refuses ambiguous errors. The trial upload read both objects back before storing the manifest. Listing the bucket found the expected manifest. A fresh restore by digest reproduced both originals byte for byte on Dec 15. No local originals were removed.

Verified trial manifest

`2ff3c965b00533545d7d9acc9a1882813a456ae009468c54c181a06afb6c7ffd`

Independent metadata counts in the completed 1,620-set work tree give 1,608 splashes and 1,601 sheets with successful source receipts. The 3,209 originals total 8,569,838,062 bytes. The 2,597 single-link originals occupy 6,948,048,896 allocated bytes. Removing one path to each of the 612 multiply linked originals would retain the other links. These inventory figures are separate from actual digest verification.

## Managed full transfer

The designer, verbatim, "backblaze ok? i can leave to u yes?" and "dont forget to commit the backblaze instruction into the repo so other sessions know it" and "and in particular they also know how to access the bucket".

Use [the access guide](../../tools/art-archive/README.md) from any current checkout on this machine. The E-0508 job uses the shared `~/airaider-data/art-archive/e0508-merc/` directory. A local plan is produced first. The [service](airaider-e0529-b2-merc.service) runs pinned copies of [transfer.py](transfer.py), archive.py and b2.py in the runtime subdirectory. It waits up to two hours for the plan and checks the cohort, source root, total count, byte count and destination before uploading. The progress file records only downloaded and hash-verified objects. Resume uses the same plan and files. The remote manifest is verified last. The service writes completed.json only after the upload result matches the expected digest and counts.

```bash
systemctl --user status airaider-e0529-b2-merc.service --no-pager
journalctl --user -u airaider-e0529-local-plan -u airaider-e0529-b2-merc -n 15 --no-pager
python3 - <<'PYTHON'
import json
from pathlib import Path
batch = Path.home() / "airaider-data/art-archive/e0508-merc"
progress = batch / "progress/verified.json"
done = batch / "completed.json"
print("Plan present", (batch / "all.json").is_file())
print("Verified unique PNGs", len(json.loads(progress.read_text())["verified"]) if progress.exists() else 0)
print("Completion receipt", done.read_text() if done.exists() else "pending")
PYTHON
```

The service retries failures after two minutes with a limit of five starts per 30 minutes. Investigate any scope mismatch or repeated failure before restarting the same service. If interrupted before all.json exists, rerun the guide's full offline plan command only after checking that no planner is active. The local planning guard is transient. The completion receipt must match the full remote listing. Keep the uploader enabled through the cleanup handoff. Do not start another uploader alongside the service.

## Published merc originals only

The designer, verbatim, "also is the backblaze upload done? if so can youf ree space by deleting the uploaded files". This applies only to this upload. Use the completion-triggered job below. Its scope is the two native PNGs from each of the 958 mercs in the original publication receipt. These 1,916 files total 5,101,950,690 logical bytes before link checks. Leave all 1,293 other originals available to E-0536. That controller works exclusively on holds. Leave multiply linked files, game WebPs, prompts and all receipt files in place. B2 may be the sole remaining copy of an evicted native PNG. Use the [restore guide](../../tools/art-archive/README.md) before replay.

The expected full manifest is `e52cf34a0c9b684bd64b02c6e2fe3bacd3afa07e5a2eddd86e6a1bfd6ef702dc`. The digest alone does not establish completion. [evict.py](evict.py) requires completed.json, the two uploader locks, inactive original merc and transfer services, exact plan and original publication digests, private B2 access, the matching remote manifest and a listing of every object. It restores both Catkin man Animal Companion 6 natives from the remote digest and verifies them by SHA-256. Every eligible file must match its local receipt, size and hash. The helper rechecks file identity before removal. A dry run omits `--execute`.

The pinned helper lives under `~/airaider-data/art-archive/e0508-merc/eviction-runtime/`. It uses `experiments/E-0529/{evict,transfer}.py` and `tools/art-archive/{archive,b2}.py` relative to that directory. The [uploader drop-in](reclaim-after-upload.conf) belongs in `~/.config/systemd/user/airaider-e0529-b2-merc.service.d/`. The [low-priority service](airaider-e0529-reclaim-merc.service) lives in the parent unit directory. A user manager reload activates the handoff without restarting the uploader. There is no recurring scan. A failure permits two more starts ten minutes apart. The service skips an already completed cleanup.

Check the actual outcome using the commands below. Report removed counts, bytes, the recorded restore evidence and the measured available-space change. Other jobs can consume or release space during cleanup. In case of interruption, reconcile earlier journal totals and any absent files before reporting.

```sh
systemctl --user show airaider-e0529-b2-merc.service -p ActiveState -p OnSuccess
journalctl --user -u airaider-e0529-reclaim-merc.service -n 12 --no-pager
cat ~/airaider-data/art-archive/e0508-merc/eviction.json
```

The 10 isolated eviction tests and 22 archive tests passed. The live local preflight verified the pinned plan, publication receipt and sample role receipts. It correctly stopped at the missing completion file. The listing still contained only the two-file trial. No cleanup was claimed from those checks.

## Verdict

On Dec 16 the full merc archive completed. B2 lists manifest `e52cf34a0c9b684bd64b02c6e2fe3bacd3afa07e5a2eddd86e6a1bfd6ef702dc` for 3,209 verified PNGs (8,569,838,062 bytes). The cleanup restored and hash-checked both Catkin man Animal Companion 6 originals from that manifest. At 18:49 WIB it removed 1,448 published single-link originals, freeing 3,864,563,712 allocated bytes. It retained 468 linked originals, all 1,293 held files and the game media. See `~/airaider-data/art-archive/e0508-merc/{completed,eviction}.json`. The thrall and recovery cohorts are separate.
