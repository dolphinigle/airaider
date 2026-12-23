# E-0624 round 3 (pts 2064, 2065): designs built from the research (research-goods.md, research-hud.md). The designer: "take a step
# back and research a bit on how other games do this. in particular rimworld for goods" and "most of the games have the vast majority
# of screen as the "playable" screen. most of your desigsn cut the playable sreen significantly". So the HUD keeps to about 10% of the
# screen (the surveyed band, 6-12%), the fort runs under the bars on about 90%, big lists open only on demand. Quick and dirty, no readers.
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = ("A screenshot of the full game screen, 16:9, 1672 by 941 pixels, of a fantasy mercenary company management game: the company's "
        "home screen, its fort, painted side-on as a cutaway cross-section with its rooms open to the viewer. Autumn, mid-game. Two "
        "pictures are attached: the first is this game's fort, painted; the fort on this screen is that fort, in that finish and tier, "
        "with its small-scale adult workers in the rooms and walkers on the walkways, shown a little wider: four bays across, two storeys "
        "and a basement, the slate roofs and an autumn sky above. The second is another screen of this game: take only its interface "
        "finish (dark oak, brass trim, cream parchment, painted anime icons) from it, not its layout or its panel sizes.\n\n"
        "THE KEY RULE: the fort is the screen. The painting fills the whole screen edge to edge and runs under the interface; the "
        "interface is thin and small, covering only about a tenth of the screen in all, like RimWorld, Fallout Shelter or Civilization: "
        "a thin bar at the top, a thin bar at the bottom, one small cluster in the bottom-right corner, and only what the description "
        "below adds. No large panels, no frames around the fort.\n\n")

FRAME = ("The frame:\n"
         "- The top bar: a thin dark oak strip across the full width, only 36 pixels tall, with small icons and bold numbers in a row: a "
         "gold coin \"1,240\", a violet diamond \"46\", a smiling face \"7.2\", a dark chain link \"5.8\", two heads \"16 / 18\", a shackle "
         "\"3 / 4\", a maple leaf \"Week 14\"; at its right end a brass \"End Week\" button the bar's height.\n"
         "- The bottom bar: a thin dark oak strip across the full width, only 44 pixels tall, a row of tabs side by side, each a small "
         "painted icon and its word: a brass-lit \"Build\" with a trowel first, then \"Quests\", \"Paper\", \"Map\", \"Market\", \"Roster\", "
         "\"Plan\", \"Items\", \"Relics\", \"Unknowns\", \"Report\"{EXTRA_TAB}.\n"
         "- The view controls: one small brass-framed cluster in the bottom-right corner, sitting on the bottom bar, about 15% of the width "
         "and 10% of the height: a tiny overview picture of the whole fort with a thin frame marking the part in view; beside it a row of "
         "four small round layer icons, a house (Rooms){ROOMS_LIT}, a work glove (Jobs){JOBS_LIT}, a lever (Toggles), a trophy (Decorate); "
         "and three smaller toggles, an eye (fade the front), a tag (labels), a magnifying glass with a short zoom slider with a round "
         "knob.\n")

LABELS = ("- On the fort, at screen size: a small name plate at each room's top, \"Kitchen\", \"Smithy\", \"Dormitory\", \"Tavern\", "
          "\"Library\", \"Mess Hall\", \"Infirmary\", \"Scriptorium\", \"Warehouse\", \"Prison\", \"Training Pit\", \"Cellar\".\n")

V = {
 'R3A': ("Design A, \"RimWorld\":\n"
         "- The goods: at the top-left, under the top bar, a slim column with no panel and no background, just small goods icons each "
         "with its number to its right in bold white with a dark outline, floating over the painting, about 7% of the width and running "
         "two thirds of the way down: first the group icons each with its group's total (a wheat sheaf, a cow, a bow, logs, a pickaxe, a "
         "saw, a spool, an anvil, a flask, a mortar, a pot, a barrel, a candle, a crystal, a quill, a paintbrush), and under the anvil its "
         "goods shown open, slightly indented: an iron ingot, a chain, tools, a steel bar, armour, each with its number. No names.\n"
         "- The units: at the top centre, under the top bar, the company's faces as two rows of ten small square head portraits, each "
         "about 36 pixels, with no panel behind them, packed side by side; small marks on some: a thin iron ring on the thralls, a tiny "
         "cracked heart on one, a tiny sleeping cap on two, one face with a thin gold frame (selected).\n"
         "- At the right edge, under the top bar, a short stack of three small alert tabs, each a dark red or amber rounded strip with an "
         "icon and its words: \"Cheese out\", \"Hides short\", \"2 idle\".\n"),
 'R3B': ("Design B, \"Timberborn\":\n"
         "- The goods in the top bar itself: after the company's numbers, seventeen small group chips, each a building's goods icon and "
         "its group's total (a wheat sheaf, a cow, a bow, logs, a pickaxe, a saw, a spool, an anvil, a flask, a mortar, a pot, a barrel, "
         "a candle, a crystal, a quill, a paintbrush, a box); two chips glow red (a good inside is short). The pot chip is open: a small "
         "dropdown hangs under it over the painting, a dark oak card in a 3 by 4 grid of the Kitchen's eleven goods, each icon with its "
         "stock and a tiny green or red arrow, the cheese in red.\n"
         "- No unit list: the units live in the fort. On each room's name plate, small round faces of the workers in that room; small "
         "round mood bubbles over a few sprites. A small tray at the bottom-left, sitting on the bottom bar, holds the three idle units' "
         "faces under the word \"Idle\".\n"),
 'R3C': ("Design C, \"pinned goods and the Jobs layer\":\n"
         "- The goods: in the top bar, after the company's numbers, the player's eight pinned goods, each a small icon and its number "
         "(bread, ale, iron, hides, herbs, planks, cloth, candles), the hides number amber.\n"
         "- At the right edge, under the top bar, a short stack of three small alert tabs: \"Cheese out\", \"Hides short\", \"2 idle\".\n"
         "- The Jobs layer is on: every room shows its job slots as a small row of square seats along its floor, filled ones holding a "
         "small face and empty ones dashed; the fort's painting slightly dimmed except the seats. For this layer only, a slim column of "
         "the company's faces has slid in along the right edge above the view controls, two small faces across and ten down, about 6% "
         "of the width, idle units first; one face is being dragged toward an empty seat in the Smithy, a soft glow on that seat.\n"),
 'R3D': ("Design D, \"the goods tab open\":\n"
         "- The frame as said, with the bottom bar's \"Goods\" tab lit. From the bottom bar a panel has risen over the lower third of the "
         "fort, the full width between the left edge and the view controls, 30% of the screen's height, the painting showing clearly "
         "above it: the full goods ledger, a dark oak panel with the heading \"Goods\", a small search field, and seventeen narrow "
         "columns, one per maker building, each headed by the building's small icon, under it that building's goods as tiny icons with "
         "numbers, about 120 goods in all, packed tight; a few numbers amber and one red.\n"
         "- The units: at the top centre, under the top bar, two rows of ten small square head portraits with no panel behind them.\n"),
}

STYLE = ("\nStyle: a polished Japanese mobile RPG interface over the painted fort; thin dark oak bars with brass trim; icons are small "
         "painted anime-finish pictures; every label horizontal and readable. Words appear only where given in quotation marks; small "
         "numbers on goods are fine. Every person is a grown adult with an adult face and build, the small figures too. No cross shapes "
         "anywhere: no plus signs, no X marks, no crossed weapons, no swords with crossguards (the smithy racks hold axes and spears), no "
         "four-pane or cross-framed windows (round-arched single panes only), no crossing bars on cells (upright bars only).\n")

if __name__ == '__main__':
    for k, body in V.items():
        f = FRAME.format(EXTRA_TAB=', and \"Goods\"',
                         ROOMS_LIT='' if k == 'R3C' else ' lit', JOBS_LIT=' lit' if k == 'R3C' else '')
        s = HEAD + f + LABELS + "\n" + body + STYLE
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
