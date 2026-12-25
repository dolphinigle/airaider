"""The demo of generic types (D-1103 point 2591): twelve relics, a type and a look each; the look goes to the icon's prompt, only type, effect and star to the in-game AI's stand-in (Haiku).
python3 demo.py prompts | text | page"""
import base64, io, json, os, random, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import style
# effect, star, type, what the effect does in play, the look
D = [('Cooking', 2, 'Cooking Pot', 'makes its holder a better cook', 'a plain round iron cooking pot with a lid and two ear handles, a dent in its side'),
 ('Cooking', 3, 'Spice Rack', 'makes its holder a better cook', 'a small carved wooden spice rack holding six corked jars of bright spices, a bundle of dried herbs tied to one side'),
 ('Cooking', 4, 'Enchanted Cooking Pot', 'makes its holder a better cook', 'a wide copper cooking pot on three clawed feet, a band of small stars and flames inlaid around it in bright blue, a thin curl of blue steam rising from it'),
 ('Cooking', 5, 'Golden Feast Platter', 'makes its holder a better cook', 'a great golden serving platter with two handles, seen a little from above, a whole roast boar with an apple in its mouth lying on it among grapes, its rim set with red gems'),
 ('Negotiation', 2, "Merchant's Scales", 'makes its holder a better negotiator', 'a pair of simple brass balance scales on a wooden foot, a few small weights in one pan'),
 ('Smithy', 3, "Smith's Bellows", 'makes its holder work better in the Smithy', 'a big pair of forge bellows, dark oak boards with bronze studs, pleated brown hide sides and a bronze nozzle'),
 ('Melee', 4, 'Enchanted Greatsword', 'makes its holder a better melee fighter', 'a long two-handed greatsword set on the diagonal, a wide blade with a line of small bright blue flame signs down its middle, a winged silver guard and a dark wrapped grip'),
 ('Magic', 5, "Archmage's Staff", 'makes its holder a better mage', 'a tall staff set on the diagonal, twisted white wood bound with gold, its head a golden crescent holding a large violet crystal with small crystals floating around it'),
 ('Thrifty', 2, 'Patchwork Quilt', 'makes its holder use up fewer goods', 'a folded patchwork quilt of big cloth squares in dull red, blue and cream, bold cross stitches along every seam'),
 ('Morale', 3, 'Music Box', 'keeps its holder in good spirits', 'an open polished wooden music box with a little brass drum and comb inside and a small dancing bear on top, a brass crank at its side'),
 ('Squad leader', 4, 'War Banner', "makes the rest of its holder's squad hit harder", 'a tall red war banner on a spear-tipped pole, a gold roaring lion on the cloth, gold fringe and two long tassels'),
 ('Prodigy fighter', 5, 'Golden Pitchfork', 'makes a holder with no training in fighting hit much harder', 'a farmer\'s hay pitchfork set on the diagonal, a long straight round wooden shaft wound with gold leaves, four long thin curved golden tines, a wisp of straw still caught between them')]
T = json.load(open('../../v5/src/engine/data/pools/themes.json'))
def theme(d, r=random.Random): g = r(f'{d[2]}:{d[1]}'); return '; '.join(g.choice(T[k]) for k in ('what', 'who'))  # a loose theme, dealt as the game does (engine/text/story.ts)
def ask(d):
    p = f'''You write the relics of a fantasy game about a mercenary company. A relic is an old, special thing that a member of the company carries.

This relic is: {d[2]}. Its quality: {["", "", "a good everyday thing", "a fine thing", "a rare and magical thing", "a legend that people have heard of"][d[1]]}. It {d[3]}.

name: two to five words. It ends with what the thing is, "{d[2].split(' of ')[0].split()[-1]}", and the words before it come from its past: an owner's trade, a place, or what happened.
line: its past before the company found it, in one or two plain sentences of twelve to thirty words: who owned the thing or what happened with it, around this loose theme, in your own words: {theme(d)}. The thing is used for what it is really for. It makes sense at once and ends on a plain fact. Nobody is named.

The player sees its picture, so leave out its colour and what it is made of.
Answer with JSON only: {{"name": "...", "line": "..."}}'''
    r = subprocess.run(['claude', '-p', '--model', 'haiku', '--tools', '', '--no-session-persistence'], input=p, capture_output=True, text=True, timeout=100, cwd='/tmp', env={**os.environ, 'MAX_THINKING_TOKENS': '0'}).stdout; return json.loads(r[r.index('{'):r.rindex('}') + 1])
if sys.argv[1] == 'prompts':
    for k in range(3): open(f'prompts/st-demo-{k + 1}.txt', 'w').write(style.text('wood', [d[4] for d in D[k * 4:k * 4 + 4]]))
    open('prompts/st-demofix-1.txt', 'w').write(style.text('wood', [D[k][4] for k in (3, 11, 8, 5)]))  # redrawn: platter (was like a mirror frame), pitchfork (a trident), quilt (soft), bellows (a stray crystal beside it)
    open('jobs-demo.txt', 'w').write(''.join(f'st-demo-{k} 1536x1536\n' for k in (1, 2, 3)) + 'st-demofix-1 1536x1536\n')
if sys.argv[1] == 'text':
    with ThreadPoolExecutor(4) as ex: json.dump(list(ex.map(ask, D)), open('demo-text.json', 'w'), indent=1, ensure_ascii=False)
    for d, t in zip(D, json.load(open('demo-text.json'))): print(d[1], d[2], '|', t['name'], '|', t['line'])
if sys.argv[1] == 'page':
    from PIL import Image
    def uri(n): q = Image.open('raw/style/' + {3: 'demofix-0', 11: 'demofix-1', 8: 'demofix-2', 5: 'demofix-3'}.get(n, f'demo-{n}') + '.png').convert('RGBA'); q.thumbnail((480, 480), Image.LANCZOS); b = io.BytesIO(); q.save(b, 'webp', quality=90); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    json.dump([dict(effect=d[0], star=d[1], type=d[2], does=d[3], pic=uri(n), **t) for n, (d, t) in enumerate(zip(D, json.load(open('demo-text.json'))))], open('raw/page/demo.json', 'w'), ensure_ascii=False)
