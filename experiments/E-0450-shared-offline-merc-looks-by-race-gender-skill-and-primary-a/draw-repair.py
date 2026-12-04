"""Issue one subscription edit of explicitly named failed offline poses."""
import argparse
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import math
import os
from pathlib import Path
import re
import subprocess
from tempfile import NamedTemporaryFile

from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/draws').resolve()
CACHE = Path.home() / '.codex/generated_images'
POSES = {'idle', 'idle-b', 'walk', 'walk-b', 'rest', 'rest-b', 'work', 'work-b', 'leisure',
         'serious', 'celebrate', 'hurt', 'windup', 'attack'}
PORTRAITS = {'splash', 'face', 'face-happy', 'face-serious', 'face-shocked'}
PLAN_FILES = {f'u-{role}.webp' for role in POSES | PORTRAITS} | {
    'sheet.png', 'splash.png', 'spec.json', 'concept.json', 'u.fx.json', 'report.json', 'review.json',
}
INK_PATH = REPO / 'v5/src/unitart/prompts.ts'
ENV = {key: val for key, val in os.environ.items()
       if key not in {'OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'}}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def atomic_json(path, data):
    with NamedTemporaryFile('w', dir=path.parent, prefix=f'.{path.name}.', delete=False) as stream:
        json.dump(data, stream, indent=2)
        stream.write('\n')
        stream.flush()
        os.fsync(stream.fileno())
    Path(stream.name).replace(path)


def png_image(path, single_pose=True):
    with Image.open(path) as source:
        if source.format != 'PNG' or 'A' not in source.getbands():
            raise ValueError('The returned native file needs a real PNG alpha channel')
        result = source.convert('RGBA')
    alpha = result.getchannel('A')
    if alpha.getextrema() != (0, 255) or sum(alpha.histogram()[:21]) < result.width * result.height * .1:
        raise ValueError('The returned native PNG lacks the expected transparent canvas')
    bounds = alpha.point(lambda value: 255 if value > 20 else 0).getbbox()
    if single_pose and min(bounds[0], bounds[1], result.width - bounds[2], result.height - bounds[3]) < 1:
        raise ValueError('The native art reaches an outer canvas edge')
    return result, bounds


def events(path):
    if path.is_file():
        for line in path.read_text(errors='replace').splitlines():
            try:
                yield json.loads(line)
            except json.JSONDecodeError:
                continue


def paired_boxes(native):
    """Assign a two-figure strip to disjoint native boxes at its central clear gap."""
    alpha = native.getchannel('A').point(lambda value: 255 if value > 20 else 0)
    width, height = native.size
    column = alpha.getprojection()[0]
    first, last = round(width * .3), round(width * .7)
    gaps = [match.span() for match in re.finditer(b'\x00{10,}', bytes(column[first:last]))]
    if not gaps:
        raise ValueError('The figures need a verified central transparent gap')
    lo, hi = max(gaps, key=lambda gap: gap[1] - gap[0])
    split = first + (lo + hi) // 2
    boxes = ((0, 0, split, height), (split, 0, width, height))
    for box in boxes:
        bounds = alpha.crop(box).getbbox()
        if bounds is None or min(bounds[0], bounds[1], box[2] - box[0] - bounds[2],
                                 box[3] - box[1] - bounds[3]) < 5:
            raise ValueError('Each patch figure needs five clear native pixels inside its role box')
    return boxes


def inspect(scope):
    trace = list(events(scope / 'provider.jsonl'))
    sessions = {
        item['thread_id'] for item in trace
        if item.get('type') == 'thread.started' and re.fullmatch(r'[0-9a-f-]{36}', item.get('thread_id', ''))
    }
    candidates = [png for session in sessions for png in (CACHE / session).glob('*.png')
                  if png.is_file() and not png.is_symlink()]
    output = scope / 'replacement.png'
    status = 'ambiguous'
    native_hash = None
    error = None
    plan = scope / 'repair-plan.json'
    metadata = json.loads(plan.read_text()) if plan.is_file() else {}
    roles = metadata.get('roles', ['idle-b'])
    if len(sessions) == 1 and len(candidates) <= 1 and (output.exists() or candidates):
        candidate = output if output.exists() else candidates[0]
        native_hash = sha(candidate)
        try:
            native, bounds = png_image(candidate, len(roles) == 1)
            if candidates and sha(candidates[0]) != native_hash:
                raise ValueError('Saved image and the provider cache disagree')
            if not output.exists():
                os.link(candidate, output)
            native_hash = sha(output)
            triage = scope / 'triage-plan.json'
            if len(roles) == 2 and triage.is_file():
                boxes = paired_boxes(native)
                original = Path(metadata['triage_plan'])
                if json.loads(original.read_text()) != json.loads(triage.read_text()):
                    raise ValueError('Original triage plan changed after the repair was prepared')
                atomic_json(scope / 'patch.json', {'plan': str(original.resolve()),
                                                    'roles': dict(zip(roles, boxes))})
            status = 'native-ready'
        except (OSError, ValueError) as exc:
            error = str(exc)
            status = 'native-needs-review'
    elif not output.exists() and not candidates:
        # Only the tool or structured turn failures establish a provider hold.
        summaries = []
        for item in trace:
            event = item.get('type')
            tool = item.get('item', {})
            if event == 'turn.failed':
                summaries.append(str(item.get('error', '')))
            elif event == 'item.completed' and tool.get('type') in ('mcp_tool_call', 'tool_call'):
                summaries.append(str(tool.get('error') or ''))
        raw = '\n'.join(summaries)
        if re.search(r'usage_limit_reached|rate_limit_reached', raw, re.I):
            status = 'provider-limit'
        elif re.search(r'content_policy_violation|moderation_blocked', raw, re.I):
            status = 'moderation-hold'
    receipt = {'status': status, 'thread_ids': sorted(sessions), 'native_sha256': native_hash,
               'output_hint': str(candidates[0]) if len(candidates) == 1 else None,
               'trace': 'provider.jsonl', 'error': error}
    if status == 'native-ready':
        receipt.update(size=list(native.size), alpha_gt20_bbox=list(bounds))
    atomic_json(scope / 'receipt.json', receipt)
    return receipt


def prepare(work, scope, edits, anchor):
    order = tuple(edits)
    columns = 1 if len(order) == 1 else math.ceil(math.sqrt(len(order)))
    rows = math.ceil(len(order) / columns)
    if len(order) == 1:
        layout = 'One complete adult full-body game sprite centered with generous transparent clearance.'
    else:
        grid = f'{columns} columns and {rows} ' + ('row' if rows == 1 else 'rows')
        layout = (f'One patch sheet in {grid}; place the requested poses left to right, top to bottom. '
                  'Use wide gaps of clear transparency between full figures, with equal scale and generous outer clearance.')
    instructions = {role: description.rstrip('.').split('. ') for role, description in edits.items()}
    common = []
    while len(instructions) > 1 and all(len(lines) > 1 for lines in instructions.values()):
        ending = {lines[-1] for lines in instructions.values()}
        if len(ending) != 1:
            break
        common.insert(0, ending.pop())
        for lines in instructions.values():
            lines.pop()
    lines = [f'{role}: {". ".join(parts)}.' for role, parts in instructions.items()]
    if common:
        lines.append('Every listed pose: ' + '. '.join(common) + '.')
    changes = '\n'.join(lines)
    ink = INK_PATH.read_text().split("const INK = '", 1)[1].split("';", 1)[0]
    prompt = (
        'Edit the attached anchor into the following replacement game poses. Attachment 2 confirms the exact same identity. '
        'Keep the adult character’s face, physique, outfit, equipment, scale and facing. '
        f'{layout}\n{changes}\n{ink}\n'
        'Background: transparent everywhere outside each character and its carried objects.\n'
    )
    scope.mkdir(parents=True, exist_ok=True)
    references = []
    for role in (anchor, 'splash'):
        source = work / f'u-{role}.webp'
        reference = scope / f'{role}-reference.png'
        with Image.open(source) as decoded:
            rgba = decoded.convert('RGBA')
            rgba.save(reference)
        with Image.open(reference) as check:
            if check.convert('RGBA').tobytes() != rgba.tobytes():
                raise RuntimeError('The PNG reference differs from the verified input')
        references.append({'name': reference.name, 'source': str(source), 'sha256': sha(source)})
    (scope / 'prompt.txt').write_text(prompt)
    atomic_json(scope / 'repair-plan.json', {'roles': list(order), 'columns': columns, 'rows': rows,
                                             'references': references, 'prompt_words': len(prompt.split())})
    return [str(scope / reference['name']) for reference in references]


def launch(scope, references):
    output = scope / 'replacement.png'
    now = datetime.now(timezone.utc).isoformat()
    # Claim the only edit before starting the worker. Every exit retains this
    # marker, including interruption or a response with no local file.
    with (scope / 'attempt').open('x') as attempt:
        attempt.write(now + '\n')
        attempt.flush()
        os.fsync(attempt.fileno())
    attachments = [item for path in references for item in ('--image', path)]
    brief = (
        f'Submit {scope / "prompt.txt"} verbatim to the built-in Codex image edit tool one time. '
        'Use the two attached PNG paths in order as referenced_image_paths and set transparent_background true. '
        f'Save the exact native PNG from output_hint at {output}, hardlinking if possible. '
        'Report the original output_hint path or the exact provider failure. Use the subscription tool only.'
    )
    with (scope / 'provider.jsonl').open('xb') as stdout, (scope / 'provider.stderr').open('xb') as stderr:
        subprocess.run([ENV.get('CODEX_BIN') or 'codex', 'exec', '--json', '--ignore-user-config',
                        '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode',
                        '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"',
                        '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"',
                        '-s', 'danger-full-access', *attachments, '--', brief],
                       cwd=scope, env=ENV, stdin=subprocess.DEVNULL, stdout=stdout, stderr=stderr, check=False)
    return inspect(scope)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('look')
    scope_input = parser.add_mutually_exclusive_group(required=True)
    scope_input.add_argument('--pose', action='append', help='Explicit failed role and edit, ROLE=DESCRIPTION')
    scope_input.add_argument('--plan', type=Path, help='Ready triage plan pinned to its verified baseline hashes')
    parser.add_argument('--anchor', choices=sorted(POSES), default='idle')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--draw', action='store_true')
    mode.add_argument('--inspect', action='store_true')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-z]+-(?:man|woman)/[a-z0-9-]+', args.look):
        parser.error('Invalid offline look ID')
    work = RUN / args.look
    source_plan = None
    if args.plan:
        source_plan = json.loads(args.plan.read_text())
        if (source_plan.get('version') != 1 or source_plan.get('look') != args.look
            or source_plan.get('status') != 'ready'):
            parser.error('A ready plan for the specified look is required')
        baseline = source_plan.get('baseline', {})
        if Path(baseline.get('path', '')).resolve() != work.resolve():
            parser.error('The plan does not reference this original work directory')
        hashes = baseline.get('sha256', {})
        if hashes.keys() != PLAN_FILES:
            parser.error('The triage plan must pin all original exports, sources and review')
        for name, expected in hashes.items():
            if sha(work / name) != expected:
                parser.error(f'The planned baseline changed: {name}')
        args.anchor = source_plan['anchor']
        if args.anchor not in POSES:
            parser.error('Unknown anchor pose in the triage plan')
        args.pose = [f'{role}={source_plan["edits"][role]}' for role in source_plan['roles']]
        if not args.pose:
            parser.error('No failed poses in the triage plan')
    edits = {}
    for assignment in args.pose:
        role, sep, direction = assignment.partition('=')
        if not sep or role not in POSES or role in edits or not direction.strip():
            parser.error('--pose expects a unique failed ROLE=DESCRIPTION')
        edits[role] = direction.strip()
    spec = json.loads((work / 'concept.json').read_text())
    if spec['id'] != args.look:
        parser.error('Prepared look identity differs')
    repair = work / 'repair'
    scope = repair / '+'.join(edits)
    repair.mkdir(exist_ok=True)
    with (repair / 'operator.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.inspect:
            if not (scope / 'attempt').is_file():
                parser.error('No reserved edit matches this scope')
            result = inspect(scope)
        else:
            if any(repair.glob('*/attempt')) or any(repair.glob('*/replacement.png')):
                parser.error('This look already has a reserved or completed targeted edit')
            references = prepare(work, scope, edits, args.anchor)
            if source_plan:
                atomic_json(scope / 'triage-plan.json', source_plan)
                metadata = json.loads((scope / 'repair-plan.json').read_text())
                metadata['triage_plan'] = str(args.plan.resolve())
                atomic_json(scope / 'repair-plan.json', metadata)
            result = launch(scope, references) if args.draw else {'status': 'prepared', 'scope': str(scope)}
    print(json.dumps(result, indent=2))
    return 0 if result['status'] in ('native-ready', 'prepared') else 1


if __name__ == '__main__':
    raise SystemExit(main())
