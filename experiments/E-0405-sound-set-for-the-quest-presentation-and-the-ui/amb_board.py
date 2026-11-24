# E-0405 round 3: writes amb-board.html, a small listening board for the ambience set (not the whole set): every weather take,
# and both takes of a spread of LOCATIONs, the thinnest matches among them. The loops are embedded as Opus 32 kb/s previews
# (the files in picked/amb are Vorbis q5) so the page stays under 15 MB. Run after amb_build.py: python3 amb_board.py
import base64, html, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import board  # noqa: E402  (its page template and style)

PICKED = '/home/irvan/airaider-assets/sound/picked/'
FF = '/home/irvan/.local/bin/ffmpeg'
LIMIT = 15 * 1024 * 1024

# (dir, why it is on the board)
SHOW = [
    ('wilderness/greenskins', 'woods plus a camp'),
    ('wilderness/skeletons', 'eerie woods'),
    ('wilderness/constructs', 'a sunken engine bog: a designed drone'),
    ('mountains-frozen-north/demons', 'thin: a volcano'),
    ('caves-undercity/vampires', 'thin: a cellar dungeon from a modern room tone'),
    ('caves-undercity/inquisitors', 'thin: a dungeon from a room tone with a light hum'),
    ('waterside/mermen', 'a sea grotto'),
    ('wastes/slimes', 'thin: tar pits from bubbling dry ice'),
    ('ruins/eldritch', 'a designed alien ruin'),
    ('settlement/soldiers', 'thin: a tavern from a modern pub crowd'),
    ('settlement/spirits', 'thin: a festival with no festival sounds'),
    ('stronghold/vampires', 'a dark castle'),
    ('sanctum/plants', 'a glasshouse'),
    ('otherworld/bandits', 'thin: a fey market from a Nigerian crowd'),
]

def opus_b64(path):
    r = subprocess.run([FF, '-v', 'error', '-i', path, '-c:a', 'libopus', '-b:a', '32k', '-ac', '2', '-f', 'ogg', '-'],
                       capture_output=True, check=True)
    return base64.b64encode(r.stdout).decode('ascii')

def src(s):
    return f'Sonniss {s["year"]}: {s["pack"]} / {s["file"]}'

def main():
    amb = json.load(open(os.path.join(HERE, 'ambience.json')))
    locs = {l['dir']: l for l in json.load(open('/home/irvan/airaider-fix/v5/src/engine/data/locations.json'))['locations']}
    data, parts = {}, []

    def row(key, title, use, takes):
        btns, srcs = [], []
        for t in takes:
            fid = t['file']
            if fid not in data:
                data[fid] = opus_b64(PICKED + fid)
            btns.append(f'<button class="play" data-file="{html.escape(fid)}" data-loop="1" data-p="1,1" data-v="0.7,0.7" '
                        f'aria-label="Play {html.escape(title)} take {t["n"]}"><span class="tri" aria-hidden="true"></span>'
                        f'<span class="tn">{t["n"]}</span><span class="tl">{round(t["seconds"])} s loop</span></button>')
            extra = f' · bed <code>{t["bed"]}</code>' if t.get('bed') else (f' · kept from round 1 ({t["kept"]})' if t.get('kept') else '')
            srcs.append(f'<li><span class="tn">{t["n"]}</span> {html.escape(src(t["source"]))}{extra}</li>')
        parts.append(f'<div class="row amb"><div class="head"><code class="ev">{html.escape(key)}</code>'
                     f'<span class="use">{html.escape(use)}</span></div>'
                     f'<div class="ctl">{"".join(btns)}<label class="looptog"><input type="checkbox" class="loopbox" checked> loop</label>'
                     f'<span class="last" aria-live="polite"></span></div><ul class="src">{"".join(srcs)}</ul></div>')

    parts.append('<section id="weather"><h2>Weather <span class="count">10 kinds · 2 takes each</span></h2>'
                 '<p class="blurb">Each plays as its own layer over the place. Start a place below, then a weather here, to hear them together.</p><div class="rows">')
    for kind, takes in amb['weather'].items():
        row(kind, kind, f'weather layer: {kind}', takes)
    parts.append('</div></section>')
    parts.append(f'<section id="places"><h2>Places <span class="count">{len(SHOW)} of 230 LOCATIONs · 2 takes each</span></h2>'
                 '<p class="blurb">A spread over the 10 location types, the thinnest matches among them.</p><div class="rows">')
    for d, why in SHOW:
        l = locs[d]
        row(d, d, f'{l["name"]} ({l["type"]}): {why}', amb['locations'][d])
    parts.append('</div></section>')

    nav = '<a href="#weather">Weather</a><a href="#places">Places</a>'
    page = board.TEMPLATE.replace('<title>Quest Sound Board</title>', '<title>Quest Ambience Board</title>') \
        .replace('<h1>Quest Sound Board</h1>', '<h1>Quest Ambience Board</h1>') \
        .replace('%EVENTS% events · %TOTAL% files · Kenney CC0 and Sonniss GDC 2015-2026',
                 f'{len(data)} loops of 480 · Sonniss GDC 2015-2026 · previews at 32 kb/s') \
        .replace('%NAV%', nav).replace('%BODY%', '\n'.join(parts)).replace('%DATA%', json.dumps(data))
    page = re.sub(r'<p class="intro">.*?</p>', '<p class="intro">Each button starts a seamless loop and stops it on the next press. '
                  'Rows play independently, so a place and a weather can run together, as in the game. These are compressed previews '
                  '(Opus 32 kb/s); the set itself is Vorbis q5.</p>', page, count=1, flags=re.S)
    out = os.path.join(HERE, 'amb-board.html')
    open(out, 'w').write(page)
    size = os.path.getsize(out)
    print(f'amb-board.html {size / 1024 / 1024:.2f} MB, {len(data)} loops')
    assert size < LIMIT

if __name__ == '__main__':
    main()
