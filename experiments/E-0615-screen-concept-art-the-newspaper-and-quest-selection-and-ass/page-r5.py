# E-0615 round 5: the page tab (Quest concept art page) for the paper, the board and assignment; no marked copies (pt 2007).
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
for s, f in {'PE': 'paper', 'QC5': 'board', 'SQ5': 'squad'}.items():
    im = Image.open(f'{E15}/raw/pics/{s}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-5/{f}.jpg', quality=88); im.save(f'{E15}/samples/{s}.jpg', quality=86)
pics = [
 ('paper', "The paper", "Every story picture fills its frame, its title over it in white with a dark border. The left column is the week's minor news as picture tiles (New Lovers, A Day Off, Training Mishap, Smithy Upgraded, Raid Repelled, Wolves Seen, Market Day, Well Repaired), more below; a click opens one large with its text, as in round 4's New Lovers popup. The lead (the caravan) is not about the company's people, so it has no cast; the merc's comment stays. Four-week seasons on the calendar; the filler (a turnip story and an advert) in the right column's spare space. Off: the mercs on the tiles came out painted into the pictures rather than as small outlined sprites; the lead's frame is about 1.76 wide (the game's 3:2 is a little taller)."),
 ('board', "Quest selection: posters, three across, beside the map", "Six posters fit (two rows of three), a seventh scrolls (Thrall Escape's top shows). Each card is a quest notice on its giver's paper: the company's plain cream with a tack (Robbers' Woods, the nightmare), the Elven Woods' neat pale green with a vine border and leaf and crescent symbols (The Crypt), the Wolfkin Tribes' rough hide with claw scratches and a bone fang (Snow Wastes), the Southern Isles' saffron with teal waves (Sunken Mill), the threats' dark red. Every card shows its difficulty and level, weak and resist, mods, route, win and injury chances, reward and seats; the threats the same, plus their deadline and 'If nobody goes'. The map shows each quest as a point with a line to a small tag of its card, the picked quest's route lit."),
 ('squad', "Assignment: quest tabs, the quest card, the unit selector", "Every quest is a tab along the top to switch to (Snow Wastes picked). The picked quest's card is at the left: requester and their words, weak and resist, mods, reward. The stage, the seats and the summary in the middle. At the right, the game's unit selector: filters as icons that toggle on their own (mercs, thralls, idle, hurt, can level, the classes), and its sort menu open with every skill as an icon; sorted by Survival (the pawprint), each card shows that skill's level. Off: the faction tabs got only a thin coloured edge, not their faction's paper; the Wolfkin card's paper came out tan, with the claw scratches and the fang."),
]
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-5']
r.append({"id": "screens-5", "name": "Screens, round 5: pictures fill their frames, faction notices, the selector",
 "pics": [{"f": f, "t": t, "q": q} for f, t, q in pics],
 "brief": [
  "Your notes (pts 2007, 2011): pictures fill their frames with the title over them; the left column is minor news as picture tiles; no numbered markers; quest selection as posters three across, scrolling past six; the map with points and lines; assignment with quest tabs, the quest card and the generic selector (icon filters that combine, sort by each skill); faction quests on their faction's own paper.",
  "The threats: in v5 a threat is a full quest card (foes, pay, odds) plus its deadline and the consequence printed on it (a raid takes twice its pay; an escape loses the runaway). Rounds 4 and 5 had cut their facts by my mistake; they now carry everything the others do.",
  "Checks: every label right on all three, no placeholders, no crosses, everyone adult, faces square."],
 "ask": [
  "The faction papers: right idea? Which factions next (the elves, the wolfkin and the isles are drawn here)?",
  "The selector: is the sort menu (every skill as an icon) and the icon filters what you meant?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
