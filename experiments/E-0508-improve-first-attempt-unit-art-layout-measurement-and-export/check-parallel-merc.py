"""Exercise four-worker assignment and receipt reuse without a provider."""

from collections import Counter
from importlib import import_module
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
from time import time
from unittest.mock import patch

parallel = import_module('parallel-merc')
run = parallel.run


def main():
    original = parallel.previous_check(parallel.PREVIOUS_SHA)
    keys = original['keys'][:13]
    with TemporaryDirectory() as temporary:
        root = Path(temporary)
        work = root / 'work'
        finished = work / keys[0]
        finished.mkdir(parents=True)
        run.once(finished / 'result.json', {'stage': 'verified'})
        run.once(finished / 'sprite-read.json', {'prior_review': True})
        receipt = (finished / 'sprite-read.json').read_bytes()
        arrivals = Barrier(4, timeout=5)
        shards = parallel.shards(keys[2:])
        calls = Counter()
        def look(key, slot, *args):
            calls[key] += 1
            folder = work / key
            folder.mkdir(parents=True)
            run.once(folder / 'splash-request.json', {'simulated': True})
            run.once(folder / 'result.json', {'stage': 'verified'})
            if key != keys[1]:
                assert key in shards[slot]
                if key == shards[slot][0]:
                    arrivals.wait()
            return 'verified'
        with (patch.object(parallel, 'RUN', root), patch.object(run, 'WORK', work),
              patch.object(run, 'STATUS', root / 'status.json'),
              patch.object(run.checkpoint, 'remote_tip', return_value='offline'),
              patch.object(run.checkpoint, 'remote_registry', return_value={}),
              patch.object(run, 'look', side_effect=look),
              patch.object(run.producer, 'free_space', return_value=10**15),
              patch.object(parallel.base, 'publish'), patch.object(parallel.base, 'render_index', return_value={})):
            assert set(shards) == {0, 1, 2, 3}
            parallel.process({'keys': keys, 'code_sha256': {}}, {'resets_at': time()+60})
            parallel.process({'keys': keys, 'code_sha256': {}}, {'resets_at': time()+60})
        assert calls == Counter(keys[1:]) and (finished / 'sprite-read.json').read_bytes() == receipt
        assert run.WORK == parallel.PREVIOUS / 'work'
        with (patch.object(parallel, 'PREVIOUS', root),
              patch.object(parallel, 'service_state', return_value={'ActiveState': 'inactive',
                                                                    'UnitFileState': 'disabled'})):
            run.once(root / 'stop', {'reason': 'handover'})
            parallel.old_stopped()
            with patch.object(parallel, 'service_state', return_value={'ActiveState': 'active',
                                                                     'UnitFileState': 'enabled'}):
                try:
                    parallel.old_stopped()
                except ValueError:
                    pass
                else:
                    raise AssertionError('Two-worker service still active during handover')
    print('Four concurrent disjoint shards, no duplicated work on restart, old review kept, old active unit rejected.')


if __name__ == '__main__':
    main()
