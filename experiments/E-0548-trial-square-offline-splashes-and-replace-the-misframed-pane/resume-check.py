#!/usr/bin/env python3
"""Offline checks against isolated fixtures and the stopped E-0536 checkpoint."""
import argparse
from pathlib import Path
import os
import runpy
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from threading import Event
from time import time
from unittest.mock import Mock

M = runpy.run_path(str(Path(__file__).with_name('resume-recovery.py')))
G = M['prepare'].__globals__
C = M['controls']()


def check_geometry():
    def measure(w, h, left):
        native = {'native_size': [w, h], 'crop': [0, 0, left, h], 'separator_px': [left, left + 3]}
        return M['geometry'](SimpleNamespace(validate_native=lambda _: native), 'example.png')
    for parameters in ((1024, 1024, 768), (1536, 1536, 1152), (1020, 1000, 750), (1000, 1000, 720)):
        assert M['accepted'](measure(*parameters))
    for parameters in ((1024, 1536, 696), (1021, 1000, 750), (1024, 1024, 729)):
        assert not M['accepted'](measure(*parameters))


def check_account():
    work = G['RUN'] / 'work'
    work.mkdir()
    C.write(work / 'recovery.json', {'key': 'merc/wolfkin-man/draconic-5'})
    evidence = work / 'sheet-outcome.json'
    C.write(evidence, {})
    reset = int(time()) + 90
    meter = Mock(return_value={'resets_at': reset})
    paused = Event()
    account = M['Account'](meter, paused)
    assert account.refresh()['resets_at'] == reset
    assert account.refresh()['resets_at'] == reset and meter.call_count == 1
    log = work / 'sheet-worker.log'
    log.write_text('ERROR: You’ve hit your usage limit. Visit account settings.\n')
    outcome = {'returncode': 76, 'sha256': {'sheet-worker.log': C.digest(log)}}
    assert M['account_refusal'](work, 'sheet', outcome)
    assert not M['account_refusal'](work, 'sheet', {**outcome, 'returncode': 0})
    account.stop_dispatch(work, 'sheet', evidence, reset)
    assert paused.is_set() and account.fence.is_file() and account.refresh() is None
    assert C.read(G['RUN'] / 'official-wait.json')['after'] == reset + 60
    meter.return_value = {'resets_at': reset + 600}
    assert account.refresh() == meter.return_value and not account.fence.exists()


def check_dispatch():
    paused = Event()
    account = SimpleNamespace(refresh=Mock(return_value=None), paused=paused)
    old_step = Mock()
    worker = SimpleNamespace(source_step=old_step, review=Mock(), pause=Mock(return_value=False),
                             receipt=SimpleNamespace(exists=os.path.lexists, saved=Mock(return_value=[])))
    M['attach_worker'](worker, None, account)
    target = G['RUN'] / 'empty-dispatch'
    target.mkdir()
    assert worker.source_step(target, 'merc/wolfkin-man/draconic-5', 'sheet', {}, time() + 90) == 'waiting'
    assert paused.is_set() and not old_step.called


def check_capture():
    old = M['checkpoint']()
    report = M['prepare'](old)
    capture = M['sealed'](old)
    checked = capture['prior_splash_geometry']
    assert len(capture['jobs']) == 560 and len(checked) == 5
    assert (report['remaining'], report['held'], len(report['pending_publication'])) == (555, 2, 3), report
    assert checked['thrall/elf-man/thrall-negotiation-5']['native_size'] == [1024, 1536]
    assert set(report['pending_publication']) == {key for key, proof in checked.items() if proof.get('legacy_alpha')}
    assert not (G['RUN'] / 'work/thrall/elf-man/thrall-negotiation-5/sheet-request.json').exists()
    assert (G['OLD'] / 'stop').is_file()
    print('Offline capture: 555 jobs pending, 3 prior verified delivery candidates, 2 geometry holds.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--capture', action='store_true', help='Also prepare a private offline copy of the actual checkpoint')
    args = parser.parse_args()
    check_geometry()
    with TemporaryDirectory(prefix='resume-check-') as tmp:
        G['RUN'] = C.RUN = Path(tmp) / 'account'
        G['RUN'].mkdir()
        check_account()
        check_dispatch()
        if args.capture:
            G['RUN'] = C.RUN = Path(tmp) / 'recovery-v2'
            check_capture()
    print('Geometry bounds and account fence passed.')


if __name__ == '__main__':
    main()
