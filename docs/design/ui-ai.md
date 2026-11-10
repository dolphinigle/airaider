# Screens, text UI, AI and images
Two UIs on one engine: the GUI's 15 screens and the weekly path, the agent text UI, the AI modes and calls, and the images (art style; character, foe and building sheets, a fixed set made once).

Every number on this page is a starting sketch that testing may change (D-0321). What each screen's rules mean: [loop.md](loop.md) (week order), [base.md](base.md) (buildings, Jobs, goods, grid), [mercs.md](mercs.md) (merc card, captives, thralls, relics), [quests.md](quests.md) (board, run, tickets, Market), [combat.md](combat.md) (fights, foes), [prestige.md](prestige.md) (research).

## One engine, two UIs

- **One engine holds every rule, number and AI request.** Both UIs only render the engine's state and choices and send commands back; a text-only or GUI-only rule is a bug (D-0201, D-0322).
- **Every screen and every action plays as text,** so a text playtest proves the GUI's game (D-0320, D-0322).
- **The core is fun with the AI off.** The AI only writes text and picks from the engine's deals (D-0289, D-0321).

## Codex subscription options (D-0336)

- `codex-luna`: gpt-6-luna, low effort; GUI label **Luna (Codex)**. `codex-sol`: gpt-6.1-sol, low effort; **Sol (Codex)**. Both are available in the same GUI menu and CLI `--ai` option as the existing providers. Luna API remains the default; Codex is selected explicitly.
- One ephemeral `codex exec` per artifact uses saved ChatGPT login, the existing game prompt as its instruction file, and the existing JSON schema. Each call runs in a separate temporary directory, ignores user config and project rules, disables shell and subagents, and removes API-key environment variables. ChatGPT authentication is required, so a failed subscription call keeps the fallback rather than using the API key.
- The two options share a two-process cap. Responses go through the existing engine field checks; failures retain fallback text and report the error in the AI log. Usage is counted as subscription calls, not API dollars. No prompt, engine or game RNG change.

## The GUI

**Gamey, from the UI mock** (`docs/ui-mock.html`): the mock fixes which screens exist and what they hold; the prototype restyles the layout (D-0320, D-0322). The look is Live A Hero-like: bright, cel-shaded, anime, attractive characters, kemono-friendly (D-0311).

- **Top bar on every screen:** Week, Gold, Prestige, Morale, Terror, Level cap, the season and week of the year with the winter forecast (D-0426: from 4 weeks before a winter, and while it lasts), and the AI mode menu (D-0320, D-0322). Summed goods categories (D-0348): Food, then non-food goods by first producer (Work Yard, Mine, Workshop, etc.), with essences together. Each good counts once; producer groups appear when built or stocked; Food's sum is always on the panel as the Food ration row (D-0484). Totals are item units, rounded only for display. In the GUI they live in the resource panel (D-0458, E-0123), not the top bar: a column at the top left beside the screen, never over it, listing the five ration goods (D-0451, D-0452) and the groups, each with its stock and this week's expected change and weeks left, red when it runs out. Under the rations the Goods (D-0483, D-0484), the stock beyond the rations: each group a header over its own goods (their total, change and soonest weeks left; a ration good never counts in it and a group of ration goods alone is left out) with an arrow that opens them in place (count, net, weeks left; a ration good is not listed twice), a group open by itself and its header red while a good in it is short, the player's open or closed pick kept per viewer; a row opens the Stock screen on its good; pressing the panel's head shows each row's made, used, after and where made on a second line, the panel at one fixed width. The CLI prints the same in its header (the Rations line, then the Goods line of the stock beyond the rations, D-0484) and Stock screen.
- **Animation comes only from the engine's events** (D-0208), played one after another with a speed toggle and skip (v4's GUI).
- **Faces** are square crops of the splash, like Live A Hero's unit icons (D-0320, D-0338); desktop card portraits are 128px and shared job/housing/roster faces are 56px (D-0355); a character with no image yet shows initials (see Open details for captives and thralls).
- **Desktop Steam sizing (D-0355):** the content area uses up to 1600px. Quest sprites scale about 200–300px on a 420–560px stage; report work poses occupy 256×192px, pose previews are 96px tall, and reveal/victory art gets larger panels. Narrow screens use fitting fallbacks. Original assets and splash crops stay intact.
- **Icons** are v4's emoji for skills, traits and goods (D-0320), from one engine registry (`v5/src/engine/data/icons.ts`): every skill, trait, race, gender, Material Type, found quality and lean strength has its glyph; the GUI draws them as tiles with the name on hover, the text UI prints the glyph beside the name (D-0467, E-0127).

### Approved UI direction, mock before implementation (D-0389)

The main desktop workspace supports easy assignment across base jobs, quest, training and ordinary contracts with a shared forecast. Selected direction: captives as free pen stock (train, sell, Captive buyer, upgrade) and cell-limited thralls for work (D-0428); the Contracts Office board ([requests.md](requests.md)); unified Training with trainer rows and one/two associated students (D-0405). Mercs and thralls show real unit level/EXP and effective level when support lowers HP; wages follow real level. Captive cards show skill progression and the sale price, no unit-EXP gauge (D-0428). Broad quality courses removed. Rules: D-0389 as amended by D-0390, D-0405 and D-0428, linked from [requests.md](requests.md) and [training.md](training.md); exact numeric caps/curves/filters/timing remain tunable.

Engine fixes mechanics/results, AI invents client purpose and presentation; one request-board flavor batch and required actual result flavor in the existing weekly report. Fallbacks and shared CLI/GUI previews remain. Independent good/bad start-of-week events begin around week3–5, not game start; their list is a separate later design loop. Main UI mock follows that discussion. No new screen flow has shipped; current screens below describe the legacy implementation.

### The weekly path

**Quest board → Base grid (End week) → Quest run → Reward → Base report → Quest board** (D-0320).

| Screen | Shows | The player |
|---|---|---|
| Quest board | Three quest cards: difficulty, level, family with its Weak/Resist, battle mods, check skills, drops with their ticket lines, gold, length. A squad picker: each merc's face, battle skill and weak abilities, Power, standing Job. Merc cards group identity, vitals, battle abilities, all skills and Job; skills use two columns with separate names, stars and levels, and battle skills have a red edge (D-0337, D-0338). | Picks a quest and ticks its squad, or skips. Ticked mercs are away for the week; their Jobs stay (D-0305, D-0310, D-0320). |
| Base grid | Every building as a tile: its current tier image, name, and its workers' faces; away mercs dimmed. A "+ Build" tile. | Looks, builds from what research unlocked, opens any base screen, presses **End week**. Dragging a face to another building is optional (D-0317, D-0320); the GUI has it: each tile's Job slots and a bench of the units with no Job, a drop sending the Job board's own choices (D-0485). |
| Quest run | The squad's sprites always on the left. Travel: the walk pose. A fight: foes enter from the right, the autobattle plays attack and hurt poses. A check: a prop enters from the right (chest, trap, rune stone) and the best merc tries it. Wins and passed checks end in the celebrate pose. HP bars, an event strip, a log, and short merc speech bubbles above selected speakers (D-0358). | Watches; nothing waits for a click. **Retreat** is a button, pressable any time (D-0305, D-0319, D-0320). |
| Reward | The squad's splash art on its own victory background, each living merc's short comment in a speech bubble under the art (the run call's win or loss line, else the stock line; the designer, 2026-11-09), each merc's result underneath (level-up, injury); gold, goods and Unknowns brought home, a rare one in its own highlighted line (D-0426 item 4); skill XP. | Reads; may meet a new Stranger now (D-0320, D-0304). |
| Base report | Two or three mercs' speech bubbles with their faces at the top (skipped with the AI off); what each worker made, with their working pose; what the base consumed and its effect on Morale, Prestige and the level cap; each good's overall stock change for the week as signed chips (the quest's goods, made, used; the designer, 2026-11-09). | Reads, then plans the next week (D-0320). |

### Opened from the base

| Screen | Shows | The player |
|---|---|---|
| Job board | One card per building Job: its slots, who fills them and their level in the Job's skill with the level it works at (no stars; D-0325); away mercs marked; an alert when a need goes short; who has no Job. | Fills or empties a slot from a menu sorted by the level each unit works at. Jobs are standing and carry over every week (D-0320, D-0325). |
| Building card | The four tier images, the current one marked; Job slots; production checklist; relic slot; toggles; an Upgrades box ("k can buy · ∞ m boosts", "Upgrades on Research"), no upgrade list (D-0462). | Flips a toggle, ticks goods and sets their make-until targets, slots a relic, sets a theme, disables a Prestige building; buys no node: it links to Research (D-0303, D-0307, D-0308, D-0320, D-0324, D-0462). |
| Dormitory | A grid of rooms: each room's image, its merc's face, its relic slot. | Slots a relic; buys a room (adds a tile) (D-0318). |
| Captive Quarters | A grid of cells: image, thrall, relic slot. Terror lives on Needs. | Slots a relic; buys a cell (D-0318, D-0320, D-0428). |
| Pens | Every captive held and the pen cap: star, skills with stars and BASE levels, traits, sale price, its Training Pit lesson if any; the Pit's seats and pace; the open Captive buyers and who fills each (D-0428). Opens from the base, the Captives' Yard's card and a captive's card (D-0438). | Sells a captive; sets its Pit lesson (train); upgrades it to a thrall (a free cell and the gold fee shown); opens its card (D-0428). |
| Roster | Every merc and thrall: level, Power, battle skill and weak abilities, best work skills with stars and levels, standing Job, injuries. Captives are on Pens (D-0428). | Sorts, compares, opens a merc (D-0320). |
| Merc card | Splash and poses (working pose included); name, star, level, unlabelled Bio then Persona (D-0344); XP and the Level up click gated by Morale; HP, wage, Morale; five attributes; battle skills (star, level, cap, ability, mods); weak abilities (base skill, its level, marked half power, D-0331); a skills table of battle and work skills, battle ones marked by row colour (star, level, cap, attribute, and the level it works at with that attribute, D-0325, D-0332); traits by kind with icons; room relic and equipped relic. | Levels up when Morale allows; slots a relic in either slot (D-0298, D-0319, D-0320, D-0427). |
| Forge | Once the Smithy stands, from the base or the Smithy card (D-0429): the held Materials, the draft (Material, Type, Skill quality and its stars, or left to chance), who lends the skill and at what level, the threshold, the Craftsmanship costs, the expected Craftsmanship with its spread and the gold, and why it cannot forge ([forge.md](forge.md)); where the draft would fit; after a forge, the new relic (lucky or unlucky against the shown value) and every slot it fits. | Picks a Material, its Type, a Skill quality and its stars (or leaves it to chance), each pick showing the preview, then forges it into a relic; places the new relic straight into a fitting slot or swaps one out (D-0426 item 5, D-0427, D-0429, D-0433). |
| Unknowns | Every unknown recruit, captive and material: its star, its leans as chips (D-0466, D-0467) and its flavor line, a rare one marked (D-0426 item 4); held Materials with a pointer to the Forge (D-0429). | Meets or identifies several at once, shown as the pull result screen (face-down cards that flip, each naming its ticket; one ticket: a careful step-by-step reveal; E-0127, the designer's feedback); sells a captive or material Unknown at floor (recruit Strangers never sell); keeps or lets go after a reveal (D-0291, D-0304, D-0320, D-0427). |
| Needs | Morale and Terror, each need's core building, how much was met, its tier; the next level cap's requirement. | Reads; follows a need to its building (D-0291, D-0299, D-0320). |
| Stock | Every good: stock, forecast made and used this week, net and stock afterward, where made; expected Prestige and wages; relics and where they sit; each loose relic with every slot it fits (the asked Type, the relic there, the score and its gain; an equipped slot's effect); Materials with their qualities and their Type and Skill leans (D-0466 item 5). | Reads the current home-work forecast (D-0351); places a loose relic into a fitting slot or swaps one out (D-0426 item 5, D-0433). |
| Market | The week's stall (about seven wares: Unknowns of each kind, goods at a markup); the Trader slot; what can be sold. | Buys (the small stock without a Trader, the full stall and premium tickets with one, D-0329); sells relics, captives, thralls, unforged Materials, and captive and material Unknowns any time (D-0300, D-0304, D-0320, D-0427, D-0428). |
| Prestige sources | Held, in use and free; current source contributions and expected sources after this week. | Opens from top-bar Prestige or Base during planning (D-0353). |
| Research | Every purchase in one screen, no tabs (D-0453, D-0462; layout from the E-0122 mock, approved by Claude, D-0454; built in stage U2): a sticky Prestige and gold toolbar (Open all, Close all, Hide bought); a collapsible outline of the relic-slot node, the six ledger groups with "built · can buy · ∞ boosts" chips, buildings in research order with same-group children indented, reasons inline; an open building shows its output boosts (gold rows, no ◆), its tree in tier columns when wide (nested tiers when narrow; far tiers fold into one stub) and "Unlocks"; a "Prestige in use" row; a docked Gold sinks list of every boost by payback (sort by payback, cost or building; affordable filter), a right column from 1200 px, a block above the outline below it. Text UI: `show research` (collapsed outline, top 5 sinks, in-use list), `show research <group\|building>`, `show research boosts [cost\|building] [affordable]`, `show research all`. | Researches, builds, buys every upgrade and boost (the building card links here and no longer buys); a sink row finds its boost in the outline; disables to free Prestige (D-0307, D-0320, D-0453, D-0462). |

No Relics or Training screen: relics live in Stock and in slots; training buildings use the Building card (D-0320). One Unknowns screen serves every reveal (D-0320).

## The text UI

**Built for an AI agent:** fast to play and repeat, on the same engine as the GUI (D-0322, D-0323).

- **One command per call against a save file;** the save is the game state as JSON (D-0208, D-0322).
- **`new --seed N`** starts a seeded game; with the AI off, the same seed and the same commands replay the same game (D-0208, D-0322).
- **`show`** prints the open screen; **`do <id…>`** applies one or several choices by id or list number, prints the events, then the new screen (D-0322, D-0323).
- **Screens are compact and complete:** a header line with the top bar's stats, the screen's content, then numbered choices with their previews. Everything the GUI shows is there (D-0201, D-0322).
- **Each screen's text form follows the mock's notes:** the base grid as a list of buildings with tier and workers; the Dormitory as rooms with merc and relic; the run as log lines (D-0317, D-0318, D-0320).
- **`auto --weeks N`:** an auto-player plays whole weeks, reading only the choices and the shown state (D-0322, D-0323).
- **`bench --seeds N --weeks N [--set k=v]`** runs auto-played seeds offline and prints D-0321's progress metrics (D-0321, D-0323). It is a heavy command and runs alone (D-0323).
- **`--ai off|luna|sonnet|haiku|codex-luna|codex-sol`** picks the AI mode (D-0323); `ailog` reads the AI call log and `prompts` renders one prompt of each call kind (v4's CLI, carried over by D-0322). The GUI's 🧾 beside the ✍ AI menu opens the same log: every call, newest first, with totals, and each row's prompt and raw answer (v4's AI log, designer 2026-11-03: "add ai log like in v4").

## AI modes

- **Six modes:** **off** (the engine's own deals and fallback text), **Luna API** (`gpt-6-luna`, low effort), **Sonnet** (medium effort), **Haiku**, **Luna Codex** and **Sol Codex**. Sonnet/Haiku use the Claude subscription; the two Codex modes use ChatGPT login (D-0124, D-0211, D-0275, D-0322, D-0336).
- **The built game defaults to Luna** (D-0124, D-0275). The player switches in the GUI's AI menu or the CLI's `--ai` (D-0211, D-0275).
- **Tests, labs and balance runs use off or the Claude stand-ins, never the OpenAI key** (D-0322).
- **Parallel calls:** at most 2 Sonnet calls at once (D-0211, D-0323); at most 3 Haiku calls and 4 `claude` processes in all (v4's queues, carried over by D-0322).

## Principle: AI text is flavor, facts are data (D-0467)
Anything a player needs to decide (what a ticket leans toward and how strongly, what a quest asks, what an item does) is shown by the engine as data: chips, labels, numbers. The AI text accompanies the data as flavor and never carries a fact the data lacks; players dislike having to infer from AI text. The engine rolls the facts first, the AI is given them and may name them, and the text is checked only for not contradicting them. Screens that show only prose are defects to fix. Facts are icons first: skills, traits and strengths are icons with the name on hover, stars are coloured star rows; words only in detail views (designer, E-0127).

## The AI calls

**The engine stays pure:** it builds each AI request with the inputs it dealt and a fallback, and uses the fallback meanwhile; the transport lives outside the engine: the CLI calls directly, the GUI through the AI proxy on port 3212 (D-0208, D-0322, D-0323).

- **One call per artifact,** short prompts written for cheap models, in v4's tone (D-0278, D-0309).
- **The engine deals, the AI picks and writes, the engine checks every field:** lines are short with no digits or markup; every pick must be on its deal; a bad field keeps its fallback and the rest lands (D-0304, D-0310; v4's checks).
- **Variety comes from dealt inputs:** seed nouns, the ticket's text, the wild pick (D-0304).
- **AI replies never draw from the game's rng,** so the rng stream is the same with the AI on or off; only the AI's own picks change play (v4's contract, carried over by D-0322).
- **No call, no key, a timeout or an error:** the fallback stands and the game runs on (D-0208, D-0322).

| Call | When | The engine deals | The AI picks and writes |
|---|---|---|---|
| Quest card | Each new board quest | Family, place, goal atoms; a battle-mod deal (about 4); a check-skill deal (about 5); for Unknown, the Weak/Resist pairs; the drops | Title, hook, the battle mods, the check skills, the Unknown pair, names for 2–3 foes and the boss, a text line per ticket drop (D-0304, D-0309, D-0310) |
| Quest run | Once the plan is confirmed (a full squad and the Board left), the request departure would make; a changed plan asks again. The GUI hands the reply to the departure step, so the lines stand before the first node plays. End week waits for it at most 20 s (a spinner on the button), then the stock lines stand; with the AI off nothing waits (the designer, 2026-11-09) | Title, hook, nodes/terminal failure, foes, participating mercs’ Persona/speech/personal examples/traits, engine-selected speaking nodes | Attributed before/win/pass/fail bubbles for selected encounters; actor placeholder resolves to the actual check performer; each merc's Reward comment (`reward.{merc}.win` and `.loss`, one short utterance each; a bad or missing one keeps a stock line hashed per run and merc). Legacy queued narrative calls stay compatible (D-0358, D-0359) |
| Reveal | Meet or identify (one per ticket) | The ticket's text, the rolled numbers, the deals, seed nouns | Picks from the deals and a name. A recruit or captive adds a distinctive character-hook Persona and life-so-far Bio, the latter an A/An noun-phrase introduction (D-0339, D-0341, D-0343), optional speech guidance and two short example remarks (D-0358, D-0361), skill skins, its background reskin, and its bedroom's Style and quality picks (D-0298, D-0299, D-0304, D-0309) |
| Forge | Each forge of an identified Material | The Material, its found qualities, the Type, the forged qualities and traits | The relic's name and a flavor line (Claude's reading of D-0309 and D-0427) |
| Abilities | Per battle skill and per weak ability, after a recruit's reveal lands | The merc's name, race, gender and personality traits (no trade or backstory); the skill (a weak ability: its base skill, turned to a fight), three dealt abilities, the mod deals (none for a weak one) | One ability, its mods, its name: a fantasy-skill name from the move's effect and mods, picked among a few as the merc's personality would (humble plain, proud grand, cruel menacing), a name and not a saying (D-0293, D-0294, D-0309, D-0331, D-0335) |
| Building theme | When the player themes a building | The player's theme, the building card, a trait deal, a Style deal | The Job's title and flavor, 0–2 wanted traits, the Style the relic slot wants (D-0303, D-0308, D-0309) |
| Report bubbles | Each Base report | Two or three speakers and what each reacts to | One line each (D-0320) |

### Quest dialogue (D-0358, D-0359)

Use participating-merc speech above the actual speaker in GUI and attributed lines in CLI. Engine selects half the encounters rounded up, always including the final encounter when reached (currently 2/3/3 for easy/medium/hard); remaining selections vary without affecting gameplay RNG. Each selected encounter gets both setup and result speech. Other encounters keep normal gameplay/results without bubbles.

Combat has one short sentence before and one/two afterward. Checks have one setup line and one/two reactions to the actual result, using the actual performer. Solo has one line before and one after. Each bubble is at most one short sentence or interjection; brief reactions such as the designer's “Ouch!” are valid. Two approved before/after examples steer the prompt; each merc’s Persona, personality traits, speech guide and two personal speechExamples also reach the run writer (D-0360, D-0361), as inspiration for fresh situational replies. Optional speech-pattern guidance and two distinct short example remarks join Persona/Bio in the existing recruit artifact, with voice details shown on the full merc card and in CLI. Compact cards keep unlabelled Bio/Persona. One call per artifact, no runtime rewrite/re-roll gate.

E-0077 is the accepted authored target. E-0079 implements typed speech events, neutral AI-off/invalid-field fallbacks, late-reply protection and old-save compatibility. Short-utterance validation admits interjections/fragments; a failed field keeps its fallback without a rewrite call. Presentation uses hashed selection, never gameplay RNG. Terminal check failure is explicit in the request; only the actual result is shown. D-0357 ticket/discovery continuity remains unresolved.

## Images

- **Art style:** bright saturated colors, clean lineart, soft cel shading, attractive heroic characters, kemono-friendly; prompts describe it in plain words and never name a game (D-0311).
- **Cheap only:** game-made images use `gpt-image-2` at `low`; medium and high are not used (D-0209, D-0319). Price every batch first (D-0209).

### Characters: the fixed set

- **One call per character:** `gpt-image-2`, `low`, 2048x1024, about $0.006 (D-0319).
- **Layout:** the splash fills the left third at full height; the right two thirds hold six poses in a 3x2 grid, one scale, feet on each cell's bottom edge, on flat magenta. Poses: idle, walk, attack (top row); hurt, celebrate, working (bottom row). Working shows the merc at their strongest non-battle skill, with its tool (D-0319).
- **Unit art is a fixed set** (D-0327, superseding D-0316): one sheet per race × gender × top skill (372) plus 12 foe sheets, made once from E-0041's reviewed specs and shipped. A merc or captive shows the sheet of its race, gender and highest-star skill, in every AI mode; a game never generates unit images.
- **A cutter** keys the magenta (each sheet's own shade), gives each part to the splash or its cell, and moves every pose onto one ground line and centre line so the UI scales and swaps them together (D-0319).

### Made once and reused

- **Buildings:** one call per building, `gpt-image-2`, `low`, 1024x1024, a 2x2 sheet of its four tiers (tier 1 top left to tier 4 bottom right), RimWorld-like from straight above, roofless, full bleed; about $0.008 a building, $0.31 for all 39. A fixed set for every game; a tile shows its current tier's panel (D-0317).
- **Rooms and cells:** one 1024x1024 low call draws four bedroom variants, one more four cells (about $0.016 for both); a room keeps its variant (D-0318).
- **Foes:** per family, one normal and one boss sheet, on the character call's shape (low, 2048x1024, splash plus six poses), 12 sheets. AI-named foes wear their family's sheet; only the name changes (D-0310, D-0323).

## Not in v5

- The AI game master, evolving stories, relationships, AI-written merc quests (D-0289, D-0298).
- AI-generated foe families and AI-chosen materials (D-0310, NOW).
- A building theme redrawing its image; images for tier 5 (D-0317).
- Generated unit images in a game (D-0327); medium or high image quality (D-0319).
- Building images generated per game (D-0317).
- A Relics screen or a Training screen (D-0320).

## Open details

- **CLI AI default:** off; the GUI defaults to Luna when the proxy holds a key, else Sonnet when the proxy finds the `claude` CLI, else off; the player's pick is remembered per browser. Claude's reading of D-0275 and D-0322.
- **Captive and thrall images:** a captive or thrall shows its fixed-set sheet like a merc (D-0327, D-0428); initials only for a missing file.
- **Pens screen** (D-0428): built in S4 as Claude's reading (D-0434): the screen `pens` opens from the base once the Captives' Yard stands; the engine words it (`pensLines`: the cap, each captive's stars, BASE skills, traits, price and lesson, what blocks an upgrade); a pen-less base deals no captive Unknown and the War Room lists no captive target, so the quest and Market screens show none; the Captive buyer plays on the Contracts screen ([requests.md](requests.md)). The GUI's Pens screen (stage S5, D-0438): one card per captive (face, stars, race, gender, background, skills with stars and BASE levels, traits, sale price, its Pit lesson set or switched from a menu that previews the XP a week and the weeks to the next level, Sell, Upgrade with the fee and the cells left, Card), the pen cap, the Pit's seats and pace, the upgrade's cells and fee or what blocks it, and the open Captive buyers with the captive that fills each or could train toward it; the pens also open from the Captives' Yard's card and a captive's card, and the Training Pit's card lists the captive lessons.
- **The quest run in text:** the engine exposes the run node by node; the text UI advances with `go` (or `go all`) and accepts `retreat` between nodes or `retreat <second>` inside the current fight; the GUI auto-advances, and its Retreat button, pressable any time, cuts a fight under way at its current second (D-0326). `show <screen>` opens any of the 15 screens by name. Claude's reading of D-0305 and D-0320 (v4's shape).
- **Face crop:** a head-and-shoulders square from the splash art, with a few normalized crop overrides for obvious misses found in a cursory sample; no idle-sprite portrait source (D-0338).
- **Foe sheets' sixth pose** is defeated, in place of working. Claude's reading of D-0323.
- **Check props:** one prop sheet made once (low, 2048x1024, six props by check kind); until then, the mock's three props (chest, trap, rune stone) chosen by the check's skill. Claude's reading of D-0320.
- **Ticket lines:** a quest's drops get theirs from the quest card call; the Inn's and the Market's tickets keep the template line (kind, star and a seed noun) in v5. Claude's reading of D-0304.
- **Waiting on a reveal:** the reveal shows at once with the engine's deal; the AI's picks land while the Stranger is still met (a starter: before the first End week; a Material: before it is forged); a reply after that lands its text fields but never its picks. Claude's reading of D-0304.
- **Starters** get the same reveal and abilities calls at new game and show their fixed-set sheets. Claude's reading of D-0309 and D-0327.
- **Themes with the AI off** are not offered; the building keeps its default Job title. Claude's reading of D-0308.
- **Report speakers:** the engine picks two or three mercs with the week's most notable events, in this order: a new injury, the quest's squad, a level-up ready, a need gone short, the best output; a quiet week fills up with any worker. Claude's reading of D-0320.
- **Image files** ship with the game, keyed by race, gender and skill (foes by family and kind); the save holds nothing for them; a missing file shows the initials. The game crops the splash and six poses from each sheet, keys out the magenta, and scales the splash by the race and gender height (a low-posture factor where the spec sets one). Claude's reading of D-0319 and D-0327.

## Core gaps

None.

## Build checklist

1. Every rule and number lives in the engine; the GUI and the text UI render state and choices only (D-0201, D-0322).
2. Every GUI action has a text-UI choice that does the same thing through the same engine command (D-0201, D-0320).
3. The GUI has the 15 screens of D-0320, and the weekly path runs Quest board → Base grid (End week) → Quest run → Reward → Base report → Quest board (D-0320).
4. The top bar shows Week, Gold, Prestige, Morale, Terror and Level cap on every screen (D-0320), plus summed goods categories in GUI and CLI (D-0348; in the GUI the resource panel beside the screen, D-0458).
5. The quest run shows the squad on the left, foes or check props entering from the right, the walk pose while travelling and the celebrate pose after a win or passed check (D-0319, D-0320).
6. The quest run never waits for a click; Retreat is available at any time (D-0305, D-0320).
7. The Job board lists each Job's slots with menus sorted by the Job's skill level and shows no stars (D-0320).
8. The Building card shows all four tier images with the current one marked, and links to its upgrade tree on Research, where it shows in tier columns (D-0303, D-0317, D-0320, D-0462).
9. Clicking the Dormitory or Captive Quarters opens a grid with one tile per room or cell, each with its occupant and relic slot (D-0318).
9a. The Pens screen, its sell, train and upgrade actions, and the Captive buyer on the Contracts screen play in the text UI on the same engine commands as the GUI (D-0428).
10. `new --seed N` with the AI off gives the same game for the same seed and commands (D-0208, D-0322).
11. `show` and every `do` print a compact screen ending in numbered choices; `do` accepts several ids in a row (D-0322, D-0323).
12. `auto --weeks N` plays whole weeks using only the choices and the shown state (D-0322, D-0323).
13. `bench` runs offline and prints the progress metrics (D-0321, D-0323).
14. The AI mode is one of off, Luna API, Sonnet, Haiku, Luna Codex or Sol Codex (D-0336), switchable in the GUI and the CLI; the built game defaults to Luna (D-0211, D-0275, D-0322).
15. No test, lab or bench run uses the OpenAI key (D-0322).
16. The engine never calls a model; it records requests with fallbacks, and `auto --weeks 40` with every AI call failing runs without an error (D-0208, D-0322).
17. An AI reply with a pick off its deal, or a line with a digit or markup, keeps that field's fallback while valid fields land (D-0304, D-0310).
18. Applying AI replies never draws from the game's rng (D-0208).
19. Each artifact gets one AI call: a quest card, a run, a reveal, a forge, a battle skill's or weak ability's abilities, a building theme, a week's report bubbles (D-0304, D-0309, D-0320, D-0331).
20. A recruit's reveal writes Persona (temperament and individual twist) then Bio/history (life up to now, rooted in former trade), each up to 140 characters. Persona adds a distinctive hook beyond the trait list; History uses an A/An noun-phrase introduction (D-0343, superseding D-0342's descriptor-list interpretation). Current captive, thrall or company status is already displayed by the UI; the writing input uses a neutral character introduction and room preference (D-0340). The reveal and Merc cards display Bio then Persona without labels in GUI and CLI (D-0344); generation order remains Persona then Bio. Existing saved bios remain usable; the new Bio uses the stored backstory field.
21. With the AI off, the Base report has no speech bubbles (D-0320).
22. A merc, captive or thrall shows the fixed-set sheet for its race, gender and top skill; a game never requests a unit image (D-0327).
23. A character image call is `gpt-image-2`, `low`, 2048x1024: splash left third, six poses (idle, walk, attack, hurt, celebrate, working) in a 3x2 grid (D-0319).
24. The working pose's prompt names the merc's strongest non-battle skill (D-0319).
25. Building, room, cell, unit and foe images ship as fixed assets; a game never generates them (D-0317, D-0318, D-0327).
26. A building tile shows the panel of its current tier, and a theme never changes the image (D-0317).
27. Foes use their family's sheet, normal or boss; the AI only names them (D-0310, D-0323).
28. No image call uses `medium` or `high` (D-0209, D-0319).
29. At most 2 Sonnet calls, 3 Haiku calls and 4 `claude` processes run at once (D-0211; v4's queues). The two Codex options share a separate cap of 2 processes (D-0336).
