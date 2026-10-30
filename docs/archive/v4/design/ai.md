# AI calls

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

Which model writes what, and the rules every AI call follows.

## Model (D-0124)

- **Every call uses `gpt-6-luna`** (the cheapest GPT-6, $0.10 / $0.50 per million tokens), reasoning effort `low` (GPT-6 has no `minimal`).
- **Or Sonnet at medium effort** (D-0211, designer): a second text provider on the Claude subscription, switchable by the player; same prompts, calls and fallback. Luna stays the default until the designer picks.
- **Or Haiku** (D-0275, designer): a third text provider, the cheapest, switchable the same way (GUI ✍ choice, CLI `--provider haiku`); the newest Haiku on the same Claude subscription. Luna stays the default.
- A model choice comes only from a v4 decision, never from `docs/archive/`.
- **Images must be cheap** (D-0209, designer): **game-generated images always use a cheap model** (default **`gpt-image-1-mini` at `low`**; `medium` only if `low` doesn't read), since the game makes them a lot. **Only images made once and reused** (final fixed assets such as UI art; never placeholders) may use `high` quality or a pricier model. Price every batch before running it; one combined image beats many calls; no edit calls where a fresh generation works.

## Rules

- **The engine owns every number; the AI writes flavor** and picks only from engine-dealt menus (D-0120, D-0122).
- **Prompts for cheap models are short and simple** (D-0278, designer): the fewest, plainest inputs that carry the job; detail that helps Opus swamps Luna. When a prompt reads wrong, cut inputs before adding rules; the Opus verifier's asks for more detail are weighed, not obeyed.
- **One call per artifact** (single-shot; findings). **A merc's calls** (D-0279, supersedes D-0235): the recruit call, then **one call per battle skill**: the two starting skills right after the recruit call (they use its name, hire card and skins), the Lv 3 skill's call when the player picks it. A battle skill's call deals 12 of its bases (15–22 a skill, D-0281) (a plain line each, its mod count and a small offer of mod names); the AI picks 6 in unlock order, their mods, and names them; the engine checks and fixes every pick.
- Quest text follows D-0123's voice.
