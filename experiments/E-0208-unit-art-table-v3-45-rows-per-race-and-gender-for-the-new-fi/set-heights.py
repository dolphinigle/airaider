# E-0208 heights (designer, 2026-11-14: per-race ranges below; "pls set them attractively. for height no need to 'fill every quota'. just make
# sure it fits their bodytype/archetype"). python3 set-heights.py  -> writes height_cm into table/*.json (after `work`/`transform`).
# A row sits at a fraction of its race-gender range: the build sets the base (big builds high, lean and curvy mid), the persona nudges it
# (gentle giants, warlords, onee-san and commanders taller; sly rogues, tricksters, genki and dandere a little shorter, never at the very
# bottom), and a small stable per-row jitter keeps a table from repeating one number. Rounded to whole cm, clamped to the range.
import json, glob, os, hashlib
here = os.path.dirname(os.path.abspath(__file__))
RANGE = {('human', 'man'): (165, 190), ('human', 'woman'): (155, 180), ('elf', 'man'): (165, 195), ('elf', 'woman'): (160, 185),
         ('orc', 'man'): (170, 200), ('orc', 'woman'): (165, 190), ('catkin', 'man'): (165, 195), ('catkin', 'woman'): (155, 180),
         ('wolfkin', 'man'): (170, 198), ('wolfkin', 'woman'): (155, 180), ('dragonkin', 'man'): (170, 200), ('dragonkin', 'woman'): (165, 185)}
BODY = {'man': {'bara': 0.78, 'bear': 0.86, 'musclegut': 0.68, 'hunk': 0.62, 'lean': 0.42, 'slender': 0.44, 'mature': 0.56, 'athletic': 0.56},
        'woman': {'voluptuous': 0.42, 'curvy': 0.38, 'athletic': 0.62, 'slender': 0.55, 'thick': 0.52, 'mature': 0.48, 'hunk': 0.70, 'bara': 0.75}}
TALL = {'gentle giant': 0.14, 'sadistic villain': 0.08, 'stoic warrior': 0.06, 'wild barbarian': 0.06, 'loyal retainer': 0.05,
        'daddy': 0.05, 'hot-blooded hero': 0.04, 'golden himbo': 0.06, 'heartless sellsword': 0.04, 'strict disciplinarian': 0.06,
        'onee-san': 0.10, 'femme fatale': 0.08, 'kuudere': 0.05, 'ojou-sama': 0.05, 'sadist': 0.07, 'lusty': 0.04, 'aloof prince': 0.06,
        'gentleman': 0.04, 'divine entity': 0.08, 'holy saint': 0.03, 'zealot': 0.03, 'ancient sage': 0.02, 'mysterious': 0.03,
        'tough survivor': 0.04, 'bad boy': 0.03, 'cool guy': 0.04, 'narcissist': 0.03, 'idol / diva': 0.03, 'strict perfectionist': 0.02}
SHORT = {'sly rogue': -0.08, 'trickster': -0.08, 'genki': -0.08, 'dandere': -0.06, 'klutz': -0.06, 'tomboy': -0.03, 'airhead': -0.05,
         'innocent sweetheart': -0.06, 'sweetheart': -0.04, 'earnest rookie': -0.05, 'recluse': -0.05, 'genius scientist': -0.05,
         'hero otaku': -0.06, 'chuunibyou': -0.03, 'smug tease': -0.04, 'tsundere': -0.03, 'lazy / laid-back': -0.02, 'gyaru': -0.03,
         'foodie': -0.03, 'yandere': -0.03}
def jitter(key):  # stable in [-0.12, 0.12]
    return (int(hashlib.md5(key.encode()).hexdigest()[:6], 16) / 0xFFFFFF - 0.5) * 0.24
out = {}
for f in sorted(glob.glob(os.path.join(here, 'table', '*.json'))):
    t = os.path.basename(f)[:-5]; race, gender = t.split('-'); lo, hi = RANGE[(race, gender)]
    rows = json.load(open(f)); new = []
    for r in rows:
        fam = r['archetype_family']
        x = BODY[gender].get(r['body'], 0.55) + 1.6 * (TALL.get(fam, 0) + SHORT.get(fam, 0)) + jitter(t + r['key'])
        x = min(0.97, max(0.08, x))  # never the very bottom or top of the range
        cm = round(lo + x * (hi - lo))
        d = {}
        for k, v in r.items():
            if k == 'height_cm': continue
            d[k] = v
            if k == 'transform': d['height_cm'] = cm
        new.append(d); out.setdefault(t, []).append(cm)
    json.dump(new, open(f, 'w'), indent=2, ensure_ascii=False); open(f, 'a').write('\n')
for t, v in sorted(out.items()):
    print(f'{t:16} {min(v)}-{max(v)}  mean {sum(v)/len(v):.0f}  {sorted(v)}')
