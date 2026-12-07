---
id: E-0469
title: Faction quest papers: a per-faction look for quest posters and side-quest tickets, mocks
date: 2026-12-07
status: running
type: lab
question: Which paper design lets the player see at a glance that a quest poster or side-quest ticket is a faction's request, and which faction's, while plain company work looks plain?
verdict:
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

(filled when the batch is back)

## Verdict

## Next
