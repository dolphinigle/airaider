# AI credit: what players pay for the AI, and how

**The one place for the player's side of AI credit** (D-1103 point 3466). The server's side: D-1227 and [the AI server page](ai-server.artifact.html) (FT-064). Screens: [E-0724](../../experiments/E-0724-ai-credit-for-v6-how-much-is-left-what-it-costs-buying-and-r/README.md), accepted (point 3476): concept-art.md "AI credit", [the mock](https://claude.ai/artifact/NxosByDH3MqXz8xj6c2gmG).

## Settled (the designer)

- Every shipped AI call goes through our server; players spend credit and can buy more (D-0247).
- **Charged by what the call really used, never a flat fee** (point 871), **as a price per million tokens, like OpenAI's own price list** (point 3466).
- Sold on Steam only at first; $10 buys about $4 of our spend at the provider (D-1217), so our price is 2.5 times the provider's.
- Each bought copy brings $2 of our spend, the same as $5 at the shop (points 896, 897).
- Never expires; a failed or refused call is free; no spend cap; the balance is always on screen, each call's charge in the AI log (D-1227). **An unused pack can be returned within 14 days, nothing else** (point 3471, amends D-1227); that is written in the terms and conditions, not on the buying screen (point 3699).
- The game plays fully offline; out of credit it offers to go on offline or to buy more (point 893). A switch for each use of the AI (FT-086).

## The price list (point 3471)

**1 credit = 1 US cent at the shop,** so $10 = 1,000, and 1 credit is $0.004 of our spend. OpenAI's standard prices, read 2026-12-28 on developers.openai.com/api/docs/pricing, times 2.5:

| Credits per million tokens | In | In, remembered | Out |
|---|---|---|---|
| Text (gpt-6-luna; $0.10 / $0.01 / $0.50) | 25 | 2.5 | 125 |
| Pictures, words read (gpt-image 2.5 and 2.6; $5 / $1.25) | 1,250 | 312.5 | |
| Pictures, pictures read ($8 / $2) | 2,000 | 500 | |
| Pictures, drawn ($30) | | | 7,500 |

When the provider's price changes, the list changes with it, and the charge keeps the version it was made under (D-1227).

What it comes to:

| | Our spend | Credits | Source |
|---|---|---|---|
| An hour of play with every text on | $0.04 | about 10 | D-1227, 1,022 calls |
| One call, by kind (middle call) | $0.0001 to 0.00045 | 0.03 to 0.11 | the play log to 2026-12-28, Luna calls only |
| A unit's whole new look, 2.5 Medium | about $0.06 | about 15 | unit-redraw.md section 6 |
| The same, 2.6 High | about $0.12 | about 31 | unit-redraw.md, "Defaults" |
| What comes with the game | $2 | 500 | point 896 |

- Within one kind of text the dear calls cost 2 to 3.5 times the cheap ones (10th to 90th of 100), so a text's price cannot be told exactly ahead. A picture's tokens hang on its size and quality, so a look can show a close price before the button is pressed.
- A text costs a small part of a credit: the screens add it up by the week, and only the AI log shows single calls.

## What Steam allows (Steamworks pages read 2026-12-28)

- **Charging by use is named by Valve** as one of four ways to pay for live AI (in the game's price; "a granular cost of live interactions" through microtransactions; a subscription; a DLC): partner.steamgames.com/doc/gettingstarted/contentsurvey. No page read speaks of prices per token, for or against; the microtransaction guide says "Steam places no restrictions on what you sell or how you sell it".
- **Must:** payment through Steam (the Wallet, ISteamMicroTxn); the content survey says what is made live and what guards it; no live-made adults-only sexual content.
- **Advised against:** virtual currencies "that obfuscate value".
- **DLC is the wrong form** for credit: Valve does not recommend in-game currency in DLC.
- **Refunds:** in-game purchases in other makers' games are not refundable through Steam unless the maker opts in (unused, within 48 hours). Refunds are for a whole order. Chargebacks happen anyway and take the credit back.
- **Not mentioned on the pages read:** a link to a shop outside Steam; a player's own API key.
- **EU guidance (the consumer authorities' principles of 21 March 2025, read in law firms' summaries only; guidance, not law):** show the price in real money beside the currency, one currency only, no need to buy more than is wanted, and bought currency that is still unused can be given back within the withdrawal time (14 days). To check with a lawyer before release.

## Decided last (point 3479)

- **Five packs, one rate:** 500, 1,000, 2,000, 4,000 and 10,000 credits for $5, $10, $20, $40 and $100.
- **No key of the player's own:** the AI is used through our server only.
- **The models of v6:** gpt-6-luna writes everything; pictures are GPT Image 2.5 Medium or 2.6 High, nothing else (no Low).
- A lawyer's look at the EU guidance is out of scope: players first.
