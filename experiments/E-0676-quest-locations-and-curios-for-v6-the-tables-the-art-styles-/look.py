#!/usr/bin/env python3
"""E-0676: Haiku looks (never Claude itself, D-1103 point 807). look.py 'question' picture .. : one answer a picture, four at a time"""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
def ask(q, f):
    d = os.path.dirname(os.path.abspath(f)); o = subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'haiku', '--tools', 'Read', '--allowedTools', 'Read', '--no-session-persistence', '--setting-sources', '', '--add-dir', d], input=f'{q}\nThe picture, read it: {os.path.abspath(f)}', capture_output=True, text=True, timeout=170, cwd=d); return o.stdout.strip()
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        for f, a in zip(sys.argv[2:], ex.map(lambda f: ask(sys.argv[1], f), sys.argv[2:])): print('##', os.path.basename(f), '\n' + a, '\n')
