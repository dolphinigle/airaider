# The work-point model

Every building has one key number, the work points (WP) it produces: WP = Base WP × Effectiveness. How the two parts fill differs by building kind (D-0492, refining D-0490).

## The concept (designer, D-0492)

- **One number per building:** the WP it produces. The UI shows it first, as a gauge, on the tile and the card; the rest is on hover. A before/after preview shows what a purchase would change.
- **WP = Base WP × Effectiveness.** *Base WP* is what the building has to work with; *Effectiveness* is how well it turns that into output. Some effectiveness is specific (it multiplies only one part, for example one good or one source).
- **Upgrades:** each building has its own upgrade tree (D-0491). Branches raise Base WP, raise Effectiveness, or unlock things; a node says which. The repeatable, gold-only branch raises Effectiveness.

## By kind of building

| Kind | Base WP | Effectiveness | What a worker does |
|---|---|---|---|
| **Production** (gatherers, workshops) | Zero without workers; the workers' work (W) fills it | Most upgrades and mods raise this: the usual way a production building grows | Adds W to Base WP |
| **Prestige** | The workers' work only: zero without workers (D-0666; D-0500's standing base and D-0501's Base-raising kinds are gone) | Its upgrades raise it: tier steps, toggles, a relic, gold levels (every Prestige building alike) | Adds W to Base WP; each worker counts the same wherever they work (D-0665) |
| **Morale** (need buildings) | Goods consumption mostly feeds Base WP directly: what the mercs eat, drink, wear and use each week, by tier, variety and quantity. Supplying Food through the Mess Hall gives Base WP, not Effectiveness. The building keeps its base value unstaffed (D-0490) | Raised by upgrades, but rarely and at a high price: Morale comes mainly from consumption | A worker adds Base WP (designer, correcting D-0490 item 3, which said a worker raised Effectiveness) |

## Rules

1. A Morale building stands for something as soon as it is built; staffing adds to it (D-0490). A Prestige building stands for nothing until someone works there (D-0666).
2. A Morale building's core job is to unlock its need; the goods consumed give the Morale (D-0490, Song of Syx; [base.md](base.md) "Morale: the six needs").
3. The number each rule produces is the engine's, tuned by the balancer (BT-014); the sizes of a Morale worker's addition and of an Effectiveness upgrade on a Morale building are open for it.
4. The refactor kept today's numbers at the default settings (a golden check, E-0161) except the Prestige standing base (E-0162, since removed by D-0666, E-0260); the balancer re-benches (BT-014).
5. Effect lines on Research nodes are made from data: each node says whether it raises Base WP or Effectiveness, by how much, and of what.

## Today's engine (built: D-0499 to D-0502)

One function, `buildingWp(s, name)` in `engine/base/wp.ts`, returns `{ base, eff, wp, work, parts }` for every building, `wp = base × eff`:

- **Base:** the workers' work Σ W × (1 + worker mods) (a production building: zero without workers); a building without a Job stands for 1; a Prestige building has its workers' work only (D-0666: no standing value, no Base-raising kinds).
- **Eff:** (1 + building mods: gold levels, tier steps (+5%, D-0643), running toggles (+25%, the bulk), relic) × the building's Prestige-short efficiency. Prestige dimming scales everything the building makes. A running toggle draws goods worth half what it adds, on the work it adds to (`toggleWork`, D-0800: a production building's work its tiles take, any other the workers' work); the week, the projection and the auto-player read `toggleUnits`.
- **parts:** one line per present worker (a building without a Job: the Standing line), each non-zero mod, and the Prestige-short factor, base first: the tooltip lists them.

Who reads it: `runHomeWork` stores it each week (`base.wp`, `base.output` = `wp`); the Prestige share (`prestigeContributions`: `buildingPerW` × wp + the unique bonus, D-0665, D-0666: no division by places, no part per tier, nothing unstaffed); next week's projection (`projectedPrestigeWp`, with the toggles the stock covers); the Morale service points (`servicePoints`: wp × `servicePerWp`; the goods consumed stay each merc's own item points in `needScore`, because they differ for every merc); `buildingOutput`'s pre-week fallback; the Job board's per-worker preview (`workerWp`); `buildingKey` (tile and card: `base`, `effMult`, `parts`).

Terror (the dreads' buildings) keeps the staffed gate (D-0498). No save compatibility: `base.wp` is new and required.

## Readouts (built: D-0503 to D-0505)

- **Effect lines** (rule 5): `raisesOf(building, node)` in `engine/base/wp.ts` is the one place a node kind says Base or Effectiveness; `REffect.raises` carries it and both UIs print the line: "+15% Food effectiveness · opens 4 dishes", "+2 base Food a merc while meat is in stock", "+5% Prestige effectiveness · opens Lamplight" (a Prestige step: no ◆ by itself, D-0666), "+20% wood effectiveness a level" (gold). Places, rooms, yields and specials raise neither, and say what they do.
- **Card and tile:** a work line under the key Gauge ("4.2 base 3.1 × 1.34"; the parts on hover), plus one note: a Prestige building with nobody working "Nobody works here, so it holds no Prestige: it needs a worker (+1.1 work)" (D-0666; staffed, no note), a Morale building "The goods the mercs use feed its base; a worker adds to it" (a dread's: "Runs only with a worker; ..."). The text UI's building card prints the same `workText` and note.
- **Before and after:** a buy's preview carries the work before and after and names the half that moved ("work 2.4 → 3.1 (effectiveness ×1.15 → ×1.30)"; Research GUI and `show research look`); an assign choice previews the building's work from → to (the Job picker, the text card's "A free worker adds").

## Source

Designer rulings, verbatim, in [D-0492](../decisions/D-0492-one-work-point-model-for-every-building-base-wp-times-effect.md).
