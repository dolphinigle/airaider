"""Round 29: every tier 1 and tier 2 roof in the sprite style (the designer: "for the roof, use sprite style, not big and bold"), redrawn from its pretty picture <id>p -> <id>s; winter from that -> <id>sw.
python3 sproof.py summer|winter -> plans, prompts, raw/queue-s-summer.txt / raw/queue-s-winter.txt; then ./queue.sh <queue>; then cut: python3 pieces3.py crowns; python3 cut2.py roofs"""
import sys, os, json, bulk as B; from PIL import Image; H = B.H
STYLE = 'Style: '+json.load(open(H+'/../../v5/src/unitart/sprite-prompt.json'))['style']['rendering']+' No people. No text, letters or numbers anywhere.'   # the unit sprites' own words
IDS = [t+i for i in ('c-3', 'l-2', 's-1b', 'v-2', 'c-1', 'c-5') for t in ('t2-', '')]; ALL = IDS+[t+i for i in B.T1 for t in ('t2-', '') if t+i not in IDS and (i[:3] not in ('c-1', 'l-1', 'v-1') or i[-1] != 'b')]
def summer():
    for i in ALL:
        if i == 'c-5': continue   # accepted as drawn
        many = i.endswith('s-1b'); w = 'small castle of brown stone' if i[:2] == 't2' else 'log fort'; Image.open(f'{H}/raw/pics/{i}p.png').convert('RGB').save(f'{H}/raw/plan/{i}s.png')
        a = f'The attached picture shows three separate roofs of a {w} in a side-view game. Redraw them in the style named below: the same three roofs with everything on them, clean and crisp.\n\nEach roof keeps its shape, its parts and its places, its materials and its colours, its level foot and its two ends, and the three stay apart. They stay' if many else f'The attached picture is the roof of a {w} in a side-view game. Redraw it in the style named below: the same roof with everything on it, clean and crisp.\n\nThe roof keeps its shape, its parts and its places, its materials and its colours, its level foot and its two ends. It stays'
        b = ' pretty and richly decorative; the flowers and plants lie on the roof and stand in window boxes. '+('Each' if many else 'It')+' ends at the bottom with its level timber foot, and nothing hangs below that. All metal is plain dark iron.\n\nEverything around '+('the roofs' if many else 'the roof')+' is one flat, even magenta, #FF00FF; no shadow or glow falls on the magenta, and nothing is pink or purple.\n\nSeen exactly straight on, no perspective. '
        open(f'{H}/prompts/{i}s.txt', 'w').write(a+b+STYLE)
    open(H+'/raw/queue-s-summer.txt', 'w').write(''.join(f'{i}s {i}s\n' for i in ALL))
def winter():
    q = [i for i in ALL if os.path.exists(f'{H}/raw/pics/{i}s.png')]; print('not drawn yet', [i for i in ALL if i not in q])
    for i in q:
        B.cold(f'{i}sw', f'{H}/raw/pics/{i}s.png', 'three separate roofs' if i.endswith('s-1b') else 'the roof', ' and warm lit windows', ', about a third of the roof still shows through where the snow has slid off, and a few very short icicles sit along the eaves; nothing hangs lower than the level timber foot')
        f = f'{H}/prompts/{i}sw.txt'; s = open(f).read(); k = s.index('Style: '); open(f, 'w').write(s[:k]+STYLE)
    open(H+'/raw/queue-s-winter.txt', 'w').write(''.join(f'{i}sw {i}sw\n' for i in q))
if __name__ == '__main__': {'summer': summer, 'winter': winter}[sys.argv[1]](); print(len(ALL), 'pictures a season')
