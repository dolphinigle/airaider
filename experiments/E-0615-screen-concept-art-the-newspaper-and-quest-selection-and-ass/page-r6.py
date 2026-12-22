# E-0615 round 6: the page tab (Quest concept art page): two paper weeks, the board, assignment.
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
for s, f in {'PFA': 'paper-quiet', 'PFBf': 'paper-company', 'QC6': 'board', 'SQ6': 'squad'}.items():
    im = Image.open(f'{E15}/raw/pics/{s}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-6/{f}.jpg', quality=88); im.save(f'{E15}/samples/{s}.jpg', quality=86)
pics = [
 ('paper-quiet', "The paper, a quiet week", "A small lead (First Frost, one star, no cast) and two minor news in one column (Wolves Seen, Well Repaired). The rest of the page is filler: adverts (Boots Mended While You Wait, Hot Baths at the Goose, Fresh Eels Daily) and unrelated news (Bridge Toll Up Again, Giant Turnip Wins Fair)."),
 ('paper-company', "The paper, a week about the company", "The lead (Brawl in the Mess Hall, two stars) is about the company's people, so its cast stands on its picture as outlined sprites: the orc and the bearded man squared off, the thrall kitchen hand startled behind them. Its effects (stew lost, Mood down) and a merc's comment under it. The minor news in one column, each with its own cast (the lovers, the elf with her sling, the smith), more below. The page is full, so no adverts. The hall's ceiling braces and an overturned table crossed into X shapes and were fixed."),
 ('board', "Quest selection", "Each notice is its giver's own object: the company's cream notice with tacks, the Elven Woods' pale green vellum with a vine border and a leaf ribbon, the Wolfkin Tribes' hide hung from a branch with a bone fang and claw slashes, the Southern Isles' harbour bill with a teal wave border, Ember Lair's charred parchment with ember edges, the threats' torn red posters nailed up. The raid is laid out like every quest, with no 'If nobody goes'. Off: the Isles bill reads cream more than saffron."),
 ('squad', "Assignment", "Full-size quest tabs; past six the row scrolls right (the seventh is cut off under an arrow). The selector: icon filters, and one closed sort button showing what it sorts by (Survival); a click opens the choice. Off: the tabs again got only a coloured edge, not their faction's paper. The odds here (64%) differ from the board's (58%) by design: the board's is for a default squad, this one for the squad picked."),
]
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-6']
r.append({"id": "screens-6", "name": "Screens, round 6: two paper weeks, freer notices, the sort button",
 "pics": [{"f": f, "t": t, "q": q} for f, t, q in pics],
 "brief": [
  "Your notes (pt 2014): news in one column; two paper weeks, one quiet and padded with adverts, one about the company with its sprites; freer faction papers; threats like every quest; one sort button; quest tabs full size, scrolling right past six.",
  "Checks: every label right on all four, no placeholders, no crosses (the mess hall's beams and table fixed), everyone adult, faces square."],
 "ask": ["Anything left before these three screens count as done?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
