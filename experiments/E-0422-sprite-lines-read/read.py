"""E-0422: the merged sprite read (the ground line, the standing head line and the effects read in one call), run on Haiku,
gpt-6-luna and gpt-6.1-sol over the same montages (tools/fx-read.py's montage and prompt, plus the two line fields).

  python3 read.py <model> [rep] [set ...]      model: haiku | luna | sol ; rep: 1, 2, ... (a repeat read for the jitter)
Raw answers, usage and seconds go to reads/<model>/<set>-g<i>-r<rep>.json (cached: an existing file is not asked again).
The OpenAI key is read from the repo's .env and never printed.
"""
import base64, importlib.util, json, os, re, subprocess, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '../..'))
spec = importlib.util.spec_from_file_location('fxread', os.path.join(REPO, 'tools/fx-read.py')); fx = importlib.util.module_from_spec(spec); spec.loader.exec_module(fx)
SETS = json.load(open(os.path.join(HERE, 'sets.json')))

LINES = '''- "stand": the height line, as [x, y]: the top of the head where it would be if the character stood up straight in its normal standing pose, at the size it is drawn in this cell. On a standing cell it is the top of the head itself: the skull with the hair lying on it, not ears, horns, a hat or helmet, a crest, a plume, hair sticking up, or anything held up. On a crouching, lunging, kneeling, sitting or lying cell, picture the character standing up on its ground point and give the point straight above the ground point where the top of its head would then be (y may be below 0 when that is above the cell). A creature with no head on top (a slime, a serpent) gives the top of its body at rest.
- "pose": one of standing, walking, crouching, lunging, kneeling, sitting, lying, flying.
'''
PROMPT = fx.PROMPT.replace('- "items":', LINES + '- "items":', 1).replace(
    '{{"cell": "attack", "points"', '{{"cell": "attack", "pose": "lunging", "stand": [0.48, 0.12], "points"', 1)
SYSTEM = 'You locate points on game character sprites and answer with JSON only.'
RULER = """The SECOND image is the top of the character's "idle" frame at full size, with a ruler on both sides: a tick every 5 px and a number every 25 px, the numbers counting px from the top of that frame.

Also give "skull_top": the ruler number (px) at the top of the character's head in that second image: the skull with the hair lying on it. Not ears, horns, a hat's or helmet's crest, a plume, spikes, hair sticking up, or anything held up; a helmet's dome counts. A four-legged creature: the top of its head as it stands on four legs. A creature with no head on top (a slime): the top of its body (a helmet on it counts). Read it to 5 px. Put "skull_top" at the top level of the JSON, beside "cells"."""
MODELS = {'luna': 'gpt-6-luna', 'sol': 'gpt-6.1-sol'}
PRICE = {'haiku': (0.10, 0.50), 'luna': (0.10, 0.50), 'sol': (2.0, 10.0)}  # USD per million tokens in / out (list prices, 2026-12)


def key():
    for line in open(os.path.join('/home/irvan/airaider/.env')):
        if line.startswith('OPENAI_API_KEY='): return line.split('=', 1)[1].strip().strip('"')
    raise SystemExit('no key')


def prompt_for(roles, hint):
    return PROMPT.format(n=len(roles), names=', '.join(roles), types=', '.join(f'{k} ({v})' for k, v in fx.TYPES.items()),
                         hint=f'What this character is: {hint}\n\n' if hint else '')


def ask_openai(model, img, text):
    body = {'model': MODELS[model], 'reasoning_effort': os.environ.get('EFFORT', 'low'), 'response_format': {'type': 'json_object'},
            'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': [
                {'type': 'image_url', 'image_url': {'url': 'data:image/jpeg;base64,' + base64.b64encode(open(img, 'rb').read()).decode(), 'detail': 'high'}},
                {'type': 'text', 'text': text}]}]}
    req = urllib.request.Request('https://api.openai.com/v1/chat/completions', data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json', 'authorization': 'Bearer ' + key()})
    j = json.load(urllib.request.urlopen(req, timeout=300))
    u = j.get('usage', {})
    return j['choices'][0]['message']['content'], u.get('prompt_tokens', 0), u.get('completion_tokens', 0), u


def ask_haiku(img, text):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [
        {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(open(img, 'rb').read()).decode()}},
        {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
                          '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', SYSTEM],
                         input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0422-'), timeout=300).stdout
    res = [json.loads(l) for l in out.strip().split('\n') if l.strip()]
    res = [o for o in res if o.get('type') == 'result'][-1]
    u = res.get('usage', {})
    tin = u.get('input_tokens', 0) + u.get('cache_creation_input_tokens', 0) + u.get('cache_read_input_tokens', 0)
    return str(res['result']), tin, u.get('output_tokens', 0), {'usage': u, 'cli_cost': res.get('total_cost_usd'), 'modelUsage': res.get('modelUsage')}


def jobs(sel):
    for kind, K in SETS.items():
        for name, s in K['sets'].items():
            if sel and name not in sel and name.split('/')[0] not in sel: continue
            d = os.path.join(HERE, K['dir'], *name.split('/')[:-1]); prefix = name.split('/')[-1]
            for gi, g in enumerate(K['groups']):
                roles = [r for r in g if os.path.exists(os.path.join(d, f'{prefix}-{r}.webp'))]
                if roles: yield kind, name, gi, [(r, os.path.join(d, f'{prefix}-{r}.webp')) for r in roles], s['hint']


def one(model, rep, job):
    kind, name, gi, group, hint = job
    out = os.path.join(HERE, 'reads', model, f'{name.replace("/", "__")}-g{gi}-r{rep}.json')
    if os.path.exists(out): return 0.0
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img = os.path.join(HERE, 'raw', 'montages', f'{name.replace("/", "__")}-g{gi}.jpg')
    if not os.path.exists(img): fx.montage(group, img)
    text = prompt_for([r for r, _ in group], hint)
    for attempt in range(2):
        t0 = time.time()
        try:
            raw, tin, tout, extra = ask_haiku(img, text) if model == 'haiku' else ask_openai(model, img, text)
            m = re.search(r'\{[\s\S]*\}', raw); ans = json.loads(m.group(0))
            p = PRICE[model]; usd = (tin * p[0] + tout * p[1]) / 1e6
            json.dump({'set': name, 'kind': kind, 'group': gi, 'roles': [r for r, _ in group], 'model': model, 'rep': rep, 'seconds': round(time.time() - t0, 1),
                       'tokens_in': tin, 'tokens_out': tout, 'usd': round(usd, 6), 'extra': extra, 'answer': ans}, open(out, 'w'), indent=1)
            print(f'{model} r{rep} {name} g{gi}: {tin}/{tout} tok ${usd:.5f} {time.time() - t0:.0f}s', flush=True)
            return usd
        except Exception as e:
            print(f'{model} r{rep} {name} g{gi}: FAIL {str(e)[:160]}', flush=True)
    return 0.0


if __name__ == '__main__' and sys.argv[1].endswith('-v2'):
    pass
elif __name__ == '__main__':
    model, rep = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1
    sel = set(sys.argv[3:])
    js = list(jobs(sel))
    with ThreadPoolExecutor(3) as ex: total = sum(ex.map(lambda j: one(model, rep, j), js))
    print(f'{model} r{rep}: {len(js)} calls, ${total:.4f}')


def ruler_image(path, out):
    """The idle frame's top on a frame-px ruler (5 px ticks, a number every 25 px), scaled to about 700 px tall."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
    im = Image.open(path).convert('RGBA'); a = np.array(im)[..., 3] > 40; ys, xs = np.where(a)
    top, bot = int(ys.min()), int(ys.max()); fh = bot - top
    y0 = max(0, top - int(0.12 * fh)); y1 = min(im.height, top + int(0.45 * fh)); x0, x1 = max(0, int(xs.min()) - 10), min(im.width, int(xs.max()) + 10)
    crop = im.crop((x0, y0, x1, y1)); bg = Image.new('RGBA', crop.size, (110, 110, 110, 255)); bg.alpha_composite(crop)
    sc = 700 / crop.height; M = 70
    big = bg.resize((round(crop.width * sc), 700), Image.LANCZOS).convert('RGB')
    can = Image.new('RGB', (big.width + 2 * M, 700), (30, 30, 30)); can.paste(big, (M, 0)); d = ImageDraw.Draw(can)
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
    for y in range(y0 - y0 % 5 + 5, y1, 5):
        yy = round((y - y0) * sc); n = y % 25 == 0
        for xa, xb in ((M - (22 if n else 10), M), (M + big.width, M + big.width + (22 if n else 10))):
            d.line([(xa, yy), (xb, yy)], fill=(0, 255, 255), width=2 if n else 1)
        if n:
            d.text((2, yy - 9), str(y), fill=(255, 255, 0), font=F)
            d.text((M + big.width + 24, yy - 9), str(y), fill=(255, 255, 0), font=F)
            d.line([(M, yy), (M + big.width, yy)], fill=(0, 200, 200), width=1)
    can.save(out, quality=90)


def one_v2(model, rep, job):
    """v2: the montage plus the idle ruler (only on the montage that holds the idle frame)."""
    kind, name, gi, group, hint = job
    out = os.path.join(HERE, 'reads', model + '-v2' + os.environ.get('TAG', ''), f'{name.replace("/", "__")}-g{gi}-r{rep}.json')
    if os.path.exists(out): return 0.0
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img = os.path.join(HERE, 'raw', 'montages', f'{name.replace("/", "__")}-g{gi}.jpg')
    if not os.path.exists(img): fx.montage(group, img)
    idle = dict(group).get('idle'); imgs = [img]; text = prompt_for([r for r, _ in group], hint)
    if idle:
        rp = os.path.join(HERE, 'raw', 'montages', f'{name.replace("/", "__")}-ruler.jpg')
        if not os.path.exists(rp): ruler_image(idle, rp)
        imgs.append(rp); text = text.replace('Answer with only JSON:', RULER + '\n\nAnswer with only JSON:', 1)
    for attempt in range(2):
        t0 = time.time()
        try:
            raw, tin, tout, extra = (ask_haiku_n if model == 'haiku' else ask_openai_n)(model, imgs, text)
            m = re.search(r'\{[\s\S]*\}', raw); ans = json.loads(m.group(0))
            p = PRICE[model]; usd = (tin * p[0] + tout * p[1]) / 1e6
            json.dump({'set': name, 'kind': kind, 'group': gi, 'roles': [r for r, _ in group], 'model': model, 'rep': rep, 'seconds': round(time.time() - t0, 1),
                       'tokens_in': tin, 'tokens_out': tout, 'usd': round(usd, 6), 'extra': extra, 'answer': ans}, open(out, 'w'), indent=1)
            print(f'{model}-v2 r{rep} {name} g{gi}: {tin}/{tout} tok ${usd:.5f} {time.time() - t0:.0f}s skull_top={ans.get("skull_top")}', flush=True)
            return usd
        except Exception as e:
            print(f'{model}-v2 r{rep} {name} g{gi}: FAIL {str(e)[:160]}', flush=True)
    return 0.0


def ask_openai_n(model, imgs, text):
    body = {'model': MODELS[model], 'reasoning_effort': os.environ.get('EFFORT', 'low'), 'response_format': {'type': 'json_object'},
            'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': [
                *[{'type': 'image_url', 'image_url': {'url': 'data:image/jpeg;base64,' + base64.b64encode(open(i, 'rb').read()).decode(), 'detail': 'high'}} for i in imgs],
                {'type': 'text', 'text': text}]}]}
    req = urllib.request.Request('https://api.openai.com/v1/chat/completions', data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json', 'authorization': 'Bearer ' + key()})
    j = json.load(urllib.request.urlopen(req, timeout=300)); u = j.get('usage', {})
    return j['choices'][0]['message']['content'], u.get('prompt_tokens', 0), u.get('completion_tokens', 0), u


def ask_haiku_n(model, imgs, text):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [
        *[{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(open(i, 'rb').read()).decode()}} for i in imgs],
        {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
                          '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', SYSTEM],
                         input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0422-'), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    u = res.get('usage', {}); tin = u.get('input_tokens', 0) + u.get('cache_creation_input_tokens', 0) + u.get('cache_read_input_tokens', 0)
    return str(res['result']), tin, u.get('output_tokens', 0), {'usage': u, 'cli_cost': res.get('total_cost_usd'), 'modelUsage': res.get('modelUsage')}


def main_v2(model, rep, sel):
    js = [j for j in jobs(sel) if j[2] == 0]  # the idle montage only: the ruler rides with it
    with ThreadPoolExecutor(3) as ex: total = sum(ex.map(lambda j: one_v2(model, rep, j), js))
    print(f'{model}-v2 r{rep}: {len(js)} calls, ${total:.4f}')


if __name__ == '__main__' and sys.argv[1].endswith('-v2'):
    main_v2(sys.argv[1][:-3], int(sys.argv[2]) if len(sys.argv) > 2 else 1, set(sys.argv[3:]))
