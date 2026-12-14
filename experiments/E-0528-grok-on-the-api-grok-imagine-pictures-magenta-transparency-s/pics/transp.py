from concurrent.futures import ThreadPoolExecutor
from xai import call
W = ('A fantasy swordswoman standing, full body, isolated cut-out on a fully transparent background (alpha channel, PNG, no background at all, '
     'nothing behind her, no floor, no shadow).')
V1, V2 = 'grok-imagine-image', 'grok-imagine-image-2.0'
probes = [
 ('t-v1-1k-words', {'model': V1, 'aspect_ratio': '2:3'}), ('t-v1-2k-words', {'model': V1, 'aspect_ratio': '2:3', 'resolution': '2k'}),
 ('t-v2-low-1k-words', {'model': V2, 'quality': 'low', 'aspect_ratio': '2:3'}), ('t-v2-med-2k-words', {'model': V2, 'quality': 'medium', 'aspect_ratio': '2:3', 'resolution': '2k'}),
 ('t-v2-param-background', {'model': V2, 'quality': 'low', 'background': 'transparent'}), ('t-v2-param-output_format', {'model': V2, 'quality': 'low', 'output_format': 'png'}),
 ('t-v1-param-background', {'model': V1, 'background': 'transparent'}),
]
def one(p): return call('generations', {**p[1], 'prompt': W}, p[0], part='transparency')[0]
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(one, probes): print(r['tag'], r['status'], r.get('w'), r.get('h'), r.get('fmt'), r.get('mode'), f"${r.get('usd', 0):.3f}", (r.get('error') or '')[:140])
