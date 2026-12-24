# Round 40: "Who stays" as finished pictures over the layouts of shots40.cjs. Writes prompts/c40-*, raw/refs/r40/people.png and jobs40.txt
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); L = 'raw/refs/r40/'; MET = json.load(open(H + '/mock/met.json'))
HEAD = '''A screenshot of a finished desktop game, 16:9 landscape, 1920 x 1080: the page where the player looks over everybody waiting at the company's fort and decides who may stay, in a fantasy mercenary company management game. Recruits and captives wait together in one list.

The first attached picture is a working mockup of this very screen. It decides what is on the screen and where: every panel, row, portrait, icon, number and word, at the same place and the same size. Its panels, buttons and lettering are only placeholders; paint them as the finished, polished game.

The second attached picture is a finished screen of the same game: take its dark see-through panels with a thin warm gold edge line, its bold serif lettering in normal upper and lower case, its round dark buttons and its glossy painted icons with a dark outline.

The third attached picture shows the eight portraits of the list large, four in a row, in the list's order: first row Silvan, Odile, Ilyra, Jaro; second row Renji, Runa, Vashti, Polona. The portrait in each row of the list is exactly that picture: the same face, hair, expression, turn of the head and background.

The fourth attached picture shows the list of the mockup large: read its names, icons and numbers there.

Behind everything, the fort's stone entrance hall at night, very dark and softly out of focus, down to the bottom edge.'''
TOP = '''The top bar, one line: a round dark button with a back arrow; five rounded buttons edged in the star colours, a number with a gold star and a small dark count: 5★ 1 in gold, 4★ 1 in purple, 3★ 7 in blue, 2★ 25 in green, 1★ 6 in grey; a button "Recruits" 24 with crossed swords on a gold disc; a button "Captives" 16 with a pair of iron cuffs on a steel-blue disc; a button "Skill"; {leaving}at the far right two dark counters: a bed icon 7/12 and a barred-window icon 4/8.'''
LIST = '''On the right the list, seven full rows and the top of an eighth cut off by the bottom edge, a slim scroll bar beside it. Every row: at its left end an upright band from top to bottom with the mark of what they are, crossed swords on gold for a recruit, a pair of open iron cuffs joined by a short chain on steel blue for a captive; then the portrait in a square frame of their star colour (five gold, four purple, three blue); then three lines: the name, with an hourglass and the weeks left at the right; big gold stars, with two small round icons for race and gender at the right; a line of painted skill icons, each with its number, the first one lit by a gold frame, and at the right end the lit icon of one attribute with its number. A recruit's row is dark warm brown, a captive's row steel blue. The rows, each skill as its icon from the mockup and its number, never the skill's name:
{rows}'''
ROWS = [('Silvan', 'recruit', '3', 'five', '5 4 3 3', '11.6'), ('Odile', 'captive', '3', 'four', '4 3 2 2', '11.3'), ('Ilyra', 'recruit', '3', 'three', '3 2 2 1', '11.2'), ('Jaro', 'captive', '3', 'three', '3 2 2 1', '8.4'), ('Renji', 'recruit', '3', 'three', '3 2 2 1', '7.6'), ('Runa', 'captive', '3', 'three', '3 2 2', '10.3'), ('Vashti', 'recruit', '1', 'three', '3 2 1', '12.4')]
SKN = {n: u['sk'] for k in ('recruit', 'captive') for u in MET[k] for n in [u['n']]}
def rows(sel, out=()):
    o = []
    for n, k, w, s, sk, at in ROWS:
        gone = {'recruit': 'Leaves', 'captive': 'Goes free'}[k]
        o.append(f'"{n}", {k}, ' + (f'no hourglass but a red tag "{gone}", the name struck through, portrait and skills greyed' if n in out else f'hourglass {w}' + (' on a red tag' if w == '1' else '')) + f', {s} stars, skills ' + ', '.join(f'{a} {b}' for a, b in SKN[n]) + f', attribute {at}' + ('; this row is the chosen one, lighter, with a white outline' if n == sel else '') + '.')
    return '\n'.join(o + ['"Polona Oleksiej", recruit, hourglass 2, three stars: only its top part shows.'])
CARD = '''On the left the big card, a wide dark panel. Its left part is the tall framed painting of the mockup: {who}, a finely drawn illustration, the same picture, pose, face and clothes, in a broad painted border band in {frame} with a fine cream inner line; across its foot a plate with {mark}.{band}
Its right part, from the top: a cream speech bubble with dark letters: "{say}"; a line with a small round level badge "1", the race and gender icons, the name "{n}" large, and an hourglass with 3 at the right; {stars} very large gold stars; a group of small rounded tags, each with its painted icon and its word: {traits}; the main skill, a wide bar lit in gold with its icon, "{main}", {stars} gold stars and the icon of the attribute it works from; under it the other skills, two in a line, each with icon, name and number with a star: {skills}; the five attributes side by side, a flexed arm {a0}, a feather {a1}, an open book {a2}, a theatre mask {a3}, a heart {a4}, the {lit} one lit with the same gold frame as the main skill; a line with the attack's icon, {atk}; at the bottom two big buttons side by side, a dark one {no} and a wider polished gold one "{yes}".'''
END = '''Every person is a grown adult with a mature face and an adult build. Everything is sharp and richly painted, in the calm serious look of the second picture. All lettering is horizontal, crisp and easy to read, spelled exactly as quoted: Silvan, Odile, Ilyra, Jaro, Renji, Runa, Vashti. The only words and numbers are those quoted here; stars are plain gold five-pointed stars. No headings, no other text, no mouse pointer.

Background: opaque, painted to every edge.'''
REC, CAP = 'crossed swords and the word "Recruit" on gold', 'a pair of open iron cuffs and the word "Captive" on steel blue'
silvan = dict(who='Silvan, a furry wolf man with a wolf\'s head and muzzle', frame='amber gold', mark=REC, band='', say='My salon burned down, so I need work.', n='Silvan', stars='five', traits='"Thief", "Lustful", "Humble", "Patient", "Bow", "Optimist"', main='Roguery', skills='"Ranged" 4, "Negotiation" 3, "Athletics" 3', a0=11.4, a1=11.6, a2=7.2, a3=10.5, a4=11.8, lit='second', atk='"Stun", "14 every 3s" and a small tag "Heavy"', no='"Dismiss"', yes='Hire')
odile = dict(who='Odile, a grown western woman, a captive mage', frame='deep purple', mark=CAP, band='', say='You put five seals on it? I only needed one.', n='Odile', stars='four', traits='"Scholar", "Zealous", "Greedy", "Gregarious", "Dark", "Pessimist"', main='Magic', skills='"Lore" 3, "Artistry" 2, "Spirit" 2', a0=9.7, a1=9.6, a2=11.3, a3=10.1, a4=8.6, lit='third', atk='"Area Stun", "4.7 every 2s to every foe" and two small tags "Strengthening" and "Weakening"', no='"Let go"', yes='Capture')
ilyra = dict(who='Ilyra, a grown elf woman with pointed ears, an archer', frame='rich blue', mark=REC, band=' Across the middle of the painting, below her face, lies a deep red band with the words "Leaves" large and "at week\'s end" small under it.', say='I walked here from the forest. It took nine days.', n='Ilyra', stars='three', traits='"Hunter", "Zealous", "Chaste", "Greedy", "Bow"', main='Ranged', skills='"Nature" 2, "Survival" 2, "Artistry" 1', a0=9.9, a1=11.2, a2=9, a3=10.5, a4=9.7, lit='second', atk='"Weaken", "9.5 every 2s" and a small tag "Executioner"', no='with a round undo arrow and "Undo"', yes='Hire')
P = {'recruit': (silvan, 'Silvan', ()), 'captive': (odile, 'Odile', ()), 'marked': (ilyra, 'Ilyra', ('Ilyra', 'Runa'))}
ids = ['wolfkin-man--roguery-4', 'westerner-woman--thrall-magic-2', 'elf-woman--bow-4', 'southerner-man--thrall-melee-3', 'easterner-man--frost-3', 'wolfkin-woman--thrall-survival-4', 'dragonkin-woman--intimidation-3', None]
pol = next(u for u in json.load(open(H + '/mock/met.json'))['recruit'] if u['n'] == 'Polona')['art'].replace('/', '--')
S = Image.new('RGB', (1640, 820), '#efe6d2')
for n, i in enumerate(ids): S.paste(Image.open(f'{H}/mock/art/pk-{i or pol}-f.webp').convert('RGB').resize((400, 400), Image.LANCZOS), (n % 4 * 410 + 5, n // 4 * 410 + 5))
S.save(f'{H}/{L}people.png'); J = []
for k, (c, sel, out) in P.items():
    t = [HEAD, TOP.format(leaving='a red button "Leaving" 2; ' if out else ''), CARD.format(**c), LIST.format(rows=rows(sel, out)), END]
    open(f'{H}/prompts/c40-{k}-b.txt', 'w').write('\n\n'.join(t) + '\n'); R = [f'{L}{k}.png', 'raw/refs/r33/ui.jpg', f'{L}people.png', f'{L}{k}-list.png']; assert all(os.path.exists(f'{H}/{r}') for r in R), R
    J.append(' '.join([f'c40-{k}-b'] + R))
open(H + '/jobs40.txt', 'w').write('\n'.join(J) + '\n')
