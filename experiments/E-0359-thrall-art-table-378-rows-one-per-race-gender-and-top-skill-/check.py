# E-0359 code check for the thrall tables: python3 check.py [race-gender ...]   (default: all 18)
# The dealt fields (deal.json) must survive as dealt, per table (a whole bundle may move between two rows of one table);
# the merc-table rules that still apply to a thrall (E-0354 table-check.mjs: race looks, skin, body hair, bulge, adults,
# heights) are checked as there; the thrall rules (D-0861 to D-0865) on top. Similarity is loosened (designer 2026-11-16):
# no colour or cross-race family checks, only distinct names, keepsakes and job pieces within a table, and a thrall
# that must not be the merc on the same slot (D-0862).
import json, os, re, sys, glob, collections
here = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(here)
E54 = glob.glob(os.path.join(X, 'E-0354-*'))[0]
DEAL = json.load(open(os.path.join(here, 'deal.json')))
TABLES = sorted({i.split('/')[0] for i in DEAL})
want = sys.argv[1:] or TABLES
FIELDS = ['name', 'before', 'personality', 'expression', 'look', 'rags', 'restraints', 'keepsake', 'job_piece', 'colors', 'height_cm']
BODY_B = ['body', 'bulge', 'body_hair']
TEMP_B = ['archetype_family', 'temperament', 'weight', 'pieces', 'collar', 'persona_word', 'moved_from']
OTHER = ['heritage', 'skin', 'furry', 'rags_cut']
HEIGHT = {'northerner-man': [165, 190], 'northerner-woman': [155, 180], 'westerner-man': [165, 190], 'westerner-woman': [155, 180], 'easterner-man': [165, 190], 'easterner-woman': [155, 180], 'southerner-man': [165, 190], 'southerner-woman': [155, 180], 'elf-man': [165, 195], 'elf-woman': [160, 185], 'orc-man': [170, 200], 'orc-woman': [165, 190],
          'catkin-man': [165, 195], 'catkin-woman': [155, 180], 'wolfkin-man': [170, 198], 'wolfkin-woman': [155, 180], 'dragonkin-man': [170, 200], 'dragonkin-woman': [165, 185]}
HW = {'nordic': r'nordic|norse|viking', 'slavic': r'slavic|russian', 'european': r'european', 'roman': r'roman|greek|greco', 'japanese': r'japanese', 'chinese': r'chinese', 'korean': r'korean',
      'desert': r'desert', 'beach': r'island|polynesian', 'tribal': r'tribal', 'indian': r'indian', 'mediterranean': r'mediterranean'}
NAMEW = {'nordic': 'Nordic', 'slavic': 'Slavic', 'european': 'European', 'roman': 'Roman', 'japanese': 'Japanese', 'chinese': 'Chinese', 'korean': 'Korean', 'desert': 'Desert', 'beach': 'Island', 'tribal': 'Tribal', 'indian': 'Indian-style', 'mediterranean': 'Mediterranean'}
RACEW = {'elf': 'Elf', 'orc': 'Orc', 'catkin': 'Catkin', 'wolfkin': 'Wolfkin', 'dragonkin': 'Dragonkin'}
# D-0861: no fetish gear; the designer: "leather is a bit fetishy" (always hide), no gags, blindfolds, spiked or glossy collars, cages, brands
FETISH = r'\bleather'  # the designer: "leather is a bit fetishy" (write hide). SFW means no genitals showing (D-0907); harness, leash, stocks, scars are allowed (D-0913)
HARM = r'bleed|blood(y|ied)|(?<!chain )wound(?! (once )?round)|\bcuts? (on|across|in) (his|her)'  # blood and fresh wounds trip the image model's moderation (E-0354); healed scars are fine (D-0913)
TORN = r'\btorn\b|\bripped\b|\brip\b|shredded|slashed|\brent\b|tears? (open|at|across)|half-open|falling (off|open)'  # whole rags; tears belong to the hurt pose
YOUNG = r'petite|loli|child|\bteen|young girl|young boy|\bgirl\b|\bboy\b|\bkid\b|hatchling|schoolgirl|\bcute\b|giggl|\bpout|\bapprentice\b|\bwaif|\btiny\b|innocent eyes|\bsmall frame'
AROUSE = r'arous|pleasure|\bmoan|blush|flushed|panting|lewd|\bhorny|\bsexy|seductive|bedroom eyes|lick'
COVER = r'\b(hakama|kimono|robe|robes|skirt|kilt|long tunic|tunic reaching|smock|tabard|apron|sarong|hanfu|dhoti|lungi|shift)\b'
PIECE = {'manacles': r'manacle', 'rope': r'rope', 'hide cuffs': r'hide cuffs?', 'fetters': r'fetter', 'ball': r'\bball\b', 'block': r'wooden block', 'waist': r'chain wound|chain round|chain around'}
bad = 0; allnames = collections.Counter()
merc = {t: {r['key']: r for r in json.load(open(os.path.join(E54, 'table', t + '.json')))} for t in TABLES}

def words(s): return set(w for w in re.findall(r'[a-z]+', (s or '').lower()) if len(w) > 3)

for t in want:
    p = []; f = os.path.join(here, 'table', t + '.json')
    if not os.path.exists(f): print(t, 'MISSING'); bad += 1; continue
    try: rows = json.load(open(f))
    except Exception as e: print(t, 'BAD JSON', e); bad += 1; continue
    dealt = [r for i, r in DEAL.items() if i.startswith(t + '/')]
    ids = [r.get('id') for r in rows]
    if sorted(ids) != sorted(r['id'] for r in dealt): p.append(f'ids differ from the deal ({len(rows)} rows)')
    # dealt bundles: same multisets per table, a bundle moves whole
    for name, fs in [('body', BODY_B), ('temperament', TEMP_B), ('other', OTHER)]:
        key = lambda r: json.dumps([r.get(x) for x in fs], sort_keys=True)
        if name == 'other':
            for x in fs:
                if sorted(json.dumps(r.get(x)) for r in rows) != sorted(json.dumps(r.get(x)) for r in dealt): p.append(f'dealt field {x} changed')
        elif sorted(map(key, rows)) != sorted(map(key, dealt)): p.append(f'the {name} bundles differ from the deal (move a whole bundle, never one field)')
    for r in rows:
        k = r.get('key', '?'); d = DEAL.get(r.get('id'), {})
        for x in ['race', 'gender', 'key', 'skill', 'cls']:
            if r.get(x) != d.get(x): p.append(f'{k}: {x} changed')
        for x in FIELDS:
            if x not in r or r[x] in ('', None, []): p.append(f'{k}: no {x}')
        txt = ' '.join(str(r.get(x, '')) for x in ['name', 'before', 'personality', 'expression', 'look', 'body_note', 'rags', 'restraints', 'keepsake', 'job_piece'])
        for rx, why in [(FETISH, 'leather (write hide)'), (HARM, 'blood or a fresh wound (moderation blocks it)'),
                        (TORN, 'torn clothes (rags are worn and patched but whole; tears belong to the hurt pose)'), (YOUNG, 'youthful word (adults only)')]:
            m = re.search(rx, txt, re.I)
            if m: p.append(f'{k}: {why}: "{m.group(0)}"')
        if r.get('temperament') == 'Masochistic':
            m = re.search(AROUSE, txt, re.I)
            if m: p.append(f'{k}: Masochistic is glad of the work, never aroused: "{m.group(0)}"')
        # name: heritage or race word first, "thrall" last
        her = r.get('heritage'); first = NAMEW.get(her) if her else RACEW.get(r.get('race'))
        if first and not (r.get('name') or '').startswith(first + ' '): p.append(f'{k}: name should start with "{first} "')
        if not (r.get('name') or '').endswith(' thrall'): p.append(f'{k}: name should end with "thrall"')
        if re.search(r'\b(western|latin)\b', r.get('name') or '', re.I): p.append(f'{k}: never "Western" or "Latin" in a name (E-0354)')
        allnames[r.get('name')] += 1
        if her:
            if not re.search(HW[her], r.get('look') or '', re.I): p.append(f'{k}: look does not name the {her} look')
            if not re.search(r'\bskin\b', r.get('look') or '', re.I): p.append(f'{k}: look does not name the skin colour')
            if len((r.get('body_note') or '').split()) < 3: p.append(f'{k}: body_note should carry the skin on the bare body in a few words')
            if t.startswith('westerner') and re.search(r'\bolive\b', (r.get('look') or '') + (r.get('body_note') or ''), re.I): p.append(f'{k}: olive skin is Southern')
            if r.get('skin') and r['skin'] not in (r.get('look') or '') + (r.get('body_note') or ''): p.append(f'{k}: look or body_note should say the {r["skin"]} skin')
            if re.search(r'black[- ]skin|ebony skin', txt, re.I): p.append(f'{k}: skin is never black')
        hair = re.search(r'\b(chest|body|belly|arm|leg|forearm) hair|\bhairy\b|treasure trail|smooth-chested|hairless', ' '.join([r.get('look', ''), r.get('body_note', ''), r.get('rags', '')]), re.I)
        if t == 'northerner-man':
            if r.get('body_hair') != 'no' and not re.search(r'hair|trail|dusting', r.get('body_note') or '', re.I): p.append(f'{k}: body_hair {r.get("body_hair")} but body_note does not name it')
            if r.get('body_hair') == 'no' and hair: p.append(f'{k}: body_hair no but the row names body hair')
        elif her and hair: p.append(f'{k}: names body hair; outside the Northern men leave it to the drawer')
        if r.get('bulge') == 'large':
            m = re.search(COVER, r.get('rags') or '', re.I)
            if m: p.append(f'{k}: large bulge but the rags name a covering lower garment ("{m.group(0)}"): fitted trousers, breeches or a loincloth, nothing hanging over the front')
        if re.search(r'bulge|genital|package|full at the front', r.get('rags') or '', re.I): p.append(f'{k}: no bulge words in rags (the pose writer adds the fixed phrase)')
        hr = HEIGHT[t]
        if not (isinstance(r.get('height_cm'), int) and hr[0] <= r['height_cm'] <= hr[1]): p.append(f'{k}: height_cm {r.get("height_cm")} outside {hr}')
        if not (isinstance(r.get('colors'), list) and len(r['colors']) == 3 and all(isinstance(c, list) and len(c) == 2 and re.fullmatch(r'#[0-9a-fA-F]{6}', c[1]) for c in r['colors'])): p.append(f'{k}: colors must be three [name, "#rrggbb"]')
        # restraints follow the dealt weight, pieces and collar (D-0863, D-0865)
        rs = r.get('restraints') or ''; rags = r.get('rags') or ''
        if re.search(r'\bcollar\b|manacle|fetter|shackle|\bchains?\b|\bcuffs?\b|\brope(?! belt)\b(?<!with rope)', rags, re.I): p.append(f'{k}: restraint words in rags (they go in restraints)')
        w = r.get('weight'); col = r.get('collar')
        if w == 'none':
            if rs.strip().lower() not in ('none', ''): p.append(f'{k}: weight none: restraints must be "none"')
        else:
            for pc in r.get('pieces') or []:
                hit = [n for n, rx in PIECE.items() if re.search(rx, pc, re.I)]
                if hit and not any(re.search(PIECE[n], rs, re.I) for n in hit): p.append(f'{k}: dealt piece missing from restraints: "{pc}"')
                if 'snapped' in pc and not re.search(r'snapped|broken', rs, re.I): p.append(f'{k}: dealt broken chain missing')
            if w == 'light' and re.search(r'\bchains?\b|\blinks?\b', rs, re.I): p.append(f'{k}: light restraints carry no chain')
            if isinstance(col, dict):
                if not re.search(r'\bcollar\b', rs, re.I): p.append(f'{k}: dealt collar missing')
                if not re.search(r'loose and low', rs, re.I) or not re.search(r'clear space at (his|her) throat', rs, re.I): p.append(f'{k}: the collar hangs "loose and low" on the collarbones "with clear space at his/her throat" (D-0863)')
                if col['material'] == 'hide' and not re.search(r'rawhide|hide', rs, re.I): p.append(f'{k}: hide collar should say rawhide')
                if col['front'] == 'plain' and not re.search(r'front smooth and plain all the way round', rs, re.I): p.append(f'{k}: a plain collar says "its front smooth and plain all the way round" (D-0865: the model adds rings)')
                if col['front'] == 'ring' and not re.search(r'\bring\b', rs, re.I): p.append(f'{k}: dealt front ring missing')
                if col['chain'] == 'broken' and not re.search(r'broken|snapped', rs, re.I): p.append(f'{k}: dealt broken collar chain missing')
                if col['chain'] == 'hanging' and not re.search(r'chain', rs, re.I): p.append(f'{k}: dealt collar chain missing')
            elif re.search(r'\bcollar\b', rs, re.I): p.append(f'{k}: a collar not in the deal')
            rs_n = re.sub(r'clear space at (his|her) throat|neck-and-wrist stock|locked round (his|her) neck through a wide hole|behind (his|her) neck', '', rs)  # D-0913: the yoke and the neck-and-wrist stock name the neck
            if re.search(r'\b(throat|neck)\b', rs_n, re.I) and not re.search(r'neck-to-ankle', rs): p.append(f'{k}: restraints name the throat or neck beyond the clear-space phrase')
        # D-0862: a new character, not the merc on the same slot
        # against every merc of the table, not only the one on this key (E-0359 women's critic: 25 copies of other slots' mercs)
        # distinctive words only: words in more than a fifth of the table's merc looks are the race's formula, not the person
        df = collections.Counter(w for m in merc[t].values() for w in words(m.get('look') or m.get('clothing')))
        common = {w for w, n in df.items() if n > len(merc[t]) / 5}
        a = words(r.get('look')) - common
        for mk, m in merc[t].items():
            b = words(m.get('look') or m.get('clothing')) - common
            if a and b and len(a & b) >= 5 and len(a & b) / len(a | b) > .4: p.append(f'{k}: look too close to the merc {mk} ({len(a & b)} shared words)')
            role = lambda n: set(n.lower().replace(' thrall', '').split()[1:])
            if role(r.get('name') or '') and role(r.get('name') or '') == role(m['name']): p.append(f'{k}: same role as the merc {mk} ("{m["name"]}")')
    for x in ['name', 'keepsake', 'job_piece', 'before']:
        c = collections.Counter((r.get(x) or '').lower() for r in rows)
        for v, n in c.items():
            if v and n > 1: p.append(f'{x} repeated in the table: "{v}"')
    print(t, f'{len(p)} problem(s)' if p else 'ok'); [print('  ' + x) for x in p]; bad += bool(p)
dup = [n for n, c in allnames.items() if n and c > 1]
if dup and not sys.argv[1:]: print('names repeated across tables:', dup); bad += 1
sys.exit(1 if bad else 0)
