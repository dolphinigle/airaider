"""E-0462 follow-up (model): art/model/ face and strip files (sharpart.py's method, unchanged) for the subscription draws (from their
1280-wide cuts, so the 96-px face crop spans the same share of the head as the API sheets') and the API gpt-image-2 opaque draw, the
anchors copied from art/ (wolf4, today's sunburst live transparent call #1-3, the opaque anchor #1-2).
  python3 modelart.py"""
import json, os, shutil
from sharpart import head_crop, strip  # noqa: E402  (sharpart.py rewrites art/sharp the same on import: harmless)
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/model'; os.makedirs(OUT, exist_ok=True)
SKULL = {}
for l in open('raw/model/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[3]] = j['skull']
for src, id_ in (('sub-1@1280', 'model-sub-1'), ('sub-2@1280', 'model-sub-2'), ('sub-3@1280', 'model-sub-3'), ('Gop-1', 'model-Gop-1')):
    d = f'raw/model/cut/{src}'
    head_crop(f'{d}/idle.png', 96, SKULL.get(src)).save(f'{OUT}/face-{id_}.png')
    strip(d).save(f'{OUT}/strip-{id_}.png', optimize=True)
for id_ in ('ref-wolf4', 'P_live-T_tr-S_tr-B_tr-1', 'P_live-T_tr-S_tr-B_tr-2', 'P_live-T_tr-S_tr-B_tr-3', 'P_old-T_tr-S_tr-B_op-1', 'P_old-T_tr-S_tr-B_op-2'):
    for k in ('face', 'strip'): shutil.copy(f'art/{k}-{id_}.png', f'{OUT}/{k}-{id_}.png')
print(sorted(os.listdir(OUT)))
