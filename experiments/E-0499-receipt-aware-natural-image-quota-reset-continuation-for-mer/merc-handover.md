# Merc continuation

The user systemd timer `airaider-e0499-merc-w1.timer` is enabled and waiting for **December 11, 2026 at 08:40 UTC / 15:40 WIB**. It starts `airaider-e0499-merc-w1.service` once with `Restart=no`. The thrall pilot retains its independent 08:09:35 UTC start. Both E-0492 production and its checkpoint are inactive.

The captured queue has **1,746 looks** and **3,492 missing source roles**. It contains the original 1,743 never-started IDs and these three prior requests, where the image tool returned a structured HTTP 429 daily limit before admitting an image.

| Look | Refused role | Provider observation UTC |
| --- | --- | --- |
| `southerner-man/dual-wield-3` | Splash | December 11 06:05:18.657936 |
| `orc-man/firearm-2` | Splash | December 11 06:05:18.632457 |
| `northerner-woman/polearm-3` | Splash | December 11 06:05:37.476658 |

These receipts advertise a 1,440-minute image limit and reset epoch `1796976515`, December 11 at 08:08:35 UTC. The weekly subscription meter is a separate 10,080-minute window. Its original E-0492 ending snapshot showed 75% remaining, and the subsequent shared-account observation showed 72% remaining. The merc service records its own weekly snapshots before and after each run and checks that the scheduled work stays in the same weekly window.

The first ordinary request is the refused `southerner-man/dual-wield-3` splash using its exact original inputs. Each window runs one ordinary image-bearing look before starting the three workers. If the image tool refuses again, already admitted sources stay with their hashes, and only an explicitly image-free refusal at a new daily boundary permits one later probe. The queue can use **four natural daily windows total**, including this first window. Its maximum is 3,492 distinct source roles and 1,746 combined Luna-medium sprite reads. The immutable E-0492 renderer and first-attempt evidence remain in their original directories. A changed or ambiguous receipt stops continuation.

The new raw evidence roots are `raw/merc-v1/window-1` through `raw/merc-v1/window-4`. Future inventory reads these roots from the captured manifest so their native files and claims stay visible. The first verified delivery is checkpointed immediately, and subsequent batches flush at 16 deliveries, after 30 minutes with pending approvals, or on window termination. The shared checkpoint publishes exact media before its registry update.

| Evidence | SHA-256 |
| --- | --- |
| Original E-0492 plan | `e45157fa7c9c6ab4f4b530932173824ffd46615851f53f04f8255c26b5fe9415` |
| Captured `merc-cohort.json` | `db3210868fa221e9271d36c3b662368568d28d38fde1244c902d6ea517c6e84f` |
| First `window.json` | `e8bc62cf42197f000bfac22e76558272411e728293369a4c303c0c7e8e65e5bf` |
| `merc-resume.py` | `00646e9543ddc8a94015fe933976423efc46fcdb7aa93d75bad0f75fe89c8047` |
| `merc_receipts.py` | `c341b1f749aa1de5b8390a1a850c1f88a2c613128d67fe5e44f9c25b0da3e206` |

Ten offline tests passed, including refusal proof, no-image and metadata holds, source hashes, partial carry, reset boundaries, one probe and one timer claim, future inventory, the periodic checkpoint during a run of holds, and final media-first publication. Frozen-renderer preparation for `elf-man/faith-3` produced the expected concept, spec, prompts, template, preparation receipt and log with zero model calls. The first provider probe and actual publication remain pending at the armed checkpoint.

Before the first service invocation, the initial timer was disarmed while the periodic checkpoint was tightened. Its capture, code and scheduling receipt are retained in `raw/merc-pre-arm-audit`. The single enabled 08:40 UTC timer now points to the final capture above. Systemd verified both unit files, and the current service has zero starts and no invocation ID.

From this experiment directory, `python3 merc-resume.py status` reports the timer schedule, active file counts, publication and terminal state. The raw window directory retains the exact requests, native images, quota receipts, `finished.json` and any scheduling error.
