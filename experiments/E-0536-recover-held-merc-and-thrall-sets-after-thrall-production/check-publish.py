"""Verify the recovery publisher with fake remotes and no provider requests."""

from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest

import publish


MERC = 'merc/orc-man/mining-2'
THRALL = 'thrall/catkin-woman/thrall-cooking-5'
LOOK = THRALL.split('/', 1)[1]


class FakeCheckpoint:
    REGISTRY = 'installed.json'
    ASSET_REF = 'assets-main'
    PUSH_RACE = re.compile('fetch first')

    def __init__(self, root):
        self.PRIVATE = root / 'private'
        self.ASSET_REPO = root / 'assets'
        self.ASSET_REPO.mkdir()
        self.remote_media = {}
        self.rows = {}
        self.tips = ['a' * 40]
        self.events = []
        self.race = False
        self.fail_media = False
        self.expected = {}

    @staticmethod
    def digest(path):
        return hashlib.sha256(path.read_bytes()).hexdigest()

    row_data = staticmethod(lambda row: json.dumps(row, sort_keys=True))

    def run(self, *argv, **opts):
        if argv[0] != 'git':
            work = Path(argv[-1])
            look = str(work.relative_to(work.parents[2])).split('/', 1)[1]
            return SimpleNamespace(stdout=json.dumps(self.expected[look]))
        action = argv[1]
        if action == 'hash-object':
            return SimpleNamespace(stdout='\n'.join(self.digest(Path(p)) for p in opts['input'].splitlines()))
        if action == 'merge-base':
            return SimpleNamespace(returncode=0)
        if action == 'push':
            self.events.append('registry')
            if self.race:
                self.race = False
                self.rows['unrelated'] = {'other': True}
                self.tips.append('b' * 40)
                return SimpleNamespace(returncode=1, stderr='fetch first')
            self.rows = json.loads((opts['cwd'] / self.REGISTRY).read_text())
            self.tips.append('c' * 40)
            return SimpleNamespace(returncode=0, stderr='')
        raise AssertionError(argv)

    def git(self, action, *argv, **opts):
        if action == 'show':
            if argv[0].endswith(publish.MERC_CATALOG):
                return json.dumps({MERC.split('/', 1)[1]: {}})
            return json.dumps({'groups': {LOOK.rsplit('-', 1)[0]: {'looks': [LOOK], 'dispositions': {'Calm': LOOK}}}})
        if action == 'diff':
            return self.REGISTRY
        if action == 'rev-parse':
            return self.tips[-1] if argv[0] == 'HEAD^' else 'c' * 40
        assert action in ('add', 'commit'), action
        return ''

    def remote_tip(self, ref=None, **opts):
        return 'd' * 40 if ref else self.tips[-1]

    def remote_registry(self, tip):
        return self.rows.copy()

    def media_tree(self, tip, paths):
        return {p: self.remote_media[p] for p in paths if p in self.remote_media}

    def publish_media(self, files):
        if all(self.remote_media.get(path) == sha for path, sha in files.items()):
            return
        self.events.append('media')
        if not self.fail_media:
            self.remote_media.update(files)

    @contextmanager
    def isolated_worktree(self, tip):
        with TemporaryDirectory() as temp:
            yield Path(temp)

    def validate_clean_record_base(self, work):
        assert not list(work.iterdir())


class PublishTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        runtime = self.root / 'runtime/v6/tools/merc-looks'
        runtime.mkdir(parents=True)
        (runtime / 'install.py').touch()
        self.cp = FakeCheckpoint(self.root)
        self.installer = publish.helper('0530', 'install_thralls')
        self.former_archive = self.cp.ASSET_REPO / 'v6/thrall-looks' / LOOK / 'u-leisure.webp'
        self.former_archive.parent.mkdir(parents=True)
        self.former_archive.write_bytes(b'previous excluded delivery')
        for key in (MERC, THRALL):
            self.prepare(key)

    def prepare(self, key):
        work = self.root / key
        work.mkdir(parents=True)
        look = key.split('/', 1)[1]
        prepared = ('spec.json', 'concept.json', 'template.png', 'splash-prompt.txt', 'sheet-prompt.txt')
        for name in set(prepared) | publish.EXPORTS | {'sprite-read.json'}:
            (work / name).write_text(key + '/' + name)
        inputs = {name: self.cp.digest(work / name) for name in prepared}
        manifest = {'look': key, 'prepared_sha256': inputs}
        if key.startswith('thrall/'):
            manifest.update(id=look, sha256=inputs, renderer='thrall-gear-v1')
        (work / 'prepared.json').write_text(json.dumps(manifest))
        (work / 'result.json').write_text(json.dumps({'look': key, 'stage': 'verified'}))
        for role in ('splash', 'sheet'):
            native = work / (role + '.png')
            native.write_text(key + '/' + role)
            (work / (role + '-outcome.json')).write_text(json.dumps(
                {'returncode': 0, 'sha256': {native.name: self.cp.digest(native)}}))
        self.cp.expected[look] = {'look': look, 'cm': 190, 'drawn_cm': 184, 'portraits': 'pending',
                                  'sha256': {name: self.cp.digest(work / name) for name in publish.EXPORTS}}

    def run_batch(self, *keys):
        return publish.publish_batch(self.root, list(keys), self.cp, self.installer.stage_file)

    def test_mixed_cumulative_and_idempotent_with_old_archive(self):
        first = self.run_batch(MERC)
        self.assertEqual(first['verified'], [MERC])
        final = self.run_batch(THRALL)
        self.assertEqual(final['verified'], [MERC, THRALL])
        self.assertEqual(len(self.cp.remote_media), 42)
        self.assertEqual(self.cp.rows[LOOK]['base'], f'img/units/shared/{LOOK}')
        self.assertEqual(self.cp.rows[LOOK]['source'], 'E-0536:' + THRALL)
        self.assertEqual(self.former_archive.read_bytes(), b'previous excluded delivery')
        self.assertEqual(self.run_batch(MERC, THRALL), final)
        self.assertEqual(self.cp.events, ['media', 'registry', 'media', 'registry'])
        self.assertEqual(json.loads((self.root / 'installation.json').read_text()), final)

    def test_concurrent_linear_registry_push_is_retained(self):
        self.cp.race = True
        final = self.run_batch(THRALL)
        self.assertEqual(final['verified'], [THRALL])
        self.assertEqual(self.cp.events, ['media', 'registry', 'registry'])
        self.assertEqual(self.cp.rows['unrelated'], {'other': True})

    def test_missing_media_prevents_registry(self):
        self.cp.fail_media = True
        with self.assertRaisesRegex(ValueError, 'lacks the exact'):
            self.run_batch(MERC)
        self.assertEqual(self.cp.events, ['media'])
        self.assertFalse((self.root / 'installation.json').exists())

    def test_existing_game_bytes_never_replaced(self):
        target = self.cp.ASSET_REPO / publish.SHARED / (LOOK + '-leisure.webp')
        target.parent.mkdir(parents=True)
        target.write_bytes(b'occupied')
        with self.assertRaisesRegex(ValueError, 'Occupied'):
            self.run_batch(THRALL)
        self.assertEqual(target.read_bytes(), b'occupied')
        self.assertEqual(self.cp.events, [])

    def test_input_and_late_result_drift(self):
        work = self.root / THRALL
        (work / 'sheet.png').write_text('changed')
        with self.assertRaisesRegex(ValueError, 'differs from its admitted'):
            self.run_batch(THRALL)
        self.assertEqual(self.cp.events, [])
        self.prepare_recovered_native(work)
        self.run_batch(THRALL)
        (work / 'sprite-read.json').write_text('different review')
        with self.assertRaisesRegex(ValueError, 'evidence changed'):
            self.run_batch(THRALL)
        self.assertEqual(self.cp.events, ['media', 'registry'])

    @staticmethod
    def prepare_recovered_native(work):
        (work / 'sheet.png').write_text(THRALL + '/sheet')


if __name__ == '__main__':
    unittest.main()
