#!/usr/bin/env python3
"""Watch only the recorded E-0488 invocation and publish after it ends."""

import json
import subprocess
import sys
from time import sleep

import publish
import trial


def unit_state(unit):
    result = subprocess.run(['systemctl', '--user', 'show', unit, '-p', 'ActiveState', '-p', 'InvocationID'],
                            text=True, capture_output=True, timeout=15)
    return dict(line.split('=', 1) for line in result.stdout.splitlines() if '=' in line)


def finalize(invocation, plan_hash):
    validation = trial.read(trial.HERE / 'validation.json')
    launch = validation['launch']
    plan = trial.RUN / 'plan.json'
    started = trial.read(trial.RUN / 'started.json')
    if (invocation != launch['invocation'] or plan_hash != validation['plan_sha256']
            or plan_hash != started['plan_sha256'] or plan_hash != trial.digest(plan)):
        raise ValueError('Finalizer does not match the recorded launch and frozen plan')
    trial.once(trial.RUN / 'finalizer-started.json',
               {'at': trial.timestamp(), 'invocation': invocation, 'plan_sha256': plan_hash})
    active = {'active', 'activating', 'deactivating'}
    while True:
        state = unit_state(launch['unit'])
        if state.get('ActiveState') in active:
            if state.get('InvocationID') != invocation:
                raise RuntimeError('The bounded unit was replaced')
            sleep(20)
            continue
        if state.get('ActiveState') not in {'inactive', 'failed'}:
            raise RuntimeError('Could not read the bounded unit state')
        break

    summary = {'invocation': invocation, 'plan_sha256': plan_hash, 'publication': None}
    code = 0
    try:
        finished = trial.read(trial.RUN / 'finished.json')
        if finished['started']['plan_sha256'] != plan_hash:
            raise ValueError('The terminal receipt does not match the frozen plan')
        approved = publish.verified_cohort()
        if approved:
            for attempt in range(3):
                try:
                    summary['publication'] = publish.publish(approved)
                    break
                except publish.checkpoint.MediaPublicationPending:
                    if attempt == 2:
                        raise
                    sleep(20 * (attempt + 1))
        else:
            summary['publication'] = {'verified': [], 'newly_published': []}
    except (OSError, ValueError, RuntimeError, KeyError, subprocess.SubprocessError) as error:
        summary['publication_error'] = str(error)
        code = 1
    finally:
        summary['quota_after_publication'] = trial.quota_snapshot(trial.RUN / 'quota-after-publication.json')
        summary.update(at=trial.timestamp(), **trial.status())
        trial.once(trial.RUN / 'finalization.json', summary)
        print(json.dumps(summary, indent=2), flush=True)
    return code


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Usage: finalize.py INVOCATION_ID PLAN_SHA256')
    raise SystemExit(finalize(*sys.argv[1:]))
