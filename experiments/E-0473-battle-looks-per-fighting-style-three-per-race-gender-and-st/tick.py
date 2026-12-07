"""E-0473's hourly tick: keep the battle-look queue drawing on the Codex subscription until every look is installed or held twice.

Each run: publish newly installed looks (commit installed.json to main and push), then
- do nothing while the producer (airaider-e0473) runs, or while a usage-limit pause waits for the reset its refusal named;
- stop on any other pause (it needs a person: see raw/tick.log);
- launch the queue (launch.sh) while first attempts remain;
- once they are done, retry every held look once from scratch (its first attempt archived as <look>.attempt1) and launch again;
- when nothing is left, disable the timer.
The timer: systemctl --user {status,stop,disable} airaider-e0473-tick.timer.
"""
from datetime import datetime, timedelta
import json
from pathlib import Path
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOLS = REPO / 'v6/tools/merc-looks'
RUN = next((REPO / 'experiments').glob('E-0450-*')) / 'raw/draws'
LOG = HERE / 'raw/tick.log'
RESET = re.compile(r'try again at (\w{3}) (\d+)\w*, (\d{4}) (\d+):(\d+) ([AP]M)')


def log(text):
    LOG.parent.mkdir(exist_ok=True)
    with LOG.open('a') as out:
        out.write(f'{datetime.now():%Y-%m-%d %H:%M:%S} {text}\n')


def sh(*args, check=True, cwd=REPO):
    return subprocess.run(args, cwd=cwd, check=check, capture_output=True, text=True)


def looks():
    return json.loads((TOOLS / 'looks.json').read_text())


def result(key):
    path = RUN / key / 'result.json'
    return json.loads(path.read_text()) if path.exists() else None


def publish():
    path = 'v6/tools/merc-looks/installed.json'
    if not sh('git', 'status', '--porcelain', '--', path).stdout.strip():
        return
    mine = json.loads((REPO / path).read_text())
    head = json.loads(sh('git', 'show', f'HEAD:{path}').stdout)
    fresh = [k for k in mine if k not in head and looks().get(k, {}).get('styleLook')]
    if not fresh:
        return
    sh('git', 'commit', '-m', f'exp: E-0473 {len(fresh)} more battle looks per fighting style installed (D-1103 point 1206)\n\n'
       'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>', '--', path)
    for _ in range(3):
        if sh('git', 'pull', '--rebase', '--autostash', check=False).returncode == 0 and sh('git', 'push', check=False).returncode == 0:
            log(f'published {len(fresh)} looks')
            return
    log('publish: push failed; the commit waits in folder 2')


def limit_reset():
    """The reset time the newest usage-limit refusal named, or None."""
    newest = None
    for part in [*RUN.glob('*/*/*-worker.log'), *RUN.glob('*/*/*-worker.txt')]:
        if part.parent.name.endswith('.attempt1'):
            continue
        match = RESET.search(part.read_text(errors='ignore'))
        if match and (newest is None or part.stat().st_mtime > newest[0]):
            newest = (part.stat().st_mtime, match)
    if not newest:
        return None
    mon, day, year, hour, minute, half = newest[1].groups()
    stamp = datetime.strptime(f'{mon} {day} {year} {hour}:{minute} {half}', '%b %d %Y %I:%M %p')
    return stamp + timedelta(minutes=5)


def main():
    publish()
    if sh('systemctl', '--user', 'is-active', 'airaider-e0473', check=False).stdout.strip() in ('active', 'activating'):
        return 0
    pause = RUN / 'pause'
    if pause.exists():
        reason = pause.read_text()
        if 'provider usage' not in reason:
            log(f'held: another pause needs a person: {reason.strip()}')
            return 0
        reset = limit_reset()
        if reset and datetime.now() < reset:
            return 0
    rows = looks()
    ours = [k for k, v in rows.items() if v.get('styleLook')]
    installed = json.loads((TOOLS / 'installed.json').read_text())
    pending = [k for k in ours if k not in installed and (result(k) is None or result(k).get('returncode') == 75)]
    if not pending:
        held = [k for k in ours if k not in installed and not (RUN / f'{k}.attempt1').exists()]
        if not held:
            log('done: every look installed or held twice; disabling the timer')
            sh('systemctl', '--user', 'disable', '--now', 'airaider-e0473-tick.timer', check=False)
            return 0
        for key in held:
            (RUN / key).rename(RUN / f'{key}.attempt1')
        log(f'retrying {len(held)} held looks once from scratch')
    out = sh(str(HERE / 'launch.sh'), check=False)
    log(f'launch: {out.stdout.strip()} {out.stderr.strip()}'.strip())
    return 0


if __name__ == '__main__':
    sys.exit(main())
