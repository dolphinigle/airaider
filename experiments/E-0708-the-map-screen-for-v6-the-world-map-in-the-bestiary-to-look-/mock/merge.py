"""Four sheets of raw/page/s stacked into one (raw/page/m), so that the page has 143 picture files, not 482: nice python3 mock/merge.py"""
import glob, os, re, sys; from multiprocessing import Pool; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('raw/page/m', exist_ok=True)
def one(j):
    n, L, q, k = j; I = [Image.open(f) for f in L]; I = [x.resize((1392, x.height * 1392 // x.width), Image.LANCZOS) for x in I] if n[:2] == 'pe' else I; w, h = I[0].size; al = 'A' in I[0].mode; S = Image.new('RGBA' if al else 'RGB', (w, h * k), (0, 0, 0, 0) if al else 0); [S.paste(im, (0, i * h)) for i, im in enumerate(I)]; S.save(f'raw/page/m/{n}.webp', quality=q, method=3)
A = sys.argv[1:]   # only these kinds, e.g. pe
J = [(f'en{k}', [f'raw/page/s2/en{k}-0.webp', f'raw/page/s2/en{k}-1.webp'], 50, 2) for k in range(36)]
for p, N, q in (('ev', 131, 46), ('cu', 90, 56), ('ro', 90, 46), ('re', 66, 60), ('pe', 139, 34)): J += [(f'{p}{i // 4}', [f'raw/page/s/{p}{j}.webp' for j in range(i, min(N, i + 4))], q, 4) for i in range(0, N, 4)]
if __name__ == '__main__':
    with Pool(3) as P: P.map(one, [j for j in J if not A or re.match('[a-z]+', j[0])[0] in A])
    for f in glob.glob('raw/page/s/co-*'): Image.open(f).save(f.replace('/s/', '/m/'), quality=74)
    print(len(glob.glob('raw/page/m/*')), 'files', sum(os.path.getsize(f) for f in glob.glob('raw/page/m/*')) >> 20, 'MB')
