# Weekly requests and prisoner orders

Selected request families and accepted directions, saved D-0379 and refined by [D-0387](../decisions/D-0387-keep-real-level-exp-for-mercs-and-thralls-and-require-docile.md). **Design selected; implementation pending.** Current detailed plan [D-0388](../decisions/D-0388-refine-support-limited-hp-levels-independent-skills-and-doci.md) supersedes D-0388; its exact curves, unlocks, deadlines and real/effective-level and Docile-origin rules await review.

## Contracts

| Type | Player supplies | Variants |
|---|---|---|
| Goods order | Named stock goods. | Different goods/bundles; fixed quoted rewards. |
| Mercenary loan | Qualified mercenary's week; returns afterward. | Fixed pay or performance-priced competition. |
| Thrall loan | Qualified workforce thrall's week; returns to its reserved cell. | Fixed pay or performance-priced competition. |
| Relic buyer | Matching relic, permanently transferred. | Fixed-price qualified order or relevant-quality/match-priced offer. |
| Forging commission | Gear material and normal forge fee; client receives qualifying finished gear. | Normal one-roll outcomes; retained unassigned client stock or own-unit assignment/binding. |

Competitions remain personnel-loan variants. **Prisoners cannot take loans, competitions, quests or routine home jobs.** Names/prisoner versus thrall roles are accepted D-0387.

## Prisoner Orders

Exclusively permanent prisoner buyers, commonly requiring multiple weeks of acquisition/preparation. Requirements can combine learned skill levels and innate identity/traits. Only Docile prisoners can skill-train; D-0388 recommends that gate is itself a rolled prisoner disposition. Strong + Smithing10 still requires finding innate Strong and a candidate eligible to prepare when needed. These are shape examples, not a finalized catalogue or price table.

Prisoners occupy generous shared holding; thralls occupy individual cells. Prisoners can prepare or induct into the workforce, at which point thrall rules apply. Prisoners have no Terror skill ceiling; exact capacities/costs and Docile origin remain in D-0388 review. Current game still has one captive-worker pool.

## Training and RNG

[Training and skill progression](training.md) records the selected real/effective-level and trainer rules. Preparation uses teacher WP with one/two students per staffed trainer. Prisoners need Docile for lessons and receive skill XP only; mercs/thralls retain character EXP and normal skill training. No ordinary innate body/personality/talent rewrite. Muscular/general trainable-quality courses removed.

Person goals use learned skill levels. D-0388 proposes skills independent of unit level, with talent soft caps and Morale/Terror support for working units. Merc/thrall real level is primarily HP progression: current support sets effective level/HP, earned real level sets wages. Prisoners have no real unit-level track. No new rules implemented yet.

## Acquisition and presentation

Persistent reward preferences live on War Room/quest board and unlock through War Room upgrades. Focus incurs a malus. D-0388 recommends reduced budget on the affected quest, with ticket **leanings** that bias normal generation rather than guarantee a desired trait/skill profile. Specific penalty/odds/filter/unlock details await review. Person filters are not currently implemented; existing targeting only has reward kinds/named goods at WarRoomT2.

Engine owns mechanics, evaluation, training, RNG and payment. AI invents client/motivation/presentation; actual result flavor is required in the existing weekly-report batch, from saved resolved facts. One board batch covers both request areas; no AI judges or per-submission result calls. Numbers/requirements rendered by engine, fallbacks always playable.

## Deadlines, budgets and scope

Random eligible offers and separate Contracts/Prisoner Orders accepted direction. Short bookings occupy one week; preparation orders require longer planning windows. D-0388 retains the initial shared-offer/one-accepted-goal sketches, with exact counts/deadlines still for balancing/review. Before final expiry allow the week's preparation results to be delivered. No mandatory fixed-type slots or automatic doubling of income through two views.

Gold, useful goods and tickets remain rewards, with ticket quality priced separately from request difficulty. Use net preparation/asset/time cost and desired purchases in balancing. Factions/request ties after v5. Hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions rejected. Older D-0373 detailed catalogue remains paused. No request/training refactor shipped yet; events separately and main UI mock after structure review.
