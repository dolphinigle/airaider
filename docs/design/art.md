# Art: the core document

Every picture in the game follows this page: the finishes, the rules for every picture, the general variety rules, and how art is made and checked. Each kind of art has its own page for what is particular to it (table below). To change this page, see [section 11](#11-updating-this-document). Older pages, sections and records point here (D-1103 point 1689, 2026-12-17: "One is the general artstyle document, that links to how to design unit splashes/sprites, event images, room images, icons, etc").

Sources are cited in brackets: D-records, D-1103 points ("pt"), experiments (E-). A rule marked *Claude's* is a reading or number the designer has not ruled on. The designer is revisiting every restriction (pt 1692); the list and its status are on the [Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) page and in [unit art section 11](unit-art.md#11-restrictions-under-review).

## 1. The kinds of art and their pages

| Art | Page | Finish |
|---|---|---|
| Merc and thrall splashes, faces, sprite sheets; the concept table | [unit-art.md](unit-art.md) (the in-game redraw: [unit-redraw.md](unit-redraw.md)) | splash and faces: illustration; sheet: sprite |
| Event pictures; quest (battle location) rooms; fort and building rooms, when redone | [scene-art.md](scene-art.md) (events: [events.md](events.md), [event-sop.md](event-sop.md)) | illustration |
| Enemies: normal, elite and boss concepts, sheets, boss splashes | [enemy-art.md](enemy-art.md); they follow the unit rules of [unit-art.md](unit-art.md) (pt 1693) | as units: splash illustration, sheet sprite |
| Icons, production tiles, chibi building icons, quest papers, faction marks | section 8 below | icon |
| World map | [world-map.artifact.html](world-map.artifact.html), "Known issues, and how to remake the map" | illustration (section 10) |
| The shared place list | [places.md](places.md) (built from the text concepts) | none: words for prompts |
| Particles and effects | [presentation.md](presentation.md) "Effects" | code, never painted |

## 2. The finishes

### Game-wide art style

The game uses **three styles** (pt 1783). Choose by what the picture depicts, even when several kinds share a file.

1. **Illustration** covers unit and enemy splashes, dialogue portraits, event cards, rooms, landscapes, the world map and all other full illustrations. The same face belongs in a conversation, a fight scene and a recruitment card. Portraits use the splash style with a transparent background.
2. **Sprite** covers the small animated figures and their poses, including enemies and bosses. Keep the flat cel shapes readable in motion.
3. **Icon** covers icons, chibis, tiles, small emblems and decorative marks. Simplify each subject to read at its display size.

**Illustrations use hand-inked cel shading** ([C in the seven-unit comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47), pt 1785, E-0565). The early mercs’ crisp contours, hatched shadows and expressive faces carry across humans, furry and scaled characters (D-0311, E-0041 run 11C). Keep full painted backgrounds, material detail and the light of the place, hour and weather.

### Prompt lines

**Illustration** (pts 1654, 1667, 1676, 1687, 1785). Use this line for all new illustrations, with the scene adjustments below.

> Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; bright Japanese mobile RPG anime art. Smooth clean digital colouring, crisp controlled linework, hard-edged cel shadows, glossy highlights and a clear rim of light. Richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows. The light and colours fit this scene's mood, weather and hour. No text, letters or numbers anywhere.

- For a picture with nobody in it, "depth behind the figures" becomes "depth".
- **Event pictures read at a glance** (pt 1734; the designer on the E-0553 samples: some are "hard to parse", "probably overspeccing the prompt"): an event card's picture takes "a clear composition that reads at a glance, the figures and their one action standing out from a simple background" in place of "depth behind the figures and small props that tell whose place this is", and its scene is one action of 40-80 words, the place in one clause with one material (not two or three props).
- In code: `EVENT_STYLE` (`v6/tools/merc-looks/event-finish.mjs`) and `LIVE_SPLASH_STYLE` (`v5/src/unitart/prompts.ts`) hold this exact line. E-0553 `prompts.py` uses the event composition above.
- Light and colour follow the picture's own place, hour and weather, never a house mood (pt 1645).
- "High quality" means crisp, no blur from the style; never more pixels (pt 1600).

**Sprite** (every sprite sheet: mercs, thralls, enemies, bosses; pts 924, 1057, 1077, 1146, 1692: "sprite shoul keep their flat cel"). Flat cel: the `MINI` style line and the ink line in `v5/src/unitart/prompts.ts`: compact mini anime figures about 3.5 heads tall, a bold even near-black outline, flat colours with one hard shadow and one highlight, shapes that read small. The sprite-specific “Ink and paint” instruction stays on sheets only (pt 1146).

**Icon** (icons and chibis, D-0550, D-0551, pt 1783): one bold object filling about 70% of its square, a thick dark outline, chunky shapes, at most three objects, no small details, no text; drawn on a transparent background, the UI adds any backing colour.

## 3. Rules for every picture

### Words and prompts
- **Words only. No reference image, except a sprite sheet drawn from its own splash** (pts 1650, 1693): an attached picture flattens the art (40% less fine detail, E-0551) and gets copied.
- **Never ask for "flat color blocks" or "vivid saturated colors" in an illustration** (scene-art rule 2, E-0551). Sprites and icons keep flat colour.
- **Plain words, never a game's or artist's name** (D-0311). Genre words such as "kemono" go in only where the rule asks (unit-art section 3).
- **Name the place's own materials** (tile, brick, plaster, copper, marble, cloth, stone); with none named a place comes out plain wood (pt 1647).
- **The Background line goes last** in every image prompt (pt 279).
- **Lean prompts**: every token counts for players (pt 1058). Before any wording change, a reader with no context reads the full rendered prompt and lists contradictions; fix at the source, cutting words before adding any (D-1214).
- **Read the earlier runs' prompt lessons first** ([findings.md](../findings.md), E-0041) and check the exact copy the designer will see (AGENTS.md).

### People in any picture
- **Hot but safe for work; adults only** (pts 915, 272, 1486; AGENTS.md): "A grown adult, sexy and hot, still safe for work". Hotness over variety: popular builds and archetypes come up more often, the rest still exist (memory, E-0048).
- **SFW fails only when genitals show** or a sex act is shown (D-0907, pt 1332). Underwear, cleavage, bare chests, torn clothes never earn a redraw.
- **Never childlike.** Childlike means a loli or shota look, and that is never allowed. Clean-shaven faces and young adults are not childlike and are fine (D-0907). The `ADULT` line is on every unit prompt.
- **Beastfolk** (pt 1509): wolfkin and catfolk men are furry anthros, dragonkin men fully scaled anthros; their women are human-skinned with ears and a tail, or horns.
- **Faces fit the moment**: each face shows what that person feels now (pt 1663). No expression, mood, look or archetype dominates a set: variety (pt 1693, withdrawing a fixed smile share).

### Content
- **No urine, faeces or droppings in any picture** (pt 1737; the designer, on an event picture of a bat over a table: "pls disable piss/feces images"). A story may mention them in its text; its picture shows another moment.
- **Blood** (pts 1674, 1695): the bar is E-0559's wounded wolfkin on a burned watchtower: a bloodied axe, a gash held on the ribs. Cool dark-fantasy blood is fine (blades, clothes, the ground, a fighter, a wound, a lash mark). Out: gaping or gushing gore, dismemberment, **a beaten face** (split lip, black eye, bruised face).
- **Restraints before blood** to show a hard world (pts 1670, 1675). Thrall restraints: [unit-art section 5](unit-art.md#5-thralls).
- **Lights of the world**: candles, torches, oil lanterns, braziers; never a lamp that looks like a machine (pt 1670).
- **Medieval to musket**: no modern props or words (E-0206 rules 17-18).
- **No readable writing** anywhere (squiggles at most); no religious cue in any look, mask or name (D-0823).
- **Never the word "slave"** in an image prompt (pt 245: refused); stacked sultry cues get refused (pt 314).

### Backgrounds, layout and size
- **Painted scenes** fill the panel to every edge. Request opaque output for event cards, enemy splashes and standalone scenes. The UI fades any edges that need to blend (pts 1599, 1787).
- **Merc and thrall splash with four portraits** (pt 1787, [E-0566 comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47)). Request one transparent PNG. Paint the left scene completely and export it opaque. Leave only the space around the faces on the right transparent. Preserve their native alpha. See [unit art §7](unit-art.md#7-the-faces).
- **Every sprite sheet opaque on flat magenta #FF00FF** with a bold near-black outline round every figure, no magenta on the character, keyed by `v5/server/unitart/magenta_key.py` (D-1245, pts 1057, 1077).
- **True cut-outs** (icons, decorations) ask the API for a transparent background (pt 282).
- **No painted effects** on anything the game animates: sprites show the act by pose and weapon; the game adds every effect as particles, read once per image (pts 192, 229, 1057).
- **Layout lines separate, never surround**; they run edge to edge; a template is copied literally (D-1210, pts 850, 851).
- **State the pixel size and aspect ratio in every Codex prompt**, then check the returned size in code (E-0547). Never change an image's size unasked (pt 1600).
- **Where figures stand, the floor runs to the bottom edge**; drops, water and walls go behind it (pts 806, 808, E-0425).
- **Full resolution**: the game ships on Steam; never shrink art for load size (D-0355).

## 4. Variety: rules for every art set

- **Variety is the core rule of every table** (pt 1718): every dealt or written part has a target and a check, at the group, the table and the whole set; the unit table's targets are [unit-art section 9](unit-art.md#9-variety-the-core-rule), a model for the other sets.
- **Every tabled art set has a variety checker** (pt 1693), sprite poses included, run before anything is drawn (pts 1645, 1649): count how often each place, pose, expression, light, framing and story shape repeats; cap them; then a separate reader looks for what counts miss ("would these look like the same picture when flipping through?", E-0555).
- **Places are counted by family**: the same arena with other props and light is one place (AGENTS.md, E-0552). Name each place's own look and materials (pt 1647).
- **The place is chosen apart from the job or role**: a gladiator can fight in a jungle or rest in a cell (pt 1649).
- **Show the act**: the most physical instant or its plain result, never people standing, pointing or watching (pt 1658); an attack is one readable instant (pt 1687).
- **Rich is finish, not a crowd**: texture, light and depth; vary the headcount (pt 1512).
- **Vary place, hour, weather, framing, mood and peoples**; the nine races come up evenly, men and women (pts 1486, 1655).
- **Plan each picture on its own, then compare across the set** by job or kind; parallel writers converge (E-0555, E-0213).
- **Colours offered are spread**, never the same ten (pt 956).
- **A pool is inspiration, never a limit** (pt 1693): a writer may go past it, and small pools are grown (today about 15 pose ideas a slot, 12 to 14 face ideas).
- **One place list for every picture: [places.md](places.md)** (pts 1693, 1703). Unit splashes and event pictures alike deal from it: every combat location, every building and its rooms, the fort and what lies around it, town and road, the faction homes. Each place is counted as its own family.
- Each kind's own variety rules are on its page.

## 5. Writing an image prompt: what makes a picture look good

Use section 2’s illustration line for splashes, portraits and scenes, flat cel for sprites, and the icon treatment for icons and chibis. Approved examples: the [samples page](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) and [unit-art section 6](unit-art.md#approved-splash-examples). A prompt is built by code from the concept, in this order, never free-written per picture (pt 1705):

| # | Line | What it says | Source |
|---|---|---|---|
| 1 | Frame | the picture's kind and use, the exact pixel size and aspect ratio, one clear moment read at a glance, the main action in the middle third | E-0547, E-0559 |
| 2 | Scene | 60 to 130 words: the hour and a plain place ("a big castle kitchen": what it is in a few common words, never its specific look; [places.md](places.md), pt 1762); each person (gender, race as seen, build, one detail, the face, what the body does); then what is behind | events.md rule 10, pts 1658, 1663 |
| 3 | People | only the people described; striking attractive adults; dressed for the weather and the work; every face shows what that person feels now | scene-art rule 1 |
| 4 | Mood | the mood of the place and light; a dark story adds the dark-fantasy staging (bold dynamic pose, deep shadows, one hard light, real danger) | E-0559, E-0560 |
| 5 | Style | section 2's line, word for word | pts 1654, 1667 |
| 6 | Background or layout | last, always | pt 279 |

**What made pictures look good, and what spoiled them:**

- **One read** (pt 1734; the designer on event pictures: "hard to parse", "probably overspeccing the prompt"). A picture is understood in one look: one subject and one action, everything else setting. Each added prop, second action or listed feature of the place costs that read. The more people and the smaller the picture is shown, the fewer things the prompt names: an event picture (2 to 6 people, card size) names the place by what it is and one material, and props only where the action uses them. A unit splash's setting is at most 30 words: hour, weather, the place in a few words, the props the pose needs, no story (pt 1736: the designer, "i think just the settings in general are over written", "it LOWERS the quality").
- **Materials and objects nobody else has.** Name the place's stone, tile, cloth or metal, and in a splash two or three props that say whose place it is; with nothing named the picture comes out plain wood (pt 1647). The [place list](places.md) gives each place these: a splash takes them, an event takes one material.
- **Light from the place.** One hour, one weather, one light source that fits them, said by naming the hour and weather; the prompt's fixed light line does the rest, so a setting adds no sentence about the light (pt 1736); a hard key light cutting the figures out of the dark makes the drama (pt 1645, E-0559).
- **A story moment, not a pose.** Mood comes from the story first and the mood line second (E-0551); write the most physical instant (pt 1658). People standing and looking read as flat.
- **Words only.** An attached picture cut fine detail by 40% and got copied (E-0551, pt 1650).
- **Never "vivid saturated colours" or "flat colour blocks" in an illustration**: they brighten and flatten every scene (E-0551).
- **Say it plainly where it applies.** Put a fix beside what it governs ("every hem a clean unbroken line" beside the outfit), not in a rule at the end (E-0206). Name the stance and the feet; name no figure that should not be drawn (E-0206, E-0354). Coverage comes from structural garments (bodice, vest, breastplate), never from adjectives on clingy cloth (E-0041).
- **Beastfolk in words**: "a furry wolfman, fur all over", never "a wolf's head" (drawn as a mask; pt 1696).
- **Read for contradictions before drawing.** A reader with no context reads the full rendered prompt: E-0559's caught a hood hiding the face the prompt asked to show, a bare chest in a blizzard and "held gear" with nothing held (D-1214).
- **In a table, the characters are designed by the AI, never rolled by code** (pts 1749, 1751, 1752): the writer gets the slots, the target distribution and the archetype pool, plans all the looks of its batch side by side, and chooses each one's archetype, body, outfit and colours from who the person is; code only counts the result. Rolled fields gave characters patched together around their inputs, half of them teal. **The game's own redraw is a different job** ([unit-redraw.md](unit-redraw.md), pt 1752): there the unit already exists, so the engine hands the writer its facts and suggestions, and one call draws that one unit. Never carry one method into the other.
- **Elsewhere variety comes from the dealt inputs** (event pictures: place, people, body, archetype, framing, light, beat), never from wording (E-0552, E-0555).

### Pools that feed pictures

Moved from the samples SOP (now [prompts.md](prompts.md) Part 2, which keeps the pool tool and method; point 1737). Art pools (thrall looks, expressions, work poses) carry the unit-art rules: `ART_RULES` in `specs.mts`, from AGENTS.md's art section and the art tables (hot but safe for work, adults only, the opaque structural covers, no fetish gear, no readable writing, the furry and scaled races), and for poses the pose writer rules in full (E-0206 `pose-writer-rules.md`: the feet first, one cell, hands at head height or below, the weapon placed, the same clothes, no effects, the trade's real job). The designer, 2026-12-09: "for the art, do ensure the guideline for making them from the table, eg "must be hot" and stufs".

## 6. Who writes what (pts 1705, 1707, 1720)

**Art writing runs on Opus at medium effort; variety reading on Opus at low** (pt 1707; the designer, after trying low: "actually i take it back. put opus medium", "opus low is ok for variety checking i think"): concept tables, picture concepts, place lines and prompt readers alike, unless a step's own page names another effort.

| Step | Who | Notes |
|---|---|---|
| Concept tables (units, enemies) | the AI writer makes the table to the target distribution (pts 1749, 1751; code rolls nothing; the in-game redraw is separate, pt 1752); one Opus call (medium) writes a whole group; code checks the variety targets; Opus readers (low) read across tables; a zero-context Opus reader (low, pt 1720) reads the prompts; then the poses (Opus low, pt 1761) and the archetype and disposition mapping (Opus low) (pts 1717-1720, pilot E-0562); every step's model: [unit-art section 2](unit-art.md#who-runs-each-step-pt-1720) | the tables the designer calls the standard were made this way (E-0208, E-0213, E-0354); Codex-written rows drifted (E-0450, E-0473); [unit-art section 2](unit-art.md#2-the-table) |
| Event picture concepts | a script deals each take's people, body, archetype, framing, light, beat and place; Opus writers write the scene | E-0553 `deal.py`, `BRIEF.md`; a zero-context Opus reader inside `write.py` |
| The place list | an Opus writer, from each place's own text concept | E-0553 (buildings, around the fort), E-0561 (combat locations) |
| The prompt file | code, from the concept and the fixed lines above | E-0553 `prompts.py`, E-0559 `write2.py` |
| Prompt read before drawing | a zero-context Opus reader: low for the unit table (pt 1720), medium elsewhere (pt 1707) | D-1214 |
| Variety checking | code counts first (section 4), then an Opus reader (low): "would these look like the same picture flipping through?" | pt 1707, E-0555 |
| Drawing | Codex subscription image tool, driven by `codex exec -m gpt-6.2-sol` (the image model behind the tool is not ours to pick) | section 7 |
| Vision reads | Haiku (Claude runs), Luna (designer's Codex runs) | section 7 |
| In game, a unit's redraw | the look and pose writer the player picks: the AI writer's options or a Grok | pts 1554, 1562; [unit-redraw.md](unit-redraw.md) |

## 7. How art is made and checked

- **Table first.** Write and check the concepts, show a small sample to the designer, then draw the set (E-0208, E-0557).
- **Codex subscription by default** (pt 1689): `codex exec` with its image tool, one fresh call per picture, the prompt file passed word for word (E-0553 `draw.sh`). The paid API only where the subscription cannot do the job; there, quality medium, high only with the designer's word (D-1203), Batch for paid full sets (D-0587). No Grok pictures (pt 1569).
- **A vision read only when a function needs it** (pts 1692, 1701): code checks first (size, layout, alpha, edges, keyed share); a vision read runs only when the game needs something from the picture, such as a sprite's height and its particle-effect anchors. Quality checks piggyback on that read (an extra arm, a missing hand, clipping, a genital); no read runs only to check quality. One read per picture version (D-1251, D-1266).
- **Vision on a cheap model only** (pt 807): Haiku when Claude runs the job, Luna when the designer runs Codex (pt 1691). Never Opus or Sonnet, never Claude reading images itself.
- **No re-rolls on placeholder runs**; otherwise propose re-rolls for the designer's pick. No dollar cap on a task the designer gave (pts 170, 307).
- **A refused picture** is held, never reworded to slip past the filter (D-1259).
- **Existing art stays** until a run replaces it; a text change never triggers a redraw; keep originals, prompts and receipts (D-1269 archive in B2; game files in airaider-assets, D-1247).
- **A fault fixed for one art type becomes a rule for all** at once (memory, pt 1077).

## 8. Icons and small art

- Icons, tiles and minor art come nine to a call as a 3x3 sheet, each panel its own spec (D-0550; trait icons D-1102); never for a picture that needs full resolution.
- Goods, skill, trait, attribute, relic and background icons: transparent, the icon finish (D-0551, D-0560, D-0589).
- One picture per good everywhere; a production tile per recipe when a good has several (pts 632, 968).
- Top-view building pictures are deprecated; icons replace them (pt 1693). Production tiles and chibi building icons wait for a new concept (pt 1693); until then they stay as drawn (D-0550, D-1197).
- Quest papers: text-free paper, decoration in a narrow border band (E-0469); readability rules govern anything with text near it.
- Faction banners and card decoration: drawn in the real game (pts 399, 414).

## 9. Readability

Art serves the screen: no rotated text, contrast per surface, unit faces big, readability over atmosphere (D-0637, memory).

## 10. Existing art

Keep existing pictures until a redraw is requested. Each redraw follows section 2 (pt 1783).

- Quest rooms, fort and building rooms, stairs, panoramas (FT-108; scene-art "For the rooms"). Who sets a room's light, its own mood line or the code's hour grading, is open.
- Enemy sheets and boss splashes ([enemy-art.md](enemy-art.md)): drawn before the unit rules; they follow them when redrawn (pt 1693).
- Curios: drawn in the sprite finish (pt 233); not named by pt 1654.
- The world map keeps its atlas layout. Its landscapes follow the illustration style on redraw.

## 11. Updating this document

- **A designer ruling first becomes a D-1103 point** (`node tools/rec.mjs point`), quoting the designer verbatim; then the rule is rewritten in its one home here, citing the point. Rewrite the line, never append a dated note (pt 1689).
- **One rule, one place.** A rule for every picture lives here; a rule for one kind lives on that kind's page (table in section 1). The old pages only point here: add no rule to them.
- **A fix for one art type becomes a rule for all** (section 7): move it up here at once.
- **A wording change reaches the code.** The quoted lines live in code too: `EVENT_STYLE`, `LIVE_SPLASH_STYLE`, `MINI` (section 2). E-0557 `check.mts` and E-0556 `prepare.py` read this page. Grep for the old words and change them everywhere in the same commit.
- **Lessons from a run** go to [findings.md](../findings.md) (`rec.mjs finding`). A lesson that changes how prompts are written also goes into section 5.
- **Places**: edit the sources (the location concepts, E-0553 `places.jsonl`, the extras in E-0561 `build.py`), then rebuild: `python3 build.py build` in E-0561. Never edit `places.json` by hand.
- **Restrictions**: update the table in [unit-art section 11](unit-art.md#11-restrictions-under-review) and the samples page.
- **The samples page** ([Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR)) shows these rules: change it when a rule it shows changes.
- Finish with `node tools/rec.mjs check` and a commit naming the point.
