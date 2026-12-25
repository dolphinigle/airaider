"""The prompt of a row (woodcut, styles.py): python3 prompts.py TABLE/JOB.. -> prompts/pd-TABLE--JOB.txt and jobs-pd.txt"""
import json, os, sys; os.chdir(os.path.dirname(os.path.abspath(__file__)))
def text(x): return f'A decoration for the background of a sheet of paper, 1:1 square, seen flat: a line drawing like a fine old woodcut. {x["picture"]} Around the edges grow {x["plants"]}.\n\nThe animal is very large and shown whole, toward the right of the sheet; its head is in the middle of its height, its face clear and easy to know. The things beside it are large and simple. The lowest tenth of the sheet holds only plants. The plants grow from there along the right edge, the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges.\n\nClear confident lines, open and airy. Much of the sheet stays empty white, no large filled areas.\n\nThe drawing is printed with one ink, pure black, on pure white: no grey, no colour.\n\nNo words, no letters, no frame. Background: pure white, opaque.'
if __name__ == '__main__':
    L = []
    for a in sys.argv[1:]:
        t, k = a.split('/'); x = next(x for x in json.load(open(f'table/{t}.json')) if x['job'] == k); i = f'pd-{t}--{k}'; open(f'prompts/{i}.txt', 'w').write(text(x)); L.append(i + '\n')
    open('jobs-pd.txt', 'w').writelines(L); print(len(L), 'prompts')
