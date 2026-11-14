#!/usr/bin/env python3
"""Build the gold-standard lines page: 30 rolled mercs, what the cheap AI wrote,
and beside it the hand-written ideal greeting, an alternative and the ideal card line.

usage: python3 -B gold_page.py [round.json] [gold-lines.json] [out.html]
The gold file may be missing or partial; cards then show "lines pending".
"""
import json
import os
import sys
from collections import Counter
from html import escape

SCRATCH = "/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/artifact"
ROUND = "/home/irvan/airaider-persona/experiments/E-0215-recruit-greetings-and-card-lines-sample-round/samples/persona-round2.json"
GOLD = os.path.join(SCRATCH, "gold-lines.json")
OUT = os.path.join(SCRATCH, "gold-standard.html")


def e(s):
    return escape("" if s is None else str(s), quote=True)


STYLE = """<style>
/* layout: one reading column of recruit cards (two across on a wide screen); the gold lines as the game's speech bubbles, the cheap AI's lines below in a muted dashed box */
:root {
  --bg: #efe9dc; --panel: #fbfaf7; --card: #f4efe4; --sunk: #e4ddd0; --edge: #8c8170; --hair: #d8d2c6; --ink: #23201b; --muted: #645d52;
  --bubble-bg: #fff9eb; --bubble-ink: #241c14; --bubble-line: #493a29;
  --bad: #a3332b; --bad-soft: #f6dcd8; --terror: #6b3f7a; --terror-soft: #ece0f0; --gold: #8a6a12; --gold-soft: #f3e6bf;
  --display: Georgia, "Times New Roman", serif; --body: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; --mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #1f1913; --panel: #2a221a; --card: #2f261d; --sunk: #3a2f24; --edge: #7d705c; --hair: #4a3f33; --ink: #f6eedc; --muted: #cdbb92;
  --bubble-bg: #fff9eb; --bubble-ink: #241c14; --bubble-line: #cdbb92;
  --bad: #f09a8f; --bad-soft: #4a2420; --terror: #cfa3dd; --terror-soft: #3d2946; --gold: #e8c25a; --gold-soft: #45391a; color-scheme: dark; } }
:root[data-theme="dark"] {
  --bg: #1f1913; --panel: #2a221a; --card: #2f261d; --sunk: #3a2f24; --edge: #7d705c; --hair: #4a3f33; --ink: #f6eedc; --muted: #cdbb92;
  --bubble-bg: #fff9eb; --bubble-ink: #241c14; --bubble-line: #cdbb92;
  --bad: #f09a8f; --bad-soft: #4a2420; --terror: #cfa3dd; --terror-soft: #3d2946; --gold: #e8c25a; --gold-soft: #45391a; color-scheme: dark; }
body { background: var(--bg); color: var(--ink); font: 400 1rem/1.5 var(--body); margin: 0; }
.wrap { max-width: 1120px; margin: 0 auto; padding-block: 28px 56px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 20px; }
.wrap > * { min-width: 0; }
h1 { font: 700 2rem/1.1 var(--display); margin: 0; letter-spacing: .02em; text-wrap: balance; }
h2 { font: 700 1.5rem/1.15 var(--display); margin: 0; letter-spacing: .02em; overflow-wrap: anywhere; }
h4 { margin: 0; font: 700 .78rem var(--body); color: var(--muted); letter-spacing: .06em; text-transform: uppercase; }
.lede { margin: 8px 0 0; max-width: 72ch; color: var(--muted); }
details { border-top: 1px dashed var(--hair); padding-top: 8px; }
summary { cursor: pointer; font: 600 .9rem var(--body); color: var(--muted); }
summary:focus-visible, button:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; border-radius: 4px; }
.wnotes { margin: 8px 0 0; max-width: 80ch; white-space: pre-wrap; font-size: .95rem; padding: 12px 14px; background: var(--card); border-left: 4px solid var(--gold); border-radius: 0 8px 8px 0; }
.sum { margin: 0; font-size: .95rem; color: var(--ink); }
.sum b { font-weight: 700; }
.filters { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.filters span { color: var(--muted); font-size: .9rem; margin-right: 4px; }
.filters button { font: 600 .9rem/1 var(--body); padding: 8px 12px; border-radius: 999px; border: 1px solid var(--edge); background: var(--panel); color: var(--ink); cursor: pointer; }
.filters button[aria-pressed="true"] { background: var(--gold); border-color: var(--gold); color: var(--bg); }
.count { color: var(--muted); font-size: .9rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: 14px; align-items: start; }
.unit { background: var(--panel); border: 1px solid var(--hair); border-radius: 10px; padding: 14px 16px; display: grid; gap: 12px; min-width: 0; }
.unit[hidden] { display: none; }
.uh { display: grid; gap: 4px; }
.uh .top { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
.uid { font: 700 .78rem var(--mono); color: var(--muted); padding: 3px 6px; border: 1px solid var(--hair); border-radius: 4px; }
.who { margin: 0; color: var(--muted); font-size: .95rem; }
.prow { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-top: 2px; }
.pid { font: 700 .78rem var(--mono); color: var(--ink); }
.persona { justify-self: start; font: 700 1rem/1.2 var(--body); padding: 6px 12px; border-radius: 999px; background: var(--gold); color: var(--bg); }
.persona.ai { background: var(--sunk); color: var(--ink); border: 2px dotted var(--edge); }
.pwhy { margin: 0; color: var(--muted); font-size: .88rem; }
.legend { margin: 0; color: var(--muted); font-size: .9rem; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
.legend .chip { cursor: default; padding-block: 4px; }
.chips { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 6px 4px; }
.chip { font: 600 .82rem/1 var(--body); white-space: nowrap; max-width: 100%; padding: 5px 9px; border-radius: 999px; background: var(--sunk); color: var(--muted); border: 1px solid transparent; cursor: help; }
.chip.gp { background: var(--gold-soft); color: var(--ink); border-color: var(--gold); font-weight: 700; }
.chip.gp::before { content: "\\2713  "; color: var(--gold); }
.chip.ai { color: var(--ink); outline: 2px dotted var(--ink); outline-offset: 1px; }
.trait { font: 600 .82rem/1 var(--body); padding: 5px 9px; border-radius: 999px; background: var(--sunk); color: var(--ink); }
.facts { display: grid; gap: 6px; font-size: .92rem; }
.fr { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 8px; align-items: baseline; }
.fr > b { font: 700 .74rem/1.4 var(--body); letter-spacing: .05em; text-transform: uppercase; color: var(--muted); }
.fr > div { min-width: 0; }
.bio { margin: 0; font-size: .9rem; font-style: italic; color: var(--muted); }
.gold { display: grid; gap: 10px; border-top: 2px solid var(--gold); padding-top: 10px; }
.gold h4 { color: var(--gold); }
.say { display: grid; grid-template-columns: 78px minmax(0, 1fr); gap: 12px; align-items: center; }
.lab { font: 700 .78rem/1.2 var(--mono); color: var(--ink); display: grid; gap: 4px; justify-items: start; }
.lab .tags { display: flex; flex-wrap: wrap; gap: 3px; }
.tag { font: 700 .66rem/1 var(--body); letter-spacing: .05em; text-transform: uppercase; padding: 4px 6px; border-radius: 4px; background: var(--sunk); color: var(--ink); }
.tag.mean { background: var(--bad-soft); color: var(--bad); }
.tag.named { background: var(--terror-soft); color: var(--terror); }
.bub { position: relative; margin: 0; padding: 8px 12px; background: var(--bubble-bg); color: var(--bubble-ink); border: 2px solid var(--bubble-line); border-radius: 12px; font: 600 1.05rem/1.4 var(--body); justify-self: start; min-width: 0; overflow-wrap: anywhere; }
.bub::before { content: ""; position: absolute; top: 50%; right: 100%; width: 8px; height: 8px; background: var(--bubble-bg); border-left: 2px solid var(--bubble-line); border-bottom: 2px solid var(--bubble-line); transform: translate(5px, -50%) rotate(45deg); }
.voice { margin: 0; color: var(--muted); font-size: .88rem; }
.pending { margin: 0; padding: 10px 12px; border: 2px dashed var(--edge); border-radius: 8px; color: var(--muted); font-style: italic; }
.cheap { background: var(--card); border: 1px dashed var(--edge); border-radius: 8px; padding: 10px 12px; display: grid; gap: 6px; font-size: .9rem; color: var(--muted); }
.cheap h4 { font-size: .72rem; }
.cheap .fr > div { color: var(--ink); }
@media (max-width: 520px) { .say { grid-template-columns: 1fr; gap: 4px; } .bub::before { display: none; } h1 { font-size: 1.6rem; } .fr { grid-template-columns: 1fr; gap: 0; } }
</style>"""

SCRIPT = """<script>
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.unit'));
  var btns = Array.prototype.slice.call(document.querySelectorAll('.filters button'));
  var count = document.getElementById('shown');
  function apply(f) {
    var n = 0;
    cards.forEach(function (c) {
      var show = f === 'all' || (f === 'mean' ? c.dataset.mean === '1' : c.dataset.stance === f);
      c.hidden = !show;
      if (show) n++;
    });
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false'); });
    count.textContent = n + ' of ' + cards.length + ' shown';
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.f); }); });
  apply('all');
})();
</script>"""


def load_gold(path):
    try:
        with open(path, encoding="utf-8") as f:
            g = json.load(f)
    except (OSError, ValueError):
        return "", {}
    if isinstance(g, list):
        g = {"lines": g}
    lines = {}
    for ln in g.get("lines") or []:
        if isinstance(ln, dict) and ln.get("id"):
            lines[ln["id"]] = ln
    return g.get("notes") or "", lines


def tags(stance, named, mean):
    out = []
    if stance:
        out.append(f'<span class="tag">{e(stance)}</span>')
    if named is not None:
        out.append('<span class="tag named">named</span>' if named else '<span class="tag">no name</span>')
    if mean:
        out.append('<span class="tag mean">mean</span>')
    return f'<span class="tags">{"".join(out)}</span>' if out else ""


def bubble(rid, key, text, tg):
    return (f'<div class="say"><div class="lab">{e(rid)} {key}{tg}</div>'
            f'<p class="bub">{e(text) if text else "<i>(none)</i>"}</p></div>')


def fact(label, html):
    return f'<div class="fr"><b>{e(label)}</b><div>{html}</div></div>'


def card(r, gl):
    rid = r.get("id", "")
    inp = r.get("input") or {}
    k = r.get("kept") or {}
    took = set(k.get("archetypes") or [])
    gpicks = set((gl or {}).get("archetypes") or [])
    trade = k.get("background") or inp.get("background") or ""
    who = " ".join(x for x in (inp.get("race"), inp.get("gender")) if x)
    who = " · ".join(x for x in (who, trade) if x)

    traits = inp.get("personality") or inp.get("traits") or []
    trait_html = "".join(f'<span class="trait">{e(t)}</span>' for t in traits) or "none"
    dealt_html = "".join(
        f'<span class="chip{" gp" if d.get("name") in gpicks else ""}{" ai" if d.get("name") in took else ""}" title="{e(d.get("what"))}">{e(d.get("name"))}</span>'
        for d in inp.get("dealt") or [])
    facts = [
        fact("Traits", f'<div class="chips">{trait_html}</div>'),
        fact("Dealt", f'<div class="chips">{dealt_html}</div>'),
        fact("Top skill", e(inp.get("topSkill") or "none")),
        fact("Fights", e(inp.get("fightingStyle") or "none")),
        fact("Found", e(inp.get("found") or "")),
    ]
    if inp.get("quirk"):
        facts.append(fact("Quirk", e(inp["quirk"])))
    facts.append(fact("Speech", e(k.get("speech") or "")))

    if gl:
        gold = (bubble(rid, "g", gl.get("greeting"), tags(gl.get("stance"), gl.get("named"), gl.get("mean")))
                + bubble(rid, "a", gl.get("alt"), tags(gl.get("altStance"), gl.get("altNamed"), gl.get("altMean")))
                + bubble(rid, "c", gl.get("card"), tags(None, None, gl.get("cardMean"))))
        if gl.get("voice"):
            gold += f'<p class="voice">{e(gl["voice"])}</p>'
    else:
        gold = '<p class="pending">Lines pending.</p>'

    stance = (gl or {}).get("stance") or ""
    mean = "1" if gl and (gl.get("mean") or gl.get("altMean") or gl.get("cardMean")) else "0"
    if gl and gl.get("persona"):
        persona = (f'<div class="prow"><span class="pid">{e(rid)} p</span><span class="persona">{e(gl["persona"])}</span></div>'
                   + (f'<p class="pwhy">{e(gl["personaWhy"])}</p>' if gl.get("personaWhy") else ""))
    else:
        persona = (f'<div class="prow"><span class="persona ai">{e(k.get("persona") or "no persona")}</span>'
                   '<span class="pwhy">cheap AI\'s Persona; gold Persona pending</span></div>')
    bio = f'<p class="bio">{e(k.get("bio"))}</p>' if k.get("bio") else ""
    return f"""<article class="unit" id="{e(rid)}" data-stance="{e(stance)}" data-mean="{mean}">
<header class="uh"><div class="top"><span class="uid">{e(rid)}</span><h2>{e(k.get("name") or "?")}</h2></div>
<p class="who">{e(who)}</p>{persona}</header>
<div class="facts">{"".join(facts)}{bio}</div>
<section class="gold"><h4>Gold standard</h4>{gold}</section>
<section class="cheap"><h4>What the cheap AI wrote (current prompt)</h4>
{fact("Persona", e(k.get("persona") or ""))}{fact("Greeting", e(k.get("greeting") or ""))}{fact("Card line", e(k.get("cardLine") or ""))}{fact("Remark", e(k.get("remark") or ""))}</section>
</article>"""


def main():
    rpath = sys.argv[1] if len(sys.argv) > 1 else ROUND
    gpath = sys.argv[2] if len(sys.argv) > 2 else GOLD
    out = sys.argv[3] if len(sys.argv) > 3 else OUT
    with open(rpath, encoding="utf-8") as f:
        recruits = sorted(json.load(f), key=lambda r: r.get("id", ""))
    notes, lines = load_gold(gpath)

    present = [lines[r["id"]] for r in recruits if r.get("id") in lines]
    stances = Counter(ln.get("stance") or "unset" for ln in present)
    named = sum(1 for ln in present if ln.get("named"))
    mean = sum(1 for ln in present if ln.get("mean"))
    norm = lambda x: " ".join(str(x or "").lower().split())
    gp = [(lines[r["id"]], r.get("kept") or {}) for r in recruits if lines.get(r.get("id"), {}).get("persona")]
    differ = sum(1 for ln, k in gp if norm(ln["persona"]) != norm(k.get("persona")))
    if present:
        st = ", ".join(f"{e(s)} <b>{n}</b>" for s, n in stances.most_common())
        summary = (f'<p class="sum">Main greetings ({len(present)} of {len(recruits)} written): {st}. '
                   f'Named <b>{named}</b>, mean <b>{mean}</b>. '
                   + (f'Gold Persona differs from the AI\'s in <b>{differ}</b> of {len(gp)}.</p>' if gp
                      else 'Gold Personas pending.</p>'))
    else:
        summary = f'<p class="sum">Gold lines pending for all {len(recruits)} recruits.</p>'

    btns = ['<button type="button" data-f="all">All</button>',
            '<button type="button" data-f="mean">Mean only</button>']
    btns += [f'<button type="button" data-f="{e(s)}">{e(s)}</button>'
             for s, _ in stances.most_common() if s != "unset"]
    filters = f'<div class="filters"><span>Show:</span>{"".join(btns)}<span class="count" id="shown"></span></div>'

    notes_html = (f'<details><summary>Writer\'s notes</summary><div class="wnotes">{e(notes)}</div></details>'
                  if notes else "")
    intro = ("30 mercs rolled by the engine with the new archetype Personas. Each card shows the optimal, hand-written "
             "Persona, greeting, alternative greeting and card line, with the cheap AI's own picks under it as the "
             "\u201cbefore\u201d. Mark by id: p (Persona), g (greeting), a (alternative), c (card line), "
             "e.g. \u201cp07 p good, p07 a better, p12 c cheesy\u201d.")
    legend = ('<p class="legend">Dealt archetypes: <span class="chip gp">gold pick</span> used by the gold Persona; '
              '<span class="chip ai">AI pick</span> taken by the cheap AI (dotted outline); hover a chip for its meaning.</p>')

    page = "\n".join([
        "<title>Gold Standard Lines</title>",
        '<meta name="claude:viewport-fit-sides" content="cover">',
        STYLE,
        '<main class="wrap">',
        f'<header><h1>Gold Standard Lines</h1><p class="lede">{e(intro)}</p></header>',
        notes_html,
        summary,
        legend,
        filters,
        '<div class="grid">',
        "\n".join(card(r, lines.get(r.get("id"))) for r in recruits),
        "</div>",
        "</main>",
        SCRIPT,
    ])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"{out}: {len(recruits)} cards, {len(present)} with gold lines, {len(page.encode('utf-8'))} bytes")


if __name__ == "__main__":
    main()
