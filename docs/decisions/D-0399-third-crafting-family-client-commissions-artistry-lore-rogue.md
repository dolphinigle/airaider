---
id: D-0399
title: Third crafting family: client Commissions (Artistry, Lore, Roguery) with Chronicle Motifs, a visible brief, the Ledger and a Roguery Tells sheet with Heat
status: rejected          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0091, E-0087, E-0088]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

> **Superseded in part by D-0403 (2026-11-06):** the third-family acts (Motif hand, Ledger, Tells sheet) are deferred; Lore, Roguery and Artistry are now request types on the Inspirations group of the one materials bench. The Chronicle, Heat and Provenance ideas may return as layers. Read D-0403 and D-0401/D-0402 first.

## Context

Designer, verbatim (2026-11-06, recorded in D-0398): Doctor is a division; "i think we can add a third "crafting" one: performance (rename to artistry)/lore/(???) -- creating artwork, books ... alchemy is based on RECIPES ... but crafting is more freeform depending on what the client specifically wants for ... best is if we have a third system for this." Then: "Roguery is a very good idea: forgeries is excellent idea", and research first, reusing the earlier results. E-0091 (notes X forgery, Y story-driven artifacts, Z tag scoring) is that research. Nothing here is decided.

### Designer's reply (verbatim, 2026-11-06)

> roguery: counterfeits, false papers | chronicle is good idea from dwarf fortress / rimworld. for the mechanic, pls tell me what systems etc you found from research in an artifact

**Settled:** Roguery's products are **counterfeits and false papers**. The **Chronicle** is a good idea (the designer links it to Dwarf Fortress and RimWorld) and stays as the Motif source (question 1). The mechanic questions stay open; the designer asked for the research systems in an artifact first.

### Designer's guesswork idea (verbatim, 2026-11-06)

> ooh wait, hmm im thinking with AI we can actually make real art yea (eg ascii art to save tokens). so can make this one ass "guesswork". For example, say painting. say the "answer" is like fire + nature + earth. The client can say give you a "sketch" with ascii art, e.g., mountain with earth with sun. Then you pick the inspiration material (thats the name for this) with the fire and nature element, and another with earth. the AI masks the client requests so it becomes a game of guessing through what the client actually want. harder means more vague. what do you think? can you give smaple?

**Recorded as an idea, not a ruling.** It would replace the "visible asks" part of the brief (question 2) with a hidden answer shown through a sketch, and rename Motifs "inspiration material". Claude's assessment and sample are in the session reply; the proposal text above is unchanged until the designer rules.

### Designer's ruling on the guesswork idea (verbatim, 2026-11-06)

> this minigame of guessing what the client want from images is not fun. so i think it should be ditched. lets go back to the drawing board. for the artistry/lore/roguelike what minigame do we awnt? at this point, save and record then ready for /compact first before we go back to the earlier drawing board and see where we let off. its just not fun guessing these

The designer's reason, verbatim: "because ai has \"no intention\" behind the images".

**Rejected (D-0401):** the guessing minigame, in every rendering. The minigame for Artistry, Lore and Roguery is open again. The rest of this proposal (the Chronicle, the visible brief and Ledger, Roguery's Tells sheet with Heat) is unchanged and still waiting for the designer.

## What the research found

- **No game scores a made work against a client's open brief and the player's own history.** The parts exist separately (Warband poem tastes, CK3 poem themes and Legends, Sims mood paintings, Calico and Canvas scoring, Cultist Simulator aspects), so the combination is new: untested, not contradicted (Y, Z).
- **History as text alone is loved but changes nothing** (RimWorld art stories, Dwarf Fortress engravings). It matters when an event becomes a token the player holds, chooses and spends (Sunless Sea story cargo, Thousand Year Old Vampire memories, CK3 Legends) (Y).
- **A brief feels creative, not like a spreadsheet, when:** the asks are visible; the parts are the player's own Motifs; each part carries two tags so every pick trades something off; and a twist forbids the strongest part. Twists should be breakable at a cost, not instant loss (Z).
- **Forgery works as a delayed check against a named examiner** (Papers Please tells, Pathfinder fidelity against familiarity, Obra Dinn delayed confirmation), with a Heat track and no destruction (X).
- Many sources were blocked; the notes mark snippets and memory. All numbers are illustrative.

## Proposal

### 1. One family, one frame, three acts

The family is **Commissions**: client orders whose brief is open. Every Commission shares the frame of the order flow (D-0398): a client brief with visible asks, assign a crafter and optionally a helper, choose a Material by Kind, see a **preview band before commit**, commit, and read the result in the weekly report. The AI writes the title and text in the weekly batch; the engine owns every number. Output is a **Piece** (Type Literature, Decor or Baubles; star, level, Craftsmanship, typed slots), so delivery, sale, slotting and Prestige work as before (D-0396).

| Division | Verb | Makes | Consumer |
|---|---|---|---|
| **Artistry** (Performance renamed) | Compose | paintings, songs, sculpture | client, Prestige and Morale slots |
| **Lore** | Record | books, maps, chronicles; can promote a Motif to a Legend | client, Library, skill-training books |
| **Roguery** | Forge | false papers, seals, counterfeit relics, disguises | shady client, delayed check, Heat |

### 2. The Chronicle and Motifs (Y)

The engine keeps a **Chronicle** of notable events (quests, famous fights, captives, merc moments), the last ~12 weeks, plus up to **5 permanent Legends**. A commission deals a hand of about 5 **Motifs** from it. A Motif carries two tags (for example Battle and Glory), a Fame, a Freshness (Fresh, Known, Worn) and sometimes a foe Element or a Skill. An artist who was present scores better. Works wear Motifs out; a repeat client pays less. **Record (Lore)** saves a fading Motif as a Literature Piece and may promote it to a Legend.

### 3. The brief and the Ledger (Z)

A brief is a Type, 2 to 3 visible asks (mood, subject, Style), a visible **twist** (Forbid, Require, Limit, Flip; breaking it costs a band, capped at Fair) and a client taste card learned over weeks (Stardew). The player picks 1 to 3 Motifs (cap rises with skill), a Material and an **approach** (Faithful, Flattering, Allegorical). The **Ledger** scores each ask hit (2), near (1) or miss (0), +1 resonance when two parts hit the same ask, and bands the result **Miss, Fair, Good, Superb**. **Fit sets the band and the client's standing; Craftsmanship sets slot count, hand size and pay multiplier;** a masterwork needs both. Slots map from the work: mood and approach to Style, a Motif's foe to Element, the deciding skill to Skill. One reframe per commission is allowed.

### 4. Roguery: the Tells sheet and Heat (X)

A Roguery brief names what is faked, the **examiner** and its **tells** (Seal, Hand, Wording, Stock). The forger spends ~3 bench actions on the tells that examiner checks; a helper (Lore for Wording, Artistry for Hand and Seal) adds +1 on a tell; an **exemplar** Material adds +2. Per tell, margin = fidelity minus scrutiny; the product is the pass chance, shown before commit, with a **Sure** band when every margin clears. The check runs **when the client uses it**; pay splits 40% now and 60% on pass. A caught forgery costs **Heat**, standing and the balance, and **never a merc or a Piece**. **Heat** is company-wide, 0 to 20 in 5 levels, falls 1 a week; consequences at each level are named in advance; it is shed by the Courtier Job (labour), a bribe (gold) or honest commissions as cover. Pay is pegged to labour plus a risk premium equal to the expected Heat cost, so forgery is not better income (Song of Syx). Other Roguery acts, later in this order: Provenance (counterfeit relics), the Role (disguise routes), Transit Papers, the Swap (with a heist quest).

### 5. Buildings

Lore at the Library, Roguery at the Salon, Artistry at the Common Room or a new Studio; the Doctor bench is its own workshop (D-0398). Building hosts are my call, settled when built.

### 6. Build order

Last of the three families: Pieces family first, then the ratio benches, then Commissions. First slice: Artistry with Chronicle, Motifs and the Ledger; Roguery's Tells sheet second; Lore's Record third.

## Risks

- **Flavor-only or lookup-table commissions.** Mitigations: Motif wear, repeat-client penalty, a weekly dealt hand, briefs aimed away from the player's strongest tags.
- **Untested and no precedent.** A paper prototype with the designer and a blind 10-brief lab come before code.
- **LLM cost and trust.** One frozen call per work in the batch; the engine owns outcomes; AI off falls back to a grammar title and a fact line.
- **Heat as a chore, or forgery as a faucet.** Capped purses, no Market sale, labour-pegged pay.
- **Scope.** A third engine; it comes last and can be cut to Artistry plus Roguery.

## Questions for the designer (one by one)

1. **Chronicle as the Motif source:** the squad's own history, ~12 weeks plus 5 Legends? Recommendation: yes.
2. **Visible brief, breakable twist, four bands (Miss, Fair, Good, Superb)?** Recommendation: yes.
3. **Fit sets band and standing; Craftsmanship sets slots, hand and pay?** Recommendation: yes.
4. **Roguery as the Tells sheet with a delayed check and company-wide Heat, no destruction?** Recommendation: yes.
5. **Heat details:** forged writs for your own quests; fake relics for your own Salon; Heat per town or company-wide. Recommendation: no, no, company-wide.
6. **Are songs Pieces?** Recommendation: yes (Baubles or Decor with a performance tag) unless it complicates delivery.
7. **A delivered work gives its subject merc a week of Morale?** Recommendation: yes, small.

## Consequences

If accepted: D-0398's build order gains a third slice; the Performance skill is renamed Artistry in mercs.md and base.md; Roguery gains a job beyond the Salon; no code until the paper prototype.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0403 and the relic forge (forge.md, D-0419).
