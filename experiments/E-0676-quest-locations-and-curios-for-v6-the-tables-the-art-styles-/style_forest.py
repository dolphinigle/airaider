"""E-0676: the forest room in three other art styles (the designer: "is there a way to make them prettier via arstyle?"), with the same mercs before each -> raw/round3/pilot/sty-<n>.webp. The prompts: prompts/sty-r001x4a..c.txt"""
import stills as S
V = [('q001-r4', 'As it is now', 'The game\'s own illustration style.'), ('sty-r001x4a', '1. Anime film background', 'Soft gouache, no outlines, big calm shapes.'), ('sty-r001x4b', '2. Oil painting', 'Romantic, glowing light, visible brushwork.'), ('sty-r001x4c', '3. Same style, freer brief', 'The style of now, but the artist gets only the idea and designs the rest.')]
def make():
    q, d = S.CUR['q001-w1']; r = next(r for r in d['rooms'] if r.get('picture') == 'q001-r4')
    for i, (p, *_) in enumerate(V): r['picture'] = p; S.still('q001-w1', out=f'sty-{i}'); S.Image.open(f'raw/play/final/sty-{i}-a.jpg').save(f'raw/round3/pilot/sty-{i}.webp', quality=90)
    r['picture'] = 'q001-r4'
if __name__ == '__main__': make(); print('done')
