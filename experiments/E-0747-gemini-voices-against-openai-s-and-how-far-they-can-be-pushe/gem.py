"""Gemini 3.8 Flash TTS: make a voice from a description, say one line. The key: GEMINI_API_KEY in /mnt/work/airaider/.env, never printed."""
import base64, json, re, urllib.request, urllib.error, time, pathlib
KEY = re.search(r'^GEMINI_API_KEY=(.*)$', open('/mnt/work/airaider/.env').read(), re.M)[1].strip()
B = 'https://generativelanguage.googleapis.com/v1beta/'; MODEL = 'gemini-3.8-flash-tts'
H = pathlib.Path(__file__).resolve().parent; PRICE = (0.5, 9.0)  # $ per 1M text in, audio out, up to 2026-12-31
def call(path, body=None, method=None, tries=5):
    for n in range(tries):
        r = urllib.request.Request(B+path, data=json.dumps(body).encode() if body is not None else None, method=method or ('POST' if body is not None else 'GET'), headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
        try: return json.load(urllib.request.urlopen(r, timeout=90))
        except urllib.error.HTTPError as e:
            m = e.read().decode()[:600].replace(KEY, '***')
            if e.code in (429, 500, 503) and n < tries-1: time.sleep(4*2**n); continue
            raise RuntimeError(f'{e.code} {m}')
def design(name, gender, text, tries=5):
    return call('voices', tries=tries, body=dict(store=True, voice=dict(model=MODEL, type='prompted', display_name=name, gender=gender, language_code='en-US', prompted=dict(input=text))))
def say(voice, text, style=''):
    c = dict(type='text', text=text)
    if style: c['annotations'] = [dict(type='speech_metadata', style=style)]
    return call('interactions', dict(model=MODEL, input=[dict(type='user_input', content=[c])], response_format=dict(type='audio'), generation_config=dict(speech_config=[dict(voice=voice)])))
def wav(r):
    return base64.b64decode([c['data'] for s in r['steps'] for c in s.get('content', []) if c.get('type') == 'audio'][-1])
