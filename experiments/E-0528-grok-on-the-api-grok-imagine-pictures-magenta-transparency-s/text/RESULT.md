# E-0528 part B: grok-4.3 against grok-4.7 on the game's own structured prompts

**Scope (the designer, through the coordinator):** in the game Grok writes only the **chat** (when toggled) and, if picked in settings, the **unit-art look and pose write**. Only those two count below. The report and quest-run calls were run before the scope was fixed: they are listed at the end, **not counted**, and their dollars are in the total.

## Setup

- Prompts built by the game's own code from real game states (`gen.mts`): 8 seeds (`newGame` with seed 11-88, the auto-player to week 9-10). **chat**: `chatRequest` on one merc a seed, after one line from the Captain (8 different lines), rendered by `promptFor` and sent with strict `json_schema` (as `callXai` does). **look**: `artInput` of one merc a seed, `dealSuggestions`, `renderWrite` (the lookonly write, about 17,000 characters), sent as `json_object` (as `writeJson` does for Grok).
- Checks are the engine's own: chat through `fromAi` and `auditAi` (`checkReply`); look through `build` and `checkSpec` (a pass means no pose slot fell back; report-only notes are not failures).
- xAI chat completions, called directly (`run.mts`) so the reasoning tokens and `cost_in_usd_ticks` are logged per call (`calls.jsonl`; answers in `raw/`).
- **The reasoning efforts each model accepts** (`probe.sh`, `probe.txt`): grok-4.3 accepts `none` (0 reasoning tokens), `minimal`, `low`, `medium` and `high`, and with no effort set it reasons (about 190 tokens on "name one colour"). grok-4.7 **refuses `none`** ("does not support reasoning_effort value none"); its lowest is `minimal`. So the settings were grok-4.3 at the default and at `none`, and grok-4.7 at the default and at `minimal`.
- The look writer's own setting in the game (grok-4.3 at `low`, point 1560) was **not run** under the $1.50 cap; grok-4.3 default stands in (it reasons about as much). grok-4.7 on the look is n=3 at `minimal` and n=1 at the default (cap).

## Result (chat and look)

| kind | model | effort | n | parses | passes | median s | p90 s | tokens in / out (reasoning) | $ per call | $ per 1,000 |
|---|---|---|---|---|---|---|---|---|---|---|
| chat | grok-4.3 | default | 8 | 8/8 | 8/8 | 7.4 | 12.3 | 482 / 29 (629) | 0.0021 | 2.11 |
| chat | grok-4.3 | none | 8 | 8/8 | 8/8 | 1.1 | 1.2 | 474 / 31 (0) | 0.0005 | 0.54 |
| chat | grok-4.7 | default | 8 | 8/8 | 8/8 | 16.4 | 24.5 | 1519 / 51 (1338) | 0.0096 | 9.65 |
| chat | grok-4.7 | minimal | 8 | 8/8 | 8/8 | 7.6 | 11.1 | 1519 / 47 (584) | 0.0051 | 5.09 |
| look | grok-4.3 | default | 8 | 8/8 | 8/8 | 17.1 | 19.2 | 4726 / 827 (785) | 0.0098 | 9.81 |
| look | grok-4.3 | none | 8 | 8/8 | 8/8 | 9.0 | 9.5 | 4718 / 817 (0) | 0.0078 | 7.81 |
| look | grok-4.7 | default | 1 | 1/1 | 1/1 | 121.2 | 121.2 | 5905 / 958 (13231) | 0.0952 | 95.22 |
| look | grok-4.7 | minimal | 3 | 3/3 | 3/3 | 45.6 | 48.9 | 5863 / 919 (3980) | 0.0394 | 39.40 |

- **Every chat and look answer parsed and passed** the engine's checks, on both models and every effort (40 chat, 20 look). The look's rejected first-pass notes were one or two per model (a hurt, leisure or attack line), none falling back.
- **grok-4.7 bills about 1,045 more input tokens for the same prompt** (chat: 474 → 1,519; look: 4,718 → 5,863): something xAI adds on that model. With its higher prices ($2 / $6 a million against $1.25 / $2.50) and its reasoning (no `none`), a chat reply costs about **10×** grok-4.3 at `none` ($5.09 against $0.54 per 1,000) and takes about **7×** as long (7.6 s against 1.1 s median). A look write costs about **4-5×** ($0.039 against $0.008-0.010) and takes 46 s against 9-17 s.
- **Length:** grok-4.7's chat replies are about twice as long (median 32.5 words at `minimal`, 35 at the default) as grok-4.3's (18 at `none`, 14.5 at the default). The chat brief lets the unit choose its length.
- **A number in words slipped past the engine's check:** grok-4.3 at `none`, chat seed 2: "Two weeks and they might be useful." The brief forbids numbers "in digits or in words"; `checkReply` catches digits only. One case in 40 chat replies.

### Blind read (a fresh Haiku, same input, A/B shuffled; key in `key.json`, reads in `blind.json`)

Pairs: chat, grok-4.3 at `none` (the game's chat setting) against grok-4.7 at `minimal`; look, grok-4.3 at the default against grok-4.7 at `minimal`. Seeds 1-3 each.

| pair | Haiku picked | its reason (short) |
|---|---|---|
| chat-1 | grok-4.7 | more warmth and character, still plain |
| chat-2 | grok-4.3 | (its reason faults the answer it picked: "Two weeks" is a number in words) |
| chat-3 | grok-4.7 | gives the player more to answer, ties the backstory in |
| look-1 | grok-4.7 | a look of its own for a fallen priest; the other copies the idea text word for word and lists a green the outfit never uses |
| look-2 | grok-4.7 | its outfit and scene fit her lore, colours match; the other's mantle clashes |
| look-3 | grok-4.7 | outfit, tool and tears agree; the other's bodice contradicts its torn sleeves and its gloves |

**Tally: grok-4.7 5, grok-4.3 1** (chat 2-1, with the one grok-4.3 pick self-contradicting; look 3-0). Six pairs: a lean, not a measurement.

### Samples (chat, same input)

| seed | grok-4.3, `none` | grok-4.7, `minimal` |
|---|---|---|
| 1 ("How are you holding up this week?") | "Fine. Roof leaks. Coin still short." | "Holding up. Guild Hall work is quiet, and quiet suits me. The people I owe still want their coin, but I am not running." |
| 2 ("What do you think of the new recruits?") | "They swing axes like they never held one before. Two weeks and they might be useful." | "They look willing, Captain. I keep my head down and do my share at the yard. If a recruit needs a hand with the loads, I can show the way without making a fuss." |
| 3 ("Tell me about where you grew up.") | "I grew up on the north road. My family moved camp every month, lived in tents, stole what we needed." | "I grew up on the north road, in cold woods where folk took what travelers left behind. Hunger kept us sharp. I learned to watch, to move quiet, and to finish what I start. That is why I want steady pay, and why I do the work you set before me." |

The look answers side by side: `samples.md`.

## Not counted: run before the scope was fixed

The week report and quest-run calls (24 each; no grok-4.7 `minimal` cell was finished):

| kind | model | effort | n | parses | passes | median s | p90 s | tokens in / out (reasoning) | $ per call | $ per 1,000 |
|---|---|---|---|---|---|---|---|---|---|---|
| report | grok-4.3 | default | 8 | 8/8 | 8/8 | 13.0 | 17.5 | 966 / 178 (967) | 0.0039 | 3.94 |
| report | grok-4.3 | none | 8 | 8/8 | 8/8 | 2.6 | 2.9 | 958 / 172 (0) | 0.0013 | 1.31 |
| report | grok-4.7 | default | 8 | 8/8 | 8/8 | 51.0 | 59.0 | 2057 / 180 (4732) | 0.0319 | 31.86 |
| run | grok-4.3 | default | 8 | 8/8 | 7/8 | 12.3 | 16.5 | 1636 / 283 (962) | 0.0050 | 5.02 |
| run | grok-4.3 | none | 8 | 8/8 | 8/8 | 3.0 | 3.6 | 1628 / 260 (0) | 0.0024 | 2.35 |
| run | grok-4.7 | default | 8 | 8/8 | 8/8 | 59.8 | 80.6 | 2796 / 196 (5526) | 0.0382 | 38.20 |

## Spent

| part | calls | $ (xAI's `cost_in_usd_ticks`) |
|---|---|---|
| chat | 32 | 0.139 |
| look | 20 | 0.354 |
| report (not counted) | 24 | 0.297 |
| run (not counted) | 24 | 0.365 |
| effort probe (`probe.sh`, 12 tiny calls) | 12 | about 0.008 |
| **logged total** | 112 | **about 1.16** |

**Unlogged, possibly billed:** when the run was stopped for the new cap, up to three grok-4.7 default look calls were in flight (about $0.095 each), and when it was stopped for the scope, possibly one grok-4.7 `minimal` report call (about $0.02). xAI may have billed them: **worst case about $1.47** in all, under the $1.50 cap. The xAI console shows the true figure.

## Verdict

- **Chat: stay on grok-4.3 at `none`** (today's setting). Every reply passed, 1.1 s, about half a dollar per 1,000 replies. grok-4.7 cannot turn reasoning off; at its lowest it costs about 10× and takes about 7× as long, and writes longer, fuller replies that Haiku preferred 2 of 3 times (thin evidence). A faster, cheaper reply suits a chat.
- **Look and pose write: grok-4.7 at `minimal` reads better** (Haiku 3 of 3: a coherent outfit, less copying of the dealt idea text) at about 4 cents a unit against about 1 cent, and 46 s against 9-17 s. A unit's look is written rarely (a recruit, a redraw), so the cost is small either way; the lean is grok-4.7 `minimal` for the look writer if the designer wants the better look, on n=3 only. grok-4.3 at `low` (the game's current look setting) was not measured.
- **The engine's number check misses numbers in words** ("Two weeks"): one chat reply in 40 broke the brief and was kept.
