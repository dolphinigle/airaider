"""Read the weekly Codex subscription meter through the local app-server."""

from datetime import datetime, timezone
import json
import os
import selectors
import signal
import subprocess
from time import monotonic

WEEK_MINUTES = 7 * 24 * 60
STARTUP_TIMEOUT = 120
READ_TIMEOUT = 35


class QuotaError(ValueError):
    state = 'weekly meter unavailable'


class QuotaUnavailable(QuotaError):
    """The meter response was absent or invalid."""


class QuotaExhausted(QuotaError):
    state = 'weekly allowance exhausted'


class QuotaWindowChanged(QuotaError):
    state = 'weekly window changed'


class QuotaUsageBlocked(QuotaError):
    state = 'ordinary subscription usage blocked'


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def weekly_meter(result):
    try:
        snapshot = result['rateLimits']
        window = next(row for row in (snapshot['primary'], snapshot['secondary'])
                      if row and row['windowDurationMins'] == WEEK_MINUTES)
        used, reset = window['usedPercent'], window['resetsAt']
        allowed = result.get('ordinaryUsageAllowed')
        if (type(used) not in (int, float) or not 0 <= used <= 100 or type(reset) is not int
                or (allowed is not None and type(allowed) is not bool)
                or snapshot['limitId'] != 'codex' or not isinstance(snapshot['planType'], str)):
            raise ValueError('Unexpected weekly meter fields')
    except (KeyError, TypeError, ValueError, StopIteration) as error:
        raise QuotaUnavailable('App-server returned no valid 10,080-minute Codex meter') from error
    return {'observed_at': timestamp(), 'limit_id': snapshot['limitId'], 'plan_type': snapshot['planType'],
            'used_percent': used, 'window_minutes': WEEK_MINUTES, 'resets_at': reset,
            'ordinary_usage_allowed': allowed}


def read_quota(env, startup_timeout=STARTUP_TIMEOUT, read_timeout=READ_TIMEOUT):
    binary = env.get('CODEX_BIN', 'codex')
    command = [binary, '-c', 'forced_login_method="chatgpt"', 'app-server', '--listen', 'stdio://']
    started = monotonic()
    with (subprocess.Popen(command, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL, start_new_session=True) as app,
          selectors.DefaultSelector() as selector):
        selector.register(app.stdout, selectors.EVENT_READ)
        buffer = bytearray()

        def send(message):
            app.stdin.write((json.dumps(message) + '\n').encode())
            app.stdin.flush()

        def receive(request, timeout, stage):
            deadline = monotonic() + timeout
            while monotonic() < deadline:
                while (newline := buffer.find(b'\n')) >= 0:
                    raw = bytes(buffer[:newline])
                    del buffer[:newline + 1]
                    try:
                        message = json.loads(raw)
                    except (ValueError, UnicodeDecodeError):
                        continue
                    if not isinstance(message, dict) or message.get('id') != request:
                        continue
                    if not isinstance(message.get('result'), dict):
                        raise QuotaUnavailable(f'App-server rejected {stage}')
                    return message['result']
                if not selector.select(max(0, deadline - monotonic())):
                    break
                block = os.read(app.stdout.fileno(), 65536)
                if not block:
                    raise QuotaUnavailable(f'App-server closed before {stage}')
                buffer.extend(block)
                if len(buffer) > 1024 * 1024:
                    raise QuotaUnavailable(f'App-server sent an oversized {stage} frame')
            raise QuotaUnavailable(f'App-server timed out during {stage} after {timeout:g}s')

        try:
            send({'id': 0, 'method': 'initialize', 'params': {'clientInfo': {
                'name': 'airaider-merc-quota', 'version': '2.0'}}})
            receive(0, startup_timeout, 'initialize')
            initialized = monotonic()
            send({'method': 'initialized'})
            send({'id': 1, 'method': 'account/rateLimits/read'})
            result = receive(1, read_timeout, 'account/rateLimits/read')
            return {**weekly_meter(result), 'initialize_seconds': round(initialized - started, 3),
                    'meter_seconds': round(monotonic() - initialized, 3)}
        finally:
            try:
                os.killpg(app.pid, signal.SIGTERM)
                app.wait(timeout=2)
            except ProcessLookupError:
                pass
            except subprocess.TimeoutExpired:
                os.killpg(app.pid, signal.SIGKILL)


def account_window(observed, expected):
    used = observed.get('used_percent')
    if (observed.get('window_minutes') != WEEK_MINUTES or type(observed.get('resets_at')) is not int
            or type(used) not in (int, float) or not 0 <= used <= 100):
        raise QuotaUnavailable(observed.get('error', 'No valid weekly subscription meter was observed'))
    if observed['resets_at'] != expected:
        raise QuotaWindowChanged('The weekly subscription reset differs from the captured reset')
    if used == 100:
        raise QuotaExhausted('The weekly subscription meter reports 100% used')
    if observed.get('ordinary_usage_allowed') is False:
        raise QuotaUsageBlocked('The meter reports that ordinary subscription usage is unavailable')
