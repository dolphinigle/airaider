"""E-0613: splash and faces for the picked mercs. python3 splash.py write -> lines.json (one Opus low call, all ten side by side; it chooses who gets which kind of pose), then the prompts, put together by E-0564 unit_table.py's own lean(); draw with ./draw.sh ID"""
import json, os, sys, glob, importlib.util, re, collections
HERE = os.path.dirname(os.path.abspath(__file__)); E = glob.glob(HERE + '/../E-0564-*')[0]
def table(t):  # unit_table.py reads its table from argv
    old = sys.argv; sys.argv = ['unit_table.py', 'x', t]; s = importlib.util.spec_from_file_location('ut_' + t.replace('-', '_'), E + '/unit_table.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = old; return m
R2 = '2' in sys.argv; N = '2' if R2 else ''  # round 2: python3 splash.py write 2
PICK = json.load(open(f'{HERE}/pick{N}.json')); KEY = lambda x: x['table'] + '-' + x['id']
CHART = '\n'.join('- ' + r['name'] + ': ' + r['pose'] for r in json.load(open(glob.glob(HERE + '/../E-0213-*/research/pose-chart.json')[0]))['splash'])
def system(world, n):
    return f'''You design splash art for finished characters of {world}. The splash is each character's one big picture, and players should fall for the character when they see it. An image model draws it from your words alone. Short, plain words draw best: say what the person is doing and how they carry it, and let the model compose the rest.

THE MIX, a guide over these {n} characters. You choose who gets what, by who they are:
- "movement", about half: caught in a big movement they could not hold for a minute, in a fight or at their own trade. A fighter mid-strike, a smith mid-blow with sparks flying, a cook tossing a pan of flames, a porter heaving a crate uphill. A worker in big movement is shown doing the trade itself, at its hardest, showiest instant: the hands, the tool and the thing being made all in the same action (kneading, pouring, pounding, hauling), never leaping, cheering or posing with the goods.
- "attitude", about 4 in 10: a held pose full of character. A flex, leaning on a planted sword with a smirk, holding out a ladle to taste with a wink.
- "quiet", about 1 in 10: at rest, or absorbed in something small.
Across all kinds about one in four sits, kneels, crouches or lies. Most, about nine in ten, turn their face to the viewer with their eyes on the viewer, in the middle of a blow or at their work too: the body does the action, the face looks up at us. Only a rare one looks away, because who they are asks for it (a shy one, a blushing one).

HOW TO PLAN. Read all {n} characters first. Start from the person: the twist, the personality, the habit, the build, what they carry. Ask what this one person would be doing that nobody else would. Set the {n} moments side by side and make each a different picture: another movement, another body shape, another use of the hands. Heavy builds plant wide, lean ones twist and leap. The whole figure and the face are clearly seen.

IDEAS FROM OTHER GAMES, to show how wide the range is. Make your own from the person:
{CHART}

THE LINES for each character:
- "plan": 4 to 10 words, the picture in short.
- "kind": movement, attitude or quiet. "low": true if they sit, kneel, crouch or lie. "eyes": viewer or away.
- "pose": ONE sentence, 12 to 22 words, starting with "he" or "she": what they are doing, with their own kit, their expression, and where they look ("his face turned to the viewer, eyes on the viewer"). One instant, one action. No feet, no grips, no finger or eyebrow directions.
- "place": the hour, the weather if outdoors, and a plain place in common words, 6 to 14 words ("At dusk, in rain, in a war camp in the woods."). It is where this person would be doing this, built of old materials (stone, timber, plaster, iron). No two places alike.
- "out": the outfit in about 20 words, read after "He wears" or "She wears": the main garments with their colours. Every garment that covers a woman is named. Armour is said as closed armour, shut over chest and belly.
- "kit": the weapon, tool or companion in under 10 words, read after "He has" or "She has".
- "look": the colours of fur, scales or skin (with chest and belly for furred or scaled men), hair, eyes, and a bold mark if there is one, under 25 words, no build.
- "faces": four, each 2 to 5 words: neutral, happy, angry, shocked, in this person's own way ("a cold, bored look", "a thin, sure smirk").
Everyone is a grown adult. Nothing written or numbered in the picture.'''
def write():
    ms = {x['table']: table(x['table']) for x in PICK}; m0 = next(iter(ms.values())); P = m0.P; rows = []
    for x in PICK: r = x['row']; rows.append({'id': KEY(x), 'gender': x['table'].split('-')[1]} | {k: r[k] for k in ('name', 'archetypeFamily', 'twist', 'personality', 'expression', 'job', 'work', 'face', 'body', 'clothingFamily', 'clothes', 'kit', 'mark') if r.get(k)})
    if R2:  # the designer asked for these kinds; the kept pictures are named so nothing repeats
        for r, x in zip(rows, PICK): r['kind'] = x['kind']
        keep = [l for l in json.load(open(HERE + '/lines.json')) if l['kind'] != 'movement']
    msg = '\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + ('\n\nHere the kind of each is already set. Already drawn, so make other pictures in other places:\n' + '\n'.join('- ' + l['plan'] + '. ' + l['place'] for l in keep) if R2 else '') + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "plan", "kind", "low", "eyes", "pose", "place", "out", "kit", "look", "faces"}.'
    def go():
        r = P.lastjson(P.ask(system(P.WORLD, len(rows)), msg, effort='low', writes=False)[0], len(rows)); assert [x['id'] for x in r] == [x['id'] for x in rows], 'ids'
        for x in r: assert (not R2 or x['kind'] == next(p['kind'] for p in PICK if KEY(p) == x['id'])) and len(x['faces']) == 4 and x['kind'] in ('movement', 'attitude', 'quiet'), x['id']
        return r
    L = P.tries(go, 'write') if 'keep' not in sys.argv else json.load(open(f'{HERE}/lines{N}.json'))
    json.dump(L, open(f'{HERE}/lines{N}.json', 'w'), indent=1, ensure_ascii=False); os.makedirs(HERE + '/prompts', exist_ok=True)
    print(collections.Counter(x['kind'] for x in L), 'low', sum(x['low'] for x in L), 'at the viewer', sum(x['eyes'] == 'viewer' for x in L))
    for x, l in zip(PICK, L):
        m = ms[x['table']]; s = l['pose'].strip(); s = ('Dynamic action shot: ' + s) if l['kind'] == 'movement' else s[0].upper() + s[1:]
        d = dict(id=x['id'], out=l['out'], lower='', res='', kit=l['kit'], look=l['look'], pose=s, place=l['place'], faces=l['faces'])
        m.ask = lambda a, b, effort='low', d=d: (json.dumps(d, ensure_ascii=False), 0); f = os.path.relpath(HERE + '/raw/tmp/' + KEY(x), m.D); print(l['kind'], '|', l['plan'], '| low' if l['low'] else '', '|', l['eyes']); m.lean(f, [x['id']])
        open(f'{HERE}/prompts/{KEY(x)}.txt', 'w').write(open(f'{HERE}/raw/tmp/{KEY(x)}/prompts/{x["id"]}.txt').read())
if __name__ == '__main__': write()
