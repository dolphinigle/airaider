# Training and skill progression

Accepted refinement direction [D-0385](../decisions/D-0385-make-prisoners-sale-only-and-preparation-trainer-limited-whi.md). **Not implemented.** Current full refinement [D-0386](../decisions/D-0386-refine-skill-based-progression-trainer-workpoints-and-costly.md) proposes the remaining semantics/numbers and replacements for unit-level dependencies. Current shipped rules still have character level/XP and generic Trainee slots.

## Progression principles

Skills are the development track: trained level, own XP and innate star talent. Direction is to remove unit level/character XP/manual character-level-up action. Existing attributes and innate traits remain. Item/quest levels are separate data, not automatically removed.

Talent stars steeply soft-cap learning; effort past the soft cap becomes dramatically more expensive. Morale supports merc skill ceilings; Terror supports thrall skill ceilings. **Prisoner Terror gating is unresolved:** D-0386 recommends no Terror cap initially so sale candidates can develop, bounded by talent and actual preparation capacity. No exact new support/XP curve accepted yet. Learned XP is retained on support loss; usable trained skill can be suppressed, not deleted.

HP, wages, squad unlocks, injury treatment and quest scaling currently depend on unit level. Their proposed replacements are in D-0386; old formulas are not validation of skills-only balance. No highest-work-skill hidden character-level proxy.

## Trainer-linked students

One unified Training menu. Each trainer's output uses the standard WP system and determines amount trained. A new trainer slot brings associated student capacity; each staffed trainer teaches **one student, upgraded to two**. No active teacher means no usable student capacity. Prisoners are students/preparation candidates, not teaching workers; merc/thrall teachers follow facility eligibility. Exact teacher limits/XP conversion/course WP/fees/upgrade costs are tunable.

D-0386 recommends per-student output from the teacher's WP, so unlocking student two expands throughput rather than merely splitting one fixed pool. Skill drill gives XP to one known skill; preparation courses and induction accumulate required WP. Character XP is not a second reward under the new direction. No person simultaneously teaches/studies/works/quests/takes a loan in different activities.

Buildings provide trainers/capacity; the menu plans their use. Training Ground serves merc teaching, Training Pit captive-role teaching, preparation facilities handle special courses/induction in the current proposal. Exact program/facility mapping, continuation/stop rules and UI remain to review.

## Innate RNG is preserved

Training does not add/remove ordinary innate body/personality traits, reroll talent stars or manufacture a missing rolled skill set. Special trainable qualities belong to a separate authored category. **Muscular** (trainable) versus **Strong** (innate) is the proposed distinction; they do not substitute in order requirements. Exact tag catalogue and any statistical effects are not accepted merely from these examples.

Prisoner preparation tags such as Docile satisfy relevant buyer demand, rather than silently rewriting Persona/Bio or duplicating innate bonuses. Courses apply once, accumulate WP, and do not create a repeatable stack/sale-value loop.

## Role flow and constraints

Prisoners are prepared for permanent sale or inducted into the workforce; no prisoner loans/competitions/home work. Thralls use individual cells and can work/train/take thrall contracts. Mercs can quest/work/train/take merc contracts. Training competes for real weekly time/capacity and normal support; cheap shared holding does not train everyone at once.

Detailed request/learner goals and actual results appear in the shared engine forecast/report, with required flavor batched in the existing end-of-week AI call. Engine owns every WP/XP/trait/result decision. Planned implementation includes CLI and GUI, current-save migration and fast balance after review; no game/prompt/model changes performed for this spec record.
