"""python3 widths.py: how wide each line is against its box on the accepted paper (advert .1185 of the screen, small news .129, font 1.09%, padding .4% a side)"""
import make; from PIL import ImageFont
F = ImageFont.truetype('../../v6/apps/game/fonts/old-standard/OldStandard-Bold.ttf', 1090); bad = {l.split('|')[0].strip() for l in open('tables/bad.txt')}
for t, w in (('advert', 11.85 - .8), ('news', 12.9 - .1)):
    r = sorted(((F.getlength(make.T[k][0]) / 1000 / w, make.T[k][0], k) for k in make.K if make.kind(k) == t and k not in bad), reverse=True)
    over = [x for x in r if x[0] > 1]; print(t, len(r), 'too wide', len(over), 'widest', [(round(a, 2), b) for a, b, _ in r[:4]], 'smallest font for all', round(1.09 / r[0][0], 2)); print('  accepted ones too wide:', [b for a, b, k in over if make.T[k] and k in {i for s in ('sheet1','sheet2','sheet3','sheet4','news1') for i in make.SHEETS[s]}])
