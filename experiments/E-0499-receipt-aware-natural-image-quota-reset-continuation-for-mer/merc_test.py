"""Exercise the receipt, lineage, timer and checkpoint guards without a provider call."""

from contextlib import contextmanager
from importlib import import_module
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event
from types import SimpleNamespace
import unittest
from unittest.mock import patch

resume = import_module('merc-resume')
receipt = resume.receipt
quota = resume.quota
KEY = 'orc-man/firearm-2'
SESSION = '01a263b3-7a3f-7e92-9077-04d050e907ff'
REQUESTED = '2026-12-11T08:41:00+00:00'
OBSERVED = '2026-12-11T08:41:20.200000Z'
FINISHED = '2026-12-11T08:41:25+00:00'
RESET = int(receipt.epoch(OBSERVED)) + 40000


def write(path, data):
    path.write_text(json.dumps(data))


def router(**changes):
    values = {'type': 'usage_limit_reached', 'resets_at': RESET, 'resets_in_seconds': 40000,
              'limit_window_minutes': 1440, **changes}
    payload = json.dumps(json.dumps({'error': values}))
    return (f'{OBSERVED} ERROR codex_core::tools::router: error=image generation failed: '
            f'http 429 Too Many Requests: Some({payload})')


def make_prepared(work):
    work.mkdir(parents=True)
    for name in receipt.PREPARED:
        (work / name).write_text(f'frozen {name}\n')
    files = receipt.hashes(work, receipt.PREPARED)
    write(work / 'prepared.json', {'look': KEY, 'prepared_sha256': files})
    return files


def make_role(work, role, code):
    inputs = receipt.prepared(work, KEY)
    write(work / f'{role}-request.json', {'at': REQUESTED, 'model': receipt.MODEL,
          'prompt_sha256': inputs[f'{role}-prompt.txt'], 'transparent': role == 'splash',
          'references_in_order': receipt.refs(work, role)})
    if code == 75:
        (work / f'{role}.limit').write_text(REQUESTED)
        (work / f'{role}-worker.log').write_text(f'session id: {SESSION}\n{router()}\ncodex\nStopped.\n')
        (work / f'{role}-worker.txt').write_text('Provider refused the image request.\n')
        write(work / 'result.json', {'look': KEY, 'stage': role, 'returncode': code, 'reason': receipt.QUOTA_REASON})
    else:
        (work / f'{role}.png').write_bytes(b'exact admitted native source')
        (work / f'{role}.attempt').write_text(REQUESTED)
    refresh_outcome(work, role, code)


def refresh_outcome(work, role, code):
    write(work / f'{role}-outcome.json', {'returncode': code, 'at': FINISHED,
                                        'sha256': receipt.hashes(work, receipt.saved(work, role))})


class ReceiptTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = Path(temp.name)
        self.work = self.home / 'old' / KEY
        self.cache = (self.home / 'generated_images',)
        make_prepared(self.work)

    def test_real_router_receipt_passes_but_narrated_or_duplicate_refusal_stops(self):
        make_role(self.work, 'splash', 75)
        proof = receipt.partial(self.work, KEY, self.cache)
        self.assertEqual(proof['refusal']['resets_at'], RESET)
        self.assertEqual(proof['refusal']['session'], SESSION)
        self.assertEqual(proof['completed_roles'], {})
        log = self.work / 'splash-worker.log'
        for invalid in (f'codex\nI got a 429. {router()}', f'{router()}\n{router()}'):
            log.write_text(f'session id: {SESSION}\n{invalid}\n')
            refresh_outcome(self.work, 'splash', 75)
            with self.assertRaisesRegex(ValueError, 'one structured'):
                receipt.partial(self.work, KEY, self.cache)

    def test_any_retained_or_possible_refused_role_image_blocks_continuation(self):
        make_role(self.work, 'splash', 75)
        for name in ('splash.png', 'splash.candidate.png', 'splash.attempt', 'splash.hold', 'alternate.png',
                     'sprite-read.json', 'sheet-outcome.json'):
            with self.subTest(name=name):
                extra = self.work / name
                extra.write_text('unknown')
                refresh_outcome(self.work, 'splash', 75)
                with self.assertRaises(ValueError):
                    receipt.partial(self.work, KEY, self.cache)
                extra.unlink()
        refresh_outcome(self.work, 'splash', 75)
        generated = self.cache[0] / SESSION
        generated.mkdir(parents=True)
        (generated / 'completion').mkdir()
        with self.assertRaisesRegex(ValueError, 'cache needs reconciliation'):
            receipt.partial(self.work, KEY, self.cache)
        (generated / 'completion').rmdir()
        (self.work / 'splash-worker.txt').write_text(f'Image path: generated_images/{SESSION}/exec-output.png')
        refresh_outcome(self.work, 'splash', 75)
        with self.assertRaisesRegex(ValueError, 'possible generated image'):
            receipt.partial(self.work, KEY, self.cache)

    def test_hash_mismatch_in_source_prompt_or_receipt_stops(self):
        make_role(self.work, 'splash', 0)
        make_role(self.work, 'sheet', 75)
        proof = receipt.partial(self.work, KEY, self.cache)
        for name in ('splash.png', 'sheet-prompt.txt', 'sheet-worker.log'):
            path = self.work / name
            content = path.read_bytes()
            path.write_bytes(content + b'changed')
            dest = self.home / 'changed'
            dest.mkdir(exist_ok=True)
            with self.assertRaises(ValueError):
                receipt.carry(self.work, dest, KEY, proof, self.cache)
            self.assertEqual(list(dest.iterdir()), [])
            path.write_bytes(content)

    def test_partial_retains_splash_and_only_requests_sheet_once(self):
        make_role(self.work, 'splash', 0)
        make_role(self.work, 'sheet', 75)
        proof = receipt.partial(self.work, KEY, self.cache)
        self.assertEqual(proof['completed_roles'], {'splash': receipt.digest(self.work / 'splash.png')})
        directory = self.home / 'next'
        phases = []

        def phase(work, name, args):
            phases.append((name, args))
            if name == 'draw':
                self.assertEqual(args[-1], 'sheet')
                (work / 'sheet.png').write_bytes(b'first admitted sheet')
            return 0, ''

        window = {'carry': {KEY: {'window': 0, 'proof': proof}}}
        with (patch.object(resume, 'ORIGINAL', self.home / 'old'), patch.object(resume, 'CACHE_ROOTS', self.cache),
              patch.object(resume, 'available', return_value=True), patch.object(resume, 'stop_requested', return_value=False),
              patch.object(resume, 'time', return_value=RESET + 60), patch.object(resume.producer, 'run_phase', side_effect=phase),
              patch.object(resume.producer, 'free_space', return_value=10**12), patch.object(resume.trial, 'verified_delivery')):
            result = resume.look(KEY, directory, window, {}, {}, '', RESET + receipt.DAY)
            self.assertEqual(result, 'verified')
            self.assertEqual([name for name, _ in phases], ['draw', 'sprite-review'])
            with self.assertRaises(FileExistsError):
                resume.look(KEY, directory, window, {}, {}, '', RESET + receipt.DAY)
        work = directory / KEY
        original = receipt.hashes(self.work, ('splash.png', 'splash-request.json', 'splash-outcome.json', *receipt.PREPARED))
        self.assertEqual(receipt.hashes(work, original), original)
        self.assertFalse((work / 'sheet.limit').exists())
        self.assertEqual(resume.file_counts(directory, {'keys': [KEY], **window})['new_role_requests'], 1)


class WindowTests(unittest.TestCase):
    def test_daily_reset_window_excludes_weekly_nonadvancing_stale_and_ambiguous_records(self):
        start, end = receipt.epoch(REQUESTED), receipt.epoch(FINISHED)
        previous = {'number': 1, 'reset': resume.FIRST_RESET, 'earliest': resume.FIRST_START}
        proof = {'resets_at': RESET, 'observed_at': OBSERVED}
        valid = resume.next_window(previous, [KEY], {}, [proof], RESET + receipt.DAY)
        self.assertEqual((valid['number'], valid['reset'], valid['earliest']), (2, RESET, RESET + 60))
        for invalid in (router(limit_window_minutes=10080), router(resets_at=1), router(resets_at=True),
                        router(resets_at=str(RESET)), router(resets_at=RESET + receipt.DAY),
                        router(resets_in_seconds=9), router(type='rate_limit_reached')):
            with self.assertRaises(ValueError):
                receipt.reset_from_tool(invalid, start, end)
        for refusals in ([{**proof, 'resets_at': resume.FIRST_RESET}], [proof, {**proof, 'resets_at': RESET + 1}],
                         [{**proof, 'observed_at': '2026-12-10T18:00:00Z'}], []):
            with self.assertRaises(ValueError):
                resume.next_window(previous, [KEY], {}, refusals, RESET + receipt.DAY)
        with self.assertRaises(resume.DailyWindowBound):
            resume.next_window({**previous, 'number': 4}, [KEY], {}, [proof], RESET + receipt.DAY)
        with self.assertRaises(resume.DailyWindowBound):
            resume.next_window(previous, [KEY], {}, [proof], RESET + 60)
        with self.assertRaises(ValueError):
            resume.account_window({'window_minutes': 10080, 'used_percent': 15, 'resets_at': RESET}, RESET + 1)

    def test_one_persistent_timer_and_one_window_claim(self):
        with TemporaryDirectory() as temp:
            base = Path(temp)
            window = {'number': 1, 'reset': resume.FIRST_RESET, 'earliest': resume.FIRST_START,
                      'keys': [KEY], 'carry': {}}
            plan = {'first_daily_reset': resume.FIRST_RESET, 'first_earliest_epoch': resume.FIRST_START,
                    'weekly_resets_at': resume.FIRST_START + receipt.DAY, 'pending': [KEY], 'original_refusals': {}}
            system_state = 'ActiveState=active\nSubState=waiting\nNextElapseUSecRealtime=fixed\n'
            write(base / 'merc-cohort.json', plan)
            with (patch.object(resume, 'RUN', base / 'raw'), patch.object(resume, 'CAPTURE', base / 'merc-cohort.json'),
                  patch.object(resume, 'time', return_value=resume.FIRST_START - 20),
                  patch.dict(resume.os.environ, {'XDG_CONFIG_HOME': str(base / 'config')}),
                  patch.object(resume.shutil, 'which', side_effect=lambda name: f'/test/bin/{name}'),
                  patch.object(resume, 'command', return_value=system_state) as commands):
                resume.arm(window, 'a' * 64)
                sha = receipt.digest(resume.folder(1) / 'window.json')
                with self.assertRaisesRegex(ValueError, 'already exists'):
                    resume.arm(window, 'a' * 64)
                self.assertEqual(sum('enable' in call.args for call in commands.call_args_list), 1)
                config = base / 'config/systemd/user'
                service = (config / f'{resume.UNIT_PREFIX}1.service').read_text()
                timer = (config / f'{resume.UNIT_PREFIX}1.timer').read_text()
                self.assertIn('Restart=no', service)
                self.assertIn('Persistent=true', timer)
                self.assertIn('OnCalendar=2026-12-11 08:40:00 UTC', timer)
                with self.assertRaisesRegex(ValueError, 'outside the captured'):
                    resume.check_window(plan, 1, sha)
                with patch.object(resume, 'time', return_value=resume.FIRST_START):
                    self.assertEqual(resume.check_window(plan, 1, sha), window)
                claim = resume.folder(1) / 'started.json'
                resume.claim(claim, window)
                with self.assertRaises(FileExistsError):
                    resume.claim(claim, window)

    def test_first_probe_refusal_starts_no_other_look(self):
        keys = [KEY, 'orc-man/firearm-3', 'orc-man/firearm-4']
        with TemporaryDirectory() as temp:
            base = Path(temp)
            work = base / KEY
            work.mkdir(parents=True)
            (work / 'splash-request.json').touch()
            halted = False

            def refuse(*_):
                nonlocal halted
                halted = True
                return 'daily refusal'

            with (patch.object(resume, 'look', side_effect=refuse) as draw,
                  patch.object(resume, 'stop_requested', side_effect=lambda: halted)):
                outcomes = resume.drive(base, {'keys': keys, 'carry': {}}, {}, {}, RESET + receipt.DAY, {})
                self.assertEqual(outcomes, {KEY: 'daily refusal'})
                draw.assert_called_once()

    def test_future_inventory_retains_every_window_claim_native_and_refusal(self):
        selector = resume.art.selector
        inventory = import_module('inventory')
        with TemporaryDirectory() as temp:
            base = Path(temp)
            expected = [f'raw/merc-v1/window-{number}' for number in range(1, 5)]
            write(base / 'merc-cohort.json', {'evidence_roots': expected})
            roots = inventory.continuation_roots(base)
            self.assertEqual(list(roots.values()), [base / name for name in expected])
            names = ('claimed.json', 'splash.png', 'splash.limit', 'blocked.json')
            states = ('other_receipt_needs_recovery', 'native_source_preserved',
                      'previous_provider_limit', 'other_receipt_needs_recovery')
            catalog = {}
            for index, (root, name) in enumerate(zip(roots.values(), names), start=1):
                key = f'orc-man/firearm-{index}'
                catalog[key] = {'legacyKey': None}
                work = root / key
                work.mkdir(parents=True)
                (work / name).touch()
            with (patch.object(selector, 'VERSIONED', roots), patch.object(selector, 'PRODUCTION', base / 'old'),
                  patch.object(selector, 'PILOT', base / 'pilot')):
                self.assertEqual([selector.classify(key, {}, catalog) for key in catalog], list(states))
            current = [f'raw/merc-v2/window-{number}' for number in range(1, 5)]
            write(base / 'merc-rearm.json', {'evidence_roots': current})
            both = inventory.continuation_roots(base)
            self.assertEqual(list(both.values()), [base / name for name in expected + current])
            for name in current:
                work = base / name / KEY
                work.mkdir(parents=True)
                (work / 'sheet.candidate.png').touch()
            with (patch.object(selector, 'VERSIONED', both), patch.object(selector, 'PRODUCTION', base / 'old'),
                  patch.object(selector, 'PILOT', base / 'pilot')):
                self.assertEqual(selector.classify(KEY, {}, catalog), 'native_source_preserved')
            write(base / 'merc-cohort.json', {'evidence_roots': ['../older-run']})
            with self.assertRaisesRegex(ValueError, 'four captured windows'):
                inventory.continuation_roots(base)

    def test_only_an_exact_zero_attempt_startup_failure_can_rearm(self):
        with TemporaryDirectory() as temp:
            base = Path(temp)
            capture = base / 'merc-cohort.json'
            directory = base / 'window-1'
            directory.mkdir()
            plan = {'first_daily_reset': resume.FIRST_RESET, 'first_earliest_epoch': resume.FIRST_START,
                    'pending': [KEY], 'original_refusals': {}}
            write(capture, plan)
            capture_sha = receipt.digest(capture)
            write(directory / 'window.json', resume.initial_window(plan))
            invocation = {'invocation': 'first', 'window_sha256': receipt.digest(directory / 'window.json'),
                          'plan_sha256': capture_sha}
            missed = {'observed_at': FINISHED, 'error': 'Quota snapshot unavailable (RuntimeError)'}
            write(directory / 'started.json', invocation)
            write(directory / 'armed.json', {'timer': 'old timer'})
            write(directory / 'quota-before.json', missed)
            write(directory / 'quota-after.json', missed)
            finished = {**invocation, 'pending': [KEY], 'counts': {'unstarted': 1}, 'state': 'blocked',
                        'error': 'The captured weekly subscription allowance is unavailable or exhausted',
                        'outcomes': {}, 'files': {}, 'publication': {}, 'next': None,
                        'quota_before': missed, 'quota_after': missed}
            write(directory / 'finished.json', finished)
            with (patch.object(resume, 'V1', base), patch.object(resume, 'V1_CAPTURE', capture),
                  patch.object(resume, 'V1_CAPTURE_SHA', capture_sha)):
                self.assertEqual(len(resume.previous_startup()), 6)
                (directory / 'unexpected.attempt').touch()
                with self.assertRaisesRegex(ValueError, 'extra artifacts'):
                    resume.previous_startup()
                (directory / 'unexpected.attempt').unlink()
                write(directory / 'finished.json', {**finished, 'files': {'new_role_requests': 1}})
                with self.assertRaisesRegex(ValueError, 'zero-attempt'):
                    resume.previous_startup()


class QuotaTests(unittest.TestCase):
    def test_slow_handshake_and_fragmented_meter_use_separate_deadlines(self):
        with TemporaryDirectory() as temp:
            executable = Path(temp) / 'app-server'
            executable.write_text('''#!/usr/bin/python3
import json
import sys
import time

assert json.loads(sys.stdin.readline())['method'] == 'initialize'
time.sleep(0.16)
sys.stdout.write('{"id":0,"res')
sys.stdout.flush()
sys.stdout.write('ult":{}}\\n{"method":"account/updated"}\\n')
sys.stdout.flush()
assert json.loads(sys.stdin.readline())['method'] == 'initialized'
assert json.loads(sys.stdin.readline())['method'] == 'account/rateLimits/read'
time.sleep(0.16)
weekly = {'limitId':'codex', 'planType':'prolite', 'primary': {'usedPercent':29,
          'resetsAt':1797492516, 'windowDurationMins':10080}, 'secondary':None}
print(json.dumps({'id':1, 'result':{'rateLimits':weekly,'ordinaryUsageAllowed':True}}), flush=True)
''')
            executable.chmod(0o700)
            observed = quota.read_quota({'CODEX_BIN': str(executable)}, startup_timeout=1, read_timeout=1)
            self.assertEqual(observed['used_percent'], 29)
            self.assertGreaterEqual(observed['initialize_seconds'], 0.16)
            self.assertGreaterEqual(observed['meter_seconds'], 0.16)
            quota.account_window(observed, 1797492516)
            with self.assertRaisesRegex(quota.QuotaUnavailable, 'during initialize'):
                quota.read_quota({'CODEX_BIN': str(executable)}, startup_timeout=0.02)
            with self.assertRaisesRegex(quota.QuotaUnavailable, 'during account/rateLimits/read'):
                quota.read_quota({'CODEX_BIN': str(executable)}, startup_timeout=1, read_timeout=0.02)

    def test_unavailable_full_weekly_and_new_week_are_distinct_states(self):
        observed = {'window_minutes': 10080, 'resets_at': RESET, 'used_percent': 29, 'ordinary_usage_allowed': True}
        quota.account_window(observed, RESET)
        for meter, failure in (({'error': 'initialize timed out'}, quota.QuotaUnavailable),
                               ({**observed, 'used_percent': 100}, quota.QuotaExhausted),
                               ({**observed, 'resets_at': RESET + 1}, quota.QuotaWindowChanged),
                               ({**observed, 'ordinary_usage_allowed': False}, quota.QuotaUsageBlocked)):
            with self.assertRaises(failure):
                quota.account_window(meter, RESET)


class PublicationTests(unittest.TestCase):
    def test_pending_pass_flushes_at_deadline_while_other_look_is_held(self):
        keys = [KEY, 'orc-man/firearm-3']
        past_deadline = receipt.epoch(FINISHED) + resume.PERIOD + 1
        released = Event()
        waiting = Event()
        row = {'source': f'E-0450:{KEY}'}
        with TemporaryDirectory() as temp:
            base = Path(temp)
            write(base / 'publication.json', {'at': FINISHED, 'verified': ['elf-man/faith-3']})
            work = base / KEY
            work.mkdir(parents=True)
            (work / 'splash-request.json').touch()

            def worker(key, *_):
                if key == KEY:
                    return 'verified'
                waiting.set()
                if not released.wait(2):
                    raise RuntimeError('Pending verification did not flush while the next look was in flight')
                return 'sprite hold'

            def publish(approved):
                self.assertEqual(approved, {KEY: row})
                self.assertTrue(waiting.is_set())
                write(base / 'publication.json', {'at': FINISHED, 'verified': [KEY]})
                released.set()

            with (patch.object(resume, 'look', side_effect=worker), patch.object(resume, 'CHECKPOINT_POLL', 0.01),
                  patch.object(resume, 'stop_requested', return_value=False),
                  patch.object(resume.old_checkpoint, 'candidates', return_value={KEY: row}),
                  patch.object(resume, 'available', return_value=True),
                  patch.object(resume, 'time', side_effect=lambda: past_deadline if waiting.is_set() else past_deadline - resume.PERIOD),
                  patch.object(resume.publish, 'publish', side_effect=publish) as checkpoint):
                outcomes = resume.drive(base, {'keys': keys, 'carry': {}}, {}, {}, RESET + receipt.DAY, {})
                self.assertEqual(outcomes, {KEY: 'verified', keys[1]: 'sprite hold'})
                checkpoint.assert_called_once()

    def test_final_flush_publishes_media_before_registry_through_shared_checkpoint(self):
        events = []
        row = {'base': KEY, 'source': f'E-0450:{KEY}'}
        prior = {'at': FINISHED, 'verified': ['elf-man/sword-1']}
        approved = {KEY: row, 'elf-man/sword-1': {'source': 'E-0450:elf-man/sword-1'}}
        cp = resume.checkpoint
        with TemporaryDirectory() as temp:
            base = Path(temp)
            write(base / 'publication.json', prior)
            checkout = base / 'checkout'
            (checkout / Path(cp.REGISTRY).parent).mkdir(parents=True)

            @contextmanager
            def worktree(_):
                yield checkout

            def git(*args, **_):
                if args[0] == 'show':
                    return '{}'
                if args[0] == 'diff':
                    return cp.REGISTRY
                if args[0] == 'rev-parse':
                    return 'origin' if args[1] == 'HEAD^' else 'new'
                return ''

            def push(*args, **_):
                self.assertEqual(args[:2], ('git', 'push'))
                events.append('registry')
                return SimpleNamespace(returncode=0)

            def publish(verified):
                self.assertEqual(verified, approved)
                return cp.publish(verified, set())

            with (patch.object(resume.old_checkpoint, 'candidates', return_value=approved),
                  patch.object(resume, 'available', return_value=True), patch.object(resume, 'time', return_value=receipt.epoch(FINISHED)),
                  patch.object(resume.publish, 'publish', side_effect=publish), patch.object(cp, 'remote_tip', return_value='origin'),
                  patch.object(cp, 'remote_registry', return_value={'elf-man/sword-1': approved['elf-man/sword-1']}),
                  patch.object(cp, 'verified_assets', return_value={'some.webp': 'assetsha'}),
                  patch.object(cp, 'publish_media', side_effect=lambda assets: events.append('media')),
                  patch.object(cp, 'isolated_worktree', side_effect=worktree), patch.object(cp, 'git', side_effect=git),
                  patch.object(cp, 'validate_clean_record_base'), patch.object(cp, 'run', side_effect=push)):
                self.assertEqual(resume.check_publication(base, list(approved), {}, {}), prior)
                self.assertEqual(events, [])
                self.assertEqual(resume.check_publication(base, list(approved), {}, {}, final=True), ('new', [KEY]))
                self.assertEqual(events, ['media', 'registry'])


if __name__ == '__main__':
    unittest.main()
