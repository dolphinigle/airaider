---
id: E-0438
title: v6 Ubuntu engine comparison
date: 2026-12-03
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which fresh desktop stack best supports a busy fight and a management interaction on this Ubuntu machine?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Which desktop stack is a better fit for a production week of Airaider on Ubuntu, given a fresh implementation in both? Compare a keyboard-operable jobs assignment, one quest, the resulting report, and a recorded busy fight. Evaluate particle and post-processing cost at fixed resolution and equivalent quality before making a renderer recommendation. E-0397 supplies the approved visual vocabulary and E-0396 supplies per-pose anchors. The v5 simulation and renderer code are outside the trial.


## Agreed workload

The same eight 1.5-second attacks, actors, per-pose anchors and original-resolution art feed both implementations. The test starts with a prepared company in week 24, assigns a hunter, dispatches the quest and reaches a report. This is a trial fixture for renderer and UI work. Its sample payouts are independent of game balance.

The intended display workload is a 1280 × 720 window, synchronized to the desktop, with 128 / 256 / 512 textured particles at low / medium / high. Each measured run warms up for one fight and records individual frame intervals for two more. Run the apps sequentially on the same display. Retain the GPU identity, frame distribution, executed beats and resulting game state. A software renderer is documented explicitly. FPS alone cannot settle an engine choice when both meet the frame budget.

## Machine and tools

Ubuntu 22.04 x86-64, Core i5-6600K, GeForce GTX 1070 (Mesa NV134, Nouveau 23.2.1), 1920 × 1080 primary display at 59.96 Hz on XWayland. GLX reports accelerated direct rendering. An independent Electron WebGL2 probe reported ANGLE on Mesa NV134 with GPU compositing enabled. These are desktop-GPU measurements. The driver and desktop remain as the player runs them.

Run `./setup.sh` in this folder to collect the shared art and install the pinned runtimes into the experiment's raw directory. Both desktop applications read only local data.
