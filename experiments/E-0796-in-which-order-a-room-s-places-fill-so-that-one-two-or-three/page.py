"""E-0796: page.py <folder>: pictures of twenty finished rooms by chance, today and new, with 1, 2, 3 people, and rooms.json for the page"""
import json, random, sys, os; from concurrent.futures import ProcessPoolExecutor; from order import scene, H, R
O = json.load(open(H + '/orders.json')); random.seed(7); names = sorted(random.sample(sorted(json.load(open(H + '/raw/first.json')) if os.path.exists(H + '/raw/first.json') else O), 20)); to = sys.argv[1]
def one(n):
    o = O[n]; turned = dict(enumerate(o['mirrored']))
    for m in (1, 2, 3):
        scene(n, o['order'][:m], 800, turned).save(f'{to}/p/{n}-{m}.webp', quality=86); scene(n, list(range(m)), 800).save(f'{to}/p/{n}-{m}-old.webp', quality=86)
if __name__ == '__main__':
    json.dump(names, open(H + '/raw/names.json', 'w'))
    with ProcessPoolExecutor(2) as pool: list(pool.map(one, names))
    json.dump(names, open(to + '/rooms.json', 'w')); print(names)
