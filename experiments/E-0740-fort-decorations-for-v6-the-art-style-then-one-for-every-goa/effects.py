"""points.json (where) -> the sources the game's particle system plays (v5/src/web/stage/particles.js), in fractions of the drawing."""
import json
def sources():
    P = json.load(open('points.json')); q = lambda i, n: [p for p in P[str(i)] if p['name'].startswith(n)]
    def s(t, p, c, k=2, dx=0, dy=0, w=1, h=1): return {'type': t, 'x': round((p['x']+dx*p['w'])/100, 4), 'y': round((p['y']+dy*p['h'])/100, 4), 'w': round(p['w']*w/100, 4), 'h': round(p['h']*h/100, 4), 'color': c, 'strength': k}
    a = lambda i, n: q(i, n)[0]
    return {1: [s('flame', a(1, 'flame'), '#3f9dff', 3, w=.5, h=.6, dy=-.1), s('embers', a(1, 'flame'), '#8fd0ff', 2, w=.5, h=.5, dy=-.3)],
            2: [s('flame', a(2, 'coals'), '#ff8a2e', 2, h=.6), s('embers', a(2, 'coals'), '#ffb050', 1), s('steam', a(2, 'steam'), '#f2f4f6', 3, dx=-.1)],
            3: [s('magic', a(3, 'ball'), '#4f86ff', 3, w=.7, h=.7), s('glint', a(3, 'ball'), '#ffe39a', 3, w=.85, h=.85), s('fireflies', a(3, 'ball'), '#ffd86a', 3, w=1.3, h=1.25), s('fireflies', a(3, 'ball'), '#ffd86a', 3, w=1.6, h=1.6), s('wisps', a(3, 'ball'), '#ffc13a', 3, w=1.1, h=1)],
            4: [s('flame', p, '#ffb84d', 2, w=.4, h=.3, dy=.15) for p in q(4, 'lantern')]+[s('petals', a(4, 'roses'), '#ffb9cd', 3, w=.9, h=.6)],
            5: [s('flame', p, '#ffc25c', 1, h=.7) for p in q(5, 'flame')]+[s('embers', {'x': 50, 'y': 15, 'w': 70, 'h': 20}, '#ffd98a', 1)],
            6: [s('flame', a(6, 'glass'), '#ffb04a', 3, w=.25, h=.2, dy=.05), s('window', a(6, 'glass'), '#ff9440', 2), s('glint', a(6, 'glass'), '#fff0c0', 1)],
            7: [s('petals', a(7, 'crown'), '#ffd3e6', 3, w=.85, h=.5), s('petals', a(7, 'crown'), '#ffb3d3', 3, w=.95, h=.2, dy=.35), s('glint', a(7, 'crown'), '#ffe9f4', 1, w=.8, h=.8)],
            8: [s('flow', p, '#ffffff', 3) for p in q(8, 'fall')]+[s('spray', {'x': p['x'], 'y': p['y']+p['h']/2, 'w': 8, 'h': 4}, '#e9f8ff', 1) for p in q(8, 'fall')]+[s('spray', a(8, 'top'), '#e9f8ff', 2, h=.5, dy=-.6), s('water', a(8, 'pool'), '#ffffff', 3), s('glint', {'x': 50, 'y': 38, 'w': 80, 'h': 40}, '#dff6ff', 1)],
            9: [s('magic', a(9, 'crystals'), '#b56cff', 3, w=.7, h=.7), s('fireflies', a(9, 'crystals'), '#e9a8ff', 3, w=1.2, h=1.1)]+[s('glint', p, '#ffe9ff', 2, w=1.5, h=2) for p in q(9, 'tip')]}
