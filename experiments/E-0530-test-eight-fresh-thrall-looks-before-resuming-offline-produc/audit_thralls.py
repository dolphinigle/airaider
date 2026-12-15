"""Validate supplemental human-confirmed exclusions without changing frozen receipts."""

from hashlib import sha256
import json
import re


MANIFEST = 'installation-exclusions.json'
SHA = re.compile(r'[a-f0-9]{64}')
LOOK = re.compile(r'[a-z0-9-]+/[a-z0-9-]+')
EXPORT = re.compile(r'u-[a-z0-9-]+\.webp')
ORIGINALS = {'splash.png', 'sheet.png'}


def read_plain(path):
    if not path.is_file() or path.is_symlink():
        raise ValueError('Expected a regular supplemental audit evidence file')
    return path.read_bytes()


def inspect(work, capture_sha, keys, index):
    """Return the manifest digest and confirmed IDs after checking exact bytes."""
    path = work / MANIFEST
    if not path.exists() and not path.is_symlink():
        return None, {}
    data = read_plain(path)
    manifest = json.loads(data)
    if manifest['capture_sha256'] != capture_sha or manifest['confirmed_by'] not in ('codex', 'designer'):
        raise ValueError('Supplemental exclusions require confirmation for the exact thrall capture')
    exclusions = manifest['excluded']
    if not isinstance(exclusions, dict):
        raise ValueError('Expected a map of confirmed thrall exclusions')
    allowed = {key.removeprefix('thrall/') for key in keys}
    checked = {}
    for key, defect in exclusions.items():
        if not LOOK.fullmatch(key) or key not in allowed or key not in index:
            raise ValueError('A supplemental exclusion must name an archived look in this cohort')
        look = work / 'thrall' / key
        if look.resolve() != look:
            raise ValueError('A supplemental exclusion cannot use linked source evidence')
        result = json.loads(read_plain(look / 'result.json'))
        if result['stage'] != 'verified' or result['look'] not in (key, f'thrall/{key}'):
            raise ValueError('Only an otherwise-passing result can be supplementally excluded')
        reason, originals, exports = defect['reason'], defect['original_sha256'], defect['export_sha256']
        if not isinstance(reason, str) or not reason.strip() or set(originals) != ORIGINALS or not exports:
            raise ValueError('Each exclusion needs a visible defect, both sources and affected exports')
        for name, expected in originals.items():
            proof = json.loads(read_plain(look / name.replace('.png', '-outcome.json')))
            if (not SHA.fullmatch(expected) or proof['returncode'] != 0 or proof['sha256'][name] != expected
                    or sha256(read_plain(look / name)).hexdigest() != expected):
                raise ValueError('The confirmed defect no longer binds to the exact admitted native source')
        for name, expected in exports.items():
            if (not EXPORT.fullmatch(name) or not SHA.fullmatch(expected) or index[key]['sha256'][name] != expected
                    or sha256(read_plain(look / name)).hexdigest() != expected):
                raise ValueError('The confirmed defect no longer binds to the exact archived export')
        checked[key] = reason
    return sha256(data).hexdigest(), checked
