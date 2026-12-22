# E-0607 (pt 1918): the Quest concept art page, a new artifact. Its shell (head, CSS, tabs, gallery, lightbox) is E-0602's
# Base screen concept art page without the demos; the rounds come from raw/page/rounds.json:
#   [{"id": "round-1", "name": "...", "pics": [{"f": "Q1", "t": "...", "q": "..."}], "brief": [...], "ask": [...]}]
# Pictures: raw/page/img/<round id>/<f>.jpg (made by hand from raw/pics). Writes raw/page/index.html.
# Usage: python3 page.py
import os, json
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')).read()
rounds = json.load(open(f'{here}/raw/page/rounds.json'))

head = src[:src.index('<script>\n{\nconst ROUND1')]
head = head.replace('<title>Base screen concept art</title>', '<title>Quest concept art</title>')
i = head.index('<meta name="claude:search"'); j = head.index('>', i) + 1
head = head[:i] + ('<meta name="claude:search" content="A gallery of painted concept art for a fantasy mercenary game\'s quests: '
                   'a squad at a curio check and in a battle, side-on, with the particle effects painted in. Each round is a tab; '
                   'click a painting to see it full size. Like a game art review board.">') + head[j:]
i = head.index('<h1>'); j = head.index('</p>', i) + 4
head = head[:i] + ('<h1>Quests · concept art</h1>\n  <p class="sub">What a quest could look like in the finished game: the squad at a curio check '
                   'and in a fight, with the particle effects painted in. Each round is a tab. Click a painting to see it full size.</p>') + head[j:]

gallery = src[src.index('];\nconst $ = id') + 2: src.index('</script>', src.index('];\nconst $ = id')) + len('</script>')]
gallery = '\n'.join(l for l in gallery.split('\n') if 'r.demo' not in l)

esc = lambda t: t.replace('\\', '\\\\').replace("'", "\\'")
def rnd(r):
    pics = '\n'.join(f"      {{ f: '{p['f']}', t: '{esc(p['t'])}', q: '{esc(p['q'])}' }}," for p in r['pics'])
    lst = lambda xs: ', '.join(f"'{esc(x)}'" for x in xs)
    return f"""  {{
    id: '{r['id']}', name: '{esc(r['name'])}',
    pics: [
{pics}
    ],
    brief: [{lst(r['brief'])}],
    ask: [{lst(r['ask'])}],
  }},"""
body = '<script>\n{\nconst ROUNDS = [\n' + '\n'.join(rnd(r) for r in rounds) + '\n];' + gallery + '\n</body>\n</html>\n'
os.makedirs(f'{here}/raw/page', exist_ok=True)
open(f'{here}/raw/page/index.html', 'w').write(head + body)
print('page written:', len(rounds), 'rounds')
