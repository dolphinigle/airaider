"""The game's top bar, the same on every working screen: the drawn bar (E-0673 join3.py -> raw/look/s-bar-e.png, bar-at.json: where each thing stands and what it is, shown on hover). from bar import bar"""
import glob, json
from PIL import Image
CSS = "#bar{position:absolute;left:0;top:0;width:1920px;height:54px;z-index:5;filter:drop-shadow(0 3px 4px #0007)}#bar.b2{height:48px}#bar img{position:absolute;left:0;top:0}#bar span{position:absolute;top:0;height:100%}#bar .ew{position:absolute;right:0;top:0;width:214px;height:100%;color:#fff3d8;font-size:34px;font-weight:800;padding-bottom:4px;background-size:100% 100%;text-shadow:0 2px 0 #571a0e}#bar.b2 .ew{width:196px;font-size:31px;padding-bottom:3px}#bar .ew:hover{filter:brightness(1.18)}#bar .ew:active{padding-bottom:0}"
def bar(put, icon): # window.BAR: bar 1 (join3.py), window.BAR2: bar 2, drawn whole by the AI (join5.py)
    L = glob.glob('../E-0673-*')[0] + '/raw/look/'; o = ';window.BARCSS=' + json.dumps(CSS)
    for v, k, f, at in (('BAR', 'b-bar', 's-bar-e', 'bar-at'), ('BAR2', 'b-bar2', 'w-bar-p', 'w-at')):
        put(k, Image.open(L + f + '.png').convert('RGB'), 96); put('b-ew', Image.open(L + 'bar-ew.png'), 96)
        o += f';window.{v}=\'<img alt="" src="\'+ART["{k}"]+\'">\'+' + json.dumps(''.join(f'<span style="left:{a}px;width:{b - a}px" data-tip="{t}"></span>' for a, b, t in json.load(open(L + at + '.json')))) + '+\'<button class="ew" data-tip="End the week" style="background-image:url(\'+ART["b-ew"]+\')">End Week</button>\''
    return o + ';\n'
