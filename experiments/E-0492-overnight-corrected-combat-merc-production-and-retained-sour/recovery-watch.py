#!/usr/bin/env python3
"""Watch one frozen combat invocation for the proven splash-alpha endpoint hold."""

from collections import Counter
import fcntl
from importlib import import_module
import json
from pathlib import Path
import subprocess
import sys
from time import sleep

from PIL import Image

alpha = import_module('recovery-alpha')
trial = alpha.trial
HERE = Path(__file__).resolve().parent
SOURCE = (HERE / 'raw/combat-v1').resolve()
RUN = (HERE / 'raw/combat-alpha-v2').resolve()
RUNTIME = SOURCE / 'runtime'
TOOLS = RUNTIME / 'v6/tools/merc-looks'
UNIT = 'airaider-e0492-production.service'
INTERVAL = 30
ACTIVE = {'active', 'activating', 'deactivating'}


def unit_state():
    raw = subprocess.check_output(['systemctl', '--user', 'show', UNIT,
                                   '--property=ActiveState,InvocationID'], text=True)
    return dict(line.split('=', 1) for line in raw.splitlines())


def matching(invocation, plan_hash):
    started = trial.read(SOURCE / 'started.json')
    alpha.require(started['invocation'] == invocation and started['plan_sha256'] == plan_hash
                  and trial.digest(SOURCE / 'plan.json') == plan_hash,
                  'Recovery watcher does not match the frozen production invocation')
    state = unit_state()
    if state['ActiveState'] in ACTIVE:
        alpha.require(state['InvocationID'] == invocation, 'The production unit was replaced')
        return True
    alpha.require(state['ActiveState'] in ('inactive', 'failed'), 'Unexpected production unit state')
    finished = trial.read(SOURCE / 'finished.json')
    alpha.require(finished['started'] == started, 'Production has no matching terminal receipt')
    return False


def candidate(directory, key):
    result = trial.read(directory / 'result.json')
    if result['stage'] != 'sprite-review' or result.get('returncode') != 65:
        return False
    last = (directory / 'sprite-review.log').read_text().strip().splitlines()[-1:]
    if last != [f'{directory / alpha.SPLASH}: missing transparent or opaque pixels']:
        return False
    alpha.require(result['look'] == key, f'{key}: result belongs to another look')
    if any((directory / name).exists() for name in ('sprite-read.json', 'sprite-read-inflight.json', 'review.json')):
        return False
    if not trial.read(directory / 'sprite-cut-report.json')['checks']['ok']:
        return False
    for name in ('splash.png', alpha.SPLASH):
        with Image.open(directory / name) as source:
            if source.getchannel('A').getextrema() != (0, 254):
                return False
    return True


def watch(invocation, plan_hash):
    alpha.require(matching(invocation, plan_hash), 'Production finished before the recovery watcher started')
    plan = trial.read(SOURCE / 'plan.json')
    selected = set(plan['selected'])
    alpha.require(len(selected) == len(plan['selected']) and trial.hashes(RUNTIME, plan['snapshot_sha256']) == plan['snapshot_sha256'],
                  'Recovery renderer or selected looks differ from the production snapshot')
    lineage = {'production_invocation': invocation, 'production_plan_sha256': plan_hash}
    trial.once(RUN / 'started.json', {'at': trial.timestamp(), **lineage, 'look_limit': len(selected)})
    seen = set()
    attempted = {}
    last_published = set()
    reason = 'production finished'
    try:
        while matching(invocation, plan_hash):
            if (SOURCE / 'pause').exists() or (RUN / 'pause').exists():
                reason = 'production or recovery paused'
                break
            for result in sorted(SOURCE.glob('*/*/result.json')):
                if (SOURCE / 'pause').exists() or (RUN / 'pause').exists():
                    break
                directory = result.parent
                key = str(directory.relative_to(SOURCE))
                if key in seen:
                    continue
                seen.add(key)
                alpha.require(key in selected, f'{key}: source result is outside the frozen production plan')
                if not candidate(directory, key):
                    continue
                if not matching(invocation, plan_hash):
                    break
                prep_path = directory / 'prepared.json'
                frozen = trial.read(prep_path)
                alpha.require(frozen['look'] == key, f'{key}: preparation belongs to another look')
                proof = {**lineage, 'production_prepared_sha256': trial.digest(prep_path)}
                alpha.prepare(key, frozen, original_root=SOURCE, run=RUN, lineage=proof)
                attempted[key] = alpha.review_one(key, original_root=SOURCE, run=RUN, tools_dir=TOOLS)['stage']
                alpha.require(trial.digest(prep_path) == proof['production_prepared_sha256'],
                              f'{key}: production preparation changed during recovery')
            verified = {key for key, state in attempted.items() if state == 'verified'}
            if verified - last_published:
                try:
                    publication = alpha.publish_verified(verified, original_root=SOURCE, run=RUN)
                except alpha.publish.checkpoint.MediaPublicationPending as error:
                    print(f'Recovery media checkpoint pending: {error}', flush=True)
                else:
                    last_published = set(publication['verified'])
            if (SOURCE / 'pause').exists() or (RUN / 'pause').exists():
                reason = 'production or recovery paused'
                break
            if matching(invocation, plan_hash):
                sleep(INTERVAL)
    except (OSError, ValueError, RuntimeError, KeyError, subprocess.SubprocessError) as error:
        reason = str(error)
        raise
    finally:
        summary = {'at': trial.timestamp(), **lineage, 'reason': reason, 'source_results_seen': len(seen),
                   'attempted': attempted, 'counts': dict(Counter(attempted.values())),
                   'published': sorted(last_published)}
        trial.once(RUN / 'finished.json', summary)
        print(json.dumps(summary, indent=2), flush=True)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Usage: recovery-watch.py INVOCATION PLAN_SHA256')
    RUN.mkdir(parents=True, exist_ok=True)
    with (RUN / 'watch.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        watch(*sys.argv[1:])
