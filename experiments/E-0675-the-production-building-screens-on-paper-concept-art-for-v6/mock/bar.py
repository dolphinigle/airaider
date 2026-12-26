"""The game's top bar, the same on every working screen: the drawn bar (E-0673 join3.py -> raw/look/s-bar-e.png, bar-at.json: where each thing stands and what it is, shown on hover). from bar import bar"""
import glob, json
from PIL import Image
CSS = "#bar{position:absolute;left:0;top:0;width:1920px;height:54px;z-index:5;filter:drop-shadow(0 3px 4px #0007)}#bar.b2{height:48px}#bar img{position:absolute;left:0;top:0}#bar span{position:absolute;top:0;height:100%}#ew{position:absolute;right:26px;top:43px;width:216px;height:94px;z-index:4;filter:drop-shadow(0 4px 4px #0009)}#ew b{position:absolute;left:0;top:30px;width:216px;height:64px;display:grid;place-items:center;padding-bottom:5px;color:#fff3d8;font-size:36px;font-weight:800;line-height:1;background-size:100% 100%;text-shadow:0 2px 0 #571a0e}#ew svg{position:absolute;left:0;top:0}#ew:hover{filter:brightness(1.15) drop-shadow(0 4px 4px #0009)}#ew:active{transform:translateY(2px)}"
def sign(url): # End Week, on the fort's screen only: a carved red board hanging on two chains from under the bar, at the top right
    ring = lambda x, y, w, h: f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{h}" rx="{w / 2}" fill="none" stroke="#1c120b" stroke-width="9"/><rect x="{x - w / 2}" y="{y}" width="{w}" height="{h}" rx="{w / 2}" fill="none" stroke="#a9a294" stroke-width="4.4"/><path d="M{x - w / 2 - 1} {y + h * .65}V{y + h * .3}" stroke="#ece6d6" stroke-width="1.6" stroke-linecap="round"/>'
    side = lambda x, y, h: f'<rect x="{x - 4.5}" y="{y}" width="9" height="{h}" rx="4.5" fill="#1c120b"/><rect x="{x - 2.2}" y="{y + 2.4}" width="4.4" height="{h - 4.8}" rx="2.2" fill="#a9a294"/>'
    ch = ''.join(ring(x, -8, 13, 19) + ring(x, 20, 13, 19) + side(x, 6, 20) + f'<circle cx="{x}" cy="41" r="5.5" fill="#1c120b"/><circle cx="{x}" cy="40" r="2.6" fill="#c9c2b2"/>' for x in (32, 184)); return f'<button id="ew" aria-label="End Week"><b style="background-image:url({url})">End Week</b><svg width="216" height="50">{ch}</svg></button>'
def bar(put, icon): # window.BAR: bar 1 (join3.py), window.BAR2: bar 2, drawn whole by the AI (join5.py)
    L = glob.glob('../E-0673-*')[0] + '/raw/look/'; o = ';window.BARCSS=' + json.dumps(CSS)
    for v, k, f, at in (('BAR', 'b-bar', 's-bar-e', 'bar-at'), ('BAR2', 'b-bar2', 'w-bar-p', 'w-at')):
        put(k, Image.open(L + f + '.png').convert('RGB'), 96)
        o += f';window.{v}=\'<img alt="" src="\'+ART["{k}"]+\'">\'+' + json.dumps(''.join(f'<span style="left:{a}px;width:{b - a}px" data-tip="{t}"></span>' for a, b, t in json.load(open(L + at + '.json')))) 
    return o + ';\n'
