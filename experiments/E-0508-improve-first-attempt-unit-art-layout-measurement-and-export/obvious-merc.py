"""Continue the merc queue with the obvious-defect profile for fresh reviews."""

import argparse
from contextlib import ExitStack
from hashlib import sha256
from importlib import import_module
import fcntl
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from time import monotonic, sleep

progress = import_module('progress-merc')
monitor = import_module('monitor-merc')
policy, run, pilot, trial = progress.policy, progress.run, progress.pilot, progress.trial
read, digest, once, hashes = policy.read, policy.digest, policy.once, policy.hashes
SCRIPT = Path(__file__).resolve()
PREVIOUS = progress.RUN
PREVIOUS_UNIT = progress.UNIT + '.service'
PREVIOUS_SHA = '9f7babce0eb79a7f7d4565dd11d69dfa37a8538c1be3dcf4176866c30b57bff9'
RUN = PREVIOUS.with_name('fresh-production-v8')
CAPTURE = RUN / 'capture.json'
REVIEW_RUNTIME = RUN / 'runtime'
REVIEW_FILE = str(pilot.tool_path('merc') / 'sprite_review.py')
PROFILE = 'obvious-defects-v1'
RESPONSE = 'obvious-findings-v1'
UNIT = 'airaider-e0508-merc-continuation-v8'
SLOTS = progress.SLOTS
PILOT_REVIEW = pilot.review
LEGACY_RESPONSE_CHECK = policy.base.followup.check_response
REVIEW_ATTEMPTS = ('sprite-review-request.json', 'sprite-read.json', 'sprite-read-inflight.json',
                   'sprite-review.log', 'review.json')
RETAINED = (*REVIEW_ATTEMPTS, 'result.json', 'pilot-result.json', 'sprite-prepared.json',
            *(f'{role}{suffix}' for role in run.receipt.ROLES for suffix in
              ('.png', '-request.json', '-outcome.json', '.attempt', '.hold', '.candidate.png')))


def previous_plan(require_live_publication=False):
    path = PREVIOUS / 'capture.json'
    if digest(path) != PREVIOUS_SHA:
        raise ValueError('The prior capture changed')
    plan = read(path)
    live = plan['code_sha256']
    if require_live_publication:
        live = {**live, **plan['publication_sha256']}
    if (plan['slots'] != {'merc': list(SLOTS)} or plan['kind'] != 'merc'
            or hashes(policy.RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or hashes(pilot.REPO, live) != live
            or plan['renderer_index_sha256'] != policy.base.render_hashes(('merc',))):
        raise ValueError('The prior capture no longer matches its inherited inputs')
    return plan


def committed_file(revision, path):
    return subprocess.check_output(['git', 'show', f'{revision}:{path}'], cwd=pilot.REPO)


def capture(revision):
    old = previous_plan(require_live_publication=True)
    pilot.stopped_units()
    if (policy.service_state(PREVIOUS_UNIT).get('ActiveState') != 'active'
            or (PREVIOUS / 'stop').exists()):
        raise ValueError('The prior queue is unavailable for handover')
    if not revision or len(revision) != 40 or subprocess.check_output(
            ['git', 'rev-parse', f'{revision}^{{commit}}'], cwd=pilot.REPO, text=True).strip() != revision:
        raise ValueError('Capture requires the full reviewed source commit')
    controls = {str(path.relative_to(pilot.REPO)): digest(path)
                for path in (SCRIPT, Path(monitor.__file__).resolve())}
    if any(sha256(committed_file('HEAD', path)).hexdigest() != sha for path, sha in controls.items()):
        raise ValueError('Commit the v8 handover and monitor helpers before capture')
    reviewed = committed_file(revision, REVIEW_FILE)
    review_sha = sha256(reviewed).hexdigest()
    if review_sha == old['source_sha256'][REVIEW_FILE]:
        raise ValueError('The reviewed commit has no new sprite policy')
    overlay = {**old['source_sha256'], REVIEW_FILE: review_sha}
    plan = {**old, 'code_sha256': {**old['code_sha256'], **controls},
            'publication_sha256': {**old['publication_sha256'], REVIEW_FILE: review_sha},
            'review_runtime_sha256': overlay, 'review_profile': PROFILE, 'review_commit': revision,
            'previous_capture_sha256': PREVIOUS_SHA, 'captured_at': trial.timestamp()}
    with TemporaryDirectory(dir=RUN.parent, prefix='fresh-merc-capture-') as temp:
        scratch = Path(temp)
        replacement = scratch / 'capture'
        runtime = replacement / 'runtime'
        for path in overlay:
            target = runtime / path
            target.parent.mkdir(parents=True, exist_ok=True)
            if path == REVIEW_FILE:
                target.write_bytes(reviewed)
            else:
                shutil.copyfile(policy.RUNTIME / path, target)
        if hashes(runtime, overlay) != overlay:
            raise ValueError('The new frozen review runtime changed during capture')
        (runtime / 'v5/node_modules').symlink_to((policy.RUNTIME / 'v5/node_modules').resolve(strict=True))
        once(replacement / 'capture.json', plan)
        replacement.rename(RUN)
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'cohort': len(plan['keys']),
                      'slots': list(SLOTS), 'review_profile': PROFILE, 'work': str(run.WORK)}), flush=True)


def check_plan(expected, require_live_publication=True):
    plan = read(CAPTURE)
    old = previous_plan()
    overlay = plan['review_runtime_sha256']
    review_sha = overlay[REVIEW_FILE]
    if (digest(CAPTURE) != expected or plan['previous_capture_sha256'] != PREVIOUS_SHA
            or plan['review_profile'] != PROFILE or plan['keys'] != old['keys']
            or plan['slots'] != old['slots'] or plan['kind'] != old['kind']
            or plan['source_sha256'] != old['source_sha256']
            or overlay != {**old['source_sha256'], REVIEW_FILE: review_sha}
            or hashes(REVIEW_RUNTIME, overlay) != overlay
            or plan['publication_sha256'] != {**old['publication_sha256'], REVIEW_FILE: review_sha}
            or hashes(pilot.REPO, plan['code_sha256']) != plan['code_sha256']):
        raise ValueError('The v8 capture or frozen review overlay changed')
    if require_live_publication and hashes(pilot.REPO, plan['publication_sha256']) != plan['publication_sha256']:
        raise ValueError('The live publication helpers differ from the v8 capture')
    return plan


def retired(expected):
    state = policy.service_state(PREVIOUS_UNIT)
    if (state.get('ActiveState') != 'inactive' or state.get('UnitFileState') != 'disabled'
            or read(PREVIOUS / 'stop', {}).get('next_capture_sha256') != expected):
        raise ValueError('The prior service has not retired to this exact capture')


def inventory(keys):
    return {key: {name: digest(run.WORK / key / name) for name in RETAINED
                  if (run.WORK / key / name).is_file()}
            for key in keys if (run.WORK / key).is_dir()}


def drain(expected):
    plan = check_plan(expected, require_live_publication=False)
    pilot.stopped_units()
    sealed, stop = RUN / 'handover.json', PREVIOUS / 'stop'
    if sealed.exists():
        supervised_plan(expected, require_live_publication=False)
        return
    if not stop.exists():
        previous_plan(require_live_publication=True)
        once(stop, {'at': trial.timestamp(), 'reason': 'Drain v7 for the new first-review profile',
                    'next_capture_sha256': expected})
    elif read(stop).get('next_capture_sha256') != expected:
        raise ValueError('The prior queue stopped for a different handover')
    deadline = monotonic() + 25 * 60
    while policy.service_state(PREVIOUS_UNIT).get('ActiveState') != 'inactive':
        if monotonic() >= deadline:
            raise RuntimeError('The previous service has not drained')
        sleep(2)
    subprocess.run(['systemctl', '--user', 'disable', PREVIOUS_UNIT], check=True)
    retired(expected)
    with ExitStack() as stack:
        locks = (trial.PRODUCTION / 'cohort.lock', *(pilot.SLOTS / f'slot-{slot}.lock' for slot in SLOTS))
        for lock in locks:
            fcntl.flock(stack.enter_context(lock.open('a')), fcntl.LOCK_EX | fcntl.LOCK_NB)
        receipts = inventory(plan['keys'])
        quota = PREVIOUS / 'official-wait.json'
        if quota.exists():
            shutil.copyfile(quota, RUN / quota.name)
        once(sealed, {'at': trial.timestamp(), 'capture_sha256': expected,
                      'previous_stop_sha256': digest(stop), 'previous_status': read(PREVIOUS / 'status.json'),
                      'official_wait_sha256': digest(quota) if quota.exists() else None,
                      'publication': read(run.WORK / 'publication.json', {}), 'receipts': receipts})
    print(json.dumps({'handover_sha256': digest(sealed), 'untouched': len(plan['keys']) - len(receipts),
                     'existing_work': len(receipts), 'terminal': sum('result.json' in row for row in receipts.values()),
                     'review_attempts': sum(any(name in row for name in REVIEW_ATTEMPTS) for row in receipts.values())}),
          flush=True)


def supervised_plan(expected, require_live_publication=True):
    retired(expected)
    sealed = read(RUN / 'handover.json')
    if (sealed['capture_sha256'] != expected
            or sealed['previous_stop_sha256'] != digest(PREVIOUS / 'stop')):
        raise ValueError('The validated v8 handover changed')
    return check_plan(expected, require_live_publication)


def use_fresh_profile(work):
    prepared = read(work / 'sprite-prepared.json', {})
    return not prepared or prepared.get('review_profile') == PROFILE


def review(work, kind):
    # The continuation already resolves attempted receipts. Additional legacy
    # markers still close the model boundary when their request is unavailable.
    attempted = any(run.receipt.exists(work / name) for name in REVIEW_ATTEMPTS)
    if attempted:
        return pilot.record(work, 'ambiguous review hold', 'An earlier vision attempt needs reconciliation')
    return PILOT_REVIEW(work, kind)


def code_check(runtime, work):
    sys.path.insert(0, str(runtime / pilot.tool_path('merc')))
    import sprite_review

    native_gate = sprite_review.run
    sprite_review.run = lambda work, prepare_only: native_gate(work, prepare_only, review_profile=PROFILE)
    return progress.code_check(runtime, work)


def phase(work, name, command):
    if name not in ('sprite-code', 'sprite-review') or not use_fresh_profile(work):
        return progress.phase(work, name, command)
    if name == 'sprite-code':
        command = [sys.executable, SCRIPT, 'code-check', REVIEW_RUNTIME, work]
    else:
        marker = read(work / 'sprite-review-request.json')
        prepared = work / 'sprite-prepared.json'
        if read(prepared).get('review_profile') != PROFILE or marker['code_evidence_sha256'] != digest(prepared):
            raise ValueError('The fresh review request differs from its prepared profile')
        command = [sys.executable, REVIEW_RUNTIME / REVIEW_FILE, work, '--review-profile', PROFILE]
    return progress.PHASE(work, name, command)


def check_response(work):
    staged = read(work / 'sprite-prepared.json')
    if staged.get('review_profile') != PROFILE:
        return LEGACY_RESPONSE_CHECK(work)
    if staged.get('response_format') != RESPONSE or staged.get('view_format') != 'cropped-attack-v1':
        raise ValueError('The fresh review requires the obvious-defect findings and attack crop')


def configure():
    progress.configure()
    progress.RUN, progress.CAPTURE = RUN, CAPTURE
    policy.RUN, policy.CAPTURE, policy.UNIT = RUN, CAPTURE, UNIT
    policy.SCRIPT = SCRIPT
    policy.base.phase, pilot.review = phase, review
    policy.base.followup.check_response = check_response
    policy.configure()
    run.check_plan = supervised_plan


def monitor_config(expected):
    return {'unit': UNIT + '.service', 'capture': str(CAPTURE), 'capture_sha256': expected, 'work': str(run.WORK)}


def start(expected):
    config_path = Path.home() / '.config/airaider/e0508-monitor.json'
    prior_config = read(config_path)
    config = monitor_config(expected)
    if prior_config != config and (prior_config.get('unit') != PREVIOUS_UNIT
                                    or prior_config.get('capture_sha256') != PREVIOUS_SHA):
        raise ValueError('The monitor is bound to another queue')
    run.start(expected)
    if prior_config != config:
        saved = RUN / 'previous-monitor.json'
        if not saved.exists():
            once(saved, prior_config)
        elif read(saved) != prior_config:
            raise ValueError('The previous monitor binding changed during the handover')
        monitor.write_state(config_path, config)
    for service in ('airaider-e0508-monitor.service', 'airaider-e0508-hourly.service'):
        subprocess.run(['systemctl', '--user', 'start', service], check=True)


def preflight(expected):
    plan = check_plan(expected, require_live_publication=False)
    with TemporaryDirectory() as temp:
        unit = Path(temp) / (UNIT + '.service')
        unit.write_text(progress.service_definition(plan, expected))
        subprocess.run(['systemd-analyze', '--user', 'verify', unit], check=True)
    print(json.dumps({'service_valid': True, **monitor_config(expected)}))


def main():
    if len(sys.argv) == 4 and sys.argv[1] == 'code-check':
        return code_check(Path(sys.argv[2]), Path(sys.argv[3]))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('capture', 'preflight', 'drain', 'start', 'run', 'status'))
    parser.add_argument('revision_or_capture_sha256', nargs='?')
    args = parser.parse_args()
    value = args.revision_or_capture_sha256
    if not value and args.action != 'status':
        parser.error('Provide the exact source commit for capture or the capture hash for other actions')
    if args.action == 'capture':
        return capture(value)
    configure()
    actions = {'preflight': preflight, 'drain': drain, 'start': start, 'run': progress.supervise,
               'status': lambda _: progress.status()}
    return actions[args.action](value)


if __name__ == '__main__':
    raise SystemExit(main())
