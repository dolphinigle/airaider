"""The seven things that lie on the quests (v6-todo B46): round badges, two sheets of four in the icons' style. python3 conditions.py prompts | cut   Draw: draw-codex.sh cond-0, cond-1"""
import sys, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = {'A land in danger': "a lone tree on a hill, burning with tall orange flames, on a round dark red disc",
 "A land's good week": "a golden sun with thick rays rising behind a round green hill, on a round pale blue disc",
 'An enemy on the rise': "a white horned skull with three black spears standing up behind it, on a round orange disc",
 'A bounty on an enemy': "a white skull lying on a heap of gold coins, on a round dark green disc",
 "A faction's region": "a tall white banner with a golden star, planted on top of a hill, on a round violet disc",
 'Blood Moon': "a huge full red moon behind thin black clouds, on a round black disc",
 'Dread Fog': "a pale ghostly face with hollow eyes made of curling fog, on a round blue-grey disc",
 'spare: A bounty on an enemy': "a paper notice with a white skull on it, a dagger stuck through its top, on a round dark green disc"}
if __name__ == '__main__':
    if sys.argv[1] == 'prompts':
        L = list(B.values()); T = open('prompts/orb-0.txt').read().split('\n\n')   # icons4's words, taken from a finished sheet: importing prompts.py writes old prompts again
        for i in (0, 1): a, b, c, d = L[i * 4:i * 4 + 4]; T[2] = f'Top left: {a}. Top right: {b}. Bottom left: {c}. Bottom right: {d}.'; open(f'prompts/cond-{i}.txt', 'w').write('\n\n'.join(T))
    else:
        import all as a
        for i in (0, 1): print(a.cut(f'cond-{i}') or f'cond-{i} fine')
        s = open('where.json').read().rstrip(); W = json.loads(s)
        N = [f'"Quest conditions / {n}": "cond-{i // 4}-{i % 4}"' for i, n in enumerate(B) if ':' not in n and f'Quest conditions / {n}' not in W]
        if N: open('where.json', 'w').write(s[:-1].rstrip() + ',\n' + ',\n'.join(N) + '\n}\n')
