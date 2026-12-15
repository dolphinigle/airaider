"""Provider-free checks of actual completed hold receipts and scratch tamper cases."""

import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from review_evidence import completed_read


EXPERIMENTS = Path(__file__).resolve().parent.parent
RAW = next(EXPERIMENTS.glob('E-0508-*')) / 'raw'
MERC = RAW / 'fresh-production-v5/work/merc'
THRALL = RAW / 'fresh-thrall-pilot-v1/work/thrall'
CASES = (
    MERC / 'northerner-woman/intimidation-6',
    MERC / 'westerner-woman/intimidation-8',
    MERC / 'easterner-man/intimidation-6',
    MERC / 'easterner-woman/intimidation-6',
    THRALL / 'easterner-man/thrall-tailoring-3',
)


def read(path):
    return json.loads(path.read_text())


def binding(path):
    return {
        'original_native': {role: read(path / f'{role}-outcome.json')['sha256'][f'{role}.png']
                            for role in ('splash', 'sheet')},
        'prepared_sha256': read(path / 'prepared.json')['prepared_sha256'],
    }


class ReviewEvidenceTest(unittest.TestCase):
    def setUp(self):
        if not all(case.is_dir() for case in CASES):
            self.skipTest('Saved E-0508 production and pilot receipts are required')

    def test_five_actual_holds_with_completed_reads(self):
        for case in CASES:
            with self.subTest(case=case):
                source = case.resolve()
                self.assertFalse((source / 'review.json').exists())
                self.assertTrue(completed_read(source, binding(source)))

    def test_different_native_or_preparation_binding(self):
        source = CASES[1].resolve()
        for field, key in (('original_native', 'sheet'), ('prepared_sha256', 'template.png')):
            with self.subTest(field=field):
                wrong = binding(source)
                wrong[field][key] = '0' * 64
                self.assertFalse(completed_read(source, wrong))

    def test_changed_read_request_view_and_inflight_are_rejected(self):
        source = CASES[1].resolve()
        inputs = binding(source)
        with TemporaryDirectory(dir=Path(__file__).resolve().parent / 'raw') as folder:
            scratch = Path(folder).resolve()
            for path in source.iterdir():
                if path.is_file() and not path.is_symlink():
                    os.link(path, scratch / path.name)
            self.assertTrue(completed_read(scratch, inputs))
            for name in ('sprite-read.json', 'sprite-review-request.json', 'sprite-prepared.json',
                         'sprite-review-prompt.txt', 'sprite-visual.png'):
                with self.subTest(name=name):
                    (scratch / name).unlink()
                    (scratch / name).write_text('{}')
                    self.assertFalse(completed_read(scratch, inputs))
                    (scratch / name).unlink()
                    os.link(source / name, scratch / name)
            (scratch / 'sprite-read-inflight.json').write_text('{}')
            self.assertFalse(completed_read(scratch, inputs))


if __name__ == '__main__':
    unittest.main()
