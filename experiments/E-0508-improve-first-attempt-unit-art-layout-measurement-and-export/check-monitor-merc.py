"""Provider-free tests of the independent E-0508 progress monitor."""

from hashlib import sha256
from importlib import import_module
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


monitor = import_module('monitor-merc')
hourly = import_module('hourly-merc')
recovery = import_module('monitor-merc-recovery')
LOOKS = ('merc/test-man/firearm-1', 'merc/test-woman/firearm-1')
NOW = 100_000


def put(path, payload, at):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload))
    os.utime(path, (at, at))
    return path


class MonitorTest(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.work = self.root / 'shared-work'
        self.run = self.root / 'capture'
        capture = put(self.run / 'capture.json', {'keys': LOOKS}, NOW - 3600)
        self.expected = sha256(capture.read_bytes()).hexdigest()
        self.state_file = self.root / 'monitor.json'
        self.config = {'capture': str(capture), 'capture_sha256': self.expected,
                       'work': str(self.work), 'unit': 'merc-fixture.service', 'monitor_state': str(self.state_file)}
        self.service = {'ActiveState': 'active', 'InvocationID': 'fixture', 'ExecStart': f'runner {self.expected}'}
        self.service_mock = patch.object(monitor, 'service_state', return_value=self.service)
        self.notify_mock = patch.object(monitor.subprocess, 'run')
        self.mock_notify = self.notify_mock.start()
        self.service_mock.start()
        self.addCleanup(self.notify_mock.stop)
        self.addCleanup(self.service_mock.stop)

    def status(self, state, at=NOW, **fields):
        put(self.run / 'status.json', {'state': state, **fields}, at)

    def check(self, now=NOW, dry_run=True):
        return monitor.check(self.config, now, dry_run)

    def test_running_without_new_receipts_has_stalled_even_with_live_status(self):
        self.status('running')
        old = NOW - monitor.PROGRESS_TIMEOUT - 1
        put(self.work / LOOKS[0] / 'result.json', {'stage': 'native hold'}, old)
        result = self.check()
        self.assertEqual(result['state'], 'progress')
        self.assertTrue(result['alert_due'])
        self.assertFalse(self.state_file.exists())
        self.mock_notify.assert_not_called()

    def test_overdue_source_surfaces_while_other_look_progresses(self):
        self.status('running')
        oldest = self.work / LOOKS[0] / 'splash-request.json'
        put(oldest, {}, NOW - monitor.PHASE_TIMEOUT + 1)
        put(self.work / LOOKS[1] / 'result.json', {'stage': 'sprite hold'}, NOW - 1)
        self.assertEqual(self.check()['state'], 'progressing')
        report = self.check(NOW + 2)
        self.assertEqual(report['state'], 'phase')
        self.assertIn(LOOKS[0], report['detail'])

    def test_wait_deadline_expires_with_or_without_recent_status(self):
        self.status('weekly quota wait', resumes_at=NOW + 30)
        put(self.run / 'official-wait.json', {'after': NOW + 60}, NOW - 3600)
        self.assertEqual(self.check()['state'], 'quota wait')
        self.assertEqual(self.check(dry_run=False)['last_quota_wait_epoch'], NOW)
        self.assertEqual(self.check(NOW + 61 + monitor.WAIT_GRACE)['state'], 'quota overdue')
        (self.run / 'official-wait.json').unlink()
        self.assertEqual(self.check()['state'], 'quota wait')
        self.status('running', NOW + 1)
        self.assertEqual(self.check(NOW + 1, dry_run=False)['last_quota_wait_epoch'], NOW)

    def test_repeated_prerequisite_status_alerts_once_per_interval(self):
        put(self.work / LOOKS[0] / 'sheet-outcome.json', {}, NOW - 30)
        for elapsed in (0, 120, 240, 360):
            self.status('blocked on prerequisite', NOW + elapsed, next_retry_epoch=NOW + elapsed + 60)
            report = self.check(NOW + elapsed, dry_run=False)
            self.assertEqual(report['alert_due'], elapsed >= 240)
        self.assertEqual(self.mock_notify.call_count, 1)
        self.assertTrue(monitor.read(self.state_file)['last_notice']['sent'])
        self.assertIsNone(monitor.send_notice(self.state_file, 0, NOW + 480, 'Hourly issue'))
        self.assertEqual(self.mock_notify.call_count, 1)

    def test_complete_requires_publication_receipt_and_reports_backlog_separately(self):
        self.status('running')
        put(self.work / LOOKS[0] / 'result.json', {'stage': 'verified'}, NOW - 3500)
        put(self.work / LOOKS[1] / 'result.json', {'stage': 'native hold'}, NOW - 1)
        self.assertEqual(self.check()['state'], 'publication')
        put(self.work / 'merc/publication.json', {'verified': [LOOKS[0].removeprefix('merc/')]}, NOW)
        self.service['ActiveState'] = 'inactive'
        self.assertEqual(self.check()['state'], 'complete')

    def test_deliberate_stop_excludes_service_failure_and_mismatch_is_visible(self):
        self.service['ActiveState'] = 'inactive'
        self.assertEqual(self.check()['state'], 'service')
        put(self.run / 'stop', {}, NOW)
        self.assertEqual(self.check()['state'], 'stopped')
        self.service['ExecStart'] = 'runner unrelated-capture'
        self.assertEqual(self.check()['state'], 'binding')

    def test_fast_guard_uses_results_not_retry_writes_or_new_invocations(self):
        self.status('blocked on prerequisite', next_retry_epoch=NOW + 60)
        put(self.work / LOOKS[0] / 'splash-request.json', {}, NOW - 3)
        put(self.work / LOOKS[0] / 'splash-outcome.json', {'returncode': 76}, NOW - 1)
        config_path = self.root / 'monitor-config.json'
        with patch.object(recovery, 'recover', return_value={
            'action': 'withheld', 'reason': 'The retained reason cannot be resolved safely.', 'attempted': False,
        }) as repair:
            first = recovery.check(self.config, NOW, recovery_config=config_path)
            self.assertEqual(first['latest_progress_epoch'], 0)
            self.assertEqual(first['recovery']['action'], 'withheld')
            self.service['InvocationID'] = 'changed-but-no-work'
            self.status('progress restart wait', NOW + 120, next_retry_epoch=NOW + 180)
            following = recovery.check(self.config, NOW + 120, recovery_config=config_path)
            self.assertEqual(following['latest_progress_epoch'], 0)
            self.assertEqual(repair.call_count, 2)
            self.assertEqual(self.mock_notify.call_count, 1)

    def test_inactive_queue_waiting_on_official_reset_never_calls_helper(self):
        self.service['ActiveState'] = 'inactive'
        put(self.run / 'official-wait.json', {'after': NOW + 3600}, NOW)
        with patch.object(recovery, 'recover') as repair:
            self.assertEqual(recovery.check(self.config, NOW, recovery_config=self.root / 'config')['state'], 'quota wait')
            repair.assert_not_called()

    def test_restart_request_requires_a_later_durable_receipt(self):
        self.status('blocked on prerequisite')
        with (patch.object(recovery, 'recover', return_value={
                  'action': 'restart requested', 'reason': 'Bound fixture action.', 'attempted': True,
              }), patch.object(recovery, 'time', return_value=NOW + 2)):
            first = recovery.check(self.config, NOW, recovery_config=self.root / 'config')
        self.assertNotIn('progress_observed_epoch', first['last_recovery'])
        self.status('running', NOW + 5)
        self.service['InvocationID'] = 'restart-alone'
        put(self.work / LOOKS[0] / 'result.json', {'stage': 'native hold'}, NOW + 1)
        self.assertNotIn('progress_observed_epoch', recovery.check(self.config, NOW + 6)['last_recovery'])
        put(self.work / LOOKS[1] / 'result.json', {'stage': 'native hold'}, NOW + 10)
        self.assertEqual(recovery.check(self.config, NOW + 12)['last_recovery']['progress_observed_epoch'], NOW + 10)


class HourlyTest(unittest.TestCase):
    def setUp(self):
        self.previous = {'capture_sha256': 'cap', 'checked_epoch': NOW - 3600, 'queue_state': 'progressing',
                         'totals': dict(zip(hourly.METRICS, (10, 6, 4, 4, 90))),
                         'latest_receipt_epoch': NOW - 3700}
        self.current = {'capture_sha256': 'cap', 'checked_epoch': NOW, 'state': 'progressing',
                        'unit': 'merc-fixture.service', 'detail': 'Receipts are current.',
                        'latest_receipt_epoch': NOW - 30, **dict(zip(hourly.METRICS, (14, 8, 6, 5, 86)))}
        self.guard = {'capture_sha256': 'cap', 'unit': 'merc-fixture.service', 'checked_epoch': NOW - 30}

    def compare(self, guard_active=True):
        return hourly.compare(self.current, self.previous, self.guard, guard_active)

    def test_elapsed_counts_and_same_capture_baseline(self):
        report = self.compare()
        self.assertEqual(report['delta'], dict(zip(hourly.METRICS, (4, 2, 2, 1, -4))))
        self.assertEqual(report['interval_seconds'], 3600)
        self.assertTrue(report['receipt_advanced'])
        self.assertIsNone(report['notice_due'])
        self.previous['capture_sha256'] = 'old-cap'
        self.assertEqual(self.compare()['verdict'], 'baseline')
        self.assertEqual(self.compare()['delta'], {})

    def test_no_finished_looks_distinct_from_acute_stall_and_short_interval(self):
        self.current.update(self.previous['totals'])
        report = self.compare()
        self.assertEqual(report['verdict'], 'no finished looks')
        self.assertIsNotNone(report['notice_due'])
        self.assertTrue(report['receipt_advanced'])
        self.previous['checked_epoch'] = NOW - 600
        self.assertEqual(self.compare()['verdict'], 'progressing')
        self.current['state'] = 'progress'
        self.assertEqual(self.compare()['verdict'], 'stalled')
        self.assertIsNone(self.compare()['notice_due'])

    def test_official_wait_and_first_check_after_it_suppress_no_finished_alert(self):
        self.current.update(self.previous['totals'], state='quota wait', resume_epoch=NOW + 3600)
        report = self.compare()
        self.assertEqual(report['verdict'], 'quota wait')
        self.assertEqual(report['resume_epoch'], NOW + 3600)
        self.assertIsNone(report['notice_due'])
        self.current['state'] = 'progressing'
        self.previous['queue_state'] = 'quota wait'
        self.assertEqual(self.compare()['verdict'], 'progressing')

    def test_dead_or_stale_guard_is_detected_with_real_receipt_progress(self):
        self.assertEqual(self.compare(guard_active=False)['verdict'], 'monitor stale or stopped')
        self.guard['checked_epoch'] = NOW - hourly.GUARD_MAX_AGE - 1
        report = self.compare()
        self.assertEqual(report['verdict'], 'monitor stale or stopped')
        self.assertIsNotNone(report['notice_due'])
        self.assertTrue(report['receipt_advanced'])
        self.current['state'] = 'complete'
        self.assertIsNone(self.compare()['notice_due'])

    def test_only_held_finishes_alert_after_a_full_active_hour(self):
        self.current.update(finished=14, held=10, passed=4)
        self.assertEqual(self.compare()['verdict'], 'only held looks')
        self.assertIn('All 4', self.compare()['notice_due'])
        self.guard['last_quota_wait_epoch'] = NOW - 1800
        self.assertIsNone(self.compare()['notice_due'])
        self.guard.pop('last_quota_wait_epoch')
        self.current.update(finished=13, held=9)
        self.assertIsNone(self.compare()['notice_due'])

    def test_observed_v9_retry_hour_invokes_and_records_recovery_hook(self):
        # The actual Dec 14 00:03 and 01:03 UTC entries had these identical totals and last receipt.
        self.current.update(state='retry', alert_due=False, latest_progress_epoch=NOW - 3900)
        totals = dict(zip(hourly.METRICS, (1188, 553, 635, 635, 432)))
        self.current.update(totals)
        self.previous.update(totals=totals, latest_progress_epoch=NOW - 3900, queue_state='retry')
        with TemporaryDirectory() as directory:
            base = Path(directory)
            guard = put(base / 'guard.json', self.guard, NOW)
            hourly_state = put(base / 'hour.json', self.previous, NOW)
            config = {'monitor_state': str(guard), 'hourly_state': str(hourly_state)}
            result = {'action': 'withheld', 'reason': 'Unrecognized source failure.', 'attempted': False}
            with (patch.object(recovery, 'check', return_value=self.current),
                  patch.object(monitor, 'service_state', return_value={'ActiveState': 'active'}),
                  patch.object(recovery, 'recover', return_value=result) as hook,
                  patch.object(monitor, 'send_notice') as notice):
                notice.return_value = None
                report = hourly.check(config, NOW, recovery_config=base / 'config.json')
                hook.assert_called_once_with(base / 'config.json')
                self.assertIn('Unrecognized source failure', notice.call_args.args[-1])
            self.assertTrue(report['no_finished'])
            self.assertFalse(report['receipt_advanced'])
            self.assertEqual(report['queue_state'], 'retry')
            self.assertEqual(monitor.read(hourly_state)['recovery'], result)

    def test_stale_guard_runs_local_repair_hook_and_keeps_queue_untouched_when_progressing(self):
        with TemporaryDirectory() as directory:
            base = Path(directory)
            config = {'monitor_state': str(base / 'guard.json'), 'hourly_state': str(base / 'hour.json')}
            with (patch.object(recovery, 'check', return_value=self.current),
                  patch.object(monitor, 'service_state', return_value={'ActiveState': 'inactive'}),
                  patch.object(hourly, 'repair_guard', return_value={
                      'action': 'guard check requested', 'reason': 'Awaiting a fresh check.',
                  }) as repair,
                  patch.object(recovery, 'recover') as queue,
                  patch.object(monitor, 'send_notice', return_value=None)):
                report = hourly.check(config, NOW, recovery_config=base / 'config.json')
                repair.assert_called_once()
                queue.assert_not_called()
            self.assertEqual(report['guard_action']['action'], 'guard check requested')


if __name__ == '__main__':
    unittest.main()
