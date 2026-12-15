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

The service retries failures after two minutes with a limit of five starts per 30 minutes. Investigate any scope mismatch or repeated failure before restarting the same service. If interrupted before all.json exists, rerun the guide's full offline plan command only after checking that no planner is active. The local planning guard is transient. Once completed.json matches the remote listing, record the full digest and disable the completed service. Keep local originals until a separate cleanup decision. Never start another uploader alongside the service.

## Verdict

Private B2 recovery works for the live trial. Full-run coverage requires its own verified manifest and completion receipt.
