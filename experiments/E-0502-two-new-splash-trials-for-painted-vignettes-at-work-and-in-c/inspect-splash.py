"""Check and present the native E-0502 splash images."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html import escape
import json
import os
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/vignette-pilot-v1').resolve(strict=True)
CUT = REPO / 'v5/server/unitart/cut.py'
NODE = Path.home() / '.nvm/versions/node/v22.15.0/bin'
ROLES = ('face', 'face-happy', 'face-serious', 'face-shocked')
CHECK_FIELDS = ('figure', 'action', 'setting', 'fade', 'portraits', 'style')
SYSTEM = 'Inspect the supplied game art. Return one JSON object.'
sys.path.insert(0, str(REPO / 'tools'))
from art_vision import read_luna


def load(path):
    return json.loads(path.read_text())


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def save(path, content):
    with path.open('x') as out:
        json.dump(content, out, indent=2)
        out.write('\n')


def percent(mask):
    return round(float(np.asarray(mask).mean()) * 100, 3)


def neutral(image, target):
    base = Image.new('RGBA', image.size, '#666666')
    Image.alpha_composite(base, image).convert('RGB').save(target)


def alpha_stats(alpha):
    return {'fully_transparent_percent': percent(alpha == 0), 'opaque_percent': percent(alpha == 255),
            'partial_percent': percent((alpha > 0) & (alpha < 255))}


def check(directory, plan):
    marker = directory / 'code-check.json'
    if marker.exists():
        result = load(marker)
        if any(digest(directory / name) != sha for name, sha in result['retained_sha256'].items()):
            raise ValueError('Saved code-checked bytes changed')
        return result
    outcome = load(directory / 'splash-outcome.json')
    admitted = outcome['returncode'] == 0
    source = directory / ('splash.png' if admitted else 'splash.candidate.png')
    if not source.exists():
        result = {'passed': False, 'message': 'The worker returned no native image.',
                  'returncode': outcome['returncode'], 'retained_sha256': outcome['sha256']}
        save(marker, result)
        return result
    if (digest(source) != outcome['sha256'][source.name]
            or digest(directory / 'splash-prompt.txt') != plan['input_sha256']['splash-prompt.txt']):
        raise ValueError('The draw receipt does not match the saved image and prompt')
    with Image.open(source) as native:
        mode = native.mode
        if native.format != 'PNG':
            raise ValueError('The source needs a native PNG')
        native = native.convert('RGBA')
    alpha = np.asarray(native.getchannel('A'))
    neutral(native, directory / 'native-neutral.png')
    native.getchannel('A').save(directory / 'native-alpha.png')
    files = [source.name, 'native-neutral.png', 'native-alpha.png']
    result = {'passed': False, 'size': list(native.size), 'source_mode': mode, 'native_alpha': alpha_stats(alpha)}
    if admitted:
        height = load(directory / 'spec.json')['height_cm']
        with (directory / 'cut.log').open('x') as log:
            subprocess.run([sys.executable, CUT, directory, str(height), '--no-ai', '--no-fx', '--part', 'splash'],
                           cwd=REPO, stdout=log, stderr=subprocess.STDOUT, check=True)
        checks = load(directory / 'report.json')['checks']
        geometry = checks['splash']
        left = alpha[:, :geometry['separator_px'][0]]
        bounds = [left[0, :], left[-1, :], left[:, 0], left[:, -1]]
        with Image.open(directory / 'u-splash.webp') as crop:
            crop = crop.convert('RGBA')
        neutral(crop, directory / 'vignette-neutral.png')
        result.update(
            passed=bool(checks['ok'] and geometry['separators_found'] == 1 and len(geometry['faces']) == 4
                        and geometry['faces_split']['how'] == 'empty-row gaps' and left.min() == 0 and left.max() >= 250),
            layout=geometry, layout_flags=checks['flags'], left_alpha=alpha_stats(left),
            left_edge_nonzero_pixels=dict(zip(('top', 'bottom', 'left', 'at_separator'),
                                              (int(np.count_nonzero(edge)) for edge in bounds))),
            cropped_alpha=alpha_stats(np.asarray(crop.getchannel('A'))),
        )
        files.extend(['report.json', 'u-splash.webp', 'vignette-neutral.png', *(f'u-{role}.webp' for role in ROLES)])
    result['retained_sha256'] = {name: digest(directory / name) for name in files}
    save(marker, result)
    return result


def read(directory, plan):
    code = check(directory, plan)
    if not code['passed']:
        return {'status': 'held in code checks'}
    receipt_path = directory / 'combined-review.json'
    if receipt_path.exists():
        return load(receipt_path)
    spec = load(directory / 'spec.json')
    scene = spec['poses']['splash']
    system = SYSTEM
    prompt = f"""Judge one painted fantasy character splash and its four portraits.
Image 1 shows the complete native sheet over neutral gray. Image 2 shows the cropped splash over neutral gray.
Image 3 shows the original alpha channel, black clear and white opaque.
Expected action and setting: {scene}
Return these booleans and a short notes string.
figure: the complete adult figure and face read clearly.
action: the stated action and held equipment are legible and physically coherent.
setting: the named objects and place form a readable partial painted setting behind the figure.
fade: the painted setting fades to true alpha clear of the borders and separator.
portraits: four separate head portraits preserve the character and have no setting behind them.
style: the splash has rich painted shading and clean anime linework."""
    names = ('native-neutral.png', 'vignette-neutral.png', 'native-alpha.png')
    proof = {'sources_sha256': code['retained_sha256'], 'prompt_sha256': plan['input_sha256']['splash-prompt.txt'],
             'images': {name: digest(directory / name) for name in names},
             'system': system, 'prompt': prompt, 'word_count': len(prompt.split())}
    save(directory / 'combined-review-claim.json', proof)
    call = {}
    try:
        answer = read_luna([directory / name for name in names], prompt, system, timeout=300, meta=call)
    except (RuntimeError, OSError) as error:
        result = {**proof, 'status': 'provider held', 'error': str(error), 'call': call}
    else:
        if any(digest(directory / name) != sha for name, sha in proof['sources_sha256'].items()):
            raise ValueError('The exact image bytes changed during the combined read')
        try:
            parsed = json.loads(answer[answer.index('{'):answer.rindex('}') + 1])
        except ValueError:
            parsed = {}
        result = {**proof, 'status': 'passed' if all(parsed.get(key) is True for key in CHECK_FIELDS) else 'held',
                  'call': call, 'answer': answer, 'answers': parsed}
    save(receipt_path, result)
    return result


def gallery(plan):
    cards = []
    for name, row in plan['cases'].items():
        work = RUN / name
        code = check(work, row)
        review = load(work / 'combined-review.json') if (work / 'combined-review.json').is_file() else {}
        status = review.get('status', 'code hold' if not code['passed'] else 'review pending')
        if (work / 'native-neutral.png').is_file():
            views = f'<figure><img src="{name}/native-neutral.png" alt="Full sheet over gray"><figcaption>Full sheet over neutral gray</figcaption></figure>'
            if (work / 'u-splash.webp').is_file():
                views += f'<figure><img class="alpha" src="{name}/u-splash.webp" alt="Transparent vignette crop"><figcaption>Exact transparent splash crop</figcaption></figure>'
                views += f'<figure><img src="{name}/vignette-neutral.png" alt="Vignette on gray"><figcaption>Splash over neutral gray</figcaption></figure>'
            raw = 'splash.png' if (work / 'splash.png').is_file() else 'splash.candidate.png'
            links = f'<p><a href="{name}/{raw}">Native PNG</a> · <a href="{name}/native-alpha.png">Alpha channel</a></p>'
        else:
            views, links = '', ''
        note = review.get('answers', {}).get('notes') or ' '.join(code.get('layout_flags', [])) or code.get('message', '')
        evidence = ''
        if code.get('left_alpha'):
            edge_gap = code['layout']['splash']['margins_px']['right_to_separator']
            clear = code['left_alpha']['fully_transparent_percent']
            evidence = f'<p>Native left panel {clear:g}% fully transparent. Drawn pixels clear the separator by {edge_gap} px.</p>'
        note_label = 'Combined visual read' if review else 'Check'
        cards.append(f'<section><h2>{escape(name.title())}</h2><p>{escape(row["look"])} · {escape(status)}</p>'
                     f'{evidence}<p>{note_label} — {escape(str(note))}</p><div>{views}</div>{links}</section>')
    style = """body{margin:32px auto;padding:0 18px;max-width:1350px;background:#27272a;color:#f3efe8;font:16px system-ui}
div{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));align-items:end}
figure{margin:0}img{display:block;max-width:100%;height:auto}a{color:#b6defd}
.alpha{background:repeating-conic-gradient(#999 0% 25%,#bbb 0% 50%) 50%/20px 20px}"""
    target = RUN / 'index.html'
    with target.open('x') as page:
        page.write(f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
                   f'<title>Painted splash vignette trial</title><style>{style}</style><h1>Painted splash vignette trial</h1>{"".join(cards)}</html>\n')
    print(target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('check', 'read', 'gallery'))
    args = parser.parse_args()
    plan = load(RUN / 'plan.json')
    if set(plan['cases']) != {'forge', 'fencing'} or plan['maximum_combined_reads'] != 2:
        raise ValueError('Expected the bounded two-splash plan')
    if not (RUN / 'draw-finished.json').is_file():
        raise ValueError('The two source attempts must end before inspection')
    if args.action == 'gallery':
        gallery(plan)
        return
    if args.action == 'read':
        os.environ.update(AIRAIDER_VISION='luna', CODEX_BIN=str(NODE / 'codex'), PATH=f'{NODE}:{os.environ["PATH"]}')
        os.environ.pop('CODEX_THREAD_ID', None)
    operation = read if args.action == 'read' else check
    with ThreadPoolExecutor(max_workers=2 if args.action == 'read' else 1) as pool:
        items = {name: pool.submit(operation, RUN / name, row) for name, row in plan['cases'].items()}
        for name, future in items.items():
            result = future.result()
            print(json.dumps({'case': name, **{k: v for k, v in result.items() if k in ('passed', 'status', 'size',
                  'native_alpha', 'left_alpha', 'left_edge_nonzero_pixels', 'layout_flags', 'answers', 'error')}}), flush=True)


if __name__ == '__main__':
    main()
