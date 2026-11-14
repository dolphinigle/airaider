# E-0214: the urn's lid knob (relic) and the breastplate's shoulder tops (equipment) cross the sheet's 1/3 line by up to 14 px,
# so cut.py's fixed grid clipped their tops. Shift the sheet down by 24 px (magenta fill on top) and cut it again; take the bottom
# row's icons from that cut. Every icon in the bottom row ends above y 1000, so nothing is lost at the bottom.
#   python3 recut-shifted.py <sheet.png> <out dir> <names,...>   (writes the nine to <out dir>, take the bottom row)
import sys, subprocess, os
from PIL import Image
src, out, names = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert('RGB')
sh = Image.new('RGB', im.size, (255, 0, 255)); sh.paste(im.crop((0, 0, im.width, im.height - 24)), (0, 24))
tmp = os.path.join(out, '_shifted.png'); os.makedirs(out, exist_ok=True); sh.save(tmp)
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut.py'), tmp, out, names], check=True)
os.remove(tmp)
