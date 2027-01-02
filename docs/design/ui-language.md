# UI design language

The shared look and words every GUI screen is built from: principles, tokens, the kit of parts, wording rules, phone rules and the gamification principles (designer playtest 2026-11-09: gamified, not a spreadsheet; less text; no hidden information; section 11, D-1184: one view, facts as faces and chips).


The shared look and wording every GUI screen is built from. It answers the designer's playtest (2026-11-09, verbatim): "i think game is fun just a lot of UI issues.", "pls fix the ui, you have until tmr. it should be more gamified. right now it feels like a spreadsheet", "game ui should be gamified, not a spreadsheet simulator like it is now", "too much text overall", "for example: \"Work Yard: Laborer\" in base. why is the laborer even necessary here?", "the prestige/morale thing is very unclear", "the BUILDING SCREN should be revamped... a grid like in loop hero", "it should increase the PROJECTED prestige", "morale esp need to show the desired morale for next level up".

Sources: D-0467 (facts are data, icons first), D-0491 (no "Tier N", roleplaying step names, gamey wording), D-0492 (one key number per building), D-0485 (drag Jobs ride the Job board's choices), D-0320/D-0322 (one engine, two UIs), ui-ai.md, the memory rules (gamified not spreadsheet, readability, no rotated text, contrast per surface, Steam desktop at full resolution, text-UI parity). The build menu and each building's upgrade screen have their own spec (`docs/design/research-screen.md`, D-1192) and uses this page's tokens, kit and words.

## 1. Principles

1. **Pictures first.** A screen reads by art, portraits, icons, numbers and bars. Words are for names, titles and the one verb on a button.
2. **One key number per thing**, shown big; everything else goes on hover (the tip) or into a drawer. See the table in section 6.
3. **Show the consequence at once.** Any number an action changes shows its projection the moment the action is taken (`889 → 904`, a ghost segment on a gauge). The engine already projects (previewWeek, the End-week preview, choice previews); the UI shows them everywhere.
4. **Every number says where it comes from on hover**: the engine's breakdown lines, short.
5. **Cut text first.** If the icon, the picture or the context already says it, the word goes. No heading that restates the screen, no crumbs, no intro paragraphs, no rule sentences, no decision ids, no "Tier N", no rows that say none, zero or a dash, no "100%" for the normal state. Exceptions show as badges, the normal case shows nothing.
6. **Facts are data, the AI is flavor** (D-0467). Facts are engine icons and numbers. An AI line is one faint italic line, never needed to decide anything.
7. **Readability over atmosphere.** No rotated or skewed text. Text contrast is at least 4.5:1 on its own surface (3:1 for text 19px bold or larger). Bars, ticks and structural edges are at least 3:1 against what they sit on. Nothing smaller than 12px.
8. **The engine owns numbers.** Components display. They never compute a rule. Data comes from state, a choice's `preview`, or an engine read helper. If a number is missing, add a read helper to the engine; never write the formula in the GUI.
9. **Parity.** Every GUI action sends a listed choice, so the CLI can do it too. The CLI prints the same facts as text. `Rest` stays the last fallback on every screen, so nothing the engine lists becomes unreachable.
10. **Phone works.** At 420px nothing scrolls sideways, and every action is reachable.
11. **Built for the endgame company (v6, [D-1271](../decisions/D-1271-v6-screens-are-designed-for-the-endgame-company-up-to-50-mer.md)).** Every screen that shows units is designed and mocked at 50 units, mercs and thralls together, as well as at the opening's few: group, filter and summarise rather than lengthen a list.
12. **The game's interface is paper (v6, D-1103 points 2496, 2497).** Whatever reports or lists facts is a light sheet of paper with ink on it: the end of the week, the goods list, who stays (recruits and captives), Morale and Terror, a unit's page, the week's paper, quest notices, cards. **Woodcuts have names (v6, D-1103 points 2885, 2889, 2892; samples and guide: [woodcuts.md](woodcuts.md)).** **Vivid Woodcut:** a late Gothic book woodcut at full strength, free on clean paper; in **colour** where decoration serves as interface (the building tree's dividers, the tug of war on Terror), in **sepia** where it only decorates or fills empty space. **Background Woodcut:** the merc card's drawing, faint, behind the facts, on a few pages only (a unit's page, the production buildings). **Newspaper Engraving:** the newspaper only. There it is always a woodcut (point 2516), and never where something is greyed out (point 2537); boxes have an outline and no fill ([art-on-paper.md](art-on-paper.md)). **A production building is paper too (point 2649):** its room's picture stays free at the left, the workers lie on a sheet along the bottom, the facts on one great sheet at the right (concept-art.md, "The production buildings on paper"). **The top bar is paper on every screen (point 2656),** solid, never see-through; so no screen under it repeats gold or Prestige. **The exception is a screen whose picture is the point:** the fort, a quest under way. (The fort's interface goes to paper too, point 2656; its pictures are still to be redone.) There the panels are dark and see-through, so the place shows. **The general dialog (points 3097, 3098): every small box that opens over a screen (a question, saves, options, a name) is one plain sheet between two carved strips, without a woodcut; the strips have carvings of their own (criers, trumpets, a dragon, magpies, pointing hands, leaves), picked by what the box is for, their ground coloured by the mood: red = something is lost for good, gold = think twice, blue = everyday (points 3100, 3102; accepted 3104; [concept-art.md](concept-art.md), "The general dialog"); woodcuts are only for boxes made for one thing, like "Smithy built!".** The Prestige menu and a new Prestige tier keep their own dark, grand look too, which fits prestige; the popup of a small Prestige step is paper (point 2497). **Text that lies over a woodcut glows white (point 2683):** a soft white glow behind dark words and numbers, never a box; light words on dark things (a pressed tab, a green button) get none. In CSS: `text-shadow:0 0 2px #fffef8,0 0 4px #fffef8,0 0 7px #fffef8,0 0 11px #fffef8`. **On the building tree the coloured woodcuts divide the groups, never behind a sign or a name (point 2799); "Smithy built!" is accepted in colour too (point 2808).**
13. **Icons are colour woodcuts (v6, D-1103 points 2559, 2582).** Goods, skills, gold, Prestige, moods, hourglasses, arrows: each a small object cut in wood and printed in a few matte inks, as if on the sheet itself, never a glossy badge, a flat symbol or a line icon (the prompt: [art.md section 8](art.md#8-icons-and-small-art)). All 902 are finished (E-0670 `where.json`); the first idea, `paper/icons-on-paper.jpg`, is deprecated (point 3713). The lettering should have the same hand; the font is still to be found (point 2525, FT-129).
14. **A horizontal merc card has the wood carving (v6, D-1103 point 2545).** Wherever a merc, thrall, captive or relic is a row, a small carved strip stands at its left end over the whole height, its ground in the rarity's colour (two colours for a half star), its ornament by kind: laurel, chain, bars and rope, treasures. The relic a merc carries has its own inside the merc's card, on its horizontal card (point 2546); a square picture has none (point 2551). The pieces: `../img/concept-art/merc/strips/`; the look: [art-on-paper.md](art-on-paper.md), "A list of people or relics".
15. **Text is never part of an image (v6, D-1103 point 2804).** The designer: "texts should NOT be images, to support translations". Every word, name and number a player reads is live text the game sets over the art, from the string table (FT-078). A picture leaves clear ground for it: a blank banner, plate, sign or button, with room for a longer word in another language. A concept painting may show words to explain a screen; the finished pieces cut from it carry none.
16. **The interface is drawn by an artist, never by code (v6, D-1103 points 4191, 4337, 4340).** The designer: "avoid ascii arts [...] and use codex for ui elements instead for polish. have the ui style correct and consistent"; "we should AVOID creating line arts and use codex". Every ornament a player sees (a frame, a badge, a ring, a ribbon, a banner, cloth, a seal, a plate, an emblem, an arrow, a mark) is a piece painted by Codex in the game's one hand, cut out and placed by the game. **Never put one together from circles, lines and polygons, in the game or in a mock.** Code may do: a plain fill, a hairline that divides, a bar's filling, a glow, sparks and motes that move, and the live words (principle 15) *(Claude's list)*. A piece that stretches is painted so that it can: two ends and a middle. Where a piece is missing, leave the place plain and ask for it; folder 4 has it drawn. What there is: `assets/v6/quest-ui` (the quest screens, E-0789), 35 small pieces for the other screens (E-0790), the icons (principle 13), the carved strips (principle 14).
17. **A mock of how a screen looks is a whole picture painted by Codex (v6, point 4340).** A working page comes after it, when movement or sound is the question.
18. **A great moment is said by a banner (v6, points 4342, 4454, 4473):** woodcut figures cut out of paper, moving behind a plate made for that one title. How: [banners.md](banners.md). A small one is a toast, a moment with facts an animated popup: [moments.md](moments.md) says which (4489).

**v6, polish (pt 3517, FT-170):** things open and move as the real object would (the week's paper lies folded and is opened, a pennant drops open), polished and never annoying.

## 2. Tokens (`v5/src/web/tokens.css`)

*Sections 2 and 3 name v5's files and its emoji. v6 takes from them the colours, the rarity looks, the sizes and what each part is for; its icons and pieces are principles 13 to 16.*

One `:root` block. No raw hex, px font size or radius outside this file and `kit/kit.css`. The light parchment theme stays; dark surfaces are scoped with `.on-dark`.

### Surfaces and ink

| token | value | use |
|---|---|---|
| `--bg` | `#efe9dc` | page, behind panels |
| `--panel` | `#fbfaf7` | a screen's main frame, drawers |
| `--card` | `#f4efe4` | a card inside a panel (with `--edge` and `--sh1`, so it separates) |
| `--sunk` | `#e4ddd0` | bar tracks, empty slots, inputs |
| `--edge` | `#8c8170` | structural edges: cards, slots, tracks (3.1:1 on `--bg`) |
| `--hair` | `#d8d2c6` | decorative dividers only, never the only separation |
| `--ink` | `#23201b` | text |
| `--muted` | `#645d52` | secondary text (5.4:1 on `--bg`) |
| `--dark` | `#2a221a` | top bar, docks, overlays (`.on-dark`) |
| `--dark-2` | `#3a2f24` | raised surface on dark, dark buttons |
| `--dark-ink` | `#f6eedc` | text on dark |
| `--dark-muted` | `#cdbb92` | secondary text on dark (8.3:1) |
| `--dark-track` | `#4a3f33` | bar tracks on dark |
| `--bubble-bg`, `--bubble-ink`, `--bubble-line` | `#fff9eb`, `#241c14`, `#493a29` | a merc's speech bubble (the run's speech, the Reward comment), with `--r-bubble` (`--r-lg`) and `--sh-bubble` |

### Status

| token | value | soft | use |
|---|---|---|---|
| `--ok` | `#2f7a4f` | `--ok-soft #e1f0e6` | good, served, passed, ▲ |
| `--warn` | `#a64f15` | `--warn-soft #f6e3d6` | needs attention |
| `--bad` | `#a3332b` | `--bad-soft #f6dcd8` | short, failed, ▼, red rings |
| `--focus` | `#e8c25a` | | focus ring, the one primary call to action |

### Resource hues (bars, chips, gauges)

Each fill reaches 3:1 against `--sunk`. The `-l` variant is for dark surfaces (3:1 against `--dark-track`).

| resource | token | light-surface fill | dark-surface fill |
|---|---|---|---|
| Gold 🪙 | `--gold` | `#8a6a1f` | `--gold-l #e8c25a` |
| Prestige ◆ (everywhere, Research too) | `--prestige` | `#5b4bb7` | `--prestige-l #a99cf0` |
| Morale 🙂 | `--morale` | `#1f6f73` | `--morale-l #6fd0c8` |
| Terror ⛓ | `--terror` | `#6e2f63` | `--terror-l #d08cc4` |
| HP ❤ (own units) | `--hp` | `#2f7a4f` | `--hp-l #6fd08a` |
| HP (foes) | `--hp-foe` | `#b0362c` | `--hp-foe-l #f07a6a` |
| XP ✦ | `--xp` | `#8a6a1f` | `--xp-l #e8c25a` |

Star tiers keep icons.css's five colours (bronze, green, blue, purple, gold). The portrait frame reads the same tier colour.
**A building's or a good's tier is a numeral on a small hanging banner, coloured by its tier** (the designer, D-1103 point 2208: "banner looks best. rmb to color code it though by its tier"): in the rarity colours, **I warm grey-brown (Common), II green, III blue, IV purple, V gold, VI crimson red (Mythic)** (D-1103 point 2643), as the carved strips have them: `#6e6152 #475c2c #315a7f #754068 #a06406 #8c1e26`. The carved strip of a building's screen has its ground in the colour of the building's tier (point 2642). On a good's icon a small tag of the same colour. It replaces the step Pips for tiers in v6; "Tier N" and "T1" stay never shown.

**A faction's colour, final (D-1103 point 2692), cloth and the words on it:** Northern Jarldom snow blue `#9ec7dc` / `#1c3452`; Western Kingdom royal blue `#233468` / `#efe2c0`; Eastern Empire crimson `#af3328` / `#f3dfb4` (red and white, never black: point 3531); Southern Isles saffron `#f3a310` / `#3a2410`; Wolfkin Tribes brown `#775441` / `#f0e2c4`; Catfolk Bazaar violet `#704063` / `#f0dcb0`; Elven Woods very light green `#deebc8` / `#22461e` (point 3539); Dragon Throne black `#2c2828` / `#e8a83a`; Orc Horde dark green `#1e4a2c` / `#e8d6aa`. Everything of a faction takes them: pennant, emblem, wagon. **The mark on it keeps its own colours** (points 2707, 2714, accepted): white axes, golden lion, white sakura, teal sun and waves, white howling wolf, golden key, dark green tree, light red flying dragon with yellow belly, horns and claws, ivory orc skull with a red stripe, each with one dark outline (point 3550; pictures in E-0725 `raw/marks/`; in the icon set `fac-mark-KEY-full`, `fac-emblem-KEY-full`, E-0670 `marks_full.py`); the second colour in the list is for words on the cloth.

### Rarity: one look for everything with a rarity (D-1103 pts 2094, 2099)

Unit cards, items, lootboxes and anything else with a rarity wear the same look (accepted concept art: `docs/img/concept-art/rarity/`):
- **Clean, even cream parchment** carries the thing; the rarity is a matte **painted border band** in its colour with a fine inked inner line, and a **watercolour wash** of the same colour behind its picture (a unit's face, an item's icon). Paper and paint: never glossy, never metal, never a flat fill.
- **Six colours, one per rarity word:** Common warm grey, Uncommon green, Rare blue, Epic purple, Legendary amber gold, Mythic crimson. **Gold leaf** (a thin line on the band's inner edge, small corner flourishes) from Legendary up.
- **A "+" tier (a half star) is striped:** its band in even diagonal stripes, all running one way, alternating its own word's colour and the next word's (Common+ grey and green, Uncommon+ green and blue, Rare+ blue and purple, Epic+ purple and amber, Legendary+ amber and crimson, Mythic+ crimson and black ink); its wash a soft blend of the two. **Mythic++** is black ink with its lines and lettering in pale gold.
- **Mythic exists only for items; characters go up to Legendary** (pt 2099), so a unit card never wears Mythic.
- The thirteen tiers stay as v5 has them (`RARITY`, a unit's tier its star: 1 star Common, 1.5 Common+ ... 7 Mythic++); this look replaces v5's thirteen separate colours (D-0974) on screen.
- **A good's card wears the colour of the good's tier as its border only: a strong border, plain cream paper inside, no wash** (the designer, D-1103 point 2762: "T1 goods is common, T2 is uncommon (green), etc."; "color code the CARD not the goods"; point 2863: "i suggest coloring the border in a stronger color"; "witht his border you can just make the background not colored"), on every screen where goods stand on cards or tiles. The borders: I `#a9a8a5` light grey, II `#1a7f28` green, III `#1a6cc4` blue, IV `#85249a` purple, V `#dc9800` gold, VI `#bb1020` crimson. Matte paint, no glow; the good's picture keeps its own colours. So the border never tells the stock: short is the number on red, soon short the hourglass. **Units, relics and the tier banners keep their accepted colours above for now;** whether they take the stronger ones is asked, not answered. (The Market's tier switches wear the goods' colours, their small banners too.)

### Scale

- **Spacing:** `--s1 4px`, `--s2 8px`, `--s3 12px`, `--s4 16px`, `--s5 24px`, `--s6 32px`. No other gap or padding.
- **Radius:** `--r-sm 4px` (chips, badges), `--r 8px` (cards, slots, buttons), `--r-lg 12px` (panels, drawers, posters), `--r-pill 999px`.
- **Type** (root 15px): `--t-xs .8rem` (12px, badges and tips only), `--t-sm .875rem`, `--t-md 1rem`, `--t-lg 1.25rem`, `--t-xl 1.6rem`, `--t-2xl 2.2rem` (the key number). Weights 400, 600, 700. Six sizes only.
- **Fonts (v5):** `--display` "Spectral SC" (screen titles, card names), `--body` "Source Sans 3", `--mono` "JetBrains Mono" (every number, tabular). All three ship in `public/fonts` (OFL) beside the emoji font; no Google Fonts link (an offline Steam build must look the same).
- **v6 has two fonts: Grenze for titles, boards, banners and signs (4465), Merriweather for all one reads.** **Merriweather** (the designer, D-1103 point 2770; E-0682), in place of the mocks' Spectral SC: ordinary upper and lower case, digits of one height (`lnum`; `tnum` where numbers stand in columns). Set it at about 86% of the size a Spectral SC mock gives. Files and licence: `v6/apps/game/fonts/merriweather/`; ship them unchanged, with `OFL.txt` or its text in the credits. Latin, Russian and Vietnamese are in it; Greek is not whole, and Chinese, Japanese and Korean need a second font. **The newspaper's adverts and drawn small news alone are in Old Standard Bold** (points 3732, 3734; `v6/apps/game/fonts/old-standard/`).
- **v6's second font is Grenze** (the designer, D-1103 point 4465: "grenze for the ui elements we wnat to make cute (includieng banner titles in quests), merriweather for readability places"). In the app `Type.Sign()`; `v6/apps/game/fonts/grenze/`, with its `OFL.txt`. Weight 800 for titles, 700 for small headings. **Grenze:** the title screen's boards, titles of pages and buildings, headings on paper, banners, plates, signs, seals, big buttons. **Merriweather:** everything one reads (sentences, lists, numbers in tables, the text of popups). Grenze has no Russian; those letters come from Merriweather Heavy by themselves.
- **Icons:** `--i-sm 16px`, `--i-md 20px`, `--i-lg 28px`, `--i-xl 40px`. The glyphs come from the engine registry (`engine/data/icons.ts`) and `look.ts`. Emoji render through the shipped Noto font.
- **Faces (D-0637: twice the old size):** `--face-xs 64px` (rows of faces, base cells, chips), `--face-sm 112px` (slots), `--face-md 192px` (grid tiles), `--face-lg 256px` (cards). Square pictures that are not faces (relics, goods, Materials, a building's thumb, the merc's pose cells) keep the old sizes as `--pic-xs 32px`, `--pic-sm 56px`, `--pic-md 96px`, `--pic-lg 128px`. Where faces crowd a fixed tile (a base cell, a report work tile), three or more overlap like a hand of cards rather than shrink.
- **Elevation:** `--sh1 0 1px 0 rgba(35,32,27,.10), 0 1px 3px rgba(35,32,27,.14)` (cards); `--sh2 0 8px 24px rgba(35,32,27,.24)` (drawers, popovers, the dock).
- **Layers:** dock 100, drawer 800, modal 850, toast 900, tip 1000.
- **Motion:** `--m-fast 120ms`, `--m 200ms`, `--m-slow 400ms`, easing `cubic-bezier(.2,.8,.2,1)`.

## 3. The kit (`v5/src/web/kit/`)

Every screen is built from these parts. A part is pure presentation: it takes engine-made values and listed choices. Choice-aware parts take `c?: Choice` and `send`; with no choice they are disabled, with the reason as their tip (as `ChoiceBtn` is today). `kit/Gallery.tsx` (open the GUI with `#kit`) shows every part in every state, on light and dark, at 1366 and 420.

### Tip (tooltip): `tip(lines: string[]) → props`
The one hover system: `data-tip` on the existing `#tip` layer (instant on hover and focus, long-press on touch, first line bold). It replaces every native `title=` (Face, HpBar, stats, tiles, ChoiceBtn reasons). Line 1 is the name; the next lines are the number's source, then at most one short rule sentence.

### Chip: `<Chip icon n? text? delta? tone? short? size="sm|md|lg" tip? onClick? />`
An icon and a mono number (`🪙 120`, `🪵 12`, `◆ 2`). `delta` adds a signed ▲/▼ number in `--ok`/`--bad`. `short` turns the number and edge `--bad`. The name is in the tip. Pill, `--card` fill, `--edge`, `--r-pill`. This is the resource chip, the effect chip and the output chip.

### Cost: `<Cost items={CostItem[]} />`
A row of Chips from the engine's `costView(s, cost)`: gold, Prestige, goods (in units when the cost takes one good; the goods' icons with their work value when it takes several), a seed good. Each item is red when short, with "have 2 · short 4" in its tip. Costs are never sentences.

### Delta: `<Delta from to unit? />`
`889 → 904` with the arrow in `--ok` or `--bad`. When a value changes on screen, it counts up over `--m-slow` and a small `+15` floats up and fades out.

### Gauge: `<Gauge value max target? ghost? segments? tone label? size="sm|md|lg" onDark? tip? />`
A horizontal bar with one number. The track is `--sunk` with an `--edge` hairline, `--r-pill`, 6/8/12px tall. The fill is the resource hue. `target` draws a 2px `--ink` tick that stands 2px proud of the track, with an optional flag icon (the Morale a level needs, the next Prestige rung 🎁). `ghost` is the projected value: a hatched extension in the same hue at 50%, or a red-hatched cut when lower. `segments` stacks parts (Prestige in use hatched, free bright). `label` is the one number at the bar's end, as the engine formats it. Used for Morale toward the next level, Prestige, XP, HP, stock against its target, a need's score and have/need asks.

### Ring: `<Ring pct tone="auto" size label? tip? />`
A round dial with its % centred in mono bold. Auto tone (display bands only): green from 70, amber 40 to 69, red under 40. Used for quest win chance, check odds and the rest-of-quest chance.

### Pips: `<Pips n max icon? tone? />`
Dots for counts with a cap: slots filled, the 3-week leave danger, building steps (●●○○ in place of "Tier 2"), pens. More than 8 collapse to `●●●●● +4`.

### Badge: `<Badge kind n? tip />`
A 20px round corner icon, from one registry (`kit/badges.tsx`). Screens never invent another status glyph.

| kind | glyph | meaning |
|---|---|---|
| away | 🥾 | on the quest or on loan (the face dims too) |
| idle | 💤 | no Job, or a building with nobody working |
| hurt | 🩹 + n | injuries; ☠ on the pip that kills |
| hungry / thirsty | 🍽 / 🥤 + streak | Food or Drink short weeks |
| level | ⤒ | can level up now (glows) |
| lock | 🔒 | locked, with the reason in the tip |
| warn | ⚠ | needs attention |
| short | ❗ | a need or good not served (red ring) |
| lowEff | 🔻 | efficiency under 100% |
| relic | 🏺 | an open relic socket |
| thrall | ⛓ | a thrall |
| pin | 📌 | placed (a relic that would be pulled out) |
| new | ✨ | rare or new |
| count | n | a red number (doors, tabs) |

### Buttons
- `ChoiceBtn` stays the one choice button. Its label is one verb, optionally with an icon or a Cost (`Build 🪵2 🪙25`, `Sell 🪙57`). Kinds: `plain`, `go` (the one primary action per screen: gold gradient), `danger`, `on-dark`.
- `<IconBtn icon tip badge? c? send? onClick? kind size />`: a square icon-only button with a tooltip and an optional count Badge (doors, ⚙, 📜 log, ⋯ menu, ×).
- `<Stepper value minusC? plusC? onEdit? />`: − value +, each side a listed choice. Clicking the value opens a small number input for a free-number command (`makeUntil`).
- `<Toggle on icon tip c send />`: an icon switch in place of a checkbox (a ticked good, a building toggle, Access).

### Tabs: `<Tabs items={[{key, icon, label?, count?}]} value onChange />`
One segmented control in place of both `.seg` rules. On a phone the labels drop to icons and counts.

### Panel: `<Panel title? icon? right? tone="plain|dark|warn" />`
The one framed box: `--card` on `--panel` (or `--panel` on `--bg`), `--edge`, `--r-lg`, `--sh1`. The optional header is the icon and a Title-case name at `--t-sm` 600, never all caps or letter-spaced. It replaces `.box`, `.jcard`, `.relcard`, `.matcard`, `.bsk` and the rest.

### ScreenHead: `<ScreenHead title icon? right? />`
← Back, then the screen's game name (Spectral SC, `--t-lg`), then the right-side buttons. No crumb, no week (the top bar shows it). The `crumb` prop is accepted and ignored until every screen drops it.

### Drawer: `<Drawer open onClose title />`
A side sheet on desktop (420px, right, `--panel`, `--sh2`), a bottom sheet on a phone (up to 85vh, a grab handle). Esc and the backdrop close it. It holds detail: a merc card from the squad picker, Prestige in use, Access toggles, the per-good table, the run log, settings.

### Modal: `<Modal open onClose title wide? />`
The one overlay, for the Icon key and the AI log. The pull stage keeps its own dark stage, restyled on these tokens.

### RewardPopup: `<RewardPopup open onClose title art? headline? lines? loud? wide? compact? sound? button? onButton? />` (`v5/src/web/RewardPopup.tsx`)
A special threshold reached (D-0593): a centred card on the dark stage surface, the title in gold, the big picture with turning rays and a burst behind it, the headline, small lines, any children, one big button. `loud` is a big prize (gold frame, bigger burst). It closes on its button, the backdrop, Esc or Enter, and scrolls inside itself when taller than the screen; while words sit below the fold a "More below ▾" pill shows over its bottom edge (a press scrolls on), since an overlay scroll bar can be invisible. `compact` is a notice: a small picture in the title row, no rays, wide left-aligned lines, so its words read without scrolling at 1366x768. Now: the Base report opens one a Prestige rung paid (`report.rungs`), then one for all the week's level-ups (celebrate pose, Lv from → to, HP / Power / wage gained, engine `levelGain`); each shows once a save's week. A key event (D-0603) opens one as its week opens, its button a Go to the screen it is used on (`onButton`) when that door is listed.

### Splash zoom (D-0609, `v5/src/web/zoom.tsx`)
A unit's splash art (the shared `Splash`: the merc card, a just-met card, the inspector, the Reward's cards) is a button (cursor `zoom-in`, Enter or Space): a click opens one popup with the art large at the left (the full body, up to 85vh, never past its natural size, never cropped) and the unit's own inspector card at the right (MercInspect or OtherInspect, its small splash hidden); on a phone the art is on top, the card under it, and the popup scrolls inside itself. It closes on the backdrop, × or Esc, and is display only. The press stops at the splash, so a clickable card around it (the Reward's victor card opens the unit card) does not also fire; the merc card's poses strip moved to its corner loop button. Faces keep their own press (D-0545).

### Popover: `<Popover anchor open onClose />`
Anchored to the slot or button that opened it. It holds pickers (assign a worker, place a relic, choose a lesson). On a phone it becomes a bottom sheet.

### Dock: `<Dock />`
A sticky bottom bar (`--dark`, `--sh2`, `.on-dark`): the base's End-week bar, the squad bar, the idle tray. It reserves its height so content never hides under it, and respects the phone's safe area.

### Toast: `pushToast({ icon, text, n?, tone })`
Bottom-right on desktop and bottom-centre on a phone, above the dock, 4s. An icon, a signed number (`+12 🪙`, `−1 🍞`, `Level up!`) and a short line. Same-kind toasts within 1s merge into one (`+36 🪙 ×3`). Made from the events' typed fields, never by parsing `text`.

### PortraitCard: `<PortraitCard m size="xs|sm|md|lg" level? stars? badges? bars? keyNumber? name? selected? dim? onClick? tip? />`
The unit token. The face crop sits in a frame whose colour is the unit's best star tier, with a round level badge at the bottom-left, up to two Badges at the top-right (then `+`), thin bars under the face (`hp`, `xp`, `morale`, `terror`), then the name (sm and up) and the key number. A unit away dims. xs is 64px (rows, base cells, chips), sm 112, md 192 (grid tiles), lg 256 (cards) (D-0637). **Units: a click is the card (D-0545):** on every screen a click on a face opens the unit's card as a popup over the screen (the inspector card, live; Esc or a click outside closes; Open card ▸ goes to the full card); a face whose press does something else (a squad toggle, an assign pick, a slot that picks the worker up) keeps it and opens the card on right-click or press-and-hold.

### Slot: `<Slot state="empty|filled|locked|ghost" size icon? lit? dim? onClick? children? tip? />`
A portrait-sized socket. Empty is a dashed `--edge` outline with `+`. Filled holds a PortraitCard or a relic. Locked shows 🔒 with the reason in the tip. Ghost shows the asked thing faintly (a buyer's ask, a slot's wanted Type). `lit` and `dim` are the drag states from `jobdrag.ts` (D-0485). It is used for job, squad, relic, room, seat and trainer slots, which today are native `<select>` menus.

### NodeCard and NodeChip
- `<NodeCard art|icon title effect? cost? state="locked|ready|short|owned|current" badge? onClick? size />`: a card with its picture, a name, one effect line of Chips, and a Cost. `short` greys the card and reddens the short chip; `locked` shows 🔒; `owned` shows a ✓ corner. It is used for contract notices and Market wares (the build menu and the upgrade boards draw their own compact cards, research-screen.md).
- `<NodeChip icon state? badge? tip />`: a 28 to 36px round node for paths: the quest track on the board and in the run (⚔ 🌿 ☠, 🎁 corner on a drop node, a Ring when it has odds).

### Domain parts (built in their stages, on the kit)
- **BuildingTile** (Base, Jobs, Report): square art full-bleed, a name plaque, one output Chip top-right, worker pips or drag slots bottom-left, status Badges.
- **JobSlots** (`screens/JobSlots.tsx`; Building, Jobs): one row of Slots per Job, each filled slot a face with a skill-level badge and its small WP; `+` opens a Popover of the listed assign choices; × is the unassign choice. The Job's name and icon show only when the building has two or more Jobs.
- **RelicSocket** (`parts.tsx`; Building, Merc, Housing): a Slot with the relic's stars, or the asked Type's icon when empty; the wants are icons in the tip; place and swap choices in a Popover with their fit and gain chips.
- **Merc switcher** (Merc card head, D-0601): the roster's faces in a strip (mercs, then thralls, then penned captives; the shown one lit), ◀ ▶ at its ends and the ← → keys; listed choices (`m<n>`, `th<n>`, `cpo<n>`, `mprev`, `mnext`), so Back still returns where the card was first opened. On a phone the strip scrolls sideways.
- **TicketCard** (Unknowns, Reward, Market): the pull screen's card back: kind icon, star row, lean chips.

## 4. Wording rules

- **Sentence case.** No all-caps labels, no letter-spaced micro labels. A section header is an icon plus a Title-case word at `--t-sm` 600, and only when a screen has more than one section of the same kind.
- **Buttons are verbs**: Build, Hire, Let go, Keep, Sell, Send, Skip, Auto-pick, Open, Open all, Place, Swap, Take out, Forge, Teach, Stop, Deliver, Upgrade, Level up, End week, Continue, Next week. Cost and destination go in a Chip or the tip, never in the label ("Confirm · about 🪙 771 → base" becomes "Send ▸").
- **Never shown:** "Tier N" or "T1" (use the tier banner, point 2208, and the step's roleplaying name from D-0491's data once it exists); decision ids; "WP" outside a tip ("work" in tips); "BASE level" (say skill level); "sims" (tips say "from 64 test fights"); "budget"; "score" (say fit); "Efficiency" at 100%; a Job's name for a single-Job building; the week or the screen name in a heading; "Kind" columns; "none", "0" or "–" rows; "Good news / Bad news" (the border colour says it).
- **One word per thing, everywhere** (Research included): Prestige ◆ held, **in use** and **free** (free is the key number); Morale 🙂; Terror ⛓; Unknown, Stranger, captive, thrall, Material, relic; Job (never "Job:" as a label); Upgrades 🌳 (the link to a building's tree on Research).
- **Numbers:** as the engine formats them (one decimal at most, util's `tenths`); a signed change is `▲3.5` or `▼1.3`; a projection is `now → next`; the weeks a stock lasts show only when low (`3 wk`).
- **Tips:** name, then the number's sources, then at most one plain sentence. No parentheses chains.
- **Empty states:** an icon, at most six words, and the action that fills it ("📚 More in Research ▸").
- **Flavor text is dark grey, always** (D-1103 point 3663, the designer: "flavors should be less visible. this is a general rule"): goods, relics, items, buildings, a unit's bio and its archetype (point 3683: "it reads like his title, bad"; never a heading), whoever wrote it. On paper `#5c5c5c` (*Claude's*); the facts beside it keep the dark ink. On dark surfaces `--dark-muted`. It still has to be easy to read. What somebody says aloud (a speech bubble) and a story the player came to read (an event, the newspaper) are not flavor text (*Claude's reading*).
- **v6: every progress bar is a woodcut** wherever it fits (D-1103 point 3692), in one of two shapes, whichever suits the screen (**not the two end-of-week reports: their accepted pictures stay, point 3703**): **A, a carved wooden ruler** with ornamented ends, the full part inked, the empty part only outlined; or **C, a round printed medallion** whose ring fills like a clock, a picture in its middle. The [sheet](../img/concept-art/paper/progress-bars-woodcut.jpg) shows both (its B and D were not chosen). *Claude's:* A for rows and lists, C where one number stands alone and has room.
- **AI lines:** one italic `--muted` line, cut to one line with the whole line in the tip; never the only place a fact is shown. A merc's own spoken line (the run's speech, the Reward comment: the designer's "dialogue", 2026-11-09) is the exception: a speech bubble (the `--bubble` tokens) at the merc's art, short enough to show whole, so it needs no tip.

## 5. Projections and hover sources (the designer's "hidden information")

- **Prestige:** every Job change on a Prestige building moves the projected Prestige at once, in the top bar's ghost segment, the building's output Chip and the Prestige screen. The source is the engine projection (`projectedPrestigeOutput`, previewWeek).
- **Morale:** each merc's Morale gauge has a tick at the Morale its next level needs and a ghost for this week's projection (engine read `levelGate`, `previewMorale`). Beside it, chips show what the next level and the one after need (`🙂 42 Lv 6`, `🙂 55 Lv 7`; `levelGate.ahead` from `moraleNeed`; a thrall's in Terror; D-1189, D-1103 point 774). The level-up button shows the missing piece (`🔒 🙂 25 / 30`). Wherever a unit's Morale (Terror) stands as a number it reads like Prestige, now → after this week (`4.2 → 5.1`, the after value green when it rises, red when it falls, one number when they match; engine `moraleArrow`, kit `MoraleArrow`, D-0542).
- **A building's output:** its Chip shows this week's projection; its tip shows last week, workers and efficiency (`buildingKey`).
- **End week:** the dock's warning chips come from the End-week choice's preview (away needs, hunger, medicine, Prestige `889 → 904`).

## 6. One key number per thing

| thing | key number (shown big) | on hover or in the drawer |
|---|---|---|
| Building | output this week in its own unit: `🪵 +17.8`, `◆ +4.9`, `🍲 3.3` (served) | last week, workers, efficiency, base and effectiveness (D-0492) |
| Merc | ⚔ Power (v5 only; none in v6, FT-123) | dodge, damage taken, crit, abilities, skills |
| Captive | 💰 price | skills, lesson |
| Quest | win % Ring (then 🪙 gold) | per-fight odds, injury and death shares, the test-fight sample |
| Good | stock (▼ only when falling; weeks only when low) | the Stock screen's Goods card, in the open: each line made (green) and used (red) with who and how, what went without, the net a week and how long it lasts (D-0740) |
| Prestige | ◆ free, on a bar to the next rung 🎁 | held, in use, projected, the rung's prize |
| Morale | per merc: a gauge with the next-level tick; base: the mean and ▲N can level | the need scores, traits, room relic; base: the top bar's Morale opens the Morale screen (the Terror block, the thralls' twin, opens the Terror screen; D-1103 point 1082), led by the mean now → after = a tile a source (each need, Traits, Room relics, each unmet-need penalty; engine `moraleBreakdown`, D-0591), then the need items list, a group a need (D-1103 point 1418): every item the need buildings have, on / partial / off, its goods and what it gives (engine `needToggles`, D-1103 point 1392); its 🔮 Future press previews every item not had yet, its tier, what it gives one unit whole and what opens it (engine `futureNeedItems`, D-1103 point 1405; the Terror screen's dreads too) |
| Need | its score gauge, a red ring when not served | served goods with stock, the building's state |
| Unknown, relic, Material | star row | leans, qualities, value |
| Week | the number in the calendar medallion | season, week of the year, winter forecast |

## 7. Motion

- Gauges ease to new values over `--m`. Numbers that change count up over `--m-slow`, with a floating `+n`.
- Drawers and toasts slide in over `--m`. Hover and focus states change over `--m-fast`.
- A unit that can level glows (a 1.6s pulse on the ⤒ badge). A short need's ring pulses once when it first turns red.
- The pull stage keeps its flip rhythm. The battle keeps its own animations (events only, D-0208).
- `prefers-reduced-motion`: no transitions, no count-up, no pulse; the end state shows at once.

## 8. Phone (at most 700px; checked at 420px)

- No horizontal page scroll (the capture's `wide` flag must be false). An inner strip may scroll sideways (the ration strip, a shelf), never the page.
- Side gutter 12px. Tap targets at least 40px. A long-press shows the tip.
- Top bar: one row of icon and number Chips (week, gold, ◆ free, 🙂, ⛓ when thralls exist) with 3px gauges under them, plus ⚙. The resource rail becomes one ration strip under the bar, and the goods sit behind a 📦 button that opens a Drawer.
- Drawers and Popovers become bottom sheets. Docks pin to the bottom.
- Grids: the base 3 tiles per row, portrait grids 3 per row (2 on the Roster), posters and notice cards one per row at full width.
- No tables. Anything still tabular becomes stacked cards.
- Splash art at most 40vh, so the loot or the sheet starts on the first screen.

## 9. Engine and parity contract

- The GUI reads only: state, `choices()` and their `preview`s, and exported read helpers (`buildingKey`, `levelGate`, `levelSummary`, `previewMorale`, `prestigeBar`, `costView`, `pitXp`, `Run.checks`, the event banner's `chips`, plus the existing ones).
- A missing number means a new read helper in `src/engine`, with a test. Reading `P` for a rule (for example `P.morale.forLevel`) in the GUI is a bug.
- Every widget sends a listed choice; free numbers go through the existing outside-choice commands (`makeUntil`).
- The CLI prints the same facts. Wording cuts in the GUI (Job names, tier numbers, costs as goods) are mirrored in the CLI's lines, and the CLI keeps every number.

## 10. Done means (each screen)

1. It is built from the kit and the tokens only (no new raw hex, font size or radius).
2. Its text is down by the stage's target (the capture's character count against the baseline in the UI-audit manifest).
3. Its key number and its projections are visible without hover. Every number has a tip with its source.
4. At 1366 and 420 the implementer has read the screenshots, there is no horizontal scroll, and the contrast holds on every surface.
5. Every listed choice is still reachable, and the CLI shows the same facts.
6. Every existing GUI test still passes (selectors moved to `data-testid` where the redesign changed them).
7. It follows the gamification principles (section 11), checked against its screenshots.

## 11. Gamification principles

The designer calls gamification a major key point of the real game ("gamify the END OF WEEK screen so it doesnt looks like a spreadsheet? in particular, too muhc text ... the infos are still there and clearly visible", D-1103 point 743). These rules came out of the week report's rebuild (D-1184, E-0419), and every screen follows them. Each rule has the reason for it and an example from the report.

1. **Lead with the outcome.** One big banner says how it went before any detail. *Why:* the first glance should answer "did it go well?". *Report:* "Victory 🪙+84, Raid the watchtower, 📍 south of the base" on a dark banner beside the result tiles.
2. **Facts are data, not sentences.** A fact is a face, a bold short label and chips: an icon or picture, a number, `from → to`. The whole sentence stays in the tip and in the text UI. The engine hands the parts over as data, and the GUI never parses text. *Why:* chips read at a glance, but a sentence has to be read. *Report:* "Ying Choi ⤒ Lv 4 → 5 [Lore 4 → 5] [❤ 129 → 155]" replaces "Ying Choi: Lv 4 → 5 (Lore 4 → 5) · ❤ HP 129 → 155".
3. **Many of one kind become a tray.** Facts of the same kind stand as a row of small tiles under one label, each tile a face or picture with its name and one chip. *Why:* the eye scans a repeated pattern, while a list of sentences has to be read line by line. *Report:* four Morale swings show as four face tiles under 🙂 Morale. The goods that ran out show as their pictures with an "out" stamp.
4. **Faces and pictures say who and what.** A unit's fact shows its face, and a click on the face opens its card. A good shows its picture and a building its art. *Why:* players know units by face, not by name. *Report:* "Clothing unmet" shows as a hand of the unmet mercs' faces, with the names in one line under it.
5. **Colour says good or bad.** Gains are green, losses red, and warnings amber. The loud red border is kept for what needs action. *Why:* the tone reads before the words. *Report:* the ▼1.9 water chip is red, and the card of a level-up held by Morale is loud red.
6. **Things move in order.** Big numbers count up, cards pop in one after another, and key badges pop last. Under `prefers-reduced-motion`, the end state shows at once. *Why:* motion leads the eye through the screen and makes a gain feel earned. *Report:* the gold tile counts up, then the banner, the tiles and the topic cards come in one by one.
7. **Comments ride on their fact.** A unit's line is a speech bubble under its own fact, and a line about no fact of its own sits under the card's facts. Flavor never carries a fact. *Why:* the reason for the line is right beside it, so nobody asks "why does the merc say that". *Report:* Ying Choi's "I've learned a thing or two" sits under her level-up.
8. **Fit one view: use pages, not a scroll.** The designer, verbatim (D-1103 point 744): "in general, scrolling bad. most games dont have scrollable screens, keep this as principle for core game. its fine for ptotype". The real game's screens fit one view and split into pages, tabs, steps or drawers. The prototype may still scroll. *Why:* a game presents a screen, not a document. *Report:* three pages (📜 The week, 🏠 At the base, ✦ XP), each with its count, and Next week ▸ in the same row.
9. **Nothing hides behind hover.** Hover adds a fact's sources and the whole sentence. Every fact the screen is about stays in the open, or one click away on a labelled page or drawer. Only long flavor folds behind a click. *Why:* the designer bans hidden information. *Report:* the week's event shows its title in the open and keeps its story behind "📖 the story". The routine notes sit behind 📜 N.
