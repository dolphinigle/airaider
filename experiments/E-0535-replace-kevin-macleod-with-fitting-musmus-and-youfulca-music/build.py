"""Assemble the selected soundtrack privately; --draft never publishes or changes the live catalog."""
import argparse
import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
RAW = HERE / 'raw'
BEFORE = Path.home() / 'airaider-data/music-replacement/library-before.json'
s = importlib.util.spec_from_file_location('music', ROOT / 'v6/tools/music/prepare.py')
m = importlib.util.module_from_spec(s)
s.loader.exec_module(m)
args = argparse.ArgumentParser()
args.add_argument('--draft', action='store_true')
a = args.parse_args()
read = lambda p: json.loads(p.read_text())
catalog = read(BEFORE)
original = copy.deepcopy(catalog)
old_tracks = {t['id']: copy.deepcopy(t) for t in m.all_tracks(catalog)}
selected = read(HERE / 'selection.json')['tracks']
new = {r['recording']['id']: copy.deepcopy(r['recording']) for r in selected}
assert len(new) == len(selected) == 50
removed = {i for i, t in old_tracks.items() if 'MacLeod' in t['artist']}
assert len(removed) == 122
catalog['hold'] = [t for t in catalog['hold'] if t['id'] not in removed]
# Retain both existing battle pieces; the chosen exploration masters already ship elsewhere.
replacements = {'sanctum-01': 'peritune-complete-holy-place', 'caves-undercity-02': 'peritune-complete-labyrinth'}
for pair in catalog['quest']:
    if pair['id'] in replacements:
        assert pair['exploration']['id'] in removed
        pair['exploration'] = copy.deepcopy(old_tracks[replacements[pair['id']]])
    assert pair['battle']['id'] not in removed
catalog['credits'].pop('Kevin MacLeod (incompetech.com)')
catalog['credits']['MusMus'] = {'label': 'フリーBGM・音楽素材MusMus / BGM:MusMus', 'url': 'https://musmus.main.jp/'}
catalog['credits']['YouFulca'] = {'label': '音楽：ユーフルカ / YouFulca', 'url': 'https://youfulca.com/'}
for row in selected:
    if row['role'] == 'base': catalog['hold'].append(copy.deepcopy(row['recording']))
# Add each approved existing exploration recording to one hold season, keeping canonical metadata identical.
reuse = read(HERE / 'base-reuse-plan.json')['recommended']
assert len(reuse) == 14
for row in reuse:
    track = copy.deepcopy(old_tracks[row['id']])
    assert track == row['recording'] and 'seasons' not in track
    track['seasons'] = [row['season']]
    for pair in catalog['quest']:
        for role in ('exploration', 'battle'):
            if pair[role]['id'] == track['id']:pair[role] = copy.deepcopy(track)
    catalog['hold'].append(track)
plan = read(HERE / 'quest-pair-plan.json')
assert hashlib.sha256(BEFORE.read_bytes()).hexdigest() == plan['catalog_snapshot_sha256']
by_id = {t['id']: t for t in m.all_tracks(catalog)} | new
changed_routes = []
for pair in plan['pairs']:
    assert catalog['routes'][pair['route']] == pair['previous_pair']
    score = {'id': pair['id'], 'terrain': pair['terrain'],
        'exploration': copy.deepcopy(by_id[pair['exploration_id']]),
        'battle': copy.deepcopy(by_id[pair['battle_id']])}
    catalog['quest'].append(score)
    catalog['routes'][pair['route']] = score['id']
    changed_routes.append({'site': pair['route'], 'from': pair['previous_pair'], 'to': score['id']})
tracks = list(m.all_tracks(catalog))
assert len(tracks) == 717 and not any('MacLeod' in t['artist'] for t in tracks)
assert set(new) <= {t['id'] for t in tracks}
assert len({t['id'] for t in catalog['hold']}) == 379
counts = {season: sum(t['seasons'] == [season] for t in catalog['hold']) for season in m.SEASONS}
assert sum(counts.values()) == len(catalog['hold'])
for track in tracks:m.recording_license(track, catalog['credits'][track['artist']])
# Keep accepted terrain defaults and every pre-existing score reachable.
terrains = {p['terrain'] for p in original['quest']}
assert all(catalog['routes'][t] == original['routes'][t] for t in terrains)
site_scores = {v for k, v in catalog['routes'].items() if '/' in k}
assert {p['id'] for p in catalog['quest']} == site_scores
assert len(changed_routes) == 19
candidate = RAW / 'candidate/music'
audio = candidate / 'audio'
audio.mkdir(parents=True, exist_ok=True)
expected = {t['id'] + '.ogg' for t in tracks}
for path in audio.glob('*.ogg'):
    if path.name not in expected:path.unlink()
for track in tracks:
    target = audio / (track['id'] + '.ogg')
    source = RAW / 'new-masters' / target.name if track['id'] in new else m.AUDIO / target.name
    source = source.resolve()
    if target.is_symlink() and target.resolve() != source:target.unlink()
    if not target.exists():target.symlink_to(source)
    assert target.exists(), source
for name in ['music_director.gd', 'music_director.tscn']:
    shutil.copyfile(m.MUSIC / name, candidate / name)
(candidate / 'library.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n')
(candidate / 'CREDITS.txt').write_text(m.release_credits(catalog))
summary = {'new_recordings': len(new), 'removed_recordings': len(removed), 'old_recordings': len(old_tracks),
    'final_recordings': len(tracks), 'base_count': len(catalog['hold']), 'base_seasons': counts,
    'new_base': sum(r['role'] == 'base' for r in selected), 'existing_exploration_reused_at_hold': len(reuse),
    'new_quest_pairs': len(plan['pairs']), 'old_quest_pairs': len(original['quest']), 'final_quest_pairs': len(catalog['quest']),
    'changed_named_site_routes': changed_routes, 'retained_terrain_defaults': sorted(terrains),
    'removed_ids': sorted(removed), 'new_ids': sorted(new),
    'scope': 'draft awaiting seasonal-minimum ruling' if a.draft else 'validated candidate'}
(RAW / 'candidate-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n')
if not a.draft:
    m.validate_catalog(catalog)
    for name in ('library.json', 'CREDITS.txt'):shutil.copyfile(candidate / name, m.MUSIC / name)
print(json.dumps({k:v for k,v in summary.items() if k not in ('changed_named_site_routes','removed_ids','new_ids')}, ensure_ascii=False, indent=2))
