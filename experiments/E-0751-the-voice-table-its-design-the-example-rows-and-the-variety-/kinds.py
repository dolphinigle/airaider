"""The coward and the klutz: what we have and the middle ground (page "Coward and klutz"; the first round with five archetypes: git, point before). python3 kinds.py -> raw/kinds/index.html; every 'now' line is checked against the files (as they were before the fix of 2026-12-30: check() fails now)"""
import json, re, glob, html, pathlib
R = pathlib.Path(__file__).resolve().parents[2]; D = json.loads((R/'tools/pools/archetypes.json').read_text()); e = html.escape
SETS = '\n'.join(open(f).read() for f in sorted(glob.glob('sets/*.txt'))); FIN = glob.glob(str(R/'experiments/E-0684*/final'))[0]
K = [
dict(k='coward', idea='Not scared all day: cheerfully unashamed. Being a coward is plain good sense to them, and they are quite proud of it.',
 calm='Loves thick walls, back doors, dull jobs and second helpings, and is funny about it.', off='Something that could really hurt them. Then the panic comes: quick, bargaining, looking for somebody big to stand behind.',
 trope='Lovable Coward: runs and hides, takes some pride in it, and we love them because we would do the same. Goes in anyway when a friend is in danger.',
 talks='At ease and quietly funny when it is safe, and proud of never having been a hero. Has an eye for thick walls, back doors and dull jobs. When something could hurt them: quick, bargaining, behind somebody big. Goes anyway, shaking, when a friend is in danger.',
 him='A man in his thirties with a nasal, mellow voice, good-humoured and cautious, a nervous laugh never far away.', her='A woman in her twenties with a nasal, high voice, good-humoured and cautious, a nervous laugh never far away.',
 snd=[('Hello','m',"Ah! Don't scare me!",'Quiet day. I love those.'),('Hello','w','Hi! Stay close to me?','Come in, shut the door.'),('Calling out','w','Hello? Anybody?',"Over here, where it's safe!"),('Thankful','m','Thanks! Thanks! Phew!',"Thanks. You're braver than me."),('Given a job','m','And that\'s all? Just that?',"Indoors? I'm your man!")],
 keep=["Let's not be hasty...",'Right behind you!','You first, then.','Is it... safe?','Run! Run! Everybody run!'],
 wr=[('A new building','m',"Is there a cellar? Say there's a cellar.",'Thick walls, two back doors. Whoever built this understands me.'),('A new building','w','Are we sure the roof stays up?','Look at that door. You could be a coward in peace behind that.'),('A new food','m','Does it have bones? People choke on bones.','Second helping, please. I burn a lot, running away.'),('A new friend','w',"{n} asked what scares me. We were there all evening.","{n} is brave and I'm sensible. Together we make one good soldier."),('Summer comes','w','Wasp! Where did it go? Where did it go?',"Sit here with me. It's lovely, and well away from everything."),('Healed by a friend','w','Is it all closed up, {n}? Look again, please.','All better, {n}. Put me down for nothing dangerous till spring.')],
 stay=[('Hired','m',"Any jobs with no swords in? I'll take those."),('First week here','w',"I've picked who I'm hiding behind. They don't know yet."),('A new friend','m','I showed {n} my second best hiding place.'),('Somebody joined us','m',"If you hear somebody running, that's me. Welcome!"),('A plain job','m',"Dull job. Lovely. Don't anyone improve it."),('A week of work','m',"See? I'm far too busy here for jobs.")]),
dict(k='klutz', idea='Not flustered all day: cheerful, hopeful, and first to laugh about it. They know exactly what they are like.',
 calm="Tells yesterday's accident as a good story, and is proud of everything that arrived in one piece.", off='Something really falls or breaks. Then "Oops!", and sorry, and a minute later all is well. In the middle of a line, about one in six.',
 trope='The Klutz: bumbles through nearly everything, everybody loves them, and they always get back up with a smile. For one of them, a tray of tea that arrives whole is a triumph.',
 talks='Cheerful and hopeful, and first to laugh about it. Tells yesterday\'s accident as a good story, and is proud of everything that arrived in one piece. Now and then a line is cut short by whatever just fell: "Oops!" Says sorry only when something really broke.',
 him='A man in his twenties with an animated, thin voice, cheerful and eager, just a little flustered.', her='A woman in her twenties with a high, animated voice, cheerful and eager, just a little flustered.',
 snd=[('Hello','m',"Hi! Don't get too close!","Hey! Nothing's broken today!"),('Hello','w','Hello! Sorry! Hello!',"Hello! Watch your step. I didn't."),('Telling','w','Um, um, okay, so...',"You'll laugh, but..."),('Agreeing','w','Okay, okay, okay!','Yes! With both hands!'),('Calling out','m','Oh, hey! Sorry! Hey!','Over here! By the mess!'),('Thankful','w','Thank you, thank you, oops!',"Thank you! I won't drop it!"),('Given a job','m',"I'll try not to break anything.",'Sure! Is it heavy? Or glass?')],
 keep=['Nobody saw that.','This time, for sure!',"I meant to do that!",'If I fall, keep walking!','Steady hands... here goes!'],
 wr=[('Hired','w','Really? Me? Ow, I bit my tongue!',"Really? Me? And you've seen the window?"),('A new building','m',"Is the paint dry? Please say it's dry.",'I carried bricks for this! Nearly all of them got here!'),('A new friend','m','My friend {n}! Whoops, too loud!',"{n} catches things before I've even dropped them. That's friendship."),('Summer comes','m','Oops. I nodded off in the sun. Ow.',"Swimming! The one place I can't fall over!"),('Somebody joined us','m','Hello, new friend! Mind the... ow. Mind that.','I showed them round! I only fell down one staircase!'),('A week of work','w','Phew! Let me sit. Ow, missed the chair.','I carried the eggs all week, and we had eggs!'),('A plain job','w',"Ow, my toe. I'm fine, keep going!",'Give me the lantern! ...All right, give me the blanket.')],
 stay=[('First week here','m','I owe the kitchen some cups. Four. No, five.'),('A new building','m','New doorstep! My toes found it first.'),('A new friend','w',"I'm making {n} a present. Nothing that breaks."),('Summer comes','m',"Let's eat outdoors all summer! Plates bounce on grass."),('Somebody joined us','m','I baked them a welcome cake. It leans.'),('A plain job','w','A nice quiet job. My knees need one.')])]
def check():
    for c in K:
        L = {l for g in json.loads(open(f"{FIN}/{re.sub('[^a-z0-9]+','-',c['k'])}.json").read())['lines'].values() for s in g.values() for l in s}
        S = {}
        for g, b in re.findall(r'## '+re.escape(c['k'])+r' \| (\w+)\n(.*?)(?=\n## |\Z)', SETS, re.S): S[g[0]] = {re.sub(r' \[.*?\]', '', x).strip() for l in b.splitlines() if ' | ' in l for x in l.split(' | ')[1].split(' / ')}
        for _, g, a, b in c['snd']: assert a in S[g], (c['k'], a)
        for a in c['keep']: assert a in S['m'] | S['w'], (c['k'], 'keep', a)
        for _, g, a, b in c['wr']: assert a in L, (c['k'], a); assert len(b.split()) <= 14, b
        for _, g, a in c['stay']: assert a in L, (c['k'], 'stay', a)
def rows(R): return ''.join(f'<tr><td>{e(m)}<i>{"him" if g=="m" else "her"}</i><td class=now>{e(a)}<td class=new>{e(b)}' for m, g, a, b in R).replace('{n}', 'Torv')
def card(c):
    d = D[c['k']]; v = d['voice']; pair = lambda t, a, b: f'<div class=p><h4>{t}</h4><p class=now>{e(a)}<p class=new>{e(b)}</div>'
    st = ''.join(f'<tr><td>{e(m)}<i>{"him" if g=="m" else "her"}</i><td class=new colspan=2>{e(a)}' for m, g, a in c['stay']).replace('{n}', 'Torv')
    return f'''<section id="{c['k']}"><h2>{c['k'].capitalize()}</h2><p class=lead>{e(c['idea'])}</p><ul><li><b>In calm moments:</b> {e(c['calm'])}<li><b>What sets it off:</b> {e(c['off'])}<li><b>The trope:</b> {e(c['trope'])}</ul>
<h3>Written lines</h3><table><tr><th>Moment<th>Now<th>Middle ground{rows(c['wr'])}</table>
<h3>Written lines that already have it, and stay</h3><table>{st}</table>
<h3>Spoken lines</h3><table><tr><th>Moment<th>Now<th>Middle ground{rows(c['snd'])}</table><p class=keep><b>These stay:</b> {' &nbsp; '.join('“'+e(x)+'”' for x in c['keep'])}</p>
<h3>Voice and how they talk</h3><div class=key><span class=now>Now</span><span class=new>Middle ground</span></div>{pair('Voice, him', v['man'], c['him'])}{pair('Voice, her', v['woman'], c['her'])}{pair('How they talk', d['talks'], c['talks'])}</section>'''
CSS = '''*{box-sizing:border-box;min-width:0}:root{color-scheme:light dark;--bg:light-dark(#fff,#15171c);--ink:light-dark(#17202a,#e9edf2);--band:light-dark(#0f4c5c,#0c3440);--old:light-dark(#8a3324,#f0a08e);--oldb:light-dark(#fdeeea,#33201c);--ok:light-dark(#0b5a43,#8fdcbf);--okb:light-dark(#e6f5ef,#16302a);--line:light-dark(#d5dbe1,#343a44)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Nunito Sans",system-ui,sans-serif;overflow-x:clip}header{background:var(--band);color:#fff;padding:32px max(16px,5vw)}header>*,section{max-width:1060px;margin-inline:auto}
h1{font-size:clamp(30px,5vw,44px);line-height:1.08;margin-block:0 12px}header p{max-width:none}h2{font-size:32px;line-height:1.1;margin:0 0 8px}h3{font-size:20px;margin:26px 0 6px}h4{margin:0;font-size:15px}
.bar{display:grid;grid-template-columns:8.5em 1fr;gap:10px;align-items:center;margin-block:7px}.bar a{color:#fff;font-weight:700}.bar div{background:#ffffff26;border-radius:4px}.bar span{display:block;background:#ff9d7a;color:#1d1410;border-radius:4px;padding:4px 9px;font-size:14px;white-space:nowrap}
section{padding:36px max(16px,2vw);border-bottom:1px solid var(--line)}.lead{font-size:18px;margin:0 0 8px}
.p{display:grid;grid-template-columns:7.5em 1fr 1fr;gap:10px;margin-block:8px}.p p{margin:0}.now,.new{padding:8px 11px;border-radius:5px}.now{background:var(--oldb);color:var(--old)}.new{background:var(--okb);color:var(--ok);font-weight:600}
.key{display:grid;grid-template-columns:7.5em 1fr 1fr;gap:10px;font-weight:700;margin-top:18px}.key .now{grid-column:2}
table{width:100%;border-collapse:separate;border-spacing:0 5px;table-layout:fixed}th{text-align:left;font-size:14px;padding:0 11px}th:first-child,td:first-child{width:24%;padding-left:0}td{vertical-align:top}td i{display:block;font-size:13px;font-style:normal;opacity:.75}.same{background:var(--okb);padding:10px 12px;border-radius:5px}li{margin-block:5px}
@media(max-width:640px){.p{grid-template-columns:1fr;gap:4px;margin-block:14px}.key{grid-template-columns:1fr 1fr}.key .now{grid-column:1}table{font-size:15px}th:first-child,td:first-child{width:27%}.now,.new{padding:7px 8px}.bar{grid-template-columns:7em 1fr}.bar span{white-space:normal}}'''
def page():
    return f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Coward and klutz</title>
<meta name="claude:search" content="A proposal page for two of the game's archetypes, the coward and the klutz. It shows their voice, spoken lines and written lines as they are now beside a middle ground, and the lines that stay.">
<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap"><style>{CSS}</style></head><body>
<header><h1>Coward and klutz: the middle ground</h1><p>Their personality is in every line, but not the panic and not the constant sorry. The lines that already do this stay. Only the others are written again.</p></header>
{''.join(map(card, K))}</body></html>'''
if __name__ == '__main__':
    check(); o = pathlib.Path('raw/kinds'); o.mkdir(exist_ok=True); (o/'index.html').write_text(page()); print((o/'index.html').resolve())
