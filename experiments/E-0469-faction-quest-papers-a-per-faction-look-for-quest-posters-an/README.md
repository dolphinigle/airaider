---
id: E-0469
title: Faction quest papers: a per-faction look for quest posters and side-quest tickets, mocks
date: 2026-12-07
status: done
type: lab
question: Which paper design lets the player see at a glance that a quest poster or side-quest ticket is a faction's request, and which faction's, while plain company work looks plain?
verdict: All three mocked directions (A ribbon and wax seal, B faction paper, C pennant and frame) show a faction request at a glance; A separates the nine best, and the Empire/Horde and Jarldom/Tribes banner colours collide in every direction. Art $0.17 (25 images, 22 on Batch).
decisions: []
commit:
---

## Question

The designer, verbatim (2026-12-07): "spawn an agent to gamify the quest paper. specifically, it should differ per faction behind it, so at a glance player can see if its a faction request or not. same design should be used for side quests. you can use our openai api key to generate images needed, use batch"

A redesign of a screen gets mocks first and the designer picks (2026-12-04 rule). This record holds the audit of the live poster and ticket, a short survey of how other games mark faction work, the art, and a tabbed mock with two or three directions. Nothing is wired into the game here.

## Setup

- **Audit save:** `save.ts` (seed 3, auto-player; the auto-player never builds the Embassy, so from week 12 it stands and every faction sits at favour 700). Week 40's board has two faction cards (Orc Horde, Northern Jarldom). `shot.mjs` (Playwright on a scratch Vite, port 5189 with AI off and `/ai/` aborted; 5199 was taken by folder 4) shoots the board, each poster and the side-quest strip to `raw/shots/`. The location art link was left out: its 28 GB folder ran out of file watchers.
- **Image reads:** `ask.mjs` sends one question with the images inline to Haiku (`claude -p --model haiku`, no tools, run outside the repo; the lean call of tools/particles-read.mjs). Opus never looked at an image.
- **Art:** `gen.mjs`, gpt-image-2.5-sunburst at quality medium. Cut-outs use the API's transparent background on 3x3 or 2x2 sheets, cut on alpha by E-0384's `cut-alpha.py`. Paper stocks are opaque single images, portrait 1024x1536 for posters and landscape 1536x1024 for tickets. Three direct trials settled the prompts (`seals-1` sheet, `paper-kingdom`, `ticket-horde`); the other 22 jobs ran as one Batch API run (half price). Prompts are in `prompts/`. The faction colours and marks come from `v5/src/engine/data/factions.ts` (`banner`, `mark`). Each paper stock is the faction's `form` as an object: the Kingdom's sealed decree on vellum, the Empire's scroll, the Isles' sailcloth, the Tribes' hide, the Bazaar's note, the Woods' leaf, the Throne's ledger, the Horde's rough paper and the Jarldom's birch board. The company's own work is a plain parchment notice.

## Audit (Haiku reads of raw/shots)

- **Poster:** one parchment card for every quest, with the same frame, art window, seal and layout. A faction poster adds an 8 px two-colour band at the top, a small grey line under the title ("Orc Horde · brought by …") and a green favour chip in the reward row. Haiku: "Half-second glance: probably not reliably … The difference is visible only when you look at the text." It also could not tell which faction without reading the small text, and it did not notice the 8 px band.
- **Side-quest ticket:** the same parchment colour and type as the poster, with no art. The client is in italics ("a travelling tinker"), and a dark tag pill names the kind (Supply). Nothing marks a faction, even on a faction's offer.

## Survey: how games mark faction work on a board

- **Battle Brothers:** each noble house has a heraldic banner, and its contracts, its towns and its map parties all carry that crest. You read the house from the crest before any text.
- **Destiny 2 bounties:** every vendor's bounties are the same card shape with the vendor's faction icon and colour (Zavala's Vanguard, Shaxx's Crucible, Banshee). It is one card system, tinted and stamped per issuer.
- **Final Fantasy XIV hunt bills:** each Grand Company's bills carry its colour and crest (Maelstrom red, Twin Adder yellow, Immortal Flames black). Clan Hunt bills are plain.
- **World of Warcraft:** world quests and emissary quests show the faction's emblem on the map pin and the quest tracker. Plain quests have the plain "!".
- **Assassin's Creed Odyssey:** conquest work for Athens is blue and for Sparta red, on the map, the board and the banners. Mercenary contracts are neutral.
- **Mount & Blade II Bannerlord:** quest givers belong to clans, and each clan's banner is shown on the quest and on the giver.

The common pattern is one card or paper system, with the issuer's crest stamped on it and its colour carried by a large surface (a band, the paper or a banner). Plain or neutral work keeps the base look with no crest.

## Result

**Art:** 25 images, all status 200. **$0.17 in all** (`cost.json`): three direct trials cost $0.038, and the Batch run of 22 jobs cost $0.132 (half price; it took 44 minutes).
- `seals-2` (9 wax seals), `crests-1` (9 shields), `pennants-1` (9 hanging pennants), `props-1` (tack, nail, blank seal, tape). These are transparent 3x3 or 2x2 sheets, cut to 256 px by E-0384's `cut-alpha.py`. The Isles and Woods crests touched across their row line, so `cut-grid.py` re-cut those two by plain cells.
- `paper-<id>` (10 portrait stocks) and `ticket-<id>` (10 landscape stocks). Some sheets came on a near-white or cream surround (ticket-plain, -empire, -tribes, -isles and paper-plain). `mock-art.py` clears the grey-white pixels joined to the edge and trims.
- The downsized copies the mock uses are in `samples/img/` (1 MB). The full-size PNGs are in `raw/` (airaider-data). They are not in the assets repo yet; they go there when the designer picks a direction.

**Haiku reads (ask.mjs):**
- **Seals trial (`seals-1`):** the three grey waxes (Jarldom slate, Tribes grey, Horde iron) were too alike. `seals-2` makes Jarldom bluer, Tribes warmer and Horde dark charcoal, and its tusk point up. On `seals-2`, all nine read and match. The Empire lantern and the Horde tusk are the weakest at 56 px. Confusable pairs at 56 px: Empire/Horde (dark and red) and Throne/Horde.
- **Crests and pennants:** all nine match, with no text and no stray pieces after the re-cut. The weakest pair is Throne/Horde (dark with a warm accent). The Woods' white field is pale on cream.
- **Papers:** all 20 are text-free, flat and front-on, and their middles are calm enough for small dark text. The Throne ledger's ruled lines and the Horde paper's creases are the busiest (Haiku: "may slightly disturb small text"). In a transcription of the three faction posters in direction B, Haiku read every word on the papers (no [?]).
- **The mock, by direction:** in A (wax seal), B (faction paper) and C (pennant and frame), Haiku tells the plain card from the faction cards at a glance and tells the three shown factions apart by colour and emblem. In the all-nine view, Haiku ranked **A best** at separating the nine (a full-width colour ribbon) and **C worst** (thin frames, small crests; the Woods' pale frame is close to plain). In every direction, **Eastern Empire vs Orc Horde** (crimson #8e2a2a vs red #8f2b22) and **Northern Jarldom vs Wolfkin Tribes** (slate #4a5560 vs grey #6b6f72) are the confusable pairs. The colours come from the factions' banners in `factions.ts`, not from the art.
- One mock bug was found and fixed on the way: a doubled `style` attribute dropped direction B's faction paper on the posters.

**The mock:** https://claude.ai/artifact/WxLpGhGrdb3pEfprhAKZr5 (tabs A, B, C and "All nine factions"; source `mock.html`, art `samples/img/`).

## Verdict

All three directions make a faction request readable at a glance, where the live poster's 8 px band and grey line did not. Direction A (the ribbon and wax seal on the one parchment) separates the nine factions best and changes the least. Direction B (each faction's own paper stock) gives the most character and ties to each faction's `form`, but each sheet carries a texture behind the text. Direction C (pennant and frame) is the weakest at telling the nine apart. Two pairs of banner colours collide whichever direction is picked: Empire/Horde and Jarldom/Tribes. Draft mocks: nothing is wired into the game.

## Next

The designer picks a direction (or a mix, e.g. A's ribbon and seal on B's papers) and rules on the two colliding banner pairs. Claude's suggestion: move the Horde to iron black with a red tusk, and the Tribes to a warm brown-grey. Then the pick is built into Board.tsx and Fetch.tsx (`q.faction`, the offers' `dealt`), and its art goes into the assets repo.
