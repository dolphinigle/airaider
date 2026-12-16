"""Exercise the cleanup against isolated PNGs and a read-only fake B2 store."""

from contextlib import ExitStack, redirect_stdout
import fcntl
from hashlib import sha256
import io
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch

import evict
from evict import archive


class Store:
    config = {'bucket': evict.BUCKET, 'endpoint': evict.ENDPOINT}

    def __init__(self):
        self.objects = {}
        self.reads = []
        self.private = False

    def verify_private(self):
        self.private = True

    def keys(self, prefix):
        assert self.private
        return [key for key in self.objects if key.startswith(prefix)]

    def get(self, key, destination):
        assert self.private
        self.reads.append(key)
        with destination.open('xb') as handle:
            handle.write(self.objects[key])


class CheckEviction(unittest.TestCase):
    def setUp(self):
        stack = ExitStack()
        self.addCleanup(stack.close)
        temp = Path(stack.enter_context(TemporaryDirectory()))
        self.root = temp / 'work'
        self.root.mkdir()
        self.batch = temp / 'batch'
        self.batch.mkdir()
        (self.batch / 'progress').mkdir()
        (self.batch / 'transfer.lock').touch()
        (self.batch / 'progress/upload.lock').touch()
        self.store = Store()
        self.idle = Mock()
        self.factory = Mock(return_value=self.store)
        self.output = io.StringIO()
        stack.enter_context(redirect_stdout(self.output))

        self.published = 'merc/catkin-man/published'
        self.linked = 'merc/catkin-man/shared'
        self.held = 'merc/catkin-man/held'
        self.register(self.published, 'verified')
        self.register(self.linked, 'verified')
        self.register(self.held, 'sprite hold')
        self.non_original = self.root / self.published / 'sheet.webp'
        self.non_original.write_bytes(b'game')
        self.external = temp / 'other.png'
        os.link(self.root / self.linked / 'splash.png', self.external)
        plan = archive.build_plan(self.root)
        public = archive.manifest(plan)
        digest = sha256(archive.encoded(public)).hexdigest()
        self.manifest = archive.manifest_key(digest)
        self.store.objects[self.manifest] = archive.encoded(public)
        self.files = public['files']
        for item in self.files:
            self.store.objects[archive.OBJECTS + item['sha256']] = (self.root / item['path']).read_bytes()
        self.plan = self.batch / 'all.json'
        self.plan.write_bytes(archive.encoded(plan))
        self.publication = self.root / 'publication.json'
        self.publication.write_bytes(archive.encoded({'merc': {'verified': [
            key.removeprefix('merc/') for key in (self.published, self.linked)
        ]}}))
        self.completed = self.batch / 'completed.json'
        self.completed.write_bytes(archive.encoded({'digest': digest, 'files': len(self.files),
                                                    'objects': len(self.files)}))
        stack.enter_context(patch.multiple(
            evict, PLAN_SHA=sha256(self.plan.read_bytes()).hexdigest(),
            PUBLICATION_SHA=sha256(self.publication.read_bytes()).hexdigest(), MANIFEST_SHA=digest,
            EXPECTED_BYTES=sum(item['size'] for item in self.files),
            EXPECTED_FILES=len(self.files), PUBLISHED=2, SAMPLE_LOOK=self.published,
        ))

    def register(self, look, stage):
        directory = self.root / look
        directory.mkdir(parents=True)
        (directory / 'result.json').write_bytes(archive.encoded({'look': look, 'stage': stage}))
        for role in archive.ROLES:
            data = archive.PNG + f'{look}/{role}'.encode()
            (directory / f'{role}.png').write_bytes(data)
            (directory / f'{role}-outcome.json').write_bytes(archive.encoded({
                'returncode': 0, 'sha256': {f'{role}.png': sha256(data).hexdigest()},
            }))

    def run_eviction(self, execute=True):
        return evict.evict(self.batch, self.root, execute=execute, store_factory=self.factory, idle=self.idle)

    def assert_untouched(self):
        self.assertTrue((self.root / self.published / 'sheet.png').is_file())
        self.assertFalse((self.batch / 'eviction.json').exists())

    def test_dry_run_then_removes_only_published_single_links(self):
        check = self.run_eviction(execute=False)
        self.assertEqual(check['eligible_files'], 3)
        self.assertEqual(check['skipped'], {'linked': 1, 'absent': 0})
        self.assert_untouched()
        self.assertEqual(self.store.reads.count(self.manifest), 2)
        self.assertEqual(len(self.store.reads), 4)

        receipt = self.run_eviction()
        self.assertEqual(receipt['removed_files'], 3)
        self.assertEqual(len(receipt['restored']), 2)
        self.assertEqual(receipt['removed_logical_bytes'], receipt['eligible_logical_bytes'])
        self.assertEqual(receipt['removed_allocated_bytes'], receipt['eligible_allocated_bytes'])
        self.assertIn('available_bytes_change', receipt)
        self.assertEqual(archive.read_json(self.batch / 'eviction.json'), receipt)
        self.assertFalse((self.root / self.published / 'sheet.png').exists())
        self.assertFalse((self.root / self.published / 'splash.png').exists())
        self.assertEqual((self.root / self.linked / 'splash.png').stat().st_ino, self.external.stat().st_ino)
        for path in [self.non_original, self.publication, self.root / self.published / 'splash-outcome.json',
                     self.root / self.held / 'sheet.png', self.root / self.held / 'splash.png']:
            self.assertTrue(path.is_file(), path)
        with self.assertRaisesRegex(ValueError, 'receipt already exists'):
            self.run_eviction()

    def test_waits_for_matching_completion(self):
        self.completed.unlink()
        with self.assertRaises(FileNotFoundError):
            self.run_eviction()
        self.completed.write_text('{}')
        with self.assertRaisesRegex(ValueError, 'completion receipt'):
            self.run_eviction()
        self.factory.assert_not_called()
        self.assert_untouched()

    def test_honors_both_uploader_locks_and_idle_guard(self):
        for path in (self.batch / 'transfer.lock', self.batch / 'progress/upload.lock'):
            with path.open('rb') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                with self.assertRaisesRegex(ValueError, 'archive writer'):
                    self.run_eviction()
        self.idle.side_effect = ValueError('Uploader active')
        with self.assertRaisesRegex(ValueError, 'Uploader active'):
            self.run_eviction()
        self.factory.assert_not_called()
        self.assert_untouched()

    def test_idle_guard_rechecks_before_unlink(self):
        self.idle.side_effect = [None, ValueError('Controller active')]
        with self.assertRaisesRegex(ValueError, 'Controller active'):
            self.run_eviction()
        self.assert_untouched()

    def test_pins_raw_plan_and_publication_bytes(self):
        for path in (self.plan, self.publication):
            with self.subTest(path=path.name):
                original = path.read_bytes()
                path.write_bytes(original + b' ')
                with self.assertRaisesRegex(ValueError, 'pinned SHA-256'):
                    self.run_eviction()
                path.write_bytes(original)
        self.factory.assert_not_called()
        self.assert_untouched()

    def test_missing_manifest_and_mismatched_manifest_bytes(self):
        archived = self.store.objects.pop(self.manifest)
        with self.assertRaisesRegex(ValueError, 'did not list the completed manifest'):
            self.run_eviction()
        self.store.objects[self.manifest] = archived + b' '
        with self.assertRaisesRegex(ValueError, 'does not match its digest'):
            self.run_eviction()
        self.assert_untouched()

    def test_missing_remote_held_object_and_corrupt_sample_abort(self):
        held = next(item for item in self.files if item['path'].startswith(self.held))
        key = archive.OBJECTS + held['sha256']
        source = self.store.objects.pop(key)
        with self.assertRaisesRegex(ValueError, 'did not list 1 objects'):
            self.run_eviction()
        self.store.objects[key] = source
        sample = next(item for item in self.files if item['path'].startswith(self.published))
        self.store.objects[archive.OBJECTS + sample['sha256']] = archive.PNG + b'corrupted'
        with self.assertRaisesRegex(ValueError, 'Native PNG verification failed'):
            self.run_eviction()
        self.assert_untouched()

    def test_changed_png_and_role_receipt_abort_before_deletion(self):
        sheet = self.root / self.published / 'splash.png'
        original = sheet.read_bytes()
        sheet.write_bytes(archive.PNG + b'changed')
        with self.assertRaisesRegex(ValueError, 'Original PNG changed'):
            self.run_eviction()
        sheet.write_bytes(original)
        (sheet.parent / 'splash-outcome.json').write_text('{}')
        with self.assertRaisesRegex(ValueError, 'Original role receipt changed'):
            self.run_eviction()
        self.assert_untouched()

    def test_rejects_image_and_directory_symlinks(self):
        sheet = self.root / self.published / 'splash.png'
        stored = sheet.with_name('separate.png')
        sheet.rename(stored)
        sheet.symlink_to(stored)
        with self.assertRaisesRegex(ValueError, 'Expected a regular PNG'):
            self.run_eviction()
        self.assertTrue(stored.is_file())
        self.assert_untouched()
        look = self.root / self.published
        relocated = look.with_name('separate')
        look.rename(relocated)
        look.symlink_to(relocated, target_is_directory=True)
        with self.assertRaises(OSError):
            self.run_eviction()
        self.assert_untouched()

    def test_interrupted_run_keeps_completed_removals_and_can_retry(self):
        remove = evict.remove

        def interrupt(root, entry, expected):
            if entry['path'].endswith('splash.png'):
                link = self.batch / 'unexpected-link.png'
                os.link(root / entry['path'], link)
                return remove(root, entry, expected)
            remove(root, entry, expected)

        with patch.object(evict, 'remove', side_effect=interrupt):
            with self.assertRaisesRegex(ValueError, 'changed after preflight'):
                self.run_eviction()
        self.assertFalse((self.batch / 'eviction.json').exists())
        self.assertIn('"removed_files": 1', self.output.getvalue())
        receipt = self.run_eviction()
        self.assertEqual(receipt['removed_files'], 1)
        self.assertEqual(receipt['skipped'], {'absent': 1, 'linked': 2})


if __name__ == '__main__':
    unittest.main()
