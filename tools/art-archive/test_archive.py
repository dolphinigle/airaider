"""Provider-free coverage of the archive's receipt and restore boundaries."""

from contextlib import redirect_stderr, redirect_stdout
import hashlib
from io import StringIO
import json
from pathlib import Path
import struct
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import patch
import zlib

import archive


def png(colour):
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))

    return (archive.PNG + chunk(b'IHDR', struct.pack('>IIBBBBB', 1, 1, 8, 6, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(bytes((0, colour, 0, 0, 255)))) + chunk(b'IEND', b''))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def write_json(path, value):
    path.write_text(json.dumps(value))


class FakeStore:
    def __init__(self):
        self.data = {}
        self.calls = []

    def put(self, key, source):
        self.calls.append(('put', key))
        self.data.setdefault(key, source.read_bytes())

    def get(self, key, target):
        self.calls.append(('get', key))
        if key not in self.data:
            raise RuntimeError('Missing archive object')
        with target.open('xb') as out:
            out.write(self.data[key])

    def keys(self, prefix):
        self.calls.append(('keys', prefix))
        yield from (key for key in self.data if key.startswith(prefix))


class ArchiveTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.folder = Path(self.temp.name)
        self.root = self.folder / 'work'
        self.root.mkdir()
        self.store = FakeStore()
        self.verified = 'merc/elf-man/bow-1'
        self.held = 'merc/orc-woman/firearm-1'
        self.thrall = 'thrall/wolfkin-man/thrall-cooking-1'

    def look(self, key, stage='verified', *, named=None, result_code=None, roles=(('splash', 1, 0), ('sheet', 2, 0))):
        work = self.root / key
        work.mkdir(parents=True)
        result = {'look': key if named is None else named, 'stage': stage}
        if result_code is not None:
            result['returncode'] = result_code
        write_json(work / 'result.json', result)
        for role, colour, code in roles:
            name = f'{role}.png'
            data = png(colour)
            (work / name).write_bytes(data)
            write_json(work / f'{role}-outcome.json', {'returncode': code, 'sha256': {name: sha(data)}})
        (work / 'splash-worker.log').write_text('private worker log')
        (work / 'splash-prompt.txt').write_text('private prompt')
        (work / '.env').write_text('private configuration')
        return work

    def test_round_trip_deduplicates_and_preserves_terminal_holds(self):
        self.look(self.verified)
        self.look(self.held, 'provider hold', roles=(('splash', 1, 0), ('sheet', 4, 65)))
        self.look(self.thrall, 'native hold', roles=(('splash', 5, 0), ('sheet', 6, 0)))
        self.look('orc-man/thrall-lore-1', 'read', result_code=65)
        self.look('merc/elf-man/bow-2', 'sheet')
        self.look('merc/elf-man/bow-3', named='merc/elf-man/wrong')
        broken = self.look('merc/elf-man/bow-4')
        (broken / 'splash.png').write_bytes(png(90))
        (broken / 'sheet.png').unlink()
        planned = archive.build_plan(self.root)
        expected_paths = sorted(f'{key}/{role}.png' for key, roles in (
            (self.verified, ('sheet', 'splash')), (self.held, ('splash',)), (self.thrall, ('splash', 'sheet')),
            ('orc-man/thrall-lore-1', ('splash', 'sheet')),
        ) for role in roles)
        self.assertEqual([entry['path'] for entry in planned['files']], expected_paths)
        self.assertEqual(len(archive.build_plan(self.root, 1)['files']), 2)
        report = archive.upload(self.store, planned)
        self.assertEqual((report['files'], report['objects']), (7, 4))
        digest = report['digest']
        with patch('os.path.lexists', return_value=True):
            self.assertEqual(archive.load_restore_manifest(self.store, digest), archive.manifest(planned))
        remote_manifest = self.store.data[archive.manifest_key(digest)]
        self.assertNotIn(b'root', remote_manifest)
        self.assertNotIn(b'private', b''.join(self.store.data.values()))
        manifest_put = self.store.calls.index(('put', archive.manifest_key(digest)))
        self.assertEqual(sum(action == 'get' for action, _ in self.store.calls[:manifest_put]), 4)
        self.assertEqual(archive.list_archives(self.store), [digest])
        self.assertEqual(archive.upload(self.store, planned), report)
        self.assertEqual(len(self.store.data), 5)

        restored = self.folder / 'restored'
        archive.restore(self.store, digest, restored)
        self.assertEqual(sorted(p.relative_to(restored).as_posix() for p in restored.rglob('*.png')), expected_paths)
        for name in expected_paths:
            self.assertEqual((restored / name).read_bytes(), (self.root / name).read_bytes())
        self.assertFalse((restored / self.held / 'splash.png').samefile(restored / self.verified / 'splash.png'))
        restored_local = self.folder / 'restored-local'
        plan_path = self.folder / 'manifest.json'
        archive.dump_new(plan_path, planned)
        archive.restore(self.store, str(plan_path), restored_local)
        with self.assertRaisesRegex(ValueError, 'new destination'):
            archive.restore(self.store, digest, restored)
        with self.assertRaises(FileExistsError):
            archive.dump_new(plan_path, {})
        self.assertEqual(archive.read_json(plan_path), planned)

    def test_symlinks_and_bad_admissions_are_ignored(self):
        work = self.look(self.verified)
        native = self.folder / 'outside.png'
        native.write_bytes((work / 'splash.png').read_bytes())
        (work / 'splash.png').unlink()
        (work / 'splash.png').symlink_to(native)
        outside_receipt = self.folder / 'outside.json'
        (work / 'sheet-outcome.json').rename(outside_receipt)
        (work / 'sheet-outcome.json').symlink_to(outside_receipt)
        alias = self.root / 'merc/elf-man/bow-2'
        alias.symlink_to(work, target_is_directory=True)
        self.assertEqual(archive.build_plan(self.root)['files'], [])

    def test_corrupt_remote_payload_prevents_commit_and_restore(self):
        self.look(self.verified)
        planned = archive.build_plan(self.root)
        key = archive.OBJECTS + planned['files'][0]['sha256']
        self.store.data[key] = png(80)
        with self.assertRaisesRegex(ValueError, 'verification failed'):
            archive.upload(self.store, planned)
        self.assertFalse(any(name.startswith(archive.MANIFESTS) for name in self.store.data))
        self.assertEqual(self.store.data[key], png(80))
        self.store.data[key] = (self.root / planned['files'][0]['path']).read_bytes()
        digest = archive.upload(self.store, planned)['digest']
        self.store.data[key] = png(90)
        destination = self.folder / 'bad-restore'
        with self.assertRaisesRegex(ValueError, 'verification failed'):
            archive.restore(self.store, digest, destination)
        self.assertFalse(destination.exists())
        self.store.data[archive.manifest_key(digest)] = b'altered manifest'
        with self.assertRaisesRegex(ValueError, 'match its digest'):
            archive.restore(self.store, digest, destination)
        self.assertFalse(destination.exists())

    def test_changed_source_and_unsafe_manifest_reject_before_upload(self):
        work = self.look(self.verified)
        planned = archive.build_plan(self.root)
        (work / 'sheet.png').write_bytes(png(90))
        with self.assertRaisesRegex(ValueError, 'changed'):
            archive.upload(self.store, planned)
        self.assertFalse(self.store.calls)
        for unsafe in ('../sheet.png', '/merc/elf-man/bow-1/sheet.png', 'merc/elf-man/../sheet.png',
                       'merc/elf-man/bow-1/.env', r'merc\elf-man\bow-1\sheet.png'):
            data = {'version': 1, 'files': [{**planned['files'][0], 'path': unsafe}]}
            with self.subTest(unsafe=unsafe):
                path = self.folder / 'bad.json'
                write_json(path, data)
                with self.assertRaises(ValueError):
                    archive.restore(self.store, str(path), self.folder / 'bad')
        self.assertFalse(self.store.calls)
        self.assertFalse((self.folder / 'bad').exists())

    def test_cli_plan_is_offline_and_setup_delegates(self):
        self.look(self.verified)
        output = self.folder / 'plan.json'
        flags = ['plan', str(self.root), '--out', str(output), '--limit', '1']
        with patch.dict(sys.modules, {'b2': None}), redirect_stdout(StringIO()), redirect_stderr(StringIO()):
            self.assertEqual(archive.main(flags), 0)
        self.assertEqual(len(archive.read_json(output)['files']), 2)
        calls = []
        with patch.dict(sys.modules, {'b2': SimpleNamespace(setup=lambda: calls.append('setup'))}):
            self.assertEqual(archive.main(['setup']), 0)
        self.assertEqual(calls, ['setup'])


if __name__ == '__main__':
    unittest.main()
