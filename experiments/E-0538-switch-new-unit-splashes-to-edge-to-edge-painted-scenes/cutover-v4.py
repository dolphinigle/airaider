#!/usr/bin/env python3
"""Carry the v3 cohort and its proved splash admissions into the Python-only v4 fix."""

from importlib import import_module
from pathlib import Path
import shutil
from types import SimpleNamespace

import cutover


v3 = import_module('cutover-v3')
PREDECESSOR = '5d257ea3f2ea267d766d5093737ad0cd658d91ce35dc495eba09e9f472aaa93e'
BUNDLE = 'predecessor/inherited-admissions'
LEGACY_COVERAGE = 'The entire native left splash panel needs near-opaque coverage without a fade or hole'
LEGACY_PORTRAITS = 'The native faces column needs four distinct portraits separated by transparent rows'
APPROVED = {LEGACY_COVERAGE, LEGACY_PORTRAITS}
BASE_SEAL = cutover.seal
V3_OLD_PROOF = v3.old_proof
V3_RUNNER = v3.runner_configure


def copy_verified(source, target, expected):
    if source.is_symlink() or not source.is_file() or cutover.digest(source) != expected:
        raise ValueError(f'{source}: inherited admission evidence changed')
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)
    if cutover.digest(target) != expected:
        raise ValueError(f'{target}: copied admission evidence differs')


def verify_entry(work, bundle, key, row, validator_sha):
    archive = bundle / key
    path = archive / 'admission.json'
    if cutover.digest(path) != row['old_proof_sha256']:
        raise ValueError(f'{key}: inherited admission proof changed')
    proof = cutover.read(path)
    if (proof.get('look') != key or proof.get('capture_sha256') != PREDECESSOR
            or proof.get('method') != 'offline-native-intake' or proof.get('original_returncode') != 65
            or proof.get('validator_sha256') != validator_sha
            or set(proof['evidence_sha256']) != set(v3.FIRST_FILES)
            or any(cutover.digest(archive / name) != proof['evidence_sha256'][name] for name in v3.FIRST_FILES)):
        raise ValueError(f'{key}: inherited admission is not bound to its original v3 evidence')
    target = work / key
    outcome = target / v3.OLD_OUTCOME
    recorded = cutover.read(outcome) or {}
    if (cutover.digest(outcome) != row['v3_outcome_sha256'] or recorded.get('returncode') != 0
            or recorded.get('outcome_kind') != 'offline-native-intake' or recorded.get('original_returncode') != 65
            or recorded.get('offline_admission_sha256') != row['old_proof_sha256']
            or recorded.get('original_outcome_sha256') != proof['evidence_sha256'][v3.OLD_OUTCOME]
            or recorded.get('sha256', {}).get(v3.NATIVE) != proof['native_sha256']
            or cutover.digest(target / v3.NATIVE) != proof['native_sha256']
            or cutover.digest(target / v3.OLD_REQUEST) != proof['evidence_sha256'][v3.OLD_REQUEST]
            or (target / v3.CANDIDATE).exists()):
        raise ValueError(f'{key}: inherited splash admission differs from the exact v3 role evidence')


def archive_inherited(staged, handoff):
    old = cutover.V1
    claims_path = old / v3.MANIFEST
    claims = cutover.read(claims_path)
    anchor = cutover.read(old / v3.MANIFEST_SEAL)
    if (not claims or claims['capture_sha256'] != PREDECESSOR
            or anchor != {'sha256': cutover.digest(claims_path)}):
        raise ValueError('The original v3 admission manifest or seal changed')
    source_plan = cutover.read(old / 'capture.json')
    validator_sha = source_plan['source_sha256'][v3.VALIDATOR]
    bundle = staged / BUNDLE
    copy_verified(claims_path, bundle / v3.MANIFEST, anchor['sha256'])
    seal_path = old / v3.MANIFEST_SEAL
    copy_verified(seal_path, bundle / v3.MANIFEST_SEAL, cutover.digest(seal_path))
    entries = {}
    for key, authority in claims['admitted'].items():
        if key not in handoff['carried']:
            raise ValueError(f'{key}: prior admission is missing from the v4 handoff')
        source = old / 'predecessor/splash-admissions' / key
        prior = cutover.read(source / 'admission.json')
        copy_verified(source / 'admission.json', bundle / key / 'admission.json', authority)
        for name in v3.FIRST_FILES:
            copy_verified(source / name, bundle / key / name, prior['evidence_sha256'][name])
        row = {'old_proof_sha256': authority, 'v3_outcome_sha256': cutover.digest(old / 'work' / key / v3.OLD_OUTCOME)}
        verify_entry(staged / 'work', bundle, key, row, validator_sha)
        entries[key] = row
    manifest = bundle / 'handoff.json'
    cutover.write(manifest, {'predecessor_sha256': PREDECESSOR, 'admissions_sha256': anchor['sha256'],
                             'validator_sha256': validator_sha, 'entries': entries})
    return cutover.digest(manifest)


def verify_inherited(root, handoff):
    bundle = root / BUNDLE
    path = bundle / 'handoff.json'
    if cutover.digest(path) != handoff.get('inherited_admissions_sha256'):
        raise ValueError('The v4 handoff is missing its exact inherited admission bundle')
    saved = cutover.read(path)
    claims_path = bundle / v3.MANIFEST
    claims = cutover.read(claims_path)
    expected = saved['admissions_sha256']
    if (saved['predecessor_sha256'] != PREDECESSOR or claims['capture_sha256'] != PREDECESSOR
            or cutover.digest(claims_path) != expected
            or cutover.read(bundle / v3.MANIFEST_SEAL) != {'sha256': expected}
            or {key: row['old_proof_sha256'] for key, row in saved['entries'].items()} != claims['admitted']):
        raise ValueError('The inherited v3 admission roster differs from its original seal')
    for key, row in saved['entries'].items():
        verify_entry(root / 'work', bundle, key, row, saved['validator_sha256'])


def seal():
    original_write = cutover.write

    def write(path, value):
        if path.name == 'handover.json':
            value['inherited_admissions_sha256'] = archive_inherited(path.parent, value)
        return original_write(path, value)

    cutover.write = write
    try:
        proof = BASE_SEAL()
    finally:
        cutover.write = original_write
    verify_inherited(cutover.V2, proof)
    return proof


def old_proof(key, row, old_panel, new_panel, receipts, expected):
    def approved_failure(path):
        try:
            return old_panel.validate_native(path)
        except ValueError as error:
            if str(error) in APPROVED:
                raise ValueError(v3.OLD_ALPHA_ERROR) from None
            # Do not let the earlier v2 error become eligible again in v4.
            raise ValueError('This predecessor failure is outside the approved v4 fixes') from None

    panel = SimpleNamespace(validate_native=approved_failure)
    return V3_OLD_PROOF(key, row, panel, new_panel, receipts, expected)


def runner_configure():
    runner = V3_RUNNER()
    checked = runner.check_plan
    checked_sha = None

    def plan(expected):
        nonlocal checked_sha
        result = checked(expected)
        if checked_sha != expected:
            verify_inherited(cutover.V2, cutover.read(cutover.V2 / 'handover.json'))
            checked_sha = expected
        return result

    runner.check_plan = runner.run.check_plan = plan
    return runner


def configure():
    v3.configure()
    old = (cutover.E0508 / 'raw/fresh-thrall-production-v3').resolve()
    cutover.V1 = old
    cutover.V2 = old.with_name('fresh-thrall-production-v4')
    cutover.V1_UNIT = 'airaider-e0508-thrall-production-v3.service'
    cutover.V2_UNIT = 'airaider-e0508-thrall-production-v4.service'
    cutover.V1_SHA = v3.PREDECESSOR = PREDECESSOR
    cutover.REQUIRED_OVERLAYS = {v3.VALIDATOR, 'v5/server/unitart/cut.py'}
    cutover.seal = seal
    cutover.configure = runner_configure
    v3.old_proof = old_proof
    cutover.__file__ = __file__
    return cutover


if __name__ == '__main__':
    raise SystemExit(configure().main())
