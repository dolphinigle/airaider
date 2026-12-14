import json, sys
from concurrent.futures import ThreadPoolExecutor
from xai import call
P = 'A small red apple on a plain white table, soft daylight.'
V1, V2 = 'grok-imagine-image', 'grok-imagine-image-2.0'
probes = [
 ('v1-default', {'model': V1}), ('v1-res2k', {'model': V1, 'resolution': '2k'}), ('v1-res1.5k', {'model': V1, 'resolution': '1.5k'}),
 ('v1-res3k', {'model': V1, 'resolution': '3k'}), ('v1-qlow', {'model': V1, 'quality': 'low'}), ('v1-size', {'model': V1, 'size': '1024x1536'}),
 ('v1-ar2x3', {'model': V1, 'aspect_ratio': '2:3'}), ('v1-ar9x16-2k', {'model': V1, 'aspect_ratio': '9:16', 'resolution': '2k'}),
 ('v2-default', {'model': V2}), ('v2-low-1k', {'model': V2, 'quality': 'low'}), ('v2-low-2k', {'model': V2, 'quality': 'low', 'resolution': '2k'}),
 ('v2-med-1k', {'model': V2, 'quality': 'medium'}), ('v2-med-1.5k', {'model': V2, 'quality': 'medium', 'resolution': '1.5k'}),
 ('v2-med-2k', {'model': V2, 'quality': 'medium', 'resolution': '2k'}), ('v2-high', {'model': V2, 'quality': 'high'}),
 ('v2-res3k', {'model': V2, 'quality': 'low', 'resolution': '3k'}), ('v2-res4k', {'model': V2, 'quality': 'low', 'resolution': '4k'}),
 ('v2-size', {'model': V2, 'quality': 'low', 'size': '1024x1536'}), ('v2-auto', {'model': V2, 'quality': 'auto'}),
 ('v2-ar2x3-med', {'model': V2, 'quality': 'medium', 'aspect_ratio': '2:3'}), ('v2-ar5x2-low', {'model': V2, 'quality': 'low', 'aspect_ratio': '5:2'}),
 ('v1-ar5x2', {'model': V1, 'aspect_ratio': '5:2'}),
]
def one(p):
    rec, _ = call('generations', {**p[1], 'prompt': P}, 'probe-' + p[0], part='probe')
    return rec
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(one, probes):
        print(r['tag'], r['status'], r.get('w'), r.get('h'), r.get('fmt'), r.get('mode'), r.get('bytes'), r.get('secs'), f"${r.get('usd', 0):.3f}", r.get('model_served'), (r.get('error') or '')[:160])
