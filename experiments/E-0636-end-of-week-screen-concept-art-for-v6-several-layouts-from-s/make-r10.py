# E-0636 round 10: the approved end-of-week mock (D-1103 points 2155-2165) as concept pictures, one full week of each company. The first
# attached picture is the mock's own week (mock/frame.cjs: merc week 25, thrall week 57) and settles layout and numbers; the accepted
# screens settle the finish. The level-up cards are the bright heart of the screen (R7M2, easier at a glance). Usage: make-r10.py; draw-r10.sh
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('r7', os.path.join(here, 'make-r7.py')); r7 = importlib.util.module_from_spec(sp); sp.loader.exec_module(r7)
REFS = {'RAM': ['raw/frames/frame-merc.png', r7.FORT, r7.FIGHT], 'RAT': ['raw/frames/frame-thrall.png', r7.FORT, r7.FIGHT]}
END = r7.END.replace("The mouse pointer", "A plus sign appears only in front of a number. The mouse pointer")
GLOW = ("Middle column. On top, in a panel with a warm golden glow and a few drifting sparks, the bright heart of the screen: the {} who reached a new level, side by side as portrait cards, a little larger than in the "
  "mockup, proud and smiling, each with a green up arrow and the new level at the card's foot and under it the skills that rose, each a painted icon with its number: ")
LONE = "Below, a separate quieter panel with two clearly smaller portrait cards, people of whom only a skill rose, each with a green up arrow, a skill icon and a number: "
def strip(v):
    n = [('a farm', 'a sheaf of grain'), ('a kitchen', v[9]), ('a brewery', 'a beer mug'), ("a hunters' lodge", 'a rolled hide'), ("a tailor's room", v[10]), ('a mine', 'a lump of ore'), ('a smithy', 'iron tools'), ('an alchemy lab', v[11]), ("a woodcutters' yard", 'logs')]
    col = lambda x: 'grey' if x == '0' else 'green' if x[0] == '+' else 'red'
    return ("Along the bottom, under the middle and right columns, one long low panel with nine small equal tiles in a row, evenly spaced, each a painted room of the fort seen from above with a small icon of its good on the "
      "lower-right corner and one number centred under it: " + "; ".join(f'{b} with {g}, {col(x)} "{x}"' for (b, g), x in zip(n, v[:9])) + ". To its right, at the bottom right corner, a large brass button \"Next Week\". ")
V = {
'RAM': r7.HEAD + r7.LOOK + r7.WEEKS + "Top left, large: \"Week 25\". Left column, three panels. First, gold: a gold coin with a large green \"+590\" and at the right \"1,189\"; under it four rows, each an icon, a bar and a number: a flag, green, "
  "\"809\"; a pair of scales, green, \"80\"; a coin purse, red, \"269\"; a red heart, red, \"30\". Second, a violet gem with \"97 / 124\" and a green up arrow \"5.1\", a violet bar mostly full with a treasure chest and an hourglass \"6\" at its end, "
  "under it a violet line graph that climbs evenly. Third, a smiling golden face with \"38.3 / 45\" and a green up arrow \"0.2\", a golden bar mostly full with \"Lv 11\" at its end, under it a golden line graph with one steep step up. "
  + GLOW.format('three') + "Tova, an eastern woman, \"Lv 6\", a green sprout \"6\" and a running shoe \"4\"; Wenna, a dark-skinned southern woman, \"Lv 6\", a hammer \"6\"; Fenn, an elf man, \"Lv 6\", a green sprout \"6\"; under them Tova's small portrait and her "
  "speech bubble \"Look at me go!\". " + LONE + "Sigrid, a blonde northern woman, a medicine bottle \"6\"; Halla, a northern woman, a banner \"4\". Below it a panel with one held-back person: Rusk, a wolfkin man, a small padlock badge on his portrait, tag "
  "\"Lv 8\", beside him a golden face icon with \"29 / 32\" and a worn straw bed icon; under it his small portrait and his speech bubble \"I'm sick of this.\". Right column. On top, the quest: a wide painting of three fighters against a huge bear in the snow, and beside it "
  "three portraits in a row: Nia, an elf woman; Torv, a grey wolfkin man, with a small gold tag \"MVP\" on the top edge of his portrait; Sigrid, the blonde northern woman; under them a gold coin \"690\" and a treasure chest; under all of it Nia's small portrait and her "
  "speech bubble \"That bear was huge.\". Second, a low panel with two small deals side by side: a bar of soap \"2\", an arrow, a gold coin \"25\"; the portrait of Ysolde, an elf woman, with a paintbrush icon, an arrow, a gold coin \"94\". Third, a good running out: a stack of logs, an "
  "hourglass \"2\", a small bar half full with \"5.3 / 12\", a painted woodcutters' yard, the portrait of a catfolk man in faded colours with a small bed badge, an hourglass \"3\"; under it Wenna's small portrait and her speech bubble \"The wood is going so fast!\". Fourth, another: a pair of "
  "boots, an hourglass \"3\", a small bar half full with \"1.8 / 3.8\", a painted tailor's room, the portrait of a western woman in faded colours with a small bed badge, an hourglass \"2\". "
  + strip(['+5.9', '0', '−0.2', '0', '−2', '−1.2', '+1.1', '+1.5', '−6.7', 'a loaf of bread', 'a pair of boots', 'a bar of soap']) + END,
'RAT': r7.HEAD + r7.LOOK + "The company has mercenaries and thralls; a thrall wears a plain iron collar. " + r7.WEEKS + "Top left, large: \"Week 57\". Left column, three panels. First, gold: a gold coin with a large green \"+845\" and at the right \"5,052\"; under it three rows, "
  "each an icon, a bar and a number: a flag, green, \"894\"; a pair of scales, green, \"102\"; a coin purse, red, \"151\". Second, a violet gem with \"234 / 250\" and a green up arrow \"5.5\", a violet bar nearly full with a treasure chest and an hourglass \"5\" at its end, under it a violet "
  "line graph that climbs evenly. Third, one panel in two halves side by side: at the left a smiling golden face with \"56.6 / 59\", a golden bar nearly full with \"Lv 13\" at its end, a green up arrow \"0.2\" and a small golden line graph; at the right a red skull with \"45.1 / 48\", a red bar "
  "nearly full with \"Lv 13\" at its end, a green up arrow \"0.2\" and a small red line graph. " + GLOW.format('four') + "Olek, a western man, \"Lv 11\", a green sprout \"11\" and a tent \"8\"; Drust, a green-skinned orc man, \"Lv 10\", a flask \"10\"; Corr, a catfolk man, \"Lv 10\", a hammer \"10\"; Orsa, a "
  "sturdy orc woman, \"Lv 5\", a green sprout \"5\"; under them Orsa's small portrait and her speech bubble \"Fine, I'm good at it. So what?\". " + LONE + "Varn, a wolfkin man, a medicine bottle \"5\"; Kass, a southern man, a banner \"5\". Below it a panel with two held-back people side by side, each portrait with a "
  "small padlock badge: Rurik, a bearded northern man, tag \"Lv 12\", a golden face icon with \"55 / 59\" and a worn straw bed icon; Hamid, a bearded southern man, tag \"Lv 11\", a red skull icon with \"41 / 42\"; under them Rurik's small portrait and his speech bubble \"I'm worn out, dear.\". Right "
  "column. On top, the quest: a wide painting of three fighters against bandits in a foggy wood, and beside it three portraits in a row: Rurik, with a small gold tag \"MVP\" on the top edge of his portrait; Kaya, a grown catfolk woman, injured, her portrait in a glowing red frame with a red badge "
  "on its lower edge that holds a broken heart and an hourglass \"2\"; Ember, a dragonkin woman; under them a gold coin \"610\" and a treasure chest; under all of it Kaya's small portrait and her speech bubble \"Ow! But we had fun!\". Second, a low panel with two small deals side by side: the portrait "
  "of Grusk, an orc man, with a horned mask icon, an arrow, a gold coin \"126\"; the portrait of a captive man, an arrow, a gold coin \"158\". Third, two bars to compare: a chain icon, a long green bar, \"249\" and a green up arrow \"8\"; a raised fist, a shorter brown bar, \"181\" and a red up arrow \"8\". Fourth, "
  "two portraits of captives side by side: Nadia, a southern woman, a gold coin and \"300\" under her; Freya, a northern woman, a small half-full bar and an hourglass \"1\" under her. Fifth, a good running out: a lump of ore, an hourglass \"3\", a small bar mostly full with \"10 / 11.8\", a painted mine, and two "
  "small portraits, a dragonkin man and a northern woman. " + strip(['+2.6', '0', '+0.6', '+0.7', '−0.5', '−1.8', '+0.8', '+0.9', '+2.2', 'a bowl of gruel', 'folded rags', 'a pot of lye']) + END,
}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v + '\n'); print(k, len(v))
        for r in REFS[k]: assert os.path.exists(os.path.join(here, r)), r
