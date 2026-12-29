"""The tab "The table" of the voices page (E-0749 page.py imports it)"""
import html, variety as V
e = html.escape; T = V.read(V.H/'table.txt'); P = list(dict.fromkeys(p for p, _ in T))
name = lambda p: (lambda s: s[0].upper()+s[1:])(p.replace('thrall: ', ''))+(' (thrall)' if 'thrall' in p else '')
cell = lambda L: ''.join(f"<q>{e(t)}{f'<small>{e(d)}</small>' if d else ''}</q>" for t, d in L)
def table(cls, head, rows): return f'<table class="{cls}"><thead><tr>'+''.join(f'<th>{h}</th>' for h in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td data-l="{h}">{c}</td>' if i else f'<td>{c}</td>' for i, (h, c) in enumerate(zip(head, r)))+'</tr>' for r in rows)+'</tbody></table>'
STEPS = [('<b>1. The voices</b>', 'One sentence each: age, texture, personality. Gemini makes the voice from it.', 'All 383 read side by side, before any other text'),
 ('<b>2. The texts</b>', '25 kinds of noise, 50 clips: the words, and a direction of one to four words where the words leave the feeling open.', 'A few from every group first, then all'),
 ('<b>3. The recording</b>', 'Code adds "attacking an enemy", "hit by an enemy" and "struck down by an enemy".', 'A few sets of every batch')]
CHECKS = [('Voices', 'Two alike in one group', 'Never the same age and the same texture ("thirties, low") for two men or two women of one group', 'Code'),
 ('Voices', 'One sound too common', 'A texture word in at most 1 in 10 voices; the same age and texture together in at most 6', 'Code'),
 ('Voices', 'Two that sound alike', 'Pitch, speed and brightness are measured; the closest pairs are listened to and made again if needed', 'Code, then ears'),
 ('Inside a set', 'Words said twice', 'Never. At most 5 clips open with the same word', 'Code'),
 ('Between sets', 'Their own lines: Hello, Given a job, Sent on a quest, Knocked out', 'The same line in at most 4 of the 383 sets, never twice in one group, never both him and her', 'Code'),
 ('Between sets', 'Everyday words: "Listen.", "Thank you."', 'In at most 1 in 4 sets. Free: bare sounds ("Hmm...", "Oh!", "What?!") and the grunts of a fight', 'Code'),
 ('Between sets', 'Two sets alike', 'At most 12 lines the same', 'Code'),
 ('Between sets', 'The same idea in other words', 'One kind of noise read across all sets at once, such as all 1,149 Hellos', 'A reader'),
 ('Personality', 'Guess who', 'A reader gets a set without its name and picks who it is from the group. Picked wrong: the set is written again', 'A reader'),
 ('Sense', 'Fits any text', 'Each clip is put in front of three very different lines of its kind, and must fit all three. No object, no reason, nobody named', 'A reader')]
def body():
    h = '<h2>How it is filled</h2>'+table('d s', ['Step', 'What is written', 'What you see'], STEPS)
    h += '<h2>1. The voices</h2><p class="lead">Six examples, new ones.</p>'+table('d', ['Who', 'Him', 'Her'], [[f'<b>{e(name(p))}</b>', e(T[p, 'man']['Voice']), e(T[p, 'woman']['Voice'])] for p in P])
    h += '<h2>2. The texts</h2><p class="lead">The same three, whole. He and she are one kind of person, with their own words. The direction stands small beside the words.</p>'
    for p in P: h += f'<details{" open" if p == P[0] else ""}><summary>{e(name(p))}</summary><p class="lead">{e(V.voices.DOC[p]["who"])}</p>'+table('d', ['Noise', 'Him', 'Her'], [[f'<b>{k}</b>', cell(T[p, 'man'][k]), cell(T[p, 'woman'][k])] for k in V.KINDS])+'</details>'
    return h+'<h2>3. The variety checks</h2>'+table('d c', ['Where', 'What it looks for', 'The limit', 'Who checks'], [[f'<b>{a}</b>', b, c, d] for a, b, c, d in CHECKS])
TAB = dict(id='table', name='The table', kind='design', lead='How the voices and texts of all 383 sets are written and checked, with three personalities as examples. Nothing here is recorded yet.', html=body())
