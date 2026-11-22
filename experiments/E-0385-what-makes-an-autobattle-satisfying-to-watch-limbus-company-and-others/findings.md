# E-0385 findings: what makes an autobattle satisfying to watch

Research only (web, 2026-11-22; an Opus research agent, saved by the coordinator). Tags: **[E]** means a cited source says it. **[R]** means the researcher's own reading, from knowing the games or inferring from the sources. Several key pages (Prydwen, TV Tropes, the GDC Vault talk, the HSR wiki) blocked fetching, so some Limbus and HSR staging details below are [R].

**Verdict.** The games that are fun to watch with no input share one core idea. **The fight is the payoff of a choice made before it, and the screen shows that payoff as it happens, with a few big moments set against many small ones.** Polish (hit-stop, shake, VFX) makes those moments land, but it cannot invent them. Our fight today has the polish shape (a held beat) but no structure for it to carry: every hit is held the same, so no moment is big.

## 1. Games list

| Game | What makes its fight watchable |
|---|---|
| Limbus Company | Clashes. Two attacks meet, coins flip, the loser's coins break one by one, and the winner unloads the rest. Suspense comes before every outcome. [wiki](https://limbuscompany.wiki.gg/wiki/Battle), [HostedGG](https://hostedgg.com/blog/limbus-company-clash-coin-combat-guide) |
| Darkest Dungeon 1/2 | One illustrated pose per attack, a camera push and a narrator line. Crits, Death's Door and resolve checks are the tension beats. [mod thread](https://steamcommunity.com/app/262060/discussions/4/618453594749180956/), [wiki](https://darkestdungeon.wiki.gg/wiki/The_Ancestor) |
| Pokémon | Matchups pay off out loud: "It's super effective!", a separate sound and a bigger hit. [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/It%27s_super_effective) |
| Fire Emblem | A forecast first, then a short side-view duel. The crit cut-in is the signature moment. Engage adds "Break" on a triangle win. [FE wiki forecast](https://www.fireemblemwiki.org/wiki/Combat_forecast), [Engage break](https://www.gamerguides.com/fire-emblem-engage/guide/walkthrough/gameplay/the-weapon-triangle-break-and-chain-attacks-explained) |
| Honkai: Star Rail | Visible weakness icons and a toughness bar. Hitting the weakness empties it, then a "Weakness Break" lands with an element effect. [Sportskeeda](https://www.sportskeeda.com/esports/honkai-star-rail-guide-what-weakness-break-trigger-it), [Icy Veins](https://www.icy-veins.com/honkai-star-rail/elements-and-weakness-break) |
| Balatro (not a fight, but a pure watch phase) | Triggers fire one at a time while a running total climbs. The developer says the joy is "hitting play and waiting to see the score". [video essay transcript](https://amara.org/subtitles/qZaMrU6iDy4J/en/2/download/Balatros%20Cursed%20Design%20Problem.en.srt) |
| Backpack Battles / The Bazaar | Items you placed fire on their own. Watching means seeing your build work, and a stats screen after the fight shows which item did what. [Steam](https://store.steampowered.com/app/2427700/Backpack_Battles), [PC Gamer](https://pcgamer.com/games/roguelike/the-bazaar-could-be-the-future-of-autobattlers-if-it-stops-strangling-itself-to-death-with-its-own-microtransactions) |
| Teamfight Tactics | Riot named "high-impact spells" and "combat clarity" as what makes it "exciting to spectate". [Riot dev post](https://teamfighttactics.leagueoflegends.com/en-au/news/dev/dev-tft-rise-of-the-elements-learnings/) |
| Super Auto Pets | Each step is shown one at a time with big numbers. Players complain when the trigger order is not readable. [Steam thread](https://steamcommunity.com/app/1714040/discussions/0/3086646248547568129) |
| Loop Hero | Tiny fights, high stakes (a death loses most of the loot), so you watch HP closely. [GameSpot](https://gamespot.com/reviews/loop-hero-review/1900-6417656/) |
| Mechabellum | Big armies trade the lead back and forth, and you see why. [PC Gamer](https://www.pcgamer.com/i-cant-stop-playing-this-autobattling-strategy-masterpiece) |
| Gacha auto modes (AFK Arena/Journey, Epic Seven) | The counter-example. Players ask for faster speeds and skips once the outcome is known. [AFK Journey patch notes](https://dotgg.gg/afk-journey/afk-journey-1-2-3-patch-notes/) |

## 2. Part A: core concepts (work with placeholder art)

### Limbus Company (deepest)
- **Clash = suspense before the outcome. [E]** When two skills target each other, both flip all their coins. The lower total loses one coin and they flip again, until one side has no coins left. The winner then hits with its remaining coins. ([wiki](https://limbuscompany.wiki.gg/wiki/Battle)) So every exchange is a short race whose result is shown in steps, never all at once.
- **A forecast, then the reveal. [E]** Before combat the game labels each clash from Dominating and Favored down to Struggling and Hopeless. ([wiki](https://limbuscompany.wiki.gg/wiki/Battle), [Steam](https://steamcommunity.com/app/1973530/discussions/0/4415298919336058623)) Players then watch to see whether the odds hold. Upsets are the stories they retell: "winning a clash you were supposed to lose can swing an entire encounter". ([HostedGG review](https://hostedgg.com/blog/limbus-company-review))
- **Momentum you can see. [E]** Sanity (SP) sets the coin odds: heads chance is 50 + SP, from 5% to 95%. Winning raises SP and losing lowers it, so a winning team "snowballs into higher Sanity and harder hits" while a losing one spirals. At -45 SP a Sinner Panics. ([wiki](https://limbuscompany.wiki.gg/wiki/Battle), [HostedGG](https://hostedgg.com/blog/limbus-company-clash-coin-combat-guide)) A turn of fortune is a number moving on screen, not hidden math.
- **A longer clash hits harder. [E]** Each clash exchange adds damage (clash count 7 ≈ +21%). ([Damage Formula](https://limbuscompany.wiki.gg/wiki/Damage_Formula)) The longest back-and-forth gets the biggest payoff.
- **The matchup is printed on every number. [E]** Each hit carries a word: Fatal (above x1.5), Weak, Normal, Endure, Ineffective, Immune. ([wiki](https://limbuscompany.wiki.gg/wiki/Battle)) "Was that effective?" never needs reading the rules.
- **Stagger = earned break. [E]** Stagger thresholds show as lines on the HP bar. Crossing one staggers the foe for the rest of the turn and the next, and its physical resists become Fatal x2. ([wiki](https://limbuscompany.wiki.gg/wiki/Battle)) You see the goal (the line), the chip-down and the payoff.
- **Multi-hit payoff. [E/R]** The winner's damage is split over several hits, one per coin. ([Damage Formula](https://limbuscompany.wiki.gg/wiki/Damage_Formula)) [R] Each coin is a beat, so a clash win plays as a build-up, a combo and a final hit.
- **Players' complaints. [E]** Long, unskippable animations get tedious late in the game ([Backloggd](https://www.backloggd.com/reviews/everyone/eternity/recent:asc/limbus-company/)). One bad flip can snowball into a loss ([TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/ScrappyMechanic/LimbusCompany)). The devs fixed a bug where heads VFX played on tails, which shows that the coin face is meant to be read ([dotgg](https://dotgg.gg/limbus-company/notice-clash-vfx-issue-identified/)).
- **[R] Why auto still works.** On "Win Rate" auto ([Steam](https://steamcommunity.com/app/1973530/discussions/0/4148446223166455988)) the player has no input, but the clash still shows odds and then an uncertain result in several steps, with a word on every hit. The structure carries the satisfaction, not the player's input.

### Darkest Dungeon
- **[E]** Its suspense beats are rules that pause and reveal: crits, Death's Door (a hero at 0 HP survives each hit on a roll), and the 100-stress resolve check (Afflicted or Virtuous). The narrator comments on crits, kills and deaths ([wiki](https://darkestdungeon.wiki.gg/wiki/The_Ancestor)). Players name the crit and kill lines as favourites ([Steam](https://steamcommunity.com/app/262060/discussions/0/1640915206492463327)).
- **[E] Even DD players found the hold-every-hit too much.** A popular mod removes the zoom on normal hits and skills but keeps it for crits "because when those happen it should be more impactful". Commenters liked the faster combat ([Steam mod thread](https://steamcommunity.com/app/262060/discussions/4/618453594749180956/)). A Nexus mod cuts all combat animations except crits ([Nexus](https://www.nexusmods.com/darkestdungeon/mods/210)), and "x2 combat speed" mods are common.
- **[R]** DD is turn-based with about one action every 2-3 s, and the player waits on their own choice anyway. A hold costs it little. Our fight runs 2-3 actions a second, so the same hold on every hit costs far more.

### Pokémon and Fire Emblem (matchups that pay off)
- **[E] Pokémon:** a type advantage is announced three ways: the text "It's super effective!", a different hit sound (and another for "not very effective"), and the HP drop. A move with no effect plays no sound ([Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/It%27s_super_effective)). One indie dev adds that the number size, shake and tint also change with effectiveness ([itch](https://itch.io/post/5626197)).
- **[E] Fire Emblem:** the combat forecast shows advantage arrows and hit/crit odds before the duel ([FE wiki](https://www.fireemblemwiki.org/wiki/Combat_forecast)). Engage adds "Break": a triangle-advantage hit stops the foe's counterattack ([Gamer Guides](https://www.gamerguides.com/fire-emblem-engage/guide/walkthrough/gameplay/the-weapon-triangle-break-and-chain-attacks-explained)). The matchup becomes an event, not a hidden multiplier. Fans remember the crit animations most ([Serebii forum](https://forums.serebii.net/threads/fire-emblem-critical-hits.114350/)). The devs asked players not to turn fight animations off ([Iwata Asks](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Fire-Emblem-Awakening/Fire-Emblem-Awakening/6-What-Enthusiasm-/6-What-Enthusiasm--724522.html)). Engage still added a toggle, because long animations drag later fights.

### Honkai: Star Rail (weakness break)
- **[E]** Each foe shows its weakness icons and a white toughness bar over its red HP bar. Only hits of a matching element drain toughness. Emptying it deals Break damage and applies an element effect: Fire Burn (damage over time), Ice Freeze (skips a turn), Lightning Shock, Quantum Entanglement and Imaginary Imprisonment (delays) ([Sportskeeda](https://www.sportskeeda.com/esports/honkai-star-rail-guide-what-weakness-break-trigger-it), [Icy Veins](https://www.icy-veins.com/honkai-star-rail/elements-and-weakness-break)). Patch 2.3 made toughness reduction more visible after players asked for it ([SI](https://videogames.si.com/news/honkai-star-rail-update-2-3-features)).
- **[R]** This is the clearest "your matchup pays off" structure: a visible goal, visible progress, then one big moment that changes the fight.

### Balatro, Backpack Battles, The Bazaar, Super Auto Pets, TFT (no-input watch phases)
- **[E] Balatro:** LocalThunk says the joy is in hitting play and waiting to see the score, and he left out a score preview on purpose to keep that ([transcript](https://amara.org/subtitles/qZaMrU6iDy4J/en/2/download/Balatros%20Cursed%20Design%20Problem.en.srt)). Triggers fire one by one, left to right, and the total updates after each. A secondary analysis claims rising pitch per card and shake scaled to score size ([Crosley](https://blakecrosley.com/guides/design/balatro); not developer-confirmed).
- **[E] Backpack Battles:** items fire on their own cooldowns. After combat you see each item's damage and trigger count, and you can replay and pause. Reviewers call its art "functional, focusing more on readability than flashiness" ([Steam/reviews](https://www.wasdland.com/game/backpack-battles-2427700/)).
- **[E] TFT:** Riot said weak spells made the game "much less exciting to spectate". It wanted "high-impact" spells with clear anticipation, and named invisible AoE and tiny fast projectiles as clarity failures. It also called early single-target crowd control "dice rolls" that felt bad ([Riot](https://teamfighttactics.leagueoflegends.com/en-au/news/dev/dev-tft-rise-of-the-elements-learnings/)).
- **[E] Super Auto Pets:** one step at a time, "big red numbers". Players ask for clearer trigger order ([Steam](https://steamcommunity.com/app/1714040/discussions/0/3086646248547568129), [itch](https://itch.io/post/7398948)).
- **[R]** In all of these the play happened before the fight. Watching is satisfying because each event is visibly *your* choice working.

### Loop Hero and gacha auto (the weak cases)
- **[E] Loop Hero:** reviewers split. Stakes make you watch (death keeps only a third of the loot), but the "tiny icons and limited animations are often easy to overlook" ([GameSpot](https://gamespot.com/reviews/loop-hero-review/1900-6417656/), [reviews list](https://pcgamer.com/loop-hero-review)).
- **[E] Gacha auto:** players ask for faster auto and skips (AFK Journey added both) ([dotgg](https://dotgg.gg/afk-journey/afk-journey-1-2-3-patch-notes/)). [R] When nothing is uncertain and nothing you chose is on display, people skip. That is our risk today.

## 3. Making "effective" readable and felt (the designer's fire-vs-fire-weak example)

What the games do as a hit lands:
- **Word on the hit:** Limbus (Fatal/Weak/Endure/Ineffective), Pokémon ("super effective"), FE Engage ("Break"). [E]
- **Sound per effectiveness:** Pokémon. [E]
- **Weakness shown before the hit:** HSR icons, FE forecast arrows. [E]
- **Weakness that builds to an event:** HSR break, Limbus stagger lines. [E]
- **Hit strength scaled by effectiveness:** number size, shake, tint ([itch](https://itch.io/post/5626197)). [E]
- **Element effects shared by every unit, not drawn per unit.** Pokémon move animations are generic effects laid over sprites. Gen I-II front sprites were static, and before Gen VI moves started from fixed points ([Bulbapedia battle effects](https://bulbapedia.bulbagarden.net/wiki/Battle_effects), [sprites](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_sprite)). GBA Fire Emblem stores spell effects ("Battle Effects") apart from class animations and assigns them per item ([FE Universe](https://feuniverse.us/t/looking-for-gba-fe-original-magic-animations/31170)). One indie dev reuses magic effects with only the colours changed. [E] So the fire is the effect's job, and the unit only has to swing.

Ranked by effort for our 2D sprite-sheet game (cheapest first):
1. **Word and colour on the number.** WEAK in big orange at 1.5x size, RESIST in small grey. No art. [R]
2. **Foe reaction by matchup.** A Weak hit plays the hurt pose with double knock-back. A Resist hit keeps the foe in idle with a grey "clink" spark. This uses existing poses and reads instantly. [R]
3. **Three hit sounds:** normal, weak (heavier, with bass), resist (dull clink). [E, after Pokémon]
4. **Weakness icon over each foe** from the start of the fight, using the element icons we already have. It lights up when a matching hit lands. [E, after HSR/FE]
5. **Hit tier drives juice:** a Weak hit gets a longer hit-stop and shake than a normal one (numbers in section 4). [E]
6. **One impact overlay per element** (flame burst, frost shards, spark, poison puff, holy flash): 6-8 frames each, played on the target and shared by every unit. Plus a short lingering status overlay (burning embers on a poisoned or burning foe). About 5-6 small sheets for the whole game. [E pattern, R scope]
7. **An element tint on the attacker's strike frame** (a 2-3 frame colour flash on the weapon). Cheap shader, no new art. [R]
8. **A break gauge plus a break event** (see section 6). This is a small rule plus UI. [R]
9. **Per-unit element attack animations** (a fire mage's own cast). Expensive. Skip in the prototype. [R]

## 4. Part B: polish (after the prototype)

- **Hit-stop, scaled by hit strength. [E]** Sakurai: both parties freeze for the same time, stronger hits freeze longer, and there is a cap. He keeps it shorter than he'd like so the pace holds. The victim shakes (side to side on the ground), the shake starts large and shrinks, and the attacker drifts slightly so the freeze feels alive ([Source Gaming](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)). Smash numbers: Ultimate hitlag = damage x 0.65 + 6 frames, so a 15% hit freezes 15 frames (0.25 s). Electric hits get x1.5. The cap is 30 frames (0.5 s) ([SmashWiki](https://www.ssbwiki.com/Hitlag)). Common guides: light 2-4 frames, medium 5-8, heavy 8-12. Past about 20 frames it feels like a bug, and freezing on every small hit feels "sticky" ([summary of guides](https://coddy.tech/learn/pygame/sound_and_game_feel/hit_stop)). Devil May Cry 5 pauses only on heavy hits.
- **Screen shake [E]** in small doses for big events. Vlambeer's Nuclear Throne pistol adds 4 to a decaying shake value and kicks the camera 6 px. The talk builds feel step by step: hit reaction, knock-back, permanence (debris that stays), camera, shake, hit pause ([Game Developer](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games), [DK Liao recreation](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog)). Overlong shake is the most common failure ([gamejuice](https://gamejuice.pages.dev/articles/screen-shake-guide)).
- **Damage numbers. [E]** Show the number on the hit frame, since 2-3 frames of delay makes it read as a separate event. Use a small pop in scale, an upward drift and a fade. A crit should look like a different kind of event, not just a bigger number ([bugnet](https://bugnet.io/blog/how-to-build-a-damage-number-system), [RPG Maker article](https://rpgmaker.net/articles/2754)).
- **Camera push and dim:** keep them for crits and big moments (the DD mod above). [E]
- **Sound:** "simple but satisfying" carries Backpack Battles. Limbus clash sounds were praised after a rework. [E]

## 5. Recurring principles

1. **Suspense before the outcome:** show the odds or the contest, then reveal. Limbus forecast and coins, FE forecast, DD resolve and Death's Door rolls, Balatro's no-preview rule.
2. **Your choice, visibly paying off:** Backpack Battles, Bazaar, TFT, Balatro, Pokémon, HSR. The play happened before the fight, and the fight proves it.
3. **A goal you can see, then a payoff event:** HSR toughness to break, Limbus stagger lines, FE Engage Break.
4. **Contrast between small and big:** many quick small hits and a few held big ones. The DD crit-only zoom mod, Sakurai's scaled hit-stop, DMC5, Riot's "high-impact" spells.
5. **Readable cause and effect:** a word on every hit (Limbus, Pokémon), one step at a time (Super Auto Pets, Balatro), and no invisible AoE (TFT).
6. **Momentum shown as a moving number:** Limbus Sanity, Mechabellum's swings, Loop Hero's HP stakes.
7. **A payoff screen** with who did what: Backpack Battles' per-item stats, TFT damage charts.
8. **Respect for time:** players everywhere ask for speed and skip (DD mods, Engage toggle, AFK Journey, Limbus complaints).

## 6. Fit to airaider

**The conflict with "hold every hit".** A 14 s fight holds about 30-40 hits, which is why 21 s are watched at 1x. The research says to hold only the big ones. Freeze only the attacker and target, and only briefly: Sakurai, the DD mods and DMC5 all point this way. Concrete targets at 60 fps:
- normal hit: 3 frames (50 ms), attacker and target only, no dim, no push-in, and the fight clock keeps running;
- Weak hit: 6 frames (100 ms) plus the WEAK word and a small shake (2-3 px);
- crit: 10 frames (170 ms) plus a short push-in (5%) and a different number style;
- down, break or last blow: the one full held beat (dim, push-in, 0.4-0.6 s). The final blow gets about 0.8 s of slow motion.

This keeps watched time near fight time (about 15-16 s at 1x) and makes the 3-5 big beats stand out.

**Candidate core concepts:**

- **C1. Weakness Break (HSR/Limbus stagger).** Each foe shows its weak element and a break bar. Matching hits (and only those) fill it, with a WEAK word and a big reaction. When full, the foe is Broken: a big word, a kneeling pose (hurt pose held), no attacks for a few seconds, and Weak damage on every hit. The squad you sent is visibly why the fight turned. It is one gauge on top of the existing Weak/Resist rules, and the event is the fight's natural held beat.
- **C2. Clashes (Limbus).** When a merc and a foe fire within a short window, they clash. Both show a power roll (coins or pips) over their heads. The loser's blow is cancelled and the winner strikes, and a run of clash wins hits harder. This gives the strongest suspense per moment, but it is a new rule with new randomness. Riot also warns that dice-roll outcomes the player did not shape feel bad.
- **C3. Fight arc (presentation only).** A forecast label at the start (Favored / Even / Struggling, after Limbus). Quick small hits, with holds kept for the few big beats. A visible momentum meter (squad HP total versus foe HP total). A slow-motion final blow. A result card with each merc's damage and count of Weak hits. This needs no rule change.

**The researcher's pick: C1 built on C3's rhythm.** C3 is needed anyway, because the hold-every-hit conflict must go whatever else we add. C1 is the concept the fight lacks: it gives every fight a shape (chip, chip, BREAK, collapse). It answers the designer's "fire vs fire-weak doesn't feel effective" directly. It also makes the pre-quest squad choice, the only real play, visibly pay off, which is principle 2. C2 has the best suspense, but it adds randomness that has nothing to do with what the player chose. Keep it as a later option.

**Techniques ranked by satisfaction per effort:**
1. Cut holds to the big beats, with tiered hit-stop on attacker and target only.
2. Hit words and colours (WEAK / RESIST / CRIT / DODGE), with numbers on the hit frame.
3. Matchup reactions (hurt pose and double knock-back on Weak, idle and a clink on Resist), plus 3 hit sounds.
4. Weakness icons on foes, lit when a matching hit lands.
5. The break gauge and Broken event (C1).
6. One shared impact overlay per element, plus lingering status embers.
7. A result card (per-merc damage, Weak hits, MVP).
8. A forecast label at the start, and a slow-motion final blow.
9. Later polish: per-family foe sprites, shake tuning, attacker element tints.

**What doesn't fit:**
- Fullscreen skill cut-ins and per-unit cinematic specials (FE crit cut-ins, HSR ultimates, Limbus E.G.O.). Too much art per unit, and players skip them on repeat. One shared "signature strike" treatment (a freeze, a portrait strip from the face pose, then the strike) could stand in later.
- Narrator voice (DD): costly and not core. One short text bark on crits and downs could do the same job.
- Limbus's turn-planning and Sanity management: these need input.
- Fast tiny projectiles and invisible cleave: TFT shows they hurt readability, so cleave and thorns need a visible trace.
