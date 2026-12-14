"""Replay exact saved outcomes at the draw boundary without any provider calls."""

from datetime import datetime, timedelta, timezone
from importlib import import_module
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from unittest.mock import patch

recovery = import_module('durable-source-merc')
run, receipt = recovery.run, recovery.receipt
KEY = 'merc/easterner-man/blood-magic-6'
ROLE = 'splash'


def copy_role(source, target, role):
    target.mkdir()
    for name in (*receipt.PREPARED, 'prepared.json', *receipt.saved(source, role),
                 f'{role}-request.json', f'{role}-outcome.json'):
        shutil.copyfile(source / name, target / name)
    if role == 'sheet':
        shutil.copyfile(source / 'splash.png', target / 'splash.png')


def stage_quota(work, inputs, valid):
    stamp = datetime(2026, 12, 14, tzinfo=timezone.utc)
    requested = stamp.isoformat()
    observed = (stamp + timedelta(seconds=4)).isoformat()
    finished = (stamp + timedelta(seconds=5)).isoformat()
    attempt = 'splash.limit'
    (work / attempt).write_text(requested)
    log = 'splash-worker.log'
    report = 'splash-worker.txt'
    error = {'type': 'usage_limit_reached', 'limit_window_minutes': 1440,
             'resets_at': int(stamp.timestamp()) + 600, 'resets_in_seconds': 596}
    sessions = 'session id: 00000000-0000-0000-0000-000000000050\n' if valid else ''
    router = json.dumps(json.dumps({'error': error}))
    (work / log).write_text(f'{sessions}{observed} ERROR codex_core::tools::router: error=image generation failed: '
                            f'http 429 Too Many Requests: Some({router})\n')
    (work / report).write_text('Image tool quota declined')
    recovery.once(work / 'splash-request.json', {'at': requested, 'model': receipt.MODEL, 'transparent': True,
                   'prompt_sha256': inputs['splash-prompt.txt'], 'references_in_order': {}})
    recovery.once(work / 'splash-outcome.json', {'at': finished, 'returncode': 75,
                  'sha256': receipt.hashes(work, (attempt, log, report))})


def main():
    source = run.WORK / KEY
    original = receipt.read(source / 'result.json')
    before = original['evidence']['role_evidence_sha256']
    assert receipt.hashes(source, before) == before
    with TemporaryDirectory() as temp:
        scratch = Path(temp)
        exact = scratch / 'exact'
        copy_role(source, exact, ROLE)
        inputs = receipt.prepared(exact, KEY)
        try:
            run.classify(KEY, exact, ROLE, inputs)
        except ValueError as error:
            assert 'worker startup blocked' in str(error)
        else:
            raise AssertionError('The exact old blocker did not reproduce')
        with (patch.object(run, 'classify', recovery.classify),
              patch.object(run, 'draw_once', side_effect=AssertionError('An attempted source would redraw')) as draw):
            assert run.role_step(KEY, exact, ROLE, '', inputs) == 'provider hold'
            draw.assert_not_called()
        assert receipt.read(exact / 'result.json') == original and receipt.hashes(exact, before) == before

        legacy = scratch / 'input-moderation'
        copy_role(run.PRIOR / run.HELD, legacy, 'sheet')
        assert recovery.classify(run.HELD, legacy, 'sheet', receipt.prepared(legacy, run.HELD)) == 'provider hold'

        ambiguous = scratch / 'ambiguous'
        copy_role(source, ambiguous, ROLE)
        (ambiguous / 'splash-worker.log').write_text('nested tool error: python: command not found\n')
        outcome = receipt.read(ambiguous / 'splash-outcome.json')
        outcome['sha256']['splash-worker.log'] = receipt.digest(ambiguous / 'splash-worker.log')
        (ambiguous / 'splash-outcome.json').write_text(json.dumps(outcome))
        assert recovery.classify(KEY, ambiguous, ROLE, inputs) == 'ambiguous source hold'
        assert not run.PAUSED.is_set()
        (ambiguous / 'splash-worker.log').write_text('corrupt digest')
        try:
            recovery.classify(KEY, ambiguous, ROLE, inputs)
        except ValueError as error:
            assert 'hashes changed' in str(error)
        else:
            raise AssertionError('Changed source evidence bypassed integrity')

        for valid in (False, True):
            quota = scratch / f'quota-{valid}'
            quota.mkdir()
            for name in (*receipt.PREPARED, 'prepared.json'):
                shutil.copyfile(source / name, quota / name)
            stage_quota(quota, inputs, valid)
            assert recovery.classify(KEY, quota, ROLE, inputs) == ('daily refusal' if valid else 'ambiguous source hold')
            if valid:
                assert receipt.refusal(quota, KEY, ROLE, inputs, ())['resets_at'] == 1797207000
            assert run.PAUSED.is_set() is valid
        run.PAUSED.clear()

        # The new-issuance guard gets one startup canary. A historic result
        # stays terminal even if the active environment still fails its check.
        marker = scratch / 'launch-wait.json'
        with (patch.object(recovery, 'RUN', scratch),
              patch.object(recovery, 'access_signature', return_value={'host': [1]}),
              patch.object(recovery, 'WEEKLY', return_value={'ready': True}),
              patch.object(run, 'operator_stop', return_value=False), patch.object(run, 'wait_recheck') as wait,
              patch.object(recovery, 'DRAW', return_value='ambiguous source hold') as original_draw):
            assert recovery.draw(KEY, ambiguous, ROLE, '', inputs) == 'ambiguous source hold'
            assert recovery.read(marker)['cause'] == 'startup' and run.PAUSED.is_set()
            assert recovery.draw(KEY, ambiguous, ROLE, '', inputs) == 'waiting'
            assert original_draw.call_count == 1
            assert recovery.weekly() == {'ready': True}
            assert recovery.draw(KEY, ambiguous, ROLE, '', inputs) == 'ambiguous source hold'
            assert recovery.read(marker)['probe_used']
            assert recovery.weekly() is None and original_draw.call_count == 2
            assert all(call.args[0] == 'subscription access wait' for call in wait.call_args_list)

            marker.unlink()
            stamp = receipt.read(ambiguous / 'splash-request.json')['at']
            (ambiguous / 'splash-worker.log').write_text(
                f'{stamp} ERROR codex_core::tools::router: error=image generation failed: http 401 Unauthorized\n')
            assert recovery.draw(KEY, ambiguous, ROLE, '', inputs) == 'ambiguous source hold'
            assert recovery.read(marker)['cause'] == 'authentication'
            assert recovery.weekly() is None
            with patch.object(recovery, 'access_signature', return_value={'host': [2]}):
                assert recovery.weekly() == {'ready': True} and not marker.exists()
        run.PAUSED.clear()

    with (patch.object(recovery, 'WEEKLY', side_effect=run.queue.quota.QuotaUnavailable('live meter offline')),
          patch.object(run, 'wait_recheck') as wait):
        assert recovery.weekly() is None
        assert wait.call_args.args[0] == 'subscription access wait'
    assert receipt.hashes(source, before) == before and receipt.read(source / 'result.json') == original
    print('Exact output moderation and prior input moderation passed. Nested startup wording, ambiguous quota, '
          'structured daily reset, live authentication waits, single startup probe and integrity passed without providers.')


if __name__ == '__main__':
    main()
