"""The 36 enemy types' icons, four to a sheet: python3 prompts.py -> table.json (for the art gate), prompts/y-0..8.txt. The wording is E-0670's icons4, plus one line: heads from the front."""
import json
T = [[c.strip() for c in l.split('|')] for l in open('table.txt') if l.strip() and l[0] != '#']; assert len(T) == 36
SHEETS = [T[i::9] for i in range(9)]   # every ninth, so the four on a sheet are unlike each other
def prompt(L): return f"""Four icons for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, two rows of two, every icon the same size with wide clear gaps between them.

Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks printed under the lines. All four look made by the same hand.

Top left: {L[0]}. Top right: {L[1]}. Bottom left: {L[2]}. Bottom right: {L[3]}.

Each icon is one bold head seen from the front, with a simple shape, easy to know at the size of a fingernail. No lettering, no frames, no badges, no cast shadows on the ground. Everything around the heads is fully transparent."""
if __name__ == '__main__':
    json.dump([dict(id=f'y-{k}', concept=', '.join(r[0] for r in S), artConcept='; '.join(r[2] for r in S)) for k, S in enumerate(SHEETS)], open('table.json', 'w'), indent=1, ensure_ascii=False)
    for k, S in enumerate(SHEETS): open(f'prompts/y-{k}.txt', 'w').write(prompt([r[2] for r in S]))
