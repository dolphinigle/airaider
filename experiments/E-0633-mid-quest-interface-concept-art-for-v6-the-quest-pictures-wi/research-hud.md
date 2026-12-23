# Research: HUDs of watched battle and expedition screens (for the v6 mid-quest screen)

2026-12-23. Web research for E-0633. Our screen: a quest you watch, not steer. Three mercs stand on the left and foes on the right of a side-view painted stage. The squad walks a route of stops (curio checks, rest camps, fights, the boss, a reward chest). The player has speed (1x/2x/4x), Auto or click-to-advance, pause, skip-to-result, a log, and click-to-read cards.

**How this was gathered, and how sure it is.** The web gives very little text on where HUD elements sit. Game UI Database (gameuidatabase.com) refuses automated fetches (HTTP 403), and most wiki or guide pages describe mechanics, not layout. So the layout columns below mostly come from my knowledge of each game's screens. Web sources back the specific points they are cited for. Positions marked `(~)` are recalled, not confirmed by a source. Every "HUD %" is my estimate for a 16:9 frame in combat: the share of the screen covered by HUD panels and strips, not counting over-sprite bars and floating numbers. Check any game the layout options lean on against a real screenshot or video before copying it.

---

## 1. Games table

| # | Game | Party portraits / HP | Route / progress | Speed / auto / skip | Loot gained mid-run | Damage meter | HUD % | Panels | Notable |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Darkest Dungeon 1** (2016) | Heroes stand on the left, foes on the right. A thin HP bar and stress pips sit right under each sprite. The selected hero's big portrait, stats and skill row fill the bottom-left panel. | The room-and-corridor map sits in the bottom-right panel and swaps with the inventory at one key press [3]. A party icon marks the current square. | None (turn-based). | Inventory grid in the bottom-right panel (shares space with the map). Gold shown there too. | None | **~35-40%**: a big bottom third | Opaque, ornate painted frame | **Torch/light meter across the top of the stage** (light 0-100 sets risk and reward; you can click the meter to dim it [2]). Crits zoom the camera onto attacker and target: a transient full-screen moment. |
| 2 | **Darkest Dungeon 2** (2023) | Combat is still side-view, with HP and stress under the sprites. The bottom panel is slimmer and darker than DD1's. While driving, the heroes show as "roster ribbons" (patch notes mention the "hero roster ribbons" [5]). | A road of forks leading to encounters [4]. Mini-map with node tooltips while driving [5]. A region map opens on demand. | None in combat. The coach drives itself between nodes. | Inventory on the stagecoach UI [5]. Items appear as small icons. | None | ~20-25% in combat (~) | Darker and thinner than DD1, still framed | The **Flame** meter replaces the torch at the top. Relationship icons appear between heroes. DD2 shrank DD1's bottom slab: the closest precedent for our "less panel" goal. |
| 3 | **Loop Hero** (2021) | Hero portrait, HP and stats in an opaque right-hand panel (~25% width), equipment and inventory below it (~). During a fight, a popup window shows the hero on the left and foes on the right, each with an HP bar and an attack-timer bar. | **Day meter and boss meter at the top-left**, the boss meter right under the day meter [6][7]. A loop counter goes up by 1 each time the hero passes camp [8]. | Space pauses (planning mode). Battle and expedition speed are settings. "Retreat" button. | Drops fall into the inventory grid on the right panel. Resources are counted in a top strip. | None | ~40% (right panel plus card hand at the bottom) | Opaque pixel panels | The **boss meter** turns "how close is the big fight" into a filling bar. Our route rail could do the same job. |
| 4 | **Legend of Keepers** (2021) | Side-view turn-based fights. Each figure has HP and **morale** bars, and emptying either for a whole group wins [10]. | The dungeon is one straight line of rooms: 2 monster, 2 trap, 1 spell, the boss room last [10][11]. The adventurers move room to room along it (~ a top rail of room icons). | Speed toggle (~) | Rewards come after each fight [10] | None | ~20% (~) | Framed panels, which one review calls "unpleasant on the eye" [12] | **The closest structural cousin**: a straight row of rooms with the boss last, watched as a group walks it. |
| 5 | **AFK Arena** (2019) | Campaign fights: heroes on the left, foes on the right. **A bottom strip of 5 hero cards**, each with a green HP bar and a yellow energy bar. Tapping a full card fires the ultimate. | Stage number "Chapter-Stage" (~ top). Wave counter. | **Speed x1/x2 (x3 VIP) and Auto in a corner pill, top-right (~)**. Skip on some modes. | Idle chest on the campaign screen fills over time (hub screen [13]). Loot shows after the battle. | **"Stats" button after battle**: damage dealt, taken and healed per hero, as horizontal bars (~). | ~15-20% (portrait phone) | Stylized frames, see-through background | The corner speed/auto pill is the reference for watched mobile battles. |
| 6 | **AFK Journey** (2024) | Arena fight. Hero cards along the bottom with ultimate charge. Abilities are manual or set to auto, and manual aiming slows time [14]. | Stage name at the top (~) | Auto and speed in the top-right corner (~) | After battle | Battle statistics panel (~) | ~12% | Translucent | Slow-motion aiming: a pause-like "beat" the player chooses. |
| 7 | **Epic Seven** (auto) | Side-view, heroes left, foes right. Party portraits with HP along the left or bottom (~). Skill buttons for the active hero at the bottom-right. | Wave counter / stage name top-left (~) | **Auto, speed and pause/menu at the top-right** (pause, autobattle and story log are top-level controls [15]). | **Repeat Battle panel**: a small side panel counts runs done and items earned while you watch (~) | Post-battle only | ~15% | Gradient and see-through, no wood | The repeat-battle "items earned" side panel is a running loot tally, like ours. |
| 8 | **Honkai: Star Rail** (auto) | Party portraits with HP and an ultimate-energy ring at the bottom-right. Skill buttons next to them. | Wave count "1/3" (~ top). **Action-order portrait column down the left edge** (~). | **Top-right cluster: speed (left), Auto (middle), pause (right)** [16][17] | After battle | None | ~12-15% | **No panel backs**: icons and text with soft shadows over the scene | **Weakness icons over each foe** and a toughness/break bar. The boss gets a long top bar with weakness icons. This is our weak/resist answer. |
| 9 | **Arknights** | Top-down lanes. Operator deploy cards in a bottom strip. DP cost meter at the bottom-right. | **Top-centre: enemy count killed/total and life points** (~) | **Top-right: 1x/2x toggle and pause** (~). Pause-deploy is a core habit [19]. | After the stage | None | ~15% | Translucent dark strips | One button cycles the speed (">>" icon). Pausing is a first-class tool. |
| 10 | **Octopath Traveler** | Classic JRPG: party on the right, foes on the left. **Party status as see-through gradient rows in a right-side column** (name, HP/SP, boost pips) (~). | Turn-order strip across the top (~) | None (turn-based) | After battle | None | ~15-20% | **Dark gradient fades, no hard panels** | **Shield count and weakness slots under each foe**: "?" slots fill in as weaknesses are found. The best model for weak/resist shown on the foe. |
| 11 | **Slay the Spire** | Player HP bar right under the sprite. Intent icons above foes. | **Opaque top bar, full width**: name, HP, **gold**, potions, **floor number**, map and deck buttons. Relic row under it. The map is a separate screen. | None | **Gold count in the top bar, always on.** Rewards come after the fight. | None | ~10% top bar, plus the hand when cards are up | Opaque thin bar | A single thin top bar carries all run state. Proof that one ribbon is enough. |
| 12 | **Super Auto Pets** | Two rows of pets facing off. Attack and health badges under each pet. Damage shows as big red numbers [21]. | Turn number, lives (hearts), trophies (wins) at the top-left (~) | Battle plays automatically. Fast-forward (~) | n/a | None | ~5% in battle | Floating badges | All unit state lives in badges on the units: no roster panel at all. |
| 13 | **Teamfight Tactics** | Units have HP and mana bars over them. **Player list with HP down the right side** (~). Clicking a portrait jumps the camera [23]. | **Stage tracker at the top**: an icon per round showing its type (PvE, carousel, PvP) [22][24] | Combat is watched (no speed) | Item orbs drop onto the board. Gold shown next to the shop. | **Live damage chart (toggle)**: per-unit bars for damage dealt, taken or healed during and after combat (~) | ~15% in combat (shop hidden), ~30% with the shop up | Dark translucent | **Round-type icons on a top rail** = our route with stop kinds. **Toggleable live damage meter** = our damage meter. |
| 14 | **The Banner Saga** (travel) | Caravan walks side-view across a painted landscape. No portraits while travelling. | Days travelled shown at the top. The map is separate. | Travel runs by itself. Camp to stop. | **Thin top banner: days, renown, supplies, clansmen, fighters, varl** as small numbers (~) | None | **~5%** while travelling | See-through | **A watched march where the art is ~95% of the screen.** The closest mood to our "squad walks the route". |
| 15 | **Battle Brothers** | Tactical: HP and armour bars over each figure. **Turn-order portraits across the top.** Selected merc's stats and skills in a bottom bar. | World map: the company travels by itself to a click. | **World map: pause / 1x / 2x at the top-centre** (~) | Gold, food, tools, meds, ammo as counters in the top bar (~) | Combat log at the bottom-right (~) | ~12% | Parchment-dark, semi-opaque | Mercenary company, same genre. Its numeric top bar of supplies is a precedent for our loot counters. |
| 16 | **Kingdom Rush** | **Hero portrait with HP at the bottom-left.** Power buttons beside it. | **Top-left: lives, gold, "Wave 3/10"** (~) | Pause top-right. **"Call next wave early" skull button** at the path start (a skip that pays a bonus). | Gold counter top-left, updating live | None | ~8% | Framed, but small | Very small corners and big art. The early-call skull is a diegetic "skip/advance" button. |
| 17 | **Cult of the Lamb** (crusade) | Hearts top-left: red, blue (temporary), black (bursts on loss) [26]. Fervour bar under them. | **Node map of rooms is a separate screen**, with icons per stop kind: sword fight, heart heal, "?" event, skull boss. Red ribbons under some icons mark modifiers [25][26]. | None | Pickups pop up as brief "+N" toasts (~) | None | ~5% | No panels | **Stop-kind icons** (fight/heal/event/boss) plus ribbon modifiers = our route stop icons with prize markers. |
| 18 | **Dungeon Village** (Kairosoft) | Adventurers walk and fight on the town map by themselves. Tiny HP bars over the sprites (~). | Date / season at the top (~) | Game speed in the menu (~) | Money counter at the top | None | ~10% | Pixel windows, opaque | A watched sim: every unit's state sits on the unit itself. |
| 19 | **Idle Champions** | **Formation on the left, monsters coming from the right** [27]. Champion level-up cards in an opaque bottom bar (~25%). | **Area number with progress pips and a kill count per area at the top** (~) | Auto-progress toggle (~) | Gold counter top-left (~) | **DPS number at the top of the screen**: change the formation and it moves a lot [27] | ~30% | Opaque bottom bar | **A live DPS number.** The bottom bar is the "too big" counter-example. |
| 20 | **Hearthstone Battlegrounds** | Combat is fully watched. **Leaderboard of player portraits with HP down the left edge** (~). | Tavern tier and turn (~) | None. Players have long asked for a combat skip [29]. | n/a | None | ~10% | Framed | Players ask for a skip on watched combat [29]. We already have skip-to-result. |
| 21 | **Backpack Battles** | Two backpacks fill the left and right halves. Small character, HP bar, stamina at the top (~). | Round number and lives (~) | Speed-up toggle during combat (~) | Gold shown in the shop | Damage breakdown per item (~) | ~25% (the bags *are* the stage) | See-through | Items glow and pop when they fire: the "ability cut-in" in miniature. |
| 22 | **Vampire Survivors** | Small HP bar under the character | **XP bar across the full top. Timer at the top-centre.** | Pause | **Kill count and gold count at the top-right**, ticking live (~) | Per-weapon damage, after the run (~) | **~5%** | No panels | The minimal loot tally: two tiny counters in a corner. Per-weapon damage is shown after the run, not live. |
| 23 | **Hades** | **HP bar bottom-left**, with death-defiance pips and cast ammo beside it (~). | Room reward icon over the exit doors. Depth shown on the pause screen (~). | None | Currency counters show only when they change, then fade (~) | None | ~5% | No panels | **Boss gets a long named bar.** Doors preview the next stop's prize (our prize marker on route stops). |
| 24 | **Monster Train** | Three floors plus the pyre. Attack and HP badges under every unit. Combat resolves on its own after "end turn". | Ring / battle counter at the top (~). The map is separate. | Combat speed setting and fast-forward (~) | Gold in the top bar (~) | None | ~25% with the hand | Dark translucent | Being out-numbered and out-matched is read straight off the badges on the units. |
| 25 | **Despot's Game** | Watched autobattle: you choose the route, army and formation, then "can't do anything but watch" [30]. HP bars over the units (~). | Map of rooms and events with a floor boss at the end [31]. Food spent per room move [31]. | Speed toggle (~) | Food and money counters (~) | Post-battle (~) | ~10% | Dark translucent | The same "plan, then watch" deal as ours. Reviewers say it lacks engagement once fights start [31]. The watched screen has to stay readable and juicy. |

Not covered: Wildfrost and Inkbound are player-driven turn by turn, with no watched phase, so they add little. ARPGs are skipped, as asked.

---

## 2. Common patterns

1. **Unit state sits on the unit.** Almost every watched game puts HP (and often a second bar or badge) right over or under each figure: DD, Octopath, TFT, Super Auto Pets, Monster Train, Battle Brothers. The roster panel then repeats only what the figure can't show (name, totals, items). On a watched screen the eye follows the sprites, not a side panel.
2. **Controls in one corner, as a small pill cluster.** Speed / auto / pause sit together in the **top-right** in HSR, Epic Seven, AFK and Arknights [15][16]. Speed is one cycling button (">>", "x2"), not three. Skip is the rightmost, or a separate "end" button.
3. **Progress is a thin rail of icons, one per stop, coded by kind.** TFT's stage tracker (round-type icons) [22], Cult of the Lamb's node icons (fight / heal / event / boss, ribbon modifiers) [25], Legend of Keepers' straight room line with the boss last [11], Kingdom Rush's "Wave N/M", Loop Hero's boss meter [6]. Players read "where am I, what's next, where's the boss" at a glance.
4. **Loot is a running counter plus a toast, not a panel.** Gold and kill counters tick in a corner (Vampire Survivors, Kingdom Rush, StS top bar). New pickups pop as "+N" and fade (Cult of the Lamb, Hades). Epic Seven's repeat-battle panel is the richest version: a small list of items earned.
5. **Damage meters are rare live and usually a toggle.** TFT's damage chart and Idle Champions' DPS number are the live ones. AFK, Vampire Survivors and Backpack Battles show damage after the fight. A live meter works when it is a thin bar per unit, scaled to the top dealer, not a table.
6. **Weak/resist is shown on the foe.** Octopath's weakness slots and shield count under each foe, HSR's weakness icons above each foe and on the boss bar. Quest-wide modifiers belong in a small icon row near the route or foe side, not in a separate panel.
7. **Big moments take the screen briefly, then give it back.** DD's crit zoom, HSR and Epic Seven ultimate cut-ins, Hades and HSR boss intros and long boss bars. The steady HUD can stay tiny because the drama is temporary and full-screen.
8. **Good action-first HUDs cover about 5-15%. Big opaque slabs are the outliers.** Banner Saga travel, Vampire Survivors, Hades and Cult of the Lamb cover ~5%. HSR, Kingdom Rush, Battle Brothers and StS cover 8-15%. DD1 (~35-40%), Loop Hero (~40%) and Idle Champions (~30%) are the heavy ones, and DD2 slimmed DD1's slab. The light HUDs use **gradient shades or bare text with shadows** (HSR, Octopath, Vampire Survivors), not framed panels. That matches the designer's taste for thin see-through dark shades over wooden backs.

---

## 3. Four layout options for the mid-quest screen

Shared by all four (taken from patterns 1, 6 and 7, so not repeated below):
- **On the stage:** HP bars over each figure. Status markers in a tiny row on the bar. Damage numbers float up. WEAK and CRIT stamps on hit. Ability cut-ins as a diagonal band with the merc's splash, ~1 s. The boss gets a long named bar at the top-centre after its full-screen intro. Clicking a figure opens its card.
- **Panels:** thin see-through dark shades (black at ~45-60% opacity, soft edges or gradient fades). No wood, no hard frames. Text has a shadow, never rotated, and no fact is hover-only.
- **Coverage below** is my estimate at 1920×1080, counting only the panels (not the over-sprite bars).

### Option A: "Four corners" (HSR / Epic Seven / Kingdom Rush)
- **Top-left:** quest name and place on one line. Under it, the **route rail**: small stop icons (fight / curio / camp / boss / chest), with the squad's face on the current stop, a prize pip on stops that hold one, and "Room 3/8".
- **Top-right:** control pill: speed (one cycling ">> 1x/2x/4x"), Auto/Click toggle, pause, skip-to-result, log. Under it, **loot counters**: gold and item pieces, with lost pieces as a red struck-through number. New loot pops as "+N" toasts.
- **Top-centre:** a small **odds gauge** (a "73%" chip or a tug bar). The foe type's weak/resist and the quest modifiers sit as an icon row right of it.
- **Bottom-left:** three compact merc cards side by side (face, name, HP bar, injury pips, kills, item icon greyed when used). Each card has a **thin damage bar** under it, scaled to the top dealer.
- Coverage ~7%. Borrows from HSR (corner cluster, no backs), Epic Seven (top-right controls), Kingdom Rush (small corners), TFT (damage bars).
- Risk: four corners pull the eye in four directions. The merc cards sit under the squad, which is good, since the squad stands left.

### Option B: "One top ribbon" (Slay the Spire / Banner Saga / Vampire Survivors)
- **One thin gradient band across the top** (~60 px, fading down into the art). Left to right: quest name and place, the **route rail** (with the squad face, prize pips and "3/8"), foe weak/resist and modifier icons, the **odds chip**, **loot counters** (gold, pieces, lost), then the **controls** at the right end.
- **Mercs carry their own info on the stage:** a small nameplate under each merc's feet holds name, HP number, injury pips, kills and item icon. The live **damage meter is a toggle** (a key or button) that drops three bars down from the ribbon, like TFT's chart.
- Nothing at the bottom. The floor of the painting stays clear.
- Coverage ~6-7%. Borrows from StS (one bar holds all run state), Banner Saga (art ~95% while marching), Vampire Survivors (tiny counters), TFT (toggle meter), Super Auto Pets (state on the units).
- Risk: nameplates under the sprites crowd the fight, and the ribbon gets dense. It needs strict icon sizes.

### Option C: "Bottom shade strip" (DD2 slimmed / AFK Arena / Octopath gradient)
- **A ~100 px see-through gradient strip across the bottom** (dark at the bottom edge, clear at the top edge). Left two-thirds: **three merc cards** in squad order (face, name, HP bar, injury pips, a **live damage bar with its number**, kills, item slot). Right third: **loot** (gold, piece icons, lost pieces greyed out) and the **odds gauge**.
- **Top-centre:** a narrow **route rail** with the quest name above it in small type.
- **Top-right:** control pill. **Top-left:** foe weak/resist and modifier icons (the foe side would be top-right, but the controls live there, so this follows Kingdom Rush corner logic).
- Coverage ~11-12%. Borrows from AFK Arena (bottom hero strip), DD2 (bottom panel, slimmed), Octopath (gradient rows), Arknights (dark translucent strip), TFT (damage bars).
- Risk: the most "classic" of the four. The strip covers the floor the figures stand on, so the stage composition must keep feet above ~88% height.

### Option D: "Squad column / foe column" (Octopath side column / TFT damage chart / HSR action column)
- **Left edge:** a tall see-through column, ~240 px wide, of three stacked merc cards beside the squad (face, name, HP, injury pips, kills, item). Each card has a live **damage bar**, so the column doubles as the damage meter, sorted in squad order.
- **Right edge (the foe side):** a slim column with the **foe type's weak/resist icons**, the quest **modifiers** and the **odds gauge**. Information about the foes sits next to the foes.
- **Top-centre:** quest name and **route rail**. **Top-right corner (above the foe column):** controls. **Bottom-right:** loot counters and "+N" toasts.
- Coverage ~10%. Borrows from Octopath (party column), TFT (side player list and damage chart), HSR (action-order column on the left), Hearthstone Battlegrounds (leaderboard on the left).
- Risk: the side columns squeeze the stage's width, and the squad must stand a little in from the left edge. The upside is the clearest "ours on the left, theirs on the right" reading.

### Quick compare

| | A Corners | B Top ribbon | C Bottom strip | D Side columns |
|---|---|---|---|---|
| HUD cover (est.) | ~7% | ~6-7% | ~11-12% | ~10% |
| Stage left clear | middle and floor | everything below the ribbon | everything above the strip | the middle ~75% |
| Merc info | bottom-left cards | nameplates on stage | bottom cards | left column |
| Damage meter | thin bars on cards | toggle drop-down | bars on cards | bars in column |
| Best for | balance | max art | familiarity | left/right reading |

---

## Sources

1. Game UI Database: https://www.gameuidatabase.com/ (refused automated fetches, HTTP 403; open in a browser for screenshots)
2. Darkest Dungeon wiki, Light Meter: https://darkestdungeon.wiki.gg/wiki/Light_Meter
3. GameSkinny, DD review (the map in the bottom-right swaps with the inventory): https://www.gameskinny.com/reviews/shedding-some-light-on-the-darkest-dungeon/
4. PC Gamer, Darkest Dungeon 2 review: https://pcgamer.com/darkest-dungeon-2-review
5. Darkest Dungeon 2 patch notes (stagecoach UI, mini-map, hero roster ribbons): https://darkestdungeon2.wiki.fextralife.com/Patch+Notes
6. Twinfinite, Loop Hero tips (boss meter under the day cycle, top-left): https://twinfinite.net/guides/loop-hero-tips-tricks/
7. PC Gamer, Loop Hero tips: https://pcgamer.com/loop-hero-tips-guide
8. Medium, Game Design Breakdown: Loop Hero (loop counter): https://medium.com/@sacitsivri/game-design-breakdown-loop-hero-4a86d55142b8
9. TechRaptor, Loop Hero beginner's guide: https://techraptor.net/gaming/guides/loop-hero-beginners-guide
10. Softpedia, Legend of Keepers review (HP and morale): https://www.softpedia.com/reviews/games/pc/legend-of-keepers-review-532764.shtml
11. PC Gamer, Legend of Keepers (straight line of rooms, boss last): https://pcgamer.com/i-hate-bards-so-im-having-a-great-time-killing-them-in-this-reverse-dungeon-crawler
12. The Xbox Hub, Legend of Keepers review (UI criticism): https://www.thexboxhub.com/legend-of-keepers-career-of-a-dungeon-manager-review/
13. Ludo.guide, AFK Arena UI: https://www.ludo.guide/guide/afk-arena/understanding-the-user-interface-ui
14. Pocket Gamer, AFK Journey combat guide: https://www.pocketgamer.com/afk-journey/combat-guide
15. GamePress, Epic Seven interface guide (pause, autobattle, story log): https://gamepress.gg/epicseven/node/6821
16. Gamepur, Honkai Star Rail auto battle (top-right buttons): https://www.gamepur.com/guides/honkai-star-rail-how-to-turn-on-auto-battle
17. Pro Game Guides, HSR auto battle explained: https://progameguides.com/honkai-star-rail/honkai-star-rail-auto-battle-explained
18. HSR wiki, Auto-Battle: https://honkai-star-rail.fandom.com/wiki/Auto-Battle
19. LDPlayer, Arknights pause-deploy: https://www.ldplayer.net/blog/arknights-pause-deploy-trick-keymapping.html
20. Super Auto Pets wiki, The Basics: https://superautopets.wiki.gg/wiki/The_Basics
21. itch.io comment on SAP's big red damage numbers: https://itch.io/post/6988001
22. esports.gg, TFT UI tools (round tracker): https://esports.gg/guides/teamfight-tactics/tft-tip-tuesday-how-to-utilize-the-ui-tools
23. Tacticpaper, TFT main play area (clicking opponent portraits): https://pandogera.gitbook.io/tacticpaper/game/gameplay/combat-phase/main-play-area
24. Riot, TFT interface update: https://teamfighttactics.leagueoflegends.com/en-gb/news/game-updates/tft-interface-update/
25. Pro Game Guides, Cult of the Lamb map symbols: https://progameguides.com/cult-of-the-lamb/all-map-symbols-in-cult-of-the-lamb-explained
26. Attack of the Fanboy, Cult of the Lamb map icons: https://attackofthefanboy.com/guides/all-cult-of-the-lamb-map-icons-explained/
27. PC Gamer, Idle Champions (formation left, DPS number at the top): https://www.pcgamer.com/idle-champions-of-the-forgotten-realms-is-the-new-progress-quest
28. Steam store, Idle Champions screenshots: https://store.steampowered.com/app/627690/Idle_Champions_of_the_Forgotten_Realms/
29. Blizzard forums, Battlegrounds combat-skip request: https://us.forums.blizzard.com/en/hearthstone/t/battlegrounds-skip-combat-button-and-skip-animation-option/113631
30. Third Coast Review, Despot's Game preview ("can't do anything but watch"): https://thirdcoastreview.com/2021/10/20/preview-despots-game
31. Super Jump Magazine, Despot's Game review: https://www.superjumpmagazine.com/despots-game-review/
