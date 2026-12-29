"""data.json + dispositions.json + page.html -> raw/page/index.html"""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; J = lambda f: json.dumps(json.loads((H/f).read_text()), ensure_ascii=False).replace('</', '<\\/')
L = lambda f: json.dumps([l.split('|') for l in (H/f).read_text().splitlines() if l[:1] != '#'], ensure_ascii=False)
(H/'raw/page').mkdir(parents=True, exist_ok=True)
(H/'raw/page/index.html').write_text((H/'page.html').read_text().replace('/*DATA*/', J('data.json')).replace('/*DISP*/', J('dispositions.json')).replace('/*PAIRS*/', L('pairs.txt')).replace('/*CHECK*/', L('thrall-check.txt')))
