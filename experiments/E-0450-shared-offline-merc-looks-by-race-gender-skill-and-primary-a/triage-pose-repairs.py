"""Plan isolated first-attempt pose repairs from archived exports. No image edits."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import NamedTemporaryFile
from time import sleep

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/draws').resolve()
TRIAGE = (HERE / 'raw/repair-triage').resolve()
TOOLS = REPO / 'v6/tools/merc-looks'
sys.path[:0] = [str(TOOLS), str(REPO / 'tools')]
from art_vision import MODEL, read_luna
from cut import cut, guide_tone, source_image
from install import PORTRAITS, SPRITES
from review import REVIEW_FIELDS, portraits

ORDER = ('idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work',
         'work-b', 'walk', 'walk-b', 'windup', 'attack')
KEY = re.compile(r'[a-z]+-(?:man|woman)/[a-z0-9-]+')
CONTACT = 'Some frames touch their edge: '


def read(path, default=None):
    if default is not None and not path.is_file():
        return default
    return json.loads(path.read_text())


def atomic(path, item):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile('w', dir=path.parent, delete=False) as out:
        json.dump(item, out, indent=2)
        out.write('\n')
    Path(out.name).replace(path)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def base_hashes(work):
    hashes = {name: sha(work / name) for name in ('sheet.png', 'splash.png', 'spec.json', 'report.json', 'concept.json')}
    for role in (*SPRITES, *PORTRAITS):
        name = f'u-{role}.webp'
        with Image.open(work / name) as image:
            if image.format != 'WEBP' or 'A' not in image.getbands():
                raise ValueError(f'{name} is not an original alpha WebP')
            alpha = image.getchannel('A')
            lo, hi = alpha.getextrema()
            if lo > 20 or hi < 200:
                raise ValueError(f'{name} has no usable silhouette')
        hashes[name] = sha(work / name)
    if (work / 'u.fx.json').is_file():
        hashes['u.fx.json'] = sha(work / 'u.fx.json')
    return hashes


def expected_tool(spec):
    return re.split(r' (?:and|with) ', spec['gear'].split('. Finish the carried tools', 1)[0], maxsplit=1)[0].removeprefix('a ').removeprefix('an ')


def clip_contacts(work, report, roles):
    source, _ = source_image(work / 'sheet.png')
    _, guides, _ = cut.masks(source)
    trace = guide_tone(source)
    metrics = {}
    for role in roles:
        x, y, X, Y = report['checks']['frames'][role]['cell']
        box = source[y:Y, x:X]
        ink = (box[..., 3] > 40) & ~guides[y:Y, x:X] & ~trace[y:Y, x:X]
        opaque = (box[..., 3] >= 160) & ~trace[y:Y, x:X]
        edges = [ink[0], ink[:,0], ink[:,-1]]
        strong = [opaque[0],opaque[:,0],opaque[:,-1]]
        near = [opaque[1:5].any(0),opaque[:,1:5].any(1),opaque[:,-5:-1].any(1)]
        metrics[role] = {'strong_non_guide_at_edge': sum(int(x.sum()) for x in strong),
                         'weak_non_guide_near_art': sum(int((a & b).sum()) for a,b in zip(edges,near))}
    return metrics


def authored(spec, role):
    p = spec['poses']
    exact = {
        'idle': p['idle'], 'idle-b': 'On the same planted feet, raise the near forearm and lift the kit into ready position.',
        'walk': 'Stride right with near heel forward and opposite leg extended.', 'walk-b': 'Pass right on the far leg with the near knee lifted.',
        'leisure': p['leisure'], 'rest': f"{p['rest']['pose']} {p['rest']['a']}",
        'rest-b': f"{p['rest']['pose']} {p['rest']['b']}",
        'work': p['work']['a'], 'work-b': p['work']['b'],
        'serious': p['serious'], 'hurt': p['hurt'], 'celebrate': p['victory'],
        'windup': p['windup'], 'attack': p['attack'],
    }
    tool = expected_tool(spec)
    action = re.sub(r'\b(?:work kit|outdoor kit|ranged weapon|striking tool|working tool|signal gear|kit)\b',
                    lambda _: tool, exact[role], flags=re.I).strip(' .')
    if role in ('work', 'work-b'):
        task = {'short wooden peg mallet': 'bundle of shelter stakes', 'flat chisel': 'ore sample'}.get(tool)
        if role == 'work' and tool == 'short wooden peg mallet':
            action = 'Hold the short wooden peg mallet low in a planted stance, with the bundle of shelter stakes upright beside it'
        if role == 'work' and tool == 'flat chisel':
            action = 'Brace the ore sample low and raise the flat chisel in the other hand to shoulder height'
        action += f'. Show the {tool} unobscured in the working hand'
        if task:
            action += f', with the {task} distinct'

    action += '. Keep the whole figure, gear and limbs clear of the cell edges'
    if role == 'hurt':
        action += '. Keep hips and groin covered and, for a woman, the bust opaque and covered'
    return action + '.'


def baseline_read(work, key, hashes, native_roles, mode):
    folder = TRIAGE / 'assessments' / key
    path = folder / 'baseline.json'
    if path.exists():
        saved = read(path)
        if saved['sha256'] != hashes:
            raise ValueError('Baseline inputs changed since the one saved per-role read')
        return saved
    if (folder / 'assessment-attempt').exists():
        raise ValueError('A baseline read was started without a complete result; hold for inspection')
    folder.mkdir(parents=True, exist_ok=True)
    # Build a contact proof from the exact exports in the private assessment folder.
    for role in PORTRAITS:
        name = f'u-{role}.webp'
        target = folder / name
        if not target.exists():
            target.hardlink_to(work / name)
    portrait_board = portraits(folder)
    with (folder / 'assessment-attempt').open('x') as reserved:
        reserved.write('One saved Luna medium assessment of exact first-attempt exports.\n')
    prompt = f"""Inspect exact game-size first-attempt exports. Image 1 is the labeled game strip.
Image 2 is the exact splash and portraits. Image 3 is the immutable native sheet.
Known native boundary roles: {', '.join(native_roles) or 'none'}.
The authored main tool is {expected_tool(read(work / 'spec.json'))}.
For each of {', '.join(ORDER)} report status pass, repair, or uncertain and one concrete reason. Only mark repair for a visible localized defect: clipped character/tool, malformed pose, or missing principal tool in a role that uses it.
Cyan guide residue alone is not a drawing repair. Do not speculate about off-frame art. Compare paired actions, the consistent adult identity and scale, visible primary kit during its work/use, ground contact, strong ink and intact opaque coverage at bust and hips.
Return JSON only: {{"portraits":"pass|repair|uncertain", "identity":"pass|repair|uncertain", "roles":{{"idle":{{"status":"pass|repair|uncertain","reason":"..."}}}}}} for all 14 exact role keys. If you cannot certify a role as intact, mark uncertain."""
    meta = {}
    text = read_luna([work / 'game-strip.jpg', portrait_board, work / 'sheet.png'], prompt,
                     'Review the recorded first-attempt artwork and answer with JSON.', meta=meta)
    (folder / 'answer.txt').write_text(text + '\n')
    answer = json.loads(text.strip().removeprefix('```json').removesuffix('```').strip())
    if set(answer['roles']) != set(ORDER):
        raise ValueError('The saved read did not cover all 14 exact roles')
    if hashes != base_hashes(work):
        raise ValueError('The baseline changed while its exact cut assets were being reviewed')
    saved = {'sha256': hashes, 'model': MODEL, 'answer': answer, 'call': meta, 'mode': mode}
    atomic(path, saved)
    return saved


def plan(work, key, installed, assess=False):
    if key in installed or any((work / 'repair').glob('*/attempt')):
        return {'look': key, 'status': 'skip', 'reason': 'already installed or an edit already reserved'}
    replay_review_path = TRIAGE / 'replay' / key / 'review.json'
    replay_review = read(replay_review_path, {})
    if replay_review.get('ok') is False:
        return {'look': key, 'status': 'hold', 'reason': 'Final delivered review after deterministic replay did not pass',
                'review_source': str(replay_review_path), 'review_note': replay_review.get('notes', '')}
    result = read(work / 'result.json')
    report = read(work / 'report.json', {})
    review = read(work / 'review.json', {})
    checks = report.get('checks', {})
    flags = checks.get('flags', [])
    stage = result.get('stage')
    spec = read(work / 'spec.json')
    mode = None
    native = []
    metrics = {}
    if stage == 'review' and checks.get('ok') is True and review.get('model') == MODEL:
        failures = {field for field in REVIEW_FIELDS if review.get(field) is not True}
        if failures and failures <= {'kit', 'work'}:
            mode = 'work-kit'
    if stage == 'cut':
        if not flags or all(flag.startswith('A cyan line') for flag in flags):
            return {'look': key, 'status': 'deterministic-replay', 'reason': 'no proven art defect; inspect layout/registration'}
        if len(flags) == 1 and flags[0].startswith(CONTACT) and not checks.get('canvas_clip'):
            native = flags[0][len(CONTACT):].split(', ')
            if not 1 <= len(native) <= 3 or any(role not in ORDER for role in native):
                return {'look': key, 'status': 'hold', 'reason': 'native contacts are too broad or unrecognized'}
            metrics = clip_contacts(work, report, native)
            if not any(row['strong_non_guide_at_edge'] for row in metrics.values()):
                if all(not row['weak_non_guide_near_art'] for row in metrics.values()):
                    return {'look': key, 'status': 'deterministic-replay', 'contacts': metrics,
                            'reason': 'the boundary contacts lack opaque non-guide artwork'}
            mode = 'isolated-clip'
    if mode is None:
        return {'look': key, 'status': 'hold', 'reason': 'portraits, scale, multiple independent defects or an indeterminate baseline'}
    hashes = base_hashes(work)
    review_source = str(work / 'review.json') if review else None
    if review:
        art_hashes = {k:v for k,v in hashes.items() if k.endswith('.webp')}
        if review.get('sha256') != art_hashes:
            raise ValueError('Saved review does not hash-match all 19 baseline exports')
        hashes['review.json'] = sha(work / 'review.json')
    # An explicitly named missing tool in both work frames establishes that pair only.
    note = review.get('notes', '')
    tool_in_note = expected_tool(spec).casefold() in note.casefold() or ' '.join(expected_tool(spec).casefold().split()[-2:]) in note.casefold()
    work_only = mode == 'work-kit' and bool(re.search(r'\bwork frames\b', note, re.I)) and tool_in_note
    verdicts = {role: {'status': 'repair' if role in ('work', 'work-b') else 'pass',
                       'reason': note if role in ('work', 'work-b') else 'Passed unrelated original game-size checks'}
                for role in ORDER} if work_only else None
    if verdicts is None:
        assessment = TRIAGE / 'assessments' / key / 'baseline.json'
        if not assess and not assessment.exists():
            return {'look': key, 'status': 'baseline-needed', 'class': mode, 'native_roles': native, 'contacts': metrics}
        baseline = baseline_read(work, key, {k:v for k,v in hashes.items() if k != 'review.json'}, native, mode)
        review_source = str(assessment)
        hashes['assessment'] = sha(assessment)
        answer = baseline['answer']
        verdicts = answer['roles']
        if answer['portraits'] != 'pass' or answer['identity'] != 'pass':
            return {'look': key, 'status': 'hold', 'reason': 'portrait or identity baseline did not pass'}
    if any(v.get('status') not in ('pass','repair') or not v.get('reason') for v in verdicts.values()):
        return {'look': key, 'status': 'hold', 'reason': 'per-role baseline is indeterminate', 'roles': verdicts}
    roles = [role for role in ORDER if verdicts[role]['status'] == 'repair']
    if not roles and mode == 'isolated-clip' and not any(row['strong_non_guide_at_edge'] for row in metrics.values()):
        return {'look': key, 'status': 'deterministic-replay', 'contacts': metrics, 'baseline': review_source,
                'reason': 'All exact delivered roles passed; no confirmed drawing repair'}
    if not roles or len(roles) > 5 or (native and not set(native) <= set(roles)):
        return {'look': key, 'status': 'hold', 'reason': 'could not verify a complete isolated affected scope', 'roles': verdicts}
    anchor = next((role for role in ('idle', 'idle-b', 'serious', 'walk') if role not in roles), None)
    if not anchor:
        return {'look': key, 'status': 'hold', 'reason': 'no suitable unchanged anchor'}
    return {'version': 1, 'look': key, 'status': 'ready', 'class': mode, 'anchor': anchor, 'roles': roles,
            'edits': {role: authored(spec, role) for role in roles},
            'baseline': {'path': str(work), 'sha256': hashes, 'review_source': review_source,
                         'native_exceptions': {flags[0]: native} if native else {}},
            'evidence': {'tool': expected_tool(spec), 'original_note': note, 'roles': verdicts, 'contacts': metrics}}


def read_only_watch(limit):
    command = ['systemctl', '--user', 'show', 'airaider-e0450-production.service', '-p', 'InvocationID', '--value']
    invocation = subprocess.check_output(command, text=True).strip()
    if not invocation:
        raise ValueError('No active E-0450 production invocation to follow')
    cache = {}
    while True:
        installed = read(TOOLS / 'installed.json')
        counts = Counter()
        lanes = {'ready': [], 'baseline-needed': [], 'deterministic-replay': []}
        for result in sorted(RUN.glob('*/*/result.json'), key=lambda path: path.stat().st_mtime, reverse=True):
            work = result.parent
            key = work.relative_to(RUN).as_posix()
            sources = [result, work / 'review.json', work / 'report.json',
                       TRIAGE / 'assessments' / key / 'baseline.json',
                       TRIAGE / 'replay' / key / 'review.json']
            stamp = (key in installed, any((work / 'repair').glob('*/attempt')),
                     *(path.stat().st_mtime_ns if path.exists() else 0 for path in sources))
            if key in cache and cache[key][0] == stamp:
                row = cache[key][1]
            else:
                try:
                    row = plan(work, key, installed)
                except (OSError, TypeError, KeyError, ValueError) as error:
                    row = {'look': key, 'status': 'hold', 'reason': str(error)}
                cache[key] = (stamp, row)
            status = row['status']
            counts[status] += 1
            if status in lanes and len(lanes[status]) < limit:
                lanes[status].append(row)
        atomic(TRIAGE / 'watch-snapshot.json',
               {'production_invocation': invocation, 'counts': dict(counts), 'candidates': lanes})
        if subprocess.check_output(command, text=True).strip() != invocation:
            return
        sleep(60)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--look', action='append', default=[])
    parser.add_argument('--assess', action='store_true', help='Read only these explicit baseline exports once with Luna medium')
    parser.add_argument('--write', action='store_true', help='Archive ready plans; existing plans are immutable')
    parser.add_argument('--watch', action='store_true', help='Follow one active production invocation without assessments, edits or plan release')
    parser.add_argument('--ready-only', action='store_true', help='List only evidence-backed candidates')
    parser.add_argument('--limit', type=int, help='Maximum number of returned records')
    args = parser.parse_args()
    if args.limit is not None and args.limit < 1:
        parser.error('--limit must be positive')
    if args.watch:
        if args.assess or args.write or args.look or args.ready_only:
            parser.error('--watch is a read-only production scan')
        return read_only_watch(args.limit or 12)
    if args.assess and not args.look:
        parser.error('--assess requires explicit --look IDs')
    installed = read(TOOLS / 'installed.json')
    candidates = args.look or sorted(path.parent.relative_to(RUN).as_posix() for path in RUN.glob('*/*/result.json'))
    outcomes = []
    for key in candidates:
        if not KEY.fullmatch(key):
            parser.error('Invalid look ID')
        try:
            row = plan(RUN / key, key, installed, args.assess)
            if args.write and row['status'] == 'ready':
                path = TRIAGE / 'plans' / (key + '.json')
                if path.exists() and read(path) != row:
                    raise ValueError('An earlier immutable plan differs')
                if not path.exists():
                    atomic(path, row)
                row = {**row, 'plan_path': str(path)}
        except (OSError, TypeError, KeyError, ValueError) as error:
            row = {'look': key, 'status': 'hold', 'reason': str(error)}
        if not args.ready_only or row['status'] == 'ready':
            outcomes.append(row)
        if args.limit and len(outcomes) == args.limit:
            break
    print(json.dumps(outcomes, indent=2))


if __name__ == '__main__':
    main()
