#!/usr/bin/env python3
"""E-0791: Haiku looks at one picture. look.py <picture> "<question>" """
import sys, json, base64, subprocess, io
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); im.thumbnail((1568, 1568)); b = io.BytesIO(); im.save(b, 'JPEG', quality=92)
msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b.getvalue()).decode()}}, {'type': 'text', 'text': sys.argv[2]}]}}
out = subprocess.run(['claude', '-p', '--model', 'claude-haiku-5-5', '--no-session-persistence', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd='/tmp', timeout=150).stdout
for line in out.splitlines():
    one = json.loads(line)
    if one.get('type') == 'result': print(one.get('result'))
