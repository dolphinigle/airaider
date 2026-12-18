# Audit: the first unit-art table's rules vs what the E-0563 writer actually gets

**Scope.** What reaches the writer:
- `docs/design/unit-art.md`: "### How the table is written" up to "## 3" (lines 69-126, which also covers "Who runs each step"), then §3-§7 (lines 127-247) and §9 (lines 267-309);
- `E-0561 places-head.txt`, "How a picture uses a place";
- `build.py`: `system()` (l.235), `FIELDS` (l.242-253), `user()` (l.263-281) and `deal()` (l.97-233). The checker (`check()`, l.352+) is cited where it enforces a rule.

**Outside the writer's brief:** unit-art §1, §2 "Groups/Picking/Row shape" (l.25-67), §8 (sheet), §10-§12, and art.md (linked only).

**Sources read:**
- E-0048: README and samples/ideal-{mix,archetypes,clothing}.csv;
- E-0208: brief, audit-brief, README;
- E-0213: writer-brief, variety-brief, research/pose-chart.md (+ .json), furry-hair.md, README;
- E-0354: brief, character-, pose- and critic-brief, README;
- E-0206: pose-writer-rules.md;
- E-0041: research/poses.json and the README pose-research section (added at the coordinator's request).

**Facts measured in `deal.json`.**
- Every merc table deals 256 merc looks, 2 lead archetypes each (512 lead slots over 144 archetypes).
- genki leads 3 times in dragonkin-man, 4 in wolfkin-man and 4 in orc-woman. coward leads 3-5 times and doormat 4, in the same tables.
- The checker fails any archetype leading outside 2-5 times (`check`, ~l.414).
- dragonkin-man is dealt 5 `mature` bodies, all fully scaled.
- Lusty women: 6 of 256 merc women (orc-woman).
- Large bulges: about 87-90 per men's table, 16 of them on hunks.

---

## A. CONTRADICTED

### C1. Popularity-weighted archetypes vs. "every archetype leads about equally" (highest impact)

**Original rules:**
- **E-0048** ideal-archetypes.csv gives each family a popularity weight per race (out of 32). Women: genki 4.6, kuudere 3.2, onee-san 2.1, then 28 smaller families. Men: stoic warrior 2.9, gentle giant 2.4, bishop cynic 2.0, genius scientist 1.5…
- E-0048 README: "Genki is the top archetype in both games, so it should be common in our table." Also "for the MAJOR archetypes we want 4-5 at most".
- **E-0208** rule 4: "Hot, not varied… Popular types are common; unpopular ones exist at about one row."
- **E-0041:** "the goal is to make the characters hot, not diverse/varied".
- art.md (not in the brief): "popular builds and archetypes come up more often, the rest still exist (E-0048)".

**New rules:**
- unit-art l.79 and §9 l.276: "every archetype of the gender leads about equally (3 to 4 looks a table)".
- `deal()` l.146-153 gives each archetype `need // len(names)` leads.
- The checker fails any archetype outside 2-5 leads.
- The result: genki is 3-4 of 512 lead slots (<1%), where the scaled E-0048 share is about 14% of rows. coward, doormat, brainwashed, nervous wreck and shrinking violet lead as often as genki and kuudere.

**Inside the doc itself:** unit-art rule 7 (l.91) still quotes "hot, not varied: popular types common, unpopular ones about once a table", and §3 Appeal l.155 says "hotness over variety". Both clash with l.79 and §9. A later ruling (pt 1718, "VARIETY") asks that distributions follow targets; it does not ask that the targets be flat.

A related point (art.md pt 1693, "no… archetype dominates a set") may be read as backing the flat deal, but it speaks of domination, not equality.

**Also lost:**
- "Archetypes are a pool, not quotas… don't FORCE them into the table" (E-0048). The new deal forces every one of the 144 archetypes in, 2-5 times per table.
- The per-race cap "major archetypes 4-5 at most per 32" survives only as a 2-5 band and a temperament cap.

### C2. Mature dragonkin men

**Original rules:**
- E-0208 rule 6: "No mature (older) catkin, wolfkin or dragonkin men."
- E-0048: "no mature kemono".

**New rules:**
- unit-art says only "no mature furry men" (l.93, §9 l.283).
- `deal()` l.203 converts mature wolfkin and catkin men to ears-only, but leaves dragonkin alone.
- BODY_FLOOR=1 (l.108) adds `mature` to every table, so dragonkin-man is dealt 5 mature, fully scaled men.

### C3. Splash viewpoint and camera

**Original rules:**
- E-0206 (l.55): "Motion toward the viewer, a low camera or a back view crops or foreshortens the figure, and a back view in a slit gown was blocked by moderation."
- Pose chart: "No… back views"; "A muzzle pointed at the viewer in the splash: it foreshortens"; NIKKE "rear-view cover stance: it's a back view".
- E-0041 principle: "In the splash the face is fully visible and turned toward the viewer, a template rule".

**New rule:** §6 l.227: "Choose the moment and viewpoint for each; no pose or camera quotas." Nothing in the brief keeps the no-back-view or no-motion-toward-viewer bans. The "no quotas" wording comes from E-0555, but the bans themselves were never lifted. This is a soft contradiction: the doc doesn't forbid back views, it just no longer warns against them.

### C4. Doc vs. build: who the hunk bulges go to (minor)

- §3 l.151 says "plus two hunks per race table". §9 l.284 says "plus about 4% of hunks".
- `deal()` l.213 gives `round(len(allL)*2/45)`, which is 2/45 of **all** looks (16 hunks a table, about 15% of hunks).
- The deal matches the original scaled (2 per 45 rows). §9's "4% of hunks" is wrong.

### C5. Places head vs. rule 8 (minor; both are in the brief)

- places-head step 3: "For a splash it opens the Setting line, followed by how the place's light falls on the figure."
- unit-art rule 8: "no light clause".

---

## B. MISSING (nowhere in what the writer gets)

Ordered by impact on hotness, popularity and variety.

### M1. Focus areas: what the art draws the eye to (E-0048)

- Men: pecs 47%, arms 44%, bulge 33%, abs 32%, belly 18%. The designer: "the 'draws to' keep: pecs, arms, bulge, abs/belly. Face is by default must be visible".
- Women: bust 47%, thighs 26%, legs 23% (both halved), hips 23%, butt 13%, abs 8%.
- There is no focus field, target, deal or word anywhere in unit-art or build.py.
- Note: E-0208 did not carry it as a field either; it acted only through clothing choice and writer judgment.

### M2. Posture appeal and pose principles (E-0041 poses.json, E-0041 README pose research, E-0206 l.53)

None of these reach the writer:
- "Appeal comes from posture, not exposure: an arched back, a raised arm that opens the torso, a cocked hip, a confident look at the viewer";
- contrapposto and a "twisted Z (men)" or "S-curve (women)";
- "the chest turns three-quarters toward the viewer";
- "Body type sets the pose: heavy… plant wide and push the chest forward; lean builds twist, crouch, leap";
- "never a flat, symmetric front-on stance";
- clear silhouette with "the weapon never hides the face" or chest;
- the weapon framing the body on a diagonal;
- wind in one direction;
- the E-0041 "avoid" list: mannequin stance, arms hanging, weapon stiff and vertical, the same silhouette for every skill, hidden hands, blank faces in action.

There are fragments only: rule 8's "Two hands: count what each hand does" and §6's "readable face". See section D (pose survey) for the full breakdown.

### M3. Bulge: splash pose and belt (E-0354 pose-brief, E-0206 l.41-42)

- "His splash keeps the front in view: legs apart, no tucked leap or crossed legs, no raised knee, nothing held across the hips."
- "A belt is 'with nothing hanging from it'."
- "the splash and idle hold the weapon beside the body, not across the crotch."
- Only the garment rule is carried (rule 7, l.94).
- This matters because about 88 large-bulge men per men's table can be dealt shapes like leap, sit, kneel, crouch or recline, and these hide the bulge.

### M4. Human-race looks beyond heritage and skin (E-0354 brief and critic)

- **Hair palettes:**
  - Northern "cold… platinum, ice-blond, ash, strawberry, copper or flame red";
  - Western "warm… chestnut, honey-brown, auburn, dark gold or black, never platinum or ice-blond".
  - The samples' worst failure was "the Slavic and the medieval Western woman differ only by hair color". The critic caught "Northern hair drifted warm".
- **Eye colours:** Western blue, grey, green or hazel (the critic flagged "13 Western men with brown eyes"); Northern pale blue, grey or green.
- **Northern men:** "About half… bearded".
- **Race personality leans:**
  - Northern men: stoic warrior, wild barbarian, gentle giant…; Northern women: ice queen, the "Russian lady" onee-san…
  - Western: ojou-sama, femme fatale…
  - Eastern: yamato nadeshiko…
  - Southern: golden himbo, sunny tanned flirt…
  - The deal gives leads with no regard to race.
- **Own-dress lists:**
  - Eastern: "kimono (worn off the shoulder), hakama with a bare chest, festival loincloth, … qipao, hanfu, wuxia robes, hanbok, ninja bodysuits, shrine maidens";
  - Northern: furs, mail, kaftans, hussars, greatcoat;
  - Western: plate, musketeers, togas and gladiator straps, gothic and Victorian, maids;
  - Southern: dancer silks, sarongs, saris and cholis, tribal wraps, body paint.
  - §3's race table keeps only a one-line gist.
- **Dress cultures, undefined:** the five non-human dress cultures the deal hands out as bare words (`dress: orcish`, `catkin`…) lose their definitions: "elven (elegant, leaf and silver, flowing)", "orcish (Martial: heavy war-gear, iron, trophies)", "catfolk (Arabesque: silks, sashes, bells)", "wolfkin (Tribal: furs, bone, beads, war paint)", "dragonkin (Ancient: old-empire bronze, scale motifs, ritual gold)".
- **Cross-dress:**
  - "cross-dress should feel like a character choice (a traveller, an exile, a fashion), not a costume swap";
  - "Within a borrowed culture, vary the garment: four rows in `eastern` dress are not four kimonos".

### M5. Beast form's look (E-0208 brief, E-0206)

- E-0208 had a `transform` field: "what it is, its build, fur or hide, claws, horns, eyes".
- "like abomination in darkest dungeon (but cooler / sexier)… never grotesque".
- E-0206: "The beast form wears the merc's outfit, stretched to fit".
- The new row shape and FIELDS have no `transform`. §4 only says the beast mirrors behind the unit in the splash. 72 merc looks (6 per human, elf and orc table) have no written beast.

### M6. Body leaning by fighting style (E-0208 rule 8)

- "Two-handed heavy… leaning bara or hunk"; "Two-handed graceful… leaning hunk, lean or slender".
- `deal()` deals the body without regard to the style.

### M7. Blood magic without self-harm (E-0206 l.32, E-0354)

- "glowing crimson light or needles rising off an open palm, the knife held away, no cuts, wounds or bandages".
- The sheets of two blood mages were blocked by moderation three times.
- Blood magic is a group in every table (108 merc looks).

### M8. Image-model wording lessons (E-0213, E-0354, E-0206)

- "stiletto" drew a shoe, "hand drill" a power drill: name gear unambiguously.
- A spec that asks for writing gets readable text. The style line's "No text…" covers places only partly (props, scrolls, brands, tattoos).
- "Stacked soft cues (slender, small bust, nervous, blushing) drew a young face" and "round face, upturned nose, big round eyes, a doll, toes turned in coded young". Rule 7 keeps the principle ("no childlike body or face"), not these concrete triggers. pt 1731 allows cute and pout, but not the stacking.
- "stacked sultry cues get refused (pt 314)". This is in §10 and art.md, outside the brief.

### M9. Work = the trade's real job (E-0213 work-redo, E-0206 l.83, E-0041)

- "not exercise, weapon drills, reading for oneself, upkeep of one's own weapon, or a hobby".
- The designer's rulings: Athletics = Work Yard labour (chop wood); Roguery = court charm; Artistry = performance only.
- FIELDS asks for "work: the camp trade… and its two motion beats", and work-skill splashes lean work 3/6, but none of these rulings reach the writer.

### M10. Furry-hair craft (E-0213 furry-hair.md, E-0206 l.48)

The share is carried; the craft is not:
- the hair kind matched to persona ("bara elders… a mane", "hot-blooded… a spiked head tuft", "rogues… bangs", "sergeants… a short crop");
- colour "a darker or lighter shade of the fur, or one accent… keep it off the outfit's main colour";
- growing from the crown fur (the "wig look" risk), the ears kept clear, never over the muzzle, bangs over one eye at most;
- "A row without hair says so ('short sleek fur over the crown, no head hair')". The deal does pass `hair: "no hair"`, but nothing tells the writer to state it.

### M11. Other style definitions (E-0208 rule 8)

Rule 7 keeps heavy vs graceful, natural weapons vs beast form, Faith vs Holy and Unorthodox. Lost:
- "Fae: pacts with the fair folk, glamour";
- "Nature (Spirit): druid or shaman spirits";
- "Draconic: a dragon spirit or pact, open to any race";
- "Elemental: several elements at once";
- "Firearm: flintlock pistols, a musket, a hand cannon";
- the Unorthodox examples ("an anchor on a chain, a war scythe or a frying pan… boomerang, bolas, blowpipe… ink, card, music or mirror magic… spirit puppet or ancestor bones").

Rule 7 cites "E-0208 brief rule 8", which the writer cannot open.

### M12. Lusty sadist and openly thirsty lechers (E-0208 README)

- "one of the women should be a lusty sadist. its staple in gacha".
- Only "lusty, always flushed" is dealt (l.218). "a few openly thirsty lechers among the men" is in rule 7 but not dealt; `lecher` and `lusty` are just two of 144 equal leads.

### M13. [sheet] Tall headgear and back ornaments (E-0354)

- "hussar wings, a tall kokoshnik or crown, a banner on the back… at most a hand above the head".
- The concept writer writes `clothes`, so the problem starts here.

### M14. Small items

- The "No leap or jump in a short skirt" upskirt rule. It is weakened by "SFW = genitals only", but `leap` is now a dealt-free shape family.
- "Long weapons run along the panel height or diagonal, inside the panel" (E-0206 splash).
- "the gold #c9a23a is already on 18 rows, prefer another": covered by the colour check, so negligible.

---

## C. PARTIAL (weakened, summarised away, or only outside the quoted spans)

### P1. Clothing subtypes and family definitions (E-0048 ideal-clothing.csv; E-0208 brief "use the variants… as the vocabulary")

- The deal hands out bare family labels: "non-revealing, body-hugging", "uniform, plain", "skintight" (l.117).
- The writer never sees the definitions:
  - body-hugging = "armor molded to the pecs, tight leggings, shirts straining over the arms or belly";
  - plain = "suits, kimono, greatcoats, robes".
- Nor the subtype vocabulary:
  - men's skimpy: harness, loincloth, fundoshi, wrestling trunks;
  - men's revealing: open chest, belly window, sleeveless, toga drape, cutouts;
  - women's revealing: cleavage or cutout, short-bottom, revealing uniform, midriff top;
  - women's skimpy: crop top and micro bottoms, bikini-level, bra top under an open jacket…
- Only §9 l.278's armour and military subtype lists reach the writer. E-0208 audit's "leather armor" is dropped from that list.
- The "sexy non-revealing vs average non-revealing" split is the main thing lost.

### P2. Archetype twists (E-0048 "look at live a hero it has a 'twist' on each, e.g., for genius scientist we have deadpan, reckless…")

- A `twist` field exists (FIELDS; row shape "from the E-0208 method").
- The per-family twist lists (and the added bishop cynic, golden himbo and heartless sellsword twists) are not given.
- The game's archetypes.json has `name`, `what`, `temperament` and no families or twists.

### P3. Family-level spread → archetype and temperament level

- E-0208 rule 7: "at most 6 rows of one archetype family per table"; "one key's archetype family appears in at most 2 [E-0354: 3] of the… races".
- §9 says "one archetype family at most 13%". The checker implements this as **temperament** ≤13% of leads, and the 3-of-9 cross-race rule per **archetype name** (`cross[(job,gender,a)] < 3`).
- With 144 fine-grained names, near-synonyms ("the stoic", "proud warrior", "honor-bound", "silent protector") can stack on one job across races.
- The picture and audit readers are the only backstop.

### P4. "Each race its own take on a key… the same goes for its look" (E-0208 rule 7, E-0354)

- `user()` shows other tables' same-job looks as name, twist, shape, variant and the first 110 characters of the pose.
- The **outfit is not shown**, so cross-table outfit repeats are left to the audit reader.

### P5. Shocked-face mix (E-0213 "about a third cartoonish, Ryekie-style; the rest flustered, indignant, frozen stiff"; the stock white-circle-eyes face and "Hah?!" overused)

- FIELDS: "shocked flustered comic". §7: "comic allowed".
- No share and no variety instruction across a table.

### P6. Bulge garment materials (E-0354 results)

- Fitted wool or cotton carried the bulge; tight shiny leather, dark matte leather and very baggy cloth lost it; "'fitted' trousers come out baggy".
- Rule 7 l.94 lists the garment kinds only.

### P7. Faces carry the look (E-0213 "Add neutral/happy/serious where this merc's look differs… a small smirk for a stoic's happy face")

- FIELDS asks for four lines.
- The per-persona version of a mood is implied, not stated.

### P8. Second figures in the pose (E-0354 "'the foe', 'the enemy'… can draw an enemy in the box (say 'to the right')")

- Rule 8 bans "no foe's action, no second person" for the **setting**.
- For the combat `pose`, only §8 (sheet, outside the brief) says it.

### P9. Prop lettering (E-0206 l.31)

- Places carry a `lettering` flag (places-head step 7), and the render's style line says "No text, letters or numbers anywhere".
- The lesson "a spec that asks for writing gets it" is not given to the writer.

### P10. Beast form in the splash

- §4 l.165 gives the two-in-one splash.
- "pick a front pose from this list" (pose chart SP57) and "cool, sexy, never grotesque" are gone. See M5.

### P11. Fighters' camp trade "from their persona" (E-0208 D-0586)

- `deal()` l.222 deals `workTrade` uniformly, one per group.
- FIELDS lets the writer trade it ("fighters: the dealt workTrade unless traded").
- The persona link becomes optional.

### P12. Adults (E-0208 rule 5 "mid-twenties or older: no petite, young, shy-child or oversized-clothes cues")

- **SUPERSEDED in part** by pt 1731 (rule 7 l.98): young adults, cute, pout fine; petite never.
- The checker's YOUTH regex keeps loli, shota, child, teen, petite… "oversized-clothes cues" is gone, as are the stacked-cue triggers (M8).

### P13. In the doc but outside the brief

- §8's sheet rules: one cell, upright long weapons, hurt rips, A/B silhouettes, combat thralls drilling.
- §10: refusal words ("slave", stacked sultry cues, gag plus chains).
- §2's row-shape table (`heritage`, `ragsCut`, `variant`…). FIELDS covers it mostly, but `transform` is absent in both.
- art.md "People in any picture": "popular builds and archetypes come up more often".

---

## D. The pose survey (E-0213 research/pose-chart.md + pose-chart.json; E-0041 research/poses.json and README pose research)

**What the writer gets:**
- §9 "Pose shapes": 16 family names, "from the E-0213 pose chart (57 splash ideas)". They are used only so code can count them.
- Group: no shape twice. Table: no shape over 12%, overhead ≤8%.
- `user()` reports the table's shape counts so far.

The chart's ideas, tags and rules do not reach the writer. Item by item:

| Survey lesson or rule | Writer gets it? |
|---|---|
| **57 named splash ideas** (Sheriff's draw, Strongman flex, Folded arms hilt over the shoulder, Lean on the planted pole, Delinquent squat, Air lotus, Reclining on air, Conductor, Elbow on the tower shield, Draw from the back, Reverse grip along the arm, Juggled knives, Pillowed on the companion, Cheek to cheek, Claws flared, Fist-and-palm salute, Ring entrance, Dragging the weapon, Knight's kneel, Seiza with the blade, Hero landing, Batter's wait, Giant brush stroke, Fan over the mouth, Hands behind the head, Tail in hand, Cape wings, Strut, Hat-brim tip, Two-in-one beast form…) | **Reduced form:** only 16 family names. No idea text, no build or weapon tags. |
| Each idea tagged by build (heavy, hunk, lean, slender, curvy) and weapon kind; "Pick by the row's body and gear" | **MISSING** |
| Splash mix per 45: ~30 standing or striding, 8 kneeling, crouching or sitting, 3-4 floating (casters), the rest companion or two-in-one beast form | **MISSING** as a mix. The 12% per-shape cap replaces it. **"Floating" is not a shape family at all.** There are no companion or beast-form shapes. |
| "One id per table per slot for the splash" | **Reduced:** no shape twice in a group, ≤12% per table. Families are coarser than the 57 ids; the picture reader backstops. |
| "No scenery, no back views and no leaps in a short skirt"; "The whole body shows, the face is turned to the viewer, and the motion runs across the panel or to the side" | Scenery: **SUPERSEDED** (D-1273, painted place). Whole body: **CARRIED** (§6 l.225). Face to the viewer, no back view, motion across: **MISSING / soft CONTRADICTION** (C3). Short-skirt leap: **MISSING**. |
| Live A Hero: "Big bara and hunk bodies posed as showy performers… the card art plays to the camera (flex, cape flick, salute)"; "Each hero's signature object becomes his pose" | **MISSING.** §6 moments are work, combat or quiet, and fighters lean combat 3 of 6 (D-1254). The show-off, pin-up power pose has no moment of its own; only "power stance" survives as a family name. Partly **SUPERSEDED** by D-1254 and art.md pt 1658 ("never people standing, pointing or watching"), which favour acts. |
| Housamo: grounded heavy poses (one knee up, delinquent squat, arms folded with the weapon slung, fist-and-palm salute) | **Reduced** to the families "sit" and "kneel or crouch". |
| NIKKE: how to hold guns (long gun near-vertical on the shoulder, diagonal across the hips muzzle-down, cradled; pistol muzzle-up by the cheek); no rear-view cover stance | **MISSING** for the splash. (Guns section: "A muzzle pointed at the viewer in the splash: it foreshortens"; "A flintlock fires with a flash in the pan and a puff of white smoke".) |
| Granblue: oversized weapon on the diagonal, calm power stances (elbow on a tower shield, drawn from the back, dragged) | **Reduced** to "power stance" and "draw or aim"; the diagonal-weapon framing is **MISSING**. |
| Arknights: a mundane prop as a weapon, a reverse-grip knife, juggled blades, sitting against a large companion | **MISSING** (only "the style shows in kit" generally). |
| Blue Archive and Azur Lane: one off-duty moment, seated or reclining, with one prop | **Partly CARRIED** by the §6 "quiet" moment and the families "sit" and "recline or lie". |
| Genshin and HSR: floating casters (cross-legged, reclining on air, conducting the element like a baton) | **MISSING:** no float family, and "cast or channel" doesn't imply floating. |
| Fighting-game victory screens | [sheet], deferred to the sheet step. |
| E-0041 principles: full body | **CARRIED** (§6, render "head to feet"). |
| E-0041: dynamic (weight off-centre, diagonal or twist, contrapposto; "never a flat, symmetric front-on stance") | **MISSING** |
| E-0041: clear silhouette, limbs away from the body, "the weapon never hides the face or chest" | **MISSING** ("silhouette" appears only as a variety dimension, rule 5). |
| E-0041: readable face, "turned toward the viewer" in the splash | **PARTIAL** ("a readable face", §6 l.225; no "toward the viewer"). |
| E-0041: "Appeal from posture and build. Heavy builds plant wide, lean builds twist and leap"; "arched back, raised arm that opens the torso, cocked hip" | **MISSING.** This is the main hotness lever of the posing research. |
| E-0041: "One clear line of action"; "the extreme frame… never the vague middle" | **PARTIAL:** "one readable instant of attack… one beat" (§6, rule 8). |
| E-0041: asymmetric hands ("each hand does a different job") | **PARTIAL:** "Two hands: count what each hand does" (rule 8). |
| E-0041: wind and motion in one direction; weapon frames the body on a diagonal; mild low camera, three-quarter turn; one foreshortened element | **MISSING.** The foreshortening and low-camera advice was itself reversed later by E-0206 (crops). |
| E-0041 framing: leaps OK only "with both feet visible, a clear gap to the ground and a margin around the whole figure" | **MISSING** (render: "painted space… above the head and below the feet" partly covers the margin). |
| E-0041 work poses: "the same pose energy as combat… competent and a little showy, never slumped"; smithing "hammer raised high mid-strike" | **PARTIAL / SUPERSEDED:** §6 asks for mid-motion with the face showing feeling, but "the motion is the trade's own…, not the top of a swing" (E-0562 pilot, pt 1718) replaces the raised hammer. |
| E-0041 hurt and celebrate pools; E-0213 idle, serious, victory, leisure and rest pools; "idle, serious and victory ids may repeat at most twice… never in the same skill across races"; the food rule (rest vs leisure); the weapon's place in calm boxes | [sheet]. §8 (outside the brief) and the later sheet step (E-0213 brief + pose rules) carry them. |
| Shocked-face pool (18; "about a third cartoon") | **PARTIAL** (P5). |

**Takeaway.** The survey lives on only as 16 counting labels. The new writer gets no pose ideas, no build or weapon fit, no posture-appeal principles, no floating casters and no show-off or pin-up stance. The splash is pushed toward action, work or quiet beats, while the original showed the body off to the viewer.

---

## E. SUPERSEDED (later rulings in unit-art win)

- **Scenery:** "no scenery" (pose chart, E-0213) and the E-0206 vignette → full painted scene (D-1273, pt 1599, §6).
- **Ragged clothes:** "Every other row's clothing is whole and well kept… tears are the hurt pose's" (E-0208) → "Torn, ragged or scorched outfits are fine in any pose" (pt 1691, §4). The ragged-look staple (one in 45) is kept and dealt.
- **Youth words:** the youth list (novice, apprentice, cute, giggle, pout) → pt 1731 (rule 7 l.98). Petite is still out.
- **Bulge:** D-0588 flap or fullness wording and xlarge → D-0837/D-0838 none or large with the fixed phrase (§3 l.151).
- **Body hair:** human body-hair counts → Northern men only, standard, light or none 25/25/50 (§9 l.282; matches E-0354).
- **Splash posture mix:** the E-0213 mix → moment leaning (D-1254) plus the shape caps (pt 1718). The posture content itself is lost (section D).
- **Combat splash:** the E-0041 "hammer raised high" and the top of the swing → "not the top of a swing"; overhead ≤8% (E-0562, pt 1718).
- **Colours:** "reuse the old scheme on kept rows" and E-0208 `from`/`action`: old-pipeline mechanics, skipped.
- **Women's bodies:** E-0048's earlier women's target (11 curvy, 3 voluptuous, 2 thick, 2 soft…) → quotas-v4 race mixes (E-0354).

---

## F. CARRIED (compact)

**Bodies**
- **Body mix:** E-0048 → quotas-v4, read from `art-deal.json` in `deal()` l.108. §3 l.148 and §9 l.275: popular builds weighted, every body at least rarely (pt 1342; E-0041 "non popular should still exist").
- **Bara vs musclegut:** §3 l.149.

**Clothing**
- **Clothing family mix:** quotas-v4 (military about 5%, skintight cut, costume very low). `deal()` l.117, §9 l.278, checked ±2%.
- **One family per look in a group:** l.117.
- **Bare-chest share:** bounded by the family quota (the E-0048 "fewer bare chests" concern), though §3 says cues are free.
- **Armour and military subtype spread:** §9 l.278 (E-0208 audit).
- **Blends:** two archetypes or two clothing ideas, rule 7 l.95.
- **Same outfit recoloured = repeat:** §9 l.293 plus the audit reader.

**Persona**
- **Persona, twist, personality fields:** FIELDS.
- **Unique twists and names:** §9 l.292.
- **Moral range:** "bad boys and villains welcome" (rule 7; §3 l.156).
- **"Same guy again" audit:** within family and gender, §9 l.305 (E-0208 audit-brief).
- **Man vs woman twins:** E-0354 lesson. `user()` shows other-gender same-job looks; picture reader "men against women".

**Appeal staples**
- **Lusty:** about one woman per 45, always flushed. `deal()` l.218, FIELDS face, §9 l.294.
- **Ragged outfit:** about one in 45, `deal()` l.219.
- **Tongue out:** at most one pose (§3 l.157; §9).
- **Hot but SFW, adults, never childlike:** §3 l.155, rule 7 l.98, checker YOUTH regex.
- **Medieval to musket, nothing modern:** rule 7 l.91, checker MODERN regex (E-0208 critics' zippers, latex, denim).

**Fur and kin**
- **Kin men:** furry or scaled anthros; women human-skinned with ears and tail, or horns. §3 l.138-140, `user()` fur line l.280.
- **Ears-only men:** at most 4% (l.205).
- **No mature wolfkin or catkin men:** l.203. Dragonkin not covered; see C2.
- **Furry wording:** "<build> furry build", a named lighter chest colour (§3 l.143, FIELDS bodyText; E-0213 "lighter muzzle and chest").
- **Hair on furry men:** wolfkin 65%, catkin 50%, dragonkin 20%. `deal()` l.208, §9 l.283. The craft is missing (M10).

**Bulge**
- **Rule:** none or large; a third of bara, musclegut, bear and chubby men plus 2 hunks per 45. `deal()` l.211-213.
- **Phrase and garments:** the fixed phrase and the garment rule (rule 7 l.94, FIELDS clothes, checker FRONT regex).
- **Splash only; a missing bulge alone is never a redraw:** §3 l.151.

**Human races**
- **Heritage shares and Southern skin shares:** `deal()` l.192-195.
- **Western never olive, Southern never black, no religious cue, no "Western" in names:** rule 7 l.92, §3.
- **Face opens with the heritage plus 2-3 features; skin named in face and body:** rule 7 l.92, FIELDS.
- **Northern body hair:** standard, light, none 25/25/50 (l.197). No body-hair words elsewhere (rule 7).
- **Own dress 50-60%:** `deal()` l.196 (55%, the rest spread), §9 l.280. The culture definitions are missing (M4).

**Styles, kit and companions**
- **Style shows in gear and look:** heavy vs graceful, natural weapons vs beast form, Faith vs Holy, Unorthodox (rule 7 l.91; `jobs()` "a strange weapon or school").
- **Weapon variants:** "greatsword, maul, great axe, warhammer, flail…", different per look (rule 5, §9 l.286).
- **Natural weapons:** claws, fangs, tail, breath (§4 l.163).
- **Companions:** at most tiger-sized, at the side, never a weapon (§4 l.164, rule 7).
- **Kit:** only what is carried, no pose words (FIELDS kit, §4, E-0213). No shoulder carries, ghost copies, illusions, life-size puppets; poles no taller than the shoulder (rule 7 l.97, checker SHOULDER).

**Colours, height, moment, faces**
- **Colours as schemes:** under 35 within a table, under 30 across a gender, single colours may repeat, every colour family used (rule 9 l.102, §9 l.291; E-0208 `color-check.mjs`).
- **Height:** inside the race range, spread (`deal()` l.145, §9 l.285; E-0208 ranges via art-deal).
- **Mid-work splash as one option:** the face shows feeling, the work in view (§6 l.226; E-0206 pt 1400).
- **Faces:** four moods (neutral, happy confident grin, serious angry, shocked flustered or comic), chest-up three-quarter view, eyes to the viewer (§7, rule 8 bullet).
- **Cross-table picture repeats:** "one idea per key in every race". `user()` shows the same job across tables; picture reader (E-0213 variety pass, E-0208 lesson).
- **Fighters' camp trade:** at most 7% per trade (`deal()` l.222, §9 l.295), but see P11.
- **SFW covers:** structural garments over bust and crotch, "adjectives do not hold on clingy cloth" (§4 l.162; E-0206). The render adds "Every layer the outfit names is drawn in full and opaque".

**[sheet]** One cell per pose, long weapons upright, raised hands at head height or below, feet named, solo, the same clothes except hurt, men's tops burst and women's rips off the bust and hips, A/B differ, serious and leisure differ per unit (§8, outside the brief). The sheet step is to use E-0213's writer brief and the pose rules directly (rule 1, "Who runs" table).
