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

## Additional headroom

The installed hold is 167 MB and already stores its rooms as WebP. The older curio store has 6,096 single-link derived PNGs occupying 4,130,459,648 bytes. These cuts still have original E-0398 sheets and cut masks. Eight sample cuts reconstructed to the exact existing RGBA before encoding. Lossless WebP reduced them from 6,677,909 to 5,415,666 bytes, or 18.9%. That implies about 0.78 GB across the eligible store before per-file skips. Both open and closed states of the rocking horse passed Vite and Chromium through the previous PNG URL and the correctly typed WebP URL. Alpha and opaque pixels match the PNG. Black and white composites differ by at most 1 in an individual color channel. The installed two-state pilot cleared 303,104 allocated bytes. Signed sheet files, masks and particles stayed at their existing paths.

The historical size index found 70 remaining groups in the seven named cold native-art experiments with about 298 MB of possible single-link matches. This upper bound groups by file size and metadata. `link-historical-art.py` verifies full byte equality and extended attributes before replacing any archived duplicate. Signed content remains byte-exact. The eight sampled newer E-0439 rooms encode down by 17.9% in total and reconstruct the original PNG byte for byte. The potential pool has 1,538 three-link room cuts and occupies 4.35 GB. Their reviewed and shipped paths share those inodes and exact-PNG audits depend on them, so this follow-up leaves that pool in place.

The transient `airaider-e0451-extra-headroom.service` waits on the existing room archive lock, then runs the indexed historical passes and curio compressor sequentially. Their logs are `raw/historical-headroom-links.tsv` and `raw/curio-service.tsv`. The first and last global disk snapshots are `raw/headroom-before.txt` and `raw/headroom-after.txt`. The curio pass resumes by skipping previously converted aliases. To run the same commands under the lock after interruption:

```sh
flock raw/room-archive.lock python3 link-historical-art.py --apply raw/headroom-art-size-index.json
OPENBLAS_NUM_THREADS=1 flock raw/room-archive.lock python3 archive-curios.py \
  --root ~/airaider-assets/locations --registry ../../v5/src/engine/data/locations.json --apply
```

Use `archive-curios.py --restore` with the same root and registry to restore regular PNG files. E-0398 also checks for a compatibility alias before writing any of these cuts during a recut.

## Completed room pass

Across the initial and service manifests, all 2,777 converted room paths resolved to their verified WebP files. The completed room pass reclaimed 1,727,811,584 allocated bytes with an empty service error log. Together with the first 1,444 duplicate archive references, this accounts for 3,020,472,320 reclaimed bytes before curio conversions and later historical links. Source PNG masters remain in place. The completed curio pass reclaimed another 784,236,544 allocated bytes across 6,096 verified aliases. Another 811 historical references were verified as hardlinks and reclaimed 221,552,640 bytes. Total reclaimed across these passes is 4,026,261,504 allocated bytes. Current free space also reflects other work on the disk.

## Cold cache and archive follow-up

`dedup-cache.py` starts with one explicitly selected cold cache or archive and checks its single-link images against project donors. A size/metadata index and two byte samples narrow the comparisons. SHA-256 and a full byte comparison precede replacement. The old link helper verifies file identity, ownership, permissions and extended attributes. The target keeps its path and bytes and adopts the donor inode's timestamps. Donor and target must stay immutable afterward. Active game assets and production evidence served only as donors, and only cold single-link copies were replaced.

The follow-up verified 136 replaced paths by installed inode and SHA-256 and released 59,670,528 allocated bytes (0.056 GiB). The Codex cache accounted for 16 paths, cold foe recovery and review archives for 83, and E-0448 registration and review copies for 37. A prior release scan stalled during directory enumeration and was stopped before applying any links there. Smaller cache candidates and old runtime backups yielded no extra matches. Detailed receipts are in `raw/cache-dedup-*/applied.tsv` and `raw/*-dedup.tsv`.

## Cold renderer captures

The E-0438 and E-0440 renderer trials have cold result screenshots and combat-beat stills. The follow-up packs only single-link captures with ordinary ownership and PNG metadata limited to sRGB. It verifies each decoded RGBA byte, embeds the original sRGB chunk in the WebP, and retains the relative PNG path as a symlink to the sibling WebP. The four-capture preflight saved 1,249,785 of 4,748,049 logical bytes (26.3%). Four installed samples separately passed the WebP hash and compatibility-path checks and restored to regular PNGs with identical RGBA and sRGB metadata in scratch. The original PNG encoding can differ on restoration.

The transient `airaider-e0451-renderer-captures.service` records source and packed hashes and reclaimed allocation in `raw/renderer-captures-applied.tsv`. Its global disk snapshots and error log are in the same directory. Neither the signed generation pools nor E-0439's audited multi-link room cuts are eligible.

At handover, 71 captures had released 24,002,560 allocated bytes out of 222 candidate paths. The pass was still running. The shared filesystem had 4,397,895,680 available bytes, including concurrent hardlink recovery.

```sh
flock raw/room-archive.lock python3 archive-renderer-captures.py --apply
flock raw/room-archive.lock python3 archive-renderer-captures.py --restore
```

## Interrupted publication downloads

On December 5 the image publication job repeatedly timed out during an advancing Git fetch. Seven abandoned temporary packs had no open file descriptors and failed their pack trailer checksum. Removing those seven incomplete downloads released 3,157,475,328 allocated bytes. The full upstream commit and its reachable object gap were verified from immutable Git objects already present in the play clone before a successful fetch from origin. Checkpoint fetches now use Git's stalled-transfer timeout so large downloads can finish. The image queue resumed after free space passed 4 GiB.

The renderer pass finished with 214 archived PNG captures. Their compressed files occupy 254,783,530 logical bytes, down from 322,870,966. The change freed 68,694,016 allocated bytes. A final pass verified all 214 legacy paths, file sizes and stored WebP SHA-256 hashes; the service error log was empty. Including 59,670,528 bytes from identical image files and the seven interrupted publication downloads, this December 5 recovery reclaimed 3,285,839,872 allocated bytes.
