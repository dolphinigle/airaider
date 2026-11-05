# Training, real levels and skill progression

Accepted refinement [D-0387](../decisions/D-0387-keep-real-level-exp-for-mercs-and-thralls-and-require-docile.md). **Not implemented.** Current full plan [D-0388](../decisions/D-0388-refine-support-limited-hp-levels-independent-skills-and-doci.md) replaces the earlier unit-level-removal/general-course draft. Current game has actor level/XP and generic trainee slots, but not the new roles/trainer pairs/effective-HP model.

## Real and effective unit level

Mercenaries and Thralls retain real unit level and character EXP. Prisoners have no character progression track. Morale supports merc effective level, Terror supports thrall effective level; HP reads **effective level**, wages for wage-paying roles read **real level**. Falling support does not erase real level/EXP. Low support therefore lowers HP without reducing the earned-level wage.

D-0388 proposes effective level = min(real, supported ceiling), using the existing HP curve plus CON modifiers. Retain current support-gated real level-up/EXP banking as the starting recommendation. These exact gate/cap/HP-refresh semantics require plan review; no new numerical curve accepted here. At normal weekly recovery HP must reflect the final support state.

## Independent skill progress

Skills keep trained level, own XP and innate star talent. Talent soft caps make further training dramatically harder. Morale/Terror support merc/thrall skills; prisoners have **no Terror skill ceiling** in this version. D-0388 interprets the latest feedback as leaving skills independent of real/effective unit-level ceilings; learned qualifications use actual trained skill, not gear or a fake character level. Lost support suppresses usable skill but retains learned progress.

Merc/thrall work/quest/training supplies character EXP and relevant skill XP as applicable. Prisoner training grants skill XP only. Item/quest levels remain separate. Earlier removal of character EXP, body-only HP and skill-priced wages is withdrawn, not a pending alternative.

## Trainer-linked WP students

One unified Training menu. Teacher output uses standard WP; one staffed trainer supports **one student, upgraded to two**. A new trainer slot brings associated student capacity; an unstaffed/away coach gives no active teaching. Teachers are working actors as the facility permits, never prisoners. No self/cyclic or simultaneous teacher/student/work/quest/loan activities.

Recommended per-student output derives from teacher WP, expanding throughput with student two. Selected known-skill lesson converts WP to skill XP with talent penalty; working-role students also receive tuned character EXP, prisoners do not. Induction uses required WP. No general special-quality crafting course remains. Exact teaching rates, slots, fees/upgrade prices and facility mapping remain D-0388 proposal/balance details.

## Docile gate and innate RNG

**Only Docile prisoners may receive skill training.** Normal merc/thrall training has no Docile prerequisite. D-0388 recommends Docile be a rolled prisoner-specific disposition, not a trainable personality/body trait; its origin/rarity awaits review. It is an eligibility flag, not a general worker/combat bonus. No course grants it in that proposed model.

Muscular and the broad trainable-body/special-quality system are removed from v5. Training improves existing skills; it cannot add ordinary innate personality/body traits, upgrade talent stars or create a replacement skill set. A Strong + Smithing10 order still requires the right innate candidate, plus Docile if it needs preparation while remaining a prisoner.

## Role flow

Prisoners: sale as-is, Docile skill training then sale, or workforce induction; no loans/competitions/home production. D-0388 proposes induction may process either disposition, adding real unit level1/EXP0 while retaining learned skills; current saved workers retain their existing real level/EXP. Thralls remain cell-limited and Terror-supported, with no free return into prisoner buyer eligibility. Exact induction/capacity details remain for review.

Shared engine forecast/report exposes support, costs, teaching availability, blocked goals and real/effective level differences. Actual result flavor joins the existing weekly AI batch; AI does not grant traits/XP or judge mechanics. No gameplay/prompt/model/test changes in this planning record.
