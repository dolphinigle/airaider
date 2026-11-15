# E-0213 review gallery: python3 gallery.py <out dir>  ->  <out>/index.html and <out>/img/<race>-<gender>__<key>.jpg
# One card per merc: the newest splash and sheet side by side (runs in order full, redo1, redo2, sheet1, redo3, redo4, sheet2, redo5; later wins), what was
# redrawn tonight and why, the frame defects proposed for a re-roll (checks/sheet-redraws.json), and the checkers' notes.
import glob, html, json, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; os.makedirs(os.path.join(out, 'img'), exist_ok=True)
RUNS = ['full', 'redo1', 'redo2', 'sheet1', 'redo3', 'redo4', 'sheet2', 'redo5']
specs = {}
for f in sorted(glob.glob(os.path.join(here, 'specs', '*.json'))):
    t = os.path.basename(f)[:-5]
    for k, v in json.load(open(f)).items():
        if not k.startswith('_'): specs[f'{t}/{k}'] = v
# 2026-11-15: the work-pose redo and the wolf greatsword were picked per merc, not newest-wins: PICK maps id -> the run the game was cut from.
PICK = {}
def ids(f): return [l.strip() for l in open(os.path.join(here, f)) if l.strip()]
for run, f in (('ath1', 'ath1-pass-ids.txt'), ('work1', 'work1-cut-ids.txt'), ('work2', 'work2-cut-ids.txt'), ('work1', 'work1-late-cut-ids.txt')):
    for id in ids(f): PICK[id] = run
PICK['wolfkin-man/two-handed-heavy'] = 'wolf4'
KEPT = set(ids('work-orig-kept-ids.txt'))
FS = json.load(open(os.path.join(here, 'work-redo', 'final-state.json')))
def newest(fid, kind):
    p = None
    for r in RUNS:
        q = os.path.join(here, 'raw', r, f'{fid}-{kind}.png')
        if os.path.exists(q): p = (r, q)
    r = PICK.get(fid.replace('__', '/'))
    if r and (kind == 'sheet' or r == 'wolf4'): p = (r, os.path.join(here, 'raw', r, f'{fid}-{kind}.png'))
    return p
notes = {}
def add(id, kind, text):
    notes.setdefault(id, []).append((kind, text if isinstance(text, str) else text.get('what') or json.dumps(text)))
for f in glob.glob(os.path.join(here, 'checks', '*.json')):
    base = os.path.basename(f)[:-5]
    if base == 'sheet-redraws': continue
    d = json.load(open(f)); t = base.rsplit('-', 1)[0] if base.endswith(('-splash', '-sheet')) else None
    for sect, kind in (('note', 'note'),):
        for k, v in d.get(sect, {}).items():
            id = k if '/' in k else f'{t}/{k}'
            add(id, 'note', f"{'splash' if base.endswith('splash') else 'sheet'}: {v if isinstance(v, str) else v.get('what', v)}")
sr = json.load(open(os.path.join(here, 'checks', 'sheet-redraws.json')))
for id, v in sr['frame_proposed'].items(): add(id, 'reroll', v)
redrawn = {}
for fx in ['fixes-redraw1.json', 'fixes-redraw2.json', 'fixes-sheet1.json', 'fixes-sheet2.json', 'fixes-sheet3.json', 'fixes-sheet4.json']:
    for f in json.load(open(os.path.join(here, 'variety', fx))): redrawn.setdefault(f['id'], f['why'].split(':', 1)[-1].strip())
for id in sr['sfw_redrawn_tonight']: redrawn.setdefault(id, 'sheet redrawn for a safe-for-work slip (hurt box, rest or show-through)')
cards = []
for id, sp in specs.items():
    fid = id.replace('/', '__'); s, h = newest(fid, 'splash'), newest(fid, 'sheet')
    if not (s and h): continue
    jp = os.path.join(out, 'img', fid + '.jpg')
    if not os.path.exists(jp) or os.path.getmtime(jp) < max(os.path.getmtime(s[1]), os.path.getmtime(h[1])):
        a = Image.open(s[1]).convert('RGB').resize((420, 420), Image.LANCZOS); b = Image.open(h[1]).convert('RGB').resize((525, 420), Image.LANCZOS)
        c = Image.new('RGB', (950, 420), (24, 24, 28)); c.paste(a, (0, 0)); c.paste(b, (425, 0)); c.save(jp, quality=82, optimize=True)
    t, k = id.split('/')
    nt = notes.get(id, [])
    if id in PICK:  # a new sheet: the old sheet's re-roll and notes no longer apply
        nt = [x for x in nt if x[0] == 'note' and x[1].startswith('splash') and PICK[id] != 'wolf4']
        redrawn[id] = 'greatsword redone at high quality (splash and sheet)' if PICK[id] == 'wolf4' else f'work pose redone to show the trade\'s job (run {PICK[id]})'
        if id in FS['work2_cut_with_fault']: nt.append(('note', 'sheet (moderate fault): ' + FS['work2_cut_with_fault'][id]))
    elif id in KEPT:
        nt = nt + [('note', 'work pose: the redraws had a severe fault, so the original sheet stays: ' + FS['severe'].get(id, ''))]
    notes[id] = nt
    cards.append({'id': id, 't': t, 'k': k, 'name': sp['name'], 'cm': sp['height_cm'], 'img': f'img/{fid}.jpg', 'run': f"{s[0]}/{h[0]}",
                  'redrawn': redrawn.get(id), 'reroll': [x for kd, x in notes.get(id, []) if kd == 'reroll'], 'notes': [x for kd, x in notes.get(id, []) if kd == 'note']})
json.dump(cards, open(os.path.join(out, 'cards.json'), 'w'))
print(len(cards), 'cards;', sum(1 for c in cards if c['reroll']), 'with a proposed re-roll;', sum(1 for c in cards if c['redrawn']), 'redrawn')
