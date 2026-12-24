# Round 18: every other building in the finished screens' style (points 2205-2208); the three accepted ones with the banner in place of "T3". Writes prompts/r18-*.txt
# refs: the mock's screenshot, then building-1-farm, fort-4, week-1-merc-company, quest-1-selection
import os
H = os.path.dirname(os.path.abspath(__file__))
RM = {1: ('bronze brown', 'I'), 2: ('green', 'II'), 3: ('blue', 'III'), 4: ('purple', 'IV')}
ban = lambda t: f'a small hanging banner, {RM[t][0]}, with a white numeral "{RM[t][1]}"'
top = lambda n, t: f'Top bar: a round back arrow, "{n}", {ban(t)}, a round forward arrow; at the far right a gold coin "640", a purple gem "48" and a round close button.\n'
D = {
 'tavern': ('the tavern', top('Alehouse', 3) + """The room: the tavern in close-up. Behind the bar stands the barkeep Corvin, the man on the card, pouring beer; at the tables a few grown-up mercenaries drink.
Top left panel: a smiling face "+9.3", and beside it a beer mug "7.0" and a barkeep's icon "2.3".
Bottom left tray: Corvin's card, level "9", and an empty card with a "+".
Right panel: the tabs "Drinks", lit, and "Upgrades" with a small "2". Under them ten drinks as big square plates in the mockup's grid, each a glossy painted drink with its name, "+2" beside a small smile and, where the mockup has them, its stock and change. Water, Milk, Juice, Grog and Beer are switched on and glow gold; Juice has a red rim and "0"; Wine is off; Mead costs a coin "203"; Liqueur, Mulled wine and Iced drinks are dimmed with a padlock."""),
 'warehouse': ('the warehouse', top('Storehouse', 2) + """The room: the storehouse in close-up, full of crates, barrels and sacks. There is no tray of cards at the bottom.
Top left panel: a stack of planks "110%", """ + ban(2) + """ and a green "+10%".
Right panel: the tabs "Stores", lit, and "Upgrades" with a small "1". Under them two columns of rows. Left column, headed by an apple, a red down arrow and "3.1%" and a small hourglass: wheat "86" red "▼2.7"; meat "41" "▼1.3"; vegetables "34" "▼1.1"; bread "28" "▼0.9"; apples "19" "▼0.6"; beer "18" "▼0.6". Right column, headed by planks, "0.5%" and an hourglass: logs "120" "▼0.6"; stone "72" "▼0.4"; planks "64" "▼0.3"; flax "58" "▼0.3"; hides "37" "▼0.2"; iron tools "23" "▼0.1". Under both a wide row: a gold coin "640", a red down arrow "2.1%", an hourglass and red "▼13".
Below, two big square slots holding a hand axe with two stars and a wooden stool with two stars, a "+" between them, then "=" and a glowing gold slot with "?". At the bottom a row of five smaller slots with relics and their gold stars, as in the mockup."""),
 'broker': ("the broker's hall", top('Brokerage', 3) + """The room: the hall in close-up, with Grisa and Ulf, the two people on the cards, at work with the waiting captives.
Top left: a panel with an iron collar "+25" and "9.5×2.6"; under it two toggle rows as in the mockup: chains, on, "+50%" "+70%", "41" red "▼17"; a cage, on, "+70%", "12" red "▼17".
Bottom left tray: the cards "Grisa", level "10", and "Ulf", level "7", and an empty card with a "+".
Right panel: the tabs "Captives", lit, and "Upgrades" with a small "1"; at the right "6/8" and a collar. Under them six rows for captives, each: its place, a portrait in a coloured frame, the name over its gold stars, a bar with a number, an hourglass with weeks, three small square buttons. First, on green, a tick, "Varro", a full green bar "13/13" and a button with a gold coin "130". "1" "Skarn" "6/16", hourglass "1" and a red round seal "1". "2" "Bjarn" "0/24", "2", its up button lit. "3" "Fenn" "2/9", "2". "4" "Tarek" "0/31", "3". Last, dimmed, "–" "Grukka" "0/42".
At the bottom two notes on cream paper side by side. Left, green rim: "The Mill Owner" with a red seal "1", an hourglass "3", a collar, an orc's portrait, two stars, Skarn's portrait, a gold coin "214". Right: "Quarry Master", an hourglass "5", a collar, a pickaxe, three stars, an empty slot "+", a gold coin "302"."""),
 'dormitory': ('the dormitory', top('Bunkhouse', 2) + """The room: the bunkhouse in close-up, where Oda, the man on the card, makes a bed.
Top left panel: a smiling face "+6.9", and beside it a folded hide "5.0" and a runner's icon "1.9".
Bottom left tray: Oda's card, level "8", and an empty card with a "+".
Right panel: three tabs, "Comforts", lit, "Upgrades" with a small "1", and "Rooms". Under them seven comforts as big square plates in the mockup's grid of three across, each a glossy painted thing with its name and "+2" beside a small smile: Blankets "37" green "▲4", Plank bunks "64" "▲11" and Furniture "9" red "▼2" are on and glow gold; Cushions, Velvet drapes, Luxury furniture and Armour stands are dimmed with a padlock."""),
 'dormitory-rooms': ('the dormitory, its rooms open', top('Bunkhouse', 2) + """The room: the bunkhouse in close-up, where Oda, the man on the card, makes a bed.
Top left panel: a smiling face "+6.9", and beside it a folded hide "5.0" and a runner's icon "1.9".
Bottom left tray: Oda's card, level "8", and an empty card with a "+".
Right panel: three tabs, "Comforts", "Upgrades" with a small "1" and, lit, "Rooms"; at the right a bed "10/12". Under them twelve upright room cards, four across and three down: each a small bedroom furnished in the way of its owner's people, the owner standing or sitting in it whole from head to foot, the level on a dark disc at the top left, and along the bottom the name over a thin green bar. In order: "Grisa" 10, "Garrow" 7, "Ilen" 11, "Hesk" 15, "Brannoc" 13, "Sefa" 6, "Corvin" 9, "Kell" 13, "Rurik" 6, "Oda" 8, then two dashed empty cards with a bed. Hesk and Kell have a green round up arrow at the top right. The rooms and the people are the mockup's."""),
 'prison': ('the prison', top('Lockup', 2) + """The room: the cell block in close-up, as in the mockup. There is no tray of cards at the bottom.
Top left panel: iron bars "8/10" and an iron collar "6/8".
Right panel: the tabs "Cells", lit, and "Upgrades" with a small "1". Under them ten upright cell cards, five across and two down: each a small stone cell with a few things of its owner's people, the owner standing or sitting in it whole from head to foot, the level on a dark disc at the top left, and along the bottom the name over a thin green bar. In order: "Livia" 5, "Holt" 9, "Dorn" 8, "Torvi" 8, "Sylas" 12 with a green round up arrow, "Rakh" 9, "Jaro" 6, "Imara" 7, then two dashed empty cards with iron bars. The cells and the people are the mockup's, in their simple worn clothes.
Below, a darker strip: a collar, "Pens", "6/8", and eight places in a row: six portraits in coloured frames, each with gold stars and a thin bar under it, the first bar full and green; two dashed empty places."""),
 'museum': ('the museum', top('Exhibition Hall', 3) + """The room: the exhibition hall in close-up, where Kell, the man on the card, dusts a statue.
Top left: two toggle rows as in the mockup: a painting, on, "+50%" "+70%", "14" red "▼12"; a rune stone, on, "+70%", "6" red "▼12".
Bottom left tray: Kell's card, level "13".
Right panel: the tabs "Prestige", lit, and "Upgrades" with a small "1". Under them a big purple gem and a very big "186", beside it a pickaxe "7 × 2.66". Then four rows, each with an icon, a name, a green number and a purple gem with a number: a pickaxe "Work" "7" gem "+70"; """ + ban(3) + """ "Tier" "+20%" "+14"; a painting "Sketches" "+70%" "+49"; a rune stone "Runestone Hall" "+70%" "+49".
At the bottom a box with a bright gold frame: a big gold star, "Relics held", green "+6.1%", a gem "+4"; a gold bar one fifth full with "41/200" and "+30%" at its end; under it two rows of seven glass cases, each with a relic and its small gold stars, as in the mockup."""),
 'torture': ('the torture chamber', top('Inquisitory', 3) + """The room: the dark stone chamber in close-up with its chains, brazier and iron tools, where Grisa and Ulf, the two people on the cards, stand on guard. Nobody is hurt, there is no blood.
Top left: a panel with a steel chain "72" and an orange fist "46"; under it two toggle rows as in the mockup: leather, on, "+50%" "+70%", "52" red "▼17"; an acid flask, off, "+70%", "17".
Bottom left tray: the cards "Grisa", level "10", and "Ulf", level "7".
Right panel: the tabs "Control", lit, and "Upgrades" with a small "1". Under them a box with a green frame and two bars: a steel chain "72" with a long steel bar; an orange fist "46" with a shorter orange bar. Then three rows with an icon, a name, a green number and a chain with a number: "Work" "9.5" "+38"; """ + ban(3) + """ "Tier" "+20%" "+8"; leather "Whips" "+70%" "+27".
At the bottom a darker box: a fist "46", then eight portraits, four across and two down, each in a coloured frame with a level disc and an orange fist with a number under it: 5 "3.2", 9 "6.5", 8 "5.5", 8 "5.5", 12 "10.4", 9 "6.5", 6 "3.9", 7 "4.6"."""),
 'pit': ('the training pit', top('Cage Arena', 3) + """The room: the sandy training pit in close-up with iron bars round it, where Marek trains Holt, the two people of the first lesson.
Top left: a panel with the sum "12 × 2.6 = 31" and its icons; under it two toggle rows as in the mockup: a rope, on, "+50%" "+70%", "33" red "▼21"; a sword and shield, on, "+70%", "21" red "▼21".
Bottom left tray: the cards "Marek", level "12", and "Grisa", level "10".
Right panel: the tabs "Lessons", lit, and "Upgrades" with a small "1". Under them two big lesson plates. The first: Marek's portrait "12", an anvil with a gold arrow to the right, Holt's portrait "9"; under them a bar half full with "9 ▸ 10" and an hourglass "2". The second: Grisa's portrait "10", an iron collar with a gold arrow, Varro's portrait "3"; under them two buttons side by side, "Thrall" with a chain and an hourglass "1", lit gold, and "Merc" with crossed swords and an hourglass "4".
At the bottom a darker box with seven portraits, each with a level disc and a small skill icon under it, and an empty slot "+", as in the mockup."""),
 'embassy': ('the embassy', top('Consulate', 3) + """The room: the embassy's marble hall in close-up with the banners of many peoples, where Corvin, Nahir and Sefa, the three people on the cards, receive guests and write letters.
Top left: two toggle rows as in the mockup: an ink pot, on, "+50%" "+70%", "46" red "▼25"; a wine bottle, on, "+70%", "31" red "▼25".
Bottom left tray: the cards "Corvin", level "9", "Nahir", level "11", "Sefa", level "6", an empty card with a "+", and a dashed card with a "+" and a coin "186".
Right panel: the tabs "Tiles", lit, and "Upgrades" with a small "1"; the sum "15 × 2.6 = 38"; a switch "Auto", off, and a gear.
Under them the tiles in the mockup's grid, each a small wagon seen from above, heaped with gifts for one people, its cloth in that people's colours, with the people's round seal in the top left corner. The colours tell them apart at a glance: slate grey for the northern, navy blue for the western, crimson for the eastern, leaf green for the elven, iron with blood red for the orc, black with orange for the dragon. The worked ones have a green rim and a full green bar along the bottom edge; the one marked "50%" has a gold rim and its right half shaded; the one after it is shaded with a round blue badge "Zz"; then an empty marble tile and a dashed gold square with a "+" and a coin "25".
Under the tiles nine rows in two columns, each a people's round seal, its favour, a pink bar, the next step and the change: "96" "160" red "▼2"; "61" "80" "▼1.2"; "34" "40" green "▲9.4"; "52" "80" red "▼21"; "18" "20" green "▲5.2"; on red, "-12" "10" green "▲10"; "38" "40" "▼1"; "27" "40" "▼1"; "8" "10" green "▲2.6". Then one strip with a seal and eight steps with small icons: "10" a scroll, "20" a person, "40" a gift, "80" a person, "160" a gift, "320" a person, "640" a gift, "1000" a person; "160" is lit. At the bottom two small chips: ink "46" red "▼18", wine "31" red "▼16"."""),
 'warroom': ('the war room', top('Strategy Hall', 3) + """The room: the strategy hall in close-up with its great relief map table, as in the mockup. Nobody is in it, and there is no tray of cards at the bottom.
Top left panel: a gold coin "+20%" and """ + ban(3) + """.
Right panel: the tabs "Quests", lit, and "Upgrades" with a small "1". Under them seven rows, each a row of small quest posters on coloured cards with white skulls: green with one skull, blue with two, orange with three, dark red with four. Row 1: four green. Row 2: three green, one blue. Row 3: two green, two blue. Row 4: two green, one blue, one orange. Row 5, lit gold with a green tick: one green, two blue, one orange. Row 6, dimmed with a padlock and "Nightmare Quests": one green, two blue, one orange, one red. Row 7, dimmed the same way: one green, one blue, two orange, one red.
At the bottom a darker box. "Hunt for" and five square buttons: a gold coin "Gold", a person "Recruits" lit gold with "×6", a collar "Captives", a relic "Relics" lit gold with "×6", planks "Goods". Under it "Do not drop" and four smaller buttons under the last four, dimmed: a person, a collar, a relic, and planks struck through in red with "−80%"."""),
 'gate': ('the gate', top('Stone Gatehouse', 3) + """The room: the fort's stone gatehouse in close-up, as in the mockup. There is no tray of cards at the bottom and no panel at the top left.
Right panel: one tab, "Prestige", lit. Under it a big purple gem and a very big "70". Then four pictures of the gate, two across and two down, each growing grander: "Gate" with """ + ban(1) + """ and a gem "10", ticked; "Timber Gate" with """ + ban(2) + """ and a gem "20", ticked; "Stone Gatehouse" with """ + ban(3) + """ and a gem "70", ticked, its frame glowing gold; "Grand Gate" with """ + ban(4) + """ and a gem "230", dimmed, with a button in its middle, a coin "246"."""),
}
for k, (place, t) in D.items():
    open(f'{H}/prompts/r18-{k}.txt', 'w').write(f"""A screenshot of a finished desktop game, 16:9 landscape, 1920 x 1080: the screen of one building, {place}, in a fantasy mercenary company management game.

The first attached picture is a working mockup of this very screen. It decides what is on the screen and where: every panel's place and size, every number, every word, the room and its people. Its frames, buttons, tabs, plates and lettering are only placeholders.

The second attached picture is the finished screen of another building of the same game, the farm. This screen is its sister, made by the same artists: the same top bar, tray, unit cards, toggles, tabs, dark see-through panels with a thin warm gold edge line, bold serif lettering in normal upper and lower case, round dark buttons and glossy painted icons with a dark outline, green for up and red for down. The other three attached pictures are finished screens of the same game too: the fort, the end of the week, the quest board.

A tier is always shown as {ban(3).replace('blue', 'coloured').replace(' "III"', '')}: "I" on bronze brown, "II" on green, "III" on blue, "IV" on purple.

{t}

Everyone in the room stands clear above the tray and left of the right panel, whole, feet included. The room is painted as richly as the farm's, sharp and bright. Calm even gaps between the panels. All lettering is horizontal and easy to read. The people are the same persons as in the mockup, every one a grown adult with a mature face and an adult build. The only words and numbers are those in the mockup, each spelled exactly as there.

Background: opaque, painted to every edge.
""")
E = {'farm': ('1-farm', f'The small gold tag "T3" beside "Orchard Farm" becomes {ban(3)}. The small tier number on each of the five goods\' icons becomes a small bronze brown tag with a white "I".'),
     'farm-ups': ('2-farm-upgrades', f'The small gold tag "T3" beside "Orchard Farm" becomes {ban(3)}. The four column heads "T1", "T2", "T3", "T4" become four small hanging banners with white numerals: bronze brown "I", green "II", blue "III", purple "IV". Left of the five small plates at the bottom stands {ban(4)}.'),
     'smithy': ('3-smithy', f'The small gold tag "T4" beside "Master Smithy" becomes {ban(4)}. The small tier number on each good\'s icon in the rows under the tiles becomes a small coloured tag with a white numeral: 1 a bronze brown "I", 2 a green "II", 3 a blue "III", 4 a purple "IV".')}
for k, (_, t) in E.items():
    open(f'{H}/prompts/r18-{k}.txt', 'w').write(f"""Edit the first attached picture, a finished screen of a desktop game. Change only this, and keep every other thing exactly as it is, in the same place and size, to the last detail:

{t}

A hanging banner is a small upright cloth pennant with a thin cream-gold edge and a notched lower end, as in the second attached picture, about as tall as the letters beside it.

The result is the same picture, 16:9 landscape, 1920 x 1080.
""")
