# Art: the core document

**Start every art task with [OpenAI’s Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting).**

**How a table and its prompts are written, concept first: [tables.md](tables.md).** **No full draw without the full art concept table, seen by the designer** (pt 2832); its [gate](tables.md#before-anything-is-drawn) comes first in every drawing script.

Read [the four principles in §2](#before-changing-or-testing-a-style) before working on prompts or images. Then use the relevant page below (pt 1801).

Every picture in the game follows this page: the finishes, the rules for every picture, the general variety rules, and how art is made and checked. Each kind of art has its own page for what is particular to it (table below). To change this page, see [section 11](#11-updating-this-document). Older pages, sections and records point here (D-1103 point 1689, 2026-12-17: "One is the general artstyle document, that links to how to design unit splashes/sprites, event images, room images, icons, etc").

Sources are cited in brackets: D-records, D-1103 points ("pt"), experiments (E-). A rule marked *Claude's* is a reading or number the designer has not ruled on. The designer is revisiting every restriction (pt 1692); the list and its status are on the [Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) page and in [unit art section 11](unit-art.md#11-restrictions-under-review).

## 1. The kinds of art and their pages

| Art | Page | Finish |
|---|---|---|
| Merc, thrall and enemy splashes, faces, sprite sheets; the concept tables | [unit-art.md](unit-art.md) (the in-game redraw: [unit-redraw.md](unit-redraw.md)) | splash and faces: illustration; sheet: sprite |
| Event pictures; quest (battle location) rooms; fort and building rooms, when redone | [scene-art.md](scene-art.md) (events: [events.md](events.md), [event-sop.md](event-sop.md)); what each building and location is, the concept table: [place-art.md](place-art.md) | illustration |
| Enemies, what differs from mercs and thralls | [unit-art.md section 13](unit-art.md#13-enemies-what-differs) (pt 2276); v5's sheets and wiring: [enemy-art.md](enemy-art.md) | as units: splash illustration, sheet sprite |
| Placeable hold decorations and quest curios | [scene-art.md](scene-art.md#quest-curios) | shared sprite settings on transparent cut-outs (pts 233, 1804, E-0398) |
| Icons, production tiles, chibi building icons, quest papers, faction marks | section 8 below | icon |
| The company's flag: 100 patterns, 100 emblems (accepted, pt 3623) | [flag-art.md](flag-art.md) | emblem drawn, cloth made by code |
| World map | v6: [world-map.md](world-map.md) (point 3208); v5: [world-map.artifact.html](world-map.artifact.html) | v6: sprite (point 3138); v5: illustration (section 10) |
| The shared place list | [places.md](places.md) (built from the text concepts) | none: words for prompts |
| Particles and effects | [presentation.md](presentation.md) "Effects" | code, never painted |
| Accepted concept art: the Hold (whole base, zoom, rooms) and the Sky Isles quest, every picture in one folder | [concept-art.md](concept-art.md) (files in `docs/img/concept-art/`) | as each set |

## 2. The finishes

### The interface is paper

**The game's interface feels like paper and ink** (pts 2496, 2524, 2547). Reports, lists, cards, notices and a unit's page are light handmade sheets with ink on them. The painted pictures (splashes, rooms, events, the map) keep the three styles below and lie on that paper or fill the screen behind it.

- **Woodcuts and carved strips have their own core guide: [woodcuts.md](woodcuts.md)** (which kind where, the painter's words, samples).
- **What is drawn for the interface looks drawn or printed on paper:** icons and small art are colour woodcuts (section 8), the drawing behind the facts always a woodcut ([art-on-paper.md](art-on-paper.md)), the strips between a picture and its facts from a carved woodblock. Never glossy badges, metal, glass or flat symbols. Carved strips: [wood-carvings.md](wood-carvings.md).
- **A screen may be otherwise where that suits it better:** the Prestige menu and a new Prestige tier keep their dark, grand look (pt 2497); where the picture is the point (the fort, a building's room, a quest under way) the panels are dark and see-through so the place shows.
- Which screen is which, and the rules of the sheets: [ui-language.md](ui-language.md), principles 12 and 13. The accepted pictures: [concept-art.md](concept-art.md).

### Game-wide art style

The game uses **three styles** (pt 1783). Choose by what the picture depicts, even when several kinds share a file.

1. **Illustration** covers unit and enemy splashes, dialogue portraits, event cards, rooms, landscapes and all other full illustrations. The same face belongs in a conversation, a fight scene and a recruitment card. Portraits use the splash style with a transparent background.
2. **Sprite** covers the small animated figures and their poses, including enemies and bosses. Use **Shaded Mini G** (pts 1797, 1802, 1923). Placeable hold decorations and quest curios share the sprite settings on transparent cut-outs (pts 233, 1804). The world map is in this style too (pt 3138; its words: E-0704 `styles.py`).
3. **Icon** covers icons, chibis, tiles, small emblems and decorative marks. In v6 they are colour woodcuts (pt 2582, [section 8](#8-icons-and-small-art)). Simplify each subject to read at its display size.

**Illustrations use Clean Cel B** ([comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47), pts 1793, 1801, 1827, E-0585, E-0599). Use sharp controlled linework, hard-edged cel shadows, glossy highlights, expressive eyes and simple shapes in hair and fur. Keep the full painted setting, material detail and the light of the place, hour and weather.

### Before changing or testing a style

Read [OpenAI’s Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting) at the start of every art task (pts 1797–1798, 1801). Start with **Prompting fundamentals** for the model in use. For edits, also read **Transfer a visual style** and **Combine references**.

**Four principles for a shared style** (pt 1799)

1. **Describe the style concisely using concrete visual characteristics.** Choose the cues that distinguish the look, such as line weight, shapes, colour and shading. “Layered cel shadows and bright highlights” is enough to describe that treatment.
2. **Keep the style broadly applicable across subjects.** Would the same words still fit a very different subject? Keep the features that define the style. Put individual features with the subject.
3. **Separate style from subject, composition and technical instructions.** Each part should be editable independently. A style change leaves the same subject doing the same thing in the same composition.
4. **Avoid redundant or overly specific instructions.** State each requirement once. Add detail only when results show a need for it. Leave out explanations of what a visual cue should accomplish.

Use a format that is easy to revise. A short paragraph can be enough. For complex prompts, group related details under clear labels.

| Part | What belongs here |
|---|---|
| Style | The visual treatment shared across subjects. Include proportions when they define the look. |
| Subject and scene | Identity, build, action, expression, setting, materials and the light of this moment. |
| Composition and delivery | View, placement, relative scale, reading order, panel boundaries, background and transparency. |
| Edit and constraints | What changes, what stays fixed, required exclusions and the role of each permitted input. |

See [reference images and edits](#reference-images-and-edits) for image inputs and [comparing styles](#comparing-styles) for experiments.

### Prompt lines

**Illustration · Clean Cel B** (pts 1789, 1793–1794, 1801). Use the [shared illustration file](../../v5/src/unitart/illustration-style.json) for all new illustrations. Its five fields form the approved [E-0585 N block](../../experiments/E-0585-clean-cel-b-and-separated-wording-on-mercs-thralls-and-event/prompts/01N.txt). Join the values in file order with newlines. Keep “richly detailed” in `rendering` (E-0577). The other fields are `characters`, `setting`, `lighting` and `constraints`.

- Mercs, thralls, enemies and events share this wording. Each prompt supplies its own subject, action, location, framing and delivery. Omit the character line for empty scenery.
- Use the light and colours of the actual place, hour and weather (pt 1645). Keep full painted backgrounds. Dialogue portraits retain native transparency. For combined unit sheets, put the separate panel backgrounds in the final line ([v5 wording](unit-redraw.md), pt 1809). Apply the [15° turn](unit-art.md#7-the-faces-picture-stage) in the portrait layout only (pt 1806).
- “High quality” means crisp, with no blur from the style. It never means more pixels (pt 1600). The E-0585 wording describes the finish directly. It applies to future draws. Existing pictures stay in place.

**Sprite · Shaded Mini G** (pts 1921-1923, replacing F of pts 1797, 1802). Use the [shared sprite file](../../v5/src/unitart/sprite-prompt.json). For mercs, thralls and humanoid enemies, combine `style.proportions` and `style.rendering` exactly as in [the unit sheets](../../experiments/E-0586-shaded-mini-f-across-four-mercs-and-two-thralls-before-choos/README.md) and [the enemy sheets](../../experiments/E-0587-shared-clean-cel-and-shaded-mini-f-for-six-enemies/README.md).

> Super-deformed anime miniatures, 2.5 heads tall, expressive mature faces, broad compact torsos and oversized hands and feet. Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Vibrant colors.

G is F with only the finish changed ([E-0608](../../experiments/E-0608-sprite-style-g-shaded-mini-f-with-a-sharp-illustration-finis/README.md)): the designer liked the round 1 quest orc's look, "clean, sharp, but with big enough head" (pt 1921). F's finish was "Bold dark outlines, rounded forms, rich cel shading with layered shadows, warm midtones and bright highlights. Vibrant colors." Sheets drawn in F stay until a redraw.

For nonhumanoid enemies, replace only the proportions with “Super-deformed anime miniatures. Keep the anatomy of the creature in the splash.” For props, keep the object’s shape. Use the same rendering throughout. Keep the ink instruction separate on pose sheets (pt 1146).

> Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes.

**Base 2 / Idle B** (`idleB`, pt 1805). The idle loop alternates Base 1 (Idle A) and Base 2 (Idle B). Keep this instruction separate from the style and from the larger changes in walk, work and attack.

> Redraw Idle A at the top of a relaxed breath. Let the torso rise visibly and the arms and clothing follow. Keep the feet planted, the head angle, gaze and expression unchanged, and the same grip on any equipment.

Keep the magenta sheet and let the game add the effects (D-1245).

**Icon** (v5's icons and chibis, D-0550, D-0551, pt 1783; v6's are colour woodcuts, [section 8](#8-icons-and-small-art)): one bold object filling about 70% of its square, a thick dark outline, chunky shapes, at most three objects, no small details, no text; drawn on a transparent background, the UI adds any backing colour.

## 3. Rules for every picture

### Words and prompts
- **Never ask for "flat color blocks" or "vivid saturated colors" in an illustration** (scene-art rule 2, E-0551). Sprites use layered cel shadows. Icons follow section 8.
- **Plain words, never a game's or artist's name** (D-0311). Genre words such as "kemono" go in only where the rule asks (unit-art section 3).
- **Name the place's own materials** (tile, brick, plaster, copper, marble, cloth, stone); with none named a place comes out plain wood (pt 1647).
- **The Background line goes last** in every image prompt (pt 279).
- **Lean prompts**: every token counts for players (pt 1058). Before any wording change, a reader with no context reads the full rendered prompt and lists contradictions; fix at the source, cutting words before adding any (D-1214).
- **Read the earlier runs' prompt lessons first** ([findings.md](../findings.md), E-0041) and check the exact copy the designer will see (AGENTS.md).

### Reference images and edits

Use text alone except for sprite sheets drawn from their own splash (pts 1650, 1693). The fort's rooms are the other exception: one plain grey picture marks where the people stand and their size, never a style (pt 2450). Attached style pictures reduced detail and encouraged copying in E-0551.

For each permitted input, give its number and say exactly what to take from it (pt 1799). On a sprite sheet, **input 1** is the template for cell boundaries, scale and ground position. **Input 2** is the splash for identity, markings, outfit and gear. Leave out the splash scenery. For an edit, specify what changes and separately list what stays fixed.

### People in any picture
- **Hot but safe for work; adults only** (pts 915, 272, 1486; AGENTS.md; the one exception is the baby in the pictures of a birth and a first birthday, wrapped up in a grown-up's arms, in a picture that is warm and never hot: [family.md](family.md), pt 4017): "A grown adult, sexy and hot, still safe for work". Hotness over variety: popular builds and archetypes come up more often, the rest still exist (memory, E-0048).
- **SFW fails only when genitals show** or a sex act is shown (D-0907, pt 1332). Underwear, cleavage, bare chests, torn clothes never earn a redraw.
- **Never childlike.** Childlike means a loli or shota look, and that is never allowed. Clean-shaven faces and young adults are not childlike and are fine (D-0907). Specify adult identity in every unit prompt. The sprite style sets the miniature proportions. *Claude's* (E-0603 rounds 7-8): in a scene full of super-deformed figures, slim figures with soft round faces read young, so the shared figure line gives everyone an adult build ("the women have mature womanly figures and defined adult faces with strong cheekbones and jaws, the men broad adult builds"), and the one cheap vision read checks every figure's age on 2-3× crops before the picture is shown.
- **Beastfolk** (pt 1509): wolfkin and catfolk men are furry anthros, dragonkin men fully scaled anthros; their women are human-skinned with ears and a tail, or horns.
- **Who stands behind the main people: nobody, a few or a crowd, by what makes most sense** (pts 3261, 3277; accepted with its samples: "the distrbition and samples look excellent"). It is chosen for every event picture by itself, from its story, its place and its moment. **There are no shares to aim for** (the designer: "we dont aim for any distribution, just what makes most sense").
  - **Nobody:** somebody is alone, or two or three are among themselves: a private talk, a secret, a night watch, a sickbed, a lonely road; or others there would contradict the story (nobody saw the thief).
  - **A few:** two to five others with a reason to be there: they work there, wait, pass by, watch or lend a hand.
  - **A crowd:** the moment itself is one: a feast, a fair, a match, a battle, a show, the whole company together.
  - **We are a mercenary company of many people, so an event of the whole company shows several** (the designer: "events etc that involves the entire company should ofc have multiple people in it"): a few when some of them do it, a crowd when all of them do.
  - **The plan says which, and so does the prompt,** in words: "Nobody else is in the picture", "only two to five other people", "a crowd of". Left unsaid, the painter fills the space: 79% of the pictures drawn before this rule have six or more behind. Those stay as they are (the designer: "keep the ones we already generated though"). In the test the painter kept to it in 15 of 15 (E-0553, "Who stands behind"; [the 15 pictures](https://claude.ai/artifact/Bx6TafAJMximu8StMgLL9g)).
- **An event's picture shows the moment itself** (pt 4321): the thing the title names while it happens, never what came after. A strength potion is drawn mid-gulp with the shirt tearing, not as a big man at work later. The prompt says it in its own line ("The moment shown, happening right now: ..."). **The exception is a story whose joke is what came of it** (pt 4329): the merc who licked a frozen sword sits with a sore red tongue in his mug, the frosty sword behind him.
- **Somebody who is being caught never smiles** (pt 4329): in an event that brings us a captive, the captive is angry, frightened, ashamed or exhausted. No grin, no dreamy look, no laughing along, however funny the story is. **The model is e8276-4, "Hardly Time for a Towel"** (pt 4334, "this is the vibe for captive things"): our own people are hot, busy and in charge; the robber chief is tied to a post, teeth bared, red with anger and shame, straining against the rope. A captive smiles only when that one story is about it. Pictures drawn before stay as they are.
- **A dead or cooked dragon, basilisk or lizard never shows its head** (pt 4329): it looks like one of our dragonkin. Its tail, a claw or slices of meat say what it was.
- **People who come to gawk are seen gawking** (pt 4332): their faces are turned to us, their eyes are fixed on the bodies, mouths open, blushing, leaning in, and nobody looks at anything else. Say where they look; "a queue waits" draws a queue that waits.
- **Faces fit the moment**: each face shows what that person feels now (pt 1663). No expression, mood, look or archetype dominates a set: variety (pt 1693, withdrawing a fixed smile share).

### Content
- **Tears only where the story has them** (pt 4309; the designer: "crying should make sense"). A real loss, great pain, onions. Joy, pride and a goodbye show in a grin, a hug, a raised chin, wide eyes.
- **No urine, faeces or droppings in any picture** (pt 1737; the designer, on an event picture of a bat over a table: "pls disable piss/feces images"). A story may mention them in its text; its picture shows another moment.
- **Blood** (pts 1674, 1695): the bar is E-0559's wounded wolfkin on a burned watchtower: a bloodied axe, a gash held on the ribs. Cool dark-fantasy blood is fine (blades, clothes, the ground, a fighter, a wound, a lash mark). Out: gaping or gushing gore, dismemberment, **a beaten face** (split lip, black eye, bruised face).
- **Restraints before blood** to show a hard world (pts 1670, 1675). Thrall restraints: [unit-art section 5](unit-art.md#5-thralls).
- **Lights of the world**: candles, torches, oil lanterns, braziers; never a lamp that looks like a machine (pt 1670).
- **Medieval to musket**: no modern props or words (E-0206 rules 17-18).
- **No readable writing** anywhere (squiggles at most); no religious cue in any look, mask or name (D-0823).
- **No words, letters or numbers in a finished v6 picture** (pt 2804): the game sets them over it as live text, so that they can be translated. Draw signs, banners, plates and buttons blank ([ui-language.md](ui-language.md) principle 15).
- **No Christian crosses in new pictures** (gravestones, spires, altars, robes, banners); say in the prompt what stands there instead. **Finished pictures are not searched or redrawn for it:** one is mended when the designer meets it in play (pts 4054, 4055: "while we dont want christian crosses, dont have to retroactively fix them").
- **Never the word "slave"** in an image prompt (pt 245: refused); stacked sultry cues get refused (pt 314).

### Backgrounds, layout and size
- For API calls, set size, quality, format and background in the request. Verify the returned dimensions and check the alpha channel where transparency matters.
- **Painted scenes** fill the panel to every edge. Request opaque output for event cards, enemy splashes and standalone scenes. The UI fades any edges that need to blend (pts 1599, 1787).
- **Merc and thrall splash with four portraits** (pt 1787, [E-0566 comparison](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47)). Request one transparent PNG. Paint the left scene completely and export it opaque. Leave only the space around the faces on the right transparent. Preserve their native alpha. See [unit art §7](unit-art.md#7-the-faces-picture-stage).
- **Everything in the game is WebP** (pt 3726): quality 95, the full pixel size, transparency exact, the PNG originals in Google Drive (skill `to-webp`). A PNG is only for work in progress: a picture still attached to a draw, or a sprite sheet still on magenta; keyed, it is saved as WebP.
- **Every character sprite sheet opaque on flat magenta #FF00FF** with a bold near-black outline round every figure, no magenta on the character, keyed by `v5/server/unitart/magenta_key.py` (D-1245, pts 1057, 1077).
- **True cut-outs** (icons, decorations, quest curios) ask the API for a transparent background (pt 282).
- **Keep effects separate in production.** Sprites show the act by pose and weapon. The game adds effects from anchors read once per image (pts 192, 229, 1057). In a complete quest concept painting, draw the effects too so the designer can judge the moment as it will look in play (pt 1827).
- **Layout lines separate, never surround**; they run edge to edge; a template is copied literally (D-1210, pts 850, 851).
- **State the pixel size and aspect ratio in every Codex prompt**, then check the returned size in code (E-0547). Never change an image's size unasked (pt 1600).
- **Where figures stand, the floor runs to the bottom edge**; drops, water and walls go behind it (pts 806, 808, E-0425).
- **The lowest resolution that works, proposed first** (pt 2671; the designer: "use the lowest possible resolution that works", "PROPOSE the resolution to the human first before doing it"). Before drawing a new kind of picture, or an old kind at a new size, tell the designer the size, why a smaller one would not do, the price each and in all, and wait for their word. **The same on Codex and on the paid API** (pt 2673; the designer: "it doesnt matter if its codex or paid no?"): one spends the subscription's limit, the other money. *Claude's:* trial pictures count too, and a trial's size never passes into a bulk run without being proposed; if the Codex tool offers no size setting, say so and name the size it returns; what works is judged at the largest size the game shows it; start from the smaller size and go up only when it looks soft there.
- **Never shrink a finished picture for load size** (D-0355): the game ships on Steam.

## 4. Variety: rules for every art set

- **Variety is the core rule of every table** (pt 1718): every dealt or written part has a target and a check, at the group, the table and the whole set; the unit table's targets are [unit-art section 9](unit-art.md#9-variety-the-core-rule), a model for the other sets.
- **Every tabled art set has a variety checker** (pt 1693), sprite poses included, run before anything is drawn (pts 1645, 1649): count how often each place, pose, expression, light, framing and story shape repeats; cap them; then a separate reader looks for what counts miss ("would these look like the same picture when flipping through?", E-0555).
- **Places are counted by family**: the same arena with other props and light is one place (AGENTS.md, E-0552). Name each place's own look and materials (pt 1647).
- **The place comes after the person or the story, chosen by the writer to fit it** (pts 1741, 1742, over pt 1649's place apart from the job); within that, vary it.
- **Show the act**: the most physical instant or its plain result, never people standing, pointing or watching (pt 1658); an attack is one readable instant (pt 1687).
- **Rich is finish, not a crowd**: texture, light and depth; vary the headcount (pt 1512).
- **Vary place, hour, weather, framing, mood and peoples**; the nine races come up evenly, men and women (pts 1486, 1655).
- **Plan each picture on its own, then compare across the set** by job or kind; parallel writers converge (E-0555, E-0213).
- **Colours offered are spread**, never the same ten (pt 956).
- **A pool is inspiration, never a limit** (pt 1693): a writer may go past it, and small pools are grown (today about 15 pose ideas a slot, 12 to 14 face ideas).
- **One place list for every picture: [places.md](places.md)** (pts 1693, 1703). The writers of unit splashes and event pictures pick from it: every combat location, every building and its rooms, the fort and what lies around it, town and road, the faction homes. Each place is counted as its own family.
- Each kind's own variety rules are on its page.

## 5. Writing an image prompt: what makes a picture look good

Use section 2’s illustration block for splashes, portraits and scenes, Shaded Mini for sprites, and the icon treatment for icons and chibis. Approved examples: the [samples page](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) and [unit-art section 6](unit-art.md#approved-splash-examples). Code assembles each prompt from the concept and the [shared style](#before-changing-or-testing-a-style) (pt 1705). The table below describes a scene with people. Other compositions use the applicable parts and their own layout rules. The scene word count applies only to the scene description.

| # | Line | What it says | Source |
|---|---|---|---|
| 1 | Frame | the picture's kind and use, the exact pixel size and aspect ratio | E-0547, E-0559 |
| 2 | Scene | 40 to 80 words (pt 1734; a unit splash's setting at most 30, pt 1736): the hour and a plain place ("a big castle kitchen": what it is in a few common words, never its specific look; [places.md](places.md), pt 1762); each person (gender, race as seen, build, one detail, the face, what the body does); then what is behind | events.md rule 10, pts 1658, 1663 |
| 3 | People | only the people described; striking attractive adults; dressed for the weather and the work; every face shows what that person feels now | scene-art rule 1 |
| 4 | Mood | the mood of the place and light; a dark story adds the dark-fantasy staging (bold dynamic pose, deep shadows, one hard light, real danger) | E-0559, E-0560 |
| 5 | Style | the shared block in section 2, word for word | pts 1654, 1667, 1801 |
| 6 | Background or layout | last, always | pt 279 |

**What made pictures look good, and what spoiled them:**

- **The guide worked in the illustration comparison** (E-0585, pt 1801). Across six unit pairs and four event pairs, the designer preferred the version with concrete rendering cues and separate character, setting, lighting and text instructions. It kept “richly detailed” and dropped generic quality adjectives and the fixed brightness. The trial compared the whole revision. Check transparency separately.
- **One read** (pts 1734, 1736, 1789). Make every picture understandable at a glance. Give the subject one clear action and let the setting support it. The more people and the smaller the display, the fewer details the prompt needs to name. Keep the whole setting painted. A unit splash’s setting takes at most 30 words for the hour, weather, place and any props the pose needs.
- **Materials and objects** (pts 1647, 1789). Name the materials that distinguish the place, such as stone, tile, cloth or metal. The [place list](places.md) supplies ideas. Without a material the model tends to draw plain wood.
- **Light from the place.** One hour, one weather, one light source that fits them, said by naming the hour and weather; the prompt's fixed light line does the rest, so a setting adds no sentence about the light (pt 1736); a hard key light cutting the figures out of the dark makes the drama (pt 1645, E-0559).
- **A story moment, not a pose.** Mood comes from the story first and the mood line second (E-0551); write the most physical instant (pt 1658). People standing and looking read as flat.
- **Words only.** An attached picture cut fine detail by 40% and got copied (E-0551, pt 1650).
- **Never "vivid saturated colours" or "flat colour blocks" in an illustration**: they brighten and flatten every scene (E-0551).
- **Say it plainly where it applies.** Put a fix beside what it governs ("every hem a clean unbroken line" beside the outfit), not in a rule at the end (E-0206). Name the stance and the feet; name no figure that should not be drawn (E-0206, E-0354). Coverage comes from structural garments (bodice, vest, breastplate), never from adjectives on clingy cloth (E-0041).
- **Beastfolk in words**: "a furry wolfman, fur all over", never "a wolf's head" (drawn as a mask; pt 1696), and "a snout", never "with a muzzle" (drawn as a strapped-on one; pt 2073).
- **Read for contradictions before drawing.** Check the final text after each renderer has applied its own substitutions (E-0581). A reader with no context reads the full rendered prompt: E-0559's caught a hood hiding the face the prompt asked to show, a bare chest in a blizzard and "held gear" with nothing held (D-1214).
- **In a table, the characters are designed by the AI, never rolled by code** (pts 1749, 1751, 1752): the writer gets the slots, the target distribution and the archetype pool, plans all the looks of its batch side by side, and chooses each one's archetype, body, outfit and colours from who the person is; code only counts the result. Rolled fields gave characters patched together around their inputs, half of them teal. **The game's own redraw is a different job** ([unit-redraw.md](unit-redraw.md), pt 1752): there the unit already exists, so the engine hands the writer its facts and suggestions, and one call draws that one unit. Never carry one method into the other.
- **Event pictures the same way:** the writer plans the cast, places, moods and views of a whole table side by side, to shares given as an aim ([tables.md](tables.md), pts 1742, 2098). Dealt inputs stay for the game's own live texts and sample pools ([prompts.md](prompts.md)).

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
- **Offline one-offs.** Use the Codex subscription whenever possible (pts 1689, 1793, 1794). Pass each prompt verbatim in a fresh call. **Paid offline work on the API uses GPT Image 2.6 Sunburst at High** (`gpt-image-2.6-sunburst`, `quality: high`), the closest match to the subscription’s pictures (pt 2350; it replaces D-1203’s Medium for offline art). **Drafts too:** Medium was tried for concept drafts and is "terrible" (pt 2364). Paid pictures go direct, not on the Batch API: OpenAI's page marks it "Not supported" for 2.6 Sunburst (pt 2374, withdrawn). Give the designer the price before a paid run. Never copy the model or quality from an older script: those are 2.5 Medium.
- **On demand in game.** Offer GPT Image 2.5 and 2.6 Sunburst, each at Low, Medium and High. Default to **2.5 Medium** (pt 1794, [unit redraw](unit-redraw.md)). No Grok pictures (pt 1569).
- **Subscription image quality.** The designer judged the Codex samples almost identical in quality to GPT Image 2.6 Sunburst High (E-0574, E-0575). The underlying model and quality setting remain unconfirmed (E-0462).
- **Flare is ruled out** for game art (pt 1792). In E-0574 it cost the same as Sunburst on all six matched pairs and the designer preferred Sunburst.
- **A vision read only when a function needs it** (pts 1692, 1701): code checks first (size, layout, alpha, edges, keyed share); a vision read runs only when the game needs something from the picture, such as a sprite's height and its particle-effect anchors. Quality checks piggyback on that read (an extra arm, a missing hand, clipping, a genital); no read runs only to check quality. One read per picture version (D-1251, D-1266).
- **Vision on a cheap model only** (pts 807, 1691, 1795). Use Luna on Codex and Haiku on Claude. Looking at previews, contact sheets or generated images in the main session counts as a vision read too. For demos, check files and layout in code and give the designer the pictures to judge. Keep the functional read limit above.
- **No re-rolls on placeholder runs**; otherwise propose re-rolls for the designer's pick. No dollar cap on a task the designer gave (pts 170, 307).
- **A refused picture** is held, never reworded to slip past the filter (D-1259).
- **Existing art stays** until a run replaces it; a text change never triggers a redraw; keep originals, prompts and receipts (D-1269 archive in B2; game files in airaider-assets, D-1247).
- **Share the principle across art types** (pts 1077, 1798). Record what generalizes here. Each content session applies it to its own prompts.

### Comparing styles

For a style experiment, save the starting prompt, settings, permitted inputs and result. Change one thing at a time (pt 1799). Swap only the style block for each candidate. Try the same wording on contrasting subjects and compare at play size. Check the assembled prompt for conflicts before drawing. Keep a new detail in the shared block only if it helps across the intended range.

## 8. Icons and small art

- **v6: every icon is a small colour woodcut** (pts 2524, 2559, 2582), printed as if on the paper itself. In these words: "Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks printed under the lines." The whole prompt is `icons4` in [E-0670](../../experiments/E-0670-v6-icons-drawn-on-paper-goods-skills-traits-buildings-and-ti/README.md)'s `prompts.py`. **Four icons to a call, a 2 x 2 sheet** (pt 2554; nine risks mixing them up, sixteen never), transparent. On a dark panel code adds a thin rim of paper. **A building's icon is its tool on a hanging shop sign** (pt 2596), **the sign another for each family** (pt 2611): Prestige a violet cloth banner, Gatherers a green slice of log, Workshops a pale wooden board, Morale a yellow oval, Captives a riveted iron plate, Quest and other a blue shield; the icon and the empty sign are drawn apart and put together by code, so each building has its icon with and without the sign (pt 2617); every sign has a pale face with the family's colour in a thick border, so the icon is easy to see (pts 2620, 2624), as an anvil for the Smithy: a sign is always a building, a bare object a skill or a good; never a house or a room (`signs` in the same file). **A faction's emblem** is its `mark` in its `colors` (v5 `data/factions.ts`) on a round disc (pt 2597). **The production tiles are square colour woodcuts too** (pts 2576, 2577; `screens/building-1-farm.jpg`, `building-3-smithy.jpg`; `four` in the same file), each with its own leading colour, on the building screens as accepted (dark framed panels, a coloured rim round each tile). The list of every icon and tile v6 needs is in E-0670 (FT-129). The rules below are v5's; their subjects and formats still help.
- **v6: an enemy type's icon is one head seen from the front** (pt 4137), the 36 in E-0774 `types/` (`prompts.py`, `raw/cut`); never a faction's emblem.
- **v6: an item has an icon for each half star** (pts 2996, 3009, 3590; E-0670 `missing.json`). The kind keeps its sign (a die, a crown, a sword on a book) and one ladder runs through every kind: plain, rope or iron, dark red copper, silver, gold, two wide wings, wings before a solid orange sun. A step must change the shape or a strong colour; a thin trim, small wings, or pale things on paper are lost at 32 px. No arrows beside an item.
- **v6: relics are colour woodcuts as well** (pt 2584, chosen over clean cel), four to a sheet (pt 2575), each a whole object cut out on real transparency, larger and with more of its own shape than an icon. The prompt is [E-0660](../../experiments/E-0660-relic-subtypes-for-v6-the-table-of-concrete-things-and-four-/prompts/st-wood-1.txt)'s, word for word but for the four objects.
- v5: icons, tiles and minor art came nine to a call as a 3x3 sheet, each panel its own spec (D-0550; trait icons D-1102); never for a picture that needs full resolution.
- Goods, skill, trait, attribute, relic and background icons: transparent, the icon finish (D-0551, D-0560, D-0589).
- One picture per good everywhere; a production tile per recipe when a good has several (pts 632, 968).
- Top-view building pictures are deprecated; icons replace them (pt 1693). Production tiles and chibi building icons await a new concept (pt 1693). Keep the current art until then. Chibis are square building icons, one per tier for research, buildings and jobs (D-1197). The full room behind the workers is an illustration.
- Quest papers: text-free paper, decoration in a narrow border band (E-0469); readability rules govern anything with text near it.
- The nine factions' marks are final (pt 3550) and used alone, without a flag; colours in [ui-language.md](ui-language.md), the homes in [concept-art.md](concept-art.md) (pt 3567). Card decoration: drawn in the real game (pts 399, 414).

## 9. Readability

Art serves the screen: no rotated text, contrast per surface, unit faces big, readability over atmosphere (D-0637, memory).

## 10. V6 art review

**Current rules.** The three styles in [section 2](#2-the-finishes) apply across the game (pts 1783, 1787, 1789, 1791, 1793–1794). Clean Cel B replaces C everywhere, including events. Keep “richly detailed” and the full setting. Dialogue portraits have native transparency. Shaded Mini G applies to friendly and enemy sprites alike (pts 1797, 1802, 1923). Icons and chibis share the third style and keep [the existing rules](#8-icons-and-small-art) while their v6 examples are reviewed. Existing art stays until a redraw is requested.

**Open reviews** for the [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). The E-0585 illustration and E-0586/E-0587 sprite wording are approved (pts 1801–1802). The [portrait turn](../../experiments/E-0589-current-unit-portraits-compared-with-a-fifteen-degree-turn/README.md) is approved (pt 1806). **Clean Cel for the game’s illustrations** is confirmed (pt 1827, A in [E-0599](../../experiments/E-0599-fort-scenery-styles-at-two-zoom-levels-with-shaded-mini-merc/README.md)). Every accepted concept picture is listed in [concept-art.md](concept-art.md), its file in `docs/img/concept-art/`. The Hold's accepted concept is the [Base screen concept art](https://claude.ai/artifact/7wM1UY2H9woDuXdiMBt5d7) page: the finished base for three companies at T1 to T4 on its Final tabs (E-0605, pt 1864), built on the screen and room layers (E-0602, E-0603, pts 1832, 1848); rules in [scene-art.md](scene-art.md#for-the-rooms-when-they-are-redone). See [scene art](scene-art.md#for-the-rooms-when-they-are-redone) for the fort, the facade and the room layers. The [Sky Isles Page](https://chatgpt.com/space/page_178235cf0b588191aea8365cabefa4b3) is the accepted concept reference for quest staging and effects (E-0601, pt 1829). The icon style is the colour woodcut (pt 2582); its first sheets, the building icons and the tiles are in E-0670. Use the [shared comparison method](#comparing-styles) and [generation rules](#7-how-art-is-made-and-checked). Existing art is a starting point for the open v6 reviews below.

| Review | What to show | What to judge |
|---|---|---|
| [Icons, chibis and production tiles](#8-icons-and-small-art) | Compare the existing art with alternatives at actual button size. Try one signature object versus a miniature building across tiers, then a station versus its product for a recipe. Include goods, skills, traits, attributes, backgrounds and relics. | The colour woodcut is settled (pt 2582). Can players tell similar recipes and different goods apart without labels? |
| [Hold and quest rooms](scene-art.md#for-the-rooms-when-they-are-redone) | Put the same Shaded Mini figures in a workshop, the Farm and a battle location. Compare daylight and night. | Can the player follow the action and tell buildings and tiers apart? Decide how much lighting to paint into the room and how much the game adds by hour. |
| [Decorations and quest curios](scene-art.md#quest-curios) | Show a placed decoration on a walkway and an interactive curio in a quest room, each beside a merc. Use the same settings for both (pt 1804). | Can players recognize each object at play size and tell when the curio has been used? |
| Hold architecture and landscape | Check the entrance, stairs, walkways, empty room slots and seasonal panorama together in the hold view. These use the room illustration style. | Can players follow paths and read the rooms against the landscape in different weather? Check panorama seams (FT-082, FT-106). |
| [Atlas](world-map.artifact.html#redo) and remaining screen art | Check the same atlas layout with Clean Cel terrain under pins and faction marks. Review shields, seals, banners, card frames and quest papers where players see them. | Check landmark and text readability. |

Keep effects in code. A banner symbol or map pin belongs with icons, a painted landscape belongs with illustrations, and a separate figure on that landscape follows the sprite rules. No additional style is needed for a screen that combines them.

## 11. Updating this document

- **A designer ruling first becomes a D-1103 point** (`node tools/rec.mjs point`), quoting the designer verbatim; then the rule is rewritten in its one home here, citing the point. Rewrite the line, never append a dated note (pt 1689).
- **One rule, one place.** A rule for every picture lives here; a rule for one kind lives on that kind's page (table in section 1). The old pages only point here: add no rule to them.
- **Keep style reviews at the level of shared principles** (pt 1798). Leave individual fixes to the relevant content session. Older examples document their original experiment. A pending v6 review is an open design question.
- **When implementing approved prompt wording**, follow [the four principles](#before-changing-or-testing-a-style) first. Edit the illustration style once in the file linked in section 2. Run E-0557 `check.mts` and the unit art prompt tests. Edit the sprite fields linked in section 2. Check the assembled prompt in `v5/src/unitart/prompts.ts` and the offline output.
- **Lessons from a run** go to [findings.md](../findings.md) (`rec.mjs finding`). A lesson that changes how prompts are written also goes into section 5.
- **Places**: edit the sources (the location concepts, E-0553 `places.jsonl`, the extras in E-0561 `build.py`), then rebuild: `python3 build.py build` in E-0561. Never edit `places.json` by hand.
- **Restrictions**: update the table in [unit-art section 11](unit-art.md#11-restrictions-under-review) and the samples page.
- **The samples page** ([Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR)) shows these rules: change it when a rule it shows changes.
- Finish with `node tools/rec.mjs check` and a commit naming the point.
