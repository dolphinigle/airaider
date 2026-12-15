"""Offline handover fixtures. No publisher, launcher, image or vision calls."""

from contextlib import nullcontext
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

import cutover


class CutoverTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.old = self.root / 'fresh-thrall-production-v1'
        self.new = self.root / 'fresh-thrall-production-v2'
        self.old.mkdir()
        self.work = self.old / 'work'
        self.runtime = self.old / 'runtime'
        self.keys = [f'thrall/catkin-man/thrall-melee-{i}' for i in range(1, 5)]
        self.overlay = 'v5/src/unitart/prompts.ts'
        self.catalog = 'v6/tools/thrall-looks/looks.json'
        self.bytes(self.runtime / self.overlay, b'legacy prompt source')
        self.bytes(self.runtime / self.catalog, b'frozen original catalog')
        self.fixture = {
            'keys': self.keys, 'unit': cutover.V1_UNIT, 'work': str(self.work), 'runtime': str(self.runtime),
            'source_sha256': {name: cutover.digest(self.runtime / name) for name in (self.overlay, self.catalog)},
            'code_sha256': {}, 'pilot': False, 'kind': 'thrall',
        }
        self.json(self.old / 'capture.json', self.fixture)
        self.sha = cutover.digest(self.old / 'capture.json')
        self.json(self.old / 'stop', {'reason': 'approved cutover'})
        self.json(self.old / 'status.json', {'state': 'operator stop'})
        self.index = {'catkin-man/thrall-melee-1': {'mediaCommit': 'a' * 40}}
        self.json(self.old / 'verified-index.json', self.index)
        self.json(self.work / 'verified-index.json', self.index)
        self.installation = {'capture_sha256': self.sha, 'verified': list(self.index),
                             'media_commit': 'a' * 40, 'registry_commit': 'b' * 40,
                             'excluded': [], 'audit_sha256': None}
        self.json(self.work / 'installation.json', self.installation)
        self.json(self.work / self.keys[0] / 'result.json', {'stage': 'verified', 'look': self.keys[0]})
        self.bytes(self.work / self.keys[0] / 'splash.png', b'original terminal evidence')
        self.json(self.work / self.keys[1] / 'splash-request.json', {'attempt': 'old'})
        self.bytes(self.work / self.keys[1] / 'splash-prompt.txt', b'old prompt exactly')
        self.json(self.work / self.keys[2] / 'claimed.json', {'slot': 1})
        self.bytes(self.work / self.keys[2] / 'splash-prompt.txt', b'old unrequested preparation')
        self.old_unit = {'ActiveState': 'inactive', 'UnitFileState': 'disabled', 'MainPID': '0',
                         'ControlPID': '0', 'TasksCurrent': '[not set]', 'ExecStart': f'previous run {self.sha} ;'}
        for name, value in (('V1', self.old), ('V2', self.new), ('V1_SHA', self.sha), ('COUNT', len(self.keys)),
                            ('REQUIRED_OVERLAYS', {self.overlay}),
                            ('show', Mock(return_value=self.old_unit)), ('handoff_locks', nullcontext),
                            ('committed', lambda _ref, name: b'full painted prompt source' if name == self.overlay
                             else (cutover.REPO / name).read_bytes())):
            mock = patch.object(cutover, name, value)
            mock.start()
            self.addCleanup(mock.stop)

    def bytes(self, path, data):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def json(self, path, data):
        self.bytes(path, json.dumps(data).encode())

    def test_handover_preserves_original_requests_and_excludes_old_unrequested_preparation(self):
        old_install = cutover.digest(self.work / 'installation.json')
        proof = cutover.seal()
        self.assertEqual(cutover.seal(), proof)
        self.assertEqual((cutover.seal_summary(proof)['terminal'], cutover.seal_summary(proof)['admitted'],
                          proof['untouched']), (1, 1, 2))
        work = self.new / 'work'
        self.assertTrue((work / self.keys[0] / 'splash.png').samefile(self.work / self.keys[0] / 'splash.png'))
        admitted = work / self.keys[1] / 'splash-prompt.txt'
        self.assertEqual(admitted.read_bytes(), b'old prompt exactly')
        self.assertFalse(admitted.samefile(self.work / self.keys[1] / 'splash-prompt.txt'))
        self.assertFalse((work / self.keys[2]).exists())
        self.assertEqual(cutover.digest(self.work / 'installation.json'), old_install)
        self.assertEqual(cutover.digest(self.new / 'predecessor/work/installation.json'), old_install)

    def test_seal_requires_the_exact_drained_predecessor(self):
        self.old_unit.update(ActiveState='active', MainPID='123')
        with self.assertRaisesRegex(ValueError, 'must drain'):
            cutover.seal()
        self.assertFalse(self.new.exists())
        self.old_unit.update(ActiveState='inactive', MainPID='0', ExecStart='wrong capture')
        with self.assertRaisesRegex(ValueError, 'must drain'):
            cutover.seal()

    def test_cutover_overlay_preserves_catalog_and_installed_ids_and_is_idempotent(self):
        result = cutover.capture('c' * 40, [self.overlay])
        self.assertEqual(cutover.capture('c' * 40, [self.overlay]), result)
        expected = result['capture_sha256']
        plan = cutover.read(self.new / 'capture.json')
        self.assertEqual(plan['keys'], self.keys)
        self.assertEqual(plan['predecessor_capture_sha256'], self.sha)
        self.assertEqual((self.new / 'runtime' / self.overlay).read_bytes(), b'full painted prompt source')
        self.assertEqual((self.new / 'runtime' / self.catalog).read_bytes(), b'frozen original catalog')
        self.assertEqual((self.runtime / self.overlay).read_bytes(), b'legacy prompt source')
        carried = cutover.read(self.new / 'work/installation.json')
        self.assertEqual(carried['capture_sha256'], expected)
        self.assertEqual(carried['verified'], self.installation['verified'])
        self.assertEqual(cutover.read(self.work / 'installation.json'), self.installation)
        with self.assertRaisesRegex(ValueError, 'explicit D-1273'):
            cutover.capture('c' * 40, [self.catalog])

    def test_official_wait_is_copied_as_a_separate_receipt(self):
        original = self.old / 'official-wait.json'
        self.json(original, {'state': 'daily image quota wait', 'after': 123456, 'carry': {}})
        cutover.seal()
        resume = self.new / 'official-wait.json'
        self.assertEqual(resume.read_bytes(), original.read_bytes())
        self.assertFalse(resume.samefile(original))

    def test_missing_carried_request_blocks_fresh_capture(self):
        cutover.seal()
        (self.new / 'work' / self.keys[1] / 'splash-request.json').unlink()
        with self.assertRaisesRegex(ValueError, 'missing or changed carried evidence splash-request.json'):
            cutover.capture('c' * 40, [self.overlay])
        self.assertFalse((self.new / 'capture.json').exists())
        self.assertTrue((self.work / self.keys[1] / 'splash-request.json').is_file())

    def test_rebind_requires_active_exact_v2_and_backs_up_old_config(self):
        result = cutover.capture('c' * 40, [self.overlay])
        expected = result['capture_sha256']
        config = self.root / '.config/airaider/e0530-thrall-monitor.json'
        old = {'capture_sha256': self.sha, 'capture': str(self.old / 'capture.json'),
               'installation': str(self.work / 'installation.json'), 'installer_sha256': 'd' * 64}
        self.json(config, old)
        self.bytes(self.root / '.local/state/airaider/e0530-thrall-publisher.lock', b'')
        with patch.object(cutover.Path, 'home', return_value=self.root):
            with self.assertRaisesRegex(ValueError, 'Start the verified successor'):
                cutover.rebind(expected)
            self.old_unit.update(ActiveState='active', ExecStart=f'successor run {expected} ;')
            cutover.rebind(expected)
            cutover.rebind(expected)
        self.assertEqual(cutover.read(config)['capture_sha256'], expected)
        self.assertEqual(cutover.read(config)['installation'], str(self.new / 'work/installation.json'))
        self.assertEqual(cutover.read(self.new / 'predecessor/monitor-config.json'), old)

    def test_offline_preview_selects_an_unrequested_look_without_creating_work(self):
        result = cutover.capture('c' * 40, [self.overlay])
        expected = result['capture_sha256']
        runner = SimpleNamespace(check_plan=Mock(return_value=cutover.read(self.new / 'capture.json')),
            prepare=Mock(side_effect=lambda _, path: self.json(path / 'spec.json', {'_offlineSplashDelivery': cutover.MARKER})))
        preview = cutover.verify(expected, runner)
        self.assertEqual(preview['preview_look'], self.keys[2])
        self.assertEqual(preview['mode'], cutover.MARKER)
        self.assertFalse((self.new / 'work' / self.keys[2]).exists())


if __name__ == '__main__':
    unittest.main()
