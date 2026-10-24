# GUI review as a first-time player (2026-10-25)

Played the campaign by clicking at 1440×900 in playwright, AI text on, seed 77: weeks 1–3 in full (3 quests won, 2 checks passed and 1 failed, 4 level ups with a Lv 3 skill pick, a recruit pulled and hired, Prestige II raised, a material pulled, bought and forged, a Tavern visit), the start of week 4 at 1280×720, then a Lv 2 skirmish boss fight for Death's Door. Screens: `test/screens/ux-*.png`. No page errors. Remit: `src/web` only.

## What a first-time player stumbles on (before the fixes)

**Where to click next**
- Town hint was the same fixed sentence every week ("book the Infirmary or Tavern…" in week 1, when nobody needs either) (ux-02-first-town). The shop phase hint listed verbs, not the things waiting: 3 level ups and a recruit ticket after the first quest (ux-20-shop-town).
- Only the Notice Board beckoned; the Training Hall with 3 level ups ready looked like every other sign (ux-20-shop-town). Raising Prestige once its deed is done had no cue at all (the banner is clickable, nothing says so) (ux-37-w2-shop).
- Embark: nothing told which rank each merc fits. Zelra's attacks work only from ranks 3–4, Orven's from 1–2; the player has to open each merc sheet to find out (ux-05-embark-full).
- Forge trap: a material ticket reveal asks you to buy the material (41 gold) without saying the Forge then wants 56 more; I bought it and couldn't forge (ux-41-material-pull, ux-43-forge-anvil). With a ticket in hand the anvil said "Buy a material", not "pull your ticket" (ux-40-forge).
- New abilities from a level up go to "known" when 4 are already equipped; the reveal didn't say so, so the player never learns to swap them in (ux-60-levelup-pick).
- The reckoning shows "⬆ Level up ready" and a ticket but not where they're used (ux-19-reckoning).

**Numbers without meaning**
- Ability text was the CLI's shorthand: "r1-4→foe r1-4 · 60% Phys", "Riposte 1t 60% (self)", "Str", "cd 2" (ux-09-ability-hover, ux-22b-levelup-reveal, ux-29-merc-sheet).
- Foe intents showed raw floats: "Gaze of Doubt → Throk · 6.9" (ux-69-deaths-door).
- Check result "7 / 5" (ux-15-check-verdict); coins count not shown.
- Shield-giving abilities (Bracing Painkiller) showed no shield number anywhere: the engine's `preview.shield` was never drawn.
- Quest card gold, stars, length, expiry, family weak/resist, check nodes: no explanation; check nodes looked like any emoji (🚩 Warfare, 🗣 Persuasion) (ux-03-board).
- Tooltips were the browser's (slow, tiny) and said only names: "Stress 0/100", "Ward 1", "Gold", "Tickets held". Foe mods ("Sealed"), traits ("Craven"), injuries in fights had none.
- **Bug:** every tooltip on a unit's plate (status chips, injury chip, HP bar, stress) never showed: the plate has `pointer-events: none`.

**Readability**
- The road's "you are here" marker was a 🚩, the same icon as a Warfare check, and clipped under the top bar (ux-13-road-2).
- Small low-contrast text: ability lines in the merc sheet and skill picks (11 px, muted), banner deeds on red cloth, foe mods.
- 1280×720: nothing clipped after the fixes (ux-720-town, ux-720-board, ux-720-embark, ux-720-road, ux-720-fight, ux-720-fight-tip). The roster card's rank dots first overflowed at 720 (moved onto the portrait).
- No rotated text anywhere.

**Feel**
- Fights read well: lunge, hit flash and shake, floaters, coin row, CRIT, round banner. **The three poses work**: attacker in the attack pose during the lunge, target in the hurt pose during the shake (ux-11-anim-01/02 Yorin crits Marked Blades, then Marked Blades hits Yorin; ux-72-pose-01…04 Mira strikes the Bandit Warden, who flinches behind his shield).
- Reveals (level up, gacha pull, forge, Prestige, dawn) are the strongest moments. The pull reveal waiting for AI text showed only "✍ …" for up to 9 s (ux-26b-pull).

## Fixed (src/web)

- **Tooltip layer** (`tips.tsx`, mounted in App): every `title` in the GUI now shows at once as a readable styled tip (14 px, bold first line); tips that only repeat their button's label are skipped. Plate bars, chips, foe mods, intents and the gun take the pointer so their tips show (clicks still reach the unit).
- **Glossary** (`glossary.ts`): one plain line per status (statuses.md), foe mod (FOE_MODS text), trait, injury, family, and the core terms: stress, Death's Door, injuries, HP carry, merc stars, quest stars, Prestige, tickets, gold, squad size, coins, XP, ranks. Numbers in them are read from `params.ts`, not copied.
- **Ability text in words** everywhere (fight tip, merc sheet, level reveal, skill picks): "from rank 1–4 → foe ranks 1–4 · 60% power per head, Physical · Riposte 1 turn…". The fight tip adds a Darkest Dungeon-style reach row (own ranks gold, foe ranks red, ally green) and draws `preview.shield`; the target card and picker draw it too; land chances read "90% to land on X".
- **Fight**: status chips say what they do and what their number means (copies / turns / total left); the target card lists each status with its effect, Death's Door ("the next hit is another injury") and injuries n/3; foe cards show the family's weakness; traits, stats and stress in the merc card have tips; cooldown and uses badges explain themselves; the ability rank dots run 4→1 like the field and ring the merc's current rank; intents show "~7 dmg" with a tip (before Block, Defense, cap); the boss gun explains the crew rule; the idle hint teaches "hover anything".
- **Town "what now"**: the hint is a numbered, clickable to-do list built from the state (week: stressed or injured mercs → Tavern / Infirmary, then the board; shop: level ups, tickets, materials, Prestige ready, then Merchant and Leave town). Every building with something to do beckons and wears a gold "!"; the Prestige banner glows when it can be raised. Signs have their building blurb as a tip (ux-44-shop-town-fixed, ux-48-week3-town).
- **Board**: check nodes get a blue ring; every node, star, length, expiry, gold, family and ticket chip has a tip (ux-49b-board-node-tip).
- **Embark**: each rank slot shows the merc's attack ranks and warns "no attack from rank N" in red; roster cards carry the same dots on the portrait (ux-50-embark-rankfit, ux-50b-embark-roster).
- **Road**: a gold ▼ marks the current node (no 🚩 clash, not clipped) (ux-55-road-flag); node tips name their gold and ticket.
- **Check**: "10 coins · needs 7 heads · 17% to pass" and "3 heads of 7 needed" (ux-56-check-w3).
- **Reckoning**: "Next, in town: ⬆ level ups at the Training Hall · 🎟 … at the Recruiting Hall · ⛓ … at the Forge" (ux-57b-w3-reckoning).
- **Shop**: the material reveal states the forge fee and your gold; the recruit reveal says a hire joins at once; the pull wait says "The recruit steps in… (AI text on its way)"; the cold anvil points at your ticket or waiting material; the Merchant says hiring / buying / forging cost extra; the level reveal marks each new ability "equipped" or "known: swap it in at the Barracks"; level-up stat coins explained.
- **Top bar**: gold, tickets, squad size, Prestige and speed have real tips (ux-45-tip-gold, ux-46-tip-stress).
- **Readability**: small info text raised to 12–12.5 px with brighter ink (merc sheet ability lines, skill picks, banner deeds, foe mods, roster badges).

## Left open (outside src/web or a design call)

- **Feel (engine numbers, for the balance pass):** Smite flipped 7/7 heads, crit, for 3 damage vs Bandits (ux-11-anim-01): a perfect flip that does almost nothing feels bad. Damage ranges like 0–3 / 0–11 make most hits read small.
- Holy's Smite deals Physical; a first-timer expects Holy damage (data question).
- AI text: a recruit reads "Dragonkin Woman" while its image line says "man" (ux-26c-pull-reveal); check lines sometimes start with their own emoji (ux-15-check-verdict).
- ~~The forge's "!" lights whenever a material exists, even when the forge fee isn't affordable.~~ Fixed in the fit-together check: it lights only for a ticket to pull, a material you can buy, or a forge fee you have; otherwise the to-do says how much to save.
- The check moment's coin count comes from skill and stats; the GUI doesn't break it down (the engine gives the total only).
- The Training Hall's Lv 3 pick cards don't show rank fit against the merc's current ranks (a caster offered rank 1–2 skills can't tell at a glance).

## Fit-together check after the balance pass (2026-10-25)

One GUI campaign played by clicking (weeks 1–4: a wipe, the short-handed recovery through the Merchant's free ticket, a won quest, two level ups). No page errors. Fixed in src/web: embark rank fit read a support card's own ranks instead of its rider attack's (`rider.atkFrom`), so a merc with no attack at rank 1 read "attacks from here"; a long roster (dead mercs included) widened the page past the viewport and pushed Menu and Leave town off screen; the fight's top bar showed the next node while the ended fight played; "carry to the next node" showed when the quest was over; the reckoning's Tavern hint showed after any loss (now: a stressed survivor) and its ticket hints missed held tickets; the town gave no hint when too few mercs can go (week: take the week off and hire; shop: the Merchant beckons).
