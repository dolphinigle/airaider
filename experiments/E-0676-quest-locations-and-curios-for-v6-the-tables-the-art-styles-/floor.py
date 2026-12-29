"""E-0676: does the floor reach the bottom edge everywhere, so that nobody stands at a drop? (The designer: "the clocktower one has gap in front so its like the merc almost aflal over".) floor.py <room id ..>: three asks each on the lowest 30% with the feet's line drawn in; FAIL if two of them see a gap."""
from pic import PIC
import sys
from PIL import Image, ImageDraw
from concurrent.futures import ThreadPoolExecutor
from look import ask
Q = '''The lowest part of a background for a side-view game. Small heroes will stand with their feet on the magenta line, anywhere from the left edge to the right edge. Look at the strip BELOW the magenta line, down to the bottom edge of the picture. Is it the same solid floor or ground all the way down and from corner to corner? Or does the floor end there: a front edge or rim, a step, a drop, a dark gap, water, a rail, the thickness of a ledge or platform seen from the front? A pattern, planks, tiles, a carpet's border lying flat, grass or shade on the floor is still floor. Say in one short line what the strip shows. Last line: only SOLID or GAP.'''
def go(k):
    i = Image.open(PIC(f'raw/pics/{k}.png')).convert('RGBA'); b = Image.new('RGBA', i.size, (150, 190, 230, 255)); b.alpha_composite(i); w, h = b.size; ImageDraw.Draw(b).line((0, int(h * .92), w, int(h * .92)), fill=(255, 0, 255, 255), width=4); f = f'raw/play/check/{k}-floor.jpg'; b.crop((0, int(h * .7), w, h)).convert('RGB').save(f, quality=92)
    A = [ask(Q, f).strip() for _ in range(3)]; bad = [a for a in A if a.upper().rstrip('.* ').endswith('GAP')]; return f"{k}: {'FAIL' if len(bad) > 1 else 'ok'} ({len(bad)} of 3) {(bad or A)[0].splitlines()[0][:230]}"
if __name__ == '__main__':
    with ThreadPoolExecutor(8) as ex: print(*ex.map(go, sys.argv[1:]), sep='\n')
