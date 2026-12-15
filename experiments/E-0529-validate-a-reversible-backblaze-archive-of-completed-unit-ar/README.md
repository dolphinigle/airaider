---
id: E-0529
title: Validate a reversible Backblaze archive of completed unit art originals
date: 2026-12-15
status: done
type: lab
question: Can agents inventory completed originals and restore their exact bytes without copying unrelated files?
verdict: A real source pair restored exactly in offline tests. Live B2 access remains untested.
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

The 15 tests passed, including automatic bucket and endpoint discovery from simulated Backblaze authorization, wrong-bucket rejection and hidden credential entry. They include mixed merc and thrall receipts, held and incomplete pairs, changed sources, link rejection, corrupted downloads, unsafe restore paths, duplicate content, CLI isolation and setup. The Catkin man Animal Companion 4 splash and sheet total 5,932,016 bytes. Both matched the originals byte for byte after recovery from the simulated store. This is an offline fixture digest only.

`2ff3c965b00533545d7d9acc9a1882813a456ae009468c54c181a06afb6c7ffd`

Independent metadata counts in the completed 1,620-set work tree give 1,608 splashes and 1,601 sheets with successful source receipts. The 3,209 originals total 8,569,838,062 bytes. The 2,597 single-link originals occupy 6,948,048,896 allocated bytes. Removing one path to each of the 612 multiply linked originals would retain the other links. These inventory figures are separate from actual digest verification.

## Verdict

The offline workflow supports exact recovery. The first live use still requires the private B2 configuration, a separate upload and restore of the trial, and reconciliation of the full local plan with the inventory. No space was reclaimed in this test.
