# Y. Story-driven artifacts: when the game's own history becomes the work

Research note for E-0091 (agent Y). Question: in games where the game's own events become artifacts, art, books, songs, histories or legends, or where players commission creative works about what happened, **do players value generated flavor tied to their own history, and what makes it matter mechanically instead of being decoration?** Then: how should airaider's freeform commissions (Artistry, Lore; Roguery is note X) build and use a hand of **Motifs** drawn from the squad's history?

Markers: **(memory)** = from the researcher's memory, not checked this session; **(snippet)** = from a search summary only, page not opened. Pages I opened are linked with no marker. The Dwarf Fortress wiki returned HTTP 429 and several wikis returned 403 (StrategyWiki, Prima, the Paradox forum), so some central facts are snippet-level. Games already in `docs/reference/crafting-and-economy-games.md` are reused by name; this note adds only their history-to-artifact side.

---

## 1. Short answer

1. **History as text alone is loved but inert.** RimWorld art stories, Dwarf Fortress engravings and Qud relic names get quoted and shared, but they change no number. RimWorld doesn't even save the description (snippet).
2. **History matters when an event becomes a token you hold, choose and spend:** Sunless Sea's story cargo, combined and sold; Thousand Year Old Vampire's five-memory cap; Disco Elysium's thought slots; CK3 Legends bought with Prestige for dynasty bonuses; CK3 artifacts upgraded by their own history.
3. **Matching a work to a taste is the closest precedent for a brief** (Warband poems to a lady's personality, CK3 poem themes to effects, Sims 4 mood paintings). **No game found scores a client brief against the player's own history**; the parts exist separately, so the combination is new and untested, not contradicted.
4. **The LLM's safe role is airaider's current one**: the engine picks the facts and owns the outcome, the model writes, the text is frozen (Infinite Craft's cache, AI Dungeon's keyword cards). Outcome-by-model (Suck Up!, Mixed) and hidden AI text (The Alters' backlash) are the failures (snippets).
5. **Freshness comes from turnover, not size**: DF's repeated engravings until the pool was widened (snippet), TYOV's forced forgetting, Microscope's one Legacy per player.

**Recommendation in one line:** a **Chronicle** of recent notable events (rolling, about 12 weeks) plus a few permanent **Legends**. The engine deals each artist a hand of 5 Motifs per brief. The player picks 1–3 Motifs, a Material and an approach. The engine scores tag fit, Fame and Novelty, and Motifs **wear out with use**. Lore can turn a fading Motif into a permanent Legend. One LLM call per finished work, in the existing end-of-week batch, written only from the chosen Motifs' facts.

---

## 2. Survey

Each entry covers: how history becomes the work; who authors it; what the player decides; what the work does; how players reacted.

### 2.1 Colony and management sims

**RimWorld (art).** Every sculpture of Excellent quality or better has a "semi-randomly generated story based on past events in the colony and pre-written story segments" ([Sculptures](https://rimworldwiki.com/wiki/Sculptures)). The stories can draw on killings, social fights, drunkenness, surgeries, captures and recruitments, high skill levels, psychotic breaks, roof collapses and animals trained. They mix in random filler such as "a portrayal of a cube", and the wiki notes the grammar "can produce humorous results" ([Art](https://rimworldwiki.com/wiki/Art)). *Author:* the engine's grammar (RulePacks). *Player decides:* who sculpts, the material, and whether to wait for Inspired Creativity on a grand sculpture. *Does:* beauty, room impressiveness, market value with a cap. **The story does nothing.** *Reaction:* a storytelling hook players share. Descriptions aren't saved, so the Art Reroll mod is the only way to change one (snippet, Steam discussions). Ideology's lore text is "Entirely cosmetic" (snippet, [Precept](https://www.rimworldwiki.com/wiki/Precept)). Lesson: **the colony's events are the right raw material; a story with no effect is a curiosity.**

**RimTalk and EchoColony (RimWorld mods, 2025).** An LLM (Gemini or a local model) writes pawn dialogue from each pawn's personality, mood, thoughts and situation. An add-on, Lucid Chronicle, summarizes memories so the model has history to draw on (snippet, [Game*Spark](https://www.gamespark.jp/article/2025/08/25/156429.html)). *Author:* the LLM, with the engine supplying the facts. *Does:* flavor only. *Reaction:* covered widely in the Japanese press, and still being updated in 2026. Lesson: there is demand for **history-aware LLM flavor in exactly this genre**. Note that the modders had to add a memory summarizer: the model needs a curated record, which is what our Motifs would be.

**Dwarf Fortress (engravings, artifacts, written works, Legends).** Engravings at normal quality usually show random world things. Higher-quality engravings more often depict the fortress's own history, for example an axedwarf's stand against goblins (snippet, DF2014:Engraving). Figurines do the same (snippet). Since 0.42 the world generates written works with an author, a title and a form (essays, manuals, poems, musical compositions, choreography), collected in libraries. The game generates **descriptions of poetic forms, not poems**, and fans write the poems themselves (snippet, [Fence](https://fencedigital.com/2020/06/08/the-mule-is-burning-dwarf-fortress-poetics-of-endless-context/), [MetaFilter](https://metafilter.com/148240/Dorf-poetry-music-and-dance)). *Author:* the engine. *Player decides:* almost nothing about content. *Does:* value and happy thoughts from fine rooms; books feed scholars (memory). *Reaction:* DF's mythology is built on players retelling these stories (Boatmurdered). Two complaints from the bug tracker matter for us. In 2010, "a handful of foreign events" were engraved "over and over" until 0.34.02 widened the pool. Dwarves also depict **events they could not have known about**, and in 2024 some engravings show **empty** subject text (snippet, Bay12 Mantis). Lesson: **repetition and wrong provenance break the illusion; draw only from what the squad witnessed, and widen the pool.**

**Songs of Syx, Kenshi, Prison Architect.** I know of no system that turns history into works (memory). Song of Syx's lesson here is a balance one: the commission family is fed by history, so it **peaks late**. That fits the "equal ceilings, different peaks" principle (D-0397).

### 2.2 RPGs and tactics

**Wildermyth (Legacy).** When a campaign ends, a promoted hero's "items, transformations, history, and abilities" are saved to the Legacy, "a data store for the player's accomplishments". Legacy heroes can be recruited into later campaigns for Legacy Points, keeping maimings, themes and some event rewards ([Legacy](https://wildermyth.com/wiki/Legacy)). Artifact weapons carry over with the hero (snippet, [Weapon](https://wildermyth.com/wiki/Weapon)). *Author:* hand-written templates filled by events, shown as comic panels. *Player decides:* choices in events, whom to promote, what each hero keeps. *Does:* a recruitable veteran with history; scars are real mechanics (a wooden arm, a wolf form). *Reaction:* reviewers say the attachment comes from heroes persisting and being transformed by events; the mix of hand-written and systemic story "lives on in the player's head" (snippet, [PC Gamer](https://www.pcgamer.com/wildermyth-review/)). The criticism is a finite story pool (snippet). Lesson: **history matters when it changes the unit**, and a ledger of what the squad did is a feature players value.

**Caves of Qud (sultans, relics, gospels).** World generation writes the histories of five sultans. Each relic is tied to a lore fragment ("a mighty weapon that helped a sultan win a decisive battle", a wedding gift), takes its name from that lore, and has 1–4 unique relic powers, with tier tied to the sultan's era. Relic books grant a random skill (70%) or +1 to an attribute (30%) and sell for `100 × tier + 200` ([Relic](https://wiki.cavesofqud.com/wiki/Relic)). *Author:* the engine. *Player decides:* whether to chase a relic. *Does:* real power; the history explains why the item is special. *Reaction:* Qud's generated history is widely praised (memory). Lesson: **a Lore book about a past deed can carry a Skill**. That is a direct model for a Lore Piece's Skill slot.

**Crusader Kings III: artifacts.** Artifacts track their own history and gain **improvements when it meets conditions**: "stolen 5 times or its last 3 owners were murdered", "equipped during at least 15 victorious battles". **Inspirations** (Royal Court DLC) let you fund an inspired guest with gold. The cost scales with the guest's skill, rarity comes from "an average of the relevant skills", effects come from the guest's traits, and some inspirations let "the sponsor... choose" the artifact's type. Artifacts lose durability yearly unless displayed in the court; giving one as a gift grants Opinion ([Artifacts](https://ck3.paradoxwikis.com/Artifacts)). *Author:* the engine. *Player decides:* whom to fund, sometimes the type, where to display it, whether to gift it. *Does:* real bonuses, court grandeur, opinion. Lesson: **commissioning is "pick the artist, pay, maybe pick the type"**, and history can **upgrade** an existing work. This is a precedent for a Piece that grows when its subject keeps winning.

**CK3: poems (patch 1.3).** A Poet character writes procedurally generated poems on five themes: romance, legacy, mourning, strife, incompetence. The theme sets the effect on the recipient: legacy makes them like you and gives a little piety, strife gives prestige, incompetence can torment (snippet, [Dev Diary 50](https://forum.paradoxplaza.com/forum/threads/crusader-kings-3-dev-diary-50-poetry-to-my-ears.1460062/), [PCGamesN](https://www.pcgamesn.com/crusader-kings-3/poetry-pope-hats)). The poem's text can be read afterwards (snippet). *Author:* engine templates that name the recipient. *Player decides:* the theme and the recipient. *Does:* opinion plus piety or prestige. *Reaction:* press coverage enjoyed the "torture by poetry" joke (snippet). Lesson: **theme → effect is a clean, readable mapping**, so our Style tags should each mean one effect.

**CK3: Legends (Legends of the Dead, 2024).** A character who meets a Legend's requirements can pay Prestige and gold to promote it. It has three types (Heroic, Holy, Legitimizing) and three quality tiers (Famed, Illustrious, Mythical), and raising the tier needs the legend to spread, including outside your realm. Other nobles can become cheaper "promoters" for bonuses. Completed legends go to a Legend Library that "will never fade" even after their bonus reach decays (snippet, [Steam changelog](https://steamdb.info/patchnotes/13635082), [Dev Diary 144](https://admin-forum.paradoxplaza.com/forum/developer-diary/dev-diary-144-legends-and-lesions.1624034)). A reviewer says it "goes a long way to help connect you to the rest of your dynasty" but "can just devolve into constant events that I ended up skipping" ([GGRecon](https://www.ggrecon.com/reviews/crusader-kings-3-legends-of-the-dead-review/)). The legend seeds are deeds such as victories, duels and holy sites, written as chapters (memory). Lesson: **deeds → a typed legend with tiers → spread for a bonus → a permanent library** is the closest AAA precedent for a Lore "Legend" Piece. Its failure mode is **event spam**: keep legends rare and action-driven.

**Shadow of Mordor / War (Nemesis).** An orc who kills you is promoted and mentions the kill next time. Captains carry scars from past fights and talk about them, and each has strengths, weaknesses and "a history with the player" (snippet, [GamesRadar](https://gamesradar.com/shadow-of-mordor-excellent-nemesis-system)). *Author:* the engine, with voiced barks. *Does:* history literally changes the enemy's stats. *Reaction:* widely praised as making "everyone's journey... uniquely their own", though some players find the taunts grating over long play (snippet). Lesson: **a recurring foe is a history Motif that gains Fame each time it recurs** (a feud motif). Repetition fatigue applies to recurring text too.

**Battle Brothers.** Named items have random grand names, not history (memory). The obituary screen lists fallen brothers, and a popular mod expands it with backgrounds, traits and stats (snippet, [ModDB](https://www.moddb.com/mods/better-obituary/downloads)). Lesson: in our closest genre neighbour, **the roll of the dead is the history players want to see**. Fallen mercs are prime Motif material (grief, a memorial work).

**Disco Elysium (Thought Cabinet).** Thoughts are unlocked by conversations and events. Internalizing one takes a slot (3 at first, more for skill points) and in-game time, and the result can be a bonus or a trap. Kurvitz described the cabinet as the game's "perk, trait, class and reputation systems all at once" (snippet, [Shacknews](https://shacknews.com/article/114772/how-the-thought-cabinet-works-in-disco-elysium), [GameBanshee](https://gamebanshee.com/39hc9)). Hades' keepsakes do the same for relationships (memory). Lesson: **an event becomes a slotted, mechanical object** with a capacity limit, which is the Piece-slot idea applied to memories.

**Skyrim bards, Dragon Age: Inquisition's Maryden.** Skyrim's songs follow the civil war's politics, and the song set depends on the main quest ([UESP Bard](https://en.uesp.net/wiki/Skyrim:Bard), snippet). The Bards College Expansion mod lets ballad choices paint you as Cunning, Honorable or Ruthless (snippet). Maryden joined "to spread word of the good deeds" of the Herald, and her new songs follow the story (snippet, [wiki](https://dragonage.fandom.com/wiki/Maryden)). Both are flavor only. Lesson: **players like hearing the world sing about them**, and the mod let them **choose the angle**, which is our "approach".

**Mount & Blade: Warband (courtship poems).** You learn poems from travelling bards and recite them to a lady. The relation gain depends on the poem suiting her personality; a poorly matched poem "adds almost nothing" (snippet, Steam threads). The poem-to-personality table was not confirmed (StrategyWiki 403). Lesson: **a work matched to the recipient's taste**, which the player learns. This is the oldest clean "brief fit" precedent in our genre neighbourhood. It is not history-based.

### 2.3 Life sims and narrative games

**The Sims 4 (painting, writing).** Paintings made in a mood can carry that mood as a room **aura**, toggled on the object (snippet, [EA](https://www.ea.com/games/the-sims/news/getting-into-emotions), [Carl's guide](https://carls-sims-4-guide.com/skills/painting)). Writing books by genre pays **royalties** over time, and skill and "bestseller" status drive the pay; mood genres need the matching mood (snippet, [Carl's guide](https://carls-sims-4-guide.com/skills/writing)). *Author:* the engine; the content is a picture and a title. *Player decides:* the genre or style, the mood at the time of work, whether to sell or keep. Lesson: **Type plus mood → an ongoing effect** (aura, royalties) is a simple loop that works for millions of players. Our Style slot to Morale is this.

**Pentiment (Obsidian, 2022).** In Act III, Magdalene paints a town-hall mural whose panels trace the town's history. The player's choices decide what the last panels show, including whether to reveal the truth about the town's founding saints; guides count up to 96 combinations (snippet, [Prima](https://primagames.com/gaming/pentiment-final-mural-endings-guide), [PC Invasion](https://www.pcinvasion.com/?p=347389)). One writer notes "the town doesn't seem to care much either way" (snippet). *Author:* the writers, with the player choosing among authored variants. *Does:* it is the ending, cosmetic. *Reaction:* the game is acclaimed, and the mural is a well-loved summary of the player's run (memory for reception). Lesson: **"truth or flattery" when depicting history is a strong, readable choice.** It is our approach axis.

**Fallen London (Inspired, Working on...).** Creative work runs on progress qualities. "Inspired..." accumulates and is cashed in to accept a Persuasive commission or write works at court, and finishing a novel resets both "Inspired..." and "Working on..." (snippet, [Inspired guide](https://fallenlondon.wiki/wiki/Inspired_(Guide)), [A Tale for the People!](https://fallenlondon.wiki/wiki/A_Tale_for_the_People!)). The player's prior Qualities gate which works can be finished (Renown with Criminals and Urchins at 5 for the novel). Lesson: **the artist's history (qualities) gates the commission's outcome.** Storylets give a text-UI-native form for this.

**Sunless Sea (Zee-stories, port reports).** Voyages produce story cargo. Port reports pay 10–50 echoes plus fuel at the Admiralty, but **only the first report from a port gives the full reward**. Zee-stories alone sell for 10 echoes, while two port reports plus a Zee-story or a Memory of Distant Shores combine into Vital Intelligence worth about 350–500 (snippet, [LP Archive](https://lparchive.org/Sunless-Sea/Update%2008), Steam threads). Lesson: **history as a commodity, with novelty pay (first report only) and combination value.** This is the closest mechanical precedent for "pick Motifs, combine them, sell the work", and its first-report rule is a Novelty mechanic.

**Cultist Simulator / Book of Hours.** Book of Hours' books give Memories when read: the same book always gives the same memory, within an aspect range, and memories are used up in crafting and talking while Lessons persist to raise skills (snippet, Steam discussions). Aspect-tag recipes were already covered in note J. Lesson: **short-lived memories with aspects plus a few lasting ones (Lessons)** are a split we can copy: Motifs fade, Legends last.

**Checked, with no history-to-work system (memory):** Kingdom Come, Wartales, Darkest Dungeon (trinkets and town events are not history-derived), Stardew and Animal Crossing (museums of finds; AC's forgeries are note X), Wandersong, 80 Days (its journal is a travelogue), Forbidden Lands (artifacts "come with its own legend", snippet), Ironsworn (legacy tracks are XP).

### 2.4 LLM and procedural-text games (2023–26)

**AI Dungeon (Story Cards, Memory Bank).** A Story Card loads into the model's context when one of its keywords appears in recent text. Cards are prioritized by "how recently and frequently their triggers were used" and included "as many as will fit". Overly broad triggers waste context. A separate Memory Bank writes a summary every six actions and retrieves the summaries most relevant to the latest action (snippet, [Story Cards](https://help.aidungeon.io/faq/story-cards), [Context](https://help.aidungeon.com/faq/what-goes-into-the-context-sent-to-the-ai)). Lesson: **pick the history by recency and frequency, and give the model only the cards that matter.** Our Motif hand is a player-chosen version of this.

**Infinite Craft (Neal Agarwal, 2024).** Combining two words asks an LLM for the result. Every pair gives the same result for every player, apparently from a cache, and a new result is marked "First Discovery" (snippet, [Wikipedia](https://en.wikipedia.org/wiki/Infinite_Craft), [FlowingData](https://flowingdata.com/?p=73258)). Lesson: **the model invents, the engine freezes the answer**. Cost stays low and results are reproducible, which matches our same-on-reload rule.

**1001 Nights (AIIDE 2023, demo).** The player steers an AI king's storytelling. When keywords like "sword" appear in the tales, they materialize as weapons for the final battle (snippet, [arXiv](https://arxiv.org/abs/2308.12915)). Lesson: text becoming mechanics is exciting but lets the model drive the outcome. **Airaider should run it the other way:** the engine picks the facts, then the model writes them.

**Suck Up! (2023–25).** An LLM plays residents you must talk into letting you in, with a designed trust system. It has Mixed reviews (about 51–61% across snapshots), and stability is the most common complaint (snippet, [Steam](https://store.steampowered.com/app/2726370/Suck_Up/)). Lesson: when the model is the judge, outcomes feel arbitrary and fragile. **Our engine scores; the model never judges.**

**The Alters (11 bit, 2025).** It was criticized for undisclosed generative-AI background text and translations (snippet, [PC Gamer](https://www.pcgamer.com/games/adventure/spitting-in-the-face-of-your-international-audience-the-alters-caught-using-generative-ai-for-background-text-and-translations-despite-not-disclosing-such-on-steam)). AI Roguelite, where the AI determines everything, is the opposite extreme (snippet). Lesson for a Steam game: **disclose the AI and keep an AI-off grammar fallback** (our "off" mode already exists).

### 2.5 Tabletop

**Thousand Year Old Vampire (Hutchings, 2019).** A vampire holds at most **five Memories**, each of up to three Experiences. Every prompt adds an Experience, and a new Memory forces you to **erase an old one**, or move it to a Diary that can itself be lost (snippet, [Wikipedia](https://en.wikipedia.org/wiki/Thousand_Year_Old_Vampire)). Reviewers single out choosing what to forget as the core experience (snippet). Lesson: **a small capped hand of history with forced loss** is itself the drama. This is the best model for Motif expiry, and the Diary is Lore's job.

**Microscope (Robbins, 2011).** A Palette of yes and no items bounds content. Each round has a Focus, and afterwards a player picks a **Legacy**, an element the group enjoyed, which then recurs; each player holds only one Legacy at a time (snippet, [Wikipedia](https://en.wikipedia.org/wiki/Microscope_(role-playing_game))). Lesson: **the player nominates what becomes canonical, with a hard cap.** That is our Legend promotion.

**Dixit (2008).** The storyteller gives a clue for their card. If **everyone or no one** finds it, the storyteller scores 0 and the others 2; otherwise the storyteller and the correct guessers score 3 (snippet, [BarGames101](https://www.bargames101.com/?p=8029)). Lesson: **reward the work that fits the brief without being the obvious literal pick**. This gives a design for the client twist (section 3.4).

**Once Upon a Time, Fiasco, Rory's Story Cubes.** Once Upon a Time gives players story-element cards to play into a shared tale and a secret Ending card to steer towards. Fiasco builds play from relationship, need, object and location elements; Story Cubes deal pictures to weave together (memory). Lesson: **dealt story elements plus a target ending** is the exact shape of a brief plus a Motif hand. Their scoring is social; ours is the engine's.

**Fate (Aspects), Burning Wheel (Reputations), Pendragon (Glory).** In Fate, events become named Aspects that can be invoked for +2 or compelled (memory). In Burning Wheel, deeds earn Reputations used in Circles tests (memory). Pendragon gives Glory for deeds and runs a winter phase of family history (memory). Lesson: **history as a named tag with a number on it** is the tabletop default. Our Motif *is* an aspect.

**Ars Magica (books).** A summa has a Level (the topic depth it teaches up to) and a Quality, and writing Quality is capped by the author's Communication plus virtues. A tractatus has only a Quality. Covenant libraries are a long-term asset (snippet, [Redcap Book](https://redcap.org/page/Book)). Lesson: **a Lore Piece's level comes from what the author knows and its quality from the author's craft**, and books are a library slot with a training use.

**Legacy games (Risk Legacy, Pandemic Legacy, Gloomhaven/Frosthaven).** Winners sign the board, cities get scars, and stickers record events permanently (memory). Lesson: players love **permanent, physical traces of what happened**, and they are rare and earned.

### 2.6 What separates valued from decoration

**What separates "valued" from "decoration".** Three things recur:
- **A choice:** what to forget (TYOV), what to internalize (Disco), what to spread (CK3), what to combine (Sunless Sea).
- **A cost or capacity limit:** 5 memories, thought slots, Prestige and gold, cargo space.
- **A consequence on a unit or a number the player cares about:** veterans (Wildermyth), stats (Nemesis), echoes, bonuses.

Systems with only the text (RimWorld, DF engravings, Skyrim songs) are cherished but passive; players treat them as a bonus, never as a reason to act. Repetition, and history the characters could not know, are the named ways they break.

---

## 3. Synthesis for airaider

### 3.1 What counts as history (the Chronicle)

The engine already knows everything needed: quest results and checks, fights (kills, near-deaths, wipes, retreats), named foes, captives taken, broken or sold, recruits and deaths, injuries, skill-ups, buildings built, clients served. Proposal: a **Chronicle** in which the engine writes one **Motif** record when an event clears a notability bar. That bar holds back the RimWorld problem of "vomiting" counting as a memorable event.

A Motif record holds structured facts, never prose:
- **Kind:** Battle, Feud, Captive, Beast, Fallen, Merc, Place, Deed, Scandal.
- **Subject:** the merc or mercs, the foe, the captive, the place, the quest name.
- **Mood tags (1–2):** Triumph, Grief, Dread, Glory, Lust, Comic, Shame, Pious.
- **Element (optional):** inherited from the foe or ability (a fire drake gives Fire).
- **Skill (optional):** the skill that decided it (a duel won with Swords, a lock picked with Roguery).
- **Fame (1–5):** from difficulty, stakes, crowd (a client's quest is public) and recurrence.
- **Freshness:** decays with age and with each use.

Notable by rule (examples): a hard-quest win; a merc dropping to 0 HP and surviving; a death; a captive taken from a named foe; a check passed at under 30% odds; a first-time foe type; the same foe met a third time (which becomes a Feud and gains Fame, as the Nemesis does); a building's first tier-4. About 3–6 Motifs a week, written for free by the engine.

**Provenance (DF's bug):** a Motif records the mercs who were present. An artist who **was present** gets +1 tier of fit on it ("I was there"). Others can use it at normal fit. Nobody can depict something that never happened to the company.

### 3.2 Five candidate designs for the Motif hand

**M1. Rolling Chronicle plus dealt hand (AI Dungeon recency, Story Cubes deal).** The Chronicle keeps the last ~12 weeks of Motifs (about 40–60). For each brief, the engine deals the assigned artist **5 Motifs**: 3 weighted towards the brief's tags and 2 random, by Fame and freshness. The player picks 1–3. A Motif drops out of the Chronicle after 12 weeks.
- *Fresh at week 200:* yes. The pool is always the last quarter-year, so the hand is always about this campaign's current arc.
- *Weak spot:* nothing lasts. The great early-game feud is gone by week 40.

**M2. TYOV hand per artist (a capped personal memory).** Each artist holds **up to 5 Motifs**. After each week's events they may take one new Motif, and a full hand forces a discard. Their own deeds come first, and they can "hear" others' Motifs at lower fit. Works are made only from the artist's own hand.
- *Fresh:* forced forgetting keeps it moving, and two artists make visibly different works (D-0398's "who crafts matters").
- *Weak spot:* a weekly discard decision for every artist is chore-shaped at 15 minutes a week. It is also more state per merc in the text UI.

**M3. Fame ladder with Legends (CK3 Legends, Microscope Legacy).** Motifs in the Chronicle fade as in M1. **Lore** can **Record** a Motif as a Chronicle Piece (a Literature Piece) before it fades. A Motif that has been used in 3 delivered works, or Recorded at ★3 or better, can be promoted to a **Legend**: permanent, Fame +1, at most **5 active Legends** (Microscope's cap; CK3's library for retired ones). Legends are always offered as a sixth card in the hand, but a Legend in a work costs more (a Lore reagent or gold) and never gains Novelty.
- *Fresh:* recent Motifs churn; Legends are the company's identity ("the Siege of Ashford") and late-game prestige works are built on them.
- *Weak spot:* without a cap, Legends crowd out fresh Motifs (CK3's "constant events"), so the cap is load-bearing.

**M4. Merc-carried memories (Wildermyth, Disco, Hades).** Each merc carries up to 3 **Memories** of their own deeds, shown on the merc card. Artists build works from *subject* mercs' memories; using a merc's memory in a work that is **slotted in that merc's room** gives that merc Morale. A memory used in a delivered work "goes public" and leaves the merc.
- *Fresh:* tied to the roster, which churns.
- *Weak spot:* this is the merc card's real estate, and it overlaps Persona and Bio. It is better as a **source tag inside M1 or M3** ("this Motif is Kael's") than as a separate store.

**M5. Brief-driven deal only (Dixit, no persistent hand).** No visible Chronicle. For each brief the engine deals 5 Motifs from all history, matching to an "obviousness" score. The twist rewards the second-best literal fit (section 3.4).
- *Fresh:* depends entirely on the deal.
- *Weak spot:* the player never plans around history, so the link to it feels arbitrary. It also loses the "record before it fades" play.

**Freshness rules, common to all designs:**
- **Wear:** each use of a Motif in a work lowers its Freshness by one step; at 0 it can't be dealt (DF's repetition fix, Sunless Sea's first-report rule).
- **Client memory:** the same Motif sent to the same client again pays −50% (the client "has heard it").
- **Novelty bonus:** a Motif never used before gives +1 fit; this is Infinite Craft's "First Discovery" as a mechanic.
- **Recurrence:** a Feud or Beast met again refreshes and gains Fame, so a long rivalry is a renewable Motif. This is the only route by which an old Motif comes back.

### 3.3 Type, tags and Piece slots

**Brief → Type.** Artistry makes **Decor** Pieces (Painting, Sculpture, Tapestry) and **Baubles** (Portrait locket, Carved token). Lore makes **Literature** Pieces (Chronicle, Map, Scroll, Treatise, Songbook). Songs need a decision: as a **Songbook** (Literature) they are objects and fit the Piece frame. A live performance is not a Piece, so I recommend songs exist only as Songbooks or as a Piece's text, and Performance stays a social skill (gap 5).

**Tags → slots (D-0396/D-0398 frame; Craftsmanship from the artist's skill sets the slot count):**

| Slot | Comes from | Example | Does when slotted (D-0396) | Does when worn or carried |
|---|---|---|---|---|
| **Style** (at most one) | the work's **mood** plus the approach (Heroic, Grim, Pious, Sensual, Comic, Lurid) | Grief + Faithful gives Style *Elegiac* | Prestige where a room wants that Style; Morale for residents whose taste matches | - |
| **Element** (at most one) | a chosen Motif's element | a Motif about the fire drake gives *Fire* | the building trinket the relic Element gives now | - |
| **Skill** (1–2) | a chosen Motif's deciding skill | the duel won with Swords gives *+Swords* | Lore Pieces in the Library or Training Ground give XP to that skill (Qud's relic books, Ars Magica summae) | a Bauble (portrait locket) worn by the subject merc gives a small Skill bonus |

**Star** comes from the fit score's band (section 3.4), capped by the star band of the Material and the level-cap table. **Level** comes from the highest-Fame Motif used. **Name and tale** are written by the AI from the Motifs (section 3.6).

**What the finished Piece does (pick per work; the commission's client gets the first claim):**
1. **Deliver** to the client: gold plus **standing** with that client. A work about the client's own deed (a "Commission of Praise") also raises the client's standing with *their* faction. This is "a legend that raises a client's standing", and the Flattering approach exists for it.
2. **Sell** at the trader spread (a deliberate dump valve, priced low as Bannerlord's craft-and-dump warns).
3. **Slot at home:** Style gives Prestige and Morale; a work depicting a **captive's defeat**, slotted in the cells, gives Terror (D-0396 already has captive Terror slots).
4. **Memorial or trinket:** a work whose Motif is a Fallen merc, slotted in the barracks, gives everyone who served with them Morale (Battle Brothers' obituary turned into a mechanic). A portrait Bauble carried by its subject gives that merc Morale.
5. **History upgrades (CK3 artifacts, optional, late):** a Piece whose subject merc adds a new Fame ≥ 3 Motif while the Piece is slotted gains +½ star once (the engine checks this weekly; it is a "living" legend).

### 3.4 Engine scoring (so it is not decoration and not a spreadsheet)

The brief has a **Type**, **2–3 tags** (from mood, subject Kind, Style, Element) and a **twist**. Fit is computed like the Alchemy stability bands, so the two families read alike:
- Each brief tag matched by a chosen Motif, the Material or the approach: +2 (a second match on the same tag: +1).
- An "I was there" artist on a Motif: +1. Novelty on a never-used Motif: +1. Motif Fame adds to grade, not fit.
- The twist is a rule over the chosen set. Examples: *"no Fallen of ours"*, *"must feature a captive"*, *"not Comic"*, or the Dixit twist *"Subtle: the client wants it implied"*. Under Subtle, a Motif that matches the subject Kind but **not** the mood counts double, and a perfectly literal set caps at "Good".
- Bands: **Masterwork** at ≥ 90% of the brief's max fit, **Fine** ≥ 70%, **Good** ≥ 50%, **Plain** below. A Plain work still delivers (D-0398 rule 9: quality changes the pay, not the fill).
- **Approach** (one of three; Pentiment and the Skyrim mod's "angle"):
  - *Faithful*: Lore +1 grade; client standing normal.
  - *Flattering*: client standing ×1.5; Fame of Motifs ignored for grade.
  - *Allegorical*: a Motif off the brief's subject Kind still counts at half; Element doubles.
- **Odds shown before commit** (D-0398 principle): the preview shows the band and the slot outcomes. The only roll is a small Craftsmanship roll on the Style quality's star, as the Edits engine's Add does. After delivery, Edits (Hone, Recast) can work the Piece's slots like any Piece.

Why it is not solved: the hand is dealt, Motifs wear, client memory punishes reuse, and the best-fitting Motif is often the one you want to keep for a Legend. That last tension (spend it now or record it) is the TYOV choice.

### 3.5 Text-UI mock of one full commission

```
== COMMISSIONS · week 143 ==  (Artistry, Lore)                     2 of 3 open
[C1] Lady Vessa of the Salt Court wants a PAINTING              due wk 145
     Tags: Glory · Battle · Style Heroic        Twist: "no Fallen of ours"
     Pays: 180g, Salt Court standing +2 · Masterwork: +1 relic ticket
     Fills with: an Artistry merc, a Decor Material (canvas, wood, stone)

> take C1
Assign artist:  1) Mirelle (Artistry 9 · Craftsmanship 3 slots)
                2) Odo (Artistry 5 · 2 slots)
> 1
Mirelle's hand (dealt for this brief; ★ = Fame, ·· = Freshness):
  a) The Breaking of Ashford Gate   Battle · Glory      ★4 ··· (she was there +1)
  b) Kael's Duel with Grisk         Feud · Triumph +Swords ★3 ·· (new +1)
  c) The Drowned Chapel             Place · Dread  Frost   ★2 ···
  d) Tomas Falls at the Ford        Fallen · Grief         ★3 ···  (twist: forbidden)
  e) The Captive Witch of Hollin    Captive · Lust  Dark   ★2 ·
  L) LEGEND: The Siege of Ashford   Battle · Glory      ★5 (costs 1 Gilt Ink)
Pick 1-3 motifs:
> a b
Material:  1) Oiled canvas ★2  2) Marble block ★3 (Style +1 star cap)
> 1
Approach:  Faithful · Flattering · Allegorical
> flattering
Preview:  fit 7/8 (Glory ✔✔, Battle ✔, Heroic ✔ via Flattering, twist ok)
          band FINE (87%) · Masterwork at 90%: add Legend L or switch to Marble
          Slots (3): Style Heroic ★2-3 · Skill +Swords ★2 · (open)
          Lady Vessa standing ×1.5 (Flattering)
          Uses: Ashford Gate ··· → ··   Kael's Duel ·· → · (new, +1)
Commit? (y / back)
> y
Queued. Mirelle spends 1 bench action. The AI writes the title at week's end.

== WEEK 143 REPORT (excerpt) ==
Mirelle finished "Kael Against the Grey Tusk" (Painting ★3 Fine, Heroic,
+Swords). Kael stands on the broken Ashford Gate, blade raised over Grisk's
fallen standard; Vessa's banner flies behind him, larger than it ever did.
Delivered to Lady Vessa: +180g, Salt Court standing +3.
(Kael saw it hung in the Salt Court. Kael Morale +1 this week.)
```

The last line is the subject-merc hook: a delivered work featuring a merc gives that merc a week's Morale. It is small, and it makes the history *about him* matter. AI off: the title comes from the grammar ("{Subject} at {Place}", "The {Mood-noun} of {Quest}") and the tale is a fact line ("Depicts: Kael's duel with Grisk at Ashford Gate.").

### 3.6 The LLM's job (single-shot, in the existing batch)

- **One call per finished work**, in the end-of-week flavor batch (ui-ai.md), schema `{title, tale ≤ 220 chars}`. Inputs: Type, Style, approach, the chosen Motifs' **facts** (names, place, outcome, mood), the client's name and twist, and the artist's Persona line for voice. The model gets **nothing else**, so it can't invent history (DF's "events they could not know").
- Expected volume: 1–4 works a week, so 240–900 short calls a campaign. That is less than the recruit reveals.
- The engine field checks: the title must contain no number, and the tale must name at least one chosen Motif's subject. On failure, the grammar fallback is used.
- Freeze it: the text is saved on the Piece (RimWorld's unsaved descriptions are the anti-pattern). No re-rolls (single-shot rule).
- The Motif records themselves are never AI-written. Their names are grammar ("Kael's Duel with Grisk"), so the hand reads the same with AI off.

### 3.7 Risks

1. **Flavor-only.** If the hand's choice doesn't change the numbers, players will pick by stars and skip the text, as with RimWorld art. Mitigations: Motifs carry the Element and Skill slots; the subject-merc Morale; the memorial and captive Terror uses; Legends cost something. *Check in the playtest:* do players ever pick a lower-fit Motif because of *who* it is about? If never, the hooks are too weak.
2. **Spreadsheet solving.** A visible tag-sum invites "always pick the two Glory cards". Mitigations: the dealt hand, Wear, client memory, the twist family (especially Subtle), and Legends competing with Novelty. The Potionomics "exhausting re-solve" warning (D-0398) applies, so keep briefs to 2–3 tags and the hand to 5–6 cards. Add a one-key **Best fit** auto-pick that runs the solver on the current hand, capped one band below the best proven, as the Alchemy repeat does.
3. **LLM cost and failures.** These are bounded by single-shot, batch, short output and the grammar fallback (section 3.6).
4. **Repetition.** Prose about the same Ashford Gate for the fifth time reads badly (Nemesis taunts). Wear stops it mechanically, and giving the model the work's *other* Motif and the client makes each text differ. Legends will repeat by design; give each Legend use a different angle (the Approach).
5. **History too thin early.** In week 2 there are only 3 Motifs. Seed the Chronicle with the starting mercs' Bio facts as ★1 Merc Motifs, and have early briefs ask for generic tags (any Battle). The family peaks late, which fits Song of Syx's principle.
6. **Event spam (CK3 Legends).** Motifs are written silently to the Chronicle. Only Legend promotion and a Fallen merc's Motif raise a notice.
7. **Steam AI disclosure.** Disclose it on the store page; the AI-off grammar fallback always works (The Alters).
8. **Wrong tone.** Lurid or Sensual Styles must follow the character-art and tone rules; the designer owns tone (memory rules). Show sample tales before building.

### 3.8 Ranked recommendation

1. **M1 + M3 (Chronicle with Legends) with the provenance bonus.** It is a rolling 12-week Chronicle written by the engine, a dealt hand of 5 per brief, Wear and client memory, Lore's **Record** as the "diary", and up to 5 Legends as the company's permanent identity. It is the best mix of freshness, history that matters, a choice with a cost (spend a Motif now or Record it), and low UI weight. Lore gets a second, unique verb (Record), which gives Lore a "thing of its own" as D-0397 asked.
2. **Add M4 as a tag inside M1, not a store:** each Motif names its mercs; the subject-merc Morale on delivery and the portrait Bauble give the roster hook without a new merc-card panel.
3. **M5's Dixit twist as one twist type among several**, not as the whole design.
4. **M2 (a TYOV hand per artist)** only if playtests show artists feel interchangeable. It is the strongest "who crafts matters" option, but it costs a weekly chore.

Scoring per section 3.4; slots per section 3.3; the LLM per section 3.6. Build slice: the Chronicle writer (engine), a 3-tag brief, a 5-card hand, scoring and preview, one Type per skill (Painting and Chronicle), delivery only. Legends, memorials and history upgrades come in a second slice.

### 3.9 Gaps

1. The **Dwarf Fortress wiki was rate-limited (429)**: engraving and written-work facts are snippet-level. Artifact image descriptions and DF performances in taverns are memory.
2. The **Warband poem-to-personality table** and the **CK3 Legend seeds and chapters** were not confirmed (403 and 500 on fetch).
3. **No player data** on long-run value of LLM flavor tied to history. RimTalk's popularity and the backlash against The Alters are the only signals, and they point in opposite directions (wanted when chosen and disclosed, resented when hidden).
4. **No game found that scores a freeform brief against the player's own history.** The pieces exist (Warband taste fit, CK3 theme effects, Sunless Sea history cargo, TYOV capped memory), but the combination is untested. A paper prototype of section 3.5 with the designer, plus a small Sonnet lab on the tale writer (single call, fact-only input), should come before any build.
5. **Songs:** a Songbook Piece or not a Piece at all. This is a designer call.
6. Note X (forgery) and note Z (tag-matching scoring) may change section 3.4. In particular, a Roguery forgery would use a **false** Motif (an event that did not happen), which this Chronicle design can represent as a Motif with a "Fabricated" flag and a detection risk.
