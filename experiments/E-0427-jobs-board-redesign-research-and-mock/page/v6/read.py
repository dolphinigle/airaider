#!/usr/bin/env python3
"""E-0427 v6: a Haiku read of the rendered mock's crops (vision on a cheap model only, D-1103 point 807). usage: read.py <dir with c-*.png>"""
import base64, json, os, subprocess, sys, tempfile
D = sys.argv[1]
Q = ('This is a crop of a mock game screen (a jobs board in a base-building game), shown at full size. Each card has a cartoon room picture as its background under a dark wash, with white text and small portraits on top. You have never seen the game. Answer plainly in under 170 words: '
     '(1) list every piece of text or number that is hard to read against its background, cut off, or overlapping something; (2) can you still tell what room each background picture shows, or is the wash too dark; '
     '(3) for one card, say what each number on it seems to mean; (4) does the board look good and easy to scan, or crowded? Name the weakest spot.')
cost = 0
for n in sys.argv[2:]:
    b = open(os.path.join(D, n), 'rb').read()
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': base64.b64encode(b).decode()}}, {'type': 'text', 'text': Q}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You review game UI screenshots and answer plainly.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    cost += res.get('total_cost_usd', 0); print('==', n, '\n' + res['result'], '\n')
print('haiku $', round(cost, 4))
