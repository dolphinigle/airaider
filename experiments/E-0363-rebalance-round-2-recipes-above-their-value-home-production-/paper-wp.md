## 1. X per tier (WP a week per unit on one item, alone in its need; units = X / value)

| tier | X merc (Q x itemWp) | X thrall (x dreadFactor) | Morale points (merc / thrall) | points per WP | units a week of a good worth the frame |
|---|---|---|---|---|---|
| T1 | 0.15 | 0.3 | 1 / 2 | 6.67 | 0.15 |
| T2 | 0.225 | 0.45 | 2 / 4 | 8.89 | 0.112 |
| T3 | 0.525 | 1.05 | 3 / 6 | 5.71 | 0.131 |
| T4 | 1.05 | 2.1 | 4 / 8 | 3.81 | 0.131 |

Every row of a tier draws X / value of its good, so every option of a tier costs the same WP (durables at P.base.durableRate of it). Rows by need:

| need | tier | rows (good: units a week per unit alone) | full basket of the need to this tier (WP a week, points) |
|---|---|---|---|
| Food | T1 | vegetables 0.15 | 0.15 WP, 1 pts |
| Food | T2 | fish 0.112 · fruit 0.112 · mushrooms 0.112 | 0.206 WP, 7 pts |
| Food | T3 | meal 0.131 · bread 0.131 · cheese 0.131 | 0.343 WP, 16 pts |
| Food | T4 | sweets 0.131 · feast 0.131 · roast 0.131 | 0.555 WP, 28 pts |
| Drink | T1 | water 0.15 | 0.15 WP, 1 pts |
| Drink | T2 | milk 0.112 · juice 0.112 · woodenware 0.112 | 0.206 WP, 7 pts |
| Drink | T3 | beer 0.131 · wine 0.131 · tea 0.131 | 0.343 WP, 16 pts |
| Drink | T4 | liqueur 0.131 · glassware 0.263 · frost essence 0.131 | 0.555 WP, 28 pts |
| Hygiene | T1 | wood 0.15 | 0.15 WP, 1 pts |
| Hygiene | T2 | soap 0.112 · coal 0.112 · oil 0.112 | 0.206 WP, 7 pts |
| Hygiene | T3 | wool 0.131 · salt 0.131 · pottery 0.131 | 0.343 WP, 16 pts |
| Hygiene | T4 | fire essence 0.131 · dye 0.131 · fragrance 0.131 | 0.555 WP, 28 pts |
| Clothing | T1 | linen 0.15 | 0.15 WP, 1 pts |
| Clothing | T2 | basic clothes 0.112 · boots 0.112 · leather 0.112 | 0.206 WP, 7 pts |
| Clothing | T3 | belts and clasps 0.131 · cloak 0.131 · gloves 0.131 | 0.343 WP, 16 pts |
| Clothing | T4 | fine clothes 0.131 · jewelry 0.131 · fine boots 0.131 | 0.555 WP, 28 pts |
| Medicine | T1 | herbs 0.15 | 0.15 WP, 1 pts |
| Medicine | T2 | bandages 0.112 · salve 0.112 · planks 0.112 | 0.206 WP, 7 pts |
| Medicine | T3 | potion 0.131 · iron tools 0.131 · spirits 0.131 | 0.343 WP, 16 pts |
| Medicine | T4 | medicines 0.131 · spirit essence 0.131 · steel tools 0.263 | 0.555 WP, 28 pts |
| Entertainment | T1 | Common Room (no goods) | 0 WP, 1 pts |
| Entertainment | T2 | Den (no goods) · games 0.112 | 0.225 WP, 5 pts |
| Entertainment | T3 | Brawling Cage (no goods) · parchment 0.131 | 0.375 WP, 11 pts |
| Entertainment | T4 | Theatre (no goods) · lightning essence 0.131 · ink 0.131 | 0.713 WP, 23 pts |
| Keep | T1 | vegetables 0.3 · herbs 0.3 · linen 0.3 | 0.3 WP, 6 pts |
| Keep | T2 | gruel 0.225 · basic clothes 0.225 · soap 0.225 · bandages 0.225 | 0.386 WP, 22 pts |
| Keep | T3 | bread 0.263 · juice 0.525 · boots 0.525 · woodenware 0.525 · wood 1.05 | 0.663 WP, 52 pts |
| Keep | T4 | meal 0.525 · cloak 0.525 · cheese 0.525 · potion 0.525 · beer 0.525 · games 1.05 | 1.142 WP, 100 pts |
| Discipline | T1 | wood 0.3 · water 0.3 | 0.3 WP, 4 pts |
| Discipline | T2 | rope 0.225 · leather 0.225 · stone 0.225 | 0.39 WP, 16 pts |
| Discipline | T3 | meat 0.263 · iron tools 0.263 · practice weapons 0.263 · cages 0.263 | 0.683 WP, 40 pts |
| Discipline | T4 | dark essence 0.263 · steel tools 0.525 · beasts 0.263 · roast 0.263 | 1.119 WP, 72 pts |

## 2. Production Effectiveness by building tier (sources available to that tier, cumulative)

Sources: tier steps +5% each (T2-T4), each running output toggle +25% (draws half its extra output in goods), a building relic up to +15%, output boosts +5% a copy (gold, endless). Budget (proposed): +30% a tier past the first from steps and toggles (T2 30%, T3 60%, T4 90%), the relic and boosts on top.

| building | T2: steps + toggles | T3 | T4 | off the budget |
|---|---|---|---|---|
| Farm | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Pasture | 30% (1 toggle) | 35% (1 toggle) | 90% (3 toggles) | T3 35 vs 60 |
| Hunter's Lodge | 30% (1 toggle) | 85% (3 toggles) | 90% (3 toggles) | T3 85 vs 60 |
| Work Yard | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Mine | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Workshop | 5% (0 toggles) | 60% (2 toggles) | 90% (3 toggles) | T2 5 vs 30 |
| Tailor | 5% (0 toggles) | 60% (2 toggles) | 90% (3 toggles) | T2 5 vs 30 |
| Smithy | 5% (0 toggles) | 35% (1 toggle) | 90% (3 toggles) | T2 5 vs 30; T3 35 vs 60 |
| Alchemy Lab | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Kitchen | 30% (1 toggle) | 60% (2 toggles) | 90% (3 toggles) | - |
| Shrine | 5% (0 toggles) | 10% (0 toggles) | 15% (0 toggles) | T2 5 vs 30; T3 10 vs 60; T4 15 vs 90 |
| Laboratory | 5% (0 toggles) | 10% (0 toggles) | 15% (0 toggles) | T2 5 vs 30; T3 10 vs 60; T4 15 vs 90 |

## 3. Other systems in WP a week (1 WP = P.base.wpToGold = 10 gold)

| what | tier 1 | tier 2 | tier 3 | tier 4 |
|---|---|---|---|---|
| a worker's work (skill 1 / 5 / 9 / 14) | 1 | 2.4 | 3.8 | 5.55 |
| first bought tile (gold; weeks of that tile at 1 WP a week) | 25 (2.5 wk) | 80 (8 wk) | 200 (20 wk) | 400 (40 wk) |
| a yield node (Prestige / gold; weeks of one tile) | - | 2 / 60 + 1.5 WP (7.5 wk) | 4 / 200 + 6 WP (26 wk) | 6 / 600 + 18 WP (78 wk) |
| a tier step (Prestige; T2-T4) | - | 3 | 6 | 10 |

Quest pay per merc-week in WP (budget = size x difficulty x W(level) x level and star terms; per merc: difficulty x W): easy 2.5 W, medium 4.5 W, hard 7.5 W, nightmare 11 W, against 1 W for the same merc at home; the auto-player counts 0.7 of it as gold. The Market sells goods at 2 x value (2 WP of gold a WP of goods); Supply buyers pay 1.5 x, at most 1.9 x.
