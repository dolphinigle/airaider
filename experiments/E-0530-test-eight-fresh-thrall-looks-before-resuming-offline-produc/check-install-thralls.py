"""Provider-free and network-free publisher fixtures."""
from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest

import install_thralls as bridge


ID = 'orc-man/thrall-mining-2'
MEDIA = 'a' * 40
REGISTRY_TIP = 'b' * 40
NEXT_TIP = 'c' * 40


def dump(path, obj):
    path.write_text(json.dumps(obj))


class FakeCheckpoint:
    ASSET_REF = 'assets-main'
    REGISTRY = 'installed.json'
    PUSH_RACE = re.compile('fetch first')

    def __init__(self, base):
        self.ASSET_REPO = base / 'assets'
        self.PRIVATE = base / 'private'
        self.ASSET_REPO.mkdir()
        self.tip = REGISTRY_TIP
        self.rows, self.remote_media, self.events = {}, {}, []
        self.mapping = {'groups': {ID.rsplit('-', 1)[0]: {'looks': [ID], 'dispositions': {'Calm': ID}}}}
        self.proof = {}
        self.fail_after_media = False

    @staticmethod
    def digest(path):
        return hashlib.sha256(path.read_bytes()).hexdigest()

    row_data = staticmethod(lambda row: json.dumps(row, sort_keys=True))

    def run(self, *args, **kwargs):
        if args[0] != 'git':
            assert args[3] == 'verify'
            return SimpleNamespace(stdout=json.dumps(self.proof))
        if args[1] == 'merge-base':
            return SimpleNamespace(returncode=0)
        if args[1] == 'hash-object':
            return SimpleNamespace(stdout='\n'.join(self.digest(Path(p)) for p in kwargs['input'].splitlines()))
        if args[1] == 'push':
            self.events.append('registry')
            assert self.remote_media[f'v6/merc-looks/{ID}.spec.json']
            self.rows = json.loads((kwargs['cwd'] / self.REGISTRY).read_text())
            self.tip = NEXT_TIP
            return SimpleNamespace(returncode=0)
        raise AssertionError(args)

    def git(self, action, *args, **kwargs):
        if action == 'show':
            return json.dumps(self.mapping)
        if action == 'diff':
            return self.REGISTRY
        if action == 'rev-parse':
            return self.tip if args[0] == 'HEAD^' else NEXT_TIP
        assert action in ('add', 'commit'), action
        return ''

    def remote_tip(self, ref=None, **kwargs):
        return MEDIA if ref else self.tip

    def remote_registry(self, tip):
        return self.rows.copy()

    def media_tree(self, tip, paths):
        return {p: self.remote_media[p] for p in paths if p in self.remote_media}

    def publish_media(self, files):
        self.events.append('media')
        if not self.fail_after_media:
            self.remote_media.update(files)

    @contextmanager
    def isolated_worktree(self, tip):
        with TemporaryDirectory() as temporary:
            work = Path(temporary)
            dump(work / self.REGISTRY, self.rows)
            yield work

    def validate_clean_record_base(self, work):
        assert json.loads((work / self.REGISTRY).read_text()) == self.rows


class PublisherTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root / 'runtime').mkdir()
        self.cp = FakeCheckpoint(self.root)
        self.work = self.root / 'thrall' / ID
        self.work.mkdir(parents=True)
        dump(self.work / 'result.json', {'look': 'thrall/' + ID, 'stage': 'verified'})
        files = {}
        for name in bridge.EXPORTS:
            path = self.work / name
            path.write_text(name)
            files[name] = self.cp.digest(path)
            self.cp.remote_media[str(bridge.ARCHIVE / ID / name)] = files[name]
        for role in ('splash', 'sheet'):
            path = self.work / f'{role}.png'
            path.write_text(role)
            dump(self.work / f'{role}-outcome.json', {'returncode': 0, 'sha256': {path.name: self.cp.digest(path)}})
        self.cp.proof = dict(look=ID, cm=190, drawn_cm=185, portraits='pending', sha256=files)
        self.index = {'media': str(bridge.ARCHIVE / ID), 'mediaCommit': MEDIA, 'cm': 190,
                      'drawnCm': 185, 'portraitReview': 'pending', 'source': f'E-0506:{ID}', 'sha256': files.copy()}
        self.save_index()

    def save_index(self):
        dump(self.root / 'verified-index.json', {ID: self.index})

    def publish(self):
        return bridge.publish(self.root, [ID], self.cp)

    def test_media_first_and_idempotent(self):
        result = self.publish()
        self.assertEqual(result, {'verified': [ID], 'media_commit': MEDIA, 'registry_commit': NEXT_TIP})
        self.assertEqual(self.cp.events, ['media', 'registry'])
        self.assertEqual(self.cp.rows[ID]['base'], f'img/units/shared/{ID}')
        self.assertEqual(len(list((self.cp.ASSET_REPO / bridge.SHARED / 'orc-man').iterdir())), 21)
        self.assertEqual(self.publish(), result)
        self.assertEqual(self.cp.events.count('registry'), 1)

    def test_unverified_media_does_not_publish_registry(self):
        self.cp.fail_after_media = True
        with self.assertRaisesRegex(ValueError, 'lacks exact shared exports'):
            self.publish()
        self.assertEqual(self.cp.events, ['media'])
        self.assertEqual(self.cp.rows, {})

    def test_conflicting_shared_file_is_preserved(self):
        target = self.cp.ASSET_REPO / bridge.SHARED / (ID + '.spec.json')
        target.parent.mkdir(parents=True)
        target.write_text('existing bytes')
        with self.assertRaisesRegex(ValueError, 'occupied'):
            self.publish()
        self.assertEqual(target.read_text(), 'existing bytes')
        self.assertEqual(self.cp.events, [])

    def test_conflicting_registry_rejects_before_copying(self):
        self.cp.rows[ID] = {'base': 'existing art'}
        with self.assertRaisesRegex(ValueError, 'occupied game registry'):
            self.publish()
        self.assertEqual(self.cp.events, [])

    def test_changed_index_fails_before_publication(self):
        self.index['sha256']['u-idle.webp'] = '0' * 64
        self.save_index()
        with self.assertRaisesRegex(ValueError, 'index differs'):
            self.publish()
        self.assertEqual(self.cp.events, [])

    def test_unmapped_or_unarchived_is_rejected(self):
        group = self.cp.mapping['groups'][ID.rsplit('-', 1)[0]]
        group['dispositions'].clear()
        with self.assertRaisesRegex(ValueError, 'absent from'):
            self.publish()
        group['dispositions']['Calm'] = ID
        del self.cp.remote_media[str(bridge.ARCHIVE / ID / 'spec.json')]
        with self.assertRaisesRegex(ValueError, 'lacks exact archived'):
            self.publish()
        self.assertEqual(self.cp.events, [])


if __name__ == '__main__':
    unittest.main()
