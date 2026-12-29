"""The second, one-by-one tropes check (raw/tropes2/answers.json) into archetypes.md + archetypes.json, with Claude's overrules; the voices go to keywords.txt. Run once."""
import json, re, pathlib, subprocess
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]; A = json.loads((H/'raw/tropes2/answers.json').read_text()); j = R/'tools/pools/archetypes.json'; p = R/'docs/design/archetypes.md'
B = json.loads((H/'raw/tropes2/archetypes-before.json').read_text())
A['delinquent'] = ['right (checked by Claude)', '=', '=', '=', '=', '=']
def o(k, i, v): A[k][i] = v
# the designer's rulings (D-1103 points 1384, 1387, 2776): thralls never ask or bargain for freedom, nothing clever, the empty one is weird
o('thrall: Defiant', 1, '='); o('thrall: Defiant', 2, 'Loud, sharp and unbowed. Answers back, stares back, does the work in the end and says what they think of it. Never begs, and will not call you "master".')
o('thrall: Defiant', 3, 'Put to work: "Fine, I\'ll carry it. I\'m still not calling you master."')
o('thrall: Protector', 2, 'Firm and polite, and hard as iron when one of the others is threatened. Asks for them, never for themselves, and offers to go in their place. Gives their word for people.')
o('thrall: Protector', 3, 'Taken on a quest: "Let me go instead. The old man can\'t march."')
o('thrall: Charmer', 3, '='); o('empty one', 3, '=')
o('outsider', 2, 'Polite and serious, in a foreign, slightly wrong English that is always clear: "I am having hunger", "Is this a joke? I will laugh". Compares everything with home: "In my country...". Takes sayings word for word.')
# voices: no accent before the designer answers; nothing a voice cannot show; nobody the double of a neighbour
V = {k: [v[4], v[5]] for k, v in A.items()}
V['gentleman'][0] = '='; V['empty one'][1] = '20 / monotone, thin / friendly but hollow, never quite right'
V['schemer'] = ['50 / rich, velvety / calm, sly and quietly amused', '40 / velvety, mellow / calm, sly and quietly amused']
V['paper tiger'] = ['40 / booming, raspy / loud tough threats, nervous underneath, close to cracking', '20 / raspy, full-voiced / loud tough threats, nervous underneath, close to cracking']
V['tease'][1] = '20 / resonant, animated / friendly and playful, always near a laugh'
V['hajidere'][1] = '20 / high, fast-paced / friendly, then flustered and terribly embarrassed'
if __name__ == '__main__':
    D = json.loads(j.read_text()); s = p.read_text(); n = dict(who=0, talks=0, lines=0)
    for k, v in A.items():
        th = k.startswith('thrall: '); cut = s.index('\n## Thralls'); nm = k.replace('thrall: ', '')
        m = [x for x in re.finditer(r'^### '+re.escape(nm)+r'(?: \(.+ only\))?$', s, re.M) if (x.start() > cut) == th]; assert len(m) == 1, (k, len(m))
        a = m[0].start(); b = s.find('\n### ', a+5); b = len(s) if b < 0 else b; e = s[a:b]
        for i, f in ((1, 'who'), (2, 'talks')):
            if v[i] != '=': assert e.count(D[k][f]) == 1, (k, f); e = e.replace(D[k][f], v[i]); D[k][f] = v[i]; n[f] += 1
        if v[3] != '=':
            for mo, t in re.findall(r'([A-Z][^:;"]+): "([^"]+)"', v[3]):
                x = f'- {mo}: "{D[k]["lines"][mo]}"'; assert e.count(x) == 1, (k, mo); e = e.replace(x, f'- {mo}: "{t}"'); D[k]['lines'][mo] = t; n['lines'] += 1
        s = s[:a]+e+s[b:]
    p.write_text(s); j.write_text(json.dumps(D, ensure_ascii=False, indent=1)); print(n)
    (H/'raw/tropes2/set.txt').write_text('\n'.join(f'{k}|{m}|{w}' for k, (m, w) in V.items() if m != '=' or w != '=')+'\n')
    print(subprocess.run(['python3', 'set.py', 'raw/tropes2/set.txt'], cwd=H, capture_output=True, text=True))
