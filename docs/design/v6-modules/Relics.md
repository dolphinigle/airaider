# Relics

Uses: Core, Stock, Units, Fort. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`. "E-0660" is `experiments/E-0660-relic-subtypes-for-v6-the-table-of-concrete-things-and-four-/`.

## 1. In one sentence

Every relic, who carries it, what it gives them, and the combinator that makes one out of two.

## 2. Owns

**Table `Relic`**

| Field | What | Why kept |
|---|---|---|
| `Star` | half stars, 2 to 10 | rolled |
| `Value` | whole gold | decides which kinds of effect it may have |
| `Effects` | up to three: effect key, star in half stars, in order | rolled |
| `Thing` | key of a written thing: type, name, story, picture | dealt; a reroll deals another |
| `Holder` | unit, or none | |
| `Opened` | yes or no. No: it lies unopened in Finds, and no list shows it *(Claude's)* | its dice fall when it is won, not when it is opened (D-0720) |
| `Found` | week and a `Line`: where from | 2685 |

**Part `Combinator`:** up to two relics lying on it, and the week it last worked.

## 3. Commands

All free, at once, only while planning.

| Command | Refused when | Taking back |
|---|---|---|
| `Give` a relic to somebody | the Relic Room doesn't stand; not a merc or thrall; it lies on the combinator; they have it already | give it back |
| `TakeOff` | nobody holds it | give it again |
| `Sell` | it lies on the combinator | no; the dialog asks first. A held one comes off with the sale |
| `PutOnCombinator` | the combinator isn't bought; held by somebody; two lie there already | `TakeOffCombinator`, until End week |

- **One relic a person** (1228). Giving another sends the old one to the stock. One held by somebody else moves over.
- It works the moment it is given (1033).
- Before giving, the page shows the **net change** of the swap, effect by effect, by `If` (1102, 2346). *Doctor +1.0 comes, Nature +1.5 goes: "Doctor 9 +1", "Nature 6 −1.5".*
- Orbs are used by Items' command `Use`; the check is here.
- Trade `Forbid`s all of these for a relic it has set aside for a buyer.

## 4. Calls

| Call | Who asks |
|---|---|
| `Make(change, star, value, from, dice)`: unopened | Finds, Prestige, Events |
| `Open(change, relic)` | Finds |
| `Remove(change, relic)` | Trade, Events |
| `PriceOf(relic)` | Finds, Trade |
| `HolderOf`, `RelicOf(unit)` | all above |
| `HeldThing(tag)`: a relic of a hidden tag ("a sword") | Events (2601) |

**Effects** for the shared language: *gain a relic; draw a relic's effects again; add an effect to a relic.* **Conditions:** *somebody holds a relic of tag X; a relic is loose; this effect helps its holder* (Epithets asks it too).

## 5. Facts

**Tells:** `RelicGained`, `RelicGiven` (from, to), `RelicTakenOff`, `RelicSold`, `RelicChanged` (orb), `RelicsCombined` (two gone, one new).

**Hears**

| Fact | What it does |
|---|---|
| Units `UnitLeft` | their relic goes to the stock |
| Units `StandingChanged` to captive | the same |

Somebody marked to leave keeps theirs until they are gone (2197).

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `RelicStrength` | 1 | Relic Room, +0.1 for each tier step past the first (`P.base.tierStepMod`) |

`RelicStrength` multiplies every effect of every held relic.

What relics give are bonuses with a worked-out size, on numbers of other modules:

| Effect | Number | Belongs to |
|---|---|---|
| one skill, all skills | `SkillLevel` | Units |
| one attribute, all attributes | `Attribute` | Units |
| a building | output of the holder's own work there | Work |
| Thrifty | goods the holder uses | Work, Needs |
| Morale | Morale, or Terror for a thrall | Needs |
| HP | `Hp` | Units |
| Damage, Squad leader, Prodigy fighter | damage | Fight |

## 7. Worked out

- `ValueStar`, `Rarity` (of its rarest effect), `Price`, `SellPrice`.
- `GivesTo(relic, unit)`: each effect with its size for this person, or "does nothing".
- `NetChange(relic, unit)`: that, less what they wear now.
- `GainOrder(relic)`: who gains most, for sorting only. It is never shown as a number (2346).
- `MayUseOrb(orb, star, relic)` with the reason.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **Combine:** two relics on the combinator become one | the week's work | yes: purpose "combinator", the week |

Nothing on it, or one: the step does nothing. It costs no gold (1118), so nothing of it is missing in the week's forecast but the new relic itself.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Effects (66) | what it raises, size a star, Value star it opens at, weight, whom it can serve | E-0660 `README.md` "START HERE"; `P.relic.size` |
| Things (2,112) | effect, star (2, 3, 4, 5), 1 to 8, type, name, story, picture, hidden tag | E-0660 `table.json`; pictures `v6/relics/EFFECT-STAR-N.webp` in the assets repo |
| Value stars | five amounts | `P.relic.valueRows` 22, 166, 387, 786, 8,792 |
| How many effects | by star | `P.relic.count` |
| Odds by rarity | | the treasure chest's, `P.loot.base`, `boxTopIr` |

**The 66 effects** (2573), size for each star of the effect:

| Opens at Value | Effect | Size a star | Serves |
|---|---|---|---|
| 1★ | each of the 21 skills | +0.5 level | who has the skill |
| 2★ | each of 32 buildings: those with toggles, without the Exercise Yard (2562, 2564) | +6% of their own work there | who may work there |
| 3★ | each of the five attributes | +0.5 | all |
| 3★ | Damage; HP | +4% each | mercs |
| 4★ | Morale | +1.4 Morale; a thrall +1.15 Terror | all |
| 4★ | Thrifty | −6% goods used, never past −90% | all |
| 4★ | All skills | +0.3 level | all |
| 4★ | All attributes | +0.3 | all |
| 4★ | Squad leader | the others in the squad +2% damage | mercs |
| 4★ | Prodigy fighter | +16% improvised damage | mercs without a fighting skill |

## 10. Rules and tests

**Making one**

1. **How many effects,** by the relic's star, one / two / three in %: 1★ 85/15/0, 1½ 72/25/3, 2★ 60/33/7, 2½ 47/42/11, 3★ 35/50/15, 3½ 27/50/23, 4★ 20/50/30, 4½ 15/45/40, 5★ 10/40/50.
2. **Which,** one after the other: only kinds its Value opens (994); never the same twice; at a star up to the relic's own. In 1% of draws (`overCap`) it is above that, up to a whole star.
3. **Weight** of an effect at a star: the odds of its rarity in a treasure chest of the relic's star × the kind's weight. Its rarity is 2 × (star − 1) steps: 1★ Common, each half star one step. **All kinds weigh 1, buildings ½** (`kindWeight` 16 ÷ 32), so the 32 together come as often as 16 skills. Damage, HP, Morale and Thrifty have no lowest star and no lower odds of their own (2561).
4. **The thing:** the effect with the highest star decides, tied: the rarest. A half star uses the star below, 1★ uses 2★. One of its eight, even (2595). A thing the fort already has may come again.

- *Value 400 reaches 387, not 786: Value 3★. Skills, buildings, attributes, Damage and HP may come; Morale can't.*
- *Value 10 is under 22: still 1★, so skills only.*
- *A 2½★ relic with Doctor 2½★ and Smithy 1★: it is a "Doctor, 2★" thing.*

Its Value says what it may do, its star how strongly: "value locks kinds only, not rarity" (994).

**Its use**

- **An effect that doesn't serve the holder does nothing;** it is shown faint. *Smithing on somebody without Smithing.*
- **Size** = size a star × star × `RelicStrength`. *Cooking 3★ in a tier-1 Relic Room: +1.5 level; at tier 3 (1.2): +1.8.*
- *HP 3★ at tier 1: +12%. A building 2★ at tier 2 (1.1): +13.2%.*
- Injuries don't change it.
- With no Relic Room nothing is given out. If it is switched off, `RelicStrength` stays 1 and holders keep theirs (v5 relics.ts `reliquaryE`).

**Price:** 10 + 22.5 × (star − 1) + Value, whole. Sells for half (`P.captives.marketCut`). *3★, Value 400: 455; sells for 228.*

**Orbs** (Items spends them; both need the Relic Room)

| | Reroll | Exalt |
|---|---|---|
| Works on | any relic, held or loose, with an effect | with a free place |
| Refused | orb under 2★ (`orbFrom`); relic's star above the orb's; no effect | the same; no free place |
| Does | draws all effects again, the same number | draws one it doesn't have |
| The thing | becomes another (2595) | stays *(Claude's, accepted page)* |

Star, Value and holder stay. *A 3★ orb on a 3½★ relic: refused, "relic over 3★".*

**The combinator** (1118; D-0968, D-1237)

- A tier-2 upgrade of the Warehouse. Two loose relics, free, one pair a week.
- The new one: the higher star; a Value anywhere between the two, even, by whole hundredths of the way; its number of effects by the star's odds, at least one, at most what the two had together; those drawn from both, the higher star where both have one.
- Both are used up. *3★ of Value 200 with Skill Lore 2★ and 2★ of Value 500 with Lore 1★ and HP 2★: a 3★ of Value 200 to 500, out of Lore 2★ and HP 2★.*
- It keeps effects that its Value alone wouldn't open.
- Its thing is dealt as for any relic; it says "combined from A and B".

## 11. Changed from v5

- 66 effects instead of 72; no lowest star or rarity shift for Damage, HP and Thrifty.
- Things are written: no AI, no made-up names; the old Types and subtypes are only a hidden tag for events.
- No Hunt, no Best fit.
- Damage and HP open at Value 3★.
- Relics are found and rolled when won, opened later.
- What a relic gives is added to other shares instead of multiplied with them.

## 12. Doesn't fit yet

- **The combinator is an upgrade of the Warehouse, whose items are another module's.** No trouble: Relics adds the building ability "combines relics" and asks Fort for it.
- **A bonus whose size hangs on the giver's star and on `RelicStrength`** must be allowed by the bonus language: a bonus with a worked-out size.
- **Squad leader touches the others on a quest, not the holder.** The bonus needs a "whom": *the others in the holder's squad.* Quests knows the squad, so that word is Quests'.
- **Prodigy fighter was sized when improvised damage was half.** See the question.

## 13. Questions for the designer

1. **"Prodigy fighter" was made when fighting without a fighting skill did half the damage; now it does two thirds.** With a 5★ one, such a merc would hit for 1.2 times a real fighter, and 1.36 with the best Relic Room. *Proposed: +10% a star, so a 5★ one makes them exactly as strong as a real fighter, a little stronger with a better Relic Room.*
