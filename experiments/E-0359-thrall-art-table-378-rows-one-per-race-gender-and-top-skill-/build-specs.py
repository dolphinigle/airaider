# E-0359: one thrall spec skeleton per table row, in E-0358's thrall-spec shape (prompt-final.mjs fields), for the pose writers.
#   python3 build-specs.py [race-gender ...]  ->  specs/<race>-<gender>.json   (never overwrites a spec a writer has filled: only missing ids are added)
import json, os, sys, glob
here = os.path.dirname(os.path.abspath(__file__))
tabs = sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(here, 'table', '*.json')))]
for t in tabs:
    rows = json.load(open(os.path.join(here, 'table', t + '.json')))
    out_f = os.path.join(here, 'specs', t + '.json')
    out = json.load(open(out_f)) if os.path.exists(out_f) else {}
    for r in rows:
        if r['key'] in out: continue
        rs = (r.get('restraints') or 'none').strip()
        out[r['key']] = {
            'race': r['race'], 'gender': r['gender'], 'furry': r['furry'] not in ('none', 'ears', 'horns'), 'height_cm': r['height_cm'],
            'skill': r['skill'], 'name': r['name'],
            'body': '', 'face': '',
            'details': r['keepsake'] + ', kept from ' + ('his' if r['gender'] == 'man' else 'her') + ' old life',
            'clothes': r['rags'] + ('; no restraints' if rs.lower() == 'none' else '; restraints: ' + rs),
            'gear': r['job_piece'], 'colors': [c[0] for c in r['colors']],
            'personality': r['personality'], 'expression': r['expression'],
            'persona': r.get('persona_word') or r['temperament'], 'temperament': r['temperament'], 'weight': r['weight'],
            'splash': '', 'faces': {'neutral': '', 'happy': '', 'serious': '', 'shocked': ''},
            'sheet': {'idle': '', 'windup': '', 'attack': '', 'hurt': '', 'victory': '', 'serious': '', 'leisure': '',
                      'rest': {'pose': '', 'a': '', 'b': ''}, 'work': {'trade': r['skill'] if r['cls'] == 'Work' else '', 'pose': '', 'a': '', 'b': ''},
                      'walkA': '', 'walkB': ''},
            '_sheet': {k: r.get(k) for k in ['id', 'cls', 'heritage', 'skin', 'look', 'body_note', 'body_hair', 'body', 'bulge', 'furry', 'archetype_family', 'before', 'rags_cut', 'pieces', 'collar']},
        }
    json.dump(out, open(out_f, 'w'), indent=1, ensure_ascii=False)
    print(t, len(out), 'specs')
