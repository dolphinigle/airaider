# Check of the merged sound list (885 kept rows, 390 dropped rows)

"sound.md" is docs/design/sound.md, "particles.md" is docs/design/particles.md section 5 ("Moments on the screen", "states"), "v5" is v5/src/web/App.tsx. Those were looked up only to settle rows that contradict each other.

## LOST: clear (put these back)

- rs117, s1204 | One more worker's place in a building is bought. No kept row. planned: `build`, three knocks (`hit-wood`), `confirm` (sound.md "open a slot")
- rs97, s1207 | One new production tile is bought. Only rs43 (all missing tiles in one press, at the week's end) is kept. planned: `spend`; no sound of the tile itself
- s1248 | A decoration is taken from the chest, or picked up again from where it stands. Kept: chest opens, put up, flipped, put back; not the lifting (s1252's note even counts on it). planned: `pick-up`
- rs244, s1149, s1150 | As a faction's quest starts, its envoy stands there with the banner and speaks, then a merc answers. Kept only as wd477, which sits under "The quest ends", and as the general bubble row s1116. missing (the bubbles general)
- rs263, s1144 | In a fight, the slip with the new injury pops up over the fallen merc's card. Kept only for a curio (wd323). missing
- rs41, s1170 (rs39 in part) | "End the week?" opens and all is well, or only small troubles stand there. Kept only: somebody is about to leave (s1171), and the last trouble gets mended (s1173). general: `open`
- rs64, s1193 | The report: a merc left the company out of hunger or thirst. Only the vague wd494 "Somebody leaves: petals sink" is kept, with the wrong sound. planned: `farewell`
- s175 (rs234 in part) | "Clear" empties all seats of the squad at once. Kept only one person taken off (s173). general
- rs298 | A lost quest: what was found so far is still kept. No kept row (rs297 is only the defeat). The dropped row says planned; I found no such line in sound.md, so general or missing
- wd496 | A raid is coming: smoke and embers at the edge of the screen. The kept raid rows are the paper (rs0, rs6), the top bar (s153) and the board (rs7); none tells of this picture. general: `thunder` (particles.md)
- s185 | Side quests: the list of people slides out again. Kept only sliding in (s184). general: `close`

## LOST: in part (a kept row is near, but would not make a reader think of it)

- rs339 | The report: the company's Prestige FALLS on its bar. s1180 has only "goes up", s1181 only Morale falling. Widen s1181 to "Prestige or Morale falls"
- s189 | A trained captive is handed over for a side quest. rs211 is only the promise, s188 only goods. Widen s188 to "Goods, a relic or a captive are handed over"
- rs54 | A building or tile is pressed that cannot be paid. s2134 names only upgrades, s1236 only a place that does not fit. Widen s2134 to "Anything that cannot be paid"
- rs108, rs112 | One more Dormitory or Prison room is added, or torn down. The kept rows speak only of "a building" (s2111, s1245). Add "or a single Dormitory or Prison room"
- s2208 | Gold leaf rains for a five-star treasure CHEST. s2190 stands only in the hall chapter. Add a word there, or a row under the chest
- rs314 | A new voice is ordered, with its price. s238 is only the painting; rs320 only the finished voice
- s152 | Top bar: the sign between Control and Defiance flips to red. s1186 tells it only in the report
- rs35 | A river runs through the land outside. wd17 is a waterfall, wd18 waves; plain running water is named nowhere

Rightly gone, though no kept row tells them: wd495 (somebody dies: nobody dies in this game, D-1112), wd152 (a wall turns plain behind a decoration: silent).

## WRONG: the project's own pages settle it

- s2132 | says planned `build`, then `confirm`; s1211 says general, and v5 agrees: an upgrade plays only the button's `confirm` and the notice's chime (D-1103 point 1980). Make it general, `confirm`. It also contradicts the kept rs115, rs118, rs119
- s2131 | says planned `build`, then `confirm`; rs116 and s1263 say general. `build` belongs to a new room or an opened worker's place (the lost rs117). Make it general, `confirm`
- wd494 | says `fail`; s1193, rs64 and sound.md: lost to hunger, thirst or escape has its own `farewell`. Make it planned, `farewell`; `fail` comes from particles.md, which should be corrected
- wd148 | says general, s2133 (kept) and rs109, s1212 (dropped) say planned for the same moment. sound.md plans it: raising a tier plays the building sounds, then `level-up`. Make it planned; "same tune for every tier" stays as the note
- rs3 | says missing; s157 says general, and particles.md gives every stamp on paper `stamp`. The kept wd491 says so too. Make it general, `stamp`
- rs152 | says missing; wd493 says general: hearts between the two, `heal` (particles.md). Make it general, `heal`
- s196 | says `open`; wd487 and particles.md: a finished goal plays `pass`. Stays general; correct the file name
- s1146 | says missing; wd333 says planned: "Stands up again" plays `heal` (particles.md). Make it general, `heal` (borrowed)
- wd135 | says missing; wd134 and s129 say silent: talking and teaching are "quiet" by rule (sound.md). Make it silent, or say in the note that this row asks to change the rule
- s2102 | says missing; s1259 says silent: let go over nothing is silence (sound.md). The kept s2107 is silent for the same flight back. Give both one status
- s268 | says general; rs61 and s2217 (kept) and sound.md plan `decline` for "let go". Make all three alike: planned, `decline`, with the note that freeing somebody deserves more

## WRONG: only the readers disagree, a choice is needed

- rs214 | missing, but s1185 says planned: gold always sounds as coins (rule in sound.md). The same rule touches rs48, rs165, rs215, rs47, rs5, rs15; the note of rs48 argues that nothing plays, as the gold comes at the week's end
- s2169 | general (`notify`), but rs173 says missing, and so does the kept s141 for the very same menu
- rs78 | missing, but s1178 says silent
- s287 | missing, but rs323 and s1326 say general: a notice would play `notify`, as with the finished picture (s240)
- s232 | missing, but rs321 and rs330 say general: saving is a button's press
- s186 | general, but rs210 says planned (`assign`, as somebody is given work)
- s1190 | missing, but s261 says planned. The kept one is right: sound.md names no sound for a finished lesson
- wd318, wd319, wd322, wd324 | missing, but rs260, rs261, rs262, rs257 say general. The kept ones hold: only the check's and the thing's sounds play
- wd49 | missing, but rs34 says general: the rain loop does play

## TWICE

- s2133 + wd148 | a building is raised to its next tier
- s141 + s2169 | Fortune (a new menu) opens for the first time
- rs65 + s136 | a new person comes in through the gate
- rs52 + s147 | a good runs out
- s2174 + wd500 | the background of the hall where unknowns are opened; wd500 is only its highest form
- s2234 + s1113 | loot lands in the strip or bag during a quest
- s2235 + wd311 | gold is won on a quest
- wd315 + rs265 | a treasure chest is found on the way; and they disagree (planned / missing)
- rs174 + s2244 | a rare find comes home; and they disagree (missing / planned)
- s2262 + s247 | a unit's page opens; and they disagree (general / planned)
- wd485 + s1176, s2242 | a level gained: a general row beside its two real moments
- wd491 + s23, rs3 | a stamp comes down: a general row beside its two real moments
- s1180 + rs87 | the report's Terror bar moves
- rs48 + rs165, rs214, rs215 | the week's income, once as a sum and once by source: at most one of them can sound
- rs26 + wd14 | the seasons sound different; keep both only if one is "the turn" and the other "the background"
- wd330 + s1140 | the last blow of a fight in slow motion; the same when the last enemy is the boss
- rs61 + s268, s2217 | a captive is let go, on three pages: one sound, one row
- wd433 + wd444 | a hit drinks life (weapon power / enemy trait): one sound would do
- wd426 + wd446 | thorns hurt the striker (ability / enemy trait): one sound would do

## UNCLEAR (better words)

- s1277, s1278, s1279 | "blue / gold / red strips" -> "An everyday question / A question worth a second thought / A warning that something will be lost for good opens" (the strips are only the frame's colour)
- s1116 | -> "Somebody's speech bubble pops up"; note: "today only the person's voice, no pop"
- wd492 | -> say where: "A name is signed on a paper (a contract, an alliance)"
- rs174 | -> "A rare prize (2 stars or more) is among the things brought home"
- rs324 | -> "The AI's text comes too late or not at all, so the prepared text stays"
- rs328 | -> "A news story changes somebody for good: they gain or lose a trait"
- rs136 | -> "The company is over its Prestige limit: one of its few spare weeks is used up, or given back"
- rs135 | -> "Upgrades use more Prestige than the company has, so Morale and Terror sink"
- s193 | -> "The round button of a goal is pressed: its next step is shown or hidden"
- s296 | -> "While somebody is held, every room shows which job it has to give"
- s143 | -> "The view that colours each room green, amber or red by how well it works is switched on"
- s2124 | -> "A good is picked, to be set on the workplaces (tiles) of the building"
- s2125 | -> "A production tile is set to make the picked good"
- s2126 | -> "Auto is pressed: the game chooses by itself what each tile makes"
- s2128, s2129, s2130, s2131 | "toggle" -> "a boost: extra goods are used up for more work"; s2129: "The boost is made stronger: +50, +70 or +90%"
- s1264 | -> "A room's boost has used up its goods and stops: red stripes round the room"
- rs118 | -> "An upgrade is bought that makes all boosts of the building stronger"
- rs119 | -> "An upgrade paid only in gold is bought, one level of many"
- rs120 | -> "A building's best upgrade is built, from a plan a faction gave"
- rs121 | -> "A boost bought for good is given up again and the Prestige it held is free"
- s2151 | -> "The fort's gate is raised to its next tier"
- s2137 | -> "The plate with each merc's favourite food or drink is pressed"
- s1199 | -> "Prisoners' will to resist (Defiance) gains on the guards' hold over them (Control), or loses"; use the same words once in s1186, rs87 and s2144
- s2147, s2149 | "mix" -> "Which kinds of quests should come more often is chosen (seven choices)"
- s2148 | -> "The player chooses which loot quests should bring more often, or never"
- s2160 | "+1wk" -> "or 'one more week's supply'"
- s266 | -> "A buyer's wish at the foot of the list is pressed: the captives who fit it come to the top"
- s2236 | -> "A prize that wasn't won on a quest (from Prestige, a story, a request) is shown as one big card"
- s2253, s2254 | "step" -> "A small Prestige reward between two tiers is reached: a printed sheet pops up"
- s2170 | -> "'Open 5': up to five covered finds are taken to the hall to be uncovered"
- s2175 | -> "The covered finds (people under cloaks, cages, wrapped relics, chests) stand in a row and wait"
- s2187 | -> "The name plate appears under a person of fewer than 4 stars"
- wd34 | -> note in short: "The outside is planned to grow muffled; the underground has no sound of its own"
- wd72 | -> "Big machines in the room's picture (loom, press, water wheel, crane): they are painted and do not move"
- wd122 | -> "Work that sounds without a pause: pouring, tending a fire, playing strings, blowing a horn"
- wd126 | -> note: "planned, but none of the eight has a sound file yet"
- wd303 | -> "The merc talks to them, or threatens them"
- wd304 | -> "Before the try, the screen shows what can be won and lost"
- wd310 | -> "The thing stays as the try left it (a fire out, a gate open, water running)"
- wd292 to wd324 | "curio" is never explained -> chapter name "A thing or person in the way (curio): trying it"
- s1107 | "stop" -> "The squad goes from one room of the quest to the next"
- wd289 | -> "Rooms where nothing that moves makes a sound (most of them)"; the numbers in the note help nobody else
- wd326, wd328 | -> "A merc's strongest attack: their picture shoots across the screen in a slanted band" for wd328, so that `cutin` in wd326 is understood
- wd336 | -> "The small signs for beaten enemies fly to the merc who beat them"
- s1138 | -> "In automatic play, a gold line shows how long the boss's card still stays"
- s1145 | -> "In a fight the shown chance of winning drops after a bad blow"
- wd348 | -> "The enemy is immune: the blow does nothing"
- wd428 | -> "Before a healing, shielding or strengthening spell works, a thread of light runs to the friend"
- wd431 | -> "A finishing blow, stronger the worse the enemy is hurt"
- wd424, wd425 | "The shield" -> "The magic shield round somebody", else it reads as a carried shield (wd340)
- wd443 to wd458 | the bare trait names (Volatile, Ethereal, Herculean, Ironclad ...) -> begin "An enemy that ...", the name in brackets
- wd457 | -> "An enemy whose weapon burns, freezes or crackles strikes"
- wd458 | -> "A blow hits an enemy whose skin resists steel, curses or light"
- wd460 | -> "A battle item takes an enemy's special power away: its sign breaks in two"
- wd469, wd470 | "pane" -> "A scroll puts up a magic wall against fire, frost or lightning" / "That wall stops a hit"
- wd473 | "imploding" is the only hint -> "The dark-magic bomb bursts in purple smoke"
- wd477 | -> say when; if it is meant for the start, move it out of "The quest ends"
- wd484 | -> "At the homecoming, the land and weather are seen through the open Gate"
- rs44 | "nobody will leave" sounds like people leaving the company -> "The squad has empty seats, so it will not go on its quest"
- rs78, s2243 | -> "Somebody has the experience for the next level, but Morale (or Terror) is too low: a padlock"
- rs170 | -> "A captive is ready to be a merc or thrall, but no bed or cell is free, so they wait"
- rs18 | -> "The story brings a find still covered: a recruit, captive, relic or chest"
- rs24 | -> "A story in which one of the fort's buildings is opened with a celebration"
- rs25 | -> "The effect of an old news story runs out after some weeks"
- rs5, rs1 | -> say who: "The debt collectors of a faction the company owes ..." if that is what is meant
- rs230, rs7 | "pinned" -> "The new week's quests appear on the board" / "An urgent quest (raid, debt, runaway) appears on the board"
- s168 | -> "While choosing the squad, the tab of another quest is pressed"
- s20 | -> "Send is pressed: the menus slide away and only the squad's scene is left"
- rs243 | -> "A merc went without their battle item, as the goods to make it had run out"
- wd89, wd401, wd349 | the sound column lists up to 40 file names -> put "work-<word>, 33 sounds" and the like
