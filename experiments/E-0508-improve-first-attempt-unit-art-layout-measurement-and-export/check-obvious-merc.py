"""Exercise the v8 admission, legacy preservation and monitoring without providers."""

from importlib import import_module
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch

fresh = import_module('obvious-merc')
run, progress, policy = fresh.run, fresh.progress, fresh.policy


def stage(path, data):
    path.write_text(json.dumps(data))


def main():
    with TemporaryDirectory() as temp:
        directory = Path(temp)
        work = directory / 'merc/test-man/test-1'
        work.mkdir(parents=True)
        prepared = work / 'sprite-prepared.json'
        request = work / 'sprite-review-request.json'
        with (patch.object(fresh, 'PILOT_REVIEW', return_value='verified') as reader,
              patch.object(fresh.pilot, 'record', return_value='ambiguous review hold') as hold,
              patch.object(progress, 'PHASE') as approved_phase,
              patch.object(progress, 'phase') as old_phase):
            assert fresh.review(work, 'merc') == 'verified'
            reader.assert_called_once_with(work, 'merc')
            fresh.phase(work, 'sprite-code', ['ignored'])
            assert approved_phase.call_args.args[2] == [sys.executable, fresh.SCRIPT, 'code-check',
                                                        fresh.REVIEW_RUNTIME, work]
            for marker in fresh.REVIEW_ATTEMPTS:
                evidence = work / marker
                evidence.touch()
                assert fresh.review(work, 'merc') == 'ambiguous review hold'
                evidence.unlink()
            assert hold.call_count == len(fresh.REVIEW_ATTEMPTS) and reader.call_count == 1

            stage(prepared, {'review_profile': 'physical-merc-v1'})
            original = prepared.read_bytes()
            fresh.phase(work, 'sprite-code', ['legacy'])
            old_phase.assert_called_once_with(work, 'sprite-code', ['legacy'])
            assert prepared.read_bytes() == original
            stage(prepared, {'review_profile': fresh.PROFILE})
            stage(request, {'code_evidence_sha256': fresh.digest(prepared)})
            fresh.phase(work, 'sprite-review', ['ignored'])
            assert approved_phase.call_args.args[2] == [sys.executable, fresh.REVIEW_RUNTIME / fresh.REVIEW_FILE,
                                                        work, '--review-profile', fresh.PROFILE]
            stage(prepared, {'review_profile': fresh.PROFILE, 'changed': True})
            try:
                fresh.phase(work, 'sprite-review', ['must not run'])
            except ValueError as error:
                assert str(error) == 'The fresh review request differs from its prepared profile'
            else:
                raise AssertionError('Changed code evidence reached the model boundary')
            assert approved_phase.call_count == 2

        (work / 'splash.png').write_bytes(b'original')
        stage(work / 'result.json', {'stage': 'sprite hold'})
        with (patch.object(run, 'WORK', directory), patch.object(run, 'paused', return_value=False),
              patch.object(fresh.pilot, 'review', side_effect=AssertionError('prior terminal reviewed'))):
            key = 'merc/test-man/test-1'
            assert run.look(key, 0, {}, {}, {}, {}, '', 0) == 'sprite hold'
            frozen = fresh.inventory([key, 'merc/test-man/test-2'])
            assert frozen == {key: {name: fresh.digest(work / name) for name in (
                'splash.png', 'sprite-prepared.json', 'sprite-review-request.json', 'result.json')}}

        config_path = directory / '.config/airaider/e0508-monitor.json'
        config_path.parent.mkdir(parents=True)
        prior_config = {'unit': fresh.PREVIOUS_UNIT, 'capture_sha256': fresh.PREVIOUS_SHA}
        stage(config_path, prior_config)
        with (patch.object(fresh.Path, 'home', return_value=directory), patch.object(fresh, 'RUN', directory),
              patch.object(run, 'start') as start, patch.object(fresh.subprocess, 'run') as systemctl,
              patch.object(fresh.monitor, 'write_state', side_effect=OSError('temporary write error'))):
            try:
                fresh.start('abc')
            except OSError:
                pass
            else:
                raise AssertionError('Failed binding reported as successful')
            start.assert_called_once_with('abc')
            systemctl.assert_not_called()
        with (patch.object(fresh.Path, 'home', return_value=directory), patch.object(fresh, 'RUN', directory),
              patch.object(run, 'start'), patch.object(fresh.subprocess, 'run') as systemctl):
            fresh.start('abc')
            fresh.start('abc')
            assert fresh.read(config_path) == fresh.monitor_config('abc')
            assert fresh.read(directory / 'previous-monitor.json') == prior_config
            assert [call.args[0][-1] for call in systemctl.call_args_list] == [
                'airaider-e0508-monitor.service', 'airaider-e0508-hourly.service'] * 2
    print('Fresh gate and both monitor bindings passed; prior reviews, terminals, sources and legacy profile preserved.')


if __name__ == '__main__':
    main()
