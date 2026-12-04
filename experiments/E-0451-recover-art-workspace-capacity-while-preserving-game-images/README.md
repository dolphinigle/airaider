---
id: E-0451
title: Recover art workspace capacity while preserving game images
date: 2026-12-04
status: running
type: lab
question: How much can the art workspace recover while retaining the original signed rooms and gameplay image paths?
verdict: 1,385,111,552 bytes reclaimed at handover, with the verified room pass still running.
decisions: []
commit:
---

## Setup

E-0398's [Quest Locations](https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1) and `bulk.py` are the original Claude room handover. E-0439's Codex production already hardlinks most source duplicates and shipped runtime copies. The four clones point at two art trees through symlinks, and the large Git packs already have shared inodes. E-0354's Claude Unit Art Roster was recovered separately.

`link-identical.py` dry-scans completed art. It checks regular files, inode identity, ownership, permissions, extended attributes and SHA-256, then compares complete bytes before referencing the existing inode. Use `--apply --from-plan <verified-plan>` with completed artifacts only. `--same-name` narrows matching to copied inputs in named variant folders.

Ten original E-0398 room PNGs all had a `caBX` Content Credentials chunk. The signed originals stay in `~/airaider-assets/locations/*/*/raw/`. The active registry has 2,778 single-link derived room PNGs with corresponding originals in the shared art tree. Their original size was 9,139,008,365 bytes. The migration only considers these copies. It regenerates the cut using the E-0398 cutter and compares it before conversion. It skips divergences, extra PNG chunks and non-room files.

```sh
cc -shared -fPIC -O2 exact-webp.c -lwebp -o raw/exact-webp.so
OPENBLAS_NUM_THREADS=1 python3 archive-room-png.py \
  --root ~/airaider-assets/locations \
  --registry ../../v5/src/engine/data/locations.json
```

Add `--apply` to publish each verified WebP and atomically replace its PNG path with a relative compatibility alias. Each WebP preserves every original RGBA byte, including RGB under zero alpha, and has its own correctly typed URL. The script records both file hashes and released allocation. Use `--restore` with the same root and registry to decode the compressed room back to a regular PNG with identical pixels. E-0398 prevents recutting through a compatibility symlink.

## Results

- Two cold E-0436 duplicate PNGs were verified and linked to the corresponding generated-image cache entries. `df -B1 /home` rose from 9,269,047,296 to 9,275,195,392 available bytes over the operation. The retired inodes had 6,160,384 bytes allocated.
- The completed E-0211 pose archive pass linked 177 copied source images and released 292,896,768 allocated bytes. The renamed-reference pass across E-0041, E-0206 and E-0211 linked another 159 files and released 123,686,912 bytes. E-0213, E-0354 and E-0359 linked 1,106 completed input snapshots and released 869,916,672 more bytes. All 1,444 alias pairs were independently checked for inode identity after application.
- Eight E-0439 production room samples picked independently showed a 23.9% reduction with Pillow lossless WebP, 20,649,069 to 15,718,892 bytes, with identical alpha and visible RGB. This simple Pillow encoder dropped RGB below zero alpha. The production migration uses libwebp's exact mode to preserve those channels.
- Ten E-0398 derived room samples encoded with WebP exact mode and passed byte-for-byte RGBA verification. The E-0398 recut matched a separate 24-room bandits/constructs check, and the conversion rechecks each eligible image independently.
- The scratch Vite server used the game resolver and image loader. Chromium loaded both a pilot and an installed room via a canonical `.webp` with `image/webp` and the legacy `.png` alias. Their canvas output matched. Versus the original PNG, alpha and fully opaque pixels matched. On black and white backgrounds, the browser's rounding of partial alpha changed individual channels by a maximum of 1 out of 255 in both rooms. A separate publish-and-restore drill reconstructed the sample PNG bit for bit.

The local manifests, measured cut sizes, scratch Chromium output and `df` snapshots are in `raw/`.


## Continuing room pass

At handover, 145 logged room derivatives had been converted and their installed paths, recorded sizes and source files checked. They released 92,450,816 bytes for a combined 1,385,111,552 bytes of measured allocation reclaimed. `df -B1 /home` showed 10,239,000,576 available bytes, up from 9,392,087,040 at session start while other work used the shared disk. Approximately 2,630 preflight room candidates remained to inspect.

The transient user service `airaider-e0451-rooms.service` continues the one-room-at-a-time pass outside the chat. The initial room manifest is `raw/rooms-applied.tsv`. The service appends to `raw/rooms-service.tsv` and records errors in `raw/rooms-service-errors.log`. To check whether it is still running, use `systemctl --user status airaider-e0451-rooms.service`. The compressor skips already installed aliases and will resume from the next eligible PNG when rerun with `--apply`. A prior output file is accepted only if its bytes match the newly verified WebP.
