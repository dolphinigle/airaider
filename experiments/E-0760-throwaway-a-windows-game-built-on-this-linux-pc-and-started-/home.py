#!/usr/bin/env python3
"""THROWAWAY (E-0760): the home server of the test. Gives out only the newest build and the starter, takes one small report.
usage: home.py ADDRESS PORT"""
import hashlib, json, os, sys, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'raw')
BUILD = os.path.join(RAW, 'windows'); STARTER = os.path.join(RAW, 'starter', 'FortMisfitsStarter.exe')
files = {}
for d, _, names in os.walk(BUILD):
    for n in names:
        p = os.path.join(d, n); r = os.path.relpath(p, BUILD)
        files[r] = (hashlib.sha256(open(p, 'rb').read()).hexdigest(), os.path.getsize(p))
LIST = '\n'.join([time.strftime('test %Y-%m-%d %H:%M')] + [f'{s} {z} {r}' for r, (s, z) in sorted(files.items())])
PAGE = '<!doctype html><meta charset=utf-8><title>Fort Misfits test</title><body style="font:20px sans-serif;margin:3em"><h1>Fort Misfits: test</h1><p><a href="/FortMisfitsStarter.exe">Download the starter</a>, then open it.</p>'

class H(BaseHTTPRequestHandler):
    def out(self, body, kind='text/plain; charset=utf-8', code=200):
        b = body.encode(); self.send_response(code); self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def file(self, p):
        self.send_response(200); self.send_header('Content-Type', 'application/octet-stream')
        self.send_header('Content-Length', str(os.path.getsize(p))); self.end_headers()
        with open(p, 'rb') as f:
            while b := f.read(1 << 20): self.wfile.write(b)
    def do_GET(self):
        p = urllib.parse.unquote(self.path)
        if p == '/': self.out(PAGE, 'text/html; charset=utf-8')
        elif p == '/list': self.out(LIST)
        elif p == '/hello': self.out('reached, it is ' + time.strftime('%H:%M:%S') + ' there')
        elif p == '/FortMisfitsStarter.exe': self.file(STARTER)
        elif p.startswith('/file/') and p[6:] in files: self.file(os.path.join(BUILD, p[6:]))
        else: self.out('nothing here', code=404)
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        if self.path != '/report' or n > 4000: return self.out('no', code=400)
        try: d = json.loads(self.rfile.read(n))
        except ValueError: return self.out('no', code=400)
        with open(os.path.join(RAW, 'reports.jsonl'), 'a') as f: f.write(json.dumps({'at': time.strftime('%F %T'), 'from': self.client_address[0], **d}) + '\n')
        self.out('thanks')
    def log_message(self, f, *a): print(time.strftime('%T'), self.client_address[0], f % a, flush=True)

print(len(files), 'files,', sum(z for _, z in files.values()) >> 20, 'MB', flush=True)
ThreadingHTTPServer((sys.argv[1], int(sys.argv[2])), H).serve_forever()
