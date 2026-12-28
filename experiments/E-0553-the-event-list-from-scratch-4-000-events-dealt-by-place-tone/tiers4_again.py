"""The second drawing of the tier-ups' pictures that failed: the walls' colour said on its own, without the stone or brick (it won every time over the colour), and a few story mends. python3 tiers4_again.py mend | out ID.. (moves the first try to raw/tiers/all/v1, writes the prompt again)"""
import glob, json, os, re, shutil, sys
WALL = {'n0005t3': 'sea green', 'n0026t3': 'navy blue', 'n0065t3': 'warm red', 'n0065t4': 'deep rose pink', 'n0069t4': 'claret red', 'n0110t4': 'calm blue', 'n0176t3': 'dark blue', 'n0199t3': 'dark yellow', 'n0254t2': 'mustard yellow', 'n0271t2': 'dark teal', 'n0271t3': 'storm blue', 'n0296t3': 'deep green', 'n0296t4': 'wine red', 'n0300t3': 'royal blue', 'n0300t4': 'burgundy red', 'n0313t3': 'dark plum purple', 'n0348t2': 'mustard yellow', 'n0373t3': 'dark green', 'n0373t4': 'cornflower blue', 'n0592t4': 'imperial purple', 'n0120t4': 'navy blue', 'n0245t3': 'wine red', 'n0245t4': 'midnight blue', 'n0249t3': 'deep blue', 'n0239t3': 'midnight blue', 'n0253t3': 'violet', 'n0314t4': 'royal blue', 'n0530t4': 'royal purple', 'n0287t4': 'turquoise', 'n0379t3': 'ink blue', 'n0138t2': 'pale lavender purple'}
WHO = {'n0043t3': {0: "the old white-bearded mage, sitting high on a broad green orc merc's shoulders, stretching for the top scroll, sixty"},
 'n0138t3': {1: 'the seamstress sewing up a torn pair of brown trousers, both trouser legs in plain sight, 38'},
 'n0069t2': {0: 'the clerk, glumly eating a bowl of cold, stiff porridge, thirty-three'},
 'n0379t2': {1: 'a captive standing bolt upright beside her desk, thirty-five'},
 'n0530t2': {1: 'the maid, a mature woman with a grown-up face, trying on the other sock, thirty-eight'},
 'n0254t4': {1: 'a merc, a mature woman with a grown-up face, bringing hot water, dry and dressed, eyeing the key, thirty-eight'},
 'n0530t4': {1: 'his friend in shirt and long trousers, pointing at the tapestry, twenty-nine'},
 'n0253t3': {1: 'the merc staring in dismay at a brown walnut on the anvil in front of him, crushed flat as a coin, bits of brown shell round it, 29'},
 'n0287t4': {0: 'the old countess, smiling politely, one hand behind her back dropping half a bun into the goldfish basin, 74'}}
def mend():
    for f in sorted(glob.glob('table/art/tu?.jsonl')):
        L = [json.loads(l) for l in open(f)]
        for r in L:
            i = r['id'][:-2]
            if i in WALL and 'from floor to ceiling' not in r['place']: r['place'] = re.sub(r'\ba (an? )?', r'a \1', re.sub(r'\b(white brick|grey stone|brown stone|blue rock and white brick) (?!(stable|quay|slipway|barn))', '', r['place'])) + f'. All the walls are painted plain {WALL[i]} from floor to ceiling, so the whole room is {WALL[i]}: no bare stone, no bare brick'
            for k, v in WHO.get(i, {}).items(): r['people'][k][0] = v
        open(f, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in L))
    print(len(set(WALL) | set(WHO)), 'to draw again:', *sorted(set(WALL) | set(WHO)))
def out(*I):
    import tiers4_plan as P
    B = 'raw/tiers/all/'; os.makedirs(B + 'v1', exist_ok=True); P.prompts(); P.table()
    for i in I:
        for d, x in (('pics', 'png'), ('look', 'txt')):
            if os.path.exists(f'{B}{d}/{i}-3.{x}') and not os.path.exists(f'{B}v1/{i}-3.{x}'): shutil.move(f'{B}{d}/{i}-3.{x}', f'{B}v1/{i}-3.{x}')
EARS = ('n0145t4', 'n0138t2', 'n0339t3', 'n0010t2', 'n0026t3', 'n0245t4', 'n0249t3')  # a head with one ear in two of three counts: both asked for in the prompt
def ears():
    for i in EARS:
        p = f'raw/tiers/all/prompts/{i}-3.txt'; t = open(p).read(); s = 'Every wolf, dog, fox, cat, tiger and dragon person, in front and behind, has both ears or both horns in plain sight, one on each side of the head.'
        if s not in t: open(p, 'w').write(t.replace('\n\nStyle:', '\n\n' + s + '\n\nStyle:', 1))
        assert s in open(p).read()
if __name__ == '__main__': mend() if sys.argv[1] == 'mend' else (out(*sys.argv[2:]), ears())
