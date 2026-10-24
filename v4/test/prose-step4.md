# Step 4 prose read: AI text, played as a player (2026-10-25)

How: the context-free verifier's verdicts on the six rendered prompts were fixed first (see NOTES.md "Step 4: prompt fixes"). Then campaigns were played through the CLI with `--ai` (gpt-6-luna, reasoning low) and every AI line was read: cards, start, fight and check lines, pass and fail, win, retreat, wipe, tickets, recruits, materials, kits. Each smell below gives quotes, the prompt line that caused it, and the fix. Rounds: seed 101 (4 weeks), seed 202 (4 weeks), seed 303 (4 weeks, with a forge), seed 404 (4 weeks), seed 505 (3 weeks), plus 3 recruit labs of 6 (both switch values). Rendered prompts: test/prompts/*.txt (`npm run -s cli -- prompts`).

Spend this pass: 193 calls, 88k in / 75k out tokens, **$0.046** (the call log also holds a few calls another agent made at the same time, so this is an upper bound).

## Round 1 (seed 101), after the verifier fixes

| Smell | Quotes | Cause (prompt line) | Fix |
|---|---|---|---|
| Echoed gloss | card "Skeletons, ghouls, and restless dead haunt the chapel"; fight "Skeletons, ghouls, and a wailing bone horror rush the nave"; "Wolves, boars, and a web-backed brute crowd the bridge" | `Foes: the undead (skeletons, ghouls, restless dead)`: a list in brackets gets pasted back | families are one plain phrase (`the undead`, `iron constructs`) |
| Echoed goal as order | "Hunt them down!" (2 of 6 cards) | `The job: hunt them down` written as an order | goals as noun phrases (`a hunt for one of them with a price on its head`) |
| Fight lines contradict the fight screen | line "An Iron Brawler, Bone Wailer, and Iron Hexer grind out of the dark", fight "Wailer Hex dies. Root Hexer dies. Gearskip dies." | schema wrote node lines before the foe names; foes were shown by design key | foes first in the schema, fights list their foes (`n1: a fight with f1, f2`), "Fight lines may call foes by their names" |
| Name handed back unchanged | f1 "Iron Warden", f2 "Bone Wailer" (the keys) | `name: your name for it` beside the key | key no longer shown; engine ignores a name equal to the key |
| AI names lost on +1★ | n3 after a failed check: "Feral Cutter dies. Feral Hunter dies." though the run named them | engine: the +1★ rebuild made fresh units with design names | engine keeps AI names and picks by design on the run and reapplies them to a rebuilt pack (test) |
| Name formula: quest word + role noun | "Map Wailer", "Wager Wolf", "Bridge Nibbler", "Antler Brawler", "Mud Cult Rabble" | `fitting the family, the keywords and their picks` + role key nouns | name fits "what it is" and "its skills"; roles shown as what they do |
| Fail line contradicts the outcome | "✘ Nadia slips on the frost, and the wolf takes a bite of the wager. ★ next fight +1★" | the run call never knew what a fail does | each check says what pass and fail do, in words |
| Emoji on results | "✔ 🕯️ Sayuri speaks the chapel vow", "✘ 🥶 Nadia slips" | the model generalized "open with one emoji" | engine strips a leading emoji from pass and fail |
| Wipe formula | "The next company finds…" in 5 of 6 runs | `wipe: what the next company will find` | `wipe: … a grim image of the place after` |
| Retreat formula | "🏃 The squad pulls out, leaving…" 3 times | `retreat: … pulls out: what it leaves behind` | `retreat: the last line if the squad runs for it, at any step` |
| Description formula | "Once a court knife." "Once a border garrison man." "Once, a palace shadow." … "Now asks for little." | `what they were … how they are now` | `their old job as a bare noun phrase` |
| Material found line leaks numbers | prompt "Found: A Lv 2 material (2 traits) turns up in the mine." | the engine's ticket line went in raw | engine strips numbers from found lines |

Good already: "Antlers crown the chapel door, and dead hands scrape at the stone below." "The deserter owes you a better map." Ticket: "A clean ingot rests beneath the holy seal."

## Round 2 (seed 202)

| Smell | Quotes | Cause | Fix |
|---|---|---|---|
| Habit formula | "Counts exits before sleeping." "Counts exits before beds." "Counts meals, guards scraps." "Counts every copper twice." "He counts bottles twice." | `a habit they have now` (round 1 fix) | tried `what they want now` (round 3: "Now he wants coin" ×3), then `a habit today that shows another [trait]` with a dealt deed atom (round 4+) |
| Label echo | "Ship's lookout post." | `their old post` | `their old job` |
| Role words in names | "Road Marker", "Crown Skirmisher", "Dread Horror", "Grave Skirmisher" | `f1: bandit marker` | roles as what they do ("marks a target for the others") |
| Recruit ticket formula | "steps from the reeds", "steps from behind the cage", "steps from a side tunnel"; "An orc ex-doctor steps from…" | `how the squad meets them` + facts as "ex-doctor" | `where the squad finds them and what they are doing`; facts as plain words |
| Gloss echo | "Iron clockwork constructs stack…" | `constructs of iron and clockwork` | `iron constructs` |

Now right: fight lines and the fight screen agree ("Road Hounds rush the cart track as a Toll Taker and Road Marker close in" → "Toll Taker dies. Road Marker dies. Road Hounds dies."); the fail line matches the cost ("Varka slips into the eel pool, and the beasts gather while the squad scrambles out. ★ next fight +1★").

## Round 3 (seed 303, forge) and the recruit lab

| Smell | Quotes | Cause | Fix |
|---|---|---|---|
| One trait, one deed | "Held the bridge alone", "Held the ledge alone", "Held the ford alone"; "Shared his last loaf", "Shared her last biscuit", "Shared her last meal" | only the trait word steers the deed | engine deals a deed atom (`one deed with honey in it that shows a trait`) |
| Facts echoed verbatim | "The squad finds a human man, once a noble, wedged on the ledge" | facts phrased as prose (`human man, once a noble`) | facts as comma words (`human man, noble, a polearm`) |
| Same name per people and letter | southern V: "Vusi" in 3 campaigns; "Wanjiku" twice; catfolk "Tovin" twice | one dealt letter | engine deals a letter plus a vowel ("Va", "Vu"); eastern names open on Japanese syllables |
| Non-Latin skin | "返し strike (Retaliation)" on a northerner | none (model glitch) | engine name check: Latin script only |

Kit: "Sun Through Glass. Witchglass plates catch the sun, and every swing feels a little too quick." Material: "Witchglass shell" (dealt stuff: shell). Both read right.

## Round 4 (seed 404)

| Smell | Quotes | Cause | Fix |
|---|---|---|---|
| Order addressed literally | "Company, break them free!"; hooks joined with ";" into one sentence | `a short order to the company in your own words` + `one sentence … then` | `two sentences under 20 words in all: what is wrong in the place …; then a short order ending in "!"` |
| Outcome restated | "…the squad hits the next fight hard." "…the next fight hits harder." | `(the squad goes into the next fight with an edge)` read as text to say | `(the game then shows the reward: …)` |
| Win tricolon | "The feud ends, the circus folds, and the chapel gets its quiet back." "The monk crawls free, rats scatter, and the market gets its stall back." | `win: the last line when the job is done` | `… : one image of how it ends` |

Good: "Rats boil from beneath the market stalls, and something undead chews on the monk's boot." Ticket: "An elf woman juggles knives atop a fish crate, still throwing blades at the undead."

## Round 5 (seed 505) and a last recruit lab: the check

Cards: "Cave beasts mark a snow-map for a raid on the pass. Stop their march!" "Bandits raid the crypt and steal the antler bride's veil. Take it back!" "Cultists foul the marsh shrine; one marked heretic carries a price. Hunt the bee-crowned head!" Win: "The captive walks free as salt dust settles over the quiet orchard." Pass lines show the deed, the tag shows the reward ("Vusi turns scraps into a hot stew, and the squad heads on with full bellies. 💨 Dodge on every goer next fight").

One more refusal found: "Marsh ditch digger. Scarred, he hauled roots. Quiet around the fire." names two traits, and the engine refuses it (echoed input). Fix: `a habit today that shows another; the traits stay unnamed`. After: "Chapel kitchen cook. Led vineyard hands in song. Keeps changing his bedroll." "A crypt thief. Stole honey, left coin. Sleeps alone, drinks water." "Company sword. Locked them in with the key. Sharpens without a word."

## Left (low rate, not fixed)

- A failed check's +1★ rolls a new pack, so a fight line written at departure can name a foe that is gone ("Cave Skitter and Cave Chaplain rush the scout" with a Feral Rabble in the fight). Designs that stay keep their AI names.
- Trait clichés: Greedy "counts every coin", Chaste "keeps his vows", Quiet "without a word".
- Sticky orders across cards: "Break in and bring them home!" (twice in five boards). Title shape "<word> Below" for underground places (3 times in one campaign).
- Foe names now and then echo the role gloss ("Bandit Mender", "Feud Caller") or reuse a stock name across quests ("Grave Guard", "Dread Wraith").
