# E-0615 round 7 (D-1103 pt 2017).
#   PFA2  the quiet week fixed: the lead story ends with a merc's comment; every advert drawn in the paper's own engraving style, its text
#         a soft brown that stands back (one advert moves to the right column to make room).
#   QC7   quest selection: round 6's papers, each held by a brass pin at its top again; each check on a route carries a badge for the one
#         thing it does (v5 quest/board.ts hazardText, checkStakeText); no row labels.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r6.py')).read())

FILLER = ("All the filler on this page, adverts and unrelated news alike, is drawn in the paper's own engraving style in dark ink, small "
          "and plain, and its words are set in a small soft brown serif that stands back from the stories.")
PFA2 = fix('PFA2', PFA, [
    ("No story this week shows any figures; the attached sheet sets style only.", "No story picture this week shows any figures; the attached sheet sets style only. " + FILLER),
    ("a boxed advertisement with a thin ink border, a tiny engraving-style picture of a pair of plain pull-on boots with no laces and \"Boots Mended While You Wait\"",
     "a boxed advertisement with a thin brown ink border, a tiny engraving of a pair of plain pull-on boots with no laces and \"Boots Mended While You Wait\""),
    ("Under the picture, one row: the story line \"The yard froze overnight. Winter is close.\" and one chip, a blue icicle with \"Cold Snap\". Under that, as filler, a row of two boxed advertisements side by side, each with a tiny engraving-style picture and a short line in bold sans-serif: a round wooden bathtub with steam curling up, \"Hot Baths at the Goose\"; a smooth wooden pail of eels, \"Fresh Eels Daily\".",
     "Under the picture, two rows: first the story line \"The yard froze overnight. Winter is close.\" and one chip, a blue icicle with \"Cold Snap\"; then, as every lead story ends, a merc's comment: the small square face portrait of a merc, a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, with a white speech bubble beside it: \"My knees knew it yesterday.\""),
    ("Then, filling the spare space, an unrelated news item,", "Then, filling the spare space, a boxed advertisement with a thin brown ink border, a tiny engraving of a round wooden bathtub with steam curling up and \"Hot Baths at the Goose\"; and an unrelated news item,"),
])

PIN = ("Every notice, whatever its paper, is also held at its top centre by one big round brass pushpin.")
BADGES = ("Each check stop on a route (a skill icon: a brass key, an open eye, a brown pawprint, two hands in a handshake) carries one small "
          "round badge at its corner for the one thing that check does, so it reads at a glance: a plain gold coin (a pass wins a prize), "
          "a green heart (a pass heals the squad), a cracked red heart (a fail injures the merc who tries), a closed iron door (a fail ends "
          "the quest), a clenched fist with a small green up arrow (a pass makes the next fight easier), a small grown figure with a gold "
          "star (a pass recruits someone). No row on a poster carries a label word naming the row; every row is icons "
          "and numbers only.")
QC7 = fix('QC7', QC6, [
    ("up at the corners. Each poster, top to bottom:", "up at the corners. " + PIN + " Each poster, top to bottom:") if "up at the corners. Each poster, top to bottom:" in QC6 else
    ("each corner held by one round-headed nail. Each poster, top to bottom:", "each corner held by one round-headed nail. " + PIN + " Each poster, top to bottom:"),
    ("a bandit's head, a brass key, a bandit's head, a small chest", "a bandit's head, a brass key with a gold coin badge, a bandit's head, two hands in a handshake with a small grown figure with a gold star badge, a small chest"),
    ("route: a skull, an open eye, a skull, a larger glowing skull, a chest", "route: a skull, an open eye with a green heart badge, a skull, a larger glowing skull, a chest"),
    ("a brown pawprint \"70%\", a lynx's head", "a brown pawprint with a cracked red heart badge \"70%\", a lynx's head"),
    ("route: a frog's head, a frog's head, a brown pawprint, a larger glowing frog's head, a chest", "route: a frog's head, a frog's head, a brown pawprint with a closed iron door badge, a larger glowing frog's head, a chest"),
    ("route: a brown pawprint, a bandit's head, a bandit's head;", "route: a brown pawprint with a clenched fist and small green up arrow badge, a bandit's head, a bandit's head;"),
])
QC7 = QC7.replace("Every skull is a bare skull with no bones under it.", BADGES + " Every skull is a bare skull with no bones under it.")
assert BADGES in QC7

exec(open(os.path.join(here, 'fix-r7.py')).read())
for k, v in dict(PFA2=PFA2, QC7=QC7).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
