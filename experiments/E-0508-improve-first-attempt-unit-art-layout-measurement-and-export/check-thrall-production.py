#!/usr/bin/env python3
"""Provider-free checks for the E-0508 thrall runner."""

from importlib import import_module
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

runner = import_module('thrall-production')
rollout = import_module('thrall-rollout')
RAW = runner.PILOT_RUN.parent
ARCHIVED = RAW / 'fresh-production-v10/quota-history/1797258463'
REVIEW = RAW / 'obvious-defects-review-v1/thrall-normal'


class ThrallProduction(unittest.TestCase):
    def setUp(self):
        self.scratch = TemporaryDirectory()
        self.addCleanup(self.scratch.cleanup)
        self.root = Path(self.scratch.name)
        self.run = self.root / 'run'
        runner.configure(self.run, 'test-thrall', True)
        runner.WORK.mkdir(parents=True)

    def test_bounded_roster(self):
        rows = runner.read(runner.pilot.REPO / runner.THRALL / 'looks.json')
        looks = [rows[runner.bare(key)] for key in runner.PILOT_KEYS]
        self.assertEqual(len({row['race'] for row in looks}), 8)
        self.assertEqual(len({row['skill'] for row in looks}), 8)
        self.assertEqual(sorted(row['gender'] for row in looks), ['man'] * 4 + ['woman'] * 4)
        self.assertEqual(sorted(row['restraint']['weight'] for row in looks),
                         ['heavy'] * 2 + ['light'] * 2 + ['middle'] * 2 + ['none'] * 2)
        for row in looks:
            self.assertNotIn(row['skill'], ('Melee', 'Ranged', 'Magic', 'Spirit'))
            self.assertEqual(row['skill'], row['workTrade'])

    def test_combined_gate_binds_presented_attack_view(self):
        expected = runner.check_review_gate(REVIEW)
        self.assertEqual(expected['review_profile'], runner.PROFILE)
        self.assertIn('sprite-fx-attack.jpg', expected['image_order'])
        work = self.root / 'copy'
        shutil.copytree(REVIEW, work)
        (work / 'sprite-fx-attack.jpg').write_bytes(b'changed')
        with self.assertRaisesRegex(ValueError, 'frozen combined'):
            runner.check_review_gate(work)

    def test_requested_source_with_missing_outcome_is_never_retried(self):
        key = 'thrall/test-adult/thrall-cooking-1'
        work = runner.WORK / key
        work.mkdir(parents=True)
        runner.once(work / 'splash-request.json', {'at': runner.trial.timestamp()})
        with patch.object(runner.run, 'draw_once', side_effect=AssertionError('draw issued')):
            self.assertEqual(runner.run.role_step(key, work, 'splash', '', {}), 'ambiguous source hold')
        self.assertEqual(runner.read(work / 'result.json')['stage'], 'ambiguous source hold')

    def test_requested_review_with_missing_delivery_is_never_retried(self):
        key = 'thrall/test-adult/thrall-cooking-1'
        work = runner.WORK / key
        work.mkdir(parents=True)
        runner.once(work / 'sprite-review-request.json', {'at': runner.trial.timestamp()})
        proof = type('Result', (), {'returncode': 65, 'stderr': 'missing delivery'})
        with patch.object(runner, 'verify', return_value=proof), patch.object(
                runner.producer, 'run_phase', side_effect=AssertionError('review issued')):
            self.assertEqual(runner.review(key, work, {}, float('inf')), 'ambiguous review hold')
        self.assertTrue((work / 'sprite-review-request.json').is_file())

    def test_pilot_proven_quota_keeps_original_attempt_at_tight_cap(self):
        key = 'merc/easterner-woman/unorthodox-spirit-6'
        source = ARCHIVED / key
        work = runner.WORK / key
        shutil.copytree(source, work)
        (work / 'result.json').unlink()  # Scratch fixture only.
        inputs = runner.receipt.prepared(work, key)
        with patch.object(runner.run, 'draw_once', side_effect=AssertionError('draw issued')):
            stage = runner.run.role_step(key, work, 'splash', '', inputs)
        self.assertEqual(stage, 'source quota hold')
        outcome = work / 'splash-outcome.json'
        self.assertEqual(runner.digest(outcome), runner.digest(source / outcome.name))
        with patch.object(runner, 'time', return_value=1797258000):
            self.assertEqual(runner.reset_queue([key]), {})
        waiting = runner.read(self.run / 'official-wait.json')
        self.assertEqual(waiting['carry'], {})
        self.assertIn(waiting['after'], (1797258462, 1797258463))

    def test_bulk_mismatched_official_resets_keep_latest_and_preserve_roles(self):
        runner.configure(self.run, 'test-thrall-bulk', False)
        keys = ['merc/' + str(work.relative_to(ARCHIVED / 'merc'))
                for work in (ARCHIVED / 'merc').glob('*/*')]
        for key in keys:
            shutil.copytree(ARCHIVED / key, runner.WORK / key)
        proofs = runner.reset_queue(keys)
        self.assertEqual({proof['refusal']['resets_at'] for proof in proofs.values()}, {1797258402, 1797258403})
        marker = runner.read(self.run / 'official-wait.json')
        self.assertEqual(marker, {'state': 'daily image quota wait', 'after': 1797258463, 'carry': proofs})
        with patch.object(runner.run, 'time', return_value=1797258402), patch.object(runner.run, 'sleep'):
            self.assertFalse(runner.run.carry_after_reset())
        with patch.object(runner.run, 'time', return_value=1797258463):
            self.assertTrue(runner.run.carry_after_reset())
        for key, proof in proofs.items():
            original = ARCHIVED / key
            carried = runner.WORK / key
            history = self.run / 'quota-history/1797258463' / key
            self.assertEqual(runner.receipt.partial(history, key, runner.queue.CACHE_ROOTS), proof)
            self.assertEqual(runner.digest(original / 'result.json'), runner.digest(history / 'result.json'))
            self.assertFalse((carried / f"{proof['refusal']['role']}-request.json").exists())
            for role, sha in proof['completed_roles'].items():
                self.assertEqual(runner.digest(carried / f'{role}.png'), sha)

    def test_retained_key_finds_only_the_missed_pilot_sprite(self):
        source = runner.PILOT_RUN / 'runtime' / rollout.KEYER
        inventory = runner.read(runner.PILOT_RUN / 'capture.json')['keys']
        results = {key: rollout.retained_key(runner.PILOT_RUN / 'work' / key, source) for key in inventory}
        bad = 'thrall/catkin-woman/thrall-cooking-5'
        self.assertEqual({key for key, findings in results.items() if findings}, {bad})
        self.assertEqual(results[bad], {'u-leisure.webp': [{'opaque_pixels': 515, 'bbox': [319, 361, 341, 394]}]})

    def test_retained_key_holds_before_any_vision_request(self):
        key = 'thrall/catkin-woman/thrall-cooking-5'
        source = runner.PILOT_RUN
        work = self.root / 'copy'
        shutil.copytree(source / 'work' / key, work)
        for name in ('sprite-review-request.json', 'sprite-read.json', 'sprite-review.log', 'review.json', 'result.json'):
            (work / name).unlink()
        with patch.object(runner, 'RUNTIME', source / 'runtime'), patch.object(
                runner, 'check_review_gate', rollout.guarded_gate), patch.object(
                runner.producer, 'run_phase', side_effect=AssertionError('provider called')):
            stage = rollout.guarded_review(key, work, {}, float('inf'))
        self.assertEqual(stage, 'native hold')
        result = runner.read(work / 'result.json')
        self.assertEqual(result['gate'], rollout.KEY_POLICY)
        self.assertEqual(result['findings']['u-leisure.webp'][0]['opaque_pixels'], 515)
        self.assertFalse((work / 'sprite-review-request.json').exists())
        self.assertEqual(runner.digest(work / 'sheet.png'), runner.digest(source / 'work' / key / 'sheet.png'))

    def test_bulk_request_budget_does_not_retry_daily_refusals(self):
        archive_keys = [f'merc/{path.relative_to(ARCHIVED / "merc")}' for path in (ARCHIVED / 'merc').glob('*/*')]
        for key in archive_keys:
            work = runner.WORK / key
            shutil.copytree(ARCHIVED / key, work)
            role = runner.read(work / 'result.json')['stage']
            (work / 'result.json').unlink()
            with patch.object(runner.run, 'classify', rollout.classify), patch.object(
                    runner.run, 'draw_once', side_effect=AssertionError('draw issued')):
                stage = runner.run.role_step(key, work, role, '', runner.receipt.prepared(work, key))
            self.assertEqual(stage, 'source quota hold')
        with patch.object(rollout, 'time', return_value=1797258000):
            self.assertEqual(rollout.reset_queue(archive_keys), {})
        marker = runner.read(self.run / 'official-wait.json')
        self.assertEqual(marker, {'state': 'daily image quota wait', 'after': 1797258463, 'carry': {}})
        with patch.object(runner.run, 'time', return_value=1797258463):
            self.assertTrue(runner.run.carry_after_reset())
        self.assertFalse((self.run / 'official-wait.json').exists())
        self.assertFalse((self.run / 'quota-history').exists())
        self.assertEqual(set(runner.read(runner.WORK / key / 'result.json')['stage'] for key in archive_keys),
                         {'source quota hold'})

    def test_archive_index_mirror_follows_verified_media_receipt(self):
        key = 'thrall/test-adult/thrall-cooking-1'
        work = runner.WORK / key
        work.mkdir(parents=True)
        runner.once(work / 'result.json', {'look': key, 'stage': 'verified'})
        entry = {runner.bare(key): {'mediaCommit': 'a' * 40}}
        trace = []

        def media(run, look, directory, *_):
            self.assertEqual(directory, work)
            self.assertFalse((runner.WORK / 'verified-index.json').exists())
            trace.append(look)
            runner.once(run / 'verified-index.json', entry)

        with patch.object(runner.receipt, 'prepared'), patch.object(runner.receipt, 'completed'), patch.object(
                runner.base.media, 'publish', side_effect=media):
            runner.publish([key])
            runner.publish([key])
        self.assertEqual(trace, [runner.bare(key)])
        self.assertEqual(runner.read(runner.WORK / 'verified-index.json'), entry)
        self.assertEqual(runner.read(runner.WORK / 'publication.json')['thrall'], [runner.bare(key)])


if __name__ == '__main__':
    unittest.main()
