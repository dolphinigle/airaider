# Production tiles mock (D-0549, 2026-11-13)

The designer-approved UI mock for production-building tiles ("ok looks good"). Published as https://claude.ai/artifact/2JxpbR4Q73Nw9JqQbgn56Y (Farm and Kitchen).

- `mock.src.html`: the page source (real game tokens and card layout copied from `v5/src/web`; plain JS plan engine = the proposed rules: WP fills tiles in grid order, part-worked last tile, skipped tiles pass the WP on, shared inputs, idle, buy-a-tile price 20 g x 1.25 per tile).
- `assets/`: 200 px images. Farm: `t1..t9` top views, `i1..i9` icons. Kitchen: `k1..k9` top views, `ki1..ki9` icons (order: see E-0196 and E-0197). `face-*.webp` portraits, `farm.jpg` and `kitchen.jpg` card art. `*sheet.jpg` the 3x3 sheets.
- `node build.mjs` (from this folder) inlines the assets into `mock.html` (gitignored output). Open it in a browser.
- Full-size source images: `experiments/E-0196-*/raw` and `experiments/E-0197-*/raw` (gitignored; regenerate with `gen.mjs` / `gen-icons.mjs`, about $0.008 a sheet).
