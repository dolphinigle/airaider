"""The game's top bar, the same on every working screen (E-0673 round 10): blank drawn paper, the accepted icons (E-0670), numbers as text -> pictures b-* and window.BAR, window.BARCSS. from bar import bar"""
import glob
from PIL import Image
N = dict(date='Time / Autumn', raid='Quest and route / Raid', gold='Company numbers / Gold', gem='Company numbers / Prestige', merc='What a unit is or does / Merc', morale='Company numbers / Morale', people='Company numbers / Manpower', thrall='What a unit is or does / Thrall', terror='Company numbers / Terror', control='Company numbers / Control', defi='Company numbers / Defiance', held='Company numbers / Captives held', hurt='Company numbers / Injuries', leave='What a unit is or does / Will leave')
# the week shown: icon, number, the week's change, what it is (on hover); a group is a list; v5's top bar with its captives and its Control against Defiance
G = [[('date', 'Week 14', '', 'Week 14, autumn'), ('raid', '2 weeks', '', 'Next: a raid on the fort, in 2 weeks')],
     [('tier', '3', '', 'Prestige tier 3'), ('gold', '1,240', '', 'Gold'), ('gem', '46', '+6', 'Free Prestige: 46, 6 more after this week')],
     [('merc', '12', '', '12 mercs'), ('morale', '7.5', '+0.3', "The mercs' average Morale: 7.5, 0.3 more after this week"), ('people', '16/18', '', 'Manpower: 16 of 18 used')],
     [('thrall', '8', '', '8 thralls'), ('terror', '5.6', '\u22120.2', "The thralls' average Terror: 5.6, 0.2 less after this week"), ('held', '2/4', '', 'Captives: 2, in 4 cells')],
     [('vs', '12', '9', "Control 12 against the thralls' Defiance 9: held")],
     [('hurt', '2', '', '2 injured'), ('leave', '1', '', '1 merc will leave soon')]]
CSS = """#bar{position:absolute;left:0;top:0;width:1920px;height:54px;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:0 14px 3px 14px;background-size:1920px 54px;filter:drop-shadow(0 3px 4px #0007);font-size:27px;font-weight:800;white-space:nowrap}
#bar>span{display:flex;flex:none;align-items:center;gap:12px}#bar>u{width:2px;height:30px;background:#6e503080}#bar .q{display:flex;align-items:center;gap:3px;height:50px}#bar .q>img{width:38px;height:38px}#bar small{font-size:20px;font-weight:800;margin-left:3px}#bar .al{color:#a01d12}#bar .q>i{font-size:20px;font-weight:600;color:#6d5538;margin:0 1px}
#bar .ti,#bar .ew,#bar .st{height:46px;background-size:auto 100%;background-position:50% 50%;background-repeat:no-repeat;mix-blend-mode:multiply;flex:none}#bar .ti{width:36px;height:42px}#bar .ew{width:109px}#bar .st{width:36px;height:40px}#bar .ew:hover,#bar .st:hover{filter:brightness(1.15)}#bar .q>i{margin:0 5px 0 6px;font-size:22px}"""
def bar(put, icon):
    L = glob.glob('../E-0673-*')[0] + '/raw/look/'
    for k, n in N.items(): icon('b-' + k, n, 88)
    put('b-paper', Image.open(L + 'bar-paper.png'), 95); put('b-tier', Image.open(L + 'bar-shield.png').convert('RGB'), 95); put('b-end', Image.open(L + 'bar-end.png').convert('RGB'), 95); put('b-gear', Image.open(L + 'bar-gear.png').convert('RGB'), 95)
    im = lambda k: f'<img src="${{b-{k}}}" alt="">'
    def q(k, n, d, t):
        if k == 'tier': return f'<span class="ti" data-tip="{t}" style="background-image:url(${{b-tier}})"></span>'
        if k == 'vs': return f'<span class="q" data-tip="{t}">{im("control")}<b class="up">{n}</b><i>vs</i>{im("defi")}{d}</span>'
        return f'<span class="q{" al" if k in ("raid", "hurt", "leave") else ""}" data-tip="{t}">{im(k)}{n}' + (f'<small class="{"up" if d[0] == "+" else "dn"}">{d}</small>' if d else '') + '</span>'
    h = '<u></u>'.join('<span>' + ''.join(q(*x) for x in g) + '</span>' for g in G) + f'<span><button class="ew" aria-label="End Week" data-tip="End the week" style="background-image:url(${{b-end}})"></button><button class="st" aria-label="Settings" data-tip="Settings" style="background-image:url(${{b-gear}})"></button></span>'
    import json; return ';window.BARCSS=' + json.dumps(CSS) + ';window.BAR=' + json.dumps(h) + ".replace(/\\$\\{([\\w-]+)\\}/g,(m,k)=>ART[k]);\n"
