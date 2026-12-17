# Art: the core document

Every picture in the game follows this page: the finishes, the rules for every picture, the general variety rules, and how art is made and checked. Each kind of art has its own page for what is particular to it (table below). Older pages, sections and records point here (D-1103 point 1689, 2026-12-17: "One is the general artstyle document, that links to how to design unit splashes/sprites, event images, room images, icons, etc").

Sources are cited in brackets: D-records, D-1103 points ("pt"), experiments (E-). A rule marked *Claude's* is a reading or number the designer has not ruled on. The designer is revisiting every restriction (pt 1692); the list and its status are on the [Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) page and in [unit art section 11](unit-art.md#11-restrictions-under-review).

## 1. The kinds of art and their pages

| Art | Page | Finish |
|---|---|---|
| Merc and thrall splashes, faces, sprite sheets; the concept table | [unit-art.md](unit-art.md) (the in-game redraw: [unit-redraw.md](unit-redraw.md)) | splash: illustration; sheet: sprite |
| Event pictures; quest (battle location) rooms; fort and building rooms, when redone | [scene-art.md](scene-art.md) (events: [events.md](events.md), [event-sop.md](event-sop.md)) | illustration |
| Enemies: normal, elite and boss concepts, sheets, boss splashes | [enemy-art.md](enemy-art.md); they follow the unit rules of [unit-art.md](unit-art.md) (pt 1693) | as units: splash illustration, sheet sprite |
| Icons, production tiles, chibi building icons, quest papers, faction marks | section 6 below | icon |
| World map | [world-map.artifact.html](world-map.artifact.html), "Known issues, and how to remake the map" | its own painting (section 8) |
| Particles and effects | [presentation.md](presentation.md) "Effects" | code, never painted |

## 2. The finishes

**Illustration** (splashes, event pictures, every scene; pts 1654, 1667, 1676, 1687). The style line, word for word:

> Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; crisp dark lineart with soft shading, the light and colours fitting this scene's mood, weather and hour, like the key art of a fantasy anime game. No text, letters or numbers anywhere.

- For a picture with nobody in it, "depth behind the figures" becomes "depth".
- In code: `EVENT_STYLE` (`v6/tools/merc-looks/event-finish.mjs`) and `LIVE_SPLASH_STYLE` (`v5/src/unitart/prompts.ts`) hold this exact line.
- Light and colour follow the picture's own place, hour and weather, never a house mood (pt 1645).
- "High quality" means crisp, no blur from the style; never more pixels (pt 1600).

**Sprite** (every sprite sheet: mercs, thralls, enemies, bosses; pts 924, 1057, 1077, 1146, 1692: "sprite shoul keep their flat cel"). Flat cel: the `MINI` style line and the ink line in `v5/src/unitart/prompts.ts`: compact mini anime figures about 3.5 heads tall, a bold even near-black outline, flat colours with one hard shadow and one highlight, shapes that read small. The ink line is for sheets only, never a splash (pt 1146).

**Icon** (D-0550, D-0551): one bold object filling about 70% of its square, a thick dark outline, chunky shapes, at most three objects, no small details, no text; drawn on a transparent background, the UI adds any backing colour.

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
- **Never childlike.** No character may look like a child: no loli or shota look, ever. Adult means adult face and adult proportions; a clean-shaven face or a young adult is still an adult and fine (D-0907). Stacked youth cues (petite, shy, blush, big eyes, oversized clothes) draw a child, so they are never stacked. The `ADULT` line is on every unit prompt.
- **Beastfolk** (pt 1509): wolfkin and catfolk men are furry anthros, dragonkin men fully scaled anthros; their women are human-skinned with ears and a tail, or horns.
- **Faces fit the moment**: each face shows what that person feels now (pt 1663). No expression, mood, look or archetype dominates a set: variety (pt 1693, withdrawing a fixed smile share).

### Content
- **Blood** (pts 1674, 1695): the bar is E-0559's wounded wolfkin on a burned watchtower: a bloodied axe, a gash held on the ribs. Cool dark-fantasy blood is fine (blades, clothes, the ground, a fighter, a wound, a lash mark). Out: gaping or gushing gore, dismemberment, **a beaten face** (split lip, black eye, bruised face).
- **Restraints before blood** to show a hard world (pts 1670, 1675). Thrall restraints: [unit-art section 5](unit-art.md#5-thralls).
- **Lights of the world**: candles, torches, oil lanterns, braziers; never a lamp that looks like a machine (pt 1670).
- **Medieval to musket**: no modern props or words (E-0206 rules 17-18).
- **No readable writing** anywhere (squiggles at most); no religious cue in any look, mask or name (D-0823).
- **Never the word "slave"** in an image prompt (pt 245: refused); stacked sultry cues get refused (pt 314).

### Backgrounds, layout and size
- **Opaque for painted pictures** (splashes, scenes); edges that must blend are faded by the UI in CSS, never in the drawing (pt 1599: transparent requests draw softer).
- **Every sprite sheet opaque on flat magenta #FF00FF** with a bold near-black outline round every figure, no magenta on the character, keyed by `v5/server/unitart/magenta_key.py` (D-1245, pts 1057, 1077). Unit faces are drawn the same way, on a magenta column (pt 1599).
- **True cut-outs** (icons, decorations) ask the API for a transparent background (pt 282).
- **No painted effects** on anything the game animates: sprites show the act by pose and weapon; the game adds every effect as particles, read once per image (pts 192, 229, 1057).
- **Layout lines separate, never surround**; they run edge to edge; a template is copied literally (D-1210, pts 850, 851).
- **State the pixel size and aspect ratio in every Codex prompt**, then check the returned size in code (E-0547). Never change an image's size unasked (pt 1600).
- **Where figures stand, the floor runs to the bottom edge**; drops, water and walls go behind it (pts 806, 808, E-0425).
- **Full resolution**: the game ships on Steam; never shrink art for load size (D-0355).

## 4. Variety: rules for every art set

- **Every tabled art set has a variety checker** (pt 1693), sprite poses included, run before anything is drawn (pts 1645, 1649): count how often each place, pose, expression, light, framing and story shape repeats; cap them; then a separate reader looks for what counts miss ("would these look like the same picture when flipping through?", E-0555).
- **Places are counted by family**: the same arena with other props and light is one place (AGENTS.md, E-0552). Name each place's own look and materials (pt 1647).
- **The place is chosen apart from the job or role**: a gladiator can fight in a jungle or rest in a cell (pt 1649).
- **Show the act**: the most physical instant or its plain result, never people standing, pointing or watching (pt 1658); an attack is one readable instant (pt 1687).
- **Rich is finish, not a crowd**: texture, light and depth; vary the headcount (pt 1512).
- **Vary place, hour, weather, framing, mood and peoples**; the nine races come up evenly, men and women (pts 1486, 1655).
- **Plan each picture on its own, then compare across the set** by job or kind; parallel writers converge (E-0555, E-0213).
- **Colours offered are spread**, never the same ten (pt 956).
- **A pool is inspiration, never a limit** (pt 1693): a writer may go past it, and small pools are grown (today: 33 venue families, about 15 pose ideas a slot, 12 to 14 face ideas).
- **One place pool** for event pictures and unit splashes alike (pt 1693), grown toward hundreds of places (event pictures aim at 100 or more, pt 1648).
- Each kind's own variety rules are on its page.

## 5. How art is made and checked

- **Table first.** Write and check the concepts, show a small sample to the designer, then draw the set (E-0208, E-0557).
- **Codex subscription by default** (pt 1689): `codex exec` with its image tool, one fresh call per picture, the prompt file passed word for word (E-0553 `draw.sh`). The paid API only where the subscription cannot do the job; there, quality medium, high only with the designer's word (D-1203), Batch for paid full sets (D-0587). No Grok pictures (pt 1569).
- **Image checks are minimal** (pt 1692): code checks first (size, layout, alpha, edges, keyed share); the only vision read is the one a picture needs anyway (a sprite's height and effect anchors), and that one read also flags egregious mistakes (an extra arm, a missing hand, clipping, a genital). One read per picture version (D-1251, D-1266).
- **Vision on a cheap model only** (pt 807): Haiku when Claude runs the job, Luna when the designer runs Codex (pt 1691). Never Opus or Sonnet, never Claude reading images itself.
- **No re-rolls on placeholder runs**; otherwise propose re-rolls for the designer's pick. No dollar cap on a task the designer gave (pts 170, 307).
- **A refused picture** is held, never reworded to slip past the filter (D-1259).
- **Existing art stays** until a run replaces it; a text change never triggers a redraw; keep originals, prompts and receipts (D-1269 archive in B2; game files in airaider-assets, D-1247).
- **A fault fixed for one art type becomes a rule for all** at once (memory, pt 1077).

## 6. Icons and small art

- Icons, tiles and minor art come nine to a call as a 3x3 sheet, each panel its own spec (D-0550; trait icons D-1102); never for a picture that needs full resolution.
- Goods, skill, trait, attribute, relic and background icons: transparent, the icon finish (D-0551, D-0560, D-0589).
- One picture per good everywhere; a production tile per recipe when a good has several (pts 632, 968).
- Top-view building pictures are deprecated; icons replace them (pt 1693). Production tiles and chibi building icons wait for a new concept (pt 1693); until then they stay as drawn (D-0550, D-1197).
- Quest papers: text-free paper, decoration in a narrow border band (E-0469); readability rules govern anything with text near it.
- Faction banners and card decoration: drawn in the real game (pts 399, 414).

## 7. Readability

Art serves the screen: no rotated text, contrast per surface, unit faces big, readability over atmosphere (D-0637, memory).

## 8. Not yet on the illustration finish

These still use the old flat, saturated wording and wait for their redo; each redo follows section 2:

- Quest rooms, fort and building rooms, stairs, panoramas (FT-108; scene-art "For the rooms"). Who sets a room's light, its own mood line or the code's hour grading, is open.
- Enemy sheets and boss splashes ([enemy-art.md](enemy-art.md)): drawn before the unit rules; they follow them when redrawn (pt 1693).
- Curios: drawn in the sprite finish (pt 233); not named by pt 1654.
- The world map: a soft painted atlas of its own.
