#!/usr/bin/env python3
"""Exercise the handoff against the frozen renderer and isolated work evidence."""

from copy import deepcopy
import json
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from unittest.mock import patch

M = runpy.run_path(str(Path(__file__).with_name('thrall-locations-v2.py')))
V1, V2 = M['V1'], M['V2']


def rejected(message, operation, *args):
    try:
        operation(*args)
    except ValueError as error:
        assert message in str(error), str(error)
    else:
        raise AssertionError(f'Expected rejection containing {message!r}')


def main():
    controls = V2.controls()
    capture = V2.sealed(V2.checkpoint())
    prior, prior_sha = M['previous_policy']()
    rows = prior['rows']
    bare = lambda key: key.split('/', 1)[1]
    catalog = deepcopy({bare(key): row for key, row in rows.items()})
    targets = sorted(key for key, row in rows.items() if row['skill'] in M['COMBAT'])
    assert len(targets) == 49
    started, future = targets[:2]
    other = next(key for key in rows if key not in targets)
    for key in targets:
        catalog[bare(key)]['vignette'] = 'An empty watchtower under the first winter snow.'
    for key, field in ((other, 'vignette'), (future, 'name')):
        invalid = deepcopy(catalog)
        invalid[bare(key)][field] = 'Unexpected change'
        rejected('outside the', M['location_changes'], prior, invalid)
    invalid = deepcopy(catalog)
    invalid[bare(future)]['spec']['clothes'] = 'Unexpected change'
    rejected('outside the', M['location_changes'], prior, invalid)

    runtime = V2.RUN / 'runtime'
    worker = controls.load('locations_fixture_worker', V2.V1 / 'worker.py')
    with TemporaryDirectory(prefix='e0552-fixture-') as scratch, patch.object(V2, 'RUN', Path(scratch)):
        (V2.RUN / 'runtime').symlink_to(runtime, target_is_directory=True)
        for key in (started, other):
            prepared = V2.RUN / 'work' / key / 'prepared.json'
            prepared.parent.mkdir(parents=True)
            prepared.write_text('preserved fixture\n')
        digest = V1.sha(json.dumps(catalog).encode())
        args = (prior, prior_sha, catalog, digest, capture, worker)
        rejected('already started', M['assemble'], *args, set())
        rejected('no existing recovery work', M['assemble'], *args, {future})
        policy, eligible = M['assemble'](*args, {started})
        assert policy['rows'][started] == rows[started]
        assert policy['rows'][other] == rows[other]
        assert policy['untouched_at_handoff'] == prior['untouched_at_handoff']
        assert set(eligible) == set(targets) - {started}

        data = json.dumps(policy).encode()
        snapshot = V2.RUN / 'thrall-locations-v2.json'
        M['write_once'](snapshot, data)
        M['write_once'](snapshot, data)
        rejected('already exists with different content', M['write_once'], snapshot, b'other')
        rejected('approved SHA-256', V1.pinned, snapshot, '0' * 64)
        policy_sha = V1.sha(data)
        assert json.loads(V1.pinned(snapshot, policy_sha)) == policy
        restart_rows = {key: policy['rows'][key] for key in policy['untouched_at_handoff']}
        restart = V1.untouched(worker, capture, restart_rows, validate_history=False)
        assert started not in restart and other not in restart
        assert all((V2.RUN / 'work' / key / 'prepared.json').read_text() == 'preserved fixture\n'
                   for key in (started, other))
        report = V1.invoke(worker, 'check', {bare(key): row for key, row in eligible.items()})
        assert report['rendered'] == 48
        V1.attach_catalog(worker, restart, policy_sha, policy['bridge_sha256'])
        output = V2.RUN / 'fixture-preparation'
        assert worker.prepare_full_splash(output, future) == worker.receipt.prepared(output, future)
        assert worker.read(output / 'prepared.json')['thrall_catalog_policy_sha256'] == policy_sha
        assert 'An empty watchtower under the first winter snow' in (output / 'splash-prompt.txt').read_text()
        assert 'An empty watchtower' not in (output / 'sheet-prompt.txt').read_text()
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
