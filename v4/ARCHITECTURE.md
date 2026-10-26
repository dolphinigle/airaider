# v4 architecture

The build contract for prototype v4 (D-0208). Design truth is `docs/design/`; this file says how the code is laid out and what every part may do. Keep it current when the shape changes.

## Rules

1. **One engine, two UIs** (D-0201). Every rule, number, random roll and legal-move check lives in `src/engine/`. The CLI and the GUI only render state, render `choices(state)`, send one choice back, and play `events`. If a UI needs a number (a land %, a damage range), the engine computes it and puts it in the choice's preview.
2. **The engine is pure.** No `node:*`, DOM, `fetch`, `Date`, `Math.random`. State is plain JSON (no classes, Maps, functions), so `JSON.parse(JSON.stringify(state))` round-trips and is the save. All randomness comes from the seeded RNG stored in the state.
3. **`step` never mutates its input.** It clones, applies, returns `{ state, events }`. Same state + same command = same result, always (replays and tests depend on it).
4. **Numbers live in `src/engine/params.ts`**, one object, each with a comment citing its decision or `working`. Never inline a tunable.
5. **Cite decisions** in comments where a rule comes from one (`// D-0196: all ailments tick together on Death's Door`), the way design/ does.
6. **Prototype, not product** (D-0198): design-learning per hour beats robustness. No over-engineering, no plugin systems; but the fight rules must be right, since the designer judges fun from them.
7. **Text parity:** everything the GUI can do, the CLI can do.

## Layout

```
v4/
  package.json          one package; scripts below
  tsconfig.json         strict
  src/engine/           pure game logic (no UI, no IO)
    index.ts            public API: newGame, step, choices, (view helpers)
    rng.ts              seeded RNG (sfc32 or mulberry32), state kept in GameState
    params.ts           every tunable
    types.ts            GameState, Command, Choice, GameEvent, Unit, Ability, Effect, …
    data/               ported data: abilities, foes (families, roles, kits, mods), names, kit mods (kitmods.ts), …
    fight/              the fight: setup, turn order, ability resolution, statuses, damage, Death's Door, foe AI
    campaign/           the quest loop: board.ts (board, values, tickets, deeds), run.ts (quest runner), career.ts (XP, level ups, checks), index.ts (week flow, choices, commands)
    base/               the base (step 3): economy.ts (prices, buildings, slots, Prestige), gear.ts (materials, kits, forge, hone),
                        recruit.ts (pulls, hire / buy, waiting), index.ts (week actions, shop screens, Merchant, Mine, currencies, commands)
    text/               every fallback line (cards, nodes, checks, ends, tickets, recruits, kits, materials); text/ai.ts: AI text requests and the aiText command
  src/ai/               (step 4) the AI orchestrator, shared by both UIs: index.ts (aiCommand, settle, promptFor, aiLog), prompts/ (one file per call),
                        openai.ts (the request), node.ts (key, direct transport, file log: Node only), proxy.ts + browser.ts (the GUI's transport and hook)
  src/cli/              text UI (Node)
  src/web/              GUI (React + Vite)
  server/               (step 4) local AI proxy holding the OpenAI key (port 3211)
  scripts/gui.mjs       npm run gui: the proxy and Vite together
  public/sprites/       placeholder fight sprites (D-0199) + manifest
  test/                 vitest, engine only
  saves/                gitignored
```

## The engine API

```ts
newGame(opts: { seed: number; mode: 'skirmish' | 'campaign'; … }): GameState
step(state: GameState, cmd: Command): { state: GameState; events: GameEvent[] }
choices(state: GameState): Choice[]      // every legal command right now
```

- **Command** is plain JSON with a `t` tag (`{ t: 'ability', unit, ability, target }`, `{ t: 'swap', unit, with }`, `{ t: 'pass', unit }`, `{ t: 'retreat' }`, …). The engine rejects an illegal command with an error event and an unchanged state.
- **Choice** = `{ id, label, cmd, group?, preview? }`. `id` is short and stable within the current state (`a1`, `a2`, `swap`, `pass`, `retreat`); `preview` holds what the player must see before choosing (D-0178/D-0207: land % for tokens and forced moves, the coins flipped and damage range, targets hit). A choice is a complete action: an ability choice already names its target, so one pick = one action.
- **GameEvent** is a typed union, emitted in the order things happen: `round`, `turnOrder`, `turn`, `flip` (coins, heads, crit; `for` names an extra flip's number: each number on a merc card flips its own coins, D-0255), `damage` (amount, type, crit, shield absorbed, Shocked bonus), `heal`, `shield`, `status` (gained / spent / expired / resisted / cancelled), `tick`, `move`, `deathsDoor`, `injury`, `death`, `corpse`, `stress`, `fightEnd`, `check` (a check node's flip), `error`, … Each carries unit ids and a ready-made `text` line (the CLI prints it; the GUI may use it in the log). The GUI animates from the structured fields, never by parsing `text`.
- The engine runs foe turns by itself inside `step` until a player decision is needed (or the fight ends), emitting their events. So after any `step`, `choices` is either the player's options or the next screen's.
- **Attributes and coin sums (D-0218):** `src/engine/coins.ts` is the one place a UI reads which attribute(s) a skill or ability flips (`skillAttrText`, `skillWithAttr`, `abilityAttrText`, `abilitySkillText`) and the coins spelled out (`coinBreakdown(unit, ability | checkSkill)` → attrs, rounded average, skill level, kit cap, total, `text`). Ability details, choice previews (`coinsText`) and the `check` event (`attr`, `coinsText`) carry it; UIs never hold a skill→attribute table.
- **Ability mods (D-0219):** `modDetails(ability)` (data/abilityMods.ts) is the one place a UI reads an ability's mods: `{ id, name, text }` each, the text saying what the mod changes on this card ("Ice: deals Frost instead of Physical; 10% more damage"), read from the card as the earlier mods left it. `abilityDetails().mods` carries it; the GUI's `ModBadge` / `ModList` / `abTitle` (ability-info.tsx) and the CLI's `modLines` render it.
- **Fallback text:** the engine writes plain fallback names and lines itself (no AI). Step 4 adds AI text from outside the engine, delivered as commands.

## Effect schema

`src/engine/types.ts` is the contract the fight engine, the data port and the UIs share. An **Ability** (shared by mercs and foes, after E-0012 `sim/SCHEMA.md`) has `from` ranks, a `target` (**Targeting**: side, ranks, area one/all/pair/arc/chain/bounce, auto-picks), an optional `hit` (**HitSpec**: power per head or a foe's flat `dmg`, type, hits, splash, chain, plus **HitMod**s that change the hit's number: payoffs, per-bad-status, execute, desperate, payback, per-own-status, Stealth power, crit), a list of **Effect**s (a discriminated union on `k`: token, state, stack, elementStack, heal, shield, hurt, leechHit, step, push, pull, allyStep, swapPair, cleanse, end, burst, cashIn, spread, if, onKill, executeBelow, cooldowns, extraTurn, stress, summon, text), `cost` (cd, uses per fight/quest, stress, HP), `coin` mods, `byRank` patches, a support `rider` (D-0121 → D-0173) and foe `ai` hints. **Condition** is the shared test used by HitMods, `if` effects and foe AI. Statuses on a unit: `tokens` (kind, plus tier, copies, idle turns), `states` (turns, potency, source), `stacks` (instances never merge). The vocabulary is E-0017 `migration.md` (D-0204); every E-0012 FX special maps onto it. Add a variant only when a card can't be written with the existing ones.

## Text UI (`src/cli/`)

Built for Claude to playtest fast through Bash, one command per call:

```
npm run -s cli -- new [--seed 7] [--level 1-10] [--size 3|4] [--family Undead] [--kind hallway|room|boss] [--save saves/cli.json]
npm run -s cli -- show                       # current screen
npm run -s cli -- info                       # every unit's full kit, Defense, resistances, foe mod texts
npm run -s cli -- do a3                      # apply a choice by id (or its list number); prints the events, then the new screen
npm run -s cli -- do a3 a1 pass              # several in a row
npm run -s cli -- auto [n] [--stop false]    # let a simple policy pick n choices (src/cli/policy.ts, uses only choices()); stops at a fight's end
npm run -s cli -- auto --weeks 15 [--quiet false] # campaign: the policy plays whole weeks (fights read only choices(); campaign screens read the shown state)
npm run -s cli -- play                       # interactive loop for a human
npm run -s cli -- <any command> --ai [--recruit-skills ai|engine]  # step 4: AI text after each step (key from ../.env)
npm run -s cli -- ailog [--n 20] [--full] [--kind run]   # the AI call log: tokens, cost, refused fields; --full prints prompts and answers
npm run -s cli -- recruits --ai [--n 12] [--seed 1] [--recruit-skills ai|engine]  # pull n recruits on fixed seeds (the switch comparison)
npm run -s cli -- prompts [--seed 7]           # render one prompt of each AI call kind to test/prompts/*.txt
```

- The save is the GameState JSON (`saves/cli.json` by default; `--save` to change).
- **Campaign (Step 2):** `npm run -s cli -- new --mode campaign --seed N`, then the same `show` / `do` / `auto`. Screens: the week (roster, board cards, reserve), the quest preview with squad pick (`a<n>` add, `x<n>` remove, `u<n>` up, `fill`, `go`), the quest run (`go` next node, `s12` swap ranks, `retreat`), fights on the fight screen, the result (`ok`), the shop phase (`lv<n>` level ups, `done`). Roster numbers (#n) key the choices.
- **The base (Step 3):** the week phase adds week actions (`i<n>` Infirmary, `t<n>` Tavern, `rest<n>`) and merc screens (`m<n>`: stats, skills with levels and stars, abilities known and equipped with `e<k>` toggles, traits, kit and locker with `w<k>` wear, injuries, XP, `dismiss`: the merc leaves for good with its kits, never the last one or a planned goer). The shop phase is the base: every building with its level and upgrade price (`board barracks hall inf tav shop forge mine train`), `prestige`, merc screens, `done`. Inside a building: its actions, `up` (upgrade), `back`. The open screen is `Campaign.open`.
- **Skirmish (Step 1):** `newGame` / `start` (newGame plus the first fight's events) build a squad at the level and a pack of the kind. At a fight's end the choices are the next fight with the same squad (any kind; HP, stress, injuries, Death's Door and deaths carry, D-0173) or a new squad.
- **The screen** is compact and complete: round, turn order, both lines rank by rank (emoji for role/style, name, HP bar and number, shield, every status with count and potency, Death's Door, injuries, stress), the acting merc, then the numbered choices with previews. Emoji per D-0123. Everything a GUI player could see.

## GUI (`src/web/`)

- React + Vite, engine imported directly; state in React; saves in `localStorage` with export/import.
- **Gamey, Darkest Dungeon as the model:** a dark gothic dungeon backdrop; mercs on the left facing right (rank 1 nearest the middle), foes on the right; the placeholder sprites (D-0199) sized by the unit (size-2 bodies wide); HP bar, stress and status icons under each unit; a turn-order strip; the acting merc highlighted; the bottom panel with the four equipped abilities as big buttons plus swap / pass / retreat; hovering an ability lights its valid targets and shows the preview (land %, damage range); clicking a target sends the choice.
- **Animation from events:** the attacker lunges, the target flashes and shakes, damage and heal numbers float up (crits bigger), coin flips show as a coin row, statuses pop in and out, deaths fade to a corpse, moves slide. Events play one after another, with a speed toggle and skip.
- Readability over atmosphere: no rotated text, contrast per surface (designer's UI rules).
- **Sound** (`sound.tsx`, GUI only, cosmetic): named sounds synthesized with Web Audio (no audio files); a document-level click listener clicks every button (`data-sfx="arm"` picks another sound, `data-sfx=""` none); the fight's event playback plays the combat sounds scaled to the speed (silent at Instant); check coins and level ups have their own. The AudioContext starts on the first gesture; mute + volume (`SoundControl`, in the fight and campaign top bars) live in localStorage.

## AI text (`src/ai/`, step 4, D-0208)

The engine stays pure: it never calls a model. When it makes something that wants AI text it records a **request** in `Campaign.ai` (`AiRequest` in types.ts, made in `engine/text/ai.ts`) with the inputs it dealt, and uses its fallback text meanwhile:

| kind | made at | inputs dealt | the model writes / picks |
|---|---|---|---|
| `quest` | each new board quest | family, place, goal, two keyword atoms | title, hook, scene emoji, stored image line |
| `run` | departure, after the packs are built | title, hook, nodes (fights as "3 Undead", checks by skill), tickets (core facts in words), foe designs with an equal-price flavor menu per ability slot | start, a line per node (+ pass / fail with `{m}` for checks), win, retreat, wipe, a line per ticket; per foe design a name and one menu pick per slot |
| `recruit` | a pull (and the starters, `fixed`) | race, people, gender, background, traits, the ticket line, the skill deals, the engine's picks, a keepsake word and a name initial | name, clipped description, image line, skill skins; with the `ai` switch also the skills (D-0114) |
| `abilities` | per battle skill (D-0279): the starting two after the recruit call is applied, the Lv 3 skill when it is picked | the merc's facts and hire card, the skill (skin and core), its deal of 12 bases (`plainAbility` line, mod count, mod offer; rolled at recruitment, `MercSkillInfo.deal`) | 6 picks in unlock order, each with its mods from that base's offer and a name; the engine fixes the rest (`fixAbilityPicks`) |
| `material` | a material pull | the trait count and a deal of count + 2 traits, the ticket line | the traits (exactly count, from the deal) and the name |
| `kit` | a forge | material, traits, the mods in words, who wears it | name and a flavor line |

The orchestrator answers with `{ t: 'aiText', id, out }` (out = the model's JSON, or `null` to keep the fallback). `step` takes it outside `choices()` and checks `out` field by field against the request: lines are short, hold no digit and no markup; menu picks must be on the menu; skill picks must pass D-0114; a bad field keeps its fallback, the rest lands. Applying AI text never draws from the game's rng (a recruit's AI skill picks rebuild it from the rng state saved at its pull), so the rng stream is the same with AI on or off; only the AI's own picks (recruit skills with the `ai` switch, foe flavor menu picks) change play, by design. Offline, a seed plays out exactly as without AI. Requests whose artifact is gone (an expired quest, an ended run, a recruit who left) are pruned after every command.

**The API for a UI** (`src/ai/index.ts`; tiny on purpose):

```ts
aiRequests(state)                 // engine: what waits for AI text
await aiCommand(req, opts)        // one call (one per artifact); never throws → { t: 'aiText', id, out | null }
step(state, cmd)                  // apply it to the state as it is now (it may have moved on; the engine finds the request by id)
await settle(state, opts)         // or: answer every waiting request (the CLI does this after each step with --ai)
// opts: { transport, provider?: 'luna' | 'sonnet' | 'haiku', recruitSkills?: 'ai' | 'engine', onCall?: log sink, model? }
```

- **Providers (D-0211):** `luna` (default: `gpt-6-luna`, OpenAI), `sonnet` (Sonnet at medium effort, on the designer's Claude subscription through the local `claude` CLI) or `haiku` (D-0275: Haiku the same way, cheapest). Same prompts, one call per artifact, same engine checks and fallback; `opts.provider` picks (`src/ai/providers.ts`). The transport is called `(prompt, model, provider)`.
- **Transports:** Node (`node.ts` `nodeTransport(provider)`) calls OpenAI directly (`openai.ts`) or spawns the claude CLI (`claude.ts`); the browser (`proxy.ts`) posts `{ prompt, model, provider }` to `/ai/chat`, which Vite proxies to `server/main.ts` on port 3211, which holds the key and runs the CLI. `/ai/ping` says which providers it can serve (`luna`: a key; `sonnet`, `haiku`: a claude CLI found). No key / no CLI / offline: every call falls back, the game runs on fallback text.
- **The claude transport** (`claude.ts`, Node only): one `claude -p --model sonnet --effort medium` (Haiku, D-0275: `--model haiku`, no effort) `--system-prompt <system> --json-schema <schema> --output-format json --tools "" --no-session-persistence` per call, the user message on stdin; the answer is the result's `structured_output` (else `JSON.parse(result)`); `is_error`, a non-zero exit or 60 s = a failed call. A queue per provider (Sonnet 2, Haiku 3) under a machine cap of 4 processes; the 60 s starts at spawn. Isolation: it runs in the OS temp dir with `--setting-sources "" --strict-mcp-config --disable-slash-commands` and without `ANTHROPIC_API_KEY`, since from the repo the CLI loads CLAUDE.md, the auto-memory and MCP servers into the prompt (measured ~8k tokens) and a key would bypass the subscription. The prompts' schemas are already plain JSON Schema (OpenAI's strict mode only adds the `{ name, strict }` wrapper, not sent). About 8–12 s a call (recruits are the slowest).
- **GUI hook:** `createGuiAi(apply)` (`browser.ts`): `ai.feed(state)` after each state change starts a call per waiting request; `ai.mode` / `ai.setMode('off' | 'luna' | 'sonnet' | 'haiku')` is the choice (remembered in localStorage; with none, Luna when the proxy holds a key). App.tsx holds the one hook, the choice (four buttons on the start screen + a compact ✍ menu in the campaign top bar) and the `AiWaiting` context; `src/web/text-ai.tsx` marks text whose request still waits (`<AiText id>`), and a pull reveal holds until its recruit's AI text lands (at most 9 s).
- **Models:** `gpt-6-luna`, reasoning effort low (D-0124), Chat Completions with strict JSON-schema structured outputs (the schema's enums hold the model to every menu); P.ai holds its model, effort, price, the recruit-skill switch default and the parallel calls. Sonnet: medium effort, `--json-schema` structured output (D-0211).
- **Prompts** (`src/ai/prompts/`): one file per kind (`quest`, `run`, `recruit`, `abilities`, `material`, `kit`) plus `common.ts` (the shared system line). Rules: one call per artifact, short, positive, voice from samples marked as from another quest, each field says where the game shows it, fields ordered by dependency (run: foe picks → foe names → lines; recruit: skills → skins → name, description, image), the model never sees a number. Variety comes from engine-dealt single-word atoms derived from ids and saved state (never the game's rng). `npm run -s cli -- prompts [--seed 7]` renders one of each to `test/prompts/*.txt`.
- **Engine-side cleanup** of answers: digits and markup, a line's own leading emoji where the engine prints its icon, non-Latin names and names handed back unchanged are refused or stripped; AI foe names and picks live on the run and are reapplied when a failed check rebuilds the next pack.
- **Tests** never call a model or spawn the CLI: test/ai-sonnet.test.ts checks the claude command, its output parsing, the queue and the log with fake transports; test/ai.test.ts renders prompts (`promptFor`) and sends hand-written `aiText` answers to `step`.
- **Log:** every call goes to `aiLog` (memory) and `saves/ai-calls.jsonl` (gitignored): kind, provider, model (Sonnet's exact id from the CLI), tokens, ms (queue wait included), cost (USD for Luna; `'subscription'` for Sonnet and Haiku, with the CLI's list-price `total_cost_usd` as `listUsd`, for information), ok / partial / fallback with the refused fields, the full rendered prompt and the raw answer. `npm run -s cli -- ailog [--full] [--provider sonnet]` reads it.

## Sprites (`public/sprites/`)

Generated once (D-0199) with `gpt-image-1.5`, transparent PNGs. `manifest.json` maps keys to files: mercs by weapon style (`merc-twohanded`, `merc-polearm`, `merc-shield`, `merc-dualwield`, `merc-singleweapon`, `merc-unarmed`, `merc-shooting`, `merc-throwing`, `merc-mage` for a magic-first merc), foes by role (`foe-fodder`, `foe-skirmisher`, `foe-striker`, `foe-caster`, `foe-horror`, `foe-marker`, `foe-payoff`, `foe-healer`, `foe-summoner`, `foe-bruiser`, `foe-guard`, `foe-brute`), `foe-boss`. Mercs face right, foes left. The GUI tints a foe by its family. Which sprite a unit uses is a UI concern (a lookup from the unit's style/role); the engine only exposes style and role.

## Scripts

Balance (engine only, no AI): `npx tsx test/balance/run.ts [--seeds 12] [--weeks 20] [--set k=v,...] [--label x]` (campaign tallies), `test/balance/quests.ts` (quest bench), `test/balance/fights.ts` (fight chains); the auto-player is src/cli/policy.ts.

`npm run cli` · `npm run gui` (the AI proxy on 3211 + the Vite dev server on 5174) · `npm run vite` (Vite alone) · `npm run ai-proxy` · `npm test` (vitest) · `npm run typecheck` · `npm run build`.

## Build steps

See docs/NOW.md. Each step ends playable as text and playtested by playing.
