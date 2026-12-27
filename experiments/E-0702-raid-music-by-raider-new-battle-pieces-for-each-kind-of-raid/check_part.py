"""prepare.py check, one part of several (the whole takes minutes): python3 check_part.py K N. Part 0 also does the catalogue-wide checks."""
import importlib.util, sys
from pathlib import Path
H = Path(__file__).parent; spec = importlib.util.spec_from_file_location('prepare', H.parents[1] / 'v6/tools/music/prepare.py')
P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
k, n = int(sys.argv[1]), int(sys.argv[2]); c = P.load_catalog(); T = list(P.all_tracks(c)); bad = []
if k == 0:
    if (P.MUSIC / 'CREDITS.txt').read_text() != P.release_credits(c): bad.append('CREDITS.txt')
    d = {t['id'] + '.ogg' for t in T} ^ {p.name for p in P.AUDIO.glob('*.ogg')}
    if d: bad.append(f'files {d}')
B = {q['battle']['id'] for q in c['quest']} | {t['id'] for t in c['raid'].values()}
for t in T[k::n]:
    try:
        f = P.AUDIO / (t['id'] + '.ogg'); _, _, s = P.check_master(f, P.target_loudness(t, t['id'] in B), t.get('clip_seconds'))
        assert 0 <= t.get('entry_seconds', 0) < s - 1, 'entry outside'
        if t['id'] in B: P.check_battle_entry(f, t.get('entry_seconds', 0))
    except Exception as e: bad.append(f'{t["id"]}: {e}'[:200])
print(f'part {k}/{n}: {len(T[k::n])} of {len(T)} recordings, {len(bad)} faults', *bad, sep='\n', flush=True)
