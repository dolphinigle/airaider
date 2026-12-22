# E-0615 round 7: the page tab (Quest concept art page): the quiet week fixed, the board with pins and check badges.
import json, sys
from PIL import Image
E15, PG = sys.argv[1], sys.argv[2]
for s, f in {'PFA2': 'paper-quiet', 'QC7': 'board'}.items():
    im = Image.open(f'{E15}/raw/pics/{s}.png').convert('RGB'); im.save(f'{PG}/raw/page/img/screens-7/{f}.jpg', quality=88); im.save(f'{E15}/samples/{s}.jpg', quality=86)
pics = [
 ('paper-quiet', "The paper, a quiet week (fixed)", "The lead now ends with a merc's comment, as every lead does ('My knees knew it yesterday.'). The filler is all drawn the paper's way, small ink engravings: Boots Mended While You Wait and Bridge Toll Up Again in the left column, Hot Baths at the Goose and Giant Turnip Wins Fair in the right, their words in a small brown serif. Off: the brown came out darker than asked."),
 ('board', "Quest selection (pins and check badges)", "Round 6's papers, each notice held by a brass pin at its top again. No row labels: the rows are icons and numbers. Each check on a route carries a badge for the one thing it does: a figure with a star (a pass recruits someone; Robbers' Woods), a green heart (a pass heals; The Crypt), a cracked red heart (a fail injures the one who tries; Snow Wastes), an iron door (a fail ends the quest; Sunken Mill). The timers are a small candle burning down. Off: the key check on Robbers' Woods came out without its coin badge."),
]
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'screens-7']
r.append({"id": "screens-7", "name": "Screens, round 7: the quiet week fixed, check badges",
 "pics": [{"f": f, "t": t, "q": q} for f, t, q in pics],
 "brief": [
  "Your notes (pt 2017): every lead ends with a merc's comment; adverts in the paper's own drawing, their words brown and quieter; the pin back on every quest card; each check shows the one thing it does; no row labels.",
  "The company week paper and the assignment screen stand as in round 6.",
  "Checks: every label right, no crosses (the hourglass timers are now candles), everyone adult."],
 "ask": ["Are the paper, quest selection and assignment done?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
