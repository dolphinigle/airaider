"""Validate the additive role change, preserved routes/source and existing full master."""
import importlib.util
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
s = importlib.util.spec_from_file_location('music', ROOT / 'v6/tools/music/prepare.py')
m = importlib.util.module_from_spec(s)
s.loader.exec_module(m)
x = m.load_catalog()
before = json.loads(subprocess.check_output(['git', 'show', 'd9730f3b9:v6/apps/game/music/library.json'], cwd=ROOT))
assert before['routes'] == x['routes']
assert before['victory'] == x['victory']
assert before['credits'] == x['credits']
assert [t for t in before['hold'] if t['id'] != 'moorland'] == [t for t in x['hold'] if t['id'] != 'peritune-complete-minstrel']
for q in before['quest']:
    for role in ['exploration', 'battle']:
        if q[role]['id'] == 'peritune-complete-minstrel':
            q[role]['seasons'] = ['autumn']
assert before['quest'] == x['quest']
tracks = list(m.all_tracks(x))
assert not any(t['id'] == 'moorland' for t in tracks)
t = next(t for t in tracks if t['id'] == 'peritune-complete-minstrel')
source = m.CACHE / (t['id'] + '.mp3')
assert m.digest(source) == t['source_sha256']
master = m.AUDIO / (t['id'] + '.ogg')
result = {'sha256': m.digest(master), 'lufs_peak_duration': m.check_master(master),
          'recordings': len(tracks), 'hold': len(x['hold']), 'quest_scores': len(x['quest']),
          'seasons': {s: sum(s in t.get('seasons', []) for t in x['hold']) for s in m.SEASONS}}
(HERE / 'raw/master-check.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result))
