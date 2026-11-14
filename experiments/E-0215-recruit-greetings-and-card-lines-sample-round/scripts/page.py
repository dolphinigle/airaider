"""Build the designer's Archetype Pools page from archetypes-v2.json and the relabelled character files.

    python3 page.py [out.html]

Reads ../archetypes-v2.json and ../<game>-characters-v2.json (each one that exists).
Writes a page fragment (no doctype/html/head/body) to the artifact scratchpad path by default.
"""
import json, os, sys, collections
from html import escape as h
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.dirname(HERE)
OUT = sys.argv[1] if len(sys.argv) > 1 else \
    "/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/artifact/archetype-pools.html"
GAMES = [("Nikke", "nikke-characters-v2.json"), ("Live A Hero", "lah-characters-v2.json")]

d = json.load(open(os.path.join(EXP, "archetypes-v2.json")))
arch = {a["name"]: a for a in d["archetypes"]}
games = [(tag, json.load(open(os.path.join(EXP, f)))) for tag, f in GAMES if os.path.exists(os.path.join(EXP, f))]
SEX = {"woman": "♀", "man": "♂"}

def chip(n):
    a = arch[n]
    return f'<span class="arc f-{a["family"]}" title="{h(a["what"])}">{h(n)}{"<sup>" + SEX[a["gender"]] + "</sup>" if a["gender"] in SEX else ""}</span>'

def labels(c):
    return [c["archetype"]] + ([c["second"]] if c.get("second") else [])

# who in each game holds each archetype (first or second label); unresolved characters are left out
holders = collections.defaultdict(lambda: collections.defaultdict(list))
for tag, g in games:
    for c in g["characters"]:
        if "unresolved" in c: continue
        for n in labels(c): holders[n][tag].append(c["name"])

STYLE = """<style>
:root {
  --bg: #efe9dc; --panel: #fbfaf7; --card: #f4efe4; --sunk: #e4ddd0; --edge: #8c8170; --hair: #d8d2c6; --ink: #23201b; --muted: #645d52;
  --bubble-bg: #fff9eb; --bubble-ink: #241c14; --bubble-line: #493a29;
  --bad: #a3332b; --bad-soft: #f6dcd8; --gold: #8a6a12;
  --display: "Spectral SC", Georgia, serif; --body: "Source Sans 3", system-ui, sans-serif; --mono: "JetBrains Mono", ui-monospace, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #1f1913; --panel: #2a221a; --card: #2f261d; --sunk: #3a2f24; --edge: #7d705c; --hair: #4a3f33; --ink: #f6eedc; --muted: #cdbb92;
  --bubble-bg: #fff9eb; --bubble-ink: #241c14; --bubble-line: #cdbb92;
  --bad: #f09a8f; --bad-soft: #4a2420; --gold: #e8c25a; color-scheme: dark; } }
:root[data-theme="dark"] {
  --bg: #1f1913; --panel: #2a221a; --card: #2f261d; --sunk: #3a2f24; --edge: #7d705c; --hair: #4a3f33; --ink: #f6eedc; --muted: #cdbb92;
  --bubble-bg: #fff9eb; --bubble-ink: #241c14; --bubble-line: #cdbb92;
  --bad: #f09a8f; --bad-soft: #4a2420; --gold: #e8c25a; color-scheme: dark; }
body { background: var(--bg); color: var(--ink); font: 400 1rem/1.5 var(--body); }
.wrap { max-width: 1120px; margin: 0 auto; padding-block: 28px 56px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 28px; }
h1 { font: 700 2rem/1.1 var(--display); margin: 0; letter-spacing: .02em; text-wrap: balance; }
h2 { font: 700 1.35rem/1.2 var(--display); margin: 0; letter-spacing: .02em; }
h3 { font: 700 1.15rem/1.2 var(--display); margin: 0; letter-spacing: .02em; }
.lede { margin: 8px 0 0; max-width: 68ch; color: var(--muted); }
.notes { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; max-width: 86ch; }
.notes li { padding-left: 14px; border-left: 3px solid var(--hair); }
.notes b { font-weight: 700; }
section { display: grid; gap: 14px; }
.sh { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; border-bottom: 1px solid var(--hair); padding-bottom: 6px; }
.sh span { color: var(--muted); font-size: .9rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 14px; align-items: start; }
.unit { background: var(--panel); border: 1px solid var(--hair); border-radius: 10px; padding: 14px 16px; display: grid; gap: 10px; min-width: 0; }
.trait { font: 600 .78rem/1 var(--body); padding: 4px 8px; border-radius: 999px; background: var(--sunk); color: var(--ink); }
.met { margin: 0; color: var(--muted); font-size: .92rem; }
.bub { position: relative; margin: 0; padding: 8px 12px; background: var(--bubble-bg); color: var(--bubble-ink); border: 2px solid var(--bubble-line); border-radius: 12px; font: 600 1rem/1.35 var(--body); justify-self: start; }
.bub.big { font-size: 1.12rem; }
.bub::before { content: ""; position: absolute; top: 50%; right: 100%; width: 8px; height: 8px; background: var(--bubble-bg); border-left: 2px solid var(--bubble-line); border-bottom: 2px solid var(--bubble-line); transform: translate(5px, -50%) rotate(45deg); }
details { border-top: 1px dashed var(--hair); padding-top: 8px; }
details[open] { display: grid; gap: 8px; }
summary { cursor: pointer; font: 600 .85rem var(--body); color: var(--muted); }
summary:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; border-radius: 4px; }
.key { margin: 0; color: var(--muted); font-size: .9rem; max-width: 78ch; }
.game { background: var(--panel); border: 1px solid var(--hair); border-radius: 10px; padding: 12px 16px; }
.game[open] { display: block; }
.game summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; list-style-position: outside; }
.game summary h3 { display: inline; }
.game summary span { color: var(--muted); font-size: .85rem; font-weight: 400; }
.persona { justify-self: start; }
.dealt { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.arc { display: inline-block; font: 600 .8rem/1 var(--body); padding: 5px 8px; border-radius: 6px; background: var(--sunk); color: var(--ink); border-left: 4px solid var(--edge); }
.arc sup { font-size: .7em; margin-left: 2px; }
.f-mean, .f-cruel { border-left-color: var(--bad); } .f-cold, .f-proud, .f-stoic { border-left-color: #4f6f9a; } .f-warm, .f-earnest, .f-cheerful { border-left-color: #3f8a55; }
.f-sly, .f-greedy { border-left-color: var(--gold); } .f-lustful { border-left-color: #b0508c; } .f-chaotic, .f-zealous { border-left-color: #b5651d; } .f-shy, .f-cowardly, .f-lazy, .f-weary { border-left-color: var(--edge); }
.pools { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 500px), 1fr)); gap: 12px; }
.pairbox { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: var(--panel); border: 1px solid var(--hair); border-radius: 10px; padding: 12px; }
.pool { display: grid; gap: 8px; align-content: start; min-width: 0; }
.chips { display: flex; flex-wrap: wrap; gap: 4px; }
.legend { display: flex; flex-wrap: wrap; gap: 6px; }
.tw { overflow-x: auto; margin-top: 10px; }
table { border-collapse: collapse; width: 100%; min-width: 720px; font-size: .9rem; }
th { text-align: left; font: 700 .72rem var(--body); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); padding: 6px 8px; border-bottom: 1px solid var(--edge); }
td { padding: 7px 8px; border-bottom: 1px solid var(--hair); vertical-align: top; }
td.fits, td.src, td.who { color: var(--muted); font-size: .82rem; } td.src a { color: inherit; } td.who .tr { margin-left: 0; margin-right: 4px; }
.alias { color: var(--muted); font-size: .8rem; } .tr { font: 600 .66rem var(--body); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin-left: 6px; } .tr.art { color: var(--gold); } .tr.low { color: var(--bad); }
.steps { margin: 0; padding-left: 22px; display: grid; gap: 6px; max-width: 80ch; }
@media (max-width: 520px) { .pairbox { grid-template-columns: 1fr; } h1 { font-size: 1.6rem; } }
</style>"""

P = []
P.append('<title>Archetype Pools</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral+SC:wght@600;700&family=Source+Sans+3:wght@400;600;700&family=JetBrains+Mono:wght@500;700&display=swap">\n')
P.append(STYLE)
game_names = " and ".join(g.get("game", tag) for tag, g in games)
P.append(f'<div class="wrap">\n  <header>\n    <h1>Archetype Pools</h1>\n    <p class="lede">The full list of {len(arch)} personality archetypes, '
         f'the pool for each of the {len(d["byTrait"])} personality traits, example personas made from what a recruit is dealt'
         + (f', and which characters of {h(game_names)} each archetype fits' if games else '')
         + '. Nothing is built yet: this is for you to cut, add and move.</p>\n  </header>')

# ---- how a persona is made
cov = d["coverage"]
top = cov["mostDealt"][0]
every = "every archetype gets dealt" if not cov["neverDealt"] else f'{len(cov["neverDealt"])} archetypes are never dealt ({h(", ".join(cov["neverDealt"]))})'
six = "every recruit gets six" if cov["minDealt"] >= 6 else f'some recruits get only {cov["minDealt"]}'
P.append('  <section><div class="sh"><h2>How a persona is made</h2></div>\n    <ol class="steps">'
         '<li>A recruit rolls one to three personality traits, as now.</li>'
         '<li>The engine deals it six archetypes, spread evenly over its traits (all six from one trait, three from each of two, two from each of three). An archetype that clashes with another of its traits is skipped.</li>'
         '<li>The AI takes one archetype, or mixes two. It adds a word only for a trait of the recruit that the archetypes do not already show: '
         '"Tsundere ice queen" is Proud twice, so Kind adds "with a good heart"; "Genki femme fatale" already shows both traits and stands alone; '
         'one archetype takes a plain trait word, "Diligent klutz".</li></ol>\n'
         f'    <p class="key">In a simulated deal over every legal trait combination ({cov["deals"]:,} deals), {six}, {every}, '
         f'and the most-offered one appears in {top["pct"]}% of deals ({h(top["name"])}).</p>\n  </section>')

# ---- example personas
def card(m):
    tr = "".join('<span class="trait">' + h(t) + '</span>' for t in m["traits"])
    return (f'<article class="unit"><p class="bub big persona">{h(m["persona"])}</p>\n'
            f'  <p class="met">Traits: {tr}</p>\n'
            f'  <p class="met dealt">Dealt: {"".join(chip(n) for n in m["dealt"])}</p></article>')
P.append(f'  <section><div class="sh"><h2>Example personas</h2><span>each from a real deal · the first {len(d["mix"])} mix two archetypes, '
         f'the last {len(d["single"])} use one</span></div><div class="grid">' + "".join(card(m) for m in d["mix"] + d["single"]) + '</div></section>')

# ---- pools
LEGEND = [("warm", "warm, earnest, cheerful"), ("cold", "proud, cold, stoic"), ("mean", "mean, cruel"), ("sly", "sly, greedy"),
          ("lustful", "lustful"), ("chaotic", "chaotic, zealous"), ("shy", "shy, cowardly, lazy, weary")]
traits = list(d["byTrait"])
boxes = "".join('<div class="pairbox">' + "".join(f'<div class="pool"><h3>{h(t)}</h3><div class="chips">{"".join(chip(n) for n in d["byTrait"][t])}</div></div>'
                                                  for t in traits[i:i + 2]) + '</div>' for i in range(0, len(traits), 2))
P.append('  <section><div class="sh"><h2>The pool for each trait</h2><span>opposites side by side · hover a chip for its meaning · ♀ ♂ marks a gendered word</span></div>\n'
         '    <div class="legend">' + "".join(f'<span class="arc f-{f}">{h(t)}</span>' for f, t in LEGEND) + '</div>\n'
         f'    <div class="pools">{boxes}</div>\n  </section>')

# ---- full list
def who(n):
    parts = []
    for tag, _ in games:
        names = holders.get(n, {}).get(tag, [])
        if names: parts.append(f'<span class="tr">{h(tag)}</span>{len(names)}: {h(", ".join(names))}')
    return "<br>".join(parts) or "–"

def src(a):
    s = a["source"]
    return f'<a href="{h(s)}">{h(urlparse(s).netloc)}</a>' if s.startswith("http") else h(s)

def row(a):
    tags = (f' <span class="tr">{h(a["gender"])}</span>' if a["gender"] in SEX else "") + ('<span class="tr art">art table</span>' if a["inArtTable"] else "")
    al = f'<div class="alias">{h(", ".join(a["aliases"]))}</div>' if a["aliases"] else ""
    if a.get("words"): al += '<div class="alias">' + h(", ".join(f'a {g} is dealt "{w}"' for g, w in a["words"].items())) + '</div>'
    return (f'<tr><td><b>{h(a["name"])}</b>{tags}{al}</td><td>{h(a["what"])}</td><td class="fits">{h(", ".join(a["fits"]))}</td>'
            f'<td class="who">{who(a["name"])}</td><td class="src">{src(a)}</td></tr>')

fams = collections.defaultdict(list)
for a in d["archetypes"]: fams[a["family"]].append(a)
art = sum(a["inArtTable"] for a in d["archetypes"])
head = '<thead><tr><th>Archetype</th><th>How this person is</th><th>In the pools of</th><th>Characters</th><th>Source</th></tr></thead>'
P.append(f'  <section><div class="sh"><h2>The full list</h2><span>{len(arch)} archetypes by family · {art} are already in the character-art table</span></div>\n'
         f'    <p class="key">{h(d["notes"])}</p>\n'
         + "".join(f'    <details class="game"><summary><h3>{h(f)}</h3><span>{len(L)} archetypes</span></summary><div class="tw"><table>{head}<tbody>'
                   + "".join(row(a) for a in L) + '</tbody></table></div></details>\n' for f, L in fams.items())
         + '  </section>')

# ---- characters by game
if games:
    items = []
    for tag, g in games:
        for p in g.get("proposed", []):
            if "alreadyInList" in p: continue
            items.append(f'<li><b>{h(p["name"])}</b> <span class="tr">{h(tag)}</span> {h(p["what"])} '
                         f'Would take {len(p.get("characters", []))}: {h(", ".join(p.get("characters", [])))}'
                         + (f'<br><span class="alias">Why the list lacks it: {h(p["nearest"])}</span>' if p.get("nearest") else "") + '</li>')
    unused = [n for n in arch if not holders.get(n)]
    stuck = [(tag, c) for tag, g in games for c in g["characters"] if "unresolved" in c]
    body = []
    if items: body.append('    <h3>Proposed new archetypes</h3>\n    <ul class="notes">' + "".join(items) + '</ul>')
    body.append(f'    <h3>Archetypes no character uses</h3>\n    <p class="key">{len(unused)} of {len(arch)}:</p>\n    <div class="chips">'
                + "".join(chip(n) for n in unused) + '</div>')
    if stuck:
        body.append('    <h3>Not moved to the new labels yet</h3>\n    <ul class="notes">'
                    + "".join(f'<li><b>{h(c["name"])}</b> <span class="tr">{h(tag)}</span> {h(c["unresolved"])}.</li>' for tag, c in stuck) + '</ul>')
    for tag, g in games:
        t = g.get("translation", {})
        rows = []
        for c in g["characters"]:
            lab = " + ".join(labels(c))
            low = '<span class="tr low">unsure</span>' if c.get("confidence") == "low" else ""
            sq = f'<div class="alias">{h(c["squad"])}</div>' if c.get("squad") else ""
            rows.append(f'<tr><td><b>{h(c["name"])}</b>{low}{sq}</td><td>{h(lab)}</td><td>{h(c.get("why", ""))}</td></tr>')
        moved = f' · {t["relabelled"]} moved to the new labels' if "relabelled" in t else ""
        body.append(f'    <details class="game"><summary><h3>{h(g.get("game", tag))}</h3><span>{len(g["characters"])} characters{moved}</span></summary>'
                    '<div class="tw"><table><thead><tr><th>Character</th><th>Archetype</th><th>Why</th></tr></thead><tbody>'
                    + "".join(rows) + '</tbody></table></div></details>')
    P.append('  <section><div class="sh"><h2>Characters by game</h2><span>each character of ' + h(game_names)
             + ' given one archetype, or two for a blend · "unsure" marks a thin profile</span></div>\n' + "\n".join(body) + '\n  </section>')

P.append('</div>\n')
html = "\n".join(P)
open(OUT, "w").write(html)
print(f"wrote {OUT} ({len(html.encode()) // 1024} KB), games: {[t for t, _ in games]}")
