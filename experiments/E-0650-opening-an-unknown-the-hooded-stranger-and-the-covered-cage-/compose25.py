# E-0650 round 25: one trade's standing cover at its four star versions: the accepted one is the 3 star, unchanged at the left as the ruler; then 1-2 star, 4 star, 5 star. Writes prompts/c25-*.txt, jobs25.txt (refs s22-*.png)
import os
H = os.path.dirname(os.path.abspath(__file__)); END = open(H + '/compose17.py').read().split('END = """')[1].split('"""')[0]
W = {'melee': ('fighter', "a poor hedge soldier: a short-haired hide cloak, thin, torn and roughly patched, a plain rusted iron cap's edge under the hood, one short, notched, rust-spotted sword in a rag-wrapped sheath",
  "a proven champion: thick dark oiled leather with a broad shoulder piece of overlapping steel plates, a polished steel helmet's edge under the hood, a fine greatsword with a wire-bound grip and an engraved guard",
  "a living legend: deep black-red leather edged with dark fur and gold stitching, great gilded steel shoulder plates bearing old battle marks, a crested gilded helmet's edge under the hood, a huge ancient greatsword with a golden winged guard and a faint ember glow along its edges"),
 'magic': ('mage', "a poor hedge wizard: a thin washed-out purple cloak, darned and too often mended, a plain drooping hood, a crooked stick with a bit of string for a staff",
  "a master mage: heavy midnight-purple velvet with silver moons and stars embroidered along the hood and shoulders, a silver clasp, a dark carved staff holding a clear violet crystal",
  "an archmage: deep purple and black brocade covered with fine golden constellations, a high stiff golden-edged collar round the hood, a tall golden staff whose floating violet crystal glows, a few small motes of light round it"),
 'cooking': ('cook', "a poor kitchen hand: a thin, stained, grey sackcloth cloak with frayed edges, a plain knotted rag over the hood, one small dented pan with a mended handle",
  "a lord's master cook: thick clean cream wool with a deep border of embroidered herbs, a fine dark-green scarf, a set of polished copper pans hanging in order from a leather harness",
  "a king's legendary cook: rich ivory brocade with golden wheat and vine embroidery, a wine-red velvet mantle over the shoulders with a golden chain of office, one great gleaming golden pan with an engraved rim"),
 'wolfkin': ('wolf person', "a lone stray: a thin, patchy, mud-brown hide with bald spots, a ragged hood with two wolf-ear shapes, one of them torn, a single small bone on a string",
  "a pack's champion: thick dark silver-tipped fur with a mantle of a second, paler pelt, a hood with two proud wolf-ear shapes, a heavy collar piece of carved bone and fangs over the cloak",
  "the great chieftain: a huge snow-white and black mane of fur over the shoulders, a hood with two tall wolf-ear shapes bearing golden rings, a broad breast chain of gold and great fangs over the cloak, a few painted golden marks on the hide")}
for f, (who, lo, hi, top) in W.items():
    open(f'{H}/prompts/c25-{f}.txt', 'w').write(f"""The attached picture shows one hidden stranger, a {who}, standing at the left of a wide empty sheet, as a game sprite. Give the same sheet back, 16:9 landscape, with that figure unchanged in its place and size, and in the empty space to its right three more hidden strangers of the same trade, standing side by side, evenly spaced, in the same drawing style and at the same scale: every crown at the same height, the same sturdy build, hood and dark face opening exactly as large. They are the same kind of person at other ranks, and at first glance anyone can put them in order, by the stuff, the wear, the shoulders and the thing on the back:
Second from the left, the lowest rank: {lo}.
Third: {hi}. Clearly above the attached one.
Fourth, at the right, the highest rank of all: {top}. The splendour is old, heavy and real, never gaudy or a costume.
The garment stays one closed cloak over everything; the richer ones are richer in stuff and work, with no clutter. The opening for the face stays dark and empty. Each has the narrow band of flat vivid blue #0050FF along the cloak's hem, as the first one has.""" + END)
open(H + '/jobs25.txt', 'w').write(''.join(f'c25-{f} raw/refs/s22-{f}.png\n' for f in W))
