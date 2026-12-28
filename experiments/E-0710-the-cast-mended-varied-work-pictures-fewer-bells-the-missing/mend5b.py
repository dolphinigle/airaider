"""Small words in the 48's sprite and work lines (more/), mended by hand."""
import glob
M = [('in both arms like a baby, smiling', 'in both arms, smiling'), ('cradles her glowing tattooed arm like a baby, whispering', 'cradles her glowing tattooed arm, whispering'),
     ('small sick drakeling', 'small sick old drake'), ("the small drakeling's", "the small old drake's"), ('She rides a big rocket steeply upward, both arms thrown high', 'She launches a big rocket steeply upward, both arms thrown high')]
for f in glob.glob('more/lines/*.json') + glob.glob('more/bigwork/work/*.json') + glob.glob('more/concept/*.json'):
    s = t = open(f).read()
    for a, b in M: t = t.replace(a, b)
    if s != t: open(f, 'w').write(t); print(f)
