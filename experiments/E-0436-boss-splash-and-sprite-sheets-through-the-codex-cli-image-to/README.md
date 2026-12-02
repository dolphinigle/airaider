---
id: E-0436
title: Boss splash and sprite sheets through the Codex CLI image tool: a demo
date: 2026-12-02
status: done
type: lab
question: Can the Codex CLI's image tool, on the ChatGPT Pro login, draw our boss art (a splash, then a ten-frame sheet from the splash) with our own prompts, cut by our own cutter, at no API cost?
verdict: Yes. 5 splashes and 5 sheets (2 redraws), every prompt passed verbatim, real alpha, 9/9 lines matched and 49/50 frames clear on every sheet, the Pro weekly meter still 0.0% after 14 images; watch a pale wash (2 of 7 sheet draws) and an outline Codex adds round every sheet
decisions: []
commit: a6470bc4f
---

## Question

The designer (2026-12-02): "i just receive great news, our codex subscription has unlimited image generation at decent quality. pls create an aritfact demoing using them to generate enemy splash and sprites for our bosses."

E-0435 showed that Codex draws gpt-image-2 cut-outs with real alpha, but has no size, quality or model setting. Here the question is whether our full boss recipe survives the route: E-0401's boss splash, then E-0433's sheet drawn from the splash on the v76c template, then E-0431's cutter. Boss art is still undrawn (docs/design/enemy-art.md section 7).

What would change our minds:
- Codex rewriting the prompts;
- sheets the cutter cannot read (lines off the template, wrong shape);
- fake transparency;
- the meter moving enough to make the art cost real.

## Setup

- **Rows:** five of E-0432's boss rows (`rank: "boss"`, never drawn before), from five types:
  - The Hammer of the Deep Forge (Dragon Throne Heavyweight, dragonkin man, bara);
  - The Grinning Debt (Devils Rogue, devil woman, voluptuous);
  - General Seo-yeon the Iron Wall (Eastern Empire Guardian, woman, voluptuous);
  - Ulfgar the Chieftain's Champion (Wolfkin Tribes Paladin, wolfkin man, bara);
  - The Earthwork (Golems Guardian, a monster, 330 cm).
- **Prompts, `prompts.mjs`** (rendered in `prompts/`):
  - The splash is E-0401 `demo-splash.mjs` `bossSplashPrompt`, with the row's own splash pose and expression (E-0432 poses carry them for boss rows) and the type's cast colour as the rim light.
  - The sheet is E-0433 `run.mjs` `prompt()` (the 208-sheet run's prompt with its audit fixes), with E-0401's point-275 line naming the splash as the second input image.
  - One change: a boss's name is a title ("The Grinning Debt"), which made the Subject line read "an attractive the grinning debt". The image prompts name the plain noun instead (race and gender, or the monster's race).
- **Drawing, `draw.mjs`:**
  - `codex exec --skip-git-repo-check --sandbox workspace-write -c model_reasoning_effort="low"`, codex-cli 0.166.0, ChatGPT Pro login, a fresh temp folder a call.
  - Codex is told to call its image tool once with the prompt between markers, exactly as written, `transparent_background` true; the sheet takes `referenced_image_paths` [the v76c template, the splash, E-0393's style strip].
  - The prompt the tool got is read back from the rollout's `image_gen.generation` item (`revisedPrompt`) and compared with ours (`raw/*.sent.json`, `runs.json`).
  - The 5 splashes ran 4 at once, the 5 sheets 5 at once.
  - No re-rolls, except that a sheet with no clear background is redrawn once (2 cases).
- **Cut and checks, `cut.py`:** E-0431 `cut.py`'s functions, unchanged.
  - The Codex sheet is scaled to 1280 wide first, keeping its aspect.
  - The check is code first, then one Haiku read a sheet (claude-haiku-5-5; the idle's skull top and feet give the scale; layout questions). Every check is in `checks/<id>.json`.
- **Page, `page/`** (`page-build.py`; images in `raw/page-img`): https://claude.ai/artifact/KUbDVyCUaPG2FZ6F6xnMsG
- **Splash reads, `splash-read.py`:** one Haiku read a splash (content, safe for work, framing, background, text).

## Result

- **Verbatim:** the image tool got our exact prompt text in all 12 calls (2,871 of 2,871 characters on the first; `verbatim: true` on the rest). Codex wraps the call in its JS `exec` tool and reads its own imagegen skill file first.
- **Speed:** a splash took 65-99 s. A sheet took 109-151 s with three input images, five running at once.
- **Size:** Codex picks the size from the input's shape.
  - Splashes: 1024×1536, 1060×1484, 1191×1321 and 1328×1184 (the golem, wide).
  - Sheets: 1402×1122 (1414×1113 once), close to the template's 1280×1008 shape.
- **Transparency:**
  - Splashes are 26-43% fully clear, with no figure on the image edge (at most 12 px touching).
  - **2 of 7 sheet draws came back under a pale wash:** the whole image was pale cyan at alpha about 200-250, 0% clear (the Earthwork and Seo-yeon). One redraw each gave 54% and 62% clear.
  - The kept sheets are 52-64% clear. A code check (under 10% clear) catches the wash.
- **The cut:**
  - All 9 of 9 template lines matched on every sheet.
  - 49 of 50 frames sit inside their cells; Ulfgar's cast touches its top.
  - Every sheet has cyan along the image's edges (an outline the prompt says not to draw). Haiku did not call it a box, and the cutter's fringe mask strips it.
- **Haiku's reads:**
  - The same character at the same size in every cell, on all five sheets.
  - No painted effects on four; a small dirt puff on the Earthwork's hurt frame.
  - Corpses: two read as knocked out (Hammer and Seo-yeon, face-down), the open point the normal sheets share (enemy-art.md section 7). Two lie 15-40 px above the cell bottom (Hammer and Ulfgar).
- **The meter:** the Pro plan's weekly window still reads `used_percent: 0.0` after these 12 images plus E-0435's 2 (`credits.unlimited: false`).
- **Splashes (Haiku):** all five safe for work, whole head to feet, on a clear background, with no readable text, and facing the viewer.
- **Cost:** $0 in API money, plus ten Haiku reads. On the API the five sheets alone would be about $0.15 direct ($0.03 each, E-0431), or half that on Batch.

## Verdict

The boss recipe runs on Codex unchanged: the same prompts, the same template and the same cutter, at no API cost and with no measurable dent in the Pro meter. The route's costs are time (about 2 minutes a sheet) and one draw-time check for the pale wash. The outline Codex adds is harmless to the cutter. Nothing about image quality is judged here; that is the designer's call on the page.

## Next

If the designer likes the look:
1. Draw all bosses (13 types × 16 = 208 boss rows, plus the first 22 types' bosses) through Codex, 5 at a time, with the wash check as an automatic redraw.
2. Wire them as enemy-art.md section 5 says.
3. Consider moving other art runs (locations, unit redraws offline) to Codex.
