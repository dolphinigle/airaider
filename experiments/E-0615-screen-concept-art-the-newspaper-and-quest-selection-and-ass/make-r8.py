# E-0615 round 8 (D-1103 pt 2021).
#   PFC  the paper for a week with no events: the centre holds one big unrelated story, brown text and a hand-drawn engraving; the left
#        column only filler; the merc's comment still ends the lead.
#   QC8  quest selection: every goods reward with its count; a captive or thrall reward as its face with its stars.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r7.py')).read())

PFC = fix('PFC', PFA2, [
    ("No story picture this week shows any figures; the attached sheet sets style only.", "This week nothing happened to the company: there are no events and no story pictures, only the paper's own filler; the attached sheet sets style only."),
    ("then this week's minor news in one column, each a 3:2 picture tile across the column's width with its title over it: \"Wolves Seen\": a misty forest edge at dusk, a few pairs of soft round glowing wolf eyes; \"Well Repaired\": a round stone well in a farmyard with a smooth new cone roof and no windlass. This is a quiet week: under them, in one row side by side, the column is filled out with decoration",
     "and under it, since there is no minor news this week, only decoration"),
])
import re
CENTRE = ("The centre column, from 27% to 73% of the width: a big unrelated story fills it, in the style of an old printed paper: its "
          "headline across the top in a large brown serif, \"Two-Headed Calf Born in Millbrook\"; under it a large hand-drawn ink engraving "
          "across most of the column's width, shaded with parallel lines only and no cross-hatching, of a farmyard with a calm calf with two "
          "heads standing in straw beside its mother cow, a grown farmer in his fifties leaning on a plain wooden fence of horizontal rails "
          "and scratching his head, a few grown villagers staring over the rails; then a few short lines of story in a brown serif: "
          "\"The calf is healthy and eats for two. The farmer has named both heads.\" Then, as every lead ends, a merc's comment: the small "
          "square face portrait of a merc, a grey-haired human quartermaster woman in her fifties with a lined, shrewd face, with a white "
          "speech bubble beside it: \"Twice the milk? No. Twice the trouble.\"")
PFC, n = re.subn(r"The centre column, from 27% to 73% of the width: the week's lead story.*?\"My knees knew it yesterday\.\"", CENTRE, PFC, flags=re.S)
assert n == 1, 'centre'

QC8 = fix('QC8', QC7, [
    ("its reward: a plain gold coin \"120\" and a small cloth sack;", "its reward: a plain gold coin \"120\", a small cloth sack of grain with \"20\", and a captive: the small square face of a grown bandit man in his forties with a stubbled jaw, two small gold five-pointed stars under it;"),
    ("reward: coin \"210\" and a purple gem;", "reward: coin \"210\" and a purple gem with \"1\";"),
    ("reward: coin \"340\", a bundle of grey furs, a small blue crystal shard;", "reward: coin \"340\", a bundle of grey furs with \"12\", a small blue crystal shard with \"2\";"),
    ("reward: coin \"320\" and a pile of logs all lying the same way;", "reward: coin \"320\" and a pile of logs all lying the same way with \"40\";"),
    ("reward: the small square face of the runaway, a grown man in his thirties with a shaved head, brought back;", "reward: the small square face of the runaway, a grown man in his thirties with a shaved head, brought back, one small gold five-pointed star under it;"),
])
QC8 = QC8.replace("Every skull is a bare skull with no bones under it.",
                  "Each reward is a small icon with its count beside it; a captive or thrall reward is its small square face with its stars under it. Every skull is a bare skull with no bones under it.")
assert "with its count beside it" in QC8

for k, v in dict(PFC=PFC, QC8=QC8).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
