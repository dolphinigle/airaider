"""Provider-free thrall progress monitor tests."""

from hashlib import sha256
from importlib import import_module
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


thrall = import_module('monitor-thrall')
LOOKS = ('thrall/catkin-man/thrall-melee-1', 'thrall/catkin-man/thrall-melee-2')
NOW = 100_000


def put(path, document, at):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(document))
    os.utime(path, (at, at))


class ThrallMonitorTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.work = self.root / 'run/work'
        self.first = self.work / LOOKS[0]
        self.second = self.work / LOOKS[1]
        self.capture = self.root / 'run/capture.json'
        put(self.capture, {'kind': 'thrall', 'pilot': True, 'keys': LOOKS, 'work': str(self.work),
                           'unit': 'airaider-e0508-thrall-pilot-v1.service'}, NOW - 4000)
        digest = sha256(self.capture.read_bytes()).hexdigest()
        self.config = {'capture': str(self.capture), 'capture_sha256': digest}
        self.service = {'ActiveState': 'active', 'ExecStart': f'fixture run {digest}'}
        state = patch.object(thrall, 'STATE', self.root / 'local')
        unit = patch.object(thrall.monitor, 'service_state', return_value=self.service)
        state.start()
        self.unit = unit.start()
        self.addCleanup(unit.stop)
        self.addCleanup(state.stop)

    def status(self, state, at=NOW, **fields):
        put(self.capture.parent / 'status.json', {'state': state, **fields}, at)

    def test_requests_and_failed_roles_do_not_move_progress(self):
        put(self.first / 'splash-request.json', {}, NOW - 200)
        put(self.first / 'splash-outcome.json', {'returncode': 76}, NOW - 100)
        put(self.second / 'splash-request.json', {}, NOW - 80)
        progress = thrall.receipt_progress(self.work, LOOKS)
        self.assertEqual(progress['latest_receipt_epoch'], 0)
        self.assertEqual(progress['remaining'], 2)
        self.assertEqual(progress['in_flight'], [(NOW - 80, LOOKS[1], 'splash')])

    def test_release_counts_saved_roles_reads_holds_and_publication_separately(self):
        put(self.first / 'splash.png', {}, NOW - 100)
        put(self.first / 'splash-outcome.json', {'returncode': 0, 'sha256': {'splash.png': 'a' * 64}}, NOW - 100)
        put(self.first / 'sprite-read.json', {'answer': 'saved mock answer'}, NOW - 65)
        put(self.first / 'result.json', {'stage': 'verified'}, NOW - 60)
        put(self.second / 'result.json', {'stage': 'native hold'}, NOW - 40)
        snapshot = thrall.receipt_progress(self.work, LOOKS)
        self.assertEqual([snapshot[k] for k in ('finished', 'passed', 'held', 'published', 'remaining',
                                               'native_roles', 'vision_reads')], [2, 1, 1, 0, 0, 1, 1])
        self.assertEqual(snapshot['oldest_unarchived_epoch'], NOW - 60)
        put(self.work / 'verified-index.json', {LOOKS[0][len('thrall/'):]: {'mediaCommit': 'c' * 40}}, NOW)
        snapshot = thrall.receipt_progress(self.work, LOOKS)
        self.assertEqual((snapshot['archived'], snapshot['published']), (1, 0))
        self.assertEqual(snapshot['latest_receipt_epoch'], NOW)
        installation = self.work / 'installation.json'
        put(installation, {'verified': [LOOKS[0][len('thrall/'):]], 'media_commit': 'c' * 40,
                           'registry_commit': 'd' * 40}, NOW + 20)
        snapshot = thrall.receipt_progress(self.work, LOOKS, installation)
        self.assertEqual(snapshot['published'], 1)
        self.assertEqual(snapshot['latest_receipt_epoch'], NOW + 20)

    def test_quota_and_deliberate_stop_protect_inactive_work(self):
        self.service['ActiveState'] = 'inactive'
        self.status('weekly image quota wait')
        official = self.capture.parent / 'official-wait.json'
        put(official, {'after': NOW + 3600}, NOW)
        report = thrall.check(self.config, 'fast', NOW, True)
        self.assertEqual(report['state'], 'quota wait')
        self.assertIsNone(report['notice_due'])
        self.assertEqual(thrall.check(self.config, 'fast', NOW + 4000, True)['state'], 'quota overdue')
        put(self.capture.parent / 'stop', {}, NOW)
        report = thrall.check(self.config, 'fast', NOW + 4000, True)
        self.assertEqual(report['state'], 'stopped')
        self.assertIsNone(report['notice_due'])

    def test_status_retries_and_new_invocation_do_not_hide_hourly_zero_deltas(self):
        self.status('blocked on prerequisite', NOW, next_retry_epoch=NOW + 60)
        fast = thrall.check(self.config, 'fast', NOW, True)
        self.assertEqual(fast['state'], 'retry')
        self.assertIsNotNone(fast['notice_due'])
        put(thrall.STATE / 'e0530-thrall-hourly.json', fast, NOW)
        self.service['InvocationID'] = 'new-but-no-progress'
        self.status('progress restart wait', NOW + 3610, next_retry_epoch=NOW + 3700)
        fresh = thrall.check(self.config, 'fast', NOW + 3610, True)
        put(thrall.STATE / 'e0530-thrall-fast.json', fresh, NOW + 3610)
        self.unit.return_value = self.service
        report = thrall.check(self.config, 'hourly', NOW + 3612, True)
        self.assertEqual(report['delta']['finished'], 0)
        self.assertEqual(report['delta']['native_roles'], 0)
        self.assertTrue(report['no_finished'])
        self.assertIn('No thrall sets finished', report['notice_due'])

    def test_overdue_phase_can_be_seen_while_another_look_advances(self):
        put(self.first / 'sprite-review-request.json', {}, NOW - 1800)
        put(self.second / 'result.json', {'stage': 'native hold'}, NOW - 1)
        report = thrall.check(self.config, 'fast', NOW, True)
        self.assertEqual(report['state'], 'phase overdue')
        self.assertEqual(report['finished'], 1)

    def test_pilot_can_finish_without_installing_its_verified_art(self):
        put(self.first / 'result.json', {'stage': 'verified'}, NOW - 3000)
        put(self.second / 'result.json', {'stage': 'native hold'}, NOW - 2800)
        self.assertEqual(thrall.check(self.config, 'fast', NOW, True)['state'], 'archive overdue')
        put(self.work / 'verified-index.json', {LOOKS[0][len('thrall/'):]: {'mediaCommit': 'c' * 40}}, NOW - 1)
        self.assertEqual(thrall.check(self.config, 'fast', NOW, True)['state'], 'progressing')
        final = self.capture.parent / 'finished.json'
        marker = {'capture_sha256': self.config['capture_sha256'], 'state': 'complete',
                  'cohort': 2, 'finished': 2, 'passed': 1, 'published': 1}
        put(final, {**marker, 'published': 0}, NOW)
        self.assertEqual(thrall.check(self.config, 'fast', NOW, True)['state'], 'invalid final receipt')
        put(final, marker, NOW)
        report = thrall.check(self.config, 'fast', NOW, True)
        self.assertEqual(report['state'], 'complete')
        self.assertEqual((report['passed'], report['archived'], report['published']), (1, 1, 0))

    def test_hourly_only_reinforces_its_existing_guard(self):
        put(self.first / 'result.json', {'stage': 'native hold'}, NOW - 1)
        with (patch.object(thrall, 'repair_guard', return_value='Requested a guard check.') as request,
              patch.object(thrall, 'notify', return_value=None)):
            report = thrall.check(self.config, 'hourly', NOW, False)
            request.assert_called_once()
            self.assertIn('Requested a guard check.', report['notice_due'])
        with patch.object(thrall.subprocess, 'run') as run:
            run.return_value.stdout = 'enabled\n'
            thrall.repair_guard()
            self.assertEqual(run.call_args.args[0][-2:], [thrall.GUARD_TIMER, thrall.GUARD_SERVICE])

    def test_monitor_reports_confirmed_exclusions_without_rewriting_passing_results(self):
        bare = LOOKS[0].removeprefix('thrall/')
        put(self.first / 'result.json', {'stage': 'verified', 'look': LOOKS[0]}, NOW - 70)
        originals = {}
        for role in ('splash', 'sheet'):
            name = f'{role}.png'
            put(self.first / name, {'fixture': role}, NOW - 100)
            originals[name] = sha256((self.first / name).read_bytes()).hexdigest()
            put(self.first / f'{role}-outcome.json', {'returncode': 0, 'sha256': {name: originals[name]}}, NOW - 99)
        export = self.first / 'u-idle.webp'
        put(export, {'fixture': 'export'}, NOW - 80)
        exports = {export.name: sha256(export.read_bytes()).hexdigest()}
        put(self.work / 'verified-index.json', {bare: {'mediaCommit': 'c' * 40, 'sha256': exports}}, NOW - 50)
        put(self.work / 'installation-exclusions.json', {'capture_sha256': self.config['capture_sha256'],
            'confirmed_by': 'codex', 'excluded': {bare: {'reason': 'Fixture defect',
            'original_sha256': originals, 'export_sha256': exports}}}, NOW)
        report = thrall.check(self.config, 'fast', NOW, True)
        self.assertEqual((report['passed'], report['archived'], report['excluded'], report['eligible']), (1, 1, 1, 0))
        self.assertEqual(report['excluded_looks'], [bare])
        self.assertEqual(thrall.monitor.read(self.first / 'result.json')['stage'], 'verified')
        put(export, {'fixture': 'changed'}, NOW + 1)
        report = thrall.check(self.config, 'fast', NOW + 1, True)
        self.assertEqual(report['state'], 'invalid export audit')
        self.assertIsNone(report['eligible'])


if __name__ == '__main__':
    unittest.main()
