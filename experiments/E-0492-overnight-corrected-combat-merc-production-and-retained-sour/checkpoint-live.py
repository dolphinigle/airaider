#!/usr/bin/env python3
"""Checkpoint passing E-0492 deliveries while the frozen production unit runs."""

import json
import subprocess
import sys
from time import monotonic, sleep

import overnight as art
from finalize import unit_state
import publish

UNIT = 'airaider-e0492-production.service'
BATCH = 16
PERIOD = 30 * 60
INTERVAL = 30


def candidates(selected, staged):
    approved = dict(staged)
    if set(approved) - selected:
        raise ValueError('The staged registry contains a look outside the frozen cohort')
    for file in art.RUN.glob('*/*/result.json'):
        row = art.read(file)
        if row.get('stage') != 'verified' or row['look'] in approved:
            continue
        directory = file.parent
        key = row['look']
        if key not in selected or art.RUN / key != directory:
            raise ValueError(f'{key}: result is outside the frozen cohort')
        prep = art.read(directory / 'prepared.json')
        if prep['look'] != key or art.hashes(directory, art.trial.PREPARED) != prep['prepared_sha256']:
            raise ValueError(f'{key}: prepared evidence changed')
        for role in art.ROLES:
            name = f'{role}.png'
            outcome = art.read(directory / f'{role}-outcome.json')
            if outcome['returncode'] or art.digest(directory / name) != outcome['sha256'].get(name):
                raise ValueError(f'{key}: native source changed')
        approved[key], _ = art.trial.verified_delivery(key, directory)
    return approved


def watch(invocation, plan_hash):
    art.trial.RUN = art.RUN
    plan = art.RUN / 'plan.json'
    started = art.read(art.RUN / 'started.json')
    if started['invocation'] != invocation or started['plan_sha256'] != plan_hash or art.digest(plan) != plan_hash:
        raise ValueError('Checkpoint does not match the frozen production invocation')
    selected = set(art.read(plan)['selected'])
    art.once(art.RUN / 'checkpoint-started.json',
             {'at': art.trial.timestamp(), 'invocation': invocation, 'plan_sha256': plan_hash})
    last_success = monotonic()
    terminal_retries = 0
    error = None
    try:
        while True:
            state = unit_state(UNIT)
            ongoing = state.get('ActiveState') in {'active', 'activating', 'deactivating'}
            if ongoing and state.get('InvocationID') != invocation:
                raise RuntimeError('The production unit was replaced')
            if not ongoing and state.get('ActiveState') not in {'inactive', 'failed'}:
                raise RuntimeError('Cannot read the production unit state')
            staged = art.read(art.RUN / 'publication-registry.json', {})
            previous = art.read(art.RUN / 'publication.json', {})
            approved = candidates(selected, staged)
            waiting = set(approved) - set(previous.get('verified', []))
            if waiting and (not previous or len(waiting) >= BATCH
                            or monotonic() - last_success >= PERIOD or not ongoing):
                try:
                    publish.publish(approved)
                except publish.checkpoint.MediaPublicationPending as pending:
                    print(f'Media checkpoint pending: {pending}', flush=True)
                    if not ongoing:
                        terminal_retries += 1
                        if terminal_retries >= 3:
                            raise
                else:
                    last_success = monotonic()
                    waiting.clear()
            if not ongoing and not waiting:
                terminal = art.read(art.RUN / 'finished.json', {})
                if terminal.get('started', {}).get('invocation') != invocation:
                    raise RuntimeError('The unit ended without a matching terminal production receipt')
                break
            sleep(INTERVAL)
    except (OSError, ValueError, RuntimeError, KeyError, subprocess.SubprocessError) as failure:
        error = str(failure)
    finally:
        summary = {'at': art.trial.timestamp(), 'invocation': invocation,
                   'plan_sha256': plan_hash, **art.status(),
                   'quota_after_publication': art.trial.quota_snapshot(art.RUN / 'quota-after-publication.json')}
        if error:
            summary['checkpoint_error'] = error
        art.once(art.RUN / 'finalization.json', summary)
        print(json.dumps(summary, indent=2), flush=True)
    return 1 if error else 0


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Usage: checkpoint-live.py INVOCATION_ID PLAN_SHA256')
    raise SystemExit(watch(*sys.argv[1:]))
