"""Draw the two cold-read splash prompts once through the subscription image tool."""
from concurrent.futures import ThreadPoolExecutor
import fcntl
import json
from pathlib import Path
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/vignette-pilot-v1').resolve(strict=True)
NODE_BIN = Path.home() / '.nvm/versions/node/v22.15.0/bin'
CASES = {
    'forge': ('catkin-man/thrall-smithing-3', 'a4cb523b082f3484564d7c876ecb820c16d70f6f6639f582119e46ecffae1862'),
    'fencing': ('catkin-man/two-handed-graceful-6', 'ce245eec2ac48d3f80be37ad07e1e4281066cc5cb7bb04224cd784ff4ab984a7'),
}
sys.path.insert(0, str(next((REPO / 'experiments').glob('E-0488-*'))))

import trial

producer = trial.producer
INPUTS = ('spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png')


def draw(case, row, operator, plan_hash):
    work = RUN / case
    if trial.hashes(work, INPUTS) != row['input_sha256']:
        raise ValueError(f'{case}: prepared inputs changed before drawing')
    trial.once(work / 'splash-request.json', {
        'at': trial.timestamp(), 'model': 'gpt-6.2-sol', 'role': 'splash',
        'transparent_background': True, 'references': [], 'plan_sha256': plan_hash,
        'prompt_sha256': row['input_sha256']['splash-prompt.txt'],
    })
    code, _ = producer.run_phase(work, 'draw', [
        'bash', '-c', operator, trial.OPERATOR, work, 'splash',
    ])
    found = [name for name in ('splash.png', 'splash.candidate.png', 'splash.attempt', 'splash.limit', 'splash.hold',
                              'splash-worker.txt', 'splash-worker.log', 'draw.log') if (work / name).is_file()]
    trial.once(work / 'splash-outcome.json', {
        'at': trial.timestamp(), 'returncode': code, 'sha256': trial.hashes(work, found),
    })
    if trial.hashes(work, INPUTS) != row['input_sha256'] or (work / 'sheet.png').exists():
        raise ValueError(f'{case}: preparation changed or an unexpected image appeared')
    print(case, code, flush=True)
    return code


def main():
    if 'status: running' not in (HERE / 'README.md').read_text():
        raise ValueError('The experiment must record the live call budget first')
    if subprocess.check_output([NODE_BIN / 'node', '--version'], text=True).split('.')[0] != 'v22':
        raise ValueError('Expected the known Node 22 subscription worker')
    if not (NODE_BIN / 'codex').is_file() or not shutil.which('rg'):
        raise ValueError('Codex and ripgrep are required for the retained role receipt')
    producer.ENV.update(CODEX_BIN=str(NODE_BIN / 'codex'), PATH=f'{NODE_BIN}:{producer.ENV["PATH"]}')
    with (RUN / 'launch.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        items = {}
        for case, (key, sha) in CASES.items():
            work = RUN / case
            names = trial.hashes(work, INPUTS)
            if names['splash-prompt.txt'] != sha or trial.read(work / 'concept.json')['id'] != key:
                raise ValueError(f'{case}: only the exact cold-read source can run')
            if any((work / name).exists() for name in ('splash-request.json', 'splash.png', 'splash.candidate.png',
                                                       'splash.attempt', 'splash.limit', 'sheet.png')):
                raise ValueError(f'{case}: preserve the prior attempt')
            items[case] = {'look': key, 'input_sha256': names,
                           'words': len((work / 'splash-prompt.txt').read_text().split())}
        operator = trial.OPERATOR.read_text()
        (RUN / 'role-worker.sh').write_text(operator)
        trial.once(RUN / 'plan.json', {
            'at': trial.timestamp(), 'maximum_image_requests': 2, 'maximum_combined_reads': 2,
            'runner': 'gpt-6.2-sol', 'role': 'splash', 'operator_sha256': trial.digest(RUN / 'role-worker.sh'),
            'cases': items,
        })
        plan_hash = trial.digest(RUN / 'plan.json')
        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = {case: pool.submit(draw, case, row, operator, plan_hash) for case, row in items.items()}
            status = {case: future.result() for case, future in outcomes.items()}
        trial.once(RUN / 'draw-finished.json', {'at': trial.timestamp(), 'returncodes': status, 'plan_sha256': plan_hash})
        print(json.dumps(status), flush=True)
        return 0 if all(code == 0 for code in status.values()) else 65


if __name__ == '__main__':
    raise SystemExit(main())
