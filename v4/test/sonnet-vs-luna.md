# Sonnet vs Luna: side-by-side read (D-0211), 2026-10-25

**Why:** D-0211 says the designer needs a side-by-side read of the two providers' text before picking a default. Luna is the default until then.
**Setup:** campaign seed 31, `new --mode campaign` then `auto --weeks 3`, once with `--ai --provider luna` and once with `--provider sonnet`, each to its own save (`saves/svl-luna.json`, `saves/svl-sonnet.json`). Then `recruits --ai --n 6 --seed 1` with each provider. The prompts were the same for both. The raw answers are lines 383–438 of `saves/ai-calls.jsonl`.
**Calls:** 28 per provider: 12 quest cards, 3 runs, 11–12 recruits (5–6 from the campaign plus 6 from the `recruits` command) and 1–2 materials. No kit came up.
**Pairing:** in week 1 the engine dealt the same facts to both providers (quests 1–6 and the run packs). After that the two runs drift apart, because with AI on the model picks recruit skills and foe flavor. So the week-2 cards and the third run are not exact pairs. The 6 recruit pulls are exact pairs.

## Quest cards (same engine facts)

| facts dealt | Luna | Sonnet |
|---|---|---|
| cultists · mine · rescue · *kiln, blood* | **Blood Kiln** ⛏️ "Cultists hold a miner beside a blood-red kiln deep in the mine. Get the miner out!" | **Kiln Under the Hill** ⛏️ "Cultists have dragged the surveyor into the mine and fired a kiln with blood-soaked timber. Break in and bring her out!" |
| cultists · forest road · retrieve · *mask, key* | **Masks on the Road** 🎭 "Cultists in bark masks steal the forest road's iron key. Take it back!" | **The Toll-Keeper's Key** 🗝️ "Cultists in bark masks took the toll-keeper's key and chained the forest road shut. Take it back!" |
| bandits · crypt · destroy · *vineyard, mill* | **Dead Millstone** 🪨 "Bandits guard a vineyard millstone buried in the crypt. Smash it!" | **The Bonemeal Mill** ⚰️ "Bandits grind the crypt's dead under a millstone to feed their grapevines. Smash the millstone!" |
| beasts · watchtower · clear · *statue, eclipse* | **Eclipse Watchtower** 🗼 "Beasts seize the watchtower, and its statue throws an eclipse over the road. Clear them out!" | **Wolves in the Watchtower** 🐺 "Wolves hold the watchtower, and the stone watchman statue just watches. Clear them out before the eclipse!" |

Unpaired hunts from week 2, for range:
- Luna, the undead on a forest road: "The forest road's dead bell-ringer haunts the trees; prophecy marks his skull for silver. Bring him in!"
- Sonnet, iron constructs in the sewers: "Iron puppets drag orphans into the sewers, and Old Strings, their bounty-marked master, pulls every wire. Break him!"

**Judgment.** Sonnet's cards are more specific and better at the twist. It builds a real situation from the two atoms (bones ground for the vines, a toll gate chained shut, a named bounty). Luna mostly sets the atoms side by side ("a vineyard millstone buried in the crypt"), and sometimes the logic breaks ("its statue throws an eclipse", boars "plotting a flood", "Cave beasts stack candles around a crow nest"). Luna fits the arcade voice better: its hooks are shorter (11–18 words, against 15–21 for Sonnet) and its titles are tighter (mostly 2 words, against 3–4 for Sonnet). Sonnet's first sentence often runs on with an "and" clause, and one hook went 1 word over the 20-word limit. Sonnet's image prompts run 22–29 words, Luna's 14–21, and both stay under the 30-word cap. Both providers reuse stock orders ("Take it back!", "Break in and bring her out!") and both name a species for "beasts" (Sonnet wolves and rats, Luna boars), while the pack is only built at departure. That is a prompt-level question for both, not a difference between them. Neither used a number, a label or a field name.

## Run lines (run 1 and run 4: same quest facts and packs)

| field | Luna | Sonnet |
|---|---|---|
| foe names (run 1) | Kiln Dead · Ash Cultists · Kiln Butcher | Charred Bonewalker · Robed Acolyte · Kiln Butcher |
| start (run 1) | 🔥 The mine mouth exhales blood-warm smoke. | 🕯️ The mine mouth breathes warm air that smells of hot clay and old blood, and the surveyor's dropped tape lies in the dust. |
| n1 fight (run 1) | 💀 Kiln Dead swarm from the dark as Ash Cultists rush behind them. | 💀 Charred Bonewalkers stagger out of the dark with smoking ribs, and Robed Acolytes scurry at their heels, chanting off-key. |
| n2 Fire check pass (run 1) | {m} wedges the vent shut with a broken pick, and the squad pushes through. | {m} drags a wet ore sack off the cart, smothers the worst of the flames, and kicks a clean path through the embers. |
| n2 fail (run 1) | {m} slips in the hot ash and takes a bad burn. | {m} charges the timber too fast, and the blood-slick logs flare up and lick across skin and sleeves. |
| win (run 1) | 🩸 The miner stumbles free as the kiln gutters out behind them. | 🏺 The kiln goes cold, the surveyor walks out coughing into daylight, and the cult's red fire dies in the dark behind them. |
| foe names (run 4) | Harbor Gnawers · Plague Skates · Pier Spitter · Drowned Bellman | Plague Rats · Gilded Rat · Spitting Rat · Drowned Chaplain |
| n2 line (run 4) | 🍺 A dockside drinking song stands between you and the gold-lit pier. | 🍺 The dockhands guard the winch, drunk on the harbormaster's rum, and they won't lower the lantern until someone out-drinks their loudest. |
| n3 fight (run 4) | 🔔 Harbor Gnawers spill from the pilings as Plague Skates dart in and a Drowned Bellman tolls for its wounded. | 🔔 A Drowned Chaplain tolls a cracked bell over the gold while rats swarm the black water! |
| wipe (run 4) | 🪰 Plague gnaws the fallen beneath the pier, and the tide gilds every corpse. | ☠️ The hatch stays open, the water goes still, and a few coins shine on the bones. |

Ticket lines (run 7, not a pair):
- Luna, a material: "🔩 The squad finds a bar of iron beneath the stolen egg's straw."
- Sonnet, a recruit (human woman, merchant, weapon and shield): "A merchant sits behind a split barrel with her sword and shield ready, guarding the last crate of her wine and glaring at the bandits who drank the rest."

**Judgment.** Luna is closer to the bar. Its lines are one short beat each (median 14 words, max 20) and read once, which is the callout voice. Sonnet's images are richer and more concrete, but each line is a long chain of comma clauses (median 20 words, max 29). That reads as prose, not callouts, and several lines come close to the engine's 150-character cap. Sonnet's foe names are plainer and more readable ("Robed Acolyte", "Plague Rats"), and Luna's are punchier ("Kiln Dead", "Pier Spitter"). Both kept the packs' roles straight. One Luna slip on engine facts: a pass line that "cuts the hostage loose" in the middle of a rescue run, while the reward is only an edge in the next fight. Sonnet wrote no emoji on the win, retreat and wipe lines of run 7. That is allowed, because the prompt asks for an emoji only on start and the node lines.

## Recruits (seed 1, exact pairs)

| who · deed atom | Luna | Sonnet |
|---|---|---|
| dragonkin man, ex-cook · Stubborn, Short · *blood* | **Urdan** "A camp cook. Held the chapel door through blood. Stands on stacked crates." | **Ulrek** "Garrison cook. Cleaved a raider's thigh open. Stands on crates, argues anyway." |
| dragonkin woman, ex-knight · Chaste · *spiders* | **Ceryn** "Former knight. Spurned a spider's marriage offer. Polishes armor after drinking." | **Cerys** "Disgraced order knight. Gauntleted a spider nest, unflinching. Sleeps armored, apart from camp." |
| dragonkin man, ex-sailor · Wrathful, Patient, Greedy · *well* | **Ivar** "Sailor's mate. Waited well through storms. Counts every coin." | **Ivor** "Ship's deckhand. Dropped the cheat down a well. Bites every coin offered." |
| elf man, ex-engineer · Lustful · *wager* | **Merel** "Bridge engineer. Wagered pay on a kiss. Checks each hinge twice." | **Meridian** "Bridge engineer. Bet his wages the span held. Winks at every passing cook." |

Skins (ex-sailor): Luna *Cutlass, Sea Ice, Payback, Ship Hound, Dragon Blood, Sea Sense, Light Fingers, Dockwise, Old Charts, Sharp Eye*. Sonnet *Boarding Axe, Old Grudge, Wyrm Blood, Galley Flame, Squall, Sea Legs, Lookout, Skimming, Dock Talk, Ship Repair*.

**Judgment.** Close. Sonnet makes the deed atom concrete more often: Luna read *well* as an adverb ("Waited well through storms"), and Sonnet put the cheat down a well. Sonnet's third fragment also shows the trait better ("Winks at every passing cook" for Lustful, against Luna's "Checks each hinge twice", which shows nothing). Luna is funnier at times ("Spurned a spider's marriage offer") and tighter: Sonnet broke the 2–6-word fragment limit once ("Staked her whole share on a vault.") and once wrote an awkward verb ("Gauntleted a spider nest, unflinching"). Both providers fall into the Greedy cliché ("Counts every coin" / "Bites every coin offered"). Both produce good skins tied to the old trade. Sonnet's skins are a bit more distinct across mercs, and Luna repeats "Stormcraft" and "Rimecraft" across a roster, as NOTES already says. Sonnet's image prompts are comma lists, not "one plain sentence", but they are still usable by an image model.

## Materials (not paired)
- Luna: "Ward Amber" (Arcane, Protective), "Frostbound Iron Chitin" (Ornate, Frozen, Arcane).
- Sonnet: "Bendhorn" (Flexible).

All three fit. There are too few to judge.

## Latency, cost, failures

| | Luna | Sonnet |
|---|---|---|
| quest card, median ms | 3,759 | 10,319 |
| run, median ms | 6,405 | 13,634 |
| recruit, median ms | 7,469 | 11,797 |
| material, ms | 4,322 | 3,696 (1 call) |
| all 28 calls, median ms | 4,957 | 11,797 |
| tokens in / out | 13.3k / 13.0k | 51.8k / 27.1k |
| cost | $0.0078 | subscription (list price $0.45) |
| ok / partial / fallback | 28 / 0 / 0 | 26 / 2 / 0 |

For Sonnet, the logged ms includes waiting in the 2-slot queue. A week's 3 cards are sent together, so the third one logs 19–20 s. When calls ran one at a time (the `recruits` command), Sonnet took 11–14 s per call. A new board, or a departure with its recruits, takes about 20–30 s to fill with Sonnet, against about 5 s with Luna.

**Partials (one field fell back to the engine's text):**
1. **Sonnet run 4 `win`**: "🪙 {m} carries the girl up into the daylight…". The engine accepts `{m}` only in pass and fail lines, but the prompt said "Write {m} just so; the game puts in the merc's name", which reads as allowed anywhere. This was a prompt bug that Sonnet hit and Luna did not. **Fixed** in `src/ai/prompts/run.ts`: the line now reads "pass and fail name the merc as {m}, written just so; the game puts in the name." `test/prompts/run.txt` is re-rendered. The fix has not been re-run against Sonnet.
2. **Sonnet recruit `skins.0`**: "Spear, Buckler" (two names in one skin, so the validator dropped it). That was a model slip. The prompt already asks for "1 or 2 plain words", so no change.

## Summary for the designer
- **Luna** writes closer to the arcade-callout bar. Its lines are short and read once. It is 2–3× faster and costs almost nothing. It is weaker at weaving the two atoms into a situation that makes sense, and it sometimes writes small logic slips.
- **Sonnet** writes more specific and inventive situations, names and recruit deeds, and it rarely writes nonsense. But its run lines are long and prose-like (about 1.4× Luna's words), its titles and hooks run longer, and each call takes 10–14 s.
- Both share the same clichés (stock orders, Greedy and coin), so those belong to the prompts, not the models.
- Picking the default is the designer's call on tone. If the designer likes Sonnet's ideas but wants Luna's rhythm, a separate question is whether the run prompt should give Sonnet a tighter length rule. That would be a tone change, so it was not done here.
