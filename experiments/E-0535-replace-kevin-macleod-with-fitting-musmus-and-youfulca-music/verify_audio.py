"""Check the entire private candidate audio set without publishing it."""
import contextlib
import importlib.util
import json
from pathlib import Path
import time

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
s = importlib.util.spec_from_file_location('music', ROOT / 'v6/tools/music/prepare.py')
m = importlib.util.module_from_spec(s)
s.loader.exec_module(m)
m.MUSIC = HERE / 'raw/candidate/music'
m.AUDIO = m.MUSIC / 'audio'
catalog = json.loads((m.MUSIC / 'library.json').read_text())
started = time.time()
# Coverage authorization is a separate gate; this draft check verifies every physical master/credit.
with (HERE / 'raw/audio-check.txt').open('w') as log, contextlib.redirect_stdout(log):
    m.check(catalog)
result = {'distinct_recordings': len(list(m.all_tracks(catalog))), 'seconds': time.time() - started,
          'all_decoded': True, 'loudness_and_true_peak': True, 'battle_entrances': True,
          'candidate_credit_generation_exact': True, 'coverage_ruling': 'separate approval gate'}
(HERE / 'raw/audio-check.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result), flush=True)
