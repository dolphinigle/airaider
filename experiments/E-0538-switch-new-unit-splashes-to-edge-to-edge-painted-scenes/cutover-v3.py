#!/usr/bin/env python3
"""Resume the sealed painted-splash queue with approved Python fixes only."""

from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

import cutover


PREDECESSOR = '51562b27e7c6f244b5cd5276f730dc2091026b051927d1f4479dfe9c5101b5db'
VALIDATOR = 'v5/server/unitart/splash_panel.py'
REQUIRED = {VALIDATOR, 'v5/server/unitart/cut.py'}
MANIFEST = 'offline-admissions.json'
MANIFEST_SEAL = 'offline-admissions-seal.json'
OLD_OUTCOME = 'splash-outcome.json'
OLD_REQUEST = 'splash-request.json'
CANDIDATE = 'splash.candidate.png'
NATIVE = 'splash.png'
FIRST_FILES = ('result.json', OLD_REQUEST, OLD_OUTCOME, CANDIDATE)
OLD_ALPHA_ERROR = 'The entire native left splash panel must already be fully opaque'
ORIGINAL_OVERLAY = cutover.valid_overlay
ORIGINAL_CAPTURE = cutover.capture
ORIGINAL_CONFIGURE = cutover.configure
ORIGINAL_VALIDATE = cutover.validate_carried


def load(path, name):
    spec = spec_from_file_location(name, path)
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def python_overlay(name):
    return Path(name).suffix == '.py' and ORIGINAL_OVERLAY(name)


def old_proof(key, row, old_panel, new_panel, receipts, expected):
    source = cutover.V1 / 'work' / key
    result = cutover.read(source / 'result.json')
    if not result or (result.get('look'), result.get('stage'), result.get('role')) != (key, 'source hold', 'splash'):
        return None
    excluded = {name for name in cutover.ROLE_EVIDENCE if name.startswith('sheet')}
    excluded |= cutover.REVIEW_EVIDENCE | {'sprite-code.log', 'sprite-prepared.json', 'review.json',
                NATIVE, 'splash.hold', 'splash.limit'}
    if any((source / name).exists() or (source / name).is_symlink() for name in excluded):
        return None
    if cutover.read(source / 'spec.json').get('_offlineSplashDelivery') != cutover.MARKER:
        return None
    if not (source / CANDIDATE).is_file():
        return None
    inputs = receipts.prepared(source, key)
    _, outcome = receipts.outcome(source, 'splash', inputs)
    if outcome['returncode'] != 65 or CANDIDATE not in outcome['sha256']:
        return None
    if cutover.digest(source / 'result.json') != row['sha256']['result.json']:
        raise ValueError(f'{key}: original source hold changed after handover')
    try:
        old_panel.validate_native(source / CANDIDATE)
    except ValueError as error:
        if str(error) != OLD_ALPHA_ERROR:
            return None
    else:
        return None
    try:
        geometry = new_panel.validate_native(source / CANDIDATE)
    except ValueError:
        return None
    evidence = {name: cutover.digest(source / name) for name in FIRST_FILES}
    return {'look': key, 'capture_sha256': expected, 'predecessor_sha256': PREDECESSOR,
            'method': 'offline-native-intake', 'original_returncode': 65, 'evidence_sha256': evidence,
            'native_sha256': evidence[CANDIDATE], 'validator_sha256': cutover.digest(cutover.V2 / 'runtime' / VALIDATOR),
            'geometry': geometry}


def evidence_root(key):
    return cutover.V2 / 'predecessor/splash-admissions' / key


def copy_original(key, proof):
    source = cutover.V1 / 'work' / key
    archive = evidence_root(key)
    archive.mkdir(parents=True, exist_ok=True)
    for name, expected in proof['evidence_sha256'].items():
        path = archive / name
        original = source / name
        if cutover.digest(original) != expected:
            raise ValueError(f'{key}: original admission evidence changed')
        if not path.exists():
            with TemporaryDirectory(prefix='.admission-evidence-', dir=archive) as scratch:
                staged = Path(scratch) / name
                shutil.copy2(original, staged)
                staged.rename(path)
        if path.is_symlink() or cutover.digest(path) != expected:
            raise ValueError(f'{key}: retained original admission evidence changed')
    record = archive / 'admission.json'
    if not record.exists():
        cutover.write(record, proof)
    elif cutover.read(record) != proof:
        raise ValueError(f'{key}: offline admission proof changed')
    return cutover.digest(record)


def bound_admission(work, key, authority):
    proof_path = evidence_root(key) / 'admission.json'
    if cutover.digest(proof_path) != authority:
        raise ValueError(f'{key}: offline admission proof no longer matches the sealed v3 roster')
    proof = cutover.read(proof_path)
    directory = work / key
    completed = cutover.read(directory / OLD_OUTCOME) or {}
    if (proof['look'] != key or proof['original_returncode'] != 65 or proof['method'] != 'offline-native-intake'
            or proof['capture_sha256'] != cutover.digest(cutover.V2 / 'capture.json')
            or set(proof['evidence_sha256']) != set(FIRST_FILES)
            or any(cutover.digest(evidence_root(key) / name) != proof['evidence_sha256'][name] for name in FIRST_FILES)
            or cutover.digest(cutover.V2 / 'runtime' / VALIDATOR) != proof['validator_sha256']
            or cutover.digest(directory / OLD_REQUEST) != proof['evidence_sha256'][OLD_REQUEST]
            or completed.get('returncode') != 0 or completed.get('outcome_kind') != 'offline-native-intake'
            or completed.get('original_returncode') != 65 or completed.get('offline_admission_sha256') != authority
            or completed.get('original_outcome_sha256') != proof['evidence_sha256'][OLD_OUTCOME]
            or completed.get('sha256', {}).get(NATIVE) != proof['native_sha256']
            or cutover.digest(directory / NATIVE) != proof['native_sha256']
            or (directory / CANDIDATE).exists()):
        raise ValueError(f'{key}: the carried splash no longer proves its exact offline admission')


def materialize(work, key, authority, receipts):
    archive = evidence_root(key)
    before = archive / 'work-before-admission'
    destination = work / key
    existing = cutover.read(destination / OLD_OUTCOME) or {}
    if existing.get('outcome_kind') == 'offline-native-intake':
        bound_admission(work, key, authority)
        return
    old = cutover.V1 / 'work' / key
    proof = cutover.read(archive / 'admission.json')
    if cutover.digest(archive / 'admission.json') != authority:
        raise ValueError(f'{key}: cannot apply changed offline proof')
    if (destination.exists() and (before.exists() or not (destination / 'result.json').is_file()
            or cutover.digest(destination / 'result.json') != proof['evidence_sha256']['result.json'])):
        raise ValueError(f'{key}: successor work changed before offline admission')
    with TemporaryDirectory(prefix='.apply-splash-admission-', dir=destination.parent) as scratch:
        staged = Path(scratch) / 'look'
        shutil.copytree(old, staged, copy_function=shutil.copy2)
        if any(cutover.digest(staged / name) != expected for name, expected in proof['evidence_sha256'].items()):
            raise ValueError(f'{key}: original evidence changed during offline admission')
        (staged / CANDIDATE).rename(staged / NATIVE)
        prior = cutover.read(staged / OLD_OUTCOME)
        (staged / OLD_OUTCOME).unlink()
        (staged / 'result.json').unlink()
        cutover.write(staged / OLD_OUTCOME, {**prior, 'returncode': 0, 'outcome_kind': 'offline-native-intake',
            'original_returncode': 65, 'original_outcome_sha256': proof['evidence_sha256'][OLD_OUTCOME],
            'offline_admission_sha256': authority, 'sha256': receipts.hashes(staged, receipts.saved(staged, 'splash'))})
        if receipts.completed(staged, 'splash', receipts.prepared(staged, key)) != proof['native_sha256']:
            raise ValueError(f'{key}: offline admission did not carry the exact candidate bytes')
        if destination.exists():
            destination.rename(before)
        staged.rename(destination)
    bound_admission(work, key, authority)


def salvage(expected):
    manifest = cutover.V2 / MANIFEST
    seal = cutover.V2 / MANIFEST_SEAL
    work = cutover.V2 / 'work'
    with cutover.handoff_locks():
        cutover.predecessor()
        claims = cutover.read(manifest)
        receipts_path = next(cutover.HERE.parent.glob('E-0499-*/merc_receipts.py'))
        receipts = load(receipts_path, 'v3_offline_receipts')
        if claims is None:
            if (cutover.V2 / 'invocations').exists():
                raise ValueError('Offline admissions must be sealed before any v3 invocation')
            old_panel = load(cutover.V1 / 'runtime' / VALIDATOR, 'v2_original_panel')
            new_panel = load(cutover.V2 / 'runtime' / VALIDATOR, 'v3_corrected_panel')
            proof = cutover.read(cutover.V2 / 'handover.json')
            entries, held = {}, {}
            for key, row in proof['carried'].items():
                if row['stage'] != 'source hold':
                    continue
                try:
                    admission = old_proof(key, row, old_panel, new_panel, receipts, expected)
                except (OSError, ValueError, KeyError, TypeError):
                    held[key] = 'Could not prove the saved source and its original request.'
                    continue
                if admission:
                    entries[key] = copy_original(key, admission)
            claims = {'capture_sha256': expected, 'admitted': entries, 'held': held}
            cutover.write(manifest, claims)
        if claims['capture_sha256'] != expected:
            raise ValueError('Offline splash admissions bind to a different successor capture')
        bound = {'sha256': cutover.digest(manifest)}
        if not seal.exists():
            if (cutover.V2 / 'invocations').exists():
                raise ValueError('The offline admission seal was lost after launch')
            cutover.write(seal, bound)
        elif cutover.read(seal) != bound:
            raise ValueError('The offline admission manifest changed after sealing')
        for key, authority in claims['admitted'].items():
            materialize(work, key, authority, receipts)
        return sorted(claims['admitted'])


def capture(revision, overlays):
    capture_path = cutover.V2 / 'capture.json'
    previous = cutover.read(capture_path)
    if (previous and previous['source_revision'] == revision and previous['overlay'] == sorted(set(overlays))
            and (cutover.V2 / MANIFEST).is_file() and not (cutover.V2 / 'invocations').exists()):
        # Finish an interrupted directory swap before the legacy carried-receipt checks.
        salvage(cutover.digest(capture_path))
    result = ORIGINAL_CAPTURE(revision, overlays)
    return {**result, 'offline_admitted_splashes': salvage(result['capture_sha256'])}


def validate_carried(work, key, row):
    manifest = cutover.read(work.parent / MANIFEST) or {}
    authority = manifest.get('admitted', {}).get(key)
    old_marker = work / key / 'result.json'
    if authority and (not old_marker.is_file() or cutover.digest(old_marker) != row['sha256']['result.json']):
        if row['stage'] != 'source hold':
            raise ValueError(f'{key}: only a predecessor source hold can have an offline admission')
        bound_admission(work, key, authority)
    else:
        ORIGINAL_VALIDATE(work, key, row)


def runner_configure():
    runner = ORIGINAL_CONFIGURE()
    checked = runner.check_plan

    def plan(expected):
        result = checked(expected)
        manifest = cutover.V2 / MANIFEST
        claims = cutover.read(manifest)
        if (not claims or claims.get('capture_sha256') != expected
                or cutover.read(cutover.V2 / MANIFEST_SEAL) != {'sha256': cutover.digest(manifest)}):
            raise ValueError('The v3 capture has no sealed offline-admission decision')
        original = cutover.read(cutover.V2 / 'handover.json')['carried']
        for key, authority in claims['admitted'].items():
            if original.get(key, {}).get('stage') != 'source hold':
                raise ValueError(f'{key}: offline admission is outside the sealed source holds')
            bound_admission(cutover.V2 / 'work', key, authority)
        return result

    runner.check_plan = runner.run.check_plan = plan
    return runner


def configure():
    old = (cutover.E0508 / 'raw/fresh-thrall-production-v2').resolve()
    cutover.V1 = old
    cutover.V2 = old.with_name('fresh-thrall-production-v3')
    cutover.V1_UNIT = 'airaider-e0508-thrall-production-v2.service'
    cutover.V2_UNIT = 'airaider-e0508-thrall-production-v3.service'
    cutover.V1_SHA = PREDECESSOR
    cutover.REQUIRED_OVERLAYS = REQUIRED
    cutover.valid_overlay = python_overlay
    cutover.capture = capture
    cutover.configure = runner_configure
    cutover.validate_carried = validate_carried
    # The shared implementation binds __file__ in the capture and worker unit.
    cutover.__file__ = __file__
    return cutover


if __name__ == '__main__':
    raise SystemExit(configure().main())
