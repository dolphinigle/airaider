# Base

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

The week at home: a list of buildings, every one a gold sink, and one action per merc.

## The week (D-0122, D-0125, D-0129)

Recruits join at Lv 1 (D-0163), **with the banked XP to reach their ticket's level** (D-0263), levelled at the Training Hall. Each merc takes **one action a week**, one of four: go on the quest, **rest** (free, −8 stress), the **Infirmary** or the **Tavern**. Losing a quest costs gold through healing and stress relief.

**Order** (D-0163): at the week's start the player picks the quest and sets every merc's action; the quest runs; then a free **shop phase** (Training Hall, Recruiting Hall, Forge, Merchant, Prestige) that costs no merc-week. The reserved quest keeps its own slot beside the 3 fresh ones.

## Buildings (D-0129)

A list for v4 (a grid is for the full game). Each building has a few levels, bought with gold.

- **Notice Board:** the 3 weekly quests and the reserve slot (D-0122).
- **Barracks:** the roster cap; levels add beds. A merc can be dismissed between quests (it leaves with its kit, no refund; never the last merc, D-0238). **Aim for a roster of about 8** so mercs rotate through recovery; a thin roster gets squeezed by stress and injuries (D-0163).
- **Recruiting Hall:** spend a recruit ticket, see the recruit, hire free or let them go (D-0126 → D-0270). **The pull ladder** (D-0274, recruit and material tickets alike): a ticket guarantees its star; the pull starts there and at each half star stops with a fixed chance, else climbs ½★, so every ticket can reach 5★. Stop chances: 1★ 50% · 1½★ 60% · 2★ 70% · 2½★ 52% · 3★ 70% · 3½★ 75% · 4★ 80% · 4½★ 85% · 5★ 100% (a 1★ ticket: 1★ 50%, 1½★ 30%, 2★ 14%, …, 5★ 0.006%; a 2★ ticket pulls 3★ 10%, a 3★ ticket 4★ 6%). A material ticket's ladder rolls when the ticket is made (D-0160). A pulled recruit (or material, at the Forge) waits until the end of the next week; unpulled tickets keep (D-0163).
- **Infirmary:** treat one injury for gold and the merc's week; levels add beds.
- **Tavern:** a big stress drop for gold and the merc's week; levels add seats.
- **Merchant:** restocks every week; **the gold sink**: its ticket stars are rolled in half stars on odds by Prestige tier, each tier making higher stars likelier: up to 4★ through Tier X, 4½★ from the Legendary tiers, never a 5★ ticket (D-0126 → D-0270 → D-0274). Levels add stock.
- **Forge:** forge a material (pulled at the Mine, D-0216) into gear for gold; upgrade gear with a rare item that can fail. Levels raise the highest gear level.
- **Mine:** where material tickets are pulled, as the Recruiting Hall pulls recruits: spend a ticket, see the random material, take it free or let it go (D-0216 → D-0270). It digs nothing and has no levels; material tickets come from quests and the Merchant (D-0236).
- **Training Hall:** level-ups happen here, for gold (D-0102); a level-up takes no week.

## Company Prestige (D-0134)

**The game's main chase** (D-0257): **one tier ladder for the company. Tiers II–X come by themselves, free, the moment their deed is met** (D-0256: no stalling); a deed quest on the board while a deed is unmet, and **gold-only Legendary tiers past X** with no ceiling, the gold sink. **Legendary tier price:** 0.12 P(top merc level) × 1.4^(tier − 2) (D-0134). (Real game: the gold sinks are base building and the Merchant, D-0256 → D-0270; tickets likely become the main reward and selling them the main gold source, D-0272.) While the next deed is unmet, the Notice Board offers a quest that fulfils it at least every 2 weeks (D-0134). The next tier's cost, deed and unlocks are always shown. **Deeds** (D-0163 → D-0256, D-0260; progress counts from the game's start, D-0160): II win 2 quests (squads of 4 on every quest, D-0236) · III win 5 quests and have a merc at Lv 3 · IV win a 3★ quest · V beat a boss quest at Lv 5 · VI–X beat a boss quest at Lv 6–10, starred from VII. **Quest lengths open with the tiers** (D-0260): Shorts only until IV, Medium from IV, Marathon from VII (a length not yet open is dealt as a Short). A tier unlocks building levels (no building above the company tier), better quest stars, better merchant stock, and a title and banner (Sellswords → … → Legendary Company). Each new tier posts a new Notice Board; the reserve stays (D-0236). It is v4's long-term goal.

Slots limit recovery: the Infirmary and the Tavern take only so many mercs a week, Darkest Dungeon style.

## Prices (D-0133)

Unit P(L) = 100 × (1 + 0.25(L−1)) gold.
- **Infirmary:** treat an injury 0.10 P(merc level); **Tavern:** −50 stress 0.25 P(merc level); 2 slots a week each, +1 per level.
- **Training Hall:** a level-up 0.10 P(new level).
- **Recruiting:** a recruit ticket's value R(s) = 2.5 gold × 1.686 per half star above 1★ (1★ 2.5, 5★ about 163; D-0276 working, its own steeper curve; a 1★ ticket costs about 15% of a week's income), × (1 + 0.1 per level above 1) (D-0263; tickets have a level like materials'). Hiring is free (D-0270). 1★ recruit tickets are a common reward (a check can pay one, D-0276) and cheap, so a normal week pulls 1–2 recruits.
- **Materials:** a material ticket is 0.15 P(L) × 1.3 per half star above 1★ (D-0133); taking the pulled material is free (D-0270).
- **Merchant:** buys any ticket or material from the company (D-0285, not built yet; working: a ticket for its value, a material for its ticket's value); sells at 2 × value; 4 items +2 per level; always one plain 1★ recruit ticket (a wipe never locks the player out). At Lv 1 a recruit ticket costs 8 (1★), 23 (2★), 65 (3★), 184 (4★) (D-0276). The rest roll their ticket floors in half stars on the tier's odds (D-0274, %, 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★): I 90/8/2 · II 82/12/5/1 · III 74/15/7/3/1 · IV 66/17/9/5/2/1 · V 58/19/11/6/4/1.5/0.5 · VI 50/21/13/8/5/2/1 · VII 43/22/14/10/6/3.5/1.5 · VIII 36/23/16/11/8/4/2 · IX 30/23/17/13/9/5.5/2.5 · X 25/22/18/14/11/7/3; each Legendary tier past X moves 0.5% from 1★ to 4½★, 1★ never below 15% (4½★ tops at 10%). Never a 5★ ticket; 5★ comes only from the pull ladder. Its material tickets are capped in level by the Prestige tier (working: 2 levels per tier), and a new tier restocks it (D-0242).
- **Forge:** 0.3 × P(kit level) × 1.3^(star−1) gold plus the material (D-0155; design/equipment.md).
- **Barracks:** 6 beds, +2 per level.
- **Building levels:** 0.4 P(company level) × 1.8^(level−1), never above the Prestige tier.
- **Start:** 3 Lv 1 mercs, 100 gold. The starters are rolled like recruits (1★–2★, free), at least two of them able to act from rank 1 or 2 (D-0163); **one is a guaranteed 4★**, the stand-in for the full game's player avatar made in character creation (D-0167). **After the first quest the company gets a free 1★ recruit ticket** (hiring is free, D-0176 → D-0270), a **generic** one with no quest line, like the Merchant's (designer). Mine and Merchant materials come at the roster's median level (D-0163).
