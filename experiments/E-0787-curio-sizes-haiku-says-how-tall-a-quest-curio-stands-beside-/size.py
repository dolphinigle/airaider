#!/usr/bin/env python3
"""E-0787: how tall a quest curio stands beside a merc. Haiku looks; code only puts pictures together and counts.

size.py pick            40 curios by chance, so many of each kind (key.json)
size.py ask N|S|L|H     one way of asking, twice each (H only for persons); answers.jsonl, a question already answered is not asked again
size.py settle          every way's height and how far its two readings differ (heights.json)
size.py judge           another look at the staged results, without saying which is which: now, measured, and both ways wrong on purpose; then two beside each other
size.py report          the numbers
size.py page DIR        the page

A height is in centimetres of the game (a merc of 178 cm is 178), of the whole BEFORE picture from its lowest to its highest visible point."""
import base64, glob, html, io, itertools, json, math, os, random, re, statistics as st, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
E676 = next((REPO / 'experiments').glob('E-0676-*'))
FX = Path('/mnt/work/airaider/airaider-splash/pages/fx')
MERC, CM, MODEL = 'westerner-man--tailoring-1', 178, 'claude-haiku-5-5'
WIDEST = .6 * 1920 / 2.45  # CurioPicture.cs: no curio is wider than this many cm
HIGHEST = 640 / 2.45  # as high as the largest boss is drawn (v6-screens.md, "Sizes"); the ground lies 815 points under the stage's top, 333 cm
GREY = (122, 130, 138)
CUTS = E676 / 'raw/cuts'
ANSWERS = HERE / 'answers.jsonl'
LOCK = threading.Lock()
read = lambda path: json.loads(Path(path).read_text())
places = lambda: [json.loads(line) for line in (REPO / 'v6/content/quests/places.jsonl').read_text().splitlines()]


def now(curio):
    """CurioPicture.HighOf, in cm."""
    guess = {'person': 1, 'animal': .8}.get(curio['is'], .9 if curio['prize'] else 1.25) * CM
    return min(guess, WIDEST / curio['wide'])


def group(is_, holds):
    one = holds[0]
    if is_ != 'thing':
        return one if one in ('recruit', 'captive') else is_
    return {'gate': 'barrier', 'chest': 'loot box', 'healing': 'help', 'strength': 'help'}.get(one, 'danger' if one in ('hurt', 'wound', 'weakness') else 'prize')


MANY = {'recruit': 4, 'captive': 4, 'person': 5, 'animal': 6, 'prize': 7, 'loot box': 5, 'barrier': 5, 'help': 2, 'danger': 2}


def pick():
    rng, rows = random.Random(787), []
    for place in places():
        full = read(E676 / f'final/{place["key"]}.json')
        about, words = (read(REPO / f'v6/content/big/{at}/quests/places/{place["key"]}.json') for at in ('about', 'en'))
        tall = {one['name']: one.get('height') for one in full['curios']}
        for one in place['curios']:
            name = words[one['key']]['name']
            rows.append({'id': f'{place["picture"]}-{one["key"]}', 'name': name, 'concept': about[one['key']], 'is': one['is'], 'holds': one['holds'], 'group': group(one['is'], one['holds']),
                         'prize': one['holds'][0] in ('gold', 'goods', 'relic', 'item', 'chest', 'recruit', 'captive'), 'writer': tall.get(name)})
    out = [one for kind, many in MANY.items() for one in rng.sample([row for row in rows if row['group'] == kind], many)]
    for one in out:
        wide, high = cut(one['id']).size
        one['wide'] = round(wide / high, 3)
    (HERE / 'key.json').write_text('[\n' + ',\n'.join(json.dumps(one, ensure_ascii=False) for one in out) + '\n]\n')
    print(len(out), 'of', len(rows))


def cut(id, how='a'):
    picture = Image.open(E676 / f'raw/cuts/{id}{how}.webp').convert('RGBA')
    return picture.crop(picture.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()) if how == 'a' else picture


def merc():
    data = read(FX / f'data/{MERC}.json')
    frame = data['frames']['idle']
    (x, y), (w, h) = frame['at'], frame['size']
    picture = Image.open(FX / f'cut/{MERC}.png').convert('RGBA').crop((x, y, x + w, y + h))
    return picture.crop(picture.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()), data['px_per_cm']


MAN, PER_CM = merc()
font = lambda size: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', size)
fit = lambda picture, high: picture.resize((max(1, round(picture.width * high / picture.height)), max(1, round(high))), Image.LANCZOS)


def stage(curio, cm, k, pad=24):
    """The man and the curio on one ground line, k pixels a cm."""
    man, thing = fit(MAN, MAN.height / PER_CM * k), fit(cut(curio['id']), cm * k)
    high = max(man.height, thing.height) + 2 * pad
    out = Image.new('RGB', (man.width + thing.width + 3 * pad, high), GREY)
    ImageDraw.Draw(out).rectangle([0, high - pad, out.width, high], fill=(92, 98, 104))
    out.paste(man, (pad, high - pad - man.height + 3), man)
    out.paste(thing, (man.width + 2 * pad, high - pad - thing.height + 3), thing)
    return out


def ladder(curio, sizes):
    """The same scene at seven sizes, a letter on each."""
    k = .78
    scenes = [stage(curio, cm, k, 14) for cm in sizes]
    rows, line = [], []
    for letter, scene in zip('ABCDEFG', scenes):
        if line and sum(one.width + 12 for _, one in line) + scene.width > 1400:
            rows.append(line); line = []
        line.append((letter, scene))
    rows.append(line)
    wide = max(sum(one.width + 12 for _, one in row) for row in rows) + 12
    out = Image.new('RGB', (wide, sum(max(one.height for _, one in row) + 46 for row in rows) + 10), (30, 32, 36))
    y, draw = 6, ImageDraw.Draw(out)
    for row in rows:
        high, x = max(one.height for _, one in row), 12
        for letter, scene in row:
            draw.text((x + 4, y), letter, fill=(255, 225, 80), font=font(30))
            out.paste(scene, (x, y + 36 + high - scene.height)); x += scene.width + 12
        y += high + 46
    return out


def ruler(picture):
    """700 pixels high, a line every 50, each counted."""
    one = fit(picture, 700); out = Image.new('RGB', (one.width + 120, 700), (110, 110, 110)); out.paste(one, (60, 0), one); draw = ImageDraw.Draw(out)
    draw.rectangle([0, 0, 59, 700], fill=(30, 30, 30)); draw.rectangle([60 + one.width, 0, out.width, 700], fill=(30, 30, 30))
    for y in range(0, 700, 10):
        for x0, x1 in ((60 - (22 if y % 50 == 0 else 8), 60), (60 + one.width, 60 + one.width + (22 if y % 50 == 0 else 8))): draw.line([(x0, y), (x1, y)], fill=(0, 255, 255))
        if y % 50 == 0:
            draw.line([(60, y), (60 + one.width, y)], fill=(0, 200, 200)); [draw.text((x, y - 7), str(y), fill=(255, 255, 0), font=font(13)) for x in (3, 84 + one.width)]
    return out


# ---------- Haiku
def call(picture, question):
    """One lean call, the picture inline (E-0398)."""
    picture.thumbnail((1500, 1500)); held = io.BytesIO(); picture.save(held, 'JPEG', quality=90)
    content = [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(held.getvalue()).decode()}}, {'type': 'text', 'text': question}]
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')} | {'DISABLE_PROMPT_CACHING': '1'}
    start = time.time()
    done = subprocess.run(['nice', '-n', '19', '/home/irvan/.local/bin/claude', '-p', '--model', MODEL, '--effort', 'low', '--system-prompt', 'You look at pictures of a game and answer exactly what is asked.', '--input-format', 'stream-json', '--output-format', 'stream-json',
                           '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'],
                          input=json.dumps({'type': 'user', 'message': {'role': 'user', 'content': content}}) + '\n', capture_output=True, text=True, timeout=240, env=env, cwd='/tmp')
    said = [one for one in map(json.loads, (line for line in done.stdout.splitlines() if line.startswith('{'))) if one.get('type') == 'result']
    if not said or said[-1].get('is_error'): raise RuntimeError((done.stderr or done.stdout)[-300:])
    said, used = said[-1], said[-1]['usage']
    found = re.search(r'\{[^{}]*\}', said['result'])
    return {'said': json.loads(found.group()) if found else None, 'raw': None if found else said['result'][:300], 'seconds': round(time.time() - start, 1), 'usd': said.get('total_cost_usd'), 'out': used['output_tokens'],
            'in': sum(used.get(one) or 0 for one in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'))}


def answers(): return {one['q']: one for one in map(json.loads, ANSWERS.read_text().splitlines())} if ANSWERS.exists() else {}


def run(jobs):
    """jobs: (key, what makes the picture, question). Six at once."""
    have = answers(); jobs = [one for one in jobs if one[0] not in have]; start = time.time()
    def one(job):
        key, make, question = job
        for _ in range(2):
            try: got = call(make(), question)
            except Exception as wrong: got = None; print(key, repr(wrong)[:300], flush=True); continue
            if got['said']: break
        if got and got['said']:
            with LOCK, ANSWERS.open('a') as f: f.write(json.dumps({'q': key, **got}, ensure_ascii=False) + '\n')
    with ThreadPoolExecutor(6) as pool: list(pool.map(one, jobs))
    print(len(jobs), 'asked in', round(time.time() - start), 's')


SAME = 'In this game everybody has the same big-headed build, so if a person is in the picture, that person\'s head is as big as the man\'s head; somebody who sits, kneels or lies is then lower than he is.'
what = lambda curio: f'"{curio["name"]}". {curio["concept"]}'
SIZES = [[round(CM * one) for one in way] for way in ([.3, .45, .65, .9, 1.25, 1.75, 2.45], [2.05, 1.45, 1.06, .77, .54, .37, .25],
                                                [.7, 1.9, .36, 1.35, .5, 2.65, .97], [1.15, .41, 2.25, .58, 1.6, .29, .83])]


TURNS = {'L': (1, 2, 3, 4), 'K': (1, 2, 3), 'M': (1, 2, 3)}


def ask(way):
    jobs = []
    for curio in read(HERE / 'key.json'):
        for turn in TURNS.get(way, (1, 2)):
            key = f'{way}{turn}/{curio["id"]}'
            if way == 'N':
                jobs.append((key, lambda c=curio: stage(c, CM * min(1.3, 2.2 / c['wide']), 2.3), f'On the left a grown man of a game. On the right another picture of the same game: {what(curio)}\nThe two are not at the same scale yet: the right one was only made to fit. How high should the whole right picture be, from its lowest to its highest point, beside the man? {SAME} '
                             'Answer with JSON only: {"times": its height divided by the man\'s height, such as 0.45 or 1.6}'))
            elif way == 'S':
                times = now(curio) / CM
                jobs.append((key, lambda c=curio: stage(c, now(c), 2.3), f'On the left a grown man of a game. On the right, on the same ground: {what(curio)}\nIt stands there {times:.2f} times as high as the man, which was only a guess by its kind and is often wrong. How high should the whole right picture be, from its lowest to its highest point, beside the man? {SAME} '
                             'Answer with JSON only: {"times": its height divided by the man\'s height, such as 0.45 or 1.6}'))
            elif way == 'L':
                jobs.append((key, lambda c=curio, t=turn: ladder(c, SIZES[t - 1]), f'Every panel shows the same man of a game and beside him the same thing, each time at another size: {what(curio)}\nIn which panel does it have its natural size beside the man? {SAME} Answer with JSON only: {{"panel": "a letter from A to G"}}'))
            elif way == 'H' and curio['is'] == 'person':
                jobs.append((key, lambda c=curio: ruler(cut(c['id'])), f'The picture has a ruler, 0 at the top, 700 at the bottom. It shows: {what(curio)}\nFind the head of the main person in it. At which number is the top of the skull (without hat, horns, animal ears or hair that stands up), and at which the lowest point of the chin (not of the beard)? Answer with JSON only: {{"skull": number, "chin": number}}'))
            elif way == 'R':
                jobs.append((key, lambda c=curio: ruler(cut(c['id'])), f'A picture from a game, beside a ruler that counts from 0 at the top to 700 at the bottom (the ruler says nothing about the real size): {what(curio)}\nHow high is the whole picture in the world of the game, in centimetres, from its lowest to its highest point? Take one part whose real size you know or the description tells, such as a person, an animal, a chair, a jug, a hand; see from where to where on the ruler it reaches; and work out the 700 from it. '
                             'A grown person is 178 cm standing, a waist-high thing 95. The people of this game have big heads, so measure a person by the whole body, never by the head; of somebody who sits, kneels or is half hidden, first work out how long they would be standing. What the description says about size counts. Answer with JSON only: {"part": "the part", "from": number, "to": number, "part_cm": its real height in cm between these two, "whole_cm": number}'))
            elif way == 'K':
                jobs.append((key, lambda c=curio: ruler(cut(c['id'])), f'A picture from a game, beside a ruler that counts from 0 at the top to 700 at the bottom: {what(curio)}\nWe want to know how large this is in the world of the game. Pick the ONE part whose real size is surest. First choice: the very thing of which the description tells a size (as high as a person, as big as a pumpkin). Second: a person in it. Third: the main thing itself, at the ordinary size such a thing has in real life. '
                             'Say from which number to which number of the ruler this part reaches, straight up and down, and how many centimetres high just that stretch is. A standing grown person is 178 cm; of somebody who sits, kneels, crouches or is half hidden, give the height of what is seen of them, in that pose. An animal, a monster or a tool has its own natural height. There is always an answer: where nothing is sure, estimate. '
                             'Answer with JSON only: {"part": "a few words", "from": number, "to": number, "cm": number}'))
            elif way == 'M' and curio['is'] == 'person':
                jobs.append((key, lambda c=curio: ruler(cut(c['id'])), f'A picture from a game, beside a ruler that counts from 0 at the top to 700 at the bottom: {what(curio)}\nMeasure the main person only, not what is around, above or under them. Answer with JSON only, all numbers straight up and down on the ruler unless it says cm:\n'
                             '{"pose": "one word", "skull": the top of the skull, without hat, crown, horns, animal ears or hair that stands up, "chin": the lowest point of the chin, not of the beard, "top": the highest point of the person, "lowest": the lowest point that is seen of the person, '
                             '"seen_cm": how many cm high the stretch from top to lowest is, just as they are in that pose (a standing person 178; sitting, kneeling, crouching, half hidden: less), '
                             '"standing": how many numbers of the ruler the person would be high if they got up and stood straight (big-headed figures, about four heads high), '
                             '"natural_cm": how high such a one is standing: every ordinary grown person, of whatever people, skeletons and ghosts too, 178; only a real monster such as a troll or a golem, or somebody whom the description calls huge or tiny, otherwise}'))
            elif way == 'P' and curio['is'] == 'person':
                jobs.append((key, lambda c=curio: ruler(cut(c['id'])), f'The picture has a ruler, 0 at the top, 700 at the bottom. It shows: {what(curio)}\nLook at the main person only, not at what is around, above or under them. If that person got up and stood straight, in the same scale, how many numbers of the ruler would they be high from the soles to the top of the head? Somebody who stands already is simply measured; of somebody who sits, kneels or is half hidden, work it out from the visible head, body and legs. These are big-headed game figures: a standing one is about three and a half to four heads high. Answer with JSON only: {{"pose": "one word", "crown": number at the top of the head, "lowest": number at the lowest visible part of the body, "standing": number}}'))
    if way == 'H': jobs += [(f'H{turn}/man', lambda: ruler(MAN), 'The picture has a ruler, 0 at the top, 700 at the bottom. Find the head of the man. At which number is the top of the skull (without the hair that stands up), and at which the lowest point of the chin (not of the beard)? Answer with JSON only: {"skull": number, "chin": number}') for turn in (1, 2)]
    run(jobs)


def question(way, turn, curio):
    """One question of the bulk (bulk.py): what makes its picture, and its words."""
    if way == 'L':
        return lambda: ladder(curio, SIZES[turn - 1]), f'Every panel shows the same man of a game and beside him the same thing, each time at another size: {what(curio)}\nIn which panel does it have its natural size beside the man? {SAME} Answer with JSON only: {{"panel": "a letter from A to G"}}'
    if way == 'K':
        return lambda: ruler(cut(curio['id'])), (f'A picture from a game, beside a ruler that counts from 0 at the top to 700 at the bottom: {what(curio)}\nWe want to know how large this is in the world of the game. Pick the ONE part whose real size is surest. First choice: the very thing of which the description tells a size (as high as a person, as big as a pumpkin), and that thing whole, not a piece of it. Second: a person in it. Third: the main thing itself, at the ordinary size such a thing has in real life. '
                'Say from which number to which number of the ruler this part reaches, straight up and down, and how many centimetres high just that stretch is. A standing grown person is 178 cm; of somebody who sits, kneels, crouches or is half hidden, give the height of what is seen of them, in that pose. An animal, a monster or a tool has its own natural height. There is always an answer: where nothing is sure, estimate. '
                'Answer with JSON only: {"part": "a few words", "from": number, "to": number, "cm": number}')
    return lambda: ruler(cut(curio['id'])), (f'A picture from a game, beside a ruler that counts from 0 at the top to 700 at the bottom: {what(curio)}\nMeasure the main person only, not what is around, above or under them. Answer with JSON only; skull, chin, top, lowest and standing are numbers of the ruler, straight up and down:\n'
            '{"pose": "one of: standing, sitting, kneeling, crouching, lying, half hidden, hanging", "skull": the top of the skull, without hat, crown, horns, animal ears or hair that stands up, "chin": the lowest point of the chin, not of the beard, '
            '"top": the highest point of the head with what is on it, not of raised arms or of things held up, "lowest": the lowest point that is seen of the body, "standing": how many numbers of the ruler the person would be high if they got up and stood straight (big-headed figures, about four heads high), '
            '"seen_cm": how many centimetres high the stretch from top to lowest is, just as they are in that pose, for somebody who is 178 cm standing, '
            '"times": how large such a one is beside an ordinary grown person: 1 for everybody ordinary, of whatever people, skeletons and ghosts too; only a real monster such as a troll or a golem, or somebody whom the description calls huge or tiny, has another number, such as 1.5}')


def usable(way, said):
    """All its numbers are there and can be reckoned with."""
    try:
        if way == 'L': return said['panel'].strip()[0] in 'ABCDEFG'
        if way == 'K': return 5 <= part(said) <= 5000 and abs(said['to'] - said['from']) >= 15
        return said['pose'] in ('standing', 'sitting', 'kneeling', 'crouching', 'lying', 'half hidden', 'hanging') and all(float(said[one]) > 0 for one in ('standing', 'seen_cm', 'times', 'chin')) and said['lowest'] - said['top'] >= 40 and said['standing'] >= 60 and said['chin'] > said['skull']
    except (KeyError, TypeError, ValueError, IndexError, ZeroDivisionError, AttributeError): return False


part = lambda said: float(said['cm']) * 700 / abs(float(said['to']) - float(said['from']))
rung = lambda said, turn: SIZES[turn - 1]['ABCDEFG'.index(said['panel'].strip()[0])]
mean = lambda values: math.exp(st.mean(math.log(one) for one in values))
apart = lambda values: max(values) / min(values)


def measured(way, id, have):
    """The readings of one way, in cm."""
    got = [have[f'{way}{turn}/{id}']['said'] for turn in TURNS.get(way, (1, 2)) if f'{way}{turn}/{id}' in have]
    if way == 'P': return [CM * 700 / max(60, float(one['standing'])) for one in got]
    if way == 'R': return [float(one['whole_cm']) for one in got if one['whole_cm']]
    if way == 'M':  # three ways to work it out from one answer, the middle one: by the part seen, by the whole body, by the head beside the man's head
        his = st.mean(float(have[f'H{turn}/man']['said']['chin']) - float(have[f'H{turn}/man']['said']['skull']) for turn in (1, 2)) / 700 * MAN.height / PER_CM
        return [st.median([float(one['seen_cm']) * 700 / max(40, float(one['lowest']) - float(one['top'])), float(one['natural_cm']) * 700 / max(60, float(one['standing'])), his * float(one['natural_cm']) / CM * 700 / max(8, float(one['chin']) - float(one['skull']))]) for one in got]
    if way == 'K': return [float(one['cm']) * 700 / abs(float(one['to']) - float(one['from'])) for one in got]
    if way in 'NS': return [float(one['times']) * CM for one in got]
    if way == 'L': return [SIZES[turn]['ABCDEFG'.index(one['panel'].strip()[0])] for turn, one in enumerate(got)]
    long = lambda one: max(8, float(one['chin']) - float(one['skull'])) / 700
    his = st.mean(long(have[f'H{turn}/man']['said']) for turn in (1, 2)) * MAN.height / PER_CM
    return [his / long(one) for one in got]


def settle():
    have, out = answers(), {}
    for curio in read(HERE / 'key.json'):
        ways = {way: values for way in 'NSLHPRKM' if (values := measured(way, curio['id'], have))}
        if curio['is'] == 'person': cm, sure = st.median(ways['M']), apart(min(itertools.combinations(ways['M'], 2), key=apart)) <= 1.15
        else:
            pair = min(itertools.combinations(ways['K'], 2), key=apart); cm = mean(pair)
            if not (sure := apart(pair) <= 1.25 and apart([cm, mean(ways['L'])]) <= 1.5): cm = st.median(ways['K'] + ways['L'])
        shown = min(cm, HIGHEST, WIDEST / curio['wide'])
        out[curio['id']] = {'now': round(now(curio)), 'real': round(cm), 'measured': round(shown), 'sure': sure, **{way: [round(one) for one in values] for way, values in ways.items()}}
    (HERE / 'heights.json').write_text('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n}\n')
    for curio in read(HERE / 'key.json'): print(f'{curio["group"]:9} {curio["name"][:30]:30} writer {round(curio["writer"] * CM) if curio["writer"] else "":>4}', out[curio['id']])
    for way in 'NSLHPRKM':
        gaps = sorted(apart(one[way]) for one in out.values() if len(one.get(way, [])) > 1)
        if gaps: print(way, len(gaps), 'two readings apart by: middle', round(st.median(gaps), 2), 'nine of ten under', round(gaps[int(len(gaps) * .9) - 1], 2), 'most', round(gaps[-1], 2))
    print('usd', round(sum(one['usd'] for one in have.values()), 3), 'calls', len(have))


GRADES = ['much too small', 'a little too small', 'right', 'a little too large', 'much too large']


def sizes_of(its): return {'now': its['now'], 'measured': its['measured'], 'small': round(its['measured'] * .6), 'large': round(its['measured'] * 1.65)}


REACHES = ['ankle', 'knee', 'hip', 'chest', 'chin', 'top of his head', 'one and a half times his height', 'twice his height or more']
LOOKS = {
    'J': 'Is the right one drawn at a believable size beside the man? People in the game have big heads and are all built alike, so somebody in the right picture should look as big a person as the man. Answer with JSON only: {{"why": "under ten words", "size": "one of: {grades}"}}',
    'Q': 'Go step by step. First name its main thing (a person, an animal, one object) and say how high up the man the top of that main thing reaches in this picture. Then, without the picture, say how high up a grown man of 178 cm the top of such a thing would reach in that world, standing, sitting or lying as it does here; what the description says of its size is true. Places to name: {reaches}. '
         'Then compare. People in the game have big heads and are all built alike. Answer with JSON only: {{"main": "...", "reaches": "...", "should_reach": "...", "size": "one of: {grades}"}}'}


def judge(ways='JQA'):
    """A fresh look: it is not told where a size comes from, or that another one exists. J asks for a feeling, Q step by step, A shows both."""
    tall, jobs = read(HERE / 'heights.json'), []
    for curio in read(HERE / 'key.json'):
        its, one = tall[curio['id']], curio['id']
        for way in (way for way in ways if way in LOOKS):
            for which, cm in sizes_of(its).items():
                for turn in (1, 2) if which in ('now', 'measured') else (1,):
                    jobs.append((f'{way}{turn}/{which}@{cm}/{one}', lambda c=curio, h=cm: stage(c, h, 1.8), f'A scene of a game: on the left a grown man, on the right, on the same ground, {what(curio)}\n' + LOOKS[way].format(grades=', '.join(GRADES), reaches=', '.join(REACHES))))
        if 'A' in ways and apart([its['now'], its['measured']]) >= 1.1:
            first = random.Random(one).random() < .5
            for turn in (1, 2):
                order = ['now', 'measured'] if first == (turn == 1) else ['measured', 'now']
                jobs.append((f'A{turn}/{"-".join(order)}@{its["measured"]}/{one}', lambda c=curio, o=order: beside(c, [tall[c['id']][one] for one in o]), f'Two drafts, 1 and 2, of the same scene of a game: a grown man, and beside him {what(curio)}\nOnly the size of the right thing differs. In which draft is its size more believable beside the man? People in the game are all built alike, so somebody in the right picture should look as big a person as the man. Answer with JSON only: {{"draft": 1 or 2}}'))
    run(jobs)


def beside(curio, sizes):
    scenes = [stage(curio, cm, 1.3) for cm in sizes]
    out = Image.new('RGB', (sum(one.width for one in scenes) + 48, max(one.height for one in scenes) + 60), (30, 32, 36)); x = 12
    for number, scene in enumerate(scenes, 1):
        ImageDraw.Draw(out).text((x + 4, 8), str(number), fill=(255, 225, 80), font=font(36)); out.paste(scene, (x, out.height - scene.height - 6)); x += scene.width + 24
    return out


def report():
    have, tall, key = answers(), read(HERE / 'heights.json'), read(HERE / 'key.json')

    def looks(way, which, curios):
        return [GRADES.index(said) for one in curios for turn in (1, 2) if (said := (have.get(f'{way}{turn}/{which}@{sizes_of(tall[one["id"]])[which]}/{one["id"]}') or {'said': {}})['said'].get('size')) in GRADES]
    for way in LOOKS:
        print('asked the way', way)
        for which in ('now', 'measured', 'small', 'large'): print(f'    {which:9}', {grade: looks(way, which, key).count(number) for number, grade in enumerate(GRADES)})
        for kind in MANY:
            both = {which: looks(way, which, [one for one in key if one['group'] == kind]) for which in ('now', 'measured')}
            print(f'      {kind:9}', ' | '.join(f'{which}: right {said.count(2)} of {len(said)}, much off {said.count(0) + said.count(4)}' for which, said in both.items()))
    votes = {}
    for one in key:
        for turn in (1, 2):
            for order in ('now-measured', 'measured-now'):
                if got := have.get(f'A{turn}/{order}@{tall[one["id"]]["measured"]}/{one["id"]}'): votes.setdefault(one['id'], []).append(order.split('-')[int(got['said']['draft']) - 1])
    for one in key:
        its = tall[one['id']]
        print(f'{one["group"]:9} {one["name"][:26]:26} {its["now"]:4} -> {its["measured"]:4} {"" if its["sure"] else "unsure":6} side by side {"/".join(votes.get(one["id"], ["-"])):18}', *[f'{way} {which}: {looks(way, which, [one])}' for way in LOOKS for which in ('now', 'measured')])
    flat = [one for both in votes.values() for one in both]
    print('side by side, looks:', {one: flat.count(one) for one in ('now', 'measured')}, '| curios, both looks alike:', {one: sum(both == [one] * 2 for both in votes.values()) for one in ('now', 'measured')}, 'split', sum(len(set(both)) > 1 for both in votes.values()))
    named = [(one['writer'] * CM, tall[one['id']]) for one in key if one['writer']]
    for which in ('now', 'real'): print('beside the height its writer named,', len(named), 'curios,', which, 'off by: middle', round(st.median(apart([w, its[which]]) for w, its in named), 2), 'most', round(max(apart([w, its[which]]) for w, its in named), 2))
    changes = [apart([its['now'], its['measured']]) for its in tall.values()]
    print('changed by a tenth or more', sum(one >= 1.1 for one in changes), 'by a quarter', sum(one >= 1.25 for one in changes), 'by half', sum(one >= 1.5 for one in changes), '| unsure', sum(not its['sure'] for its in tall.values()), '| held at the largest boss', sum(its['real'] > HIGHEST + 1 for its in tall.values()))
    for way in 'NSLHPRKMJQA':
        of = [one for q, one in have.items() if q[0] == way]
        if of: print(way, len(of), 'calls; one costs', round(st.mean(one['usd'] for one in of), 5), 'dollars,', round(st.mean(one['in'] for one in of)), 'tokens in,', round(st.mean(one['out'] for one in of)), 'out,', round(st.mean(one['seconds'] for one in of), 1), 's')
    print('calls', len(have), 'usd', round(sum(one['usd'] for one in have.values()), 3))


def page(folder):
    """24 curios, the ones that change most, as they stand now and as measured; page.html with its rows filled in."""
    folder, tall = Path(folder), read(HERE / 'heights.json'); (folder / 'img').mkdir(parents=True, exist_ok=True)
    small = lambda picture, name: fit(picture, min(picture.height, 420)).save(folder / 'img' / f'{name}.webp', quality=84, method=6)
    small(MAN, 'merc')
    change = lambda one: apart([tall[one['id']]['now'], tall[one['id']]['measured']])
    rows = sorted(read(HERE / 'key.json'), key=change, reverse=True)[:24]
    man = MAN.height / PER_CM; gap, wide = 14, 0
    for one in rows: wide = max(wide, MAN.width / PER_CM + 3 * gap + max(tall[one['id']][which] for which in ('now', 'measured')) * one['wide'])
    share = lambda cm: f'{cm / wide * 100:.2f}cqw'
    scene = lambda one, which, says: (f'<figure><div class="scene"><img src="img/merc.webp" alt="" style="height:{share(man)}"><img src="img/{one["id"]}.webp" alt="{html.escape(one["name"])}" style="height:{share(tall[one["id"]][which])}"></div>'
                                      f'<figcaption>{says} <b>{tall[one["id"]][which] / CM:.2f}</b></figcaption></figure>')
    cards = []
    for one in rows:
        small(cut(one['id']), one['id']); its = tall[one['id']]
        notes = [f'Measured {its["real"] / CM:.1f} mercs high, held here at the height of the largest boss.'] * (its['real'] > its['measured'] + 3) + ['The readings disagreed on this one.'] * (not its['sure'])
        cards.append(f'<article><h2>{html.escape(one["name"])}</h2><div class="two">{scene(one, "now", "Now")}{scene(one, "measured", "Measured")}</div>' + (f'<p>{" ".join(notes)}</p>' if notes else '') + '</article>')
    (folder / 'index.html').write_text((HERE / 'page.html').read_text().replace('{{rows}}', '\n'.join(cards)).replace('{{high}}', share(HIGHEST + 16)).replace('{{gap}}', share(gap)))
    print(json.dumps([{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]), sum(one.stat().st_size for one in (folder / 'img').iterdir()) // 1024, 'KB')


if __name__ == '__main__':
    {'page': lambda: page(sys.argv[2]), 'judge': judge, 'report': report, 'pick': pick, 'ask': lambda: [ask(way) for way in sys.argv[2]], 'settle': settle}[sys.argv[1]]()
