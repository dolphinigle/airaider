# E-0354: spec skeletons for the pose writers, run once after the tables are final: python3 build-skeletons.py
# - the 8 human tables: one spec per table row (specs/<race>-<gender>.json), the table text copied as in E-0213's build-skeletons.py;
#   a row whose key and name match one of the 8 reviewed sample specs (sample-specs/) starts from that spec.
# - the 10 non-human tables: copied from E-0213's final specs, for the cross-race checks and the variety pass; only the rows in
#   redraw-bulge.json get `_bulge_redo` (D-0838: the clothes take the large phrase, the front is cleared, the splash keeps the front in view).
# Refuses to overwrite a specs file that is already there. Optional args: the human tables to build now (e.g. northerner-woman).
import json, glob, os, shutil, sys
only = sys.argv[1:]
here = os.path.dirname(os.path.abspath(__file__))
E13 = glob.glob(os.path.join(here, '..', 'E-0213-*', 'specs'))[0]
specs_dir = os.path.join(here, 'specs'); samp_dir = os.path.join(here, 'sample-specs')
if not os.path.isdir(samp_dir):  # the 8 sample specs (runs s1, s2) move aside so the full tables can take their file names
    os.makedirs(samp_dir)
    for f in glob.glob(os.path.join(specs_dir, '*.json')): shutil.move(f, os.path.join(samp_dir, os.path.basename(f)))
samples = {}
for f in glob.glob(os.path.join(samp_dir, '*.json')):
    for k, v in json.load(open(f)).items(): samples[(os.path.basename(f)[:-5], k)] = v
redo = json.load(open(os.path.join(here, 'redraw-bulge.json')))['redraw']
SHEET = ('skill', 'class', 'body', 'archetype_family', 'twist', 'clothing_family', 'clothing_subtype', 'furry', 'work',
         'heritage', 'skin', 'look', 'body_note', 'dress', 'bulge', 'body_hair')
for race in ['northerner', 'westerner', 'easterner', 'southerner']:
    for gender in ['man', 'woman']:
        t = f'{race}-{gender}'; out = os.path.join(specs_dir, t + '.json')
        if only and t not in only: continue
        if os.path.exists(out): print('exists, skipped', out); continue
        specs = {}
        for r in json.load(open(os.path.join(here, 'table', t + '.json'))):
            sheet = {k: r[k] for k in SHEET if k in r}
            s = samples.get((t, r['key']))
            if s and s['name'].lower() == r['name'].lower():
                sp = dict(s); sp['_sheet'] = sheet
                sp['_sample'] = 'E-0354 sample spec (runs s1/s2, reviewed by the designer): keep its poses, bring its text in line with the final table row and the current rules (bulge, body_note, body hair, people opener)'
            else:
                sp = {'_sheet': sheet, 'name': r['name'], 'race': race, 'gender': gender, 'skill': r['skill'], 'furry': False,
                      'body': '', 'face': '', 'details': '', 'clothes': r['clothing'], 'gear': r['gear'], 'colors': r['colors'],
                      'persona': '', 'personality': r['personality'], 'expression': r['expression'], 'height_cm': r['height_cm'], 'faces': {},
                      'poses': {'splash': '', 'idle': '', 'windup': '', 'attack': '', 'hurt': '', 'victory': '', 'serious': '', 'leisure': '',
                                'rest': {'pose': '', 'a': '', 'b': ''}, 'work': {'trade': r['work'], 'pose': '', 'a': '', 'b': ''}}}
                if r.get('transform'): sp['transform'] = r['transform']
            specs[r['key']] = sp
        json.dump(specs, open(out, 'w'), indent=1, ensure_ascii=False); print('wrote', out, len(specs))
for f in sorted(glob.glob(os.path.join(E13, '*.json'))):
    t = os.path.basename(f)[:-5]
    if t.startswith('human-'): continue
    out = os.path.join(specs_dir, t + '.json')
    if os.path.exists(out): print('exists, skipped', out); continue
    specs = json.load(open(f))
    if t in redo:
        rows = {r['key']: r for r in json.load(open(os.path.join(here, 'table', t + '.json')))}
        for k in redo[t]:
            specs[k]['_bulge_redo'] = 'D-0838: large bulge. Put the fixed phrase after the lower garment, clear anything hanging over the front, and keep the front in view in the splash; the sheet is redrawn from the new splash'
            specs[k].setdefault('_sheet', {})['bulge'] = rows[k]['bulge']
    json.dump(specs, open(out, 'w'), indent=1, ensure_ascii=False); print('copied', out, len(specs))
