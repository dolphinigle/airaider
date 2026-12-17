#!/usr/bin/env python3
"""Exercise the catalog handoff on the bound roster without altering live work or dispatching."""

import json
from pathlib import Path
import os
import runpy
from tempfile import TemporaryDirectory
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
M = runpy.run_path(str(HERE / 'resume-catalog-v1.py'))
V2 = M['V2']


def rejected(function, *args):
    try:
        function(*args)
    except ValueError:
        return
    raise AssertionError('Expected the catalog handoff to reject invalid evidence')


def main():
    controls = V2.controls()
    capture = V2.sealed(V2.checkpoint())
    targets = next(HERE.parent.glob('E-0550-*/targets.txt'))
    keys = targets.read_text().splitlines()
    ids = {key.split('/', 1)[1] for key in keys}
    catalog = M['CATALOG']
    frozen = json.loads((V2.RUN / 'runtime' / catalog).read_bytes())
    fixture = {key: dict(row) for key, row in frozen.items()}
    unrelated = next(key for key in fixture if key not in ids)
    for key in ids | {unrelated}:
        fixture[key]['name'] += ' Fixture'

    with TemporaryDirectory(prefix='e0548-catalog-check-') as temp:
        root = Path(temp)
        path = root / catalog
        path.parent.mkdir(parents=True)
        path.write_text(json.dumps(fixture))
        with patch.object(controls, 'REPO', root):
            rejected(M['assemble'], capture, '0' * 64, targets)
            policy = M['assemble'](capture, controls.digest(path), targets)
        assert set(policy['rows']) == set(keys)
        assert all(key.split('/', 1)[1] != unrelated for key in policy['rows'])

        worker = controls.load('check_catalog_worker', V2.V1 / 'worker.py')
        eligible = M['untouched'](worker, capture, policy['rows'])
        assert eligible
        key = next(iter(eligible))
        selected = V2.RUN / 'work' / key
        original_exists = os.path.lexists
        with patch.object(os.path, 'lexists', lambda path: path == selected or original_exists(path)):
            assert key not in M['untouched'](worker, capture, policy['rows'], validate_history=False)

        before = controls.digest(V2.RUN / 'runtime' / catalog)
        report = M['invoke'](worker, 'check', {k.split('/', 1)[1]: row for k, row in eligible.items()})
        assert report['rendered'] == len(eligible)
        work = root / 'prepared'
        policy_sha = M['sha'](json.dumps(policy).encode())
        with patch.object(worker, 'prepare_full_splash', return_value='original preparation') as original:
            M['attach_catalog'](worker, eligible, policy_sha, policy['bridge_sha256'])
            assert worker.prepare_full_splash(root / 'other', f'thrall/{unrelated}') == 'original preparation'
            original.assert_called_once()
            inputs = worker.prepare_full_splash(work, key)
            assert worker.read(work / 'prepared.json')['thrall_catalog_policy_sha256'] == policy_sha
            assert worker.receipt.prepared(work, key) == inputs
            assert worker.read(work / 'concept.json')['name'].endswith(' Fixture')
            with patch.object(os.path, 'lexists', lambda path: path == selected or original_exists(path)):
                rejected(worker.prepare_full_splash, root / 'blocked', key)
        assert controls.digest(V2.RUN / 'runtime' / catalog) == before

    print(json.dumps({'eligible_fixture_rows': len(eligible), **report}, indent=2))


if __name__ == '__main__':
    main()
