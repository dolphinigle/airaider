"""The game's top bar, the same on every working screen: the drawn bar (E-0673 join3.py -> raw/look/s-bar-e.png, bar-at.json: where each thing stands and what it is, shown on hover). from bar import bar"""
import glob, json
from PIL import Image
CSS = "#bar{position:absolute;left:0;top:0;width:1920px;height:54px;z-index:5;filter:drop-shadow(0 3px 4px #0007)}#bar img{position:absolute;left:0;top:0}#bar span{position:absolute;top:0;height:54px}"
def bar(put, icon):
    L = glob.glob('../E-0673-*')[0] + '/raw/look/'; put('b-bar', Image.open(L + 's-bar-e.png').convert('RGB'), 96)
    return ';window.BARCSS=' + json.dumps(CSS) + ';window.BAR=\'<img alt="" src="\'+ART["b-bar"]+\'">\'+' + json.dumps(''.join(f'<span style="left:{a}px;width:{b - a}px" data-tip="{t}"></span>' for a, b, t in json.load(open(L + 'bar-at.json')))) + ';\n'
