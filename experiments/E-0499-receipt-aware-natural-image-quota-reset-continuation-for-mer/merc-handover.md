# Merc continuation

The original E-0499 service started on December 11 at 08:40 UTC and stopped before its first draw. Both snapshots timed out during the app-server initialization handshake. There were zero look claims, source requests and reviews, with all 1,746 IDs still pending. `raw/merc-v1/window-1` retains all six original startup receipts. Its elapsed timer is disabled. Both E-0492 production and its checkpoint are inactive.

A later read-only subscription check took 58.071 seconds to initialize and 2.141 seconds to return the meter. It reported **29% used / 71% remaining**, with the same weekly reset. The new reader allows up to 120 seconds for initialization and 35 seconds for the meter request. It reports an unreadable meter, a full allowance, a changed weekly window and blocked ordinary usage as different conditions.

The matching systemd preflight confirmed **71% remaining** and ordinary usage allowed at 10:42:55 UTC. It initialized in 33.979 seconds and returned the meter in 1.902 seconds. `airaider-e0499-merc-v2-w1.service` started at **10:44:55 UTC / 17:44:55 WIB**, invocation `b0f40475c33e4045b857d633cc1daaf1`, with `Restart=no`. Its startup meter confirmed the same allowance at 10:45:52 UTC after a 54.443-second initialization.

The captured queue has **1,746 looks** and **3,492 missing source roles**. It contains the original 1,743 never-started IDs and these three prior requests, where the image tool returned a structured HTTP 429 daily limit before admitting an image.

| Look | Refused role | Provider observation UTC |
| --- | --- | --- |
| `southerner-man/dual-wield-3` | Splash | December 11 06:05:18.657936 |
| `orc-man/firearm-2` | Splash | December 11 06:05:18.632457 |
| `northerner-woman/polearm-3` | Splash | December 11 06:05:37.476658 |

These receipts advertise a 1,440-minute image limit and reset epoch `1796976515`, December 11 at 08:08:35 UTC. The weekly subscription meter is a separate 10,080-minute window. Its original E-0492 ending snapshot showed 75% remaining, and the subsequent shared-account observation showed 72% remaining. The merc service records its own weekly snapshots before and after each run and checks that the scheduled work stays in the same weekly window.

The first ordinary request, southerner-man/dual-wield-3, admitted splash SHA ae89b7443d4bef3693c1527d24a4769093cec9e83040a78e736f011d65a6d110 and sheet SHA dda809e3fa4d600a4da51d487b81bd5255f886e984f7d212197369d87ba4f375, then its one combined review held the wide-attack strike anchor. Three workers continued after that first ordinary probe.

V2 window 1 ended on December 11 at 12:00:27 UTC /19:00:27 WIB. Its 55 claims comprise 14 verified and published looks, 39 sprite holds, one admitted pair deferred before its first review (elf-man/draconic-2), and one blocked splash request (orc-man/blood-magic-3: image_generation_user_error /moderation_blocked, HTTP400). The old wrapper's exit76 does not turn that blocked attempt into an unstarted look. There were 55 splash requests and 54 sheet requests, 54 native images of each role and 31 combined Luna receipts. Weekly allowance after was 70% remaining. All 1,691 unstarted V2 directories are absent, with zero installed or canonical media overlaps. All three prior daily-quota-refused IDs are now retained sprite holds.

The terminal receipt SHA is c554a321abe3d54c87f9d341c1334b9394c775b88735d23aea95bf90c04f7735. Published media tip is ddf101d0ba7c4c9677d9013992f37e9e4b83caa9 and registry tip 7b0d335d5908dd6c85da7f252869341e63c3e517. The durable stop marker raw/merc-v2/stop was created at 12:20:12.738 UTC for D-1254/E-0501's table-only revision; V2 and earlier production have MainPID 0 and no future timer. No frozen code or capture changed and the hold audit made zero image or vision calls.

For a later explicitly authorized first-attempt run, capture the 1,691 untouched IDs into a fresh receipt root with the reviewed table and renderer version, at most 3,382 new source roles. Preserve all old prepared files and originals. The deferred pair may receive its first existing review under its original policy; existing holds are not automatic redraw candidates. D-1254's concept edits alone do not restart any queue. D-1256/E-0501 now stores the pose and vignette separately. A future first-attempt capture must use the current canonical ArtSpec.vignette renderer and current catalog, freeze that source version and confirm spec.vignette is nonblank while poses.splash contains the pose alone. The old immutable E-0492 runtime and E-0499 captures must not be restarted expecting the new vignette behavior. All existing native pairs and sprites remain unchanged; sprite prompts exclude splash scenery.

Each window runs one ordinary image-bearing look before starting the three workers. If the image tool refuses again, already admitted sources stay with their hashes, and only an explicitly image-free refusal at a new daily boundary permits one later probe. The queue can use **four natural daily windows total**, including this first window. Its maximum is 3,492 distinct source roles and 1,746 combined Luna-medium sprite reads. The immutable E-0492 renderer and first-attempt evidence remain in their original directories. A changed or ambiguous receipt stops continuation.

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
