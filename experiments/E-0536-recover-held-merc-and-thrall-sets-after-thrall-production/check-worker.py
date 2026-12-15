#!/usr/bin/env python3
"""Offline regression tests using exact frozen and saved E-0508 evidence."""

import os
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import worker

PILOT = worker.core.PILOT_RUN
WORK = PILOT / 'work'
MERC = PILOT.parent / 'fresh-production-v5' / 'work'
CLIP = 'thrall/orc-woman/thrall-artistry-3'
INVALID = 'thrall/easterner-man/thrall-tailoring-3'
CACHED = 'thrall/westerner-man/thrall-doctor-4'
KEYED = 'thrall/catkin-woman/thrall-cooking-5'
MERC_CASE = 'merc/easterner-man/blood-magic-6'


class Worker(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.runtime = self.root / 'runtime'
        self.runtime.mkdir()
        for name in ('v6', 'v5', 'experiments', 'tools'):
            (self.runtime / name).symlink_to(PILOT / 'runtime' / name)
        slots = self.root / 'slots'
        slots.mkdir()
        changes = patch.object(worker.pilot, 'SLOTS', slots)
        self.addCleanup(changes.stop)
        changes.start()
        safe_env = {name: value for name, value in os.environ.items() if name not in worker.ENV_KEYS}
        with patch.dict(os.environ, safe_env, clear=True):
            worker.configure(self.runtime, lambda: False)

    def card(self, key, parent=WORK, override=None):
        source = parent / key
        original = worker.read(source / 'result.json')
        return {'key': key, 'source': str(source), 'stage': override or original['stage'],
                'sha256': worker.digest(source / 'result.json')}

    def destination(self, key):
        return self.root / 'work' / key

    def copy_old(self, key):
        source = self.root / 'old' / key
        shutil.copytree(WORK / key, source)
        return source

    def new_source(self, work, role, inputs, donor=WORK / CACHED):
        content = work / f'{role}.png'
        shutil.copyfile(donor / content.name, content)
        worker.once(work / f'{role}-request.json', {'at': worker.trial.timestamp(),
                    'model': worker.receipt.MODEL, 'transparent': role == 'splash',
                    'prompt_sha256': inputs[f'{role}-prompt.txt'],
                    'references_in_order': worker.receipt.refs(work, role)})
        worker.once(work / f'{role}-outcome.json', {'at': worker.trial.timestamp(), 'returncode': 0,
                    'sha256': {content.name: worker.digest(content)}})

    def test_native_panel_failure_needs_a_new_splash_but_sheet_failure_does_not(self):
        job = {'stage': 'native hold', 'original_roles': dict(splash='admitted', sheet='admitted')}
        for reason in ('The entire native left splash panel must already be fully opaque',
                       'The native faces column needs four distinct portraits separated by transparent rows'):
            self.assertEqual(worker.choose_roles(self.root, job, {'reason': reason}), (('splash', 'sheet'), None))
        self.assertEqual(worker.choose_roles(self.root, job, {'reason': 'clipped gear'}), (('sheet',), None))

    def test_new_splash_uses_fresh_preparation_and_preserves_original_inputs(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        target = self.destination(CLIP)
        original = worker.receipt.prepared(Path(job['source']), CLIP)
        for name in ('v5', 'v6'):
            (self.runtime / name).unlink()
            (self.runtime / name).symlink_to(worker.pilot.REPO / name)
        with patch.object(worker, 'choose_roles', return_value=(('splash', 'sheet'), None)), patch.object(
                worker, 'draw_once', return_value='waiting') as draw:
            result = worker.process(job, target, 0, 2**40)
            self.assertEqual(result['stage'], 'waiting')
            self.assertEqual(draw.call_args.args[2], 'splash')
            prep = worker.receipt.prepared(target, CLIP)
            self.assertEqual(draw.call_args.args[3], prep)
            self.assertNotEqual(prep['splash-prompt.txt'], original['splash-prompt.txt'])
            self.assertEqual(prep['sheet-prompt.txt'], original['sheet-prompt.txt'])
            self.assertEqual(worker.read(target / 'spec.json')['_offlineSplashDelivery'], 'opaque-panel-v1')
            self.assertEqual(worker.read(target / 'recovery.json')['prepared_sha256'], original)
            self.assertEqual(worker.receipt.prepared(Path(job['source']), CLIP), original)
        with TemporaryDirectory() as temp:
            path = Path(temp) / 'merc'
            inputs = worker.prepare_full_splash(path, 'merc/northerner-woman/intimidation-6')
            self.assertEqual(inputs, worker.receipt.prepared(path, 'merc/northerner-woman/intimidation-6'))
            self.assertEqual(worker.read(path / 'spec.json')['_offlineSplashDelivery'], 'opaque-panel-v1')

    def test_native_hold_reuses_exact_splash_and_only_requests_sheet(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        destination = self.destination(CLIP)
        source = Path(job['source'])
        original = worker.receipt.hashes(source, ('splash.png', 'sheet.png', 'splash-request.json', 'result.json'))
        trace = []

        def draw(key, work, role, inputs):
            trace.append(role)
            self.assertEqual(worker.digest(work / 'splash.png'), original['splash.png'])
            self.assertEqual(worker.digest(work / 'splash-request.json'), original['splash-request.json'])
            self.new_source(work, role, inputs)

        with patch.object(worker, 'draw_once', side_effect=draw) as mocked, patch.object(
                worker, 'prepare_for_review', return_value=(65, 'test: hold before review')):
            result = worker.process(job, destination, 0, float(2**40))
            again = worker.process(job, destination, 0, float(2**40))
        self.assertEqual(result, again)
        self.assertEqual(result['stage'], 'native hold')
        self.assertEqual(trace, ['sheet'])
        self.assertEqual(mocked.call_count, 1)
        self.assertFalse((destination / 'sprite-review-request.json').exists())
        self.assertEqual(worker.receipt.hashes(source, original), original)

    def require_case(self, key, parent=WORK):
        if not (parent / key / 'result.json').is_file():
            self.skipTest(f'Saved production fixture unavailable for {key}')

    def test_recovery_request_with_lost_outcome_never_retries(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        destination = self.destination(CLIP)
        source, kind, binding = worker.admit_job(job, destination)
        worker.initialize(source, destination, kind, binding, 2**40)
        worker.once(destination / 'sheet-request.json', {'at': worker.trial.timestamp()})
        with patch.object(worker, 'draw_once', side_effect=AssertionError('unexpected draw')):
            result = worker.process(job, destination, 1, 2**40)
        self.assertEqual(result['stage'], 'ambiguous source hold')
        self.assertTrue((destination / 'sheet-request.json').exists())

    def test_proven_moderation_does_not_draw(self):
        self.require_case(MERC_CASE, MERC)
        job = self.card(MERC_CASE, MERC)
        self.assertEqual(job['stage'], 'provider hold')
        with patch.object(worker, 'draw_once', side_effect=AssertionError('unexpected draw')):
            result = worker.process(job, self.destination(MERC_CASE), 2, 2**40)
        self.assertEqual(result['stage'], 'provider hold')

    def test_malformed_completed_answer_only_replaces_sheet(self):
        self.require_case(INVALID)
        job = self.card(INVALID)
        destination = self.destination(INVALID)
        with patch.object(worker, 'draw_once', return_value='waiting') as draw:
            result = worker.process(job, destination, 2, 2**40)
        self.assertEqual(result['stage'], 'waiting')
        self.assertEqual(draw.call_count, 1)
        self.assertEqual(draw.call_args.args[2], 'sheet')
        self.assertFalse((destination / 'sprite-review-request.json').exists())
        self.assertFalse((destination / 'sprite-read.json').exists())

    def test_exact_cached_receipt_replays_without_any_new_call(self):
        self.require_case(CACHED)
        source = self.copy_old(CACHED)
        result = source / 'result.json'
        result.unlink()
        worker.once(result, {'look': CACHED, 'stage': 'ambiguous review hold'})
        (source / 'review.json').unlink()
        job = self.card(CACHED, self.root / 'old')
        destination = self.destination(CACHED)
        saved_read = worker.digest(source / 'sprite-read.json')
        with patch.object(worker, 'draw_once', side_effect=AssertionError('unexpected draw')):
            result = worker.process(job, destination, 0, None)
        self.assertEqual(result['stage'], 'verified')
        self.assertEqual(result['mode'], 'exact cached receipt')
        self.assertEqual(worker.digest(destination / 'sprite-read.json'), saved_read)
        self.assertFalse((source / 'review.json').exists())
        self.assertTrue((destination / 'review.json').exists())

    def test_retained_key_recovery_card_proves_old_defect_and_uses_only_sheet(self):
        self.require_case(KEYED)
        job = self.card(KEYED, override='retained key hold')
        source, _, binding = worker.admit_job(job, self.destination(KEYED))
        selected, terminal = worker.choose_roles(source, binding, worker.read(source / 'result.json'))
        self.assertEqual(selected, ('sheet',))
        self.assertIsNone(terminal)
        self.assertEqual(worker.retained_key(source)['u-leisure.webp'][0]['opaque_pixels'], 515)

    def test_identical_sheet_is_ineligible_for_a_second_read(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        destination = self.destination(CLIP)

        def draw(key, work, role, inputs):
            self.new_source(work, role, inputs, WORK / CLIP)

        with patch.object(worker, 'draw_once', side_effect=draw), patch.object(
                worker, 'prepare_for_review', side_effect=AssertionError('unexpected review preparation')):
            result = worker.process(job, destination, 0, 2**40)
        self.assertEqual(result['stage'], 'review evidence hold')
        self.assertFalse((destination / 'sprite-review-request.json').exists())

    def test_verified_new_sheet_gets_one_bound_read_attempt(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        destination = self.destination(CLIP)
        trace = []

        def draw(key, work, role, inputs):
            self.new_source(work, role, inputs)

        def prepare(kind, work):
            worker.once(work / 'sprite-prepared.json', {'sha256': 'test'})
            return 0, ''

        def phase(work, name, command):
            trace.append(name)
            self.assertEqual(name, 'sprite-review')
            self.assertEqual(worker.read(work / 'sprite-review-request.json')['review_profile'], worker.PROFILE)
            self.assertEqual(command[-2:], ['--review-profile', worker.PROFILE])
            return 65, 'saved attempt lacks a conclusive response'

        with patch.object(worker, 'draw_once', side_effect=draw), patch.object(
                worker, 'prepare_for_review', side_effect=prepare), patch.object(
                worker.core, 'check_review_gate', return_value={'sha256': {}}), patch.object(
                worker, 'retained_key', return_value={}), patch.object(worker.producer, 'run_phase', side_effect=phase):
            first = worker.process(job, destination, 2, 2**40)
            second = worker.process(job, destination, 2, 2**40)
        self.assertEqual(first, second)
        self.assertEqual(first['stage'], 'ambiguous review hold')
        self.assertEqual(trace, ['sprite-review'])

    def test_daily_refusal_uses_proven_reset_and_pauses_new_calls(self):
        key = 'merc/easterner-woman/unorthodox-spirit-6'
        source = PILOT.parent / 'fresh-production-v10/quota-history/1797258463' / key
        if not (source / 'result.json').is_file():
            self.skipTest('Saved official quota refusal unavailable')
        work = self.destination(key)
        shutil.copytree(source, work)
        role = worker.read(work / 'result.json')['stage']
        (work / 'result.json').unlink()
        worker.once(work / 'recovery.json', {'key': key, 'sha256': worker.digest(source / 'result.json')})
        self.assertEqual(worker.classify(key, work, role, worker.receipt.prepared(work, key)), 'source quota hold')
        self.assertIn(worker.quota_reset(work), (1797258402, 1797258403))
        self.assertTrue(worker.pause(2**40))
        worker.clear_source_pause()
        self.assertFalse(worker.pause(2**40))

    def test_closed_weekly_window_can_wait_without_claiming_a_draw(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        destination = self.destination(CLIP)
        with patch.object(worker, 'draw_once', side_effect=AssertionError('unexpected draw')):
            result = worker.process(job, destination, 0, 1)
        self.assertEqual(result, {'stage': 'waiting'})
        self.assertFalse(destination.exists())

    def test_path_escape_or_receipt_tampering_fails_before_draw(self):
        self.require_case(CLIP)
        job = self.card(CLIP)
        destination = self.destination(CLIP)
        with self.assertRaisesRegex(ValueError, 'outside the claimed look'):
            worker.process(job, self.root / 'unbound', 0, 2**40)
        with self.assertRaisesRegex(ValueError, 'authorized card'):
            worker.process({**job, 'sha256': '0' * 64}, destination, 0, 2**40)
        self.assertFalse(destination.exists())


if __name__ == '__main__':
    unittest.main()
