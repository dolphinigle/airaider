"""Render gaps.json as the Archetype Pools page's 'Gaps found by the full sweep' section (an HTML fragment on stdout)."""
import json, html, pathlib
g = json.loads((pathlib.Path(__file__).parent.parent / 'gaps.json').read_text())
e = html.escape
TIER = {'strong': 'strong', 'medium': 'medium', 'weak': 'weak'}
cards = []
for i, p in enumerate(g['proposals'], 1):
    chars = p['characters'] + p['alsoCharacters']
    extra = ''
    if p.get('splitOutOf'): extra += f'<p class="met">Now folded in as an alias of <b>{e(p["splitOutOf"])}</b>.</p>'
    if p.get('caveat'): extra += f'<p class="met">{e(p["caveat"])}</p>'
    cards.append(f'''<article class="unit"><div class="sh" style="border:0;padding:0"><h3>{i}. {e(p["name"])}</h3><span class="tr{' art' if p['tier']=='strong' else (' low' if p['tier']=='weak' else '')}">{TIER[p["tier"]]}</span><span>any gender</span></div>
  <p class="bub">{e(p["meaning"])}</p>
  <p class="met"><b>Why none of the 136 says it:</b> {e(p["notIs"])}</p>{extra}
  <p class="met dealt">Would be dealt to: {''.join(f'<span class="trait">{e(t)}</span>' for t in p["traits"])}</p>
  <p class="met"><b>Characters ({len(chars)}):</b> {e(", ".join(chars)) or "none in the ten games"}</p>
  <details><summary>{len(p["tropes"])} tropes that need it</summary><p class="met">{e(", ".join(p["tropes"]))}</p></details></article>''')
alias_rows = ''.join(f'<tr><td><b>{e(a["alias"])}</b></td><td>{e(a["under"])}</td><td>{e(a["to"])}</td><td class="fits">{e(a["why"])}</td></tr>' for a in g['aliasSplitOuts'])
merge_rows = ''.join(f'<tr><td><b>{e(" / ".join(m["pair"]))}</b></td><td class="fits">{e(m["why"])}</td></tr>' for m in g['mergeCandidates'])
dropped = ''.join(f'<li><b>{e(c["name"])}</b>: {e(c["why"])}</li>' for c in g['consideredNotProposed'])
YOU = [("The designer's own", 'Your own'), ("the designer's ruling", 'your ruling'), ('The designer ruled', 'You ruled'), ('The designer added', 'You added'), ('The designer turned', 'You turned'), ('noted because the designer named it', 'noted because you named it'), ('only if the designer wants', 'only if you want'), ('Neither ruled by the designer.', 'Neither has a ruling from you.')]
out = f'''<section id="gaps"><div class="sh"><h2>Gaps found by the full sweep</h2><span>E-0467 · 13 proposals · nothing built</span></div>
    <p class="key">I read 117 All The Tropes categories this time (6,300 titles, 781 of them personality types) and placed 314 characters from ten games on the 136 archetypes. 262 characters fit well. The 52 that don't all point at the 13 personalities below. <b>Pick the ones to keep</b>; the rest are dropped. Gender, trait pools and temperament are my suggestions.</p>
    <div class="grid">{"".join(cards)}</div>
    <h3>Aliases: split out, drop or keep</h3><p class="key">These words sit inside a live archetype as an alias, but mean something else.</p>
    <div class="tw"><table><thead><tr><th>Alias</th><th>Now under</th><th>Proposal</th><th>Why</th></tr></thead><tbody>{alias_rows}</tbody></table></div>
    <h3>Near-duplicates you could merge</h3><p class="key">None of these pairs has a ruling from you. Pairs you already kept apart (smug tease / tease, rookie / earnest rookie, cynic / jaded and the others) are left out. Never picked for any of the 314 characters: {e(", ".join(g["neverPicked"]))}. Most are villain or comic types that party casts lack, so that alone is no reason to cut.</p>
    <div class="tw"><table><thead><tr><th>Archetypes</th><th>Why they overlap</th></tr></thead><tbody>{merge_rows}</tbody></table></div>
    <details><summary>Considered and not proposed ({len(g["consideredNotProposed"])})</summary><ul class="notes">{dropped}</ul></details>
  </section>
'''
for a, b in YOU: out = out.replace(html.escape(a), html.escape(b)).replace(a, b)
print(out)
