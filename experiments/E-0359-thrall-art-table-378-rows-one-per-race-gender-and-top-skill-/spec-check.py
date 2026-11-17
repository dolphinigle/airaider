# E-0359 thrall spec check: python3 spec-check.py [race-gender ...]   (default: every specs/*.json)
# Errors: a slot empty, the table's words lost from clothes, the bulge phrase wrong, restraints lost in a box, fettered leaps,
# a second figure, torn words outside hurt, fetish/harm/youth words, Masochistic aroused, human face/body lines without the people or skin.
# Warnings: pose length outside 12-40 words, a still splash, the same splash opening twice in a table.
import json, os, re, sys, glob, collections
here = os.path.dirname(os.path.abspath(__file__))
DEAL = json.load(open(os.path.join(here, 'deal.json')))
WORKS = sorted({r['skill'] for r in DEAL.values() if r['cls'] == 'Work'})
tabs = sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(here, 'specs', '*.json')))]
BULGE = 'whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape'
FETISH = r'\bleather'  # the designer: "leather is a bit fetishy" (write hide). SFW means no genitals showing (D-0907); harness, leash, stocks, scars are allowed (D-0913)
HARM = r'bleed|blood(y|ied)|(?<!chain )wound(?! (once )?round)|\bcuts? (on|across|in) (his|her)'  # blood and fresh wounds trip the image model's moderation (E-0354); healed scars are fine (D-0913)
TORN = r'\btorn\b|\bripped\b|\brips?\b|shredded|slashed|\btears?\b(?! (of|streaming|in her eyes|in his eyes))|burst open'
YOUNG = r'petite|loli|child|\bteen|young girl|young boy|\bgirl\b|\bboy\b|\bkid\b|schoolgirl|\bcute\b|giggl|\bpout|\bwaif|\btiny\b'
AROUSE = r'arous|pleasure|\bmoan|blush|flushed|panting|lewd|\bsexy|seductive|lick(ing)? (his|her) lips'
SECOND = r'\b(the foe|the enemy|enemies|opponent|attacker|a guard|the guard|guards|overseer|master|customer|patient|someone|another person|a child|the viewer\'s hand)\b'
SCENERY = r'\b(ledge|crate|crates|wall|doorway|table|bench|cart|wagon|tree|cliff|stairs|pillar)\b'
STILL = r'^(standing|stands)\b(?!.*\b(mid-|heav|swing|twist|lung|pull|strain|wrench|spin|turn|lean|step|stride|lift|haul|toss|fling|throw|stir|hurl|whirl|kick|crouch|dash|yank|tug|shake|thrust|leap|duck|stagger|sway)\w*)'
SLOTS = ['idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'walkA', 'walkB']
bad = 0
for t in tabs:
    f = os.path.join(here, 'specs', t + '.json'); E, W = [], []
    try: S = json.load(open(f))
    except Exception as e: print(t, 'BAD', e); bad += 1; continue
    table = {r['key']: r for r in json.load(open(os.path.join(here, 'table', t + '.json')))}
    opens = collections.Counter(); tongues = 0
    for k, sp in S.items():
        if k.startswith('_'): continue
        r = table.get(k); sh = sp.get('sheet', {}); m = sp.get('_sheet', {})
        if not r: E.append(f'{k}: no table row'); continue
        for x in ['body', 'face', 'splash']:
            if not (sp.get(x) or '').strip(): E.append(f'{k}: {x} empty')
        for x in ['neutral', 'happy', 'serious', 'shocked']:
            if not (sp.get('faces', {}).get(x) or '').strip(): E.append(f'{k}: faces.{x} empty')
        for x in SLOTS:
            if not (sh.get(x) or '').strip(): E.append(f'{k}: sheet.{x} empty')
        for x in ['pose', 'a', 'b']:
            if not (sh.get('rest', {}).get(x) or '').strip(): E.append(f'{k}: rest.{x} empty')
            if not (sh.get('work', {}).get(x) or '').strip(): E.append(f'{k}: work.{x} empty')
        tr = sh.get('work', {}).get('trade')
        if r['cls'] == 'Work' and tr != r['skill']: E.append(f'{k}: work.trade must be {r["skill"]}')
        if r['cls'] != 'Work' and tr not in WORKS: E.append(f'{k}: work.trade "{tr}" must be one of the 17 work skills')
        cl = sp.get('clothes') or ''
        if r['rags'] not in cl and r['rags'].rstrip('.') not in cl: W.append(f'{k}: the table rags were reworded in clothes (list it in the report)')
        rs = (r.get('restraints') or 'none').strip()
        if rs.lower() != 'none' and rs.rstrip('.') not in cl: E.append(f'{k}: the table restraints are not in clothes word for word')
        if rs.lower() == 'none' and 'no restraints' not in cl: E.append(f'{k}: clothes must end "; no restraints"')
        if r.get('bulge') == 'large':
            if BULGE not in cl: E.append(f'{k}: large bulge: clothes must carry the phrase word for word')
            if re.search(r'cross(ed|ing) (his )?legs|knee (raised|drawn up|lifted)|\bleap|\bjump|across (his|the) (hips|crotch|groin)|in front of (his )?(hips|crotch)', sp.get('splash') or '', re.I): E.append(f'{k}: large bulge: the splash hides the front')
        elif re.search(r'bulge|genital|package|full at the front', cl, re.I): E.append(f'{k}: bulge words on a {r.get("bulge", "woman")} row')
        txt_all = ' '.join([sp.get('splash', ''), *[sh.get(x, '') for x in SLOTS], *sh.get('rest', {}).values(), *[v for kk, v in sh.get('work', {}).items() if kk != 'trade'], *sp.get('faces', {}).values()])
        not_hurt = ' '.join([sp.get('splash', ''), *[sh.get(x, '') for x in SLOTS if x != 'hurt'], *sh.get('rest', {}).values(), *[v for kk, v in sh.get('work', {}).items() if kk != 'trade']])
        for rx, why, where in [(FETISH, 'fetish word', txt_all + ' ' + sp.get('body', '') + ' ' + sp.get('face', '')), (HARM, 'body harm', txt_all), (YOUNG, 'youthful word', txt_all + sp.get('body', '') + sp.get('face', '')),
                               (TORN, 'torn clothes outside hurt', not_hurt + ' ' + cl), (SECOND, 'a second figure by wording', txt_all), (SCENERY, 'scenery', sp.get('splash', ''))]:
            mm = re.search(rx, where, re.I)
            if mm: E.append(f'{k}: {why}: "{mm.group(0)}"')
        if r['temperament'] == 'Masochistic':
            mm = re.search(AROUSE, txt_all + sp.get('expression', ''), re.I)
            if mm: E.append(f'{k}: Masochistic, never aroused: "{mm.group(0)}"')
        tongues += len(re.findall(r'tongue', txt_all, re.I))
        # E-0354 image-check lessons (2026-11-17)
        mm = re.search(r'\b(letters?|lettering|lettered|written|inscri\w+|numbers?|numerals?|digits?|characters? (on|of)|calligraph\w*|words? (on|of)|label reading|reads? ")', txt_all + ' ' + cl + ' ' + sp.get('gear', '') + ' ' + sp.get('details', ''), re.I)
        if mm: E.append(f'{k}: writing on a prop draws legible text ("{mm.group(0)}"): tally strokes, a blank label, abstract strokes')
        if re.search(r'\b(cut|slash\w*|lanc\w*) (his|her|the) (palm|wrist|arm)|\bblood\b|\bbleed', txt_all, re.I): E.append(f'{k}: no blood or cuts (moderation blocked the blood mages)')
        if r.get('bulge') == 'large' and not re.search(r'snug|close-fitting|tight|fitted', cl, re.I): W.append(f'{k}: large bulge: write the lower garment snug or close-fitting (E-0354: "fitted" drew baggy)')
        if sp.get('gender') == 'woman' and not re.search(r'stay(s)? on and whole|stays? whole|whole over', sh.get('hurt', ''), re.I): W.append(f'{k}: hurt: say the breeches or shorts and the chest wrap stay on and whole')
        if r['race'] in ('catkin', 'wolfkin', 'dragonkin', 'elf', 'orc') and not re.search(r'ears?|tusks?|horns?|snout|muzzle|scales?|tail', sh.get('hurt', ''), re.I): W.append(f'{k}: hurt: name the race features (ears, tusks, horns, muzzle, tail) so the face stays non-human')
        # restraints in every box
        pcs = ' '.join(m.get('pieces') or [])
        wrists = re.search(r'manacles at the wrists joined|wrists bound|tied together|snapped|collar-to-wrists|wrist-stock|pillory|yoke|shoulder-loops|collar-high|bracers|\bbar\b|manacles-chained|hide-cuffs-tied', pcs)
        ankles = re.search(r'fetters', pcs)
        MAIN = {'harness-x': r'harness', 'harness-diag': r'strap|harness', 'harness-shoulder': r'harness', 'collar-to-wrists': r'chain', 'wrist-stock': r'stock', 'pillory': r'stock', 'torso-chain': r'chain', 'yoke': r'yoke', 'shoulder-loops': r'shoulder chain|shoulder loop|loops?', 'collar-high': r'chain', 'cross-chain': r'chain', 'rope-wrap': r'rope|coils?', 'bracers': r'bracer', 'bar': r'\bbar\b', 'hobble': r'hobble', 'trailing': r'trailing|broken chain|long chain', 'block': r'block', 'fetters-ball': r'\bball\b'}
        boxes = {x: sh.get(x, '') for x in ['idle', 'windup', 'attack', 'victory', 'serious', 'leisure', 'walkA', 'walkB']}
        boxes.update({'rest': ' '.join(sh.get('rest', {}).values()), 'work': ' '.join(v for kk, v in sh.get('work', {}).items() if kk != 'trade'), 'splash': sp.get('splash', '')})
        for b, s in boxes.items():
            if wrists and not re.search(r'chain|bound|rope|cuff|manacle|tied|links|stock|yoke|bracer|\bbar\b', s, re.I): E.append(f'{k}: {b}: the wrist restraint is not named (the hands move together in every box)')
            for pc, rx in MAIN.items():  # D-0913: the signature piece is named in every box (the model drops pieces when a thrall carries many)
                if pc in (m.get('pieces') or []) and not re.search(rx, s, re.I): E.append(f'{k}: {b}: the {pc} is not named')
            if ankles and b not in ('rest',) and re.search(r'\bleap|\bjump|high kick|wide lunge|legs spread wide|feet wide apart', s, re.I): E.append(f'{k}: {b}: fettered ankles cannot leap or spread wide')
        if ankles:
            for b in ['walkA', 'walkB']:
                if not re.search(r'ankle chain|fetter', sh.get(b, ''), re.I): E.append(f'{k}: {b}: the walk must carry the ankle chain')
        if re.search(r'ball on a chain', pcs) and not all(re.search(r'\bball\b', s, re.I) for b, s in boxes.items() if b != 'splash'): W.append(f'{k}: the iron ball is not named in every sheet box')
        if re.search(r'wooden block', pcs) and not all(re.search(r'block', s, re.I) for b, s in boxes.items() if b != 'splash'): W.append(f'{k}: the ankle block is not named in every sheet box')
        if re.search(r'collar', cl) and re.search(r'(grab|pull|tug|hold|clutch)\w* (at )?(the |his |her )?collar', txt_all, re.I): E.append(f'{k}: no pose handles the collar')
        # human races (pose-writer rules): the face opens with the people, the skin said in face and body
        if m.get('heritage'):
            if not re.match(r'an? [A-Z][\w-]*( [A-Z]?[\w-]+)? face', sp.get('face', '')): E.append(f'{k}: a human face opens "a <people> face:"')
            if 'skin' not in sp.get('face', '') or 'skin' not in sp.get('body', ''): E.append(f'{k}: the skin colour goes in both face and body')
        if 'mature' not in sp.get('face', ''): W.append(f'{k}: face without "mature"')
        if 'right' not in sh.get('attack', ''): E.append(f'{k}: the attack runs to the right')
        for x in SLOTS + ['splash']:
            s = sp.get('splash', '') if x == 'splash' else sh.get(x, '')
            n = len(s.split())
            if s and not (12 <= n <= 42): W.append(f'{k}: {x} has {n} words (15-30)')
        if re.search(STILL, sp.get('splash', ''), re.I): W.append(f'{k}: the splash reads still (designer: more dynamic)')
        opens[' '.join((sp.get('splash') or '').lower().split()[:3])] += 1
    for o, n in opens.items():
        if o and n > 2: W.append(f'{n} splashes open "{o} ..."')
    if tongues > 21: W.append(f'tongue in {tongues} lines (at most one pose per thrall)')
    print(t, f'{len(E)} error(s), {len(W)} warning(s)'); [print('  E ' + x) for x in E]; [print('  w ' + x) for x in W]
    bad += bool(E)
sys.exit(1 if bad else 0)
