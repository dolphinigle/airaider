# X. Forgery, counterfeiting, disguise and deception as a commission act

Agent X, E-0091, 2026-11-06. The question: how do games make forging, counterfeiting, disguising and deceiving into a decision with a readable risk, and what should airaider's **Roguery** commissions (false papers, counterfeit relics, forged seals, disguises) do inside the third crafting family (freeform client commissions, D-0398)?

**Sourcing.** **(read)** means I fetched and read the page; **(snippet)** means a search-engine summary of the page, not the page itself; **(memory)** means a fact I recall and did not confirm this session. Fandom wikis refused fetches (402), and the d20 SRD and the Paradox forum refused (403 and a bot wall). Games already in `docs/reference/crafting-and-economy-games.md` (Blades in the Dark, Dishonored, Kenshi, KCD, Cultist Simulator, Sultan's Game, Recettear) are cited by name, not re-listed. Mechanisms from E-0088 J (the guarantee ladder, the order sheet with factors) are reused where they fit.

---

## 1. Short answer

Forgery in games falls into three groups:

1. **Detection games** (Papers, Please; Contraband Police; Return of the Obra Dinn; Her Story). The player is the examiner. They are useful to us as a **model of what an examiner checks**: a document has a few named features (seal, name, date, issuing place), and a forgery fails on the **first feature that disagrees with a rule or with another document**.
2. **Rules-driven forgery** (D&D 3.5 / Pathfinder 1e Forgery and Linguistics, Shadowrun fake SINs, Blades in the Dark crafting and heat, CK2/CK3 fabricated claims, Fallen London's Suspicion). Here forgery is a **made thing with a quality number, tested against each examiner's skill**, and the examiner's **familiarity** with the original changes the odds. Being caught **feeds a heat track**, not the item's destruction.
3. **Bluffing and social deception** (Coup, Sheriff of Nottingham, Masterpiece, A Fake Artist Goes to New York, Overboard!, Griftlands, Disco Elysium's Drama). These need a **thinking opponent** or authored dialogue. Bluffing an engine is a dice roll in a costume, so they transfer **framing** (declare a claim, the gap between claim and truth sets risk and reward), not their core loop.

**Recommendation for airaider, in one line:** a Roguery commission is a **Tells sheet**: the client's brief names an **Original** (what is faked), an **Examiner** (who will look at it) and a **Purpose** (when and where it will be used). The forger spends a few bench actions raising the **fidelity** of the tells that particular examiner checks. The engine shows the pass chance before commit, and the check is resolved **later, when the client uses it**. A caught forgery costs **Heat** and the client, never the forger or a Piece. A company-wide **Heat** track, with a few readable thresholds that decay each week, is what makes forgery self-limiting, so it cannot become a money printer. Counterfeit relics (a claimed star above the true star) and role disguises are the second and third acts. All of it plays as text.

---

## 2. Survey: what the player does, what makes it a decision, the risk model, the scoring, how long it takes, and whether it works as text

### 2.1 Detection side (the player is the examiner)

**Papers, Please (Lucas Pope, 2013).** You check an entrant's papers against the day's rules and against each other. Discrepancies come in two kinds: **document against document** (name, number or date disagree) and **document against rule** (expired, wrong issuing city, **a forged or missing seal**: wrong shape, orientation, emblem or abbreviation). You click two fields to highlight a mismatch, then detain. Mistakes earn citations: two free a day, then 5 credits each (snippet: [Discrepancies](https://papersplease.fandom.com/wiki/Discrepancies), [Seals](https://papersplease.fandom.com/wiki/Seals), [Citation](https://papersplease.fandom.com/wiki/Citation), [StrategyWiki](https://strategywiki.org/wiki/Papers,_Please/Day_11)). *Lesson:* a document has **a small named set of checkable features**, and each examiner checks only some of them, so a forger who knows **which** can put effort exactly there. The **citation slip** ("Discrepancy: seal emblem") is the model failure report. Text: yes.

**Contraband Police (Crazy Rocks, 2023)** is Papers, Please in 3D: you pair entries for a verdict, then an **audit** lists right and wrong with a rating; repetition is the complaint (snippet: [Gaming.net](https://www.gaming.net/reviews/contraband-police-review-xbox-series-xs-playstation-5-pc/)). **Not Tonight (2018) (memory)** has the same feature check for a nightclub door, and the same fatigue.

**Return of the Obra Dinn (Lucas Pope, 2018).** Fates are confirmed **only in groups of three correct**, which blocks guessing; a reviewer says you must be about 90% sure (snippet: [Digital Trends](https://digitaltrends.com/?p=2251620), [Backloggd](https://backloggd.com/u/wj12p/review/1257502)). *Lesson:* **delayed, batched confirmation** makes the player commit on the odds. Our forgery's truth comes out on the use week.

**Her Story (2015) and Orwell (2016) (memory).** Keyword search of video clips, and choosing which datachunks to upload about a citizen. **Contradiction is the detection signal**, and Orwell is the nearest thing to "choose which details go into the document", but both are deduction for the player, not a forging act.

### 2.2 The made forgery and its consequences (the player is the forger)

**D&D 3.5 Forgery / Pathfinder 1e Linguistics.** The forger rolls **once, secretly**; that result is the target for **every examiner**, each rolling their own check. Reader modifiers: hand unknown −2, somewhat known 0, intimately known +2; a casual look −2; contradicts orders or what the reader knows +2; forging a generic document type +8 if the forger has seen one. Pathfinder Unchained gives +4 for copying an autograph (snippet: [roll20 Linguistics](https://roll20.net/compendium/pathfinder/Linguistics), [AoN](https://legacy.aonprd.com/coreRulebook/skills/linguistics.html), [PRD Society](https://pathfinder.d20srd.org/unchained/skillsAndOptions/consolidatedSkills/society.html)). *Lesson:* **one fidelity number, tested by each examiner with their own familiarity**: the craft act makes a number, the brief's examiner says how good it must be. The **exemplar** (an autograph, a similar document) is a big, nameable bonus, a natural Material. Text: yes.

**Shadowrun fake SINs (4e/5e).** A fake ID has a **rating of 1 to 6**, and **each time it is checked**, its rating is opposed by the verification system's rating (4e p. 267 on a forum: a public terminal 2, a business terminal 3, borders higher). A fan wiki prices it at ¥2,500 per point. A fake that fails is **burned**: it still exists but is flagged (snippet: [SR forum](https://forums.shadowruntabletop.com/index.php/topic,8904.msg157806.html), [fan gear page](https://sites.google.com/view/shadowrunstts/gear/id-credit)). *Lesson:* **a durable deception with a rating, rechecked on every use, priced linearly**, and **"burned" as the no-destroy failure state**.

**Blades in the Dark (crafting, heat, entanglements; read on roll20).** **Crafting** ([page](https://roll20.net/compendium/BITD/Rules:Crafting)): one downtime action and a Tinker roll; quality starts at the crew's Tier and moves −1, 0, +1 or +2 by result; coin buys +1 each; the drawback **Conspicuous** is "+1 heat if it's used any number of times on an operation". **Heat** ([page](https://roll20.net/compendium/BITD/Rules:Heat)): by **job profile**, smooth and quiet 0, contained 2, loud 4, wild 6; +1 for a high-profile target, +1 for hostile turf, +1 at war, +2 if anyone died; **at 9 the crew gains a Wanted Level and heat clears, the excess carrying over**; only prison lowers Wanted. **Downtime** ([page](https://roll20.net/compendium/BITD/Rules:Downtime%20activities?expansion=0)): Reduce Heat clears 1, 2, 3 or 5 by result; acquiring poisons or bombs is +2 heat; entanglements are rolled by heat band, and Arrest can be bought off for 3 + Wanted coin (snippet: [Entanglements](https://roll20.net/compendium/BITD/Rules:Entanglements)). I found no dedicated forgery rule. *Lesson:* **heat comes from the job's profile**, a **threshold converts it into a lasting level**, and lowering heat **costs an action**. It is the best tabletop template for our Heat.

**Fallen London (Failbetter; a text game).** **Suspicion** is one of four menaces. It rises in pyramidal change points; **at 8 you are arrested** into New Newgate, a penalty location you act your way out of, and a **permanent Criminal Record** grows with each trip. Reductions: cards, friends covering, consumables, paid options ("lose half your Suspicion" for 2 Perks), and **"Time, the Healer", −1 CP a week**. Equipment cuts gains, not losses, by at most 2 CP. A Repentant Forger cellmate storylet gives Suspicion −2 CP (read: [Menaces guide](https://fallenlondon.wiki/wiki/Menaces_(Guide)), [Repentant Forger 2](https://fallenlondon.wiki/wiki/The_Repentant_Forger_2)). Players dread the Criminal Record because it never comes down (snippet: [forum](https://community.failbettergames.com/t/advice-on-managing-menace/7464)). *Lesson:* **a menace track works in text**; weekly decay and a penalty you can work off keep it recoverable; **the permanent mark is the resented part.**

**Assassin's Creed II (2009).** **Notoriety per city**: a torn poster −25%, bribing a herald 500 florins for −50%, killing a marked official clears it; a faction cape holds it at zero (snippet: [itstillworks](https://itstillworks.com/12573558/how-to-become-anonymous-in-assassins-creed-2)). *Lesson:* **three heat sinks at three prices**: labour (slow, free), gold, and a risky act.

**Hitman (2016 to World of Assassination).** A disguise fools everyone but its **enforcers**, the NPCs who know the real person or role, marked and listed per disguise; in restricted areas everyone is an enforcer. Absolution's "everyone in the same uniform sees through you" was reworked (snippet: [Disguise](https://hitman.fandom.com/wiki/Disguise), [Blend in](https://hitman.fandom.com/wiki/Blend_in)). *Lesson:* **risk as a named list of who can see through it** reads better than a percentage, and **different roles to the same goal carry different risk**. Text: as a list, yes.

**Crusader Kings II and III.** **Fabricating a claim** is a forged title run as a long council job: the CK2 Chancellor (Diplomacy and luck; the target can bribe or kill him; a total failure alienates the target), the CK3 Court Chaplain (Learning; 1 to 3 years per claim) (snippet: [gamepressure](https://www.gamepressure.com/crusaderkingsii/steward/ze381b), [guildorder](https://guildorder.com/th/games/ck3/guides/claim-fabrication-and-cb-chains)). CK3 schemes show **Success Chance** and **Secrecy** separately, and a discovered scheme loses about 75%; players complain of being "discovered way too often despite 90% success" (snippet: [dev diary 5](https://forum.paradoxplaza.com/forum/threads/ck3-dev-diary-5-schemes-secrets-and-hooks.1289167), [gamewatcher](https://www.gamewatcher.com/crusader-kings-3-schemes-secrets-hooks-intrigue)). *Lesson:* a staffed project fits a weekly loop; **show one pass chance and one heat cost**, not two odds.

**Disco Elysium (2019).** Drama both lies and detects lies. **White checks** retry only after the skill rises by 1 or conditions change; **red checks** are one-shot (snippet: [gamepressure](https://www.gamepressure.com/disco-elysium/can-skill-checks-be-repeated/zee405)). *Lesson:* **retry gated by improvement.**

**Fallout 3 and New Vegas (speech).** FO3's "[Speech 45%]" invited reloads; FNV's "[Speech 45/50]" fixed threshold is called fairer by players (snippet: [Nexus forum](https://forums.nexusmods.com/topic/270202-speech-checks-in-fonv-vs-fo3)). *Lesson:* **a visible have/need reads as fair**; keep luck only at the edge.

**Kingdom Come: Deliverance 1 and 2, Skyrim and Oblivion.** KCD's stolen items carry a red-hand tag; traders refuse them or pay less; **fences pay worst prices from limited funds**; the tag fades in 1–2 in-game weeks (snippet: [KCD wiki.gg](https://kingdomcomedeliverance.wiki.gg/wiki/Stolen_goods)). Skyrim's tag is permanent and sells only to fences (memory). *Lesson:* **capped buyer purses** and **marks that fade**.

**Invisible, Inc. (Klei, 2015).** The alarm rises every turn and from kills. The first version had 20–30 levels with random effects, and players could not tell when a level mattered; the shipped one has **6 levels of 5 silent sub-steps**, and only level changes act, **predictably** (level 2 raises firewalls, level 3 adds a patrol). Klei admits some players still found it unfair (read: [Game Developer](https://gamedeveloper.com/design/game-design-deep-dive-alarm-systems-in-klei-s-i-invisible-inc-i-)). *Lesson:* **few thresholds, silent steps, the next consequence named.**

**Overboard! (inkle, 2021) and Griftlands (Klei, 2021).** Overboard!: lie and plant evidence to escape a murder; NPCs remember, and getting caught ends the day in jail; Metacritic 86/81 (snippet: [PC Gamer](https://www.pcgamer.com/reverse-murder-mystery-overboard-is-a-deliciously-evil-twist-on-the-detective-genre)). It is authored and does not transfer except as "who will examine it and what do they know". Griftlands: negotiation as a second card battle, criticized as too like combat (snippet: [Gameskinny](https://www.gameskinny.com/sqa55/griftlands-guide-what-are-negotiations-and-how-do-they-work)). *Lesson:* do not reskin combat as deception.

**Forgery Craft (unreleased; Steam lists 2027).** You start by altering a signature or date and work up to art that fools museum experts; tools combine; everyday objects **age** a piece; and "a good fake is only half": you must **convince** people through dialogue (read: [Steam](https://store.steampowered.com/app/3012940)). No detection model is described. *Lesson:* **fidelity plus provenance**, and **Age** as its own tell. **Sloppy Forgeries (demo)** scores a painted copy per pixel; a reviewer found it "way too stressful" (snippet: [Steam](https://store.steampowered.com/app/3030560/Sloppy_Forgeries/)). Dexterity copying does not work as text.

**Counterfeit Monkey (Emily Short, 2012).** A parser game: counterfeit objects by **removing letters from words** (pine to pin), bounded by dictionary and legal limits (snippet: [Wikipedia](https://en.wikipedia.org/wiki/Counterfeit_Monkey)). It is loved, pure text, but hand-authored puzzle content, not a weekly act.

**Pentiment (Obsidian, 2022).** Scriptorium, manuscripts and a secret library at Kiersau Abbey (snippet: [Wikipedia](https://en.wikipedia.org/wiki/Pentiment_(video_game))). **I could not confirm a forging mechanic or a forgery plot.** Use it only for **tone** (seals, charters, hands). **Thief and Dishonored (memory):** no forging act; Dishonored's Chaos level is a heat-shaped consequence track.

### 2.3 Tabletop bluffing and art forgery

**Masterpiece (Parker Brothers, 1970).** Paintings carry **face-down values from $0 (forgery) to $1,000,000**, and a known forgery can be **resold to a player or the bank with its value hidden** (snippet: [Wikipedia mirror](https://ipfs.aleph.im/ipfs/QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco/wiki/Masterpiece_(game).html)). *Lesson:* **claimed value against true value** is the counterfeit relic's idea; **selling to the bank is a faucet**, so ours sell only to collectors who examine.

**Sheriff of Nottingham (2014).** Merchants bag goods, **declare** a count and one legal type, lie and bribe. An inspected **honest** bag makes **the Sheriff pay** 2 per good; a liar loses the undeclared goods and pays 6–9 per contraband card (snippet of an unofficial page: [lehi rules](https://lehi-innovation.github.io/boardgame-rules/rules/sheriff-of-nottingham/); the [CMON rulebook](https://www.cmon.com/wp-content/uploads/2023/06/Rulebook.pdf) not read). *Lesson:* **a wrong accusation costs the examiner**, so a clean inspection should lower our Heat.

**Coup (2012), A Fake Artist Goes to New York (2011), Dead Drop (2015), Modern Art (1992).** Claims are free until challenged (Coup); a fake must blend in and can still win by guessing the subject (Fake Artist); a hidden-card deduction (Dead Drop); an auction market with no forgery (Modern Art) (snippet: [BGA Coup](https://sr.boardgamearena.com/doc/Gamehelpcoupcitystate), [whatsericplaying](https://whatsericplaying.com/2017/08/14/a-fake-artist-goes-to-new-york/), [GeekDad](https://geekdad.com/2014/10/dead-drop/); Modern Art memory). All need human opponents and transfer nothing to an engine.

**Burgle Bros, Chronicles of Crime, Consulting Detective, Fiasco (memory).** A co-op heist alarm that speeds up the guard; scoring by fewest leads or least time; a dice pool tilting toward disaster. Useful only as **heist-as-quest** framing (section 3.5).

### 2.4 Summary table

| Game | Player's act | Decision | Risk / detection model | Scoring | Length | Text? |
|---|---|---|---|---|---|---|
| Papers, Please | compare fields | which discrepancy to flag | discrepancy = feature disagrees with rule or document | citations, 2 free then −5 | seconds per entrant | yes |
| Contraband Police | match entries | pair fields | same, plus audit | per-inspection rating | seconds | doc part yes |
| Obra Dinn | name fates | commit on certainty | confirmed only in threes | completion | hours | yes |
| D&D/PF1 Forgery | roll once | — (GM sets) | each examiner rolls vs forger's result; familiarity ±2, exemplar +8 | pass/fail per reader | minutes | yes |
| Shadowrun fake SIN | buy rating 1–6 | rating vs expected scanners | opposed test every use; **burned** on fail | ¥2,500 × rating | per use | yes |
| Blades in the Dark | score + downtime | profile (quiet vs loud), spend actions on heat | heat by profile 0/2/4/6 + mods; 9 → Wanted Level | coin, rep | per score | yes |
| Fallen London | storylet choices | when to risk Suspicion | Suspicion 8 → prison; −1 CP/week decay; Criminal Record permanent | qualities | per action | it is text |
| Assassin's Creed II | open-world acts | which sink | per-city notoriety; posters 25%, herald 500 fl. 50%, officials | — | real time | sinks yes |
| Hitman | pick disguise | which role | named enforcers per disguise | mission rating | real time | as a list |
| CK2/CK3 fabricate claim | assign councillor | which target, which agent | monthly progress; discovery (Secrecy) separate from success | a claim (casus belli) | months to years | yes |
| Disco Elysium | dialogue checks | when to try | white retry after skill +1, red one-shot | story | per check | yes |
| FO3 / FNV | speech option | invest in skill | % roll (FO3) vs fixed threshold (FNV) | story | per check | yes |
| KCD 1/2 | fence stolen goods | where to sell, when | tag fades in 1–2 weeks; fences low and capped purse | gold | per sale | yes |
| Invisible, Inc. | tactical turns | how fast to move | alarm ticks every turn, 6 levels × 5 silent steps | mission loot | per turn | display yes |
| Overboard! | lie in dialogue | which lie to whom | NPCs remember; caught → jail | survival, inheritance | 8-hour day, replays | yes, authored |
| Griftlands | negotiation cards | which arguments | resolve as HP | win/lose | minutes | yes |
| Forgery Craft | alter, age, persuade | tools, story | not described | money (presumably) | — | partly |
| Sloppy Forgeries | paint copy | strokes | pixel accuracy | per-pixel score | minutes | no |
| Counterfeit Monkey | remove letters | which word | dictionary-word rule | puzzle progress | hours | it is text |
| Masterpiece | auction | bid, resell forgery | hidden value card, $0 forgery | money | 1 hour | yes |
| Sheriff of Nottingham | bag, declare, bribe | lie or not, bribe size | Sheriff inspects; wrong accusation pays the merchant | goods + gold | 1 hour | needs humans |
| Coup / Fake Artist / Dead Drop | bluff | claim, challenge | human opponents | elimination / points | 15 min | needs humans |

---

## 3. Candidate Roguery commission acts for airaider

Common ground, from D-0398's board rules: orders are a bonus, always fillable, about 3 per division per week, a named client with standing, the full reward on the card, quality changing the pay (here: the pass chance), and a skip that costs nothing. The engine deals every number; the AI writes the client's line, the forged item's name and the resolution vignette from engine atoms. Numbers below are **illustrative only**; the balancer sets them.

**The brief is made of four engine atoms** (this is how a "freeform" brief stays fair: the freedom is in the fiction, the score is in tags):
- **Original**: what is faked, from a world table (Bishop's Letter, Guild Charter, Toll Writ, Ducal Seal, Saint's Relic, Courier's Livery). Each Original has 3 or 4 **tells** from five: **Seal** (emblem, wax), **Hand** (script, signature), **Wording** (formulas, names, facts; Lore), **Stock** (vellum, ink, cloth: the Material), **Age** (patina, wear).
- **Examiner**: who will look, with a **Scrutiny** per tell they check (a gate clerk checks Seal 2; a magistrate Seal 3, Wording 3; the Bishop's own secretary Hand 5, the Hitman enforcer and Pathfinder's "intimately known" case). Some briefs carry a **second look** with a stated chance.
- **Purpose**: where and when it is used, which sets the **use week** (1 to 3 weeks later) and the **Heat profile** (quiet: a gaol release at night; loud: a forged deed in a court case).
- **Tone**: mood or register ("must read as urgent", "pious") for flavour; at most it names which tell the client cares about most.

### 3.1 Candidate A: the Tells sheet (forged papers and seals). The core act.

**Sources:** Papers, Please (named features, citation slip), PF1/D&D (one fidelity, examiner familiarity, exemplar bonus), FNV (visible have/need), Obra Dinn (delayed confirmation), E-0088 J candidate 3 (the order sheet with factors).

**What the player does:** assigns a forger (Roguery) and optionally one helper (Lore for Wording and Age, Artistry for Hand and Seal), chooses whether to spend an **exemplar** (a Material of Kind *seal impression*, *specimen hand* or *old vellum*, from quests, fences or a previous job), and spends the forger's **bench actions** (about 3 a week, as Smithing) on the tells this examiner checks. Commit. The engine resolves the check **on the use week** and reports.

**Fidelity per tell** = base from Roguery (for example ⌊level/2⌋) + helper +1 on that tell + exemplar +2 on its tell + 1 per bench action (at most +2 per tell).
**Per checked tell**, margin m = fidelity − scrutiny: m ≥ 1 passes for certain; m = 0 passes 70%; m = −1 40%; m ≤ −2 10%. The pass chance is the product, shown before commit. **"Sure"** when every checked tell has m ≥ 1 (the deterministic floor; luck only at the edge).

**Text mock:**

```
ROGUERY COMMISSION                              from Brother Anselm  (standing 2)
"The Bishop's letter of release, sealed, for my cousin in the abbey gaol.
 He must be out before the feast."                       [AI writes this line]

  Original  Bishop's Letter      tells: Seal · Hand · Wording · Stock
  Examiner  the Gaoler           checks Seal 2, Hand 1        (use: week 51)
            second look: the Prior, 20%, checks Wording 3
  Profile   quiet (night release)       Heat if caught +4, if it passes +1
  Pay       40 now, 60 when it passes                         (labour: 3 actions)

  Forger  Vess   Roguery 4 (base 2)   bench actions 3
  Helper  Odo    Lore 3               +1 Wording
  Exemplar   Bishop's seal impression ×1 in stock   [use: +2 Seal]   (y/n) y

  Spend actions   Seal 0   Hand 1   Wording 2   Stock 0

  Preview          Seal 4   Hand 3   Wording 5   Stock 2
    Gaoler         Seal 4/2 +2 ok   Hand 3/1 +2 ok            -> SURE
    Prior (20%)    Wording 5/3 +2 ok                          -> SURE
    Pass 100%      Heat +1 on use
  [c]ommit  [r]eset  [s]kip
```

Two weeks later, in the week report:

```
Week 51  Brother Anselm's letter passed the gaoler. His cousin walked out at
         Vespers.  +60 gold   Anselm standing 3   Heat +1 (12 -> 13)
```

On a fail, the report names the tell that gave it away (the Papers, Please citation and the Contraband Police audit): `Caught: the Prior read the Wording ("a bishop does not write 'herewith'"). Anselm is in the abbey cells for 3 weeks. Heat +4. No balance paid.`

**Why it is a decision:** three bench actions against four tells, an exemplar worth spending now or saving for a harder examiner, a helper pulled off their own work, and a known but uncertain second look. The best play changes with every examiner, which the board deals.

**Risk model:** detection on **use** (not at delivery), by the brief's examiner. A caught forgery costs **Heat**, the client's standing and the balance; **no Piece, no merc and no material is lost** beyond what was spent. A client with low standing may **name you** (an extra +4 Heat); a loyal client does not, so standing protects. **The client takes the fall**, which is the story: the AI writes their arrest.

**Length:** about 30 to 60 seconds of planning, like E-0088 J's target.

### 3.2 Candidate B: Provenance (counterfeit relics). Claimed star against true star.

**Sources:** Masterpiece (hidden true value, $0 forgery), Forgery Craft (aging, convincing the buyer), E-0088 J's Alchemists **guarantee ladder** (promise more, earn more, pay if it fails), KCD fences (a buyer with a capped purse).

**What the player does:** a collector's brief names a **Legend** (from the world: "a relic of Saint Avel, Holy, any Type, at least ★3"). The player picks an **unbound Piece from stock** of a fitting Type (a found Piece or a made one; a ★2 candlestick) and sets the **claimed star** (★3, ★4, ★5). The forger "dresses" it: bench actions raise **Age** and **Wording** (the provenance letter, a nested Tells sheet with two tells). The collector examines with **Lore**; the **lie gap** (claimed − true star) adds to their scrutiny.

```
PROVENANCE COMMISSION              from Dame Ilse, collector  (standing 1)
"Something of Saint Avel's. The Margrave's chapel has a finger bone; I want better."

  Legend   Saint Avel   Holy   Type any   at least *3
  Examiner Dame Ilse    Lore 3  (scrutiny = 3 + lie gap)
           second look: shown to her rival in 4 weeks, 30%, Lore 4
  Purse    capped at 220 this season

  Base Piece   [3] Pewter Candlestick  *2  Decor  (unbound)
  Claim        *3  pay  90   gap 1  scrutiny 4
               *4  pay 150   gap 2  scrutiny 5    <- chosen
               *5  pay 220   gap 3  scrutiny 6
  Forger Vess  Age +2 (2 actions)  Wording +1 (1 action)  -> Age 4, Wording 3
  Preview  Age 4/5 m-1 40%   Wording 3/5 m-2 10%      Pass 4%   (too greedy)
           at *3:  Age 4/4 m0 70%  Wording 3/4 m-1 40%  Pass 28%
           at *3 with a reliquary exemplar (+2 Wording): Pass 70%
           (before the rival's second look: 30% chance, scrutiny 4 + gap)
```

**Exposure never destroys:** if caught, the collector **returns the Piece and claws back the pay**, Heat +4, standing −2. If it passes, the Piece leaves your stock for good (the honest cost: you gave up a real ★2). The decision is **how big a lie**, which base Piece to sacrifice, and whether to spend a rare exemplar.

**Hard rule from Masterpiece:** counterfeit relics are sold **only to named collectors in a brief**, never to the Market, and never placed for your own Prestige unless the designer rules otherwise (section 4.4).

### 3.3 Candidate C: the Role (disguises and masks). A purpose with several routes.

**Sources:** Hitman (enforcers per disguise, everyone an enforcer in restricted areas), Shadowrun (rating checked per use), Tailoring's Pieces (a Clothes Piece as the base).

**What the player does:** the brief names a **purpose** ("get my man into the Duchess's hunt"); the engine deals **two or three roles** that serve it, each with **access** (how much of the purpose it achieves, which scales the pay) and a list of **enforcers** (who knows the real one). The player picks a role, and the forger and a tailor make the kit: a livery (Clothes Piece, Style slot) plus papers (a small Tells sheet). Each enforcer the client meets is a check against the kit.

```
ROGUERY COMMISSION: A ROLE                 from "Mister Fen"  (standing 0, shady)
"Get my man into the Duchess's hunt. Close enough to speak to her."

  Role          access   enforcers met          kit needs              pay
  Falconer      full     Master of Hawks (5)    livery + writ          120
  Beater        outer    none                   livery                  45
  Guest         full     Steward (3), Herald 2  livery + writ + seal    150
  Pick: Falconer
  Kit   livery Style "Ducal green"  (Tailor Mara, from her Clothes stock)
        writ   Seal 3  Hand 2       (Vess, 2 actions)
  Check vs Master of Hawks: Hand 2/5 m-3 10%  -> he knows his falconers by face
  Pass 10%   (the Guest route: Steward Seal 3/3 70%, Herald Hand 2/2 70% -> 49%)
```

**Why it is different from A:** the player chooses **the route to the purpose**, not just how to spend effort. "The safe route pays less" is a clean, readable trade-off. The kit survives as a Piece (a livery). After a caught attempt it is **burned** for that faction (the Shadowrun state): still owned, still wearable, flagged "known at the Ducal court". It is never destroyed.

### 3.4 Candidate D: Transit Papers (a durable writ checked along a route)

**Sources:** Shadowrun fake SINs (rating, checked every use, burned on fail, linear price), Blades' Conspicuous drawback.

**What the player does:** a smuggler's caravan needs papers good for **three checkpoints over three weeks** (shown with their ratings: river toll 2, city gate 3, ducal bridge 4). The player sets the writ's **rating** (one tell, "rating", raised by bench actions and exemplars) and can choose a **broad** writ (one rating against all) or a **tailored** one (+2 against one named checkpoint, −1 elsewhere). The client pays **an instalment per checkpoint passed**. A failed check burns the writ: payments stop, Heat +2 (the writ is traced to the forgers' quarter, not to you by name).

```
TRANSIT PAPERS                       from Haska's caravan  (standing 1)
  Route    wk 50 river toll 2   wk 51 city gate 3   wk 52 ducal bridge 4
  Pay      30 per checkpoint passed (90 total)
  Writ     broad rating 4 (Vess 2 actions + old-vellum exemplar)
  Preview  toll 4/2 ok   gate 4/3 ok   bridge 4/4 m0 70%   expected pay 81
  or       tailored to the bridge: toll 3/2 ok  gate 3/3 70%  bridge 6/4 ok   expected 72
           (a burned writ stops the route, so an early weak check costs every later instalment)
```

**Why it is worth having:** a multi-week job that brings news every week ("Haska's caravan crossed the city gate"), and the order of checks matters. Its weakness: it is A with a list of examiners, so it should be **a variant of A's brief** (a "route" examiner), not its own act.

### 3.5 Candidate E: the Swap (a forgery plus a heist quest)

**Sources:** Blades (heat by job profile, entanglements by heat band), Burgle Bros and Invisible, Inc. (alarms on the job), D-0398 section 6 (an order may post a quest in the fourth slot).

**What the player does:** the brief asks you to **replace** something ("the abbess's reliquary, with a copy she will not notice"). It needs a Provenance-style copy (B) **and** a posted quest card for the squad in the fourth quest slot. The quest's outcome sets the **profile**: a clean quest is quiet (Heat +1), a fight is loud (+4), a death is wild (+6). The copy's fidelity then faces the abbess on the next feast day.

It uses the most existing machinery and has the best story, but it is also the largest build. Keep it for after A and B are proven.

---

## 4. How forgery differs from honest commissions, and the Heat loop

### 4.1 Honest commission against forgery

| | Honest (Artistry, Lore) | Forgery (Roguery) |
|---|---|---|
| Target | the **client's taste** (subject, mood): a fit score, a gradient | an **examiner's scrutiny**: a pass threshold per tell |
| Who judges | the client, at delivery | a third party, **later**, on the use week |
| Score shape | quality → pay, smoothly | pass chance → pay now plus a balance on pass |
| Failure | lower pay, no aftermath | client caught, **Heat**, lost standing; never a lost Piece |
| Information | the client tells you what they like | the brief tells you **who looks and what they check**; the Original's tells are known |
| Externality | Prestige and standing (public) | **Heat** (a company-wide shadow track) |
| Inputs | Materials as subject matter | **exemplars** (a real seal impression, a hand specimen) as fidelity bonuses |
| Display | can be shown and placed for Prestige | must stay hidden; never sells to the Market |

The same skeleton (a brief from atoms, an assigned crafter, a few bench actions, a preview, then commit) can serve all three skills, which keeps the third family **one engine**. Roguery differs by its **target (an examiner instead of a taste) and its aftermath (Heat)**, which is D-0398's own rule: divisions differ by target and consumer, not by a separate act.

### 4.2 The Heat track (company-wide)

Built from Invisible, Inc. (readable thresholds, silent steps), Blades (heat by profile, a threshold that converts to a lasting level), Fallen London (weekly decay, a recoverable penalty) and AC2 (three sinks at three prices).

- **Scale:** 0 to 20, shown as **5 levels of 4 silent steps**. Only the **level change** does something, and the next consequence is always named on the top bar ("Heat 13, level 3; at 16: the Watch opens an inquiry").
- **Sources (by profile, Blades):** a forgery used and passed +1 (word gets around; quiet jobs +0); a forgery caught +4; named by the client +4; loud profile (court case, a death) +2 more. Shady goods orders on the ratio bench (D-0398's optional Roguery poisons) can add +1.
- **Decay ("Time, the Healer"):** −1 a week. **One passed forgery a week is heat-neutral**; each catch (+4) costs about four quiet weeks; three a week climb a level every two weeks. That rate is the throttle.
- **Thresholds, predictable and never random (Invisible, Inc.):**
  - **Level 1 (4):** cosmetic; the AI flavours rumours.
  - **Level 2 (8):** honest Lore and Artistry clients of high standing offer one fewer order (respectable people keep away).
  - **Level 3 (12):** the Watch takes a cut: Market buy prices +10% while at level 3 or above.
  - **Level 4 (16):** an **Inquiry** next week, as a forced choice card: pay a fine (gold, labour-pegged, see 4.3), **lie low** (no Roguery orders for 2 weeks and the forger idles), or give up a shady client (lose that client's chain). Each clears 8 Heat.
  - **Level 5 (20):** a **Raid**: a defensive event card the squad must answer that week (a quest-like encounter at home) **or** the Salon closes for 2 weeks. Afterwards Heat drops to 10. No items are confiscated or destroyed.
- **Sinks (three prices, AC2):**
  - **Labour:** the **Courtier** Job (Roguery, already at the Salon, design/prestige.md) takes −1 Heat a week per worker as a side effect; or a Roguery merc spends their bench actions "covering tracks" (−2 per action) instead of forging.
  - **Gold:** a **bribe** at the Market or through a shady client: −4 Heat for a labour-pegged price.
  - **Cover:** each **honest** Lore or Artistry commission delivered that week −1 (legitimate work as a front). This rewards running both halves of the family.
  - **The Sheriff rule:** an Inquiry that finds nothing (no forgery used in the last 2 weeks) clears an extra 4 Heat, and the AI writes the Watch's embarrassment.
- **No permanent mark.** Fallen London's Criminal Record is the hated part. If a lasting consequence is wanted, use Blades' Wanted Level only as **a temporary +1 on all Scrutiny for 8 weeks** after a Raid, then gone.
- **Scope:** company-wide for v1. Per town or per faction (AC2's per-city notoriety) is a later layer, and only if the world has towns the player visits.

### 4.3 Gold sink and income principles (Song of Syx labour peg)

- **Pay is labour plus a risk premium.** Base pay = the job's bench actions × the wage-per-action that Smithing and Alchemy use (the same peg), × a tier factor. The **risk premium** is set so that **expected pay minus the expected Heat cost** (the gold price of a bribe for the expected heat) is **about equal to an honest commission of the same labour**. Forgery is then **a different risk profile, not a better income**. Its real draws are the clients, the story and a few rewards honest work cannot buy (section 4.4).
- **Purses are capped** (KCD fences): every shady client has a seasonal purse, and Provenance collectors have one each; the board offers about 3 Roguery orders a week (D-0398 rule 6).
- **No bank buyer** (the Masterpiece loophole): forgeries never sell to the Market. **No counterfeit coin**: printing money is not a product.
- **Sinks that scale with play:** exemplars (bought from fences at labour-pegged prices, or earned from quests), bribes, lost balances on caught jobs, idle weeks while lying low. Each sink is a **choice**, so it reads as a cost with a reason (Blades' coin, the reference list's "a sink with a reason").
- **Escrow split** (40% now, 60% on pass) keeps the income tied to the outcome without a refund system, except for Provenance, where clawback is the honest failure state.

### 4.4 What Roguery can buy that honest work cannot (the reason to do it)

- **Exemplars and shady Materials** as rewards (the shady client pays partly in a seal impression for the next harder job): a ladder of harder Originals.
- **Client chains:** a shady client's standing unlocks harder briefs (a guild charter, then a ducal seal). This is the FFXIV Custom Deliveries shape from D-0398, with a darker cast.
- **Quest leverage (designer call):** a forged writ the company keeps for itself could lower a quest card's check, or open a posted card (a "quiet route" with lower Heat). This touches the quest system and is listed as open.
- **Counterfeit relics in your own Salon (designer call):** a forged ★4 relic placed for Prestige, with a weekly exposure check against visitors' Lore that rises with your Prestige tier, and Heat plus a Prestige drop if exposed. It is tempting, but it is a **Prestige faucet**, so the default is not allowed.

---

## 5. What to avoid

1. **Dexterity or pixel copying** (Sloppy Forgeries: "way too stressful"). It does not survive as text and is not a management act.
2. **The player as examiner every week** (Papers, Please, Contraband Police). Comparing fields is fun for a day and a chore for 240 weeks, and reviewers name repetition. Use the examiner model **inside the engine** and show its result as a citation slip.
3. **Bluffing an AI opponent** (Coup, Sheriff, Fake Artist, Masterpiece auctions). Without a thinking opponent a bluff is a dice roll; keep only the **claim against truth** framing (Provenance).
4. **Two separate odds** shown as one (CK3's success and secrecy; "discovered despite 90%"). Show one pass chance and one Heat cost, both on the card.
5. **Hidden or random consequences** (Invisible, Inc.'s first alarm). Every threshold names its consequence in advance.
6. **A permanent, unremovable mark** (Fallen London's Criminal Record). Everything decays or is bought off.
7. **Destroying things on failure** (D-0398, E-0014). A caught forgery costs Heat, standing and the balance. The forger is not lost, nor is any Piece; a disguise is burned for one faction but kept.
8. **A bank or Market buyer for fakes** (Masterpiece). Only named clients with capped purses.
9. **Forgery strictly better than honest work.** The premium matches the expected heat cost; Heat decay allows about one clean job a week, not three.
10. **The AI judging the forgery.** The AI writes the brief and the vignette; tells, scrutiny and margins are engine tags. A brief whose fiction implies a tell the engine did not deal is an AI error, caught by the context-free prompt verifier, not a scoring input.
11. **Reskinning combat** (Griftlands' critics). The Tells sheet is a budget-over-tells choice, not a card battle.
12. **Save-scum incentives** (FO3 percentages). There is no reload, but also no free retry: a refused or failed brief returns only after the forger or the exemplar stock improves (Disco Elysium's white check).

---

## 6. Ranked recommendation

1. **Candidate A, the Tells sheet (forged papers and seals), as the Roguery act**, sharing the third family's skeleton with Artistry and Lore (brief atoms, crafter, a few bench actions, preview, commit). It has the clearest precedent (PF1/D&D, Papers, Please, FNV, Obra Dinn), it is short as text, and its decision changes with every examiner the board deals. **Build first.**
2. **The Heat track (section 4.2)** with the three sinks and the Courtier link. It is not an act but the system that makes forgery safe for the economy and gives Roguery a shadow track parallel to Prestige. **Build with A**, with at most the first three thresholds at first.
3. **Candidate B, Provenance (counterfeit relics).** It reuses Pieces (D-0396), gives found junk Pieces a use, and its claim ladder is a second, distinct decision. Build second, with the collector-only and clawback rules.
4. **Candidate C, the Role (disguises).** The best use of "purpose" as a freeform brief (several routes to one goal), and it links to Tailoring. Build third, or fold its route choice into A's brief as "the Original can be one of 2–3".
5. **Candidate D, Transit Papers**, as a **variant of A** (a route of examiners, paid per checkpoint), not its own act.
6. **Candidate E, the Swap**, later, once quest postings exist.

**One-line pitch for the designer:** "A shady client asks for a forged thing; the card tells you who will look at it and what they check; you spend your forger's few actions where that examiner looks; two weeks later you hear whether it worked. Getting caught costs Heat and the client, never your people or your things; too much Heat brings the Watch."

---

## 7. Gaps and what I could not confirm

- **Pentiment:** I found no source for a document-forgery mechanic or plot; my memory says there is none for the player. It is cited only for tone.
- **"The Forgery of ..."** from the brief: I could not identify the title meant. The closest real ones are **Forgery Craft** (unreleased, store page read) and **Sloppy Forgeries** (demo).
- **Papers, Please** discrepancy and citation details come from fandom snippets (fetch refused 402); the numbers (2 free, then 5 credits) are unconfirmed against the game.
- **CK3 secrecy and fabrication numbers** (−75% when discovered, 1–3 years) are guide snippets; the dev diary page was behind a bot wall.
- **Blades in the Dark:** crafting, heat and downtime numbers were read on roll20. I found **no dedicated forgery rule** and could not confirm the playbook items (Slide, Whisper) or the full entanglement table.
- **Shadowrun** prices and verification ratings are 4e text quoted on a forum and a fan wiki; 5e wording is unconfirmed.
- **D&D 3.5 / PF1** forgery modifiers are from roll20 and AoN snippets; the d20 SRD page refused (403).
- **Sheriff of Nottingham** penalties come from an unofficial rules page (it flags itself as unverified); the official CMON PDF was not read.
- **Burning Wheel's Forgery skill** (obstacles, linked tests): not found.
- **Memory only:** Thief, Dishonored Chaos, Skyrim and Oblivion speech and stolen tags, Not Tonight, Her Story, Orwell, Modern Art, Burgle Bros, Chronicles of Crime, Consulting Detective, Fiasco.
- **Port Royale and Dominion counterfeit variants:** not searched for lack of budget; I know of no counterfeit-coin mechanic in either.
- **No player data** on heat tracks in **management** sims (all the examples are RPGs, stealth or browser games); whether a weekly −1 decay against +1 per passed job feels right is a balance-sim question.
- All formulas and numbers in section 3 and 4 are **illustrative**; none is balanced, and none has been played as text.
