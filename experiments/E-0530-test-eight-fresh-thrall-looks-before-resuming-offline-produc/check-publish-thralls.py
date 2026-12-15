"""Exercise the pilot and bulk publisher gates with no provider or Git remote."""

from hashlib import sha256
from importlib import import_module
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import audit_thralls


publisher = import_module('publish-thralls')


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data))


class PublisherTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.work = self.root / 'work'
        self.runtime = self.root / 'runtime'
        self.capture = self.root / 'capture.json'
        self.receipt = self.work / 'installation.json'
        self.index = self.work / 'verified-index.json'
        self.unit = {'ActiveState': 'inactive', 'MainPID': '0', 'ControlPID': '0'}
        self.mock('LOCK', self.root / 'local/lock')
        self.mock('code_check', None)
        self.mock('production_state', self.unit)
        self.install = self.mock('install', None)
        self.install.side_effect = lambda work, runtime, plan, pending: {
            'verified': sorted(pending), 'media_commit': 'a' * 40, 'registry_commit': 'b' * 40,
        }

    def mock(self, name, value):
        if name == 'LOCK':
            mocked = patch.object(publisher, name, value)
        else:
            mocked = patch.object(publisher, name, return_value=value)
        result = mocked.start()
        self.addCleanup(mocked.stop)
        return result

    def capture_for(self, count, pilot=True):
        keys = [f'thrall/catkin-man/thrall-melee-{index + 1}' for index in range(count)]
        stage = 'pilot' if pilot else 'production'
        plan = {'kind': 'thrall', 'pilot': pilot, 'keys': keys, 'work': str(self.work),
                'runtime': str(self.runtime), 'unit': f'airaider-e0508-thrall-{stage}-v1.service'}
        save(self.capture, plan)
        self.expected = sha256(self.capture.read_bytes()).hexdigest()
        self.config = {'capture': str(self.capture), 'capture_sha256': self.expected,
                       'installation': str(self.receipt)}
        return keys

    def archive(self, keys, count):
        index = {}
        for key in keys[:count]:
            index[key.removeprefix('thrall/')] = {'mediaCommit': 'c' * 40}
            save(self.work / key / 'result.json', {'look': key, 'stage': 'verified'})
        save(self.index, index)

    def final(self, keys, passed):
        save(self.root / 'finished.json', {'capture_sha256': self.expected, 'state': 'complete',
             'results': {key: {'stage': 'verified' if index < passed else 'native hold'}
                         for index, key in enumerate(keys)}, 'finished': len(keys), 'cohort': len(keys),
             'passed': passed, 'published': passed})

    def audit(self, excluded=None):
        save(self.work / audit_thralls.MANIFEST, {'capture_sha256': self.expected,
             'confirmed_by': 'codex', 'excluded': excluded or {}})

    def defect(self, key):
        directory = self.work / key
        originals = {}
        for role in ('splash', 'sheet'):
            name = f'{role}.png'
            path = directory / name
            path.write_bytes(f'{role} original fixture'.encode())
            originals[name] = sha256(path.read_bytes()).hexdigest()
            save(directory / f'{role}-outcome.json', {'returncode': 0, 'sha256': {name: originals[name]}})
        export = directory / 'u-idle.webp'
        export.write_bytes(b'exact export fixture')
        exports = {export.name: sha256(export.read_bytes()).hexdigest()}
        index = publisher.read(self.index)
        index[key.removeprefix('thrall/')]['sha256'] = exports
        save(self.index, index)
        return {'reason': 'Visible background remnant in the idle frame.',
                'original_sha256': originals, 'export_sha256': exports}

    def test_pilot_waits_for_final_and_drain_and_installs_passing_ids_only(self):
        keys = self.capture_for(8)
        self.archive(keys, 6)
        self.assertIn('final receipt', publisher.run(self.config)['action'])
        self.install.assert_not_called()
        self.final(keys, 6)
        self.assertIn('export audit', publisher.run(self.config)['action'])
        self.audit()
        self.unit.update(ActiveState='active', MainPID='100')
        self.assertIn('drain', publisher.run(self.config)['action'])
        self.install.assert_not_called()
        self.unit.update(ActiveState='inactive', MainPID='0')
        report = publisher.run(self.config)
        self.assertEqual(len(report['verified']), 6)
        self.assertEqual(publisher.read(self.receipt)['capture_sha256'], self.expected)
        self.install.assert_called_once()
        self.assertEqual(publisher.run(self.config)['installed'], 6)
        self.install.assert_called_once()

    def test_bulk_installs_twelve_then_only_final_remainder(self):
        keys = self.capture_for(14, pilot=False)
        self.archive(keys, 11)
        self.assertIn('twelve', publisher.run(self.config)['action'])
        self.install.assert_not_called()
        self.archive(keys, 13)
        report = publisher.run(self.config)
        self.assertEqual(len(report['batch']), 12)
        for bare in report['verified']:
            (self.work / 'thrall' / bare / 'result.json').unlink()
        self.assertIn('twelve', publisher.run(self.config)['action'])
        self.archive(keys, 14)
        self.final(keys, 14)
        report = publisher.run(self.config)
        self.assertEqual(len(report['batch']), 2)
        self.assertEqual(len(report['verified']), 14)
        self.assertEqual(self.install.call_count, 2)

    def test_stop_wrong_capture_and_inconsistent_pilot_receipt_block_publication(self):
        keys = self.capture_for(8)
        self.archive(keys, 6)
        self.final(keys, 5)
        with self.assertRaisesRegex(ValueError, 'does not prove'):
            publisher.run(self.config)
        self.final(keys, 6)
        self.audit()
        save(self.root / 'stop', {})
        self.assertEqual(publisher.run(self.config)['action'], 'operator stop')
        with self.assertRaisesRegex(ValueError, 'digest changed'):
            publisher.run({**self.config, 'capture_sha256': 'd' * 64})
        self.install.assert_not_called()

    def test_failed_or_partial_install_never_creates_success_receipt(self):
        keys = self.capture_for(8)
        self.archive(keys, 8)
        self.final(keys, 8)
        self.audit()
        self.install.side_effect = RuntimeError('simulated remote error')
        with self.assertRaises(RuntimeError):
            publisher.run(self.config)
        self.assertFalse(self.receipt.exists())
        self.install.side_effect = None
        self.install.return_value = {'verified': [], 'media_commit': 'e' * 40, 'registry_commit': 'f' * 40}
        with self.assertRaisesRegex(ValueError, 'every selected'):
            publisher.run(self.config)
        self.assertFalse(self.receipt.exists())
        self.assertEqual(publisher.run(self.config, preview=True)['action'], 'preview')
        self.assertEqual(self.install.call_count, 2)

    def test_confirmed_export_defect_only_skips_the_exact_bound_passing_look(self):
        keys = self.capture_for(8)
        self.archive(keys, 6)
        self.final(keys, 6)
        bare = keys[0].removeprefix('thrall/')
        self.audit({bare: self.defect(keys[0])})
        report = publisher.run(self.config, preview=True)
        self.assertEqual(report['excluded'], [bare])
        self.assertEqual(set(report['selected']), {key.removeprefix('thrall/') for key in keys[1:6]})
        self.install.assert_not_called()
        installed = publisher.run(self.config)
        self.assertEqual(installed['excluded'], [bare])
        self.assertNotIn(bare, installed['verified'])
        self.assertEqual(len(installed['verified']), 5)
        self.assertEqual(len(installed['audit_sha256']), 64)

    def test_failure_to_bind_confirmed_defect_blocks_publication(self):
        keys = self.capture_for(8)
        self.archive(keys, 5)
        self.final(keys, 5)
        bare = keys[0].removeprefix('thrall/')
        defect = self.defect(keys[0])
        self.audit({bare: defect})
        (self.work / keys[0] / 'splash.png').write_bytes(b'different fixture source')
        with self.assertRaisesRegex(ValueError, 'exact admitted native source'):
            publisher.run(self.config)
        self.audit({'catkin-man/not-in-capture': defect})
        with self.assertRaisesRegex(ValueError, 'archived look in this cohort'):
            publisher.run(self.config)
        self.install.assert_not_called()
        self.assertFalse(self.receipt.exists())


if __name__ == '__main__':
    unittest.main()
