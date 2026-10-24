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
    text/               every fallback line (cards, nodes, checks, ends, tickets, recruits, kits, materials); step 4 swaps in AI text here
  src/cli/              text UI (Node)
  src/web/              GUI (React + Vite)
  server/               (step 4) local AI proxy holding the OpenAI key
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
- **GameEvent** is a typed union, emitted in the order things happen: `round`, `turnOrder`, `turn`, `flip` (coins, heads, crit), `damage` (amount, type, crit, shield absorbed, Shocked bonus), `heal`, `shield`, `status` (gained / spent / expired / resisted / cancelled), `tick`, `move`, `deathsDoor`, `injury`, `death`, `corpse`, `stress`, `fightEnd`, `check` (a check node's flip), `error`, … Each carries unit ids and a ready-made `text` line (the CLI prints it; the GUI may use it in the log). The GUI animates from the structured fields, never by parsing `text`.
- The engine runs foe turns by itself inside `step` until a player decision is needed (or the fight ends), emitting their events. So after any `step`, `choices` is either the player's options or the next screen's.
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
```

- The save is the GameState JSON (`saves/cli.json` by default; `--save` to change).
- **Campaign (Step 2):** `npm run -s cli -- new --mode campaign --seed N`, then the same `show` / `do` / `auto`. Screens: the week (roster, board cards, reserve), the quest preview with squad pick (`a<n>` add, `x<n>` remove, `u<n>` up, `fill`, `go`), the quest run (`go` next node, `s12` swap ranks, `retreat`), fights on the fight screen, the result (`ok`), the shop phase (`lv<n>` level ups, `done`). Roster numbers (#n) key the choices.
- **The base (Step 3):** the week phase adds week actions (`i<n>` Infirmary, `t<n>` Tavern, `rest<n>`) and merc screens (`m<n>`: stats, skills with levels and stars, abilities known and equipped with `e<k>` toggles, traits, kit and locker with `w<k>` wear, injuries, XP). The shop phase is the base: every building with its level and upgrade price (`board barracks hall inf tav shop forge mine train`), `prestige`, merc screens, `done`. Inside a building: its actions, `up` (upgrade), `back`. The open screen is `Campaign.open`.
- **Skirmish (Step 1):** `newGame` / `start` (newGame plus the first fight's events) build a squad at the level and a pack of the kind. At a fight's end the choices are the next fight with the same squad (any kind; HP, stress, injuries, Death's Door and deaths carry, D-0173) or a new squad.
- **The screen** is compact and complete: round, turn order, both lines rank by rank (emoji for role/style, name, HP bar and number, shield, every status with count and potency, Death's Door, injuries, stress), the acting merc, then the numbered choices with previews. Emoji per D-0123. Everything a GUI player could see.

## GUI (`src/web/`)

- React + Vite, engine imported directly; state in React; saves in `localStorage` with export/import.
- **Gamey, Darkest Dungeon as the model:** a dark gothic dungeon backdrop; mercs on the left facing right (rank 1 nearest the middle), foes on the right; the placeholder sprites (D-0199) sized by the unit (size-2 bodies wide); HP bar, stress and status icons under each unit; a turn-order strip; the acting merc highlighted; the bottom panel with the four equipped abilities as big buttons plus swap / pass / retreat; hovering an ability lights its valid targets and shows the preview (land %, damage range); clicking a target sends the choice.
- **Animation from events:** the attacker lunges, the target flashes and shakes, damage and heal numbers float up (crits bigger), coin flips show as a coin row, statuses pop in and out, deaths fade to a corpse, moves slide. Events play one after another, with a speed toggle and skip.
- Readability over atmosphere: no rotated text, contrast per surface (designer's UI rules).

## Sprites (`public/sprites/`)

Generated once (D-0199) with `gpt-image-1.5`, transparent PNGs. `manifest.json` maps keys to files: mercs by weapon style (`merc-twohanded`, `merc-polearm`, `merc-shield`, `merc-dualwield`, `merc-singleweapon`, `merc-unarmed`, `merc-shooting`, `merc-throwing`, `merc-mage` for a magic-first merc), foes by role (`foe-fodder`, `foe-skirmisher`, `foe-striker`, `foe-caster`, `foe-horror`, `foe-marker`, `foe-payoff`, `foe-healer`, `foe-summoner`, `foe-bruiser`, `foe-guard`, `foe-brute`), `foe-boss`. Mercs face right, foes left. The GUI tints a foe by its family. Which sprite a unit uses is a UI concern (a lookup from the unit's style/role); the engine only exposes style and role.

## Scripts

`npm run cli` · `npm run gui` (Vite dev server, port 5174) · `npm test` (vitest) · `npm run typecheck` · `npm run build`.

## Build steps

See docs/NOW.md. Each step ends playable as text and playtested by playing.
