"""Build three independent 20-second Page players from the credited releases."""
import base64
import json
import subprocess
from pathlib import Path

here = Path(__file__).resolve().parent
raw = here / 'raw'
tracks = [('encounter.wav', 'JRPG Battle Theme', 0),
          ('atheria.mp3', 'The Battle of Atheria', 0),
          ('showdown.mp3', 'Showdown of Misdeeds', 0)]
for filename, title, offset in tracks:
    key = Path(filename).stem
    base = ['ffmpeg', '-v', 'info', '-nostats', '-y', '-ss', str(offset), '-t', '20', '-i', str(raw / filename)]
    filters = 'afade=t=in:d=0.015,afade=t=out:st=19.8:d=0.2,loudnorm=I=-14:TP=-2:LRA=7'
    first = subprocess.run(base + ['-af', filters + ':print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True, check=True).stderr
    m = json.loads(first[first.rindex('{'):first.rindex('}') + 1])
    filters += (f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
                f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    out = raw / (key + '.opus')
    subprocess.run(base + ['-af', filters, '-ar', '48000', '-ac', '2', '-c:a', 'libopus', '-b:a', '72k',
                           '-vbr', 'off', str(out)], capture_output=True, check=True)
    html = (here / 'player.html').read_text().replace('CLIP', key).replace('TITLE', title)
    html = html.replace('AUDIO_BYTES', base64.b64encode(out.read_bytes()).decode())
    assert len(html.encode()) < 256 * 1024
    (raw / (key + '.html')).write_text(html)
