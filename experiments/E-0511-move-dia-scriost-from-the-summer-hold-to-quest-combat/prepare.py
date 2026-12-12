"""Stage the authorized role change without touching the live music files."""
import copy
import importlib.util
import json
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
module = importlib.util.spec_from_file_location('music', ROOT / 'v6/tools/music/prepare.py')
music = importlib.util.module_from_spec(module)
module.loader.exec_module(music)
raw = HERE / 'raw'
baseline = raw / "original-library.json"
library = json.loads(baseline.read_text()) if baseline.exists() else music.load_catalog()
if not baseline.exists():
    baseline.write_text(json.dumps(library, ensure_ascii=False, indent=2) + "\n")
old = copy.deepcopy(library)
dia = next(track for track in library['hold'] if track['title'] == 'Dia Scriost')
city = next(pair for pair in library['quest'] if pair['id'] == 'settlement-01')['exploration']
city['seasons'] = ['summer']
library['hold'] = [copy.deepcopy(city) if track['id'] == dia['id'] else track for track in library['hold']]
former_hold_id = dia['id']
dia.pop('seasons')
dia['id'] = 'quest-peritune-dia-scriost'
original_source = music.CACHE / (former_hold_id + '.mp3')
new_source = music.CACHE / (dia['id'] + '.mp3')
if not new_source.exists():
    shutil.copyfile(original_source, new_source)
dia['entry_seconds'] = 0.0
north = next(pair for pair in library['quest'] if pair['id'] == 'stronghold-04')
library['quest'].append({'id': 'stronghold-dia-scriost', 'terrain': 'stronghold',
                         'exploration': copy.deepcopy(north['exploration']), 'battle': dia})
library['routes']['stronghold/northern-jarldom'] = 'stronghold-dia-scriost'
music.validate_catalog(library)
music.AUDIO = raw.resolve() / 'audio'
measurements = music.master(dia, music.CACHE, battle=True)
entry = None
for candidate in (0, 2, 4, 8, 12, 16, 24, 32):
    try:
        music.check_battle_entry(music.AUDIO / (dia['id'] + '.ogg'), candidate)
        entry = candidate
        break
    except ValueError:
        pass
assert entry is not None, 'No measured battle entrance; hold the candidate'
dia['entry_seconds'] = entry
music.validate_catalog(library)
(raw / 'library.json').write_text(json.dumps(library, ensure_ascii=False, indent=2) + '\n')
(raw / 'CREDITS.txt').write_text(music.release_credits(library))
city_measurements = music.check_master(ROOT / 'v6/apps/game/music/audio' / (city['id'] + '.ogg'))
receipt = {'battle': dia, 'battleMeasurements': {'LUFS': measurements[0], 'dBTP': measurements[1], 'seconds': measurements[2]},
           'summerReplacement': city, 'replacementMeasurements': city_measurements,
           'oldRoutesChanged': [key for key in old['routes'] if old['routes'][key] != library['routes'][key]],
           'originalMasterHash': music.digest(raw / 'original-hold-master.ogg' if (raw / 'original-hold-master.ogg').exists() else ROOT / 'v6/apps/game/music/audio' / (former_hold_id + '.ogg')),
           'formerHoldId': former_hold_id,
           'battleMasterHash': music.digest(music.AUDIO / (dia['id'] + '.ogg'))}
(raw / 'measurements.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(receipt, ensure_ascii=False))
