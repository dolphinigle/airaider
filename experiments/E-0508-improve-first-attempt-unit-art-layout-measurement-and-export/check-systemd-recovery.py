"""Exercise the continuation's systemd restart policy with a local failure and success."""

import argparse
import configparser
from importlib import import_module
import json
from pathlib import Path
import subprocess
import time

DUMMY = """import json
import os
from pathlib import Path
import sys
import time

root = Path(sys.argv[1])
log = root / 'attempts.jsonl'
attempt = len(log.read_text().splitlines()) + 1 if log.exists() else 1
status = 75 if attempt == 1 else (0 if attempt == 2 else 76)
with log.open('a') as output:
    output.write(json.dumps({'attempt': attempt, 'monotonic': time.monotonic(),
                            'invocation_id': os.environ['INVOCATION_ID'], 'exit': status}) + '\\n')
    output.flush()
    os.fsync(output.fileno())
print(f'dummy attempt {attempt} exits {status}', flush=True)
if status == 0:
    (root / 'success').write_text(str(attempt) + '\\n')
    time.sleep(1)
sys.exit(status)
"""


def execute(*args, check=True):
    return subprocess.run(args, check=check, capture_output=True, text=True).stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    folder = parser.parse_args().output.resolve()
    folder.mkdir(parents=True)
    continuation = import_module('continue-merc')
    unit = 'airaider-e0508-restart-smoke-' + str(time.time_ns()) + '.service'
    dummy = folder / 'dummy.py'
    dummy.write_text(DUMMY)
    basis = continuation.service_definition({'service_environment': {}}, 'offline-smoke')
    definition = '\n'.join(
        f'ExecStart=/usr/bin/python3 {dummy} {folder}' if line.startswith('ExecStart=') else line
        for line in basis.splitlines()
    ) + '\n'
    (folder / 'unit-basis.service').write_text(definition)
    cfg = configparser.ConfigParser()
    cfg.optionxform = str
    cfg.read_string(definition)
    service = cfg['Service']
    properties = ['StartLimitIntervalSec', 'Restart', 'RestartSec', 'KillMode', 'Type', 'WorkingDirectory',
                  'TimeoutStopSec', 'UnsetEnvironment']
    values = {key: cfg['Unit'][key] if key in cfg['Unit'] else service[key] for key in properties}
    expected = {'Restart': 'on-failure', 'RestartUSec': '1min', 'StartLimitIntervalUSec': '0', 'KillMode': 'mixed'}
    def manager():
        fields = [*expected, 'ActiveState', 'SubState', 'Result', 'NRestarts', 'ExecMainStatus', 'InvocationID']
        output = execute('systemctl', '--user', 'show', unit, *(f'--property={key}' for key in fields))
        return dict(line.split('=', 1) for line in output.splitlines())
    try:
        execute('systemd-run', '--user', f'--unit={unit}', f'--description={cfg["Unit"]["Description"]}',
                *(f'--property={key}={value}' for key, value in values.items()),
                '/usr/bin/python3', str(dummy), str(folder))
        deadline = time.monotonic() + 80
        first = last = {}
        while time.monotonic() < deadline:
            state = manager()
            if state.get('SubState') in ('auto-restart', 'auto-restart-queued'):
                first = state
            if (folder / 'success').is_file() and state.get('ActiveState') == 'inactive':
                last = state
                break
            time.sleep(.25)
        rows = [json.loads(line) for line in (folder / 'attempts.jsonl').read_text().splitlines()]
        assert [row['exit'] for row in rows] == [75, 0] and len({row['invocation_id'] for row in rows}) == 2
        elapsed = rows[1]['monotonic'] - rows[0]['monotonic']
        assert 59.9 <= elapsed <= 70 and (folder / 'success').read_text().strip() == '2'
        assert all(first.get(key) == value for key, value in expected.items()), first
        assert first['Result'] == 'exit-code' and first['ExecMainStatus'] == '75', first
        assert last['Result'] == 'success' and last['ExecMainStatus'] == '0', last
        journal = execute('journalctl', '--user', f'--unit={unit}', '--no-pager', '--output=short-iso-precise')
        (folder / 'manager.log').write_text(journal)
        assert journal.count(': Started ') == 2 and 'restart counter is at 1' in journal, journal
        result = {'unit': unit, 'manager_after_failure': first, 'manager_after_success': last, 'invocations': rows,
                  'seconds_between_invocations': round(elapsed, 3), 'provider_calls': 0}
        print(json.dumps(result, indent=2), flush=True)
        (folder / 'result.json').write_text(json.dumps(result, indent=2) + '\n')
    finally:
        execute('systemctl', '--user', 'stop', unit, check=False)
        execute('systemctl', '--user', 'reset-failed', unit, check=False)
        state = execute('systemctl', '--user', 'show', unit, '-p', 'ActiveState', '-p', 'LoadState', check=False)
        (folder / 'cleanup.txt').write_text(state)


if __name__ == '__main__':
    main()
