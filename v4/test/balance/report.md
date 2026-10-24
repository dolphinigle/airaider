# Balance pass (step 5 prep, 2026-10-25)

Working numbers only; designer numbers are proposals (P1-P6). Tools: test/balance/run.ts (campaign tally), quests.ts (quest bench), fights.ts, out/ (results).

`

d build pass (build gives the existing >500 kB chunk warning). Tests: 155 of 156 pass. The one failure is in `test/playtest.test.ts:27` (a pack-builder check that expects to find a Fodder template). It's engine code, which the other agent has been editing (`src/engine/data/foes.ts`, `params.ts`, `fight/turns.ts`), and I didn't touch it.

**What I played:** weeks 1–3 of a campaign in full by clicking at 1440×900, seed 77, AI text on. That covered 3 quests won, 3 checks, 4 level ups including a Lv 3 skill pick, a recruit hire, Prestige II, a forged kit and the Tavern. Then the start of week 4 at 1280×720, and a skirmish boss fight to see Death's Door. No page errors. The three poses work: I caught mid-animation frames of attackers in the attack pose and targets in the hurt pose (`ux-11-anim-01/02`, `ux-72-pose-01..04`). The servers are stopped (killed by port).

**Where a first-time player would get stuck, now fixed:**
- **Tooltips never showed on units in a fight.** The status chips, HP bars and stress pips under each unit had tooltips, but the panel under the sprite ignored the mouse, so none appeared. That was a bug and it's fixed.
- **Tooltips everywhere:** a new `tips.tsx` shows every tooltip at once in a readable style, instead of the browser's small, slow one. A new `glossary.ts` gives a plain meaning for every status, foe mod, trait, injury and family, plus stress, Death's Door, stars, Prestige, tickets, XP and ranks. Its numbers are read from `params.ts`, so they stay right when engine numbers change.
- **Ability text in words** instead of the CLI shorthand ("r1-4→foe r1-4 · 60% Phys"), with a Darkest Dungeon-style row of rank dots. Shield amounts were never shown on screen before; they are now.
- **Town:** the fixed hint is now a clickable to-do list built from the game state (level ups waiting, tickets, Prestige ready, stressed mercs). Buildings with something to do glow and carry a "!".
- **Embark:** each rank slot shows which ranks the merc can attack from, and warns in red if it can't attack from that slot.
- **Forge:** I bought a material for 41 gold and then couldn't afford the 56-gold forge fee. The material reveal now states the forge fee up front, next to your gold.
- **Level-up reveal:** says when a new ability went to "known" rather than equipped, and where to swap it in.
- **Numbers on screen:**
  - Foe attack damage reads "~7 dmg" instead of "6.9".
  - Checks read "3 heads of 7 needed".
  - The road's "you are here" marker is a ▼ instead of a 🚩. The 🚩 was clipped and was the same icon as a Warfare check.
  - Quest cards have tooltips on every part, and check stops get a blue ring.
- **Readability:** small, faint info text raised to 12–12.5 px. Nothing is clipped at 1280×720.

**Left open:**
- **Engine numbers (other agent):** a perfect 7/7 heads crit with Smite did 3 damage, which feels flat.
- **Data question:** Smite is a Holy ability but deals Physical damage.
- **AI text:** one recruit's text said "woman" while its image description said "man".
- **Minor:** the Forge's "!" lights even when you can't afford to forge.

Write-up: `/home/irvan/airaider/v4/test/ux-review.md`. Screenshots: `/home/irvan/airaider/v4/test/screens/ux-*.png`.
