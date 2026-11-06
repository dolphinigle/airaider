# Z: Tag and aspect matching as scoring, and creative-brief games

Agent Z, E-0091. Scope: the **scoring and interaction structure** of the third crafting family, freeform client commissions (Artistry: paintings and songs; Lore: books and maps; Roguery: forgeries). Working idea (D-0398): the engine deals a **brief** of tags (a Type, 2-3 tags such as mood, subject or Style, and a client twist such as "nothing with Fire"); the player composes a work from tagged parts (Motifs from the squad's history, a Material, an approach); the **engine scores tag fit**; the cheap LLM writes only the name and text. The goal is to keep it from feeling like a spreadsheet match or like guessing at hidden information. Forgery detection (X) and history-derived content (Y) are covered in sibling notes. This note covers the brief, the fit and the score.

Evidence marking. Facts from a page or search result carry the URL. **(snippet)** means I read only a search-result excerpt, not the page. **(memory)** means my own knowledge, not checked this run. Game wikis mostly blocked fetches or returned nothing (Book of Hours guides 403; Recettear and Reigns searches found nothing), so many mechanics below rest on memory and are marked. Games already in `docs/reference/crafting-and-economy-games.md` are reused here only where they bear on scoring, and are not listed again as new.

**Short answer.** A text UI can score a freeform brief fairly. The tabletop games that do it best (Calico, Canvas, Wavelength, Dixit) give the same lessons. Show the asks openly. Score each ask in **three steps (hit, near, miss)**, not pass or fail. Pay a **bonus when two different parts reinforce the same ask**. Turn the score into **3-4 named bands**, with the band shown **before you commit**. Keep hidden information to a **small, learnable per-client layer**, shown as a band range rather than a blind guess. Creativity comes from three sources: **the parts are the player's own campaign history**, **each part carries two tags, so every pick trades something off**, and **the twist forbids your strongest part**. Maker skill should **multiply the value of a fit, not replace it**, following The Sims (mood picks the painting, skill sets its value) and FFXIV collectability (a floor to accept, more pay above it).

---

## 1. The survey

Each entry covers six things: what the **brief** is, what the player **assembles**, the **preview** before committing, the **score**, any **risk**, how it stays **fresh**, and whether players call it fun or homework.

### 1.1 Aspect and tag matching (video games)

**Cultist Simulator and Book of Hours (Weather Factory).** *Brief:* a recipe's requirements are numbered aspects, and an aspect can be **required to be absent**. Weather Factory's own post shows `tutorgreek:1` with `commission` and `article` absent, and a threshold rule where "compensationvalue:2" fires on any mix of cards that sums to 2 or more. Slots accept only cards with a given aspect ([Weather Factory](https://weatherfactory.biz/nerdpost-content-frameworks-in-cultist-simulator-and-book-of-hours/)). *Assemble:* cards dropped into slots. *Preview:* Book of Hours' engine adds an explicit `preview` text for predicted recipes (same source), so the game shows which recipe a slotting will start. It shows no score. *Score:* thresholds are binary: the recipe fires or it does not. *Fresh:* new cards and aspects. *Verdict:* the opacity "fits the story but overwhelms" (our reference list). **Book of Hours visitors** arrive with an affair and are matched with a book; a book can serve many visitors but **"cannot be given twice to the same visitor"** (guide snippet via search, [naguide](https://naguide.com/?p=75708), page 403). Other visitor details are (memory). *Lessons:* absence rules make taboos easy to express (`fire:0`), and Book of Hours' **"no repeat to the same client"** is a ready-made way to stop one dominant solution. Binary thresholds make a poor score, because they leave no "close".

**Balatro.** *Brief:* a blind's chip target. *Assemble:* up to 5 cards from a dealt hand, plus jokers owned. *Preview:* the base game shows the hand type and its base chips × mult when you select cards (memory). It does not show the joker-inclusive total, and a popular mod adds "the score you will get on the selected cards" in real time ([Balatro Preview mod](https://awesome.ecosyste.ms/projects/github.com%2FDivvyCr%2FBalatro-Preview)). *Score:* chips × mult, with hand type and level setting the base, and cards scored left to right ([guide](https://gameplay.tips/guides/balatro-score-calculation-explanatory-guide.html)). *Fresh:* dealt hands and a growing joker set. *Verdict:* the most-loved scoring loop of recent years (memory). *Lessons:* the **multiplier split** (how good the material is × how well it fits) explains point (d) neatly. The partial preview leaves a reveal at the end, but players built a mod to see the full number, so in a slow, weekly game the result should be shown in full.

**Slay the Spire and Monster Train (synergy tags).** *Brief:* none; you aim at an archetype (Strength, Poison, Exhaust; clan pairs in Monster Train). *Assemble:* 1 of 3 cards per reward. *Preview:* the card's text. *Score:* emergent damage. *Fresh:* dealt offers, so the archetype you can build changes every run. Giovannetti's GDC 2019 talk on metrics-driven balance used pick and win rates per card to catch dominant cards (memory). *Lesson:* synergy feels creative because you **build toward a theme from what you are dealt**, never from a full catalogue.

**Hades duo boons.** Two gods' boons unlock a named duo boon (memory). *Lesson:* a **named pairing** of two tags (Grief + Fire gives "Pyre-song") rewards discovery and gives the LLM a hook, without a hidden chart, because the duo is listed once seen.

**Coffee Talk (and Tokyo, Episode 2).** *Brief:* a customer describes a drink in prose. *Assemble:* base, primary and secondary in three slots. *Preview:* none. *Score:* correct or wrong. In Tokyo a wrong drink goes to "the alternate reaction and gives 0 affection" ([raiderking](https://raiderking.com/coffee-talk-tokyo-all-correct-drinks-walkthrough/), snippet). In Episode 2's Challenge Mode, players "pause and look up the matching recipe" (snippet). *Verdict:* a lovely mood, but the matching is a lookup. *Lesson:* a **prose brief with one right answer turns into a wiki lookup**. Prose should flavour a tag brief, never stand in for it.

**Tavern Talk (2024).** *Brief:* an adventurer's quest. *Assemble:* a drink with D&D-style stat buffs. *Preview:* none. The outcome is seen when they return ([Bonus Action](https://bonus-action.com/review/tavern-talk-review-become-part-of-the-story-serve-up-beautiful-fate-altering-drinks/)). *Verdict:* "you begin to turn your brain off when making drinks", and new drink variations go unused ([Gaming Trend](https://gamingtrend.com/feature/reviews/tavern-talk-review-welcome-weary-traveler-would-you-like-to-take-a-look-at-my-drinks/)). *Lesson:* a **delayed, unseen fit** that has only one obvious stat to match goes slack. The fit has to be read now and has to involve a trade-off.

**Potion Craft.** *Brief:* customers say what they need, some "pretty vague", for example lighting wet firewood, where Fire is the answer ([gameplay.tips](https://gameplay.tips/guides/12955-potion-craft.html), snippet). *Score:* right effect or wrong. Serving a would-be poisoner hurts reputation, and turning them away can help (same, snippet). *Lesson:* **the prose hint maps to one tag**, and the dark-client refusal is a moral twist. Roguery could use that.

**Strange Horticulture.** *Brief:* a customer describes a plant, often by fragments ("only parts like leaves or flowers, as well as how it feels or smells"). You deduce it from an encyclopedia. Praised as "well-balanced" deduction, but "some of the clues are hardly any help at all" and it "quickly begins to feel tedious" (reviews via search, [PC Gamer](https://www.pcgamer.com/uk/strange-horticulture-review/), [thexboxhub](https://www.thexboxhub.com/strange-horticulture-review/), snippets). *Lesson:* deduction from prose is a puzzle game in its own right and tires over 240 weeks. Keep it to the small hidden-taste layer.

**Papers, Please.** *Brief:* the day's rules (explicit). *Assemble:* nothing; you inspect. *Score:* correct or mistaken, with citations and pay. *Fresh:* a new rule each day, stacking (memory). *Lesson:* **explicit, changing rules are not boring**, because the work is checking them under pressure. A visible twist ("no Fire") is fine as long as it bites, meaning it removes options you wanted.

**Recettear, Moonlighter, Shop Titans (customer wants).** Recettear customers ask for a category ("I'm looking for...") and their budget varies by visit ([Steam thread](https://steamcommunity.com/app/70400/discussions/0/627456487096530222), snippet). Items that rarely sell move mainly "when the customer requests a general category" ([AllTheTropes](https://AllTheTropes.org/wiki/Recettear), snippet). Shop Titans lets you **"suggest"** a substitute item for energy (reference list). Moonlighter's hidden price bands were solved and then became "tedious" (reference list). *Lessons:* a **category brief plus "suggest a near thing at a cost"** is the shop version of near-hit credit. Hidden price bands that a player solves once are homework.

**Stardew Valley gift tastes.** *Brief:* none is stated. Each villager has hidden Loved, Liked, Neutral, Disliked and Hated items, worth +80 / +45 / +20 / −20 / −40 friendship. Individual tastes override universal ones, and birthdays multiply the value (guides via search, [xgamingserver](https://xgamingserver.com/blog/what-every-villager-loves-the-best-gifts-in-stardew-valley/); the wiki's list page [stardewvalleywiki](https://stardewvalleywiki.com/List_of_All_Gifts) was not fetched). *Preview:* none, but the villager's reaction line tells you the taste, and the 1.5 social tab records gifts you have given (memory). *Fresh:* two gifts a week per villager (snippet). *Verdict:* loved, but most players play from the wiki's list (memory). *Lessons:* the **five-step taste scale** and the **reaction line that teaches** are the model for a repeat client's tastes. Tastes fixed across saves become a wiki table, so airaider's must be **seeded per campaign**.

**Dwarf Fortress preferences.** Every dwarf likes at least one stone, metal, gem and alcohol, plus more. Crafting with a liked material "tends to yield better-quality goods and a happy thought", and a dwarf's preferences "tend to show up in artwork the dwarf makes" ([DF wiki, Preferences](https://dwarffortresswiki.org/Preferences), snippet). *Lesson:* **the maker's own tastes can bend the work** ("Hedda paints storms"). This gives a crafter a signature: a bonus to fit when the brief matches what she likes.

**The Sims 4 painting.** The Sim's **mood picks the emotional painting** ("for a flirty painting your Sim needs to be in a flirty mood"); **skill, size and inspiration set quality and value**; hover shows "name, quality level, and sell value" ([EA forum](https://forums.ea.com/discussions/the-sims-4-gameplay-en/paint-with-emotion/8689952); [Carl's guide](https://carls-sims-4-guide.com/skills/painting), snippets). *Lesson:* the cleanest precedent for (d): **one axis sets *what* the work is (fit), another sets *how good* it is (skill)**, and both are shown before you sell.

**FFXIV Custom Deliveries (collectability).** *Brief:* a named client's item list. *Score:* each client has a **minimum collectability to accept the item at all**, and "no further bonus rewards will be given for surpassing the maximum". Low, mid and high bands pay more gil and scrip, but **satisfaction gain is fixed once the minimum is met** ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Delivery_System), snippet). *Lesson:* **standing should depend on meeting the brief, and pay should scale with quality**. A cap above the top band stops endless polishing.

**WoW crafting orders.** Customers can set a **minimum quality only on guild and personal orders**, and the commission replaces the old tip ([goldgoblin](https://www.goldgoblin.net/en/professions/crafting-orders/), snippet; full sentiment in E-0090 W). *Lesson:* **a quality floor belongs to a named, personal client**, and the board's failures (unfillable, underpaid) are already guarded against by D-0398 section 5.

**Animal Crossing: New Horizons (Redd's art).** Fakes differ from the real piece by one detail, such as a mug stain or a statue holding a shovel. A fake cannot be resold or donated ([Nintendo Life](https://nintendolife.com/guides/animal-crossing-new-horizons-art-how-to-spot-redds-fake-painting-and-statues), snippet). *Lesson for Roguery:* a forgery's brief is **"match the original on every listed point"**, and one mismatch is the tell. That is the reverse of a creative brief (X covers it).

**Passpartout: The Starving Artist (1 and 2).** You paint freehand, and buyers comment and buy (Steam Very Positive, 2,623 reviews). The sequel was criticised for "unclear art valuation and economy" ([vaporlens summary](https://vaporlens.app/app/1571100/passpartout_2_the_lost_artist), snippet). Buyers' tastes are hidden and loose (memory). *Lesson:* **freeform art with hidden valuation feels arbitrary.** Even a game about artistic freedom is criticised when players cannot see why a work sold.

**Fallen London and Sunless Sea (quality checks).** Broad checks show a **word band tied to a percent**: high-risk 11-30%, tough 31-40%, very chancy 41-50%, chancy 51-60%, modest 61-70%, very modest 71-80%, low-risk 81-90%, straightforward 91-100%. A quality equal to the difficulty gives 60% ([Fallen London wiki](https://fallenlondon.wiki/wiki/Broad_difficulty)). *Lesson:* **words plus a number** read well in text and teach the odds. Good wording for the optional bold stroke (design 4).

**Disco Elysium checks.** White checks show a percentage with listed modifiers and **can be retried after the skill rises**. Red checks are once only ([gamepressure](https://www.gamepressure.com/disco-elysium/skill-tests/zfe3e2), snippet). Players are annoyed when a high-percentage white check fails and cannot be retried ([Steam](https://steamcommunity.com/app/632470/discussions/0/3421061982927019867)). *Lesson:* **show the modifiers beside the number**, so the player sees why. A failed bold attempt should leave the work (not lose it).

**Reigns.** Before you swipe, dots appear over the meters a choice will move, sized by how much but **not showing the direction** (memory; search found nothing). *Lesson:* a **partial preview** is the honest middle between a full preview and a blind guess. We use it for a client's unlearned tastes ("this part touches something she cares about: ?").

### 1.2 Creative-brief and judge-pick tabletop games

**Dixit.** *Brief:* the storyteller's clue. *Score:* if **all or none** of the players find the storyteller's card, the storyteller scores 0 and everyone else scores 2. If some find it, the storyteller and the finders score 3 ([Wikipedia](https://en.wikipedia.org/wiki/Dixit_(board_game)); [rules PDF](https://cdn.svc.asmodee.net/production-libellud/uploads/2022/03/DIXIT_REFRESH_RULES_US-UK-AU_BD.pdf), snippets). *Lesson:* this is the classic **penalty for the too-obvious answer**. The single-player version is **novelty**: a motif the town has heard too often scores less.

**Codenames.** A clue links several words. The **assassin** ends the round for the team that touches it. One critic felt it "could have been removed with little effect"; another said it kept spymasters cautious ([mechanicsofmagic](https://mechanicsofmagic.com/?p=5672), snippet). *Lesson:* a **taboo as instant loss** is either ignored or dominates. A taboo works best as a **heavy, visible penalty** that the player can choose to break.

**Concept.** Clue-givers mark icons from a fixed set. "The limited set of icons forces you to get creative" ([Roll to Review](https://rolltoreview.com/?p=1022), snippet). *Lesson:* **a small fixed tag vocabulary is a creative constraint, not a spreadsheet**, as long as a concept can be reached in several ways.

**Apples to Apples and Cards Against Humanity.** A judge picks the best fit from players' cards (memory). Scoring is the judge's taste, and the fun is reading that judge. *Lesson:* **the client's taste should feel like a person** (a named judge with quirks), but our judge must be the engine's rules, never the LLM. Use the judge pattern only in the flavour of the client's reaction.

**Wavelength.** A hidden target on a dial. The guess scores **4 at the centre, 3 and 2 on the wedges either side, 0 on a miss**, and the other team scores 1 for guessing left or right ([gamerules.com](https://gamerules.com/rules/wavelength/); [UWaterloo](https://uwaterloo.ca/childrens-communication-lab/sites/default/files/uploads/documents/wavelength-qt.pdf), snippets). *Lesson:* **graded nearness on a ring** is intuitive. Moods on a ring give "near" credit for an adjacent mood.

**Calico.** Design-goal tiles score when the surrounding patches meet a rule by **colour OR pattern** (lower score), or by **both** (higher, 11 points on some tiles). Each player reveals 4 goal tiles and keeps 3, and the 20 combinations change how each game plays ([Wikipedia](https://en.wikipedia.org/wiki/Calico_(board_game)); [Opinionated Gamers](https://opinionatedgamers.com/2021/01/07/calico-game-review-by-brandon-kempf/), snippets). *Lesson:* the best precedent found for scoring briefs. **Two ways to satisfy each ask, and a bonus for satisfying it both ways.** Choosing goals (4 shown, 3 kept) fits our "pick 4 to 6 of the week's orders".

**Canvas.** You layer three transparent art cards. Icons on each card are revealed or covered by the order you stack them, and paintings score against **scoring cards that change each game**. Each combination "creates a unique illustration **and title**", and the stacking order changes both the view and the title ([Tlama Games](https://www.tlamagames.com/en/board-games/canvas-second-edition/); [Goonhammer](https://www.goonhammer.com/canvas-a-game-so-beautiful-you-could-literally-hang-it-on-your-shelf), snippets). *Lesson:* this is nearly our idea already built. **Parts carry tags, the composition decides which tags count, the scoring targets change, and the title comes from the parts.** It shows that tag-scored art feels creative when the title and picture come out of the parts.

**Spirit Island element thresholds.** An innate power fires extra levels when elements across played cards reach printed thresholds (for example 3 Sun + 5 Air) ([querki FAQ](https://querki.net/raw/darker/spirit-island-faq/Elements+and+Elemental+Thresholds), snippet). *Lesson:* **counted tags across several parts**, with **tiered thresholds**, give "one more Sun and I hit level 2" tension. Good for a resonance bonus.

**Fiasco.** Playsets deal relationships, needs, objects and locations as tags, and players improvise between them (memory). *Lesson:* **dealt, specific tags are what make an improvised story**. Our Motifs play the role of a playset built from the campaign.

**Blades in the Dark (position and effect).** Effect, meaning how much an action achieves, is judged from **quality and scale** separately from the roll's success (memory). *Lesson:* treat whether the work fits the brief and how much it impresses as two numbers. That is point (d).

**Magic: the Gathering draft signals.** What is still being passed to you tells you which archetype is open (memory). *Lesson:* **the board should signal**. If several clients this season want Grief, Grief Motifs are worth keeping.

**Gloomhaven battle goals.** Each scenario deals 2 secret goals and you keep 1 (memory). *Lesson:* **deal 2, keep 1** makes a hidden goal into a choice.

### 1.3 Design writing

- **Soren Johnson, "Water Finds a Crack":** "Given the opportunity, players will optimize the fun out of a game", and "a single dominant strategy will emerge that drowns out all others" ([designer-notes](https://designer-notes.com/game-developer-column-17-water-finds-a-crack), snippet). This is the reason anti-dominance has to be built into the score itself (section 2e).
- **Giovannetti, "Slay the Spire: Metrics Driven Design and Balance" (GDC 2019):** per-card pick and win rates find the dominant cards (memory). Our lab can log per-Motif and per-tag use the same way.

---

## 2. The five key questions

### (a) What makes tag matching feel creative and not like a spreadsheet

From Canvas, Calico, Concept, Fiasco and Slay the Spire:
1. **The parts are yours and specific.** A Motif is "Varro's last stand at the Drowned Kiln", not "Grief". Canvas and Fiasco feel creative because the tags sit on vivid things. Squad-history Motifs cannot be looked up on a wiki, and each one means something to this player.
2. **Every part carries two tags.** If each part has one tag, the match is a lookup. With two tags, every pick brings something you did not ask for (Calico's colour-and-pattern, Canvas's covered icons). The puzzle is to **cover the asks without bringing a clash or breaking the twist**.
3. **Many routes to each ask.** Concept's fixed icons and Wavelength's ring: Grief can come from a Motif, a Material (black ink) or an approach (Elegy). Near tags give partial credit.
4. **A dealt hand, not the whole catalogue.** Slay the Spire's offers and Balatro's hands. The crafter draws N Motifs this week, so the best answer changes.
5. **The output reads as authored.** Canvas builds the title from the parts, and the LLM writes from the tags the player chose. The player recognises their choices in the name ("The Kiln-Ballad of Varro, sung low").
6. **One interpretive verb.** Let a skilled crafter **reframe** one tag to an adjacent one ("Varro's fall, read as Defiance"). It is the act of an artist, and it is the only part that feels like interpretation.

### (b) How much of the brief should be visible

- **Visible:** Type, 2-3 asks, the twist, the pay by band, and the client's standing. Papers, Please and Calico show that explicit rules stay fun when they bite.
- **Discoverable:** each **repeat client's private tastes** (2 Loves, 1 Hate, 1 quirk), taught by reaction lines and kept in a journal (Stardew), and **seeded per campaign** so a wiki cannot hold them.
- **Never blind:** the preview shows the **band range** that unlearned tastes could cause ("Good, could land Fair to Superb"), and a Reigns-style marker on parts that touch a hidden taste. Coffee Talk, Strange Horticulture, Passpartout and Moonlighter all show that a single hidden right answer, or hidden valuation, turns into lookup or frustration.
- **The ratio:** about **80% of the score visible, 20% hidden**, with the hidden share falling as standing rises.

### (c) How to score a twist or taboo

Twists are best **visible, structural and breakable at a cost**. An instant loss (Codenames' assassin) is either ignored or dominates. Four types, each scored differently:
- **Forbid** ("nothing with Fire"): any part carrying the tag **caps the band at Fair** and costs −1 standing. It is previewed in red. It can be broken deliberately by the bold stroke (design 4).
- **Require** ("must include a Holy part"): if missing, the band is capped at Fair.
- **Limit** ("small: at most 2 parts", "cheap: Material ★2 or less"): enforced at composition, so the work cannot be committed outside it and nothing needs scoring.
- **Flip** ("he wants Glory, but from the losing side"): the asked mood is scored against the **opposite** mood on the ring. It changes which Motifs fit, with no extra rule.
Absence is Cultist Simulator's `aspect:0`, so the engine needs nothing new. Twists matter because they **forbid the part the player most wants to use** (the engine should prefer twists that hit a tag the player holds in strength, because that is where they bite).

### (d) How the maker's skill interacts with fit

The Sims, FFXIV and Blades agree: keep two numbers.
- **Fit** (the brief) decides **whether the client is satisfied** and the **standing** gained. FFXIV: satisfaction is fixed once the floor is met.
- **Craftsmanship** (crafter skill plus Material star, as for Pieces in D-0396) decides **how much it pays and how much Prestige it earns**, and sets the **slot count**: how many parts the work can hold, which is how many asks it can cover.
- Result: **a great artist with a bad fit** makes a fine work the client turns down or pays little for. It keeps its value as a Piece for a slot or the open market ("a fine piece, but not what I asked"). **A poor artist with a perfect fit** satisfies the client, gains standing and earns modest pay. **Masterworks need both.** Skill also unlocks tools: an extra Motif draw, a reframe, a reading of the client.
- **Dwarf Fortress twist:** each crafter has one **signature taste** (a mood or subject). When it matches an ask, fit gets +1 and the flavour mentions it, so "who paints this" matters beyond the numbers.

### (e) How to avoid one dominant solution

1. **Motif wear (Dixit's too-obvious rule as novelty):** a Motif delivered in a work steps down from Fresh to Known to Worn. A Worn Motif scores **near** instead of hit. New quests make new Motifs, so commissions feed the quest loop. Wear recovers slowly, for example one step per 8 weeks.
2. **No repeat to the same client** (Book of Hours): a client will not accept a Motif they already bought.
3. **The ring of moods:** no mood fits every brief, and opposite moods clash.
4. **Dealt hand:** a fresh draw each week, sized by skill.
5. **Briefs pushed toward what is scarce:** the fill-path check (D-0395) guarantees one fillable route. The deal leans toward asks that the player's strongest Motifs do **not** cover, so the twist and asks rotate.
6. **Logging:** the lab logs use per Motif and per tag, Giovannetti-style, and flags any tag above about 25% of hits.

---

## 3. Tag vocabulary assumed by the designs

To keep the mock-ups concrete. This is a placeholder for the designer and is kept small, following Concept.

- **Mood ring (8, adjacent = near, opposite = clash):** Glory, Joy, Desire, Longing, Grief, Dread, Wrath, Defiance (and back to Glory). Opposites: Glory–Grief, Joy–Dread, Desire–Wrath, Longing–Defiance.
- **Subject (from the campaign):** a Merc, a Foe, a Place, a Battle, a Beast, the Company. A Motif's subject is a named entity, so an ask can be generic ("a Battle") or named ("the Saltreeve flood").
- **Element (5, D-0396):** Fire, Frost, Lightning, Holy, Dark.
- **Style (D-0396 Style family, about 6):** Courtly, Rustic, Grim, Exotic, Antique, Bawdy.
- **Parts:** a **Motif** (from the history log, 2 tags: mood + subject, sometimes an Element). A **Material** (by Kind: pigment and canvas, vellum and ink, period paper and seal; gives a Style or Element tag plus its star). An **Approach** (chosen; sets the Type and one tag: Portrait, Ballad, Elegy and Satire for Artistry; Chronicle, Bestiary, Map and Treatise for Lore; Copy, Pastiche and Provenance for Roguery).

---

## 4. Five scoring designs

Each design gives the formula in plain words and a text mock (brief, parts, preview, commit, result).

### Design 1. The Ledger (Calico scoring, three steps per ask)

**Formula.** Type must match (gate). For each ask: **hit 2** (a part carries the exact tag), **near 1** (an adjacent mood on the ring, or the generic subject when a named one is asked, or a Worn Motif), **miss 0**. **Resonance +1 per ask that two different parts both hit** (Calico's "both"), at most +2. **Clash −1** for each part carrying the opposite of an asked mood. **Twist broken:** the band is capped at Fair. **Fit** = the sum. Bands for a 3-ask brief: **Miss 0-2, Fair 3-4, Good 5-6, Superb 7+**. Pay = offer × band% (Miss 0, Fair 60, Good 100, Superb 130) × Craft multiplier (by the work's star: ★1 0.8, ★2 1.0, ★3 1.2, ★4 1.45, ★5 1.7). Standing: Fair +0, Good +1, Superb +2, broken twist −1.

```
COMMISSION — Mother Ilse (standing 2 · Pious widow)        offer 240g · due wk 36
  Wants: a PAINTING   asks: Grief · a Battle · Holy        twist: nothing with Fire
  Her own tastes: 2 of 4 known  (Loves Antique · Hates Bawdy · ? · ?)
Painter: Hedda (Artistry 3, ★★ talent, taste: storms)   slots 3 + approach + material

Motifs drawn this week (5):
  [1] Varro's last stand at the Drowned Kiln   Grief · Battle(Kiln)       Fresh
  [2] The burning of Saltreeve mill            Wrath · Place · Fire        Fresh
  [3] Dagny's vigil over the wounded           Longing · Merc(Dagny)       Known
  [4] The bell-saint of Orrin chapel           Glory · Place · Holy        Fresh
  [5] The flood at Saltreeve                   Dread · Battle(Saltreeve)   Worn
Approach:  [a] Elegy (+Grief)  [b] Altarpiece (+Holy)  [c] Battle scene (+Battle)
Material:  [m1] Ochre on oak ★3 (Antique)   [m2] Lamp-black ★2 (Dark)

> 1 4 3  a  m1
PREVIEW
  Grief   HIT  Varro's stand + Elegy  → resonance +1
  Battle  HIT  Varro's stand
  Holy    HIT  bell-saint
  Clash   bell-saint carries Glory (opposite of Grief)  −1
  Twist   no Fire ✓
  Fit 2+1 +2 +2 −1 = 6  → GOOD  (her tastes: Antique ✓ Love +1 → could be SUPERB)
  Work ★3 (Hedda 3, ochre ★3)  pay 240 × 100–130% × 1.2 = 288–374g · standing +1/+2
[c]ommit  [s]wap a part  [r]eframe (1 left)  [b]ack
> c
RESULT  "The Kiln Elegy, with the Saint of Orrin Weeping"   ★3
  Mother Ilse: "Oak and old ochre, as in my mother's chapel." (Loves Antique ✓)
  Fit 7 → SUPERB · 374g · standing 2→4 · a hidden taste remains: ?
```

*Strengths:* simple, readable, partial credit, taboo previewed, Calico-proven. *Weak point:* on its own it can drift toward lookup. It needs the hand, wear and reframe of design 3.

### Design 2. Craft × Fit (Balatro chips × mult)

**Formula.** **Craft** = crafter skill + Material star + 1 per Fresh Motif (the "chips"). **Fit multiplier** = 1 + 0.5 per hit + 0.25 per near + 0.25 per resonance, × 0.5 if the twist is broken (the "mult"). **Score** = Craft × Fit. Each client tier prints thresholds, for example Fair 8, Good 14, Superb 20. Pay = offer × band%. In this design Craft sits inside the score, so no separate star multiplier applies.

```
Hedda: Craft 3 + ochre 3 + 2 fresh = 8       Fit ×(1 + 1.5 + 0.25) = ×2.75
Score 8 × 2.75 = 22  → SUPERB (needs 20)
Compare: Master Corvin (Artistry 6) with a poor fit: Craft 11 × 1.5 = 16.5 → GOOD
         Novice Pell (Artistry 1), perfect fit:      Craft 4 × 2.75 = 11  → FAIR
```

*Strengths:* puts (d) in one formula, so both halves matter and neither suffices. The number feels exciting the way Balatro's does. *Weak points:* it is arithmetic in text (E-0088 J warns of this), the thresholds must scale with skill, and a big Craft can buy past a poor fit, which weakens the brief. **Use only if the designer wants a big number.**

### Design 3. Draw, Compose, Reframe (the hand as the act; the Ledger as the score)

**Formula.** The Ledger scores it. The act is shaped by skill. The crafter **draws N Motifs** from the company's history pool (N = 3 + Artistry/Lore/Roguery ÷ 2). The **slot count** is set by Craftsmanship (2-4). There are **R reframes** per week (talent stars), and a reframe moves one tag of one Motif one step on the ring. Material and approach come from stock. **Signature taste:** +1 fit when the crafter's taste matches an ask. **Repeat** (one-click): the engine composes the best Ledger fit from what is dealt and shows it before commit.

```
DRAW — Oswin the scribe (Lore 4 · ★ talent · taste: Grief)  draws 5 · slots 3 · reframes 1
Brief: Captain Varro wants a CHRONICLE   asks: Glory · the Company · Antique
       twist: FLIP — "tell it from the side that lost"  (Glory scored as Grief)
  [1] The rout at Brennock Ford       Grief · Battle · Company   Fresh
  [2] Oswin's map of the Kiln drifts  Dread · Place              Fresh
  ...
> reframe 2 Dread→Grief   ("the drifts, drawn as a grave-chart")
PREVIEW  Grief(flipped Glory) HIT×2 +res · Company HIT · Antique near (vellum is Rustic)
         Fit 2+1+2+1 = 6 · Oswin's taste (Grief) matches an ask +1 → 7 SUPERB
```

*Strengths:* the dealt hand gives freshness, reframe gives interpretation, signature taste makes the crafter matter, and Repeat covers low-attention weeks. *Weak point:* the most authoring and UI of the five. The Motif pool must be large enough early (see risks).

### Design 4. The Bold Stroke (an optional, visible gamble)

**Formula.** After the preview, the player may add **one bold part**: one that breaks the twist or carries a clash. The engine shows the odds as a Fallen London word plus a percent: **chance = 50% + 10% × (crafter skill − client Rigidity)**, Rigidity shown as Strict 4, Set 3, Open 2 or Curious 1, clamped to 10-90%. **Success:** the twist is forgiven, the band rises one step and the work gains the **Daring** Style (+Prestige). The client's line explains it ("I said no fire. This fire is grief."). **Failure:** the band becomes Miss and standing −1. **The work stays yours** (a Piece for a slot or the market), so nothing is destroyed (D-0398: never destroy). The chance is fixed by seed, so reloading does not change it.

```
BOLD STROKE? add [2] The burning of Saltreeve mill (Fire — breaks "nothing with Fire")
  Hedda Artistry 3 vs Mother Ilse Rigidity 4 (Strict) → 40% · tough
  win: SUPERB+Daring 374g, standing +2, Prestige +1   lose: MISS, work kept, standing −1
[y/n]
```

*Strengths:* a real bet with clear stakes (Blades, Disco Elysium white checks), it gives Artistry a "genius" moment, and the twist becomes a temptation instead of a wall. *Weak point:* it must stay rare and optional, at most one a week per crafter, or players save-scum and every twist becomes a coin flip. It is a layer on designs 1 and 3, not a scoring system of its own.

### Design 5. The Client's Tastes (Stardew gift tastes, for standing)

**Formula.** Every repeat client has a seeded **taste card**: **2 Loves (+1 fit each), 1 Hate (−2), 1 Quirk** (examples: "pays +20% for her own family's Motifs", "hates repeats: −1 for any Known Motif", "Curious: Rigidity 1", "likes it small: +1 if ≤2 parts"). The visible brief draws its asks from the client's type, and the tastes are a hidden layer on top. **Learning,** in three ways: (1) **delivery reveals** each taste the work touched, with a reaction line, as in Stardew; (2) **Sound out** costs one Negotiation or Insight action from a social merc and reveals one taste (FFXIV-style capped weekly action); (3) **standing 3** shows one Love on her briefs as a hint, and **standing 5** reveals the whole card and unlocks a **Grand Commission** (bigger offer, 4 asks, a story beat, as with FFXIV's satisfaction cutscenes). **Standing:** Fair +0, Good +1, Superb +2, Hate touched −1, broken twist −1. Ranks at 3, 6, 10 and 15 unlock better offers, a supplied scarce Material and a referral to a new client.

```
CLIENT — Mother Ilse, pious widow of Orrin           standing 4 ▓▓▓▓░░ rank 1 (next 6)
  Loves   Antique ✓ (learned wk 31)   · Holy ✓ (sounded out wk 33)
  Hates   Bawdy ✓ (learned wk 29: "Take that filth out of my sight.")
  Quirk   ?  (deliver 1 more Good+ work, or Sound out)
  Bought  Varro's last stand (wk 34) — will not buy it again
  Tags in her briefs so far: Grief ×3 · Holy ×2 · a Place ×2
```

*Strengths:* turns commissions into **relationships**, as the designer wants (Stardew as "basically our framework for requests"). Knowledge is a form of progress, and the per-campaign seed keeps it off the wiki. *Weak point:* it is a layer, not a scorer. With too many clients, the journal turns into homework. Cap it at about **6 repeat clients per family** in play at once.

---

## 5. Fit bands and what the player sees before committing

**Recommended bands (Ledger fit, 3-ask brief; 2-ask briefs shift every threshold down by 1):**

| Band | Fit | Pay | Standing | What the client says (LLM, in the band's voice) |
|---|---|---|---|---|
| **Miss** | 0-2 | 0 (the work is kept as a Piece) | 0 | polite refusal; names the ask it missed |
| **Fair** | 3-4, or any broken twist | 60% | +0 | accepts, names one disappointment |
| **Good** | 5-6 | 100% | +1 | pleased |
| **Superb** | 7+ | 130% | +2 | delighted, names the part she loved |

Above Superb there is no more pay (FFXIV's ceiling), so polishing beyond the brief stops paying. Work star scales the pay on top (Craft multiplier).

**The preview shows, before commit:**
1. **Each ask, line by line:** HIT, NEAR or MISS, plus **which part** covers it. This is the main readout.
2. **Resonance, clash, signature taste, twist** each on its own line, with the reason (Disco Elysium's listed modifiers).
3. **Fit total and band**, and the band **range** that unlearned tastes allow ("GOOD, could be FAIR to SUPERB"). Parts that touch an unknown taste get a **"?" marker** (Reigns-style partial preview).
4. **Pay and standing for each band in the range.**
5. Swapping a part shows the new preview at once. Commit is a separate key.

**Hidden from the preview:** only the client's unlearned tastes, and the roll of an optional bold stroke (shown as odds).

---

## 6. Learning a repeat client's tastes

- **Seed per campaign.** Each client archetype (pious widow, guild master, bandit lord, scholar) has a **taste pool**, and the engine deals 2 Loves, 1 Hate and 1 Quirk from it, within the archetype's bias (a widow leans to Holy and Grief but might Love Bawdy, as a surprise). The archetype biases the tastes and makes them guessable in spirit. The seed means the specifics must be learned anew each campaign.
- **Reaction lines teach.** As in Stardew, the delivery line names the triggered taste in fiction, and the journal records the tag in brackets. The engine supplies the tag, and the LLM writes the line around it.
- **Three routes, priced:** deliver (free, slow), Sound out (one social action, which gives Negotiation and Insight mercs a reason to exist), and standing (passive hints at rank 3, the full card at rank 5).
- **Tastes drift late.** At high standing a client can **shift one taste** after a story event (a widow remarries: Hate Bawdy → Love Desire). This keeps a solved card alive over 240 weeks. Shown as "Ilse has changed since the wedding: one taste is new (?)".
- **Standing gives:** better offers, Grand Commissions, client-supplied Materials (D-0398 rule 10), referrals (new clients) and one **story beat** per rank (FFXIV). Never progression gates (D-0398 rule 3).

---

## 7. Risks

1. **Spreadsheet drift.** The Ledger alone becomes "find the three hits". Mitigation: dealt hand, two tags per part, Motif wear, twists aimed at the player's strongest tags, reframe. Test: a blind text playtest. If players describe it as "sorting", the mitigations are too weak.
2. **Guessing hidden information.** Too many hidden tastes, and it becomes Passpartout's "unclear valuation". Mitigation: about 20% hidden, the range always shown, tastes revealed on delivery.
3. **A thin early Motif pool.** Week 1 has no history. Mitigation: about 8 seeded **founding Motifs** (the company's origin, each starting merc's backstory, the hometown) and quests designed to make 1-2 Motifs each.
4. **Tag vocabulary bloat.** Each family needs only mood (8), element (5), style (about 6) and subjects (entities). Any more and the player cannot keep it in mind (E-0089 K: about 10-15 nouns).
5. **Bold stroke abuse.** Seeded rolls, at most one a week per crafter, odds clamped.
6. **LLM drift.** The LLM must receive the chosen tags and the band as fixed facts, and write only the name and lines. A context-free verifier checks the name against the tags (memory rule). The title is assembled from the Motif names first (Canvas), so a broken LLM call still produces a name.
7. **Families blur together.** Roguery's forgery brief is "match the original", the reverse of a creative brief (X). The same Ledger can score it: the original's tags are the asks, and any extra tag is an anachronism clash. Risk sits in detection instead of taste. Check this against X.
8. **Volume.** Each commission is several decisions. At 15 minutes a week, cap commissions at about 2 per family per week, and offer Repeat (the best composition from what is dealt) as the low-attention path.

---

## 8. Ranked recommendation

1. **Adopt: Design 3 (draw, compose, reframe) as the act, scored by Design 1 (the Ledger), with Design 5 (client tastes) as the relationship layer.** This combines the parts that work in Calico (three steps per ask, a bonus for "both"), Canvas (parts make the title), Stardew (taste learning) and FFXIV (standing on the floor, pay on quality). Craftsmanship sets slots, draws and the pay multiplier. Fit sets band and standing. That answers (d) without one swamping the other.
2. **Add later: Design 4 (bold stroke)** as Artistry's signature (and maybe Roguery's, as a "risky flourish"), once playtests show twists feel like walls.
3. **Hold in reserve: Design 2 (Craft × Fit).** Use it only if playtests say the Ledger feels flat and the designer wants a big number. Its formula is the fallback for (d).
4. **Reject:** single-answer prose briefs (Coffee Talk, Strange Horticulture), binary aspect thresholds (Cultist Simulator), hidden valuation (Passpartout, Moonlighter) and taboos as instant loss (Codenames' assassin).

**Per family (to check with X and Y):** Artistry is Ledger + bold stroke, with moods dominant. Lore is Ledger with **subjects** dominant (a named Place or Foe, the map taste), and a work's accuracy can come from Motifs actually lived. Roguery is Ledger reversed: the original's tags are the asks, extra tags clash, and the risk is detection (X).

---

## 9. Gaps

- **No playtest evidence** that the Ledger plus a dealt hand feels creative in text. Next step: a 10-brief blind playtest lab (Sonnet as the stand-in player, Opus judges), logging per-tag hit shares and band spread.
- **Book of Hours visitors and commissions** could not be confirmed past a guide snippet (403). Weather Factory's own post confirms the aspect rules only.
- **Balatro's base-game preview, Reigns' dots, Hades duos, Stardew's social tab** come from memory.
- **Calico's exact tile values:** only the "OR / both, 11 points" snippet.
- **Band thresholds and pay percentages** are judgment, not taken from a source. They need the balancer.
- **No source found** for scoring a creative brief by a judge in a single-player video game, beyond Passpartout's negative example. The tabletop games are the precedent, and that is a real gap.
- **Motif generation** (which events become Motifs, how their tags are chosen) is Y's question. This note assumes Motifs carry 2 tags, about one of them a mood.
