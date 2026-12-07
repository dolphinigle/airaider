"""E-0471 on Haiku (D-1103 point 807): each new set beside the Armory's counterpart, as two labelled composites (E-0428 haiku.py grid),
   read by `claude -p --model haiku` run from the job's tmp folder (never ~/airaider/1). E-0430 check.py's questions plus a style and
   framing match against the Armory. Results in out-check.json.   python3 check.py [building|room-above|room-below|chibi ...]"""
import os, sys, json, glob, re, subprocess
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); EXP = os.path.dirname(H)
sys.path.insert(0, glob.glob(os.path.join(EXP, 'E-0428-*'))[0])
from haiku import grid
TMP = '/home/irvan/.claude/jobs/8f3b2ebd/tmp'; HOLD = '/home/irvan/airaider-assets/hold'; BLD = os.path.join(EXP, '..', 'v5', 'public', 'img', 'buildings')
NEW, OLD = 'tournamentgrounds', 'armory'
SETS = {  # name -> (files of a slug, labels, width, cols, room words)
    'building': (lambda s: [f'{BLD}/{s}-t{t}.jpg' for t in range(1, 5)], [f'T{t}' for t in range(1, 5)], 400, 2, 'a building seen from straight above, at four upgrade tiers, as tiles for a base grid'),
    'room-above': (lambda s: [f'{HOLD}/rooms/{s}-above-t{t}.webp' for t in range(1, 7)], [f'T{t}' for t in range(1, 7)], 560, 3, 'one game room, above ground, at six upgrade tiers, a 2D side-view stage the characters walk across'),
    'room-below': (lambda s: [f'{HOLD}/rooms/{s}-below-t{t}.webp' for t in range(1, 7)], [f'T{t}' for t in range(1, 7)], 560, 3, 'one game room, below ground, at six upgrade tiers, a 2D side-view stage the characters walk across'),
    'chibi': (lambda s: [f'{HOLD}/chibi/{s}-t{t}.webp' for t in range(1, 7)], [f'T{t}' for t in range(1, 7)], 300, 3, 'six square button icons of one game room at six upgrade tiers'),
}
Q = ('Read two images. {a} is the NEW set: {what}, for the "Tournament Grounds", an archery tournament hall where marksmen shoot bows at '
     'straw targets while the gentry watch from a stand (royal blue pennants and cushions). {b} is the OLD reference set from the same game, the '
     '"Armory", in the same art type. The yellow T labels are ours, not part of the art. Judge the NEW set. Answer with JSON only: '
     '{{"reads_as_archery_tournament": 0-10, "legible_at_game_size": 0-10, "same_art_style_as_reference": 0-10, '
     '"same_framing_and_view_as_reference": 0-10, "same_layout_every_tier": 0-10, "tiers_step_up_distinct": 0-10, '
     '"any_text_letters_or_numbers_in_art": true/false, "any_people_or_animals": true/false, "anything_broken_or_cut_badly": "short or none", '
     '"quality": 0-10, "notes": "short"}}')

def composite(name, slug, tag):
    files, labels, W, cols, _ = SETS[name]; out = os.path.join(TMP, f'e0471-{name}-{tag}.jpg')
    grid([Image.open(f) for f in files(slug)], labels, W=W, cols=cols).save(out, quality=88); return out

def read(name):
    a, b = composite(name, NEW, 'new'), composite(name, OLD, 'armory')
    prompt = Q.format(a=a, b=b, what=SETS[name][4])
    r = subprocess.run(['claude', '-p', '--model', 'haiku', '--allowedTools', 'Read', '--', prompt], cwd=TMP, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=600)
    m = re.search(r'\{.*\}', r.stdout, re.S)
    try: v = json.loads(m.group(0))
    except Exception: v = {'raw': r.stdout[-800:], 'err': r.stderr[-300:]}
    v['fail'] = ('quality' not in v) or v.get('quality', 0) < 6 or v.get('same_art_style_as_reference', 0) < 6 or v.get('reads_as_archery_tournament', 0) < 6 or bool(v.get('any_text_letters_or_numbers_in_art')) or bool(v.get('any_people_or_animals'))
    return v

OUT = os.path.join(H, 'out-check.json'); res = json.load(open(OUT)) if os.path.exists(OUT) else {}
for name in sys.argv[1:] or list(SETS):
    res[name] = read(name); json.dump(res, open(OUT, 'w'), indent=1)
    print(('FAIL ' if res[name]['fail'] else 'ok   ') + name, json.dumps(res[name]))
