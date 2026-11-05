# Weekly requests and prisoner orders

Selected request families and accepted directions, saved D-0379 and refined by [D-0385](../decisions/D-0385-make-prisoners-sale-only-and-preparation-trainer-limited-whi.md). **Design selected; implementation pending.** Current detailed plan [D-0386](../decisions/D-0386-refine-skill-based-progression-trainer-workpoints-and-costly.md) supersedes D-0384; its exact curves, unlocks, deadlines and unit-level replacement formulas await review.

## Contracts

| Type | Player supplies | Variants |
|---|---|---|
| Goods order | Named stock goods. | Different goods/bundles; fixed quoted rewards. |
| Mercenary loan | Qualified mercenary's week; returns afterward. | Fixed pay or performance-priced competition. |
| Thrall loan | Qualified workforce thrall's week; returns to its reserved cell. | Fixed pay or performance-priced competition. |
| Relic buyer | Matching relic, permanently transferred. | Fixed-price qualified order or relevant-quality/match-priced offer. |
| Forging commission | Gear material and normal forge fee; client receives qualifying finished gear. | Normal one-roll outcomes; retained unassigned client stock or own-unit assignment/binding. |

Competitions remain personnel-loan variants. **Prisoners cannot take loans, competitions, quests or routine home jobs.** Names/prisoner versus thrall roles are accepted D-0385.

## Prisoner Orders

Exclusively permanent prisoner buyers, commonly requiring multiple weeks of acquisition/preparation. Requirements can combine a trained skill level, an innate trait or special trainable quality. For example, Nature10 + Docile is preparation-driven; Strong + Smithing10 still requires finding innate Strong. These are shape examples, not a finalized catalogue or price table.

Prisoners occupy generous shared holding; thralls occupy individual cells. Prisoners can prepare or induct into the workforce, at which point thrall rules apply. Exact capacities/costs and prisoner Terror rule remain in D-0386 review. Current game still has one captive-worker pool.

## Training and RNG

[Training and skill progression](training.md) holds the accepted principles. No ordinary innate personality/body trait or skill-talent rewrite through training. Special authored qualities are distinct; proposed Muscular does not substitute for innate Strong. Preparation uses standard trainer work points, with one/two students per staffed trainer depending on upgrades.

Person goals use learned skill levels, not an overall character level. Removing unit level/character XP is the accepted refinement direction; exact HP/wage/quest replacements are proposed. Talent steeply soft-caps skill progress; Morale/Terror support skills for mercs/thralls. Prisoner Terror gating remains undecided.

## Acquisition and presentation

Persistent reward preferences live on War Room/quest board and unlock through War Room upgrades. Focus incurs a malus. D-0386 recommends reduced budget on the affected quest, with ticket **leanings** that bias normal generation rather than guarantee a desired trait/skill profile. Specific penalty/odds/filter/unlock details await review. Person filters are not currently implemented; existing targeting only has reward kinds/named goods at WarRoomT2.

Engine owns mechanics, evaluation, training, RNG and payment. AI invents client/motivation/presentation; actual result flavor is required in the existing weekly-report batch, from saved resolved facts. One board batch covers both request areas; no AI judges or per-submission result calls. Numbers/requirements rendered by engine, fallbacks always playable.

## Deadlines, budgets and scope

Random eligible offers and separate Contracts/Prisoner Orders accepted direction. Short bookings occupy one week; preparation orders require longer planning windows. D-0386 retains the initial shared-offer/one-accepted-goal sketches, with exact counts/deadlines still for balancing/review. Before final expiry allow the week's preparation results to be delivered. No mandatory fixed-type slots or automatic doubling of income through two views.

Gold, useful goods and tickets remain rewards, with ticket quality priced separately from request difficulty. Use net preparation/asset/time cost and desired purchases in balancing. Factions/request ties after v5. Hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions rejected. Older D-0373 detailed catalogue remains paused. No request/training refactor shipped yet; events separately and main UI mock after structure review.
