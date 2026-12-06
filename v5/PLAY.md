# Playing v5

## Start

```
cd v5
npm install        # once
npm run gui        # the AI proxy (3212) and the game (5175) together
```

Open **http://localhost:5175**. Pick a seed (or 🎲) and **New game**. The game saves after every step. **☰ Game** exports, imports or starts over.

**AI text:** the dropdown in the header picks it.
- **Luna (API)** (gpt-6-luna, the game's model): it reads `OPENAI_API_KEY` from `.env`.
- **Luna (Codex)** (gpt-6-luna) and **Sol (Codex)** (gpt-6.1-sol): use your Codex/ChatGPT subscription through the local `codex` CLI. Sign in with `codex login`; these options require ChatGPT login and do not use the OpenAI API key. Both run at low effort; Luna is the efficient everyday option, Sol is the stronger alternative. They share your Codex usage limits.
- **Off**: plain text.
- **Sonnet** and **Haiku**: they run through the `claude` CLI.

After adding a provider, restart `npm run gui` once so the AI proxy picks it up. The text UI accepts `--ai codex-luna` or `--ai codex-sol`.

The rules are the same in every mode. **🧾** beside the dropdown opens the AI log: every call's prompt and answer, with token and cost totals.

## A week

1. **Quest board** (a week opens on the base; the board is its Quests door): three quests: three easy at first; the War Room's Medium Quests (tier 1), Hard Quests (tier 3) and Nightmare Quests (tier 4) upgrades bring the harder, richer cards. Each mod on a card has a star (its chip's stars, in the rarity colour; the text UI writes "★3 Rare"): the higher, the harder it bites. On any card each merc may pack one **battle item** the **Arsenal** has unlocked: its goods come out of this week's stock, and an item you can't cover is greyed with the reason. The win ring counts the pack. The odds line is honest, because it plays the fight out tens of times: wins, the injuries a run costs and the chance someone dies. Pick one and its squad (**Fill the squad** or by hand; order matters, the front merc takes the hits), or skip it so everyone works.
2. **Base:** set Jobs, build, buy upgrades, and buy at the Market. The **+** plot opens the build menu ("which building do you want to build?"): one purchase pays a building's Prestige and its build; a card's face opens that building's own upgrade screen, where its upgrades are bought (also from its card's 🌳 and a tile's ▲N). Text UI: the Base screen lists the build menu (`do bd<n>` builds, `do rs<n>` opens a building's screen; `show research <building>`). Send's label says what the squad leaves unserved at home. Then **End week**.
3. **The run:** fights and checks node by node, with short merc speech before and after selected encounters (always the final fight when reached). A quest sent plays to its end (no Retreat); a wipe or a lost fight keeps what was banked so far.
4. **Reward and report:** what came home, and each merc's work, Morale and Prestige. Then the next week, on the base.

## What to watch

- **Morale** caps how far a merc can level up. Needs served at home (Food, Drink and the rest) set it.
- **Prestige** from the Prestige buildings is held by every new building and upgrade. A shortfall dims the newest upgrades first.
- **Unknowns:** Strangers, captives, relics and materials, revealed on a click. Better recruits are the point.
- **Consumables** (D-0976): the Prestige ladder's small rungs pay one each, rarer ones on later rungs. Build the **Warehouse** (a Prestige-tab root) to open the **Inventory**, pick one and its target there; it also slows decay, and its tier-3 Combinator merges two loose relics. Text UI: `cli inv`, `cli inv <n>`, `cli use <n> on <k>`.
- **Battle items** (the Arsenal): one a merc on any quest (easy ones rarely need it). Read the card (Weak, the starred mods, a nightmare's red elite mod) and pack what answers it: the picker tags each item **counters** (it switches a card mod off: a Melee poison on the foes its carrier hits, a Spirit blessing for the whole squad) or **helps**, with the odds it would read. Text UI: the board's Pack lines (COUNTERS / helps), `do it<n>k<k>` to pack, `do it<n>x` to clear.
- **The run's tally:** while a quest plays, the big "Gained so far" panel counts the gold and lists each drop as it lands; the text UI's run screen leads with "== GAINED SO FAR ==" after every step.
- **Rarity colours** (D-0996): a merc's frame, a star row and an Unknown's border take the rarity colour of its star (Common grey to Legendary orange); the text UI writes the word.
- **The Market** sells a small stock with no Trader. A Trader at work opens the full stall and the premium tickets, which are where late gold goes.
- **Epithets** appear on the unit card when earned. Use the pencil to rename a title or **Display** to wear it. In the text UI, `epithet m1 2` displays the second title and `epithet m1 2 Red Thread` renames it.

## Feedback

Anything is useful: what felt slow, too easy or too hard, a confusing screen, a number that felt wrong, art that looks off. The text UI (`npm run -s cli -- …`) plays the same game, if you'd rather report a seed and a week.

The hold draws from the current season’s 100 pieces. A season change lets the current piece finish. Each quest site has an exploration track and a battle track. Fights crossfade between them and each resumes where it paused. The hold’s top bar identifies the track on wide screens. During a quest, look under the location name for the current exploration or battle track. **Settings → Sound** shows its full, selectable title and artist at every screen size, alongside volume and credits.
