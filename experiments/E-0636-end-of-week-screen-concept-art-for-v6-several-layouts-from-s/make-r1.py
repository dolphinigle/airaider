# E-0636 round 1: five end-of-week screens from scratch (pt 2130), one week's facts in all five so only the design differs.
# A night over the fort (news in the room it happened in), B the evening in the Mess Hall, C the whole company's cards with the
# changed ones risen, D the star of the week, E a strip of painted moments. Facts kept: wins, and what needs an act next week.
# Usage: make-r1.py   writes prompts/<id>.txt; REFS below gives each one's attached pictures.
import os
here = os.path.dirname(os.path.abspath(__file__)); S = '../../docs/img/concept-art/'
FIGHT, WOODS, CUTIN = S + 'screens/midquest-1-fight.jpg', S + 'screens/midquest-7-merc-speaks.jpg', S + 'screens/midquest-6-move-cut-in.jpg'
FORT, ZOOM, CARDS = S + 'hold/final/mixed-T3.jpg', S + 'hold/detail-1-zoom-2x3-mixed-T3.jpg', S + 'rarity/rarity-card-six-words.jpg'
REFS = {'R1A': [FORT, FIGHT, WOODS], 'R1B': [ZOOM, FIGHT, WOODS], 'R1C': [CARDS, FIGHT, WOODS], 'R1D': [CUTIN, FIGHT, WOODS], 'R1E': [ZOOM, FIGHT, WOODS]}
HEAD = ("A screenshot of a finished desktop game, 16:9: the end-of-week screen of a medieval fantasy mercenary company management game. "
        "The player has just ended the week and sees, in one look, what changed for the company. ")
PEOPLE = ("The people, every one a grown adult: Nia, an elf fire mage; Hesk, a big green-skinned orc smith; Maren, a human priestess; "
          "Dagna, a sturdy human kitchen worker with a thin iron collar; Torv, a grey wolfkin man, a glaive fighter; Tamsin, a "
          "catfolk huntress; Edda, a broad-shouldered blonde Northern shieldmaiden who joined this week. ")
WHO = "Hesk, Maren and Tamsin look as in the second attached picture, Nia and Torv as in the third. "
FIN = ("The interface is minimal: thin dark see-through shades with soft edges, small crisp white lettering, small painted icons, no wooden "
       "boards and no heavy frames. ")
CARD = ("A unit's portrait card is clean cream parchment with a matte painted border band in its rarity "
       "colour and a soft wash of that colour behind the face: Nia purple, Tamsin and Edda blue, Maren and Dagna green, Hesk warm grey "
       "striped with green, Torv green striped with blue. ")
FOOT = ("Along the bottom edge one slim see-through strip holds the company's own results, from left to right: a gold coin, a small green "
        "up arrow and \"212\"; a violet diamond with \"46 / 60\", a slim violet gauge about three quarters full and a small treasure "
        "chest at the gauge's end; then, set apart with a small amber warning triangle, the two goods about to run out, each a painted "
        "icon with its time: a rolled hide with \"1 week\" and an iron hammer with \"2 weeks\"; at the far right a large brass button "
        "\"Next Week\". ")
STYLE = ("Painted in this game's illustration finish: richly detailed Japanese mobile RPG anime art, smooth digital colouring, sharp "
         "controlled linework. All lettering is horizontal and easy to read. No cross shapes anywhere: no plus signs, no X marks, no crossed "
         "tools or weapons, no cross-framed windows. The only words and numbers are the ones in quotation marks here.")
MINI = "Every figure is a small-scale game sprite of an adult in the proportions of the figures in the attached pictures. "

V = {
'R1A': HEAD + "The first attached picture is the company's fort in a cutaway view: this screen is that same fort in that same layout, filling the picture, its ground floor just above the bottom strip, now at night: a deep blue sky, warm lamplight in the rooms, most of the company "
  "asleep or resting. The second and third pictures show some of the company's people. " + PEOPLE + WHO + MINI + "The week's news "
  "shows in the rooms where it happened. Those seven people are lit a little brighter than the rest, and beside each hangs one small "
  "note, a little cream parchment card with the person's face, name and one fact, joined to the person by a short thin line, no note "
  "covering another person: in the Library \"Nia\" with a gold up arrow and \"Lv 9\"; in the Smithy \"Hesk\" with a gold up arrow and "
  "\"Lv 7\"; in the candlelit Shrine room \"Maren\" with a gold up arrow and \"Lv 6\"; in the Kitchen \"Dagna\" with a gold up arrow and "
  "\"Lv 4\"; in the Dormitory \"Torv\", sitting awake on his bunk, his note with a small red tab, a small padlock and a sad face icon and "
  "\"Morale 7 / 8\"; in the Infirmary \"Tamsin\" in bed with a bandaged leg, her note with a small roll of white bandage and \"2 weeks\"; at the "
  "gate on the ground floor \"Edda\" arriving with a pack and a lantern, her note with a small blue tab and \"New\"; beside her a crate of furs "
  "with a bone fang seal and the note \"Gift: 12 furs\". Two of them speak in small cream speech bubbles: Edda \"Where do I put my "
  "things?\" and Torv \"The beds are cold.\" At the top centre a small crescent moon and \"Week 14\". " + FIN + CARD.replace("portrait card", "note") + FOOT + STYLE,
'R1B': HEAD + "It is the evening of the week's last day, and the company sits together in its Mess Hall. The first attached picture shows "
  "the fort's rooms, for the building's stone, wood and lamplight and the finish; here one large room fills the whole picture: a long "
  "stone hall with a great hearth fire at the centre back, long tables, tankards, autumn dark in the round-arched windows. The second "
  "and third pictures show some of the company's people. " + PEOPLE + WHO + "Seven of them stand or sit across the open floor in "
  "front, large, the standing ones about 35 percent of the picture's height and the seated ones lower, well apart and side by side, every one fully visible, and what happened "
  "to them shows in their pose: Nia, proud, a small flame dancing over her palm; Hesk laughing, a tankard raised; Maren smiling, hands "
  "folded; Dagna grinning with a ladle; Torv sitting on a bench end, shoulders low, ears down; Tamsin seated with her bandaged leg up "
  "on a stool; Edda at the far right in the open doorway with her pack on her shoulder. Behind them, dim and small at the tables, some "
  "twenty more adults of the company eat and talk. " + MINI + "Over each of the seven heads floats a small see-through label with the "
  "name and one fact: \"Nia\" a gold up arrow \"Lv 9\"; \"Hesk\" a gold up arrow \"Lv 7\"; \"Maren\" a gold up arrow \"Lv 6\"; \"Dagna\" a gold "
  "up arrow \"Lv 4\"; \"Torv\" in red a small padlock, a sad face icon and \"Morale 7 / 8\"; \"Tamsin\" a small roll of white bandage \"2 weeks\"; "
  "\"Edda\" in blue \"New\". A crate of furs with a bone fang seal stands on the floor by the door with the label \"Gift: 12 furs\". Three "
  "of them speak in cream parchment speech bubbles with tails: Hesk \"That new anvil is a good one.\", Torv \"The beds are cold.\", Edda "
  "\"Where do I put my things?\" At the top left \"Week 14\" with a small maple leaf. " + FIN + FOOT + STYLE,
'R1C': HEAD + "The whole screen is the company itself, as portrait cards on a dark, softly lit deep blue table cloth. The first attached "
  "picture shows the game's portrait cards: every card here is made that way. The second and third pictures show some of the people. "
  + PEOPLE + WHO + FIN + CARD + "At the back, across the upper half, the whole company as small cards in three tidy rows of fourteen, dimmed "
  "and quiet, faces only, no names or numbers. In front, across the lower half, the seven cards that changed this week have risen out of "
  "the rows, large, about 30 percent of the picture's height, side by side with even gaps and lit brightly; each shows the person's head "
  "and shoulders, the name at the bottom, and one fact stamped big on the card's lower part. Left group, four cards with a warm gold "
  "glow: \"Nia\" \"Lv 9\", \"Hesk\" \"Lv 7\", \"Maren\" \"Lv 6\", \"Dagna\" \"Lv 4\", each with a gold up arrow and under it one small skill "
  "icon that raised it: a flame, an anvil, a candle, a cooking pot. Middle: \"Edda\", a blue ribbon across the card's top corner with "
  "\"New\". Right group, two cards without glow: \"Torv\", his face glum, a small padlock and \"Morale 7 / 8\" in red; \"Tamsin\", a bandage round her brow, a small roll of white bandage and \"2 weeks\". One speech bubble of cream parchment rises from Torv's card: \"The beds are "
  "cold.\" A slim clear band above the rows holds at its left \"Week 14\" with a small maple leaf and at its right a small crate of furs with a bone fang seal and \"Gift: 12 "
  "furs\". " + FOOT + STYLE,
'R1D': HEAD + "It honours the one person who had the best week. The first attached picture shows how large character art looks in this "
  "game; the second and third show some of the people. " + PEOPLE + WHO + "The left 55 percent of the screen is Hesk, the star of the "
  "week, as a large, dynamic, finely painted character illustration from the knees up, bursting with pride, his smith's hammer over "
  "his shoulder, forge sparks around him, in front of a softly blurred warm smithy; the same man as in the second picture, drawn with "
  "adult illustration proportions and not as a sprite. By him, large: \"Hesk\", under it \"Star of the week\", then a gold up arrow with "
  "\"Lv 7\" and a small anvil icon with \"Smithing 7\"; and a cream parchment speech bubble: \"That new anvil is a good one.\" The right 45 "
  "percent is a soft dark see-through shade over the same blurred smithy and holds everything else, small, in three short rows with wide gaps and no headings: first "
  "row, three portrait cards with a gold up arrow, \"Nia\" \"Lv 9\", \"Maren\" \"Lv 6\", \"Dagna\" \"Lv 4\"; second row, the arrivals, a portrait "
  "card \"Edda\" with a blue ribbon \"New\" and a crate of furs with a bone fang seal and \"Gift: 12 furs\"; third row, edged in soft red, two "
  "portrait cards, \"Torv\" with a small padlock, a sad face icon and \"Morale 7 / 8\", and \"Tamsin\" with a small roll of white bandage and \"2 "
  "weeks\". At the top right \"Week 14\" with a small maple leaf. " + FIN + CARD.replace("Hesk warm grey striped with green, ", "") + FOOT + STYLE,
'R1E': HEAD + "It tells the week as four painted moments, like one bold page of a comic: four large borderless panels fill the screen above "
  "the bottom strip, parted by thin slanted dark gaps, of different sizes, full colour and lively, nothing like a printed "
  "newspaper. The first attached picture shows the fort's rooms; the second and third show some of the company's people. " + PEOPLE
  + WHO + MINI + "Panel one, the largest, at the left: the Smithy, Hesk at his new anvil holding up a glowing axe head in tongs, sparks flying, "
  "Nia and Maren cheering beside him; along its lower edge three small tags: \"Hesk\" \"Lv 7\", \"Nia\" \"Lv 9\", \"Maren\" \"Lv 6\", each "
  "with a gold up arrow; Hesk's cream speech bubble \"That new anvil is a good one.\" Panel two, upper middle: the fort's gate at dusk, "
  "Edda walking in with her pack, a crate of furs with a bone fang seal by the gatepost; tags \"Edda\" \"New\" in blue and \"Gift: 12 furs\". "
  "Panel three, lower middle: the warm Kitchen, Dagna tasting from a big pot; a tag \"Dagna\" \"Lv 4\" with a gold up arrow. Panel four, at "
  "the right, in cold blue light: the Dormitory at night, Torv sitting awake wrapped in a thin blanket, Tamsin on the next bunk "
  "with a bandaged leg; tags \"Torv\" in red with a small padlock, a sad face icon and \"Morale 7 / 8\", and \"Tamsin\" with a small roll of white bandage and \"2 weeks\"; Torv's speech bubble \"The beds are cold.\" At the top left corner, small, \"Week 14\" with a maple leaf. " + FIN
  + FOOT + STYLE,
}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v + '\n'); print(k, len(v), *REFS[k])
        for r in REFS[k]: assert os.path.exists(os.path.join(here, r)), r
