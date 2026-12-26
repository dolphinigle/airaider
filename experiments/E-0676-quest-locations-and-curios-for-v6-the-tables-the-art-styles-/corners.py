"""E-0676: does anything stand where the squad walks? The strip from 84% to 96% of the height, both ends, for the named rooms."""
import sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor; from look import ask
def go(k):
    i = Image.open(f'raw/play/check/{k}.jpg'); w, h = i.size; a = i.crop((0, int(h * .66), w, h)); f = f'raw/play/check/{k}-low.jpg'; a.save(f, quality=90)
    return k + ': ' + ask('This is the lower third of a game background. Characters 400 pixels tall will stand with their feet on a line one quarter up from the bottom edge, anywhere from the left edge to the right edge. Which solid things (barrels, crates, rocks, bones, walls, large plants; NOT small flowers, grass, pebbles or petals) stand on or in front of that line? For each: what, and from which to which share of the width (0 to 100). If none, answer NONE. Two lines at most.', f).replace('\n', ' ')
with ThreadPoolExecutor(6) as ex: print(*ex.map(go, sys.argv[1:]), sep='\n')
