"""Master the hash-verified private selection, retaining resumable per-file receipts."""
import hashlib
import importlib.util
import json
from pathlib import Path
import time

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('music', ROOT / 'v6/tools/music/prepare.py')
music = importlib.util.module_from_spec(spec)
spec.loader.exec_module(music)
rows = json.loads((HERE / 'selection.json').read_text())['tracks']
output = HERE / 'raw/new-masters'
output.mkdir(parents=True, exist_ok=True)
receipt = HERE / 'raw/masters.json'
completed = json.loads(receipt.read_text()) if receipt.exists() else {}
for index, row in enumerate(rows, 1):
    track = row['recording']
    path = output / (track['id'] + '.ogg')
    old = completed.get(track['id'])
    battle = row['role'].startswith('battle') or row['role'] == 'battle'
    target = music.target_loudness(track, battle)
    if old and old['recording'] == track and path.exists() and music.digest(path) == old['sha256']:
        music.validate_master(path, tuple(old['measured']), target, track.get('clip_seconds'))
        print(f'{index}/{len(rows)} retained {track["id"]}', flush=True)
        continue
    started = time.time()
    measured = music.master(track, music.CACHE, battle=battle, output=output)
    entry = track.get('entry_seconds', 0.0)
    if battle:
        # Preserve a strong musical entrance; inspect the authored loop start before moving it.
        music.check_battle_entry(path, entry)
    completed[track['id']] = {'recording': track, 'measured': list(measured),
        'target_lufs': target, 'sha256': music.digest(path), 'seconds': time.time() - started,
        'battle_entry_checked': battle, 'entry_seconds': entry if battle else None}
    receipt.write_text(json.dumps(completed, ensure_ascii=False, indent=2) + '\n')
    print(f'{index}/{len(rows)} {track["id"]}: {measured[0]:.1f} LUFS, {measured[1]:.1f} dBTP, {measured[2]:.2f}s', flush=True)
print(f'{len(rows)} new masters verified in private staging.', flush=True)
