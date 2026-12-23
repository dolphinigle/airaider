# E-0636 round 7: the end-of-week screen as concept pictures, drawn from the approved mock (D-1103 points 2152, 2153). The first attached
# picture is the mock's own week (mock/frame.cjs) and settles layout and every number; the accepted screens settle the finish.
# R7M the merc company, R7M2 the same with a bolder middle, R7T the thrall company. Usage: make-r7.py; then draw-r7.sh
import os
here = os.path.dirname(os.path.abspath(__file__)); S = '../../docs/img/concept-art/screens/'
FORT, FIGHT = S + 'fort-1-busy.jpg', S + 'midquest-1-fight.jpg'
REFS = {'R7M': ['raw/frames/frame-merc.png', FORT, FIGHT], 'R7M2': ['raw/frames/frame-merc.png', FORT, FIGHT], 'R7T': ['raw/frames/frame-thrall.png', FORT, FIGHT]}
HEAD = ("A screenshot of a finished desktop game, 16:9: the end-of-week screen of a medieval fantasy company management game. The first attached picture "
  "is a rough working mockup of this very screen. Keep its layout, its three columns, every panel's place, every number and every sentence; "
  "redraw all of it as the finished, polished game. The second and third attached pictures are other finished screens of the same game: take "
  "their finish, their lettering, their painted icons and their portrait style. ")
LOOK = ("Behind everything the company's fort at night, seen in cutaway, dark and softly blurred, with a few warm lamplit windows. The panels are dark "
  "see-through shades with soft edges and a thin light rim, with calm even gaps between them. Every icon is a small painted object, crisp and easy "
  "to recognise. The lettering is crisp and white or cream. Every person is a grown adult with a mature face, painted as a finely drawn portrait on "
  "cream parchment inside a flat border band in the same colour or colours as in the mockup, and is the same person as in the mockup. ")
WEEKS = "An hourglass with a number always means weeks. "
END = ("Painted in this game's illustration finish: richly detailed Japanese mobile RPG anime art, smooth digital colouring, sharp controlled "
  "linework. All lettering is horizontal and easy to read. The only words and numbers are the ones in quotation marks here, exactly as "
  "often as they are named. The mouse pointer is not shown.")
CLOSE = "Below it a panel with six small portraits in a row, each with a thin gold bar under it, nearly full, and a small level tag at its lower-left corner: "
M_LEFT = ("Top left, large: \"Week 40\". Left column, three panels. First, gold: a gold coin with a large red \"−51\" and at the right \"2,139\"; under it five "
  "rows, each an icon, a bar and a number: a flag, green, \"650\"; a pair of scales, green, \"93\"; a coin purse, red, \"344\"; a red heart, red, \"30\"; a "
  "small house, red, \"420\"; under them a slim golden line graph that climbs. Second, a violet gem with \"198 / 204\" and a green up arrow \"7.7\", a "
  "violet bar almost full, a treasure chest at its end and an hourglass \"1\". Third, a smiling golden face with \"55 / 59\" and a green up arrow \"0.1\", a "
  "golden bar almost full and at its end \"Lv 13\". ")
M_RIGHT = ("Right column, two panels for goods running out. First, a stack of firewood logs, an hourglass \"1\" in red, a small bar half full with \"5.6 / 12\", "
  "then the reason in pictures: a painted woodcutters' yard, the portrait of a catfolk man in faded colours with a small bed badge, an hourglass \"2\"; under it a "
  "small portrait of a woman and her speech bubble \"Uh-oh, we're nearly out of wood!\". Second, a rolled animal hide, an hourglass \"3\" in amber, a small bar "
  "mostly full with \"6.1 / 7.7\", a painted hunters' lodge and two small portraits, a northern man and a wolfkin man. At the bottom right a large "
  "brass button \"Next Week\". ")
M_SOON = CLOSE + "\"Lv 10\", \"Lv 7\", \"Lv 7\", \"Lv 8\", \"Lv 8\", \"Lv 7\". "
M_HELD = ("Below it a panel with one held-back person: Nia the elf woman, a small padlock badge on her portrait, tag \"Lv 10\", beside her a golden face icon with "
  "\"44 / 45\" and a worn straw bed icon; under it her small portrait and her speech bubble \"I can't seem to focus here.\". ")
UPS = "Ama, a dark-skinned woman, \"Lv 10\"; Sten, a northern man, \"Lv 10\"; Fenn, an elf man, \"Lv 8\"; Drox, a dragonkin man, \"Lv 6\""
BOLD = HEAD.replace('Keep its layout, its three columns, every panel\'s place, every number and every sentence; ', 'Keep its three columns, the order of its panels, every number and every sentence; only the top of the middle column changes, as told below; ')
assert BOLD != HEAD
V = {
'R7M': HEAD + LOOK + WEEKS + M_LEFT + "Middle column. On top, in a panel with a warm golden glow, the four who grew this week as portrait cards side by side, "
  "each with a green up arrow and the new level under the portrait: " + UPS + "; under them Ama's small portrait and her speech bubble \"I'm proud of myself, I really "
  "am.\". " + M_SOON + M_HELD + M_RIGHT + END,
'R7M2': BOLD + LOOK + WEEKS + M_LEFT + "Middle column. The top is the bright heart of the screen and larger than in the mockup: the four who grew "
  "this week stand side by side as tall portrait cards, twice as tall as in the mockup, each person shown proud and smiling from the waist up, with "
  "warm golden light and a few drifting sparks rising behind the cards and a green up arrow with the new level large at each card's foot: " + UPS + "; under them Ama's small "
  "portrait and her speech bubble \"I'm proud of myself, I really am.\". The panels below it are a little smaller to make room. " + M_SOON + M_HELD + M_RIGHT + END,
'R7T': HEAD + LOOK + "The company has mercenaries and thralls; a thrall wears a plain iron collar. " + WEEKS
  + "Top left, large: \"Week 66\". Left column, three panels. First, gold: a gold coin with a large green \"+467\" and at the right \"1,559\"; under it four rows, "
  "each an icon, a bar and a number: a flag, green, \"385\"; a pair of scales, green, \"120\"; a small iron-barred gate, green, \"120\"; a coin purse, red, \"158\"; under them a slim "
  "golden line graph that dips and climbs; then a small portrait of a dark-haired man and his speech bubble \"The books look very good this week.\". Second, a violet gem "
  "with \"309 / 354\" and a green up arrow \"5.7\", a violet bar mostly full, a treasure chest at its end and an hourglass \"8\". Third, two rows: a smiling golden face "
  "with \"57.3 / 59\" and a red down arrow \"19.2\", a golden bar, \"Lv 13\"; a red skull with \"46.4 / 48\" and a red down arrow \"15.3\", a red bar, \"Lv 13\". Middle column. On top, in "
  "a panel with a warm golden glow, the three who grew this week as portrait cards side by side, each with a green up arrow and the new level under the "
  "portrait: Selene, an elf woman, \"Lv 13\"; Hamid, a bearded southern man, \"Lv 13\"; Milo, a catfolk man, \"Lv 7\"; under them Hamid's small portrait and his speech bubble "
  "\"I'm getting better at this.\". " + CLOSE + "\"Lv 10\", \"Lv 10\", \"Lv 10\", \"Lv 10\", \"Lv 10\", \"Lv 8\". Below it a panel with two held-back people side by side, each portrait "
  "with a small padlock badge: Rurik, a northern man, tag \"Lv 13\", a golden face icon with \"67 / 68\" and a beer mug tinted red; Ember, a dragonkin woman, tag \"Lv 12\", a "
  "golden face icon with \"50 / 59\" and a beer mug tinted red. Right column, three panels. First, two bars to compare: a chain icon, a long green bar, \"309\" and a green up arrow "
  "\"10\"; a raised fist, a shorter brown bar, \"210\" and a red up arrow \"2\". Second, two portraits of captives side by side: Aiko, a grown eastern woman, a gold coin and \"300\" under "
  "her; Brugha, a sturdy orc woman, a gold coin and \"15\" under her; below them Selene's small portrait and her speech bubble \"Aiko gave me no trouble this week.\". Third, a "
  "good that has run out: a sheaf of grain tinted red, a red \"0\", a small bar half full with \"11.3 / 23.4\", a painted farm and a pale blue snowflake; under it a small portrait of Bera, another orc "
  "woman, and her speech bubble \"No grain. Ha.\". At the bottom right a large brass button \"Next Week\". " + END,
}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v + '\n'); print(k, len(v))
        for r in REFS[k]: assert os.path.exists(os.path.join(here, r)), r
