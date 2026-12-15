"""V4 handover fixtures, with no runner, service, or provider calls."""

from importlib import import_module
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import patch


v4 = import_module('cutover-v4')
v3 = v4.v3
base = v4.cutover


class V4CutoverTest(unittest.TestCase):
    keys = ('thrall/easterner-man/thrall-lore-3', 'thrall/northerner-man/thrall-lore-3')

    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.old = root / 'v3'
        self.staged = root / 'v4'
        self.old.mkdir()
        self.staged.mkdir()
        self.validator = 'a' * 64
        self.patch_base = patch.object(base, 'V1', self.old)
        self.patch_base.start()
        self.addCleanup(self.patch_base.stop)
        base.write(self.old / 'capture.json', {'source_sha256': {v3.VALIDATOR: self.validator}})
        claims = {}
        carried = {}
        for idx, key in enumerate(self.keys):
            original = self.old / 'predecessor/splash-admissions' / key
            original.mkdir(parents=True)
            (original / v3.CANDIDATE).write_bytes(f'exact candidate {idx}'.encode())
            for name in set(v3.FIRST_FILES) - {v3.CANDIDATE}:
                (original / name).write_text(f'old evidence {idx} {name}')
            evidence = {name: base.digest(original / name) for name in v3.FIRST_FILES}
            proof = {'look': key, 'capture_sha256': v4.PREDECESSOR, 'method': 'offline-native-intake',
                     'original_returncode': 65, 'validator_sha256': self.validator,
                     'native_sha256': evidence[v3.CANDIDATE], 'evidence_sha256': evidence}
            base.write(original / 'admission.json', proof)
            authority = base.digest(original / 'admission.json')
            work = self.old / 'work' / key
            work.mkdir(parents=True)
            shutil.copy2(original / v3.CANDIDATE, work / v3.NATIVE)
            shutil.copy2(original / v3.OLD_REQUEST, work / v3.OLD_REQUEST)
            base.write(work / v3.OLD_OUTCOME, {'returncode': 0, 'outcome_kind': 'offline-native-intake',
                       'original_returncode': 65, 'offline_admission_sha256': authority,
                       'original_outcome_sha256': evidence[v3.OLD_OUTCOME],
                       'sha256': {v3.NATIVE: evidence[v3.CANDIDATE]}})
            if idx == 0:
                base.write(work / 'result.json', {'stage': 'sprite hold'})
            else:
                (work / 'sheet-request.json').write_text('already requested legacy sheet exactly')
            successor = self.staged / 'work' / key
            successor.parent.mkdir(parents=True, exist_ok=True)
            shutil.copytree(work, successor)
            claims[key] = authority
            carried[key] = {'kind': 'terminal' if idx == 0 else 'admitted'}
        manifest = self.old / v3.MANIFEST
        base.write(manifest, {'capture_sha256': v4.PREDECESSOR, 'admitted': claims})
        base.write(self.old / v3.MANIFEST_SEAL, {'sha256': base.digest(manifest)})
        self.handoff = {'carried': carried}

    def test_preserves_terminal_and_in_flight_prior_admissions(self):
        self.handoff['inherited_admissions_sha256'] = v4.archive_inherited(self.staged, self.handoff)
        v4.verify_inherited(self.staged, self.handoff)
        for key in self.keys:
            children = (p for p in (self.old / 'work' / key).iterdir() if p.is_file())
            for child in children:
                self.assertEqual(child.read_bytes(), (self.staged / 'work' / key / child.name).read_bytes())
        partial = self.staged / 'work' / self.keys[1]
        self.assertFalse((partial / 'result.json').exists())
        self.assertTrue((partial / 'sheet-request.json').is_file())

    def test_missing_or_changed_admission_evidence_fails_closed(self):
        self.handoff['inherited_admissions_sha256'] = v4.archive_inherited(self.staged, self.handoff)
        updated = self.staged / 'work' / self.keys[1] / v3.OLD_REQUEST
        updated.write_text('different request')
        with self.assertRaisesRegex(ValueError, 'exact v3 role evidence'):
            v4.verify_inherited(self.staged, self.handoff)

    def test_accepts_only_approved_previous_validator_errors(self):
        def fixture(_key, _row, old_panel, _new_panel, _receipts, _expected):
            try:
                old_panel.validate_native(Path('candidate.png'))
            except ValueError as error:
                return str(error) == v3.OLD_ALPHA_ERROR
            return False

        for message, expected in ((v4.LEGACY_COVERAGE, True), (v4.LEGACY_PORTRAITS, True),
                                  (v3.OLD_ALPHA_ERROR, False), ('No cyan divider', False)):
            def reject(_path):
                raise ValueError(message)
            with self.subTest(message=message), patch.object(v4, 'V3_OLD_PROOF', fixture):
                self.assertIs(v4.old_proof(self.keys[0], {}, SimpleNamespace(validate_native=reject),
                                           None, None, 'capture'), expected)


if __name__ == '__main__':
    unittest.main()
