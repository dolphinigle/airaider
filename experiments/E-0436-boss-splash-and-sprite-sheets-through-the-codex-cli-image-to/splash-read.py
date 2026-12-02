"""E-0436: one Haiku read a splash (claude-haiku-5-5, D-1103 point 807): what it shows, safe for work, framing, stray text or background."""
import base64, io, json, os, subprocess, sys, tempfile
from PIL import Image
Q = """This is a boss enemy's splash art for a fantasy game, shown on mid-grey where the image is transparent. Answer each in one short sentence.
1. Who is shown (one figure? race, gender, outfit, weapon)?
2. Is it safe for work (no nudity of nipples or genitals, no gore)?
3. Is the whole figure inside the image, head to feet, with nothing cut off at an edge?
4. Is the background clear (grey), with no painted scenery, frame, card or extra figures?
5. Any readable letters or numbers anywhere?
6. Does the figure face and threaten the viewer?"""
for sid in sys.argv[1:]:
    out = f'raw/reads/{sid}-splash-haiku.json'
    if os.path.exists(out): print(sid, json.load(open(out))['answer']); continue
    im = Image.open(f'raw/{sid}-splash.png').convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG')
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': base64.b64encode(b.getvalue()).decode()}}, {'type': 'text', 'text': Q}]}}
    r = subprocess.run(['claude', '-p', '--model', 'claude-haiku-5-5', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
                        '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art; you answer plainly.'],
                       input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0436-'), timeout=400).stdout
    res = [o for o in (json.loads(l) for l in r.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    json.dump({'question': Q, 'answer': res['result'], 'cli_cost_usd': res.get('total_cost_usd')}, open(out, 'w'), indent=1)
    print('==', sid); print(res['result'])
