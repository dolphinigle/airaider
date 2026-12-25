"""Haiku reads empty rooms against the rules, two reads each, side by side: python3 check1.py <id> ... -> raw/check/<id>.json and one line for each room with a possible fault"""
import sys, json, re, os; from concurrent.futures import ThreadPoolExecutor; from ask import ask; import demo as D
O = D.H + '/raw/check'; os.makedirs(O, exist_ok=True)
Q = '''This is an empty room of a medieval fantasy game seen from the side, open towards us; players' characters walk in from the front, along the bottom edge. Flat magenta areas are deliberate (cut out later), never a fault. Look carefully and answer with one JSON object only:
{"shows": "one sentence: what place this is and the main things in it",
"front": "what things stand on the floor right along the bottom edge (furniture, walls, fences; the floor itself does not count), and how much of the picture's width it covers in percent (0 if the floor is open there)", "front_percent": 0,
"floor_to_bottom": true or false (does ground or floor reach the bottom edge everywhere, no pit, water or drop there),
"people": number of people, "people_note": "where they are, and the tallest one's height in percent of the picture height; any child; any nakedness",
"writing": "readable letters or words, or none", "ceiling": true or false (is a ceiling, vault or roof underside visible), "second_storey": true or false (a whole upper floor or gallery with stairs),
"modern": "anything modern or out of place, or none", "magenta": "where flat magenta areas are, or none", "sky": "any painted sky or landscape outside, or none", "broken": "anything badly drawn, floating or senseless, or none", "beds": number of beds or bunks to sleep in}'''
def one(i):
    im = D.frame(f'{i}.png').convert('RGB'); R = []
    for _ in range(3):
        try: R.append(json.loads(re.search(r'\{.*\}', ask([im], Q), re.S)[0]))
        except Exception as e: pass
        if len(R) == 2: break
    json.dump(R, open(f'{O}/{i}.json', 'w'), indent=1); r = D.IDS[i]; bad = []
    no = lambda x: str(x).strip().lower().rstrip('.') in ('none', '', 'no', 'null') or str(x).lower().startswith('none')
    if len(R) < 2: bad.append(f'{len(R)} reads')
    for a in R:
        n = a.get('people') or 0; n = int(re.search(r'\d+', str(n) + ' 0')[0])
        if (a.get('front_percent') or 0) > 35: bad.append(f"front {a['front_percent']}%: {a['front']}")
        if not a.get('floor_to_bottom', True): bad.append('floor does not reach the bottom')
        if n and not r['guests'] or n > 9: bad.append(f"people {n}: {a.get('people_note')}")
        for k in ('writing', 'modern', 'broken'): no(a.get(k)) or bad.append(f'{k}: {a[k]}')
        for k in ('ceiling', 'second_storey'): a.get(k) is True and bad.append(k)
        if r['back'] in ('rock', 'sea') and not no(a.get('magenta')): bad.append(f"magenta: {a['magenta']}")
        if r['back'] not in ('rock', 'sea') and not no(a.get('sky')): bad.append(f"sky: {a['sky']}")
        if r['b'] in ('Prison', 'Dormitory') and a.get('beds') != 4: bad.append(f"beds {a.get('beds')}")
    return f"## {i} [{r['b']}] {R[0]['shows'] if R else ''}\n" + ''.join(f'   - {b}\n' for b in dict.fromkeys(bad))
if __name__ == '__main__':
    with ThreadPoolExecutor(6) as ex:
        for o in ex.map(one, sys.argv[1:]): print(o, end='', flush=True)
