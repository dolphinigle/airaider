"""Verify every candidate, reusing decoded measurements only for identical SHA-256 bytes."""
from collections import Counter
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
tracks = list(m.all_tracks(catalog))
assert (m.MUSIC / 'CREDITS.txt').read_text() == m.release_credits(catalog)
assert {p.stem for p in m.AUDIO.glob('*.ogg')} == {t['id'] for t in tracks}
previous_path = next((ROOT / 'experiments').glob('E-0489*')) / 'raw/audio-verification.json'
previous = {r['sha256']: r for r in json.loads(previous_path.read_text())}
new = json.loads((HERE / 'raw/masters.json').read_text())
battles = {pair['battle']['id'] for pair in catalog['quest']}
started = time.time()
results = []
with (HERE / 'raw/audio-check.txt').open('w') as log:
    for index, track in enumerate(tracks, 1):
        path = m.AUDIO / (track['id'] + '.ogg')
        digest = m.digest(path)
        receipt = new.get(track['id'])
        if receipt and receipt['sha256'] == digest and receipt['recording'] == track:
            measured = tuple(receipt['measured'])
            origin = 'E-0535 full master decode; identical SHA-256'
        elif digest in previous:
            receipt = previous[digest]
            measured = receipt['lufs'], receipt['peak_dbtp'], receipt['duration']
            origin = 'E-0489 full verification; identical SHA-256'
        else:
            measured = m.levels(path, verify_format=True)
            origin = 'fresh full decode'
        m.validate_master(path, measured, m.target_loudness(track, track['id'] in battles), track.get('clip_seconds'))
        assert 0 <= track.get('entry_seconds', 0) < measured[2] - 1
        if track['id'] in battles:
            # New battle entrances were measured from these exact master bytes. Existing entrances are rechecked.
            receipt = new.get(track['id'])
            if not (receipt and receipt['sha256'] == digest and receipt['battle_entry_checked']
                    and receipt['entry_seconds'] == track.get('entry_seconds', 0.0)):
                m.check_battle_entry(path, track.get('entry_seconds', 0.0))
        results.append({'id':track['id'], 'sha256':digest, 'measured':list(measured), 'verification':origin,
                        'battle_entry_checked':track['id'] in battles})
        log.write(f'{index}/{len(tracks)} {track["id"]}: {origin}\n');log.flush()
        if index % 100 == 0:print(f'{index}/{len(tracks)} verified',flush=True)
assert len({r['sha256'] for r in results}) == len(results)
(HERE / 'raw/audio-verification.json').write_text(json.dumps(results,indent=2)+'\n')
result = {'distinct_recordings':len(tracks), 'seconds':time.time()-started,
          'all_master_bytes_verified':True, 'loudness_and_true_peak':True, 'battle_entrances':len(battles),
          'candidate_credit_generation_exact':True, 'measurements':dict(Counter(r['verification'] for r in results)),
          'coverage_ruling':'separate approval gate'}
(HERE / 'raw/audio-check.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result),flush=True)
