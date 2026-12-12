"""Check the saved moderation, source restart and deliberate-stop paths without providers."""

from importlib import import_module
from pathlib import Path
import shutil
import signal
from tempfile import TemporaryDirectory
from unittest.mock import patch

run = import_module('continue-merc')
copy = shutil.copyfile


def copy_role(source, work, role):
    for name in (*run.receipt.saved(source, role), f'{role}-request.json', f'{role}-outcome.json'):
        copy(source / name, work / name)


def main():
    _, untouched, moderation, carry = run.archived()
    assert len(untouched) == 1574 and moderation['provider_error']['code'] == 'moderation_blocked'
    original = run.PRIOR / run.HELD
    deferred = run.PRIOR / run.PAIR
    before = run.hashes(original, moderation['role_evidence_sha256'])
    with TemporaryDirectory() as temp:
        root = Path(temp)
        work = root / 'moderation'
        work.mkdir()
        copy(original / 'splash.png', work / 'splash.png')
        copy(original / 'template.png', work / 'template.png')
        copy_role(original, work, 'sheet')
        with patch.object(run, 'draw_once', side_effect=AssertionError('An old attempt would redraw')) as cleared:
            result = run.role_step(run.HELD, work, 'sheet', '', run.receipt.prepared(original, run.HELD))
            assert result == 'provider hold' and not run.PAUSED.is_set() and not run.producer.STOP.is_set()
            cleared.assert_not_called()
        # An unrelated new look still reaches its worker, simulated at the draw boundary.
        unrelated = root / 'next'
        unrelated.mkdir()
        with patch.object(run, 'draw_once', return_value='next reached') as draw:
            assert run.role_step(untouched[0], unrelated, 'splash', '', {}) == 'next reached'
            draw.assert_called_once()
        # A crash after two completed source admissions preserves both. Missing outcomes quarantine.
        kept = root / 'safe-restart'
        run.move_carry(deferred, kept, run.PAIR, carry)
        inputs = run.receipt.prepared(kept, run.PAIR)
        ambiguous = root / 'crash-during-request'
        ambiguous.mkdir()
        copy(deferred / 'splash-request.json', ambiguous / 'splash-request.json')
        with patch.object(run, 'draw_once', side_effect=AssertionError('Crash recovery would redraw')) as draw:
            for role in run.receipt.ROLES:
                assert run.role_step(run.PAIR, kept, role, '', inputs) is None
            assert run.role_step(untouched[1], ambiguous, 'splash', '', {}) == 'ambiguous source hold'
            draw.assert_not_called()
        # A deliberate service stop leaves a marker for later processes as well.
        with patch.object(run, 'RUN', root):
            run.request_stop(signal.SIGTERM, None)
            run.producer.STOP.clear()
            run.producer.STOP_REQUESTED.clear()
            assert run.operator_stop() and (root / 'stop').is_file()
    assert run.hashes(original, before) == before
    run.producer.STOP.clear()
    run.producer.STOP_REQUESTED.clear()
    with TemporaryDirectory() as temp:
        root = Path(temp)
        work = root / 'work'
        run.pilot.SLOTS = root / 'slots'
        key = untouched[0]
        data = {'keys': [key]}
        def complete(_plan, _meter):
            target = work / key
            target.mkdir(parents=True)
            run.queue.terminal(key, target, 'verified')
        waits = []
        errors = [ValueError('Working disk reserve reached')] * 4
        with (patch.object(run, 'RUN', root), patch.object(run, 'WORK', work),
              patch.object(run, 'STATUS', root / 'status.json'),
              patch.object(run.trial, 'PRODUCTION', root), patch.object(run, 'check_plan', return_value=data),
              patch.object(run.signal, 'signal'),
              patch.object(run, 'wait_for_weekly', side_effect=[
                  run.queue.quota.QuotaUsageBlocked('Missing ordinary access'), {}, {}, {}, {}, {}]),
              patch.object(run, 'process') as process,
              patch.object(run, 'wait_recheck', side_effect=lambda state, error: waits.append(state))):
            process.side_effect = lambda plan, meter: (
                (_ for _ in ()).throw(errors.pop()) if errors else complete(plan, meter))
            assert run.supervise('offline') == 0
            assert run.read(run.STATUS)['state'] == 'complete'
        assert waits == ['subscription access wait', *(['blocked on prerequisite'] * 4)]
    service = run.service_definition({'service_environment': {}}, 'offline')
    assert 'StartLimitIntervalSec=0' in service and 'RestartSec=60s' in service and 'Restart=on-failure' in service
    reset = int(run.time()) + 900
    meter = {'used_percent': 1, 'resets_at': reset, 'window_minutes': 10080, 'ordinary_usage_allowed': True}
    with TemporaryDirectory() as temp, patch.object(run, 'RUN', Path(temp)):
        for reading in (meter, {**meter, 'used_percent': 100}):
            with patch.object(run.queue, 'read_snapshot', return_value=reading):
                assert run.wait_for_weekly() == (None if reading['used_percent'] == 100 else meter)
        wait = run.read(Path(temp) / 'official-wait.json')
        assert wait == {'state': 'weekly quota wait', 'after': reset+60}
    print('Auth and four consecutive disk blockers recovered without any provider call or false completion.')
    print('Moderation isolated; next look continues. Crash preserves admitted roles and never resends ambiguity. Explicit stop persists.')


if __name__ == '__main__':
    main()
