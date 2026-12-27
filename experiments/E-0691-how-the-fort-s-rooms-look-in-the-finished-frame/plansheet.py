"""The pictures fed, for the page: python3 plansheet.py  -> raw/shots/plan-<room>.webp, and plan-heights.webp: the Market's with a ruler and each person's real height"""
import from_row as F, one_room as O, cast as C, re; from PIL import Image, ImageDraw, ImageFont
T = ["Guild Hall 3", "Shrine 3", "Embassy 4", "Market 3", "Port 1", "Watchtower 1", "Prison 2", "Kitchen 2", "War Room 4", "Garden 4 below"]; FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
def ruler(name):
    b, t, u = re.match(r'(.+) (\d)( below)?$', name).groups(); r = F.row(b, int(t), bool(u)); im = Image.open(f'{O.H}/raw/plan/solo-{F.slug(b, t, bool(u))}.png').convert('RGB'); d = ImageDraw.Draw(im)
    for (k, f), (x, hh, y, l) in zip(F.people(b), r['people']):
        q, px = C.sprite(k, f); h = q.height*.9*hh*7.2/(185*px)*O.Z; X = O.RX+x*14.4*O.Z; Y = O.RY+y*7.2*O.Z; cm = round(C.sprite(k, 'idle')[0].height/C.sprite(k, 'idle')[1]); s = f'{cm} cm'; w = d.textlength(s, font=FT); d.line([(X-60, Y-h), (X+60, Y-h)], fill=(200, 60, 20), width=5); d.rounded_rectangle([X-w/2-9, Y-h+10, X+w/2+9, Y-h+48], 8, fill=(200, 60, 20)); d.text((X, Y-h+29), s, fill='white', font=FT, anchor='mm')
        print(name, k, cm, 'cm; drawn', round(h/O.Z/7.2), '% of the room')
    return im
if __name__ == '__main__':
    for n in T: b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); s = F.slug(b, t, bool(u)); Image.open(f'{O.H}/raw/plan/solo-{s}.png').convert('RGB').save(f'{O.H}/raw/shots/plan-{s}.webp', quality=90)
    ruler("Market 3").save(f'{O.H}/raw/shots/plan-heights.webp', quality=92)
