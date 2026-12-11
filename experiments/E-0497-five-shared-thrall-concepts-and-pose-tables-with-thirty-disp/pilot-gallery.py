"""Build a local pilot contact sheet from exact stock and verified delivery images."""
import argparse
from html import escape
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory

import pilot

sys.path.insert(0, str(pilot.TOOLS))
from thrall_review import check_code_evidence, verified
from cut import game_strip

ROLES = ('splash', 'face', 'face-happy', 'face-serious', 'face-shocked', 'idle', 'idle-b', 'leisure',
         'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack')
TITLE = {'wolfkin-man/thrall-cooking': 'Wolfkin man · Cooking', 'dragonkin-woman/thrall-magic': 'Dragonkin woman · Magic'}
STYLE = """
body { margin: 36px auto; padding: 0 20px; max-width: 1400px; color: #f3efe8; background: #343438;
       font: 16px/1.45 system-ui, sans-serif; }
h1, h2, h3 { line-height: 1.15; }
section, article { margin-bottom: 36px; }
article { padding-top: 8px; border-top: 1px solid #747177; }
details { margin: 12px 0 22px; }
table { border-collapse: collapse; }
th, td { text-align: left; padding: 4px 18px 4px 0; vertical-align: top; }
img { display: block; max-width: 100%; height: auto; object-fit: contain; }
figure { margin: 0; }
.top { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: end; max-width: 640px; }
.top figure:first-child img { max-height: 400px; margin: auto; }
.faces { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.native { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.strip { margin-top: 18px; }
figcaption { color: #e1d9cf; font-size: .9rem; text-align: center; }
"""


def copy_image(source, destination):
    shutil.copyfile(source, destination)
    if pilot.digest(source) != pilot.digest(destination):
        raise ValueError(f'{source}: gallery copy differs')


def held_card(key, look, work, result, destinations):
    slug = key.replace('/', '-')
    worker_messages = [path.read_text() for path in work.glob('*-worker.txt')]
    limited = any(pilot.producer.PROVIDER_LIMIT.search(message) for message in worker_messages)
    stage = result.get('stage')
    if limited:
        status = 'Image request declined by the image service usage limit'
    elif stage:
        status = f'Held during {stage.replace("-", " ")}'
    else:
        status = 'Unstarted when the pilot stopped'
    report = pilot.read(work / 'report.json', {})
    review = pilot.read(work / 'review.json', {})
    flags = report.get('checks', {}).get('flags', [])
    detail = result.get('detail', '').strip().splitlines()
    issue = review.get('notes') or ' '.join(flags) or (detail[-1] if stage and detail and not limited else '')
    if (work / 'sprite-read.json').exists():
        check_code_evidence(work)
        receipt = pilot.read(work / 'sprite-read.json')
        strip = work / 'game-strip.jpg'
        if receipt['images'][strip.name] != pilot.digest(strip):
            raise ValueError(f'{key}: held strip differs from the combined review image')
        return card(key, look, work / 'u', 'Held after combined sprite review · splash and faces pending',
                    destinations, strip, issue)
    images = []
    for role in ('splash', 'sheet'):
        source = work / f'{role}.png'
        if source.is_file():
            target = destinations / f'{slug}-held-{role}.png'
            copy_image(source, target)
            images.append(f'<figure><img src="images/{target.name}" alt="Held native {role}">'
                          f'<figcaption>Held native {role} · review pending</figcaption></figure>')
    return (f'<article><h3>{escape(look["name"])}</h3><p>{escape(look["concept"])}</p>'
            f'<p>{escape(status)}</p>{f"<p>{escape(issue)}</p>" if issue else ""}'
            f'<div class="native">{"".join(images)}</div></article>')


def card(key, look, path, reviewed, destinations, strip, issue=''):
    slug = key.replace('/', '-')
    images = {}
    for role in ROLES[:5]:
        source = Path(f'{path}-{role}.webp')
        destination = destinations / f'{slug}-{role}.webp'
        copy_image(source, destination)
        label = escape(role.replace('-', ' ').capitalize())
        images[role] = (f'<figure class="{role}"><img loading="lazy" src="images/{destination.name}" alt="{label}">'
                        f'<figcaption>{label}</figcaption></figure>')
    faces = ''.join(images[role] for role in ROLES[1:5])
    overview = destinations / f'{slug}-sprites.jpg'
    if strip is None:
        with TemporaryDirectory(prefix='thrall-stock-gallery-') as folder:
            staged = Path(folder)
            for role in ROLES[5:]:
                (staged / f'u-{role}.webp').symlink_to(Path(f'{path}-{role}.webp'))
            game_strip(staged)
            copy_image(staged / 'game-strip.jpg', overview)
    else:
        copy_image(strip, overview)
    restraint = look['restraint']['worn'] or 'Unbound'
    return (f'<article><h3 id="{slug}">{escape(look["name"])}</h3><p>{escape(look["concept"])}</p>'
            f'<p>{escape(restraint)} · {reviewed}</p>'
            f'{f"<p>{escape(issue)}</p>" if issue else ""}'
            f'<div class="top">{images["splash"]}<div class="faces">{faces}</div></div>'
            f'<img class="strip" src="images/{overview.name}" alt="Fourteen labelled animation poses"></article>')


def build(destination):
    plan = pilot.read(pilot.RUN / 'plan.json')
    status = pilot.read(pilot.RUN / 'finished.json')
    gallery = destination / 'images'
    gallery.mkdir(parents=True)
    bodies = []
    for group, mapping in plan['groups'].items():
        rows, cards = [], []
        for key in mapping['looks']:
            work = pilot.RUN / key
            strip = None
            if key in plan['stock']:
                look = plan['stock'][key]
                prefix = pilot.REPO / 'v5/public/img/units' / look['legacyKey']
                label = 'Preserved stock'
                bound = plan['stock_sha256'][key]
                if bound != pilot.hashes(pilot.REPO, bound):
                    raise ValueError(f'{key}: stock files differ from the frozen pilot')
            else:
                look = pilot.read(work / 'concept.json')
                result = pilot.read(work / 'result.json', {})
                prefix = work / 'u'
                label = 'Sprites reviewed · splash and faces pending'
            rows.extend((disposition, look['name']) for disposition, assigned in mapping['dispositions'].items() if assigned == key)
            if key not in plan['stock']:
                if result.get('stage') != 'verified':
                    cards.append(held_card(key, look, work, result, gallery))
                    continue
                verified(work)
                strip = work / 'game-strip.jpg'
            cards.append(card(key, look, prefix, label, gallery, strip))
        table = ''.join(f'<tr><td>{escape(disposition)}</td><td>{escape(name)}</td></tr>' for disposition, name in sorted(rows))
        bodies.append(f'<section><h2>{TITLE[group]}</h2><details><summary>Thirty disposition assignments</summary>'
                      f'<table><tr><th>Disposition</th><th>Look</th></tr>{table}</table></details>{"".join(cards)}</section>')
    draws = sum(status['requests'].values())
    reads = status['luna_receipts']
    passes = status['results'].get('verified', 0)
    holds = status['planned'] - passes - status['results'].get('unstarted', 0)
    meter_before, meter_after = (pilot.read(pilot.RUN / f'quota-{phase}.json') for phase in ('before', 'after'))
    if meter_before.get('resets_at') == meter_after.get('resets_at') and 'used_percent' in meter_before and 'used_percent' in meter_after:
        meter = (f'<p>Weekly subscription allowance remaining across account activity '
                 f'{100 - meter_before["used_percent"]}% → {100 - meter_after["used_percent"]}%.</p>')
    else:
        meter = '<p>Weekly subscription snapshots were unavailable or covered different windows.</p>'
    (destination / 'index.html').write_text(
        f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
        f'<title>Shared thrall looks pilot</title><style>{STYLE}</style><h1>Shared thrall looks pilot</h1>'
        f'<p>{draws} source requests · {reads} combined sprite reads</p>'
        f'<p>{passes} verified fresh looks · {holds} held · {status["stock"]} preserved stock sets</p>'
        f'{meter}{"".join(bodies)}</html>\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path, help='Fresh gallery directory')
    parser.add_argument('--version', type=int, default=1)
    args = parser.parse_args()
    pilot.RUN = pilot.RAW / f'thrall-pilot-v{args.version}'
    build(args.destination)
