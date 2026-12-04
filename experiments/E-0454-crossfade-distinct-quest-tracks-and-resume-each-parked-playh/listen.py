"""Build the local offline listening page from the two credited excerpts."""
import base64
import json
from pathlib import Path
import webbrowser

HERE = Path(__file__).resolve().parent

def build(audios, destination):
    tracks = [base64.b64encode(p.read_bytes()).decode('ascii') for p in audios]
    html = (HERE / 'player.html').read_text().replace('__RECORDINGS__', json.dumps(tracks))
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(html)
    return destination

if __name__ == '__main__':
    page = build([next(HERE.parent.glob('E-0452-*')) / 'samples' / f'{name}.ogg' for name in ('exploration','battle')], HERE/'raw'/'listen.html')
    webbrowser.open(page.as_uri())
