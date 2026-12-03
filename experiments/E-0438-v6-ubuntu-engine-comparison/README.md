---
id: E-0438
title: v6 Ubuntu engine comparison
date: 2026-12-03
status: done
type: lab
question: Which fresh desktop stack best supports a busy fight and a management interaction on this Ubuntu machine?
verdict: "Choose Godot 4 .NET. Both stacks held about 60 FPS at 720p. At native 1080p High, Godot held 59.92 FPS with lower process memory and native GPU emitters."
decisions: [D-1230]
commit: d955de802 (720p baseline)
---

## Question

Which desktop stack is a better fit for a production week of Airaider on Ubuntu, given a fresh implementation in both? Compare a keyboard-operable jobs assignment, one quest, the resulting report, and a recorded busy fight. Evaluate particle and post-processing cost at fixed resolution and equivalent quality before making a renderer recommendation. E-0397 supplies the approved visual vocabulary and E-0396 supplies per-pose anchors. The v5 simulation and renderer code are outside the trial.


## Agreed workload

The designer, verbatim: "it WILL GET DISCARDED so just code attempt it." Both clients were written in this experiment and are excluded from production.

The same eight 1.5-second attacks, actors, per-pose anchors and original-resolution art feed both implementations. The test starts with a prepared company in week 24, assigns a hunter, dispatches the quest and reaches a report. This is a trial fixture for renderer and UI work. Its staffing and payouts are scripted. Only the transition, input, presentation and single settlement are exercised here.

The baseline display workload is a 1280 × 720 window, synchronized to the desktop, with 128 / 256 / 512 textured particles at low / medium / high. Each measured run warms up for one fight and records individual frame intervals for two more. Run the apps sequentially on the same display. Retain the GPU identity, frame distribution, executed beats and resulting game state. A software renderer is documented explicitly. FPS alone cannot settle an engine choice when both meet the frame budget.

## Machine and tools

Ubuntu 22.04 x86-64, Core i5-6600K, GeForce GTX 1070 (Mesa NV134, Nouveau 23.2.1), 1920 × 1080 primary display at 59.96 Hz on XWayland. GLX reports accelerated direct rendering. An independent Electron WebGL2 probe reported ANGLE on Mesa NV134 with GPU compositing enabled. These are desktop-GPU measurements. The driver and desktop remain as the player runs them.

Run `./setup.sh` in this folder to collect the shared art and install the pinned runtimes into the experiment's raw directory. Both desktop applications read only local data.

## Reproduce

From this directory, run these commands on an Ubuntu desktop with the repository's location and unit art available. The toolchain is local to this experiment. The GPU runs use the active desktop display.

```bash
./setup.sh
./godot/run.sh export
export TRIAL_GODOT_BIN="$PWD/godot/bin/export/trial-godot.x86_64"
flock /tmp/airaider-heavy.lock python3 measure.py --series repeat-720 godot/high web/high web/low godot/low godot/medium web/medium web/high godot/high
TRIAL_HD=1 flock /tmp/airaider-heavy.lock python3 measure.py --series repeat-1080 web/high godot/high godot/high web/high
```

To play a disposable version, run `./godot/run.sh` or `./web/run.sh`. Assign the hunter, open the quest, and send the party. The fight plays once. The report settles the week even if the player skips playback. The automated driver exercises the real UI, verifies the report, and saves captures during warm-up. The timing samples use monotonic frame callbacks. They measure application cadence under vsync, including scheduling and driver effects. Actual display latency and uncapped GPU headroom were outside this test.

The Godot trial uses C#, Compatibility OpenGL, GPUParticles2D emitters, per-pose sprite materials, mesh trails and a bloom chain of reduced-resolution viewports. The Electron trial uses React, PixiJS WebGL2, batched textured particles, JavaScript particle motion, mesh trails and Pixi filters. Both implement flipbooks, additive bloom, per-frame weapon anchors, partial weapon glow, auras, tint, hit flash, heat haze, lightning, frost projectile, ward, poison, scorch, hit stop, shake, layered weather and light grading. The implementations share the art, choreography, output resolution and nominal particle budget. The glow radius, particle distribution and post-processing passes are each implementation's own.


## Result

Both apps reached week 25 with 136 gold and 22 food, and all eight attacks ran in both measured loops. The two High runs at each resolution bracketed each other in run order. Each measured window was approximately 24 seconds. At 720p, both also held roughly 60 FPS on Low and Medium.

| High quality, 512-particle budget | Godot 4.5.1 .NET | Electron 36.4 / React 19 / PixiJS 8 |
|---|---:|---:|
| 1280 × 720 average FPS, two runs | 59.96–60.00 | 60.00–60.08 |
| 1920 × 1080 average FPS, two runs | 59.92 in both | 58.18–58.41 |
| 1080p 95th percentile frame interval | 18.86–19.21 ms | 20.00–20.90 ms |
| 1080p 99th percentile frame interval | 21.17–24.20 ms | 24.10–27.80 ms |
| Median process-group RAM during a separate 1080p High fight | 247 MiB | 412 MiB |
| Unpacked on disk, excluding common art | 143.0 MiB, self-contained release export | 278.7 MiB runtime plus about 1 MiB bundle and shell, excluding the development source map |

Memory is Linux proportional set size from /proc for the complete app process group. Each figure is the median of ten samples between 15 and 35 seconds after launch, collected separately from the timing runs. GPU VRAM is outside this measure.

The 720p comparison is refresh-limited. At 1080p Godot kept closer to the monitor's refresh rate with slightly tighter frame times. Both builds remained playable. Nouveau printed Chromium buffer-sharing warnings at startup. Electron reported accelerated WebGL2 on NV134, completed the full effects sequence and recorded zero application errors.

The final native runs verify the actual PNG dimensions, the scene buffer and the framing against the 720p Jobs screen. Discarded preflights caught Ubuntu fractional scaling on Electron and an inset Godot scene from camera scaling. The accepted Full HD runs use equal physical pixels and keep the room at the same on-screen scale. A cheap visual read confirmed both scenes and both attacks in the paired sheet. The web fire-axe flash hides more of the target at the sampled instant, and the two renderers differ in lightning and bloom. The differing effects limit how closely frame times can be attributed to the engines alone. [Full HD shots, reduced for side-by-side viewing](samples/paired-scenes.webp) · [Per-run measurements](samples/measurements.json)

## Verdict

Choose Godot 4 .NET for the production vertical slice. The GTX 1070 results give a small frame-pacing advantage at Full HD. The stronger reasons are the native GPU emitters and the smaller self-contained game runtime. PixiJS made bloom and displacement straightforward, and React handled the jobs interface well. The trial did not time a human author in either editor, exercise the whole campaign, or measure an integrated GPU. These builds stay in the experiment. The production game starts from scratch under [D-1230](../../docs/decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md).
