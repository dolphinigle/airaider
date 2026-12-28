"""Master the raid rows into raw/masters (outside the live game), three at a time: python3 stage.py [raiders, or ids of fort pieces]"""
import concurrent.futures as cf, importlib.util, json, shutil, sys
from pathlib import Path
H = Path(__file__).parent; spec = importlib.util.spec_from_file_location('prepare', H.parents[1] / 'v6/tools/music/prepare.py')
P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
import hashlib
lib = P.validate_catalog(json.loads((H / 'raw/library.json').read_text()))
have = {hashlib.sha256(f.read_bytes()).hexdigest(): f for f in list((H / 'raw/src').glob('*.*')) + list((H / 'raw/src/yf-zip').glob('*.zip')) if f.suffix != '.txt'}
def one(kv):
    who, t = kv
    battle = who in lib['raid']
    ext = '.zip' if 'archive_member' in t else Path(t['download'].split('?')[0]).suffix.lower()
    c = (H / 'raw/cache').resolve() / (t['id'] + (ext if ext in ('.zip', '.wav', '.ogg') else '.mp3'))
    if not c.exists(): shutil.copy(have[t['source_sha256']], c)
    out = (H / 'raw/masters').resolve()
    try:
        m = P.master(t, c.parent, battle=battle, output=out)
        if battle: P.check_battle_entry(out / (t['id'] + '.ogg'), t['entry_seconds'])
        return f'{who}: {m[2]:.1f}s {m[0]} LUFS {m[1]} dBTP ok'
    except Exception as e: return f'{who}: FAIL {e}'[:300]
ALL = lib['raid'] | {t['id']: t for t in lib['hold']}
want = sys.argv[1:] or list(lib['raid'])
with cf.ThreadPoolExecutor(3) as p:
    for r in p.map(one, [(k, ALL[k]) for k in want]): print(r, flush=True)
