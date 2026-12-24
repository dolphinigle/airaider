# Drawing prompts from the table, one sheet a kind and version, its four stars side by side beside the ruler. Lean on purpose (the designer: "no overspeccing, and keep the styles consistent but varied enough"; art.md section 2's four principles): SIZE, STYLE and BACK are the same words on every sheet, the subject is one short line a figure.
# python3 draw_prompts.py <set> Kind [Kind ...]  ->  prompts/<kind>-<version>.txt, jobs-<set>.txt
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); T = {t['kind']: t for t in json.load(open(H + '/table.json'))}; E = {e['id']: e for e in json.load(open(H + '/entries.json'))}
WHO = {'Plain': 'stranger', 'Melee': 'fighter', 'Ranged': 'archer', 'Magic': 'mage', 'Spirit': 'monk', 'Nature': 'gardener', 'Athletics': 'woodcutter', 'Cooking': 'cook', 'Crafting': 'carpenter', 'Tailoring': 'tailor', 'Mining': 'miner', 'Artistry': 'travelling musician', 'Negotiation': 'merchant', 'Leadership': 'commander', 'Intimidation': 'brute', 'Lore': 'scholar', 'Smithing': 'smith', 'Roguery': 'thief', 'Animal Handling': 'herder', 'Doctor': 'doctor', 'Alchemy': 'alchemist', 'Survival': 'wanderer', 'Northern human': 'northerner', 'Western human': 'knightly westerner', 'Eastern human': 'traveller from the far east', 'Southern human': 'desert traveller', 'Wolfkin': 'wolf person', 'Catfolk': 'cat person', 'Elf': 'elf', 'Dragonkin': 'dragon person', 'Orc': 'orc'}
KEEP = "The attached picture shows one hidden stranger at the left of a wide sheet. Give the same sheet back, 16:9 landscape, with that figure unchanged, and beside it four more in the same drawing style and at the same scale, evenly spaced"
HID = "Each is a grown adult of the same sturdy build, wholly hidden: the hood as large as the stranger's, its opening dark and empty, no face, hair, skin or hand, nothing that tells a man from a woman."
RANK = "From left to right they rise in rank, from poor to legendary, plain at first glance: the stuff and the work grow richer, never the size."
STYLE = "Style: a few big calm shapes, solid near-black outlines, thickest round the outer silhouette, simple cel shading, muted natural colours. Real, worn and serious, no clutter."
BACK = "Background: solid uniform vivid magenta #FF00FF everywhere, free between the figures, no shadow on the ground, no letters. No magenta on any thing."
HEM = "a narrow band of flat vivid blue #0050FF, a blue used nowhere else"
def lines(k, v, f): return '\n'.join(f"{i}. {f(E[f'{slug(k)}-{n}-{v}'])}." for i, n in enumerate((2, 3, 4, 5), 1))
def slug(k): return k.lower().replace(' ', '-')
def up(x): return x[0].upper() + x[1:]
def worn(e): return up(e['cloak']) + (f"; on the back {e['back']}" if e['back'] else '')
def make(k):
    t = T[k]; w = WHO[k]; a, b, c, d = t['standing'], t['sitting'], t['cage'], t['bound']; s = slug(k); P = {}
    P['standing'] = ('stranger', f"{KEEP}: hidden strangers too, each a {w} in a closed cloak that reaches the ground, standing.\n{RANK}\n{lines(k, 'standing', worn)}\nThe hood on all four: {a['hood']}. {HID} Every crown is as high as the stranger's. Along each hem runs {HEM}.")
    P['sitting'] = ('stranger', f"{KEEP}: hidden strangers too, each a {w} in a closed cloak. All four are sitting down, {b['pose']}. The bent knees show clearly through the cloth.\n{RANK}\n{lines(k, 'sitting', worn)}\nThe hood on all four: {b['hood']}. {HID} Only {b['hint']} shows at the hem. Heads and shoulders are exactly as large as the standing stranger's, so each crown comes to about three quarters of the standing height. Along each hem runs {HEM}.")
    P['caged'] = ('cages', f"{KEEP}: four captives, each in a cage of its own. The grey boxes only mark the place and size of each cage; draw a cage over each, filling it, and leave no grey.\n{RANK}\n{lines(k, 'caged', lambda e: up(e['cage']) + (', ' + e['cloth'] if e['cloth'] else ''))}\nOn each, the cloth covers the roof and the upper third of the front in uneven folds; below it the cage is open to view. Inside is deep brown-black shadow, and in it the captive, only a large black silhouette with a thin dim rim of light: a grown adult who {c['shape']}, wholly inside the bars. Along each cloth's lower edge runs {HEM}.")
    P['tied'] = (f'pics/{s}-standing', f"The attached picture shows a sheet of hidden strangers. Give the same sheet back, 16:9 landscape: the first at the left unchanged, and the other four in the same places, at the same size, in exactly the same cloaks and hoods, now as captives tied up over the cloak. Nobody carries anything; what they had on the back is gone.\nEach is held in a different way, by bonds that are huge, heavy and exaggerated, the first thing one sees. From left to right after the first:\n{lines(k, 'tied', lambda e: up(e['bond']))}\nThose who kneel, sit or crouch are lower, at the same scale. The bonds go over the cloak, which hangs loose; head, shoulders and body stay clear to see. The hoods stay dark and empty: no face, hair, skin or hand. The narrow blue band stays along each hem.")
    return P
if __name__ == '__main__':
    os.makedirs(H + '/prompts', exist_ok=True); J = ([], [])
    for k in sys.argv[2:]:
        for v, (ref, p) in make(k).items():
            n = f'{slug(k)}-{v}'; open(f'{H}/prompts/{n}.txt', 'w').write('\n'.join((p, STYLE, BACK)) + '\n'); J[v == 'tied'].append(f'{n} raw/{ref if ref.startswith("pics/") else "refs/" + ref}.png\n'); print(n, len(p.split()), 'words')
    [open(f'{H}/jobs-{sys.argv[1]}-{i}.txt', 'w').writelines(x) for i, x in enumerate(J, 1)] # the tied ones second: they are drawn from the finished standing sheets
