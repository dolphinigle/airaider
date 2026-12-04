"""Build the local offline listening page from the two synchronized buses."""
import base64
import json
from pathlib import Path
import webbrowser

HERE = Path(__file__).resolve().parent

def build(audios, destination, start_bar=16):
    tracks = [base64.b64encode(p.read_bytes()).decode('ascii') for p in audios]
    html = (HERE / 'player.html').read_text().replace('__RECORDINGS__', json.dumps(tracks)).replace('__START_BAR__', str(start_bar))
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(html)
    return destination

if __name__ == '__main__':
    page = build([HERE / 'samples' / f'{name}.ogg' for name in ('melody','combat')], HERE/'raw'/'listen.html')
    webbrowser.open(page.as_uri())
