#!/usr/bin/env python3
"""Publish verified E-0488 deliveries using the existing media-first checkpoint."""

import argparse
import fcntl
import json
import subprocess
import sys

import trial
import checkpoint


def verified_cohort():
    plan_path = trial.RUN / 'plan.json'
    plan = trial.read(plan_path)
    started = trial.read(trial.RUN / 'started.json')
    if trial.digest(plan_path) != started['plan_sha256']:
        raise ValueError('The executed cohort differs from the frozen plan')
    approved = {}
    for item in plan['looks']:
        key = item['look']
        directory = trial.RUN / key
        result = trial.read(directory / 'result.json', {})
        if result.get('stage') != 'verified':
            continue
        if result.get('look') != key or trial.hashes(directory, trial.PREPARED) != item['prepared_sha256']:
            raise ValueError(f'{key}: result or prepared input changed')
        for role in trial.ROLES:
            outcome = trial.read(directory / f'{role}-outcome.json')
            name = f'{role}.png'
            if outcome['returncode'] or trial.digest(directory / name) != outcome['sha256'].get(name):
                raise ValueError(f'{key}: {role} changed after the first attempt')
        approved[key], _ = trial.verified_delivery(key, directory)
    return approved


def publish(approved):
    checkpoint.PRIVATE.mkdir(parents=True, exist_ok=True)
    with (checkpoint.PRIVATE / 'watch.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        checkpoint.RUN = trial.RUN
        stage_path = trial.RUN / 'publication-registry.json'
        staged = trial.read(stage_path, {})
        if any(approved.get(key) != row for key, row in staged.items()):
            raise ValueError('Publication registry contains a look outside the verified trial')
        for key in approved.keys() - staged.keys():
            code = subprocess.run([sys.executable, trial.TOOLS / 'install.py', '--registry', stage_path,
                                   '--install-look', key, trial.RUN / key],
                                  cwd=trial.REPO, env=trial.ENV).returncode
            if code:
                raise RuntimeError(f'{key}: canonical installer exited {code}')
        if trial.read(stage_path, {}) != approved:
            raise ValueError('Canonical installation differs from the verified trial')
        registry_tip, pushed = checkpoint.publish(approved, set())
        remote = checkpoint.remote_registry(registry_tip)
        if any(remote.get(key) != row for key, row in approved.items()):
            raise ValueError('Remote registry lacks a verified cohort look after publication')
        media_tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=checkpoint.ASSET_REPO)
        result = {'at': trial.timestamp(), 'media_commit': media_tip, 'registry_commit': registry_tip,
                  'verified': sorted(approved), 'newly_published': sorted(pushed)}
        trial.producer.marker(trial.RUN / 'publication.json', result)
        return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--publish', action='store_true', help='Install and push after the cohort ends')
    args = parser.parse_args()
    approved = verified_cohort()
    if not args.publish:
        print(json.dumps({'verified_so_far': sorted(approved)}, indent=2))
        return
    if not (trial.RUN / 'finished.json').is_file():
        parser.error('Wait until the bounded cohort records its terminal state.')
    if not approved:
        print(json.dumps({'verified': [], 'newly_published': []}))
        return
    result = publish(approved)
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
