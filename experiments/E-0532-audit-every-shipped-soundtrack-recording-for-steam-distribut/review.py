"""Reconcile fetched source evidence and publisher catalogs; no network/audio calls.
Run audit.py fetch, audit.py report, then this script. See README for the human
review of publisher wording and attribution instructions.
"""
import collections, hashlib, json, re
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit
import audit
H=Path(__file__).resolve().parent

def raw(url):
 r=json.loads((H/'raw/pages'/(audit.key(url)+'.json')).read_text())
 assert r.get('status')==200 and not r.get('error'),r
 return (H/r['path']).read_text()
def norm(u):return unquote(u).replace('http://','https://') if u else ''
def dump(name,obj):audit.dump(H/name,obj)

c,slots,ts=audit.tracks()
rows=json.loads((H/'tracks.json').read_text())
assert len(rows)==len(ts) and {t['id'] for t in rows}=={t['id'] for t in ts}
works={w['sourceUrl']:w for w in json.loads(raw('https://peritune.com/music-beta/catalog.json'))['tracks']}
pt=[]
for t in rows:
 if t['artist']!='PeriTune':continue
 w=works[t['source']];matches=[]
 stem=(t.get('archive_member')or t['download']).rsplit('/',1)[-1].rsplit('.',1)[0]
 stem=re.sub('^peritune(?:material)?_','',unquote(stem),flags=re.I)
 for v in w['versions']:
  urls=[q.get('url') for q in v.get('files',{}).values()]+[q.get('sourceArchiveUrl') for q in v.get('files',{}).values()]
  exact=norm(t['download']) in {norm(u) for u in urls}
  member=stem.casefold()==v['fileName'].casefold()
  if (not t.get('archive_member')and exact) or member:matches.append({'id':v['id'],'fileName':v['fileName'],'exact_download_listed':exact,'selected_filename_matches_version':member})
 r={k:t.get(k) for k in ('id','title','source','download','archive_member','source_sha256')}
 r.update(source_page_published=t['published'],publisher_catalog_published=w['publishedAt'],versions=matches,pre_march_2026=bool(t['published'] and t['published']<'2026-03-01' and w['publishedAt']<'2026-03-01'))
 assert r['pre_march_2026'] and matches,r
 assert t['download'].endswith(('.mp3','.zip')),t
 if t.get('archive_member'):assert t['archive_member'].endswith(('.mp3','.ogg','.m4a')) and t['archive_member_exists'],t
 pt.append(r)
dump('peritune.json',pt)
kv=[];pieces={p['isrc']:p for p in json.loads(raw('https://incompetech.com/music/royalty-free/pieces.json'))}
for t in rows:
 if not t['source'].startswith('https://incompetech.com'):continue
 isrc=parse_qs(urlsplit(t['source']).query)['isrc'][0];p=pieces[isrc];fn=unquote(t['download'].rsplit('/',1)[-1])
 assert fn==p['filename'],(t,p)
 kv.append({'id':t['id'],'isrc':isrc,'publisher_title':p['title'],'publisher_filename':p['filename'],'download_filename':fn,'filename_matches':True,'license_basis':'Publisher track renderer and license page explicitly offer CC BY 4.0.'})
dump('incompetech.json',kv)
permissive_ids={'hold-bartmann-blessed-return','hold-bartmann-running-through-the-fields','hold-bartmann-back-on-the-wagon','hold-bartmann-heart-of-the-old-country'}
wording_caveat={'Jason Shaw','Scott Buckley','Shane Ivers'}
result=[]
for r in rows:
 assert r['source_http_status']==200 and not r['source_error'],r
 assert any(q['matches_catalog_hash'] for q in r['cached_originals']),r
 if r.get('archive_member'):assert r['archive_member_exists'],r
 verdict='paid_game_use_supported'
 if r['artist']=='PeriTune':basis=['https://peritune.com/about/','https://peritune.com/blog/2026/03/01/terms-update/','peritune.json'];evidence='Selected version belongs to a work dated before March 2026 by the publisher; continued CC BY 4.0 grant.'
 elif not r['license_link_present']:
  assert r['id']in permissive_ids and 'https://creativecommons.org/publicdomain/zero/1.0/'in r['source_license_links'],r
  basis=[r['source'],'https://freemusicarchive.org/music/John_Bartmann/western-skies/'];evidence='Current track and album pages offer CC0; catalog CC BY 4.0 label is stale.';verdict='paid_game_use_supported_update_license_label'
 else:basis=[r['source']];evidence='Exact declared CC BY or CC0 license offered by the source page.'
 if r['artist']=='Kevin MacLeod (incompetech.com)':basis+=['https://incompetech.com/music/royalty-free/pieces.json','https://incompetech.com/music/royalty-free/licenses/','incompetech.json'];evidence='ISRC and exact filename verified against publisher data; dynamic page renderer offers CC BY 4.0.'
 result.append({'id':r['id'],'artist':r['artist'],'title':r['title'],'catalog_license':r['license'],'paid_steam_game':verdict,'mastering_and_game_loops':'supported under the verified CC license','license_evidence':basis,'evidence_note':evidence,'public_raw_distribution':'CC BY grant supports redistribution, but publisher narrative also discourages standalone mirroring; preserve grant and resolve packaging distinction.' if r['artist']in wording_caveat else 'Supported under verified CC grant with required notices; current asset repository lacks its own manifest.','steam_release_conditions':'Ship credits and license notices, retain modifications notice; preserve CC rights in EULA and avoid DRM restricting these audio rights.'})
dump('permissions.json',result)
summary=json.loads((H/'summary.json').read_text());summary.update(peritune_source_pages=len({r['source'] for r in pt}),peritune_latest_published=max(r['source_page_published'] for r in pt),peritune_selected_versions_verified=len(pt),incompetech_ids_and_filenames_verified=len(kv),paid_game_results=dict(collections.Counter(r['paid_steam_game'] for r in result)),metadata_reconciliation_ids=[r['id'] for r in result if r['paid_steam_game'].endswith('label')],public_mirroring_wording_caveat_recordings=sum(r['artist']in wording_caveat for r in result),catalog_sha256=hashlib.sha256((audit.ROOT/'v6/apps/game/music/library.json').read_bytes()).hexdigest(),credits_sha256=hashlib.sha256((audit.ROOT/'v6/apps/game/music/CREDITS.txt').read_bytes()).hexdigest())
dump('summary.json',summary)
print(json.dumps({k:summary[k] for k in ('distinct_recordings','placements','peritune_pre_cutoff_metadata_verified','peritune_selected_versions_verified','cached_source_hash_matches','credits_exactly_regenerated','paid_game_results','metadata_reconciliation_ids')},indent=2))
