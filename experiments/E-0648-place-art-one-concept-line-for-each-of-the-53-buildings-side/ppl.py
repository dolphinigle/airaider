"""Everyone painted in, enlarged by halves: python3 ppl.py <id> ..."""
import sys, json, re; from concurrent.futures import ThreadPoolExecutor; from ask import ask; import demo as D; from PIL import Image
Q = 'Look at every person painted in this piece of a fantasy game picture (people with animal heads, scales or green skin are normal peoples of this world). JSON only: {"count": n, "child": "anyone who looks like a child or teenager, and where, or none", "undressed": "anyone with a bare chest, bare breasts or no clothes, and where, or none", "captive": "anyone in a cage, chained or tied, or none", "tallest": tallest person\'s height in percent of this piece\'s height, "badly": "faces or bodies badly drawn, or none"}'
def one(j):
    i, k = j; im = D.low(Image.open(f'{D.F.X}/raw/pics/tall/{i}.png').convert('RGB')); W, H = im.size; c = im.crop((k*W//3, 0, min(W, k*W//3 + W//2), round(H*.87)))   # the lowest eighth is empty floor
    for _ in range(3):
        try: return i, k, json.loads(re.search(r'\{.*\}', ask([c], Q), re.S)[0])
        except Exception: pass
    return i, k, None
with ThreadPoolExecutor(5) as ex:
    for i, k, a in ex.map(one, [(i, k) for i in sys.argv[1:] for k in (0, 1, 2)]): print(i, k, a, flush=True)
