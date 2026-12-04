"""Record exact prepared prompt checks for one active E-0450 invocation."""
import argparse
import hashlib
import re
import subprocess
from time import sleep

import production as prod

UNIT = 'airaider-e0450-production.service'


def unit_invocation():
    process = subprocess.run(['systemctl', '--user', 'show', UNIT, '-p', 'InvocationID', '--value'],
                             capture_output=True, text=True, check=True)
    return process.stdout.strip()


def inspect(path, ink):
    content = path.read_bytes()
    text = content.decode()
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    return {'words': len(text.split()), 'sha256': hashlib.sha256(content).hexdigest(),
            'ink_before_background': len(lines) >= 2 and lines[-2] == ink
                                      and lines[-1].startswith('Background:')
                                      and lines.count(ink) == 1}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('invocation')
    args = parser.parse_args()
    if not re.fullmatch('[0-9a-f]{32}', args.invocation) or unit_invocation() != args.invocation:
        parser.error('Supply the active E-0450 production invocation')
    active = prod.read(prod.RUN / 'active-cohort.json')
    fresh = {key for key, data in prod.read(prod.TOOLS / 'looks.json').items() if not data['legacyKey']}
    if not set(active['selected']) <= fresh:
        parser.error('The selected keys do not belong to E-0450')
    task = prod.REPO / 'v5/src/unitart/prompts.ts'
    ink = task.read_text().split("const INK = '", 1)[1].split("';", 1)[0]
    previous = None
    while unit_invocation() == args.invocation:
        checks = {}
        for key in active['selected']:
            path = prod.RUN / key
            observations = {}
            for part in ('splash', 'sheet'):
                prompt = path / f'{part}-prompt.txt'
                if prompt.is_file():
                    observations[part] = inspect(prompt, ink)
            if observations:
                checks[key] = observations
        if checks != previous:
            issues = sum(not row['ink_before_background'] for roles in checks.values() for row in roles.values())
            prod.marker(prod.RUN.parent / 'prompt-watch-snapshot.json',
                        {'production_invocation': args.invocation, 'looks': checks, 'ink_issues': issues})
            print(f'{len(checks)} prepared looks, {issues} ink/background checks flagged.', flush=True)
            previous = checks
        sleep(60)


if __name__ == '__main__':
    main()
