"""Verify receipt-bound offline splash admission without image or vision calls."""

from importlib import import_module
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

v3 = import_module('cutover-v3')
base = v3.cutover


class OfflineAdmissionTest(unittest.TestCase):
    key = 'thrall/easterner-man/thrall-lore-3'

    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.old = self.root / 'v2'
        self.new = self.root / 'v3'
        self.work = self.new / 'work'
        self.source = self.old / 'work' / self.key
        self.source.mkdir(parents=True)
        self.new.mkdir()
        self.patch(base, 'V1', self.old)
        self.patch(base, 'V2', self.new)
        self.receipts = v3.load(next(base.HERE.parent.glob('E-0499-*/merc_receipts.py')), 'v3_test_receipts')
        validator = self.new / 'runtime' / v3.VALIDATOR
        validator.parent.mkdir(parents=True)
        validator.write_text('fixture validator')
        base.write(self.new / 'capture.json', {'keys': [self.key]})
        self.expected = base.digest(self.new / 'capture.json')
        base.write(self.source / 'spec.json', {'_offlineSplashDelivery': base.MARKER})
        for name in self.receipts.PREPARED:
            if name != 'spec.json':
                (self.source / name).write_text('fixture ' + name)
        inputs = self.receipts.hashes(self.source, self.receipts.PREPARED)
        base.write(self.source / 'prepared.json', {'look': self.key, 'prepared_sha256': inputs})
        (self.source / v3.CANDIDATE).write_bytes(b'exact original candidate bytes')
        base.write(self.source / v3.OLD_REQUEST, {'model': self.receipts.MODEL, 'transparent': True,
                   'prompt_sha256': inputs['splash-prompt.txt'], 'references_in_order': {}})
        base.write(self.source / v3.OLD_OUTCOME, {'returncode': 65,
                   'sha256': self.receipts.hashes(self.source, self.receipts.saved(self.source, 'splash'))})
        base.write(self.source / 'result.json', {'look': self.key, 'stage': 'source hold', 'role': 'splash'})
        self.row = {'kind': 'terminal', 'stage': 'source hold', 'sha256': {
                    'result.json': base.digest(self.source / 'result.json')}}
        self.old_panel = SimpleNamespace(validate_native=Mock(side_effect=ValueError(v3.OLD_ALPHA_ERROR)))
        self.new_panel = SimpleNamespace(validate_native=Mock(return_value={'crop': [0, 0, 100, 200]}))

    def patch(self, obj, name, value):
        mock = patch.object(obj, name, value)
        result = mock.start()
        self.addCleanup(mock.stop)
        return result

    def proof(self):
        return v3.old_proof(self.key, self.row, self.old_panel, self.new_panel, self.receipts, self.expected)

    def test_exact_candidate_admitted_without_a_second_splash_call(self):
        original = {name: base.digest(self.source / name) for name in v3.FIRST_FILES}
        target = self.work / self.key
        target.parent.mkdir(parents=True)
        shutil.copytree(self.source, target, copy_function=shutil.copy2)
        authority = v3.copy_original(self.key, self.proof())
        v3.materialize(self.work, self.key, authority, self.receipts)
        v3.materialize(self.work, self.key, authority, self.receipts)
        self.assertEqual(base.digest(target / v3.NATIVE), original[v3.CANDIDATE])
        self.assertEqual(base.digest(target / v3.OLD_REQUEST), original[v3.OLD_REQUEST])
        self.assertFalse((target / 'result.json').exists())
        self.assertEqual(base.read(target / v3.OLD_OUTCOME)['original_returncode'], 65)
        self.assertEqual({name: base.digest(self.source / name) for name in v3.FIRST_FILES}, original)
        self.assertEqual({name: base.digest(v3.evidence_root(self.key) / name) for name in v3.FIRST_FILES}, original)
        with patch.object(sys, 'path', [str(base.E0508), *sys.path]):
            run = import_module('continue-merc')
        with patch.object(run, 'draw_once', side_effect=AssertionError('would redraw the splash')):
            inputs = self.receipts.prepared(target, self.key)
            self.assertIsNone(run.role_step(self.key, target, 'splash', None, inputs))
            self.assertFalse((target / 'sheet-request.json').exists())

    def test_another_role_or_genuine_defect_prevents_admission(self):
        path = self.source / 'sheet-request.json'
        base.write(path, {'at': 'fixture'})
        self.assertIsNone(self.proof())
        path.unlink()
        self.old_panel.validate_native.side_effect = ValueError('No registered cyan divider')
        self.assertIsNone(self.proof())
        self.old_panel.validate_native.side_effect = ValueError(v3.OLD_ALPHA_ERROR)
        self.new_panel.validate_native.side_effect = ValueError('Deep alpha hole')
        self.assertIsNone(self.proof())

    def test_interrupted_successor_swap_resumes_from_original_bytes(self):
        archived = v3.copy_original(self.key, self.proof())
        previous = v3.evidence_root(self.key) / 'work-before-admission'
        shutil.copytree(self.source, previous)
        target = self.work / self.key
        target.parent.mkdir(parents=True)
        v3.materialize(self.work, self.key, archived, self.receipts)
        self.assertEqual(base.digest(target / v3.NATIVE), base.digest(self.source / v3.CANDIDATE))
        self.assertTrue((previous / 'result.json').is_file())

    def test_ts_overlay_is_disallowed_and_v3_gets_its_own_controller(self):
        self.assertTrue(v3.python_overlay(v3.VALIDATOR))
        self.assertFalse(v3.python_overlay('v5/src/unitart/prompts.ts'))
        self.assertFalse(v3.python_overlay('../splash_panel.py'))
        with patch.object(base, '__file__', str(Path(v3.__file__).resolve())), \
                patch.object(base, 'V2_UNIT', 'airaider-e0508-thrall-production-v3.service'):
            runner = v3.ORIGINAL_CONFIGURE()
            unit = runner.service_definition({'service_environment': {}}, 'a' * 64)
        self.assertIn('cutover-v3.py --bulk run', unit)
        self.assertIn('WatchdogSec=25min', unit)


if __name__ == '__main__':
    unittest.main()
