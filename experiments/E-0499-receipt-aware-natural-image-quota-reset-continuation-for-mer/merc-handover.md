# Merc continuation

The original E-0499 service started on December 11 at 08:40 UTC and stopped before its first draw. Both snapshots timed out during the app-server initialization handshake. There were zero look claims, source requests and reviews, with all 1,746 IDs still pending. `raw/merc-v1/window-1` retains all six original startup receipts. Its elapsed timer is disabled. Both E-0492 production and its checkpoint are inactive.

A later read-only subscription check took 58.071 seconds to initialize and 2.141 seconds to return the meter. It reported **29% used / 71% remaining**, with the same weekly reset. The new reader allows up to 120 seconds for initialization and 35 seconds for the meter request. It reports an unreadable meter, a full allowance, a changed weekly window and blocked ordinary usage as different conditions.

The matching systemd preflight confirmed **71% remaining** and ordinary usage allowed at 10:42:55 UTC. It initialized in 33.979 seconds and returned the meter in 1.902 seconds. `airaider-e0499-merc-v2-w1.timer` is armed for **10:44:55 UTC / 17:44:55 WIB**, with `Restart=no` on its service.

The captured queue has **1,746 looks** and **3,492 missing source roles**. It contains the original 1,743 never-started IDs and these three prior requests, where the image tool returned a structured HTTP 429 daily limit before admitting an image.

| Look | Refused role | Provider observation UTC |
| --- | --- | --- |
| `southerner-man/dual-wield-3` | Splash | December 11 06:05:18.657936 |
| `orc-man/firearm-2` | Splash | December 11 06:05:18.632457 |
| `northerner-woman/polearm-3` | Splash | December 11 06:05:37.476658 |

These receipts advertise a 1,440-minute image limit and reset epoch `1796976515`, December 11 at 08:08:35 UTC. The weekly subscription meter is a separate 10,080-minute window. Its original E-0492 ending snapshot showed 75% remaining, and the subsequent shared-account observation showed 72% remaining. The merc service records its own weekly snapshots before and after each run and checks that the scheduled work stays in the same weekly window.

The first ordinary request is the refused `southerner-man/dual-wield-3` splash using its exact original inputs. Each window runs one ordinary image-bearing look before starting the three workers. If the image tool refuses again, already admitted sources stay with their hashes, and only an explicitly image-free refusal at a new daily boundary permits one later probe. The queue can use **four natural daily windows total**, including this first window. Its maximum is 3,492 distinct source roles and 1,746 combined Luna-medium sprite reads. The immutable E-0492 renderer and first-attempt evidence remain in their original directories. A changed or ambiguous receipt stops continuation.

The rearm manifest references the original capture and all six zero-attempt startup receipts. The rearmed service uses `raw/merc-v2/window-1` through `raw/merc-v2/window-4`, counting the same first daily window. Future inventory reads both versions so native files and claims stay visible. The first verified delivery is checkpointed immediately, and subsequent batches flush at 16 deliveries, after 30 minutes with pending approvals, or on window termination. The shared checkpoint publishes exact media before its registry update.

| Evidence | SHA-256 |
| --- | --- |
| Original E-0492 plan | `e45157fa7c9c6ab4f4b530932173824ffd46615851f53f04f8255c26b5fe9415` |
| Captured `merc-cohort.json` | `db3210868fa221e9271d36c3b662368568d28d38fde1244c902d6ea517c6e84f` |
| Original E-0499 `window.json` | `e8bc62cf42197f000bfac22e76558272411e728293369a4c303c0c7e8e65e5bf` |
| Original E-0499 `finished.json` | `1670c4511aa60a7e584bb2d7ba85b94cf91aa72cdaeed1433947233e4bca3a2f` |
| Rearm `merc-rearm.json` | `b9660d4941076fa27d74ab96b02fcab1ba8c27c139da8bdeebde9bd6d15903e7` |
| Rearmed first `window.json` | `cddb740953172e1d6fc907f8da85dbb93dd82e332b6f0de7ac58c68c81d09e3d` |

Thirteen offline tests passed. They cover the delayed and fragmented meter response, distinct meter states, the exact zero-attempt startup proof, refusal proof, source hashes and partial carry, reset boundaries, one probe and one timer claim, the two inventory versions, periodic checkpoints and final media-first publication. The original frozen-renderer smoke test for `elf-man/faith-3` remains valid.

The earlier periodic-checkpoint draft remains in `raw/merc-pre-arm-audit`. The V1 controller code is recorded in commit `777a02b8f`.

From this experiment directory, `python3 merc-resume.py status` reports the timer schedule, active file counts, publication and terminal state. The raw window directory retains the exact requests, native images, quota receipts, `finished.json` and any scheduling error.
