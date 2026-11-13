# E-0213: one spec skeleton per E-0208 table row: specs/<race>-<gender>.json, an object key -> spec (SPEC_FIELDS of E-0206 prompt-final.mjs).
# The table's own text is copied (name, clothes, gear, transform, colors, personality, expression, height); the pose writer fills the rest
# (body phrase, face, details, persona word, posture, faces, poses) under E-0206 pose-writer-rules.md. "_sheet" carries the table's
# persona and build words for the writer and is not sent to the model. The 8 E-0211 trial rows start from their trial specs.
# Run once; it refuses to overwrite a written specs file.
import json, glob, os
here = os.path.dirname(os.path.abspath(__file__))
E08 = glob.glob(os.path.join(here, '..', 'E-0208-*', 'table'))[0]
trial = json.load(open(glob.glob(os.path.join(here, '..', 'E-0211-*', 'trial-specs.json'))[0]))
trial = {v['table']: v for k, v in trial.items() if not k.startswith('_')}
FUR = {'furry': True, 'scales': 'scales'}
os.makedirs(os.path.join(here, 'specs'), exist_ok=True)
for f in sorted(glob.glob(os.path.join(E08, '*.json'))):
    t = os.path.basename(f)[:-5]; race, gender = t.split('-'); out = os.path.join(here, 'specs', t + '.json')
    if os.path.exists(out): print('exists, skipped', out); continue
    specs = {}
    for r in json.load(open(f)):
        sheet = {k: r[k] for k in ('skill', 'class', 'body', 'archetype_family', 'twist', 'clothing_family', 'clothing_subtype', 'furry', 'work')}
        if f'{t}/{r["key"]}' in trial:
            sp = {k: v for k, v in trial[f'{t}/{r["key"]}'].items() if k != 'table'}
            sp['_sheet'] = sheet; sp['_trial'] = 'E-0211 trial spec: keep it, check it against the 2026-11-14 rules'
        else:
            sp = {'_sheet': sheet, 'name': r['name'], 'race': race, 'gender': gender, 'skill': r['skill'], 'furry': FUR.get(r['furry'], False),
                  'body': '', 'face': '', 'details': '', 'clothes': r['clothing'], 'gear': r['gear'], 'colors': r['colors'],
                  'persona': '', 'personality': r['personality'], 'expression': r['expression'], 'height_cm': r['height_cm'], 'faces': {},
                  'poses': {'splash': '', 'idle': '', 'windup': '', 'attack': '', 'hurt': '', 'victory': '', 'serious': '', 'leisure': '',
                            'rest': {'pose': '', 'a': '', 'b': ''}, 'work': {'trade': r['work'], 'pose': '', 'a': '', 'b': ''}}}
            if r.get('transform'): sp['transform'] = r['transform']
        specs[r['key']] = sp
    json.dump(specs, open(out, 'w'), indent=1, ensure_ascii=False); print('wrote', out, len(specs))
