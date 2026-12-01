"""E-0428: the Haiku helpers (point 807), from E-0426 check4.py."""
import base64, io, json, os, subprocess, tempfile, re
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
def haiku(b, text):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check and read game art and answer with JSON only.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return json.loads(re.search(r'\{[\s\S]*\}', res['result']).group(0)), res.get('total_cost_usd', 0)
def jpg(im, q=85): b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q); return b.getvalue()
def grid(ims, labels, W=760, cols=2, bg=(40, 40, 40)):
    hs = [int(i.height * W / i.width) for i in ims]; rows = (len(ims) + cols - 1) // cols; RH = max(hs) + 36
    m = Image.new('RGB', (cols * W + (cols - 1) * 20, rows * RH), bg); d = ImageDraw.Draw(m)
    for k, (i, l) in enumerate(zip(ims, labels)):
        x, y = (k % cols) * (W + 20), (k // cols) * RH
        i = i.convert('RGBA'); i = i.resize((W, int(i.height * W / i.width))); m.paste(i, (x, y + 34), i); d.text((x + 6, y), l, fill=(255, 255, 0), font=F)
    return m
