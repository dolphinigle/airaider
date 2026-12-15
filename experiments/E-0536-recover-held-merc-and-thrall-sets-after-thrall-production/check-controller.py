"""Exercise recovery handoff, quota and receipt ordering without provider or Git calls."""

import fcntl
from hashlib import sha256
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, Lock
from time import time
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

import controller as control


class ControllerTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.thrall = self.root / 'thrall'
        self.thrall.mkdir()
        self.run = self.root / 'recovery'
        self.run.mkdir()
        self.work = self.run / 'work'
        self.work.mkdir()
        self.patch('RUN', self.run)
        self.patch('THRALL', self.thrall)
        self.patch('THRALL_TOTAL', 2)
        self.now = 100_000
        self.keys = ['thrall/catkin-man/thrall-melee-1', 'thrall/orc-woman/thrall-melee-1']
        self.bare = self.keys[0].removeprefix('thrall/')
        plan = {'kind': 'thrall', 'pilot': False, 'keys': self.keys, 'unit': control.THRALL_UNIT,
                'work': str(self.thrall / 'work'), 'runtime': str(self.thrall / 'runtime'),
                'source_sha256': {}, 'code_sha256': {}, 'service_environment': {}}
        self.put(self.thrall / 'capture.json', plan)
        self.capture = control.digest(self.thrall / 'capture.json')
        self.patch('THRALL_CAPTURE', self.capture)
        self.unit = {'LoadState': 'loaded', 'ActiveState': 'inactive', 'MainPID': '0', 'ControlPID': '0',
                     'TasksCurrent': '[not set]', 'ExecStart': f'runner run {self.capture} ;'}
        self.show = self.patch('show', Mock(return_value=self.unit))

    def patch(self, name, value):
        mock = patch.object(control, name, value)
        result = mock.start()
        self.addCleanup(mock.stop)
        return result

    def put(self, path, data):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(data))

    def seal(self):
        results = {key: {'stage': ('verified' if key == self.keys[0] else 'native hold')} for key in self.keys}
        for key, row in results.items():
            self.put(self.thrall / 'work' / key / 'result.json', {'look': key, **row})
        self.put(self.thrall / 'finished.json', {'capture_sha256': self.capture, 'state': 'complete',
                 'results': results, 'cohort': 2, 'finished': 2, 'passed': 1, 'published': 1})
        self.put(self.thrall / 'work/verified-index.json', {self.bare: {'mediaCommit': 'b' * 40}})

    def install(self, keys):
        self.put(self.thrall / 'work/installation.json', {'capture_sha256': self.capture, 'verified': keys,
                 'media_commit': 'b' * 40, 'registry_commit': 'c' * 40, 'excluded': []})

    def new_job(self, ordinal, priority=0):
        key = f'merc/catkin-man/thrall-melee-{ordinal}'
        source = self.root / 'original' / key
        self.put(source / 'result.json', {'look': key, 'stage': 'sprite hold'})
        return {'key': key, 'source': str(source), 'stage': 'sprite hold', 'priority': priority,
                'sha256': control.digest(source / 'result.json')}

    def test_quiet_gate_does_not_query_service_until_complete_and_installed(self):
        self.assertIsNone(control.handoff(now=self.now))
        self.seal()
        self.assertIsNone(control.handoff(now=self.now))
        self.install([])
        self.assertIsNone(control.handoff(now=self.now))
        self.show.assert_not_called()
        self.install([self.bare])
        self.unit.update(ActiveState='active', MainPID='8')
        self.assertIsNone(control.handoff(now=self.now))
        self.unit.update(ActiveState='inactive', MainPID='0')
        self.assertEqual(control.handoff(now=self.now)['capture_sha256'], self.capture)

    def test_prior_official_wait_and_deliberate_stop_protect_even_with_eligible_install(self):
        self.seal()
        self.install([self.bare])
        self.put(self.thrall / 'official-wait.json', {'after': self.now + 60})
        self.assertIsNone(control.handoff(now=self.now))
        self.assertIsNotNone(control.handoff(now=self.now + 60))
        self.put(self.thrall / 'stop', {'reason': 'operator'})
        self.assertIsNone(control.handoff(now=self.now + 60))

    def test_forged_install_or_original_terminal_never_opens_gate(self):
        self.seal()
        self.install([self.bare, 'unverified/look'])
        with self.assertRaisesRegex(ValueError, 'installation receipt conflicts'):
            control.handoff(now=self.now)
        self.install([self.bare])
        self.put(self.thrall / 'work' / self.keys[1] / 'result.json', {'stage': 'waiting'})
        with self.assertRaisesRegex(ValueError, 'original thrall terminal'):
            control.handoff(now=self.now)

    def test_gate_can_only_request_reviewed_single_service_and_respects_own_stop(self):
        self.seal()
        self.install([self.bare])
        original = dict(self.unit)
        recovery = {'LoadState': 'loaded', 'ActiveState': 'inactive',
                    'ExecStart': f'/usr/bin/python3 -B {control.HERE / "controller.py"} run ;'}
        self.show.side_effect = lambda name: original if name == control.THRALL_UNIT else recovery
        with patch.object(control.subprocess, 'run') as run:
            control.gate()
            run.assert_called_once_with(['systemctl', '--user', 'start', '--no-block', control.UNIT],
                                        check=True, timeout=8)
            run.reset_mock()
            self.put(self.run / 'stop', {})
            control.gate()
            run.assert_not_called()

    def test_daily_wait_recovers_from_bound_result_without_resubmitting(self):
        job = self.new_job(1)
        target = self.work / job['key']
        outcome = target / 'sheet-outcome.json'
        self.put(outcome, {'returncode': 75})
        result = {'look': job['key'], 'stage': 'source quota hold', 'role': 'sheet',
                  'resets_at': self.now + 30, 'outcome_sha256': control.digest(outcome),
                  'original_result_sha256': job['sha256']}
        self.put(target / 'result.json', result)
        worker = SimpleNamespace(process=Mock())
        control.one_job(worker, job, self.work, 0, self.now + 3600, Event())
        worker.process.assert_not_called()
        progress = control.snapshot({'jobs': [job]}, self.work)
        with self.assertRaisesRegex(ValueError, 'structured provider receipt'):
            control.official_wait(progress, self.now, lambda _key: self.now + 31)
        self.assertEqual(control.official_wait(progress, self.now, lambda _key: self.now + 30)['after'], self.now + 90)
        self.assertIsNone(control.official_wait(progress, self.now + 90))
        self.put(outcome, {'returncode': 77})
        with self.assertRaisesRegex(ValueError, 'bound official reset'):
            control.snapshot({'jobs': [job]}, self.work)

    def test_driver_uses_four_slots_prioritizes_intimidation_and_skips_installed(self):
        ordered = [*(self.new_job(i, 0) for i in range(1, 10)), self.new_job(10, 2)]
        control.write(self.run / 'capture.json', {'jobs': ordered})
        self.patch('available_space', Mock(return_value=True))
        self.patch('meter', Mock(return_value={'resets_at': time() + 86400}))
        current, largest = set(), [0]
        sequence = []
        barrier = Lock()

        def process(job, target, slot, _weekly):
            with barrier:
                self.assertNotIn(slot, current)
                current.add(slot)
                largest[0] = max(largest[0], len(current))
                sequence.append(job['priority'])
            result = {'look': job['key'], 'stage': 'verified', 'original_result_sha256': job['sha256']}
            target.mkdir(parents=True, exist_ok=True)
            control.write(target / 'result.json', result)
            with barrier:
                current.remove(slot)
            return result

        worker = SimpleNamespace(configure=Mock(), process=Mock(side_effect=process),
                                 source_access_wait=Mock(return_value={}), clear_source_pause=Mock())
        receipts = set()

        def publish(work, keys):
            self.assertFalse(receipts & set(keys))
            receipts.update(keys)
            result = {'verified': sorted(receipts), 'entries': {key: {} for key in receipts},
                      'media_commit': 'b' * 40, 'registry_commit': 'c' * 40}
            self.put(work / 'installation.json', result)
            return result

        publisher = SimpleNamespace(publish=Mock(side_effect=publish))
        control.drive({'jobs': ordered}, self.work, worker, publisher, Event(), Event())
        self.assertLessEqual(largest[0], 4)
        self.assertEqual(sequence, sorted(sequence))
        self.assertEqual(control.read(self.run / 'finished.json')['published'], len(ordered))
        calls = publisher.publish.call_count
        control.drive({'jobs': ordered}, self.work, worker, publisher, Event(), Event())
        self.assertEqual(publisher.publish.call_count, calls)
        self.assertEqual(worker.process.call_count, len(ordered))

    def test_existing_cohort_lock_blocks_other_owner(self):
        path = self.root / 'cohort.lock'
        with path.open('a') as owner:
            fcntl.flock(owner, fcntl.LOCK_EX | fcntl.LOCK_NB)
            with self.assertRaises(BlockingIOError), control.lock(path):
                self.fail('A second owner acquired the shared cohort lock')

    def test_watchdog_does_not_treat_retry_status_or_expired_wait_as_progress(self):
        future = {'state': 'quota wait', 'reset_epoch': self.now + 120}
        self.assertTrue(control.protected_wait(future, self.now))
        self.assertFalse(control.protected_wait(future, self.now + 181))
        self.assertTrue(control.protected_wait({'state': 'disk wait', 'retry_epoch': self.now}, self.now))
        self.assertFalse(control.protected_wait({'state': 'disk wait', 'at_epoch': self.now}, self.now))


if __name__ == '__main__':
    unittest.main()
