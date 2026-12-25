"""Prompts for the pictures drawn again because their room or story changed (D-1103 point 2468; the list: E-0666 pictures.tsv). The accepted prompt stays; only its story, place, view, hour and, where the story is new, people change.
python3 pictures_rooms.py ID ..  -> airaider-events/redraw/prompts/ID.txt; then redraw_api.py ID .."""
import json, os, re, sys
import buildings as Z
def old(i): return next(p for p in (f'{B}prompts/{i}.txt', f'table/art/rooms-base/{i}.txt') if os.path.exists(p))  # two old prompts were not kept: put together again from their plans
B = '/mnt/work/airaider/airaider-events/'; F = {f"{e['id']}-{k}": c for n in ('four', 'one', 'fame') for e in map(json.loads, open(f'table/final/{n}.jsonl')) for k, c in enumerate(e.get('cards') or [e], 1)}
P = json.load(open('table/art/rooms.json'))  # id: {names, place, view?, hour?, mood?, people?, tone?, others?}
def prompt(i):
    t = open(old(i)).read(); c = F[i]; p = P[i]
    def say(x):
        x = Z.show(x)
        for k, v in p.get('names', {}).items(): x = x.replace('{%s}' % k, v)
        assert '{' not in x, x; return x
    for v in p.get('names', {}).values(): assert v in p.get('people', '') or v in re.search(r'The people: .*', t)[0], (i, v)
    def sub(rx, new): nonlocal t; t, n = re.subn(rx, lambda m: new, t, count=1, flags=re.S); assert n == 1, (i, rx)
    sub(r'The event: ".*?\n', f'The event: "{say(c["title"])}". {say(c["text"])}\n'); sub(r'The place: .*?\n', f'The place: {p["place"].rstrip(".")}.\n')
    if 'people' in p: sub(r'The people: .*?(?= (Everyday|Attractive|Very attractive) people)', f'The people: {p["people"]}.')
    if 'tone' in p: sub(r'(Everyday people in an everyday moment|Attractive people in an ordinary moment, in clothes that flatter them|Very attractive people, sexy and showing skin, still safe for work)\.', p['tone'])
    if 'others' in p: t = re.sub(r' Around them, further back: .*?\.(?= Draw only)| Anybody else near them is a (wo)?man\.', '', t); sub(r'(?= Draw only adults)', p['others'] and ' Around them, further back: ' + p['others'] + '.')
    for k, a in (('view', 'The view: '), ('mood', 'The mood of the place and the light is '), ('hour', 'The hour and weather: ')):
        if k in p: sub(re.escape(a) + r'.*?\.(?= |\n)', a + p[k] + '.')
    return t
if __name__ == '__main__':
    for i in sys.argv[1:]: open(f'{B}redraw/prompts/{i}.txt', 'w').write(prompt(i)); print(i, '|', '\n'.join(prompt(i).split('\n')[2:7]), '\n')
