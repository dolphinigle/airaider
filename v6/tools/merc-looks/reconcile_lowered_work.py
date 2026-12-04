"""Install unchanged exports held only by stale upright checks on authored lowered work."""
import argparse
import fcntl
import json
import os
from pathlib import Path
from shutil import copyfile
import subprocess
import sys
import tempfile

from cut import cut, standing_roles
from install import HERE, REGISTRY, digest, load, validate
from review import REVIEW_FIELDS
from scale_review import eligible

SOURCES = ('sheet.png', 'splash.png', 'spec.json')


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def qualify(work, report):
    checks = report['checks']
    failed = eligible(checks, cut.STAND_BAND)
    require(bool(failed) and set(failed) <= {'work', 'work-b'}, 'another native defect or upright role is flagged')
    spec = load(work / 'spec.json')
    standing = standing_roles(spec)
    require(not set(failed).intersection(standing), 'a flagged work stance remains upright')
    previous = report['standing_roles']
    remaining = {role: checks['standing_vs_idle_pct'][role] for role in standing}
    require(set(standing) <= set(previous) and
            all(cut.STAND_BAND[0] <= v <= cut.STAND_BAND[1] for v in remaining.values()),
            'an upright standing check would fail or lacks its previous measurement')
    checkpoint = load(work / 'checkpoint.json')
    require({'cut', 'height-and-fx'} <= set(checkpoint['completed']), 'full source cut was not checkpointed')
    for name in SOURCES:
        file = (work / name).stat()
        require(checkpoint['sources'].get(name) == [file.st_ino, file.st_size, file.st_mtime_ns],
                f'{name} differs from the completed cut')
    review = load(work / 'review.json')
    require(review.get('model') == 'gpt-6-luna' and review.get('visual_ok') is True and
            review.get('ok') is False and review.get('near_duplicates') == [] and
            all(review.get(field) is True for field in REVIEW_FIELDS), 'delivered visual gates did not all pass')
    raw = (work / 'review-answer.txt').read_text().strip()
    answer = json.loads(raw.removeprefix('```json').removesuffix('```').strip())
    require(all(answer.get(field) is True for field in REVIEW_FIELDS) and answer.get('anatomy') == review.get('anatomy'),
            'raw review disagrees with the delivered verdict')
    for role in failed:
        observation = review.get('anatomy', {}).get(role, {})
        require(observation.get('same_body') is True and observation.get('standing') is False,
                f'{role} is not independently confirmed as lowered')
    scale = report['standing_scale_resolution']
    require(scale['raw_standing_percent'] == failed and scale['raw_flags'] == checks['flags'] and
            scale['delivery_sha256'] == review['sha256'], 'standing hold or delivery hashes disagree')
    assets = validate(work / 'u')
    hashes = {file.name: digest(file) for file in assets}
    require({k: v for k, v in hashes.items() if k.endswith('.webp')} == review['sha256'],
            'the 19 WebPs differ from the reviewed exports')
    proof = {'prior_flags': checks['flags'], 'prior_standing_percent': checks['standing_vs_idle_pct'],
             'reconciled_standing_percent': remaining,
             'excluded_authored_poses': {role: spec['poses']['work'][phase] for role, phase in
                                         [('work', 'a'), ('work-b', 'b')] if role in set(previous) - set(standing)},
             'source_sha256': {name: digest(work / name) for name in SOURCES},
             'unchanged_exports_sha256': hashes}
    report.update(standing_roles=standing, authored_stance_reclassification=proof)
    checks.update(ok=True, flags=[], standing_vs_idle_pct=remaining)
    review.update(ok=True, authored_stance_reclassification=proof)
    return report, review, assets, proof


def publish(work, look, report, review, assets, proof):
    # Feed the regular installer identical exports, without rewriting the prior
    # reports, result marker or original source files.
    with tempfile.TemporaryDirectory(prefix='.stance-reconcile-', dir=work) as directory:
        stage = Path(directory)
        for asset in assets:
            os.link(asset, stage / asset.name)
        for name in ('concept.json', 'spec.json'):
            copyfile(work / name, stage / name)
        (stage / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        (stage / 'review.json').write_text(json.dumps(review, indent=2) + '\n')
        subprocess.run([sys.executable, HERE / 'install.py', '--install-look', look, stage], check=True)
    ledger = {'look': look, 'stage': 'installed', 'original_result_preserved': 'result.json', **proof}
    path = work / 'authored-stance-reconciliation.json'
    path.write_text(json.dumps(ledger, indent=2) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('draws', type=Path)
    parser.add_argument('--install', action='store_true')
    args = parser.parse_args()
    installed = load(REGISTRY)
    results = {}
    for result in sorted(args.draws.glob('*/*/result.json')):
        work = result.parent
        look = str(work.relative_to(args.draws))
        if look in installed or load(result).get('stage') != 'review':
            continue
        if not (work / 'report.json').is_file():
            continue
        report = load(work / 'report.json')
        failed = eligible(report['checks'], cut.STAND_BAND)
        if not set(failed).intersection({'work', 'work-b'}):
            continue
        try:
            with (work / 'process.lock').open('a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                if look in load(REGISTRY):
                    continue
                report, review, assets, proof = qualify(work, load(work / 'report.json'))
                if args.install:
                    publish(work, look, report, review, assets, proof)
                results[look] = 'installed' if args.install else 'eligible'
        except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
            results[look] = str(error)
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    main()
