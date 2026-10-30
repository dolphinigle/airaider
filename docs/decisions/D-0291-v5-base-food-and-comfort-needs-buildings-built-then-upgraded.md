---
id: D-0291
title: v5 base: food and comfort needs, buildings built then upgraded and slotted
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0025, E-0026]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-30), distilling RimWorld into turns: "whats its core loop is? Generate food, then generate happiness stuffs. So one of the earliest buildings to unlock is a food production buidling, maybe a Farm. The game starts with a core need of every merc: Food and comfort. Comfort requirement will increase as time go, and can be fulfilled in many ways like in rimworld. The early core game loop is like: Alternate between \"resource gathering weeks\" (eg assign merc to farm, construction site, and woodcutters for example), and going on quests. Base building key concepts i think: You can either create a new building (eg farm), or \"upgrade\" existing. for example, say you build a farm. you can then lcick on the farm and it shows the Farm itself. you can upgrade it, you can assign relics / captives to it, etc, all enhances its effect of producing food."

Then (2026-10-30), on the goal: "rimworld thing is key threats from outside. Ours is like Song of Syx, not specifically key threat from outside but trying to grow and trying to grow gets harder progressively. so for example, comfort needs early on can be satisfied by food, then need kitchen for cooked food, then need bedroom, then need the bedroom to be luxurious, etc. maybe scale level with comfort or something. every week runs for a week yea. initially we have a resource week. later in the game we'll likely not have them and always want to go quest each week. Lets use grid for now, i thought the purpose is so you can see on a glance who are doing what. also placing building in grid is fun (like loop hero). Traits make it rimworld of course. Specifically some mercs/captives wil be talented as farmers, some as combatans, etc."

Then (2026-10-30): "yes higher level requires comfort, and comfort is \"upkeep\". -- meh adjacency wasnt fun in loop hero. just make it a later thing. the core goal is VISUAL, seeing your base grow visually aws the fun part. - talent: needs design. specifically do we want to follow rimworld like units have skills, some talented some dont, or v4 where skillset is random, or combination? for combat definitely v4."

## Decision

- **The pressure is growth, not outside threats** (Song of Syx): growing gets harder as the base grows.

- **Every merc has two core needs from the start: Food and Comfort.**
- **Food comes from jobs**; a Farm is one of the first buildings.
- **Comfort is a ladder.** Early on food meets it; then cooked food (a Kitchen); then a bedroom; then a luxurious bedroom, and so on. It can be met in many ways, as in RimWorld. **No hard "you need X"** (designer, 2026-10-30, after E-0025: "no hard \"you need x\". comfort is the main cap. the game has options to increase it but dont direct players to one specifically"): Comfort is the main cap on level, the game offers several ways to raise it, and it never points the player to one. **Every merc needs a room, and filling the room with relics and captives raises that merc's Comfort.** **There are several ways to raise Comfort, as in RimWorld** (designer, 2026-10-30: "thats why games can feel different"). **Room tastes:** what a merc's room needs is AI-generated from the character (designer, 2026-10-30). **A higher level requires more Comfort, and Comfort is upkeep**: it is paid every week, not built once. **Mercs also take wages** (designer, 2026-10-30), and **Comfort stands in for loyalty**: there is no separate loyalty number.
- **The progression spiral** (designer, 2026-10-30: "in order to increase levl you need to increase their comfort meaning you need new buildings [...] you need to do harder quests for hader buildings since they need either more gold or quest only drops"): a higher level needs more Comfort → more Comfort needs new buildings → better buildings need more gold or quest-only drops → those come from harder quests → harder quests need higher levels.
- **A turn is one week.** Early on, "resource weeks" (mercs on the farm, the construction site, the woodcutters) alternate with quest weeks; later the player wants a quest every week.
- **Base building has two moves: build a new building, or upgrade one.** Opening a building shows it whole: upgrade it, and assign relics and captives to it. All of it raises its output (a Farm makes more food).
- **AI varies the mercs, and what relics and captives a building needs for more Comfort** (designer, 2026-10-30). A player who themes their Kitchen "candy" might be asked for relics with the Colorful trait.
- **Buildings sit on a grid.** The point is visual: seeing the base grow is the fun, and the grid shows at a glance who is doing what. Adjacency bonuses come later, if ever ("adjacency wasnt fun in loop hero").
- **Traits make it RimWorld:** mercs and captives have talents, some for farming, some for combat, and so on. **Combat skills follow v4**: random skill lines (archive/v4/design/mercs.md). How work talents are dealt needs design.
- **Unit details are set after the core design** (designer, 2026-10-30). Likely a balance of **universal skills anyone can do** (Farming) and **trained skills only units that come with them have** (Doctor).
- **Work skills have levels, capped at the merc's level** (designer, 2026-10-30). A unit is built by the jobs it is given: a Lv 6 merc can reach Farming 6 only by farming. So the chain is Comfort (upkeep) → merc level → combat Power and every work skill's cap.
- **Work gives merc XP too** (designer, 2026-10-30), so a unit that stays home still levels.
- **The roster grows by finding better recruits, not by losing people** (designer, 2026-10-30: "disagree with losing ppl in xcom/bb. the key concept is FINDING BETTER RECRUITS. thats why we have the star system"). Higher-star units grow more common as the game goes on. Raising merc capacity is expensive. Target at the end game: 10–15 mercs and 10–15 captives.
- **The main gacha is new recruits** (designer, 2026-10-30: "the middle parts etc are like rimworld, the main \"gacha\" is getting new recruits, some are garbage and auto dismissed, some are good. same with captives"): some pulls are garbage and the player dismisses them ("dismiss automatically" means the player dismisses them, designer 2026-10-30), some are good. **Captives are like relics** (designer, 2026-10-30): a bad captive can be sold (whether it can also be rerolled is open). Recruits can't be sold.
- **Attachment comes from the AI giving each character a real background** (designer, 2026-10-30), **and from close calls and skill rolls**: a quest won by a hair, a doctor's operation that heals an injury on odds set by their skill. **The game should be a story generator, as in RimWorld** (designer, 2026-10-30). Evolving stories and relationships between mercs come later, not in v5.
- **Losses come only from injuries that go too far (as in v4) and from dismissing.**
- **No new threats are needed as the game goes on** (as in Song of Syx): the pressure is growth itself.
- **Gold comes from quests** (designer, 2026-10-30: "only stuffs from quests can be sold for gold. the farmables arent sellable for gold but tradeable for each other once u unlock certain building. emergency gold can be obtained by selling relics"). Only quest goods sell for gold; **selling relics is the emergency gold**. **The sell rate is decent, not punishing** (designer, 2026-10-30): farming relic quests and selling the low-rarity ones while chasing a good one is a sound way to earn gold. Captives sell the same way. Farmed goods never sell for gold, but **once a certain building is unlocked they trade for each other**.
- **Quests may give the rare or bulk goods needed to jumpstart a bulk good's production** (designer, 2026-10-30).
- **Catch-up for new recruits probably comes from a training building, later** (designer, 2026-10-30).
- **Buildings cost gold and materials** (designer, 2026-10-30, after E-0026), so quest gold always has a use. **Merchants come later.**
- **A shared upkeep failure may hit everyone at once** (designer, 2026-10-30: "shared upkeep is fine, its like that in rimworld too"): if the firewood runs out, every merc loses the Hearth's Comfort.
- **No merc sits idle** (designer, 2026-10-30): mercs who don't quest work jobs in the base, so the base needs jobs enough for the whole roster, late game included. **Some upgrades unlock more worker slots** (designer, 2026-10-30): a Farm can go from 1 farmer to 4. **Each building has an upgrade tree**, not a straight line, **custom-made for that building** (designer, 2026-10-30), not a shared template.
- **Unmet needs:** a merc whose needs stay unmet for too long leaves. Unpaid wages don't make anyone leave: gold just goes negative.
- **Levels cap at 20, as in RimWorld** (designer, 2026-10-30), for mercs and work skills alike. **Reaching 20 should be monumental.**
- **Each work skill has a talent star, 1–5★ in half steps** (designer, 2026-10-30; v4's five stars). **0★ means incapable** of that work, as in RimWorld: the skill stays at level 1. **The star caps the skill too, so both caps apply** (designer, 2026-10-30: "a 1* farmer can reach level 3 survival at most no matter their level, but level 1 still need level 3 for it"): a skill's level is at most the lower of the merc's level and its star's cap. **The star's cap is a soft cap** (designer, 2026-10-30): past it the skill still grows, but slowly. **5★ has no star cap** ("so 5 = no cap"): only the merc's level holds it.

## Consequences

- Needs are the upkeep that home jobs exist to pay (D-0289's Song of Syx split); findings.md agrees that costs the player can't dodge are what set the surplus (E-0013).
- A building is a slot board (workers, captives, relics), so captives and relics get a home early.
- After v5 (designer, 2026-10-30): the AI decides what the materials are, so a player reskins the game by instructing it differently.
- Open: is assigning relics a chore? The designer leans RimWorld-style (micromanagement possible, most players won't bother); the alternative is that an assigned relic is gone for good and can only be replaced.
- Todo after the core design, before v5 is built: the relic trait vocabulary that room tastes draw on (designer, 2026-10-30).
- Open: whether each tier's building costs its own material (the Iron Mine costs iron, so the first iron comes from a quest; Claude's recommendation after E-0025); how long an unmet need lasts before a merc leaves, and what negative gold does; the Comfort ladder's steps and what each costs; the cap each star gives (the floor is 5: a 1★ skill still reaches level 5, designer 2026-10-30; Claude's draft: 4 levels a star plus 1, so 2★ → 9, 3★ → 13, 4.5★ → 19); how slow growth is past the soft cap (Claude: half the XP per level past it); whether the merc-level cap stays hard (Claude: yes, so Comfort keeps gating growth); whether the star does more (growth speed, output); whether skills pick a perk at set levels (a build choice, at most 2 per unit); how fast work XP is against quest XP.
