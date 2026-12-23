"""What the splash prompt calls a wolfkin man: "a furry anthro wolf" stood on every one of them; now his own animal from cast.json (D-1103 point 2097)."""
import json, os, re
C = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/cast.json'))
def name(i):
    a = C[i]['animal']
    if a == 'big dog': m = re.search(r'Newfoundland|Leonberger|Great Dane|(?:Tibetan |Bull)?[Mm]astiff|Cane Corso|Bernese(?: mountain dog)?|(?:Irish )?[Ww]olfhound|Ridgeback|Anatolian(?: shepherd)?|Great Pyrenees|\w+ (?:dog|hound|shepherd)', C[i]['note'] + ' ' + C[i]['why']); assert m, i; a = m.group(0)
    return a + ' dog' if a in ('husky', 'malamute', 'Samoyed', 'Doberman', 'Rottweiler', 'Saint Bernard') else a
def own(i, p): a = 'a furry anthro wolf'; assert p.count(a) == 1, i; return p.replace(a, 'a furry anthro ' + name(i))
