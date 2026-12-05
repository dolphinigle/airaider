"""E-0462 follow-up (no background words): art/nobg/ face and strip files (sharpart.py's method, unchanged) for N-1, N-2, Nop-1,
the anchors copied from art/ and art/sharp/.
  python3 nobgart.py"""
import json, os, shutil, glob
from sharpart import head_crop, strip  # noqa: E402  (sharpart.py runs its own outputs on import: harmless, it rewrites art/sharp the same)
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/nobg'; os.makedirs(OUT, exist_ok=True)
SKULL = {}
for l in open('raw/nobg/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[3]] = j['skull']
for d in sorted(glob.glob('raw/nobg/cut/*')):
    id_ = os.path.basename(d)
    head_crop(f'{d}/idle.png', 96, SKULL.get(id_)).save(f'{OUT}/face-nobg-{id_}.png')
    strip(d).save(f'{OUT}/strip-nobg-{id_}.png', optimize=True)
for id_ in ('ref-wolf4', 'P_live-T_tr-S_tr-B_tr-1', 'P_live-T_tr-S_tr-B_tr-2', 'P_old-T_tr-S_tr-B_op-1', 'P_old-T_tr-S_tr-B_op-2'):
    for k in ('face', 'strip'): shutil.copy(f'art/{k}-{id_}.png', f'{OUT}/{k}-{id_}.png')
for id_ in ('sharp-K-1', 'sharp-K-2'):
    for k in ('face', 'strip'): shutil.copy(f'art/sharp/{k}-{id_}.png', f'{OUT}/{k}-{id_}.png')
print(sorted(os.listdir(OUT)))
