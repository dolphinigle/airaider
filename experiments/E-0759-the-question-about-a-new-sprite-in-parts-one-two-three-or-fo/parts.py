"""The sprite question of E-0738 in parts, its own words sorted by subject. parts(way) -> the questions of one way of splitting; text(part, k, ...) -> the words for row k.
  body    where the body is: 13 points, eyes, what holds it up, others, stay, wrong (and the height, row 0)
  hands   what it holds and where that hits: items, glow, behind, in the air, swing, contact, attack, leaves, sameHand, thing
  life    what lives by itself: effects, stream
  sway    what sways in the standing picture (E-0744 swaylook.py asks it on one big picture)"""
import sys, os, glob, re; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0738-*')[0]); import question as Q
B = re.split(r'\n(?=- )', Q.HEAD); INTRO = B[0]; TOPIC = {re.search(r'"(\w+)"', b)[1]: b.rstrip('\n') for b in B[1:]}; assert list(TOPIC) == ['points', 'eyes', 'items', 'glow', 'behind', 'loose', 'still', 'others', 'air', 'stream', 'effects'], list(TOPIC)
HAS = {'body': ['points', 'eyes', 'still', 'others'], 'hands': ['items', 'glow', 'behind', 'air'], 'life': ['stream', 'effects'], 'sway': []}
WAYS = {'2': [['body', 'hands'], ['life']], '3': [['body'], ['hands'], ['life']]}      # and the swaying apart in both
SAMPLE = {'points': '"points": {{"crown": [815, 420], "waist": [800, 600], "footL": "hidden", "ground": [790, 702]}}', 'eyes': '"eyes": [[820, 455]]', 'items': '"items": [{{"slot": "main", "hand": "R", "shape": "haft", "grip": [850, 560], "base": [930, 580], "head": [960, 590], "glow": [[945, 585, 24]]%s}}]', 'behind': '"behind": []', 'still': '"still": []', 'others': '"others": []', 'air': '"air": []', 'stream': '"stream": null', 'effects': '"effects": []'}
HANDS = 'A hand is named by its arm: "L" is the hand of the arm that starts at the shoulder further left in the picture, "R" of the one further right, wherever the hand itself is.\n'
def text(parts, k, roles, size, types, hint=''):
    p = Q.PAIRS.get(k); keys = [t for x in parts for t in HAS[x]]; q = INTRO.replace('For every cell give:', (HANDS if 'hands' in parts and 'body' not in parts else '') + 'For every cell give:') + '\n' + '\n'.join(TOPIC[t] for t in keys) + '\n'; hands = 'hands' in parts; body = 'body' in parts
    if hands: q += (Q.SWING.replace('{a}', p[0]).replace('{b}', p[1]) if k == 2 else '') + {0: Q.CONTACT, 1: Q.CONTACT, 2: Q.SHOT}[k]
    top = ''; add = []; ST, SA = (Q.PAIR.split('\n- "sameHand"')[0], '- "sameHand"' + Q.PAIR.split('\n- "sameHand"')[1])
    if body: add.append(Q.TOP.split('At the top level, beside "cells", also give:\n')[1]); top += ', "wrong": ""'
    if p and body: add.append(ST + '\n'); top += ', "stay": {{"part": "right foot", "%s": [410, 700], "%s": [805, 700], "travels": false}}' % p
    if p and hands: add.append(SA); top += ', "sameHand": true'
    if k == 1 and hands: add.append(Q.THING); top += ', "thing": {{"name": "anvil", "work": [500, 698], "work-b": [960, 698]}}'
    if add: q += '\nAt the top level, beside "cells", also give:\n' + ''.join(add).replace('{a}', p[0] if p else '').replace('{b}', p[1] if p else '')
    ex = '{{"cell": "%s", ' % (roles[-1] if k != 1 else 'work-b') + ', '.join(SAMPLE[t] for t in keys if t in SAMPLE).replace('%s', ', "swing": [930, 440]' if k == 2 else '') + ({0: ', "contact": null', 1: ', "contact": {{"at": [955, 600], "flies": "sparks"}}', 2: ', "attack": "swing", "leaves": []'}[k] if hands else '') + '}}'
    q += '\nAnswer with only JSON: {{"cells": [' + ex + ']' + top + '}}, written compactly: no line breaks, no spaces, whole numbers.'
    return q.format(sway='', n=len(roles), names=', '.join(roles), W=size[0], H=size[1], types=', '.join(f'{a} ({b})' if b else a for a, b in Q.KINDS.items()), how=Q.HOW, fly=Q.FLIES, flies=', '.join(f'{a} ({b})' if b else a for a, b in Q.WORKFX.items()), hint=f'What this character is: {hint}\n\n' if hint else '')
