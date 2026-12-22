# The atmospheres (NoveList's story moods + the Berkeley 27 emotions + our 12 tones of point 1651) and the aim for each star, in %. family, words, aims 1-5 stars
EVENTS = [2000, 1000, 500, 300, 200]
MIX = {
 'cosy': ('Warm', 'homely comfort: food, warmth, rest, company', [12, 5, 2, 2, 0]),
 'tender': ('Warm', 'kindness that touches you', [6, 5, 4, 4, 3]),
 'cute': ('Warm', 'sweet and adorable', [6, 4, 2, 1, 0]),
 'hopeful': ('Warm', 'things are looking up; relief', [4, 4, 4, 4, 4]),
 'funny': ('Fun', 'laugh out loud: mishaps, silliness', [12, 11, 6, 3, 2]),
 'wry': ('Fun', 'dry wit, irony, a smirk', [6, 10, 9, 4, 2]),
 'rowdy': ('Fun', 'loud high spirits: songs, contests, feasts', [7, 5, 4, 4, 2]),
 'whimsical': ('Fun', 'odd, playful, charming', [5, 4, 3, 2, 1]),
 'calm': ('Quiet', 'peaceful, unhurried', [7, 3, 1, 1, 1]),
 'nostalgic': ('Quiet', 'memories, home, the past', [4, 2, 2, 1, 1]),
 'beautiful': ('Quiet', 'a sight that stops you: sky, snow, light', [6, 3, 3, 3, 3]),
 'romantic': ('Heat', 'love and courting', [4, 4, 4, 3, 3]),
 'hot': ('Heat', 'sexy, flirty, charged; safe for work', [4, 5, 5, 4, 4]),
 'juicy': ('Heat', 'gossip, scandal, jealousy, drama', [2, 4, 4, 3, 2]),
 'cool': ('Glory', 'badass: skill, style, swagger', [3, 7, 9, 11, 12]),
 'proud': ('Glory', 'good work rewarded, honour earned', [3, 6, 6, 8, 8]),
 'epic': ('Glory', 'huge, larger than life, awe', [0, 1, 5, 11, 17]),
 'tense': ('Danger', 'suspense: will it go wrong?', [0, 4, 6, 6, 7]),
 'fierce': ('Danger', 'fights, rage, raw action', [0, 4, 6, 7, 7]),
 'menacing': ('Danger', 'a threat, dread, intimidation', [3, 2, 4, 5, 7]),
 'mysterious': ('Strange', 'secrets, magic, the unexplained', [1, 2, 3, 4, 5]),
 'eerie': ('Strange', 'creepy, haunting', [0, 1, 2, 3, 3]),
 'bittersweet': ('Dark', 'sad, wistful, loss with some beauty', [1, 2, 3, 3, 3]),
 'grim': ('Dark', 'harsh, cruel, bleak', [4, 2, 3, 3, 3]),
}
assert all(sum(m[2][i] for m in MIX.values()) == 100 for i in range(5)), [sum(m[2][i] for m in MIX.values()) for i in range(5)]
