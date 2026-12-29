"""Round 5: files by key, Haiku reads the places of the effects -> points5.json; looks at each drawing -> raw/look5.txt.  python3 points5.py"""
import json, re, shutil, sys; from concurrent.futures import ThreadPoolExecutor as T; from PIL import Image, ImageDraw
import epic, points as Q
ASK = {'sword': 'the flames round the blade (1 box, "blade", the blade from guard to anvil)', 'cauldron': 'the surface of the stew (1 box, "stew"); every fire under the cauldron or at a dragon\'s mouth (a box each, "fire")', 'tree': 'the crown of golden leaves (1 box, "crown"); the glowing green cracks of the trunk (1 box, "trunk")',
 'phoenix': 'the left wing (1 box, "wing"); the right wing (1 box, "wing"); the hanging tail (1 box, "tail")', 'ruby': 'the ruby (1 box, "ruby"); the brightest molten gold crack (1 box, "gold")', 'ship': 'every lit lantern on the ship (a small box each, "lantern"); the sails (1 box, "sails"); the gap between hull and stand (1 box, "gap")',
 'cloak': 'the cloak cloth, without collar and stand (1 box, "cloth")', 'stone': 'the red glowing stone (1 box, "stone"); every small bulb of colored liquid (a box each, "bulb")', 'fountain': 'each fall of water (a box each, "fall"); the surface of the lowest bowl (1 box, "pool"); the top where water comes out (1 box, "top")',
 'staff': 'the big violet crystal (1 box, "crystal"); the shaft with lightning round it (1 box, "shaft"); the glowing runes of the foot (1 box, "runes")', 'fox': 'the fan of blue fire tails (1 box, "tails"); the tips of the three highest tails (a small box each, "tip")', 'harp': 'the area of the colored strings (1 box, "strings")',
 'crown': 'the floating crown (1 box, "crown")', 'scales': 'the white star (1 box, "star"); the heap of gold coins (1 box, "gold")', 'diamond': 'the diamond (1 box, "diamond"); the shadow claws (1 box, "claws")', 'titan': 'the blazing sun (1 box, "sun")', 'axe': 'the left blade of the axe (1 box, "blade"); the right blade (1 box, "blade")',
 'bow': 'the shining tip of the arrow (1 box, "tip"); the whole arrow (1 box, "arrow")', 'antlers': 'the antlers, both together (1 box, "antlers")', 'skull': 'the fire in the left eye (1 box, "eye"); the fire in the right eye (1 box, "eye"); the fire in the mouth (1 box, "mouth")'}
def main():
    F = {}
    for n, ks in epic.SHEETS.items():
        for i, k in enumerate(ks): f = k if n != 'epic3' or i < 2 else k+'-2'; shutil.copy(f'raw/page/img/{n}-{i+1}.webp', f'raw/page5/img/{f}.webp'); F[f] = k
    shutil.copy('raw/page/img/glow-3.webp', 'raw/page5/img/globe.webp')
    def grid(f):
        shutil.copy(f'raw/page5/img/{f}.webp', f'raw/page/img/glow-{f}.webp'); p = Q.grid(f); return p
    def read(f):
        for _ in range(2):
            a = Q.read_haiku([grid(f)], f'A drawing of a decoration with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the drawing. Give the place of: {ASK[F[f]]}. Read the numbers carefully from the grid lines. Answer with JSON only: [{{"name":"..","x":centre x,"y":centre y,"w":width,"h":height}}], all in percent.', 'You read places on a grid exactly.')
            try: return f, json.loads(re.search(r'\[.*\]', a, re.S)[0])
            except Exception: pass
        return f, []
    def look(f):
        im = Image.open(f'raw/page5/img/{f}.webp').convert('RGBA'); b = Image.new('RGBA', im.size, '#8c8c8c'); b.alpha_composite(im); p = f'{Q.S}lk-{f}.png'; b.convert('RGB').resize((im.width*2, im.height*2), Image.LANCZOS).save(p)
        return f, Q.read_haiku([p], f'The painter was asked for: "{epic.L[F[f]][3]}" Two lines. 1: what is missing, wrong, cut off or broken (or "all there"). 2: marks from 1 to 10 for: true to the words, beautiful, epic. Write the three marks as t/b/e.', 'You judge game drawings strictly and shortly.')
    with T(8) as p: R = dict(p.map(read, F)); K = dict(p.map(look, F))
    json.dump(R, open('points5.json', 'w'), indent=0)
    open('raw/look5.txt', 'w').write('\n'.join(f'## {f}\n{a}' for f, a in K.items())); print(open('raw/look5.txt').read())
    for f, L in R.items(): print(f, [(q['name'], q['x'], q['y'], q['w'], q['h']) for q in L])
if __name__ == '__main__': main()
