# E-0615 round 7: the zero-context reader's fixes (make-r7.py runs this before writing).
PFA2 = fix('PFA2', PFA2, [
    ("small and plain, and its words are set in a small soft brown serif that stands back from the stories.", "small and plain, shaded with parallel lines only and no cross-hatching, and its words are set in a small soft brown serif that stands back from the stories."),
    ("This is a quiet week: under them the column is filled out with decoration", "This is a quiet week: under them, in one row side by side, the column is filled out with decoration"),
    ("and its title printed under it in dark ink, \"Bridge Toll Up Again\"", "and its title under it in the same small brown serif, \"Bridge Toll Up Again\""),
    ("and its title printed under it in dark ink, \"Giant Turnip Wins Fair\"", "and its title under it in the same small brown serif, \"Giant Turnip Wins Fair\""),
    ("the week's lead story, a small one:", "the week's lead story, a quiet one:"),
    ("the next four spring in fresh greens with blossom,", "the next four spring in fresh greens with five-petal blossom,"),
])
QC7 = fix('QC7', QC7, [
    ("a row with its seal and heart; then a row with its reward and its seats.", "one row with its seal and heart at the left and its reward and seats at the right."),
    ("(quest 7, its timer chip and name showing)", "(quest 7, its timer chip and the top of its window showing)"),
    ("purple; the threats red)", "purple; the threats' points and tags red)"),
    ("a single small leaf in each corner,", "a single small leaf in each corner, the vines never crossing,"),
    ("two hands in a handshake with a small grown figure", "two hands in a handshake seen side-on, both forearms level in one straight line, with a small grown figure"),
    ("frog-like swamp creatures with spears", "frog-like swamp creatures with spears held upright"),
])
QC7 = QC7.replace("straight-sided sand timer chip", "timer chip with a small candle burning down")
QC7 = QC7.replace("a timer chip \"", "a timer chip with a small candle burning down \"")
QC7 = QC7.replace("plain gold band crown with round-tipped points", "plain gold band crown with round-tipped points and no cross or orb on top").replace("plain gold band crown with round gems", "plain gold band crown with round gems and no cross or orb on top")
QC7 = QC7.replace("Panels float over the background, each a clean rounded card of warm cream parchment with a thin dark oak frame and a thin brass trim, a soft shadow under it.",
                  "Panels float over the background, each a clean rounded card of warm cream parchment with a thin dark oak frame and a thin brass trim, a soft shadow under it, except the quest posters, drawn as described above.")
