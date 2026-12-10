#!/usr/bin/env python3
"""Replay three E-0488 alpha-ceiling holds with no new source drawings."""

import argparse
import fcntl
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
EXPERIMENT = next((REPO / 'experiments').glob('E-0488-*'))
sys.path.insert(0, str(EXPERIMENT))

import trial
import publish
from height import SPRITE_REVIEW_POLICY, SPRITE_REVIEW_SOURCES
from install import PORTRAITS, SPRITES, replace_json, validate_images

ORIGINAL = trial.RUN
RUN = (HERE / 'raw/recovery-v1').resolve()
LOOKS = ('orc-woman/polearm-3', 'southerner-woman/blood-magic-3', 'westerner-man/draconic-2')
EXPORTS = tuple(f'u-{role}.webp' for role in (*SPRITES, *PORTRAITS))
SPLASH = 'u-splash.webp'
BOARDS = ('game-strip.jpg', 'idle-ruler.jpg')
OUTCOMES = ('splash-outcome.json', 'sheet-outcome.json')
BOUND_ORIGINALS = (*SPRITE_REVIEW_SOURCES, *EXPORTS, *BOARDS, *OUTCOMES,
                   'result.json', 'sprite-review.log', 'sprite-cut-report.json')


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def decode(path):
    with Image.open(path) as image:
        return np.asarray(image.convert('RGBA'))


def write_splash(path, pixels):
    Image.fromarray(pixels).save(path, 'WEBP', lossless=True, exact=True)
    if np.array_equal(decode(path), pixels):
        return 'pillow-lossless'
    # Pillow 9 can ignore exact=True and change RGB below zero alpha.
    # The advanced libwebp encoder makes that flag explicit.
    source = HERE / 'recovery-webp.c'
    with TemporaryDirectory(dir=path.parent, prefix='.encode-') as tmp:
        encoder = Path(tmp) / 'exact-webp'
        subprocess.run(['cc', '-O2', source, '-lwebp', '-o', encoder], check=True)
        height, width = pixels.shape[:2]
        with path.open('wb') as output:
            subprocess.run([encoder, str(width), str(height)], input=pixels.tobytes(), stdout=output, check=True)
    require(np.array_equal(decode(path), pixels), 'Exact WebP changed pixels beyond alpha canonicalization')
    return f'libwebp-exact:{trial.digest(source)}'


def prepare(key, frozen, *, original_root=ORIGINAL, run=RUN, lineage=None):
    base, destination = original_root / key, run / key
    require(not any((base / name).exists() for name in ('sprite-read.json', 'sprite-read-inflight.json', 'review.json')),
            f'{key}: expected no earlier review')
    require(trial.read(base / 'result.json')['stage'] == 'sprite-review'
            and f'{SPLASH}: missing transparent or opaque pixels' in (base / 'sprite-review.log').read_text(),
            f'{key}: source was held for a different reason')
    original = trial.hashes(base, BOUND_ORIGINALS)
    require({name: original[name] for name in trial.PREPARED} == frozen['prepared_sha256'],
            f'{key}: source preparation differs from frozen plan')
    for role, outcome_name in zip(trial.ROLES, OUTCOMES):
        outcome = trial.read(base / outcome_name)
        name = f'{role}.png'
        require(outcome['returncode'] == 0 and outcome['sha256'][name] == original[name],
                f'{key}: native source differs from first-attempt receipt')
    if destination.exists():
        proof = trial.read(check_source(key, original_root=original_root, run=run) / 'recovery.json')
        require(proof.get('lineage') == lineage, f'{key}: recovery lineage changed')
        return proof

    destination.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=destination.parent, prefix='.alpha-stage-') as tmp:
        stage = Path(tmp) / destination.name
        stage.mkdir()
        for name in (*SPRITE_REVIEW_SOURCES, *EXPORTS, *BOARDS):
            if name != SPLASH:
                shutil.copyfile(base / name, stage / name)
        with Image.open(base / 'splash.png') as native:
            require(native.getchannel('A').getextrema() == (0, 254), f'{key}: unexpected native alpha')
        with Image.open(base / SPLASH) as prior:
            require(prior.getchannel('A').getextrema() == (0, 254), f'{key}: unexpected export alpha')
            old_pixels = np.asarray(prior.convert('RGBA'))
        pixels = old_pixels.copy()
        ceiling = pixels[..., 3] == 254
        pixels[..., 3][ceiling] = 255
        encoder = write_splash(stage / SPLASH, pixels)
        files, _ = validate_images(stage / 'u')
        assets = trial.hashes(stage, [file.name for file in files])
        require(all(assets[name] == original[name] for name in EXPORTS if name != SPLASH),
                f'{key}: untouched exports differ')
        proof = {'look': key, 'source_experiment': 'E-0492' if lineage else 'E-0488', 'original_sha256': original,
                 'new_splash_sha256': assets[SPLASH], 'alpha_254_pixels_changed': int(ceiling.sum()),
                 'prior_sprite_review': False, 'encoder': encoder,
                 'operation': 'Set alpha 254 to 255 in splash export only'}
        if lineage:
            proof['lineage'] = lineage
        report = trial.read(base / 'sprite-cut-report.json')
        require(report['checks']['ok'], f'{key}: separate native code gate hold')
        report['splash_export_alpha_canonicalization'] = proof
        replace_json(stage / 'sprite-cut-report.json', report)
        replace_json(stage / 'recovery.json', proof)
        # Prime the ordinary cache with the strictly verified recut result.
        # The standard review prepares fresh image and prompt hashes before calling Luna.
        replace_json(stage / 'sprite-prepared.json', {
            'policy': SPRITE_REVIEW_POLICY,
            'sources': {name: original[name] for name in SPRITE_REVIEW_SOURCES},
            'sha256': assets, 'cut_sha256': trial.digest(stage / 'sprite-cut-report.json')})
        require(trial.hashes(base, original) == original, f'{key}: first-attempt evidence changed')
        stage.rename(destination)
    return proof


def check_source(key, *, original_root=ORIGINAL, run=RUN):
    directory = run / key
    proof = trial.read(directory / 'recovery.json')
    prepared = trial.read(directory / 'sprite-prepared.json')
    require(proof['look'] == key and trial.hashes(original_root / key, proof['original_sha256']) == proof['original_sha256'],
            f'{key}: first-attempt evidence changed')
    for marker in ('sprite-read.json', 'sprite-read-inflight.json', 'review.json'):
        require(not (original_root / key / marker).exists(), f'{key}: first-attempt review appeared')
    names = (*SPRITE_REVIEW_SOURCES, *EXPORTS, *BOARDS)
    expected = {name: proof['original_sha256'][name] for name in names}
    expected[SPLASH] = proof['new_splash_sha256']
    require(trial.hashes(directory, names) == expected, f'{key}: recovery delivery changed')
    require(trial.digest(directory / 'sprite-cut-report.json') == prepared['cut_sha256'],
            f'{key}: recovery cut report changed')
    return directory


def review_one(key, *, original_root=ORIGINAL, run=RUN, tools_dir=None):
    def verified_source():
        return check_source(key, original_root=original_root, run=run)

    directory = verified_source()
    prior = trial.read(directory / 'result.json', {})
    if prior:
        return prior
    trial.producer.RUN = run
    require(trial.producer.free_space() >= trial.producer.RESERVE, 'Working disk reserve reached')
    tools_dir = tools_dir or trial.TOOLS
    trial.once(directory / 'recovery-review-claimed.json', {'look': key, 'at': trial.timestamp(),
               'prepared_sha256': trial.digest(directory / 'sprite-prepared.json')})
    code, output = trial.producer.run_phase(directory, 'sprite-review', [
        trial.producer.PYTHON, tools_dir / 'sprite_review.py', directory])
    verified_source()
    if code == 0:
        trial.verified_delivery(key, directory)
    stage = 'verified' if code == 0 else 'sprite-review'
    result = {'look': key, 'stage': stage, 'returncode': code,
              'review_receipt': (directory / 'sprite-read.json').is_file(),
              'log_tail': output.strip().splitlines()[-1:]}
    trial.once(directory / 'result.json', result)
    print(key, stage, result['log_tail'], flush=True)
    if code not in (0, os.EX_DATAERR) or trial.producer.PROVIDER_LIMIT.search(output):
        trial.producer.pause('Recovery sprite review needs operator attention', key)
    return result


def review():
    for key in LOOKS:
        review_one(key)
        if (RUN / 'pause').exists():
            break


def publish_verified(keys=LOOKS, *, original_root=ORIGINAL, run=RUN):
    approved = {}
    for key in keys:
        directory = check_source(key, original_root=original_root, run=run)
        if trial.read(directory / 'result.json', {}).get('stage') == 'verified':
            approved[key], _ = trial.verified_delivery(key, directory)
    if not approved:
        return {'verified': [], 'newly_published': []}
    previous = trial.RUN
    try:
        trial.RUN = run
        return publish.publish(approved)
    finally:
        trial.RUN = previous


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('prepare', 'review', 'publish'))
    args = parser.parse_args()
    RUN.mkdir(parents=True, exist_ok=True)
    with (RUN / 'recovery.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.command == 'prepare':
            plan = ORIGINAL / 'plan.json'
            require(trial.digest(plan) == trial.read(ORIGINAL / 'started.json')['plan_sha256'], 'Trial plan changed')
            rows = {row['look']: row for row in trial.read(plan)['looks']}
            proofs = [prepare(key, rows[key]) for key in LOOKS]
            recorded = RUN / 'prepared.json'
            if recorded.exists():
                require(trial.read(recorded)['looks'] == proofs, 'Recovery preparation receipt changed')
            else:
                trial.once(recorded, {'prepared_at': trial.timestamp(), 'looks': proofs})
            print(json.dumps({'prepared': list(LOOKS)}, indent=2))
        elif args.command == 'review':
            require(not (RUN / 'pause').exists(), 'Recovery is paused')
            review()
        else:
            print(json.dumps(publish_verified(), indent=2))


if __name__ == '__main__':
    main()
