"""The raid rows: one battle recording per raider. python3 add.py OUT.json writes a candidate catalogue (the live one with "raid" added)."""
import hashlib, json, sys
from pathlib import Path
H = Path(__file__).parent; ROOT = H.parents[1]; SRC = H / 'raw/src'
OGA, F = 'https://opengameart.org/content/', 'https://opengameart.org/sites/default/files/'
yf = {r['key']: r for r in json.loads((H / 'raw/yf.json').read_text())}
def y(key, title, original):
    r = yf[key]; f = next(f for f in r['files'] if f['loop'] and f['name'].endswith('.ogg'))
    a, n = int(f['loop']['LOOPSTART']) / f['rate'], int(f['loop']['LOOPLENGTH']) / f['rate']
    return dict(id='raid-youfulca-' + key, title=title, artist='YouFulca', source=r['page'], download=r['download'], source_sha256=r['sha'], archive_member=f['name'],
        license='YouFulca free game-music terms', license_url='https://youfulca.com/kiyaku_jp/', distribution='game-only', source_start_seconds=a, clip_seconds=n, entry_seconds=0.0,
        credit_note=f'音楽：ユーフルカ https://youfulca.com/ — Original title: {original}. Selected composer-authored loop body from {a:.6f}s for {n:.6f}s; original source retained.')
def o(id, title, artist, lic, page, url, file, entry=0.0, note=None):
    r = dict(id='raid-' + id, title=title, artist=artist, license=lic, source=OGA + page, download=F + url, source_sha256=hashlib.sha256((SRC / file).read_bytes()).hexdigest(), entry_seconds=entry)
    return {**r, 'credit_note': note} if note else r
RAID = {
    'bandits': y('western', 'Macaroni Western Battle', '【通常戦闘】マカロニウェスタン・バトル！'),
    'beasts': y('beast', 'Beast From Hell', '【ボス戦】Beast From Hell'),
    'greenskins': o('champion-fight', 'Champion Fight', 'Spring Spring', 'CC BY 4.0', 'goblins-soundtrack', 'champion_fight.flac', 'goblins-soundtrack.flac', note='Produced by Julie Damsgaard/Spring Spring/Spring Enterprises @ https://spring-enterprises.neocities.org/'),
    'slavers': y('dark', 'Grotesques Writhing in the Dark', '【通常戦闘】闇に蠢く異形'),
    'soldiers': o('march-of-devils-dome', 'The March of Devils Dome', 'Eldritch Grim', 'CC0 1.0', 'the-march-of-devils-dome', 'the_march_of_devils_dome_2.mp3', 'devils-dome.mp3', 24.3),
    'tribesmen': y('kannagi', 'Song of the Kannagi', '【ボス戦】神和ぎの詩'),
    'northern-jarldom': o('ragnarok', 'Ragnarök', 'William Hector', 'CC BY 4.0', 'ragnar%C3%B6k-epic-fight-music', 'william_hector_-_ragnarok.wav', 'ragnarok.wav'),
    'western-kingdom': y('noble', 'Noble Excution', '【通常戦闘】Noble Excution'),
    'eastern-empire': y('ayakashi', 'Ayakashi of the Purple Cherry', '【ボス戦】紫桜の妖、千夜の夢の主'),
    'southern-isles': o('pirates-orchestra', "Pirate's Orchestra", 'Dizzy Crow', 'CC0 1.0', 'pirates-orchestra-208', 'Pirate%27s%20Orchestra.mp3', 'pirates-orchestra-208.mp3', 11.0),
    'wolfkin-tribes': o('drums-in-the-deepwood', 'Drums in the Deepwood', 'Elyvilon', 'CC BY 4.0', 'dark-forest-tribal-troll-folk-shamanic-music-drums-in-the-deepwood', 'elyvilon_-_drums_in_the_deepwood_-_09_drums_in_the_deepwood.mp3', 'drums-in-the-deepwood.mp3'),
    'catfolk-bazaar': o('arabian-princess', '(Cinematic) Arabian Princess', 'Clement Panchout', 'CC BY 4.0', 'cinematic-arabian-princess', 'modern-_-eastern-_-arabian-princess-_-clement-panchout-2019.mp3', 'arabian-princess.mp3', 12.7, 'http://www.clementpanchout.com/'),
    'elven-woods': y('rapier', 'The Girl Who Inherits the Rapier', '【通常戦闘】レイピアを継ぐ少女'),
    'dragon-throne': y('masyou', 'Decisive Battle with the Demon General', '【ボス戦】魔将決戦'),
    'orc-horde': o('march-of-the-horde', 'March of the Horde', 'William Hector', 'CC BY 4.0', 'march-of-the-horde', 'marchofthehorde.mp3', 'march-of-the-horde.mp3', note='The quiet opening 12 seconds are cut.') | dict(source_start_seconds=12.0),
}
CREDITS = {'William Hector': dict(label='William Hector on OpenGameArt.org', url='https://opengameart.org/users/william-hector'),
           'Dizzy Crow': dict(label='Dizzy Crow on OpenGameArt.org', url='https://opengameart.org/users/dizzy-crow')}
if __name__ == '__main__':
    lib = json.loads((ROOT / 'v6/apps/game/music/library.json').read_text())
    lib['raid'] = RAID
    for k, v in CREDITS.items(): lib['credits'].setdefault(k, v)
    Path(sys.argv[1]).write_text(json.dumps(lib, indent=2, ensure_ascii=False) + '\n')
    print(len(RAID), 'raiders')
