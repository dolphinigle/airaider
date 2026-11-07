# Contracts Office board

The Contracts Office's weekly board: three offers from four kinds, Supply, Merc loan, Relic buyer and Captive buyer. **Accepted by D-0405 and D-0428; built (D-0418, 2026-11-07; the Captive buyer in stage S4, readings D-0434).** Older request drafts (D-0362 to D-0389) are history except where cited.

## Offers (D-0405, D-0389, D-0391, D-0428)

| Kind | You supply | You spend | You get |
|---|---|---|---|
| Supply | Named stock made at home | The stock | Quoted gold: above the good's value, below the Market's buy price; finite demand |
| Merc loan | One merc with the named BASE skill at the level | That merc's whole week | Fixed fee plus XP in the skill used |
| Relic buyer | A relic of the named Type, optionally with a named quality or trait (D-0427) | The relic, permanently | Fixed price above floor |
| Captive buyer | A captive from the pens with the named BASE skill at the level, optionally a named gender, race or one of its traits (D-0428) | The captive, permanently | Fixed price above the Market floor |

- Three offers a week, random eligible kinds; mostly unfillable is fine if one is fillable (D-0403). Merc loans and Captive buyers ask for **BASE skill level** (D-0389 section 4, D-0428).
- Harder offers raise the level or add a second meaningful condition. Terms and due dates never reset on acceptance, reassignment or reload; delivery is the player's confirmation.
- Needs goods never sell on the Market (D-0301); Supply is the only route for home stock to become gold. No new currency, no automatic Prestige payout.
- **Captive buyer** (D-0428, designer: "yes add captive buyers"): the fourth kind, replacing D-0389's prisoner orders. The buyer asks for a specific captive (a BASE skill at a level, optionally a gender, a race or one of its traits, the D-0389 section 6 shape); the captive leaves the pens for good at a fixed price above the Market floor, the relic buyer's pricing frame (D-0405, D-0418). An ask is always one a captive the player can train toward could fill, never a trait the engine could not have dealt (D-0428). The premium and how often it appears are the balancer's (BT-011). Captives: [mercs.md](mercs.md); lessons: [training.md](training.md).
- Cut for now: thrall loans, competitions, variable relic prices, War Room leanings (D-0390 point 5, D-0405, D-0428). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans.
- Engine owns every number, eligibility and result; the AI writes client, purpose and title, and result flavor rides the end-of-week batch (D-0389 section 8). Today the engine writes the client (a small table) and the ask line; no AI request kind exists for it yet.

## As built (D-0418; every number a placeholder for the balancer, `P.contracts`)

- **The building.** Contracts Office, a root of the Quest research tab (like the Farm and the Inn): the Library's research holds Prestige while it stays on (D-0409); Build costs goods and gold only (tier 2 price); every upgrade holds Prestige. Job: **Broker** (Negotiation, up to 2 slots, slot 2 at T3). Upgrades: Fourth offer (T2), Fifth offer (T3), plus the usual tier steps and effectiveness.
- **The board.** Dealt when the week begins (after the events), from the Broker's **last week of work**: no Broker at work, no offers (the screen says why). Three offers, each Supply, Merc loan or Relic buyer at equal odds. Terms are stamped when dealt and never change; the board vanishes at End week.
- **Pay scales with the Broker.** Last week's Broker output (WP) multiplies every payout: x (1 + 0.08 a WP above 1), at most x1.5. No Supply or Relic payout reaches the Market's price (x1.9 cap against the Market's x2), so buying at the Market to sell here never pays.
- **Supply.** Named home goods (what the base makes, holds or builds with), a bundle worth 4 to 12 WP, paid 1.5 x the good's **tier-frame** value (the Market prices on the frame too). Delivered and paid on accept; listed only when the stock covers it.
- **Merc loan.** A skill the dealt merc holds and a level up to its BASE level (one higher 35% of the time, so sometimes unfillable). Any merc whose **BASE** level in the skill is at the ask can go (not in the planned squad, not another loan, not a Patient). The merc is away the whole week: its home Job idles, a Training Ground program it is in pauses, it cannot join the quest. Fee = W(level) x 10 x 1.5 x pay; skill XP 20 in that skill, through the usual caps (Morale must support the level). Paid at End week; Cancel before then gives the merc back.
- **Relic buyer.** A Type, a star or better, and optionally a quality or trait, no subtype (D-0427); 60% of the time a Type the player holds; any matching relic, placed or not, leaves for good for the fixed price (1.5 x the Market floor at the ask). The choice shows the relic's own Market floor and where it is placed.
- **Week plan** (slice B): one screen, every unit and what it does (on the quest, on loan, teaching, studying, working at <building>/<job>, resting, idle) and the warnings with a link to each fix (no Job, a need unserved or short, a paused lesson, a squad not full, no Broker, open offers, a Prestige dim). Pure read: `weekPlan(s)`. Text `weekplan`, ids `wf<n>`.
- **Captive buyer** (D-0428, built in S4; readings D-0434): dealt only while the pens stand, at equal odds with the other kinds. Usually built on a captive in the pens (one of its skills at its BASE level or up to two above, sometimes its own gender, race or trait), else a common skill every captive holds at Lv 2 to 4 (sometimes a gender or race); fixed price 1.5 x the captive floor at the ask (x1.2 with a condition, x the pay factor, held under the cap). Any matching captive leaves for good on accept; the screen lists who fills it, else who can train toward it.
- **Ids.** Screen `contracts`; `ca<n>` deliver a Supply, `cl<n>m<merc>` loan a merc, `cr<n>r<relic>` sell a relic, `cc<n>u<captive>` sell a captive to a Captive buyer, `cx<n>` cancel a loan, `cd<n>` decline (n = the offer's place on the board).
