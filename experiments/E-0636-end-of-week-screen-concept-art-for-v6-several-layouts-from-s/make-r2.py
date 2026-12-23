# E-0636 round 2. The designer: "pls read the newspaper first. this should not overlap (too much) with it". The paper's small news
# (E-0553 small.py) tells who joined, gifts, ties, buildings, the hurt and healed, the quest; its PLAIN list names what it leaves out:
# ordinary level-ups, gold, Morale, and things to fix. So this screen shows only: who grew, what we earned, what to fix. No scene of
# sprites in a room (the paper's moment of the week) and no story pictures (the paper's). Usage: make-r2.py
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('r1', os.path.join(here, 'make-r1.py')); r1 = importlib.util.module_from_spec(s); s.loader.exec_module(r1)
S = r1.S; HELD = S + 'screens/midquest-5-boss-held-frame.jpg'
REFS = {'R2A': [r1.FORT, r1.FIGHT, r1.WOODS], 'R2C': [r1.CARDS, r1.FIGHT, r1.WOODS], 'R2F': [r1.CUTIN, HELD, r1.WOODS],
        'R2F1': [r1.CUTIN, HELD], 'R2G': [r1.CARDS, r1.FIGHT, r1.WOODS]}
HEAD = r1.HEAD.replace("sees, in one look, what changed for the company", "sees, in one look, who in the company grew stronger, what the "
       "company earned, and the few things to put right next week")
P = {'Nia': "Nia, an elf woman, a fire mage", 'Hesk': "Hesk, a big green-skinned orc man, a smith", 'Maren': "Maren, a human woman, a priestess",
     'Dagna': "Dagna, a sturdy human woman, a cook, with a thin iron collar", 'Torv': "Torv, a grey wolfkin man, a glaive fighter",
     'Odo': "Odo, a dark-haired human man in his thirties with short stubble and a red scarf"}
def people(*n): return "The people, every one a grown adult: " + "; ".join(P[x] for x in n) + ". "
ALL = people(*P)
WHO = "Hesk and Maren look as in the second attached picture, Nia and Torv as in the third. "
CARD = r1.CARD.replace("Nia purple, Tamsin and Edda blue, Maren and Dagna green, Hesk warm grey striped with green, Torv green striped with blue",
       "Nia purple, Odo blue, Maren and Dagna green, Hesk warm grey striped with green, Torv green striped with blue")
EARN = ("a gold coin, a small green up arrow and \"212\"; then a violet diamond with \"46 / 60\", a slim violet gauge about three quarters "
        "full and a small treasure chest at the gauge's end")
GOODS = ("the two goods about to run out, each a painted icon with its time: a rolled hide with \"1 week\" and an iron hammer with \"2 weeks\"")
NEXT = "at the far right a large brass button \"Next Week\". "
FIX = ("a small portrait card of Torv with a small padlock, a sad face icon and \"Morale 7 / 8\"; a small portrait card of Odo with a small "
       "open book and \"Lesson done\"; then " + GOODS)
STRIP = ("Along the bottom edge one see-through strip, about 15 percent of the picture's height, in two groups. At its left what the company "
         "earned: " + EARN + ". In its middle, set apart with a soft amber glow and a small amber warning triangle, the things to put "
         "right: " + FIX + "; " + NEXT)
WEEK = "At the top left, small, \"Week 14\" with a maple leaf. "
V = {
'R2A': HEAD + "The first attached picture is the company's fort in a cutaway view: this screen is that same fort in that same layout, "
  "filling the picture, its ground floor just above the bottom strip, now at night: a deep blue sky, warm lamplight in the rooms, most "
  "of the company asleep or resting. " + ALL + WHO + r1.MINI + "The week's growth shows in the rooms where it happened: four people "
  "stand in a soft column of warm golden light in their rooms, clearly brighter than everything else, and over each floats a cream "
  "parchment note with the face, the name, a gold up arrow and the new level: in the Library \"Nia\" \"Lv 9\"; in the Smithy \"Hesk\" \"Lv 7\"; "
  "in the candlelit Shrine \"Maren\" \"Lv 6\"; in the Kitchen \"Dagna\" \"Lv 4\". Two more people have an amber note: in the Dormitory Torv, "
  "awake on his bunk, \"Torv\" with a small padlock, a sad face icon and \"Morale 7 / 8\"; in the Training Ground Odo, sitting idle on a "
  "bench, \"Odo\" with a small open book and \"Lesson done\". No note covers a person. " + WEEK + r1.FIN + "Along the bottom edge one "
  "slim see-through strip holds, from left to right: " + EARN + "; set apart with a small amber warning triangle, " + GOODS + "; " + NEXT + r1.STYLE,
'R2C': HEAD + "The whole screen is the company itself, as portrait cards on a dark, softly lit deep blue table cloth. The first attached "
  "picture shows the game's portrait cards: every card here is made that way. " + ALL + WHO + r1.FIN + CARD + "At the back, across the "
  "upper half, the whole company as small cards in three tidy rows of fourteen, dimmed and quiet, faces only, no names or numbers. In "
  "front of them, just above the bottom strip, four cards have risen out of the rows, large, about 45 percent of the picture's height, "
  "side by side with even gaps, brightly lit with a warm gold glow around them; each shows the person's head and shoulders, smiling, "
  "the name, a gold up arrow with the new level stamped big, and under it the skill that raised it as a small icon with its number: "
  "\"Nia\" \"Lv 9\", a flame \"9\"; \"Hesk\" \"Lv 7\", an anvil \"7\"; \"Maren\" \"Lv 6\", a candle \"6\"; \"Dagna\" \"Lv 4\", a cooking pot "
  "\"4\". " + WEEK + STRIP + r1.STYLE,
'R2F': HEAD + "It is a show of the people who grew stronger. The first two attached pictures show how large character art bursts out of a "
  "slanted band in this game; Maren is the woman in the first and Hesk the orc in the second. The third shows Nia, the elf fire mage, as a "
  "small sprite. " + people('Nia', 'Hesk', 'Maren', 'Dagna') + "Four tall panels stand side by side across the whole screen from the top "
  "edge down to the bottom strip, parted by thin slanted gaps, each panel filled with one person as a large, finely painted, dynamic "
  "character illustration from the thighs up, adult illustration proportions, each in a different proud pose, parts of them breaking out over "
  "the panel's slanted edge; behind each a plain painted wash of colour with soft light streaks, edged in the rarity colour: Nia, "
  "purple, a flame curling round her raised hand; Hesk, warm grey and green, his smith's hammer on his shoulder, laughing; Maren, "
  "green, a warm glow between her hands; Dagna, green, sleeves rolled up, a big ladle in her hand, grinning. At the foot of each panel, "
  "large and horizontal: the name, a gold up arrow with the new level, and the skill that raised it as an icon with its number: \"Nia\" "
  "\"Lv 9\", a flame \"9\"; \"Hesk\" \"Lv 7\", an anvil \"7\"; \"Maren\" \"Lv 6\", a candle \"6\"; \"Dagna\" \"Lv 4\", a cooking pot \"4\". By "
  "Hesk's head a small cream parchment speech bubble: \"That new anvil is a good one.\" " + WEEK + r1.FIN + STRIP + "Torv is " + P['Torv'][6:]
  + "; Odo is " + P['Odo'][5:] + ". " + r1.STYLE,
'R2F1': HEAD + "It is a quiet week: only one person grew stronger, so that person has the whole screen. The attached pictures show how large "
  "character art looks in this game; the person here is the orc of the second picture. " + people('Hesk') + "One wide slanted panel "
  "fills the screen from the top edge down to the bottom strip, edged in warm grey and green, behind it a painted wash of forge orange "
  "with soft light streaks and drifting sparks: Hesk, right of centre, as a large, finely painted, dynamic character illustration from "
  "the thighs up, adult illustration proportions, his smith's hammer on his shoulder, laughing. At the left, large and horizontal: "
  "\"Hesk\", a gold up arrow with \"Lv 7\", and an anvil icon with \"7\"; by his head a cream parchment speech bubble: \"That new anvil is a "
  "good one.\" " + WEEK + r1.FIN + "Along the bottom edge one see-through strip, about 12 percent of the picture's height, holds only, at its "
  "left: " + EARN + "; and " + NEXT + "The rest of the strip is empty. " + r1.STYLE,
'R2G': HEAD + "It is pay day. The first attached picture shows the game's portrait cards. " + ALL + WHO + r1.FIN + CARD + "The screen is seen "
  "straight on: a great oak pay table in the company's treasury, lamplit, filling the lower half, and behind it, blurred and dark, "
  "shelves of strongboxes. In the centre of the table a shining heap of gold coins pours out of an open leather bag, over it, large, a "
  "gold coin with a green up arrow and \"212\". To its right a tall glass jar three quarters full of glowing violet crystals with a small "
  "treasure chest waiting on top of its lid, by it a violet diamond and \"46 / 60\". To the left of the gold, four portrait cards lie fanned "
  "side by side on the table without hiding each other, glowing warm gold, each with a gold up arrow and the new level: \"Nia\" \"Lv 9\", "
  "\"Hesk\" \"Lv 7\", \"Maren\" \"Lv 6\", \"Dagna\" \"Lv 4\". Along the bottom edge one slim see-through strip holds, in its middle, set apart with a "
  "small amber warning triangle, the things to put right: " + FIX + "; and " + NEXT + WEEK + r1.STYLE,
}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v + '\n'); print(k, len(v))
        for r in REFS[k]: assert os.path.exists(os.path.join(here, r)), r
