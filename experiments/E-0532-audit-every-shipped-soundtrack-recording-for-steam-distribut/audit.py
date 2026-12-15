"""Read-only catalog license evidence audit; HTML only, never audio/model input.
Usage: python3 audit.py fetch|report. Fresh fetch caches receipts under raw/.
"""
import collections, concurrent.futures, datetime, hashlib, html, importlib.util, json, re, subprocess, sys, time, urllib.request, urllib.parse, zipfile
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
RAW=HERE/'raw'
RAW.mkdir(exist_ok=True)

def dump(path,obj): path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def tracks():
 c=json.loads((ROOT/'v6/apps/game/music/library.json').read_text())
 slots=c['hold']+c['victory']+[q[k] for q in c['quest'] for k in ('exploration','battle')]
 d={}
 for t in slots:
  if t['id'] in d: assert d[t['id']]==t
  d[t['id']]=t
 return c,slots,list(d.values())
def key(url): return hashlib.sha256(url.encode()).hexdigest()
def fetch(url):
 path=RAW/'pages'/(key(url)+'.html');receipt=path.with_suffix('.json')
 if receipt.exists():return json.loads(receipt.read_text())
 path.parent.mkdir(exist_ok=True)
 row={'url':url,'checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat()}
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (compatible; Airaider soundtrack source review)'})
  with urllib.request.urlopen(req,timeout=30) as r:
   data=r.read();row.update(status=r.status,final_url=r.geturl(),content_type=r.headers.get('Content-Type'))
  path.write_bytes(data);row.update(bytes=len(data),sha256=digest(path),path=str(path.relative_to(HERE)))
 except Exception as e:row.update(error=type(e).__name__+': '+str(e))
 dump(receipt,row);return row
TERMS=['https://incompetech.com/music/royalty-free/pieces.json','https://www.matthewpablo.com/services','https://www.silvermansound.com/licenses','https://freemusicarchive.org/music/John_Bartmann/western-skies/','https://partner.steamgames.com/doc/features/drm','https://peritune.com/about/','https://peritune.com/blog/2026/03/01/terms-update/','https://peritune.com/music-beta/catalog.json','https://audionautix.com/','https://creatorchords.com/licensing-info/','https://www.scottbuckley.com.au/library/using-this-music/','https://incompetech.com/music/royalty-free/licenses/','https://www.silvermansound.com/free-music','https://creativecommons.org/licenses/by/4.0/','https://creativecommons.org/licenses/by/3.0/','https://creativecommons.org/publicdomain/zero/1.0/']
def text(s):return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',s)))
def body(s):
 # OGA license and attribution fields before comments, rather than unrelated footer links.
 return s.split('id="comments"')[0]
def report():
 c,slots,ts=tracks();rows=[];sources={}
 old_rows={r['id']:r for r in json.loads((HERE/'tracks.json').read_text())} if (HERE/'tracks.json').exists() else {}
 for u in sorted({t['source'] for t in ts}|set(TERMS)):
  p=RAW/'pages'/(key(u)+'.json')
  if not p.exists():continue
  rec=json.loads(p.read_text());s=(HERE/rec['path']).read_text(errors='replace') if 'path'in rec else ''
  s=html.unescape(s)
  license_text=s
  if 'opengameart.org/' in u:
   m=re.search(r'field-name-field-art-licenses.*?(?=<div class="field field-name-)',s,re.S)
   if m:license_text=m[0]
  licenses=sorted(set(re.findall(r'https?://(?:www\.)?creativecommons.org/(?:licenses/[a-z-]+/[0-9.]+|publicdomain/zero/[0-9.]+)/?',body(license_text))))
  date=re.search(r'(?:property|name)=["\']article:published_time["\'][^>]*content=["\']([^"\']+)',s)
  if not date:date=re.search(r'<meta[^>]*content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']article:published_time["\']',s)
  rec.update(license_links=licenses,published=date[1] if date else None)
  if 'opengameart.org/' in u:
   a=re.search(r'field-name-(?:field-art-attribution|field-copyright-notice).*?(?=<div class="field field-name-)',s,re.S)
   rec['attribution_instructions']=text(a[0]) if a else None
   m=re.search(r'field-name-body.*?(?=<div class="field field-name-)',s,re.S)
   rec['description_excerpt']=text(m[0])[:1700] if m else None
  sources[u]=rec
 for t in ts:
  rec=sources.get(t['source'],{});s=(HERE/rec['path']).read_text(errors='replace') if rec.get('path') else '';s=html.unescape(s)
  licurl='https://creativecommons.org/'+('publicdomain/zero/1.0/' if t['license']=='CC0 1.0' else 'licenses/by/'+t['license'].split()[-1]+'/')
  urls=[urllib.parse.urljoin(t['source'],u) for u in re.findall(r'(?:href|src)=["\']([^"\']+)',s)]
  norm=lambda u:urllib.parse.unquote(u).replace('http://','https://').rstrip('/')
  row={k:t[k] for k in ('id','title','artist','license','source','download','source_sha256')}
  row.update(source_http_status=rec.get('status'),source_error=rec.get('error'),source_receipt_sha256=rec.get('sha256'),source_license_links=rec.get('license_links',[]),license_link_present=any(norm(u)==norm(licurl) for u in rec.get('license_links',[])),download_link_present=norm(t['download']) in {norm(u) for u in urls},published=rec.get('published'))
  for k in ('archive_member','credit_note'): 
   if k in t:row[k]=t[k]
  if t['artist']=='PeriTune':
   row['url_publication_date']=re.search(r'/blog/(\d{4}/\d{2}/\d{2})/',t['source'])[1].replace('/','-')
   row['before_custom_terms']=bool(row['published'] and row['published'][:10]<'2026-03-01')
  cache=Path.home()/'airaider-assets/v6/music-sources'
  matches=list(cache.glob(t['id']+'.*'));matches=[p for p in matches if p.suffix in ('.mp3','.wav','.zip','.ogg')]
  previous=old_rows.get(t['id'],{})
  if previous.get('source_sha256')==t['source_sha256'] and previous.get('cached_originals') and sorted((r['name'],r['bytes']) for r in previous['cached_originals'])==sorted((p.name,p.stat().st_size) for p in matches):
   row['cached_originals']=previous['cached_originals'];row['source_hash_evidence']='reused earlier exact hash check in this audit; source filename and bytes unchanged'
  else:
   row['cached_originals']=[]
   for p in matches:
    h=digest(p);row['cached_originals'].append({'name':p.name,'bytes':p.stat().st_size,'sha256':h,'matches_catalog_hash':h==t['source_sha256']})
   row['source_hash_evidence']='exact cached original hashed during this audit'
  if t.get('archive_member'):
   z=next((p for p in matches if p.suffix=='.zip'),None)
   row['archive_member_exists']= t['archive_member'] in zipfile.ZipFile(z).namelist() if z else None
  rows.append(row)
 dump(HERE/'sources.json',sources);dump(HERE/'tracks.json',rows)
 spec=importlib.util.spec_from_file_location('prepare',ROOT/'v6/tools/music/prepare.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
 credits=(ROOT/'v6/apps/game/music/CREDITS.txt').read_text();m.validate_catalog(c)
 summary={'commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),'distinct_recordings':len(ts),'placements':len(slots),'artists':dict(collections.Counter(t['artist'] for t in ts)),'licenses':dict(collections.Counter(t['license'] for t in ts)),'source_pages':len(set(t['source'] for t in ts)),'sources_fetched_ok':sum('path'in v for v in sources.values()),'sources_failed':sum('error'in v for v in sources.values()),'credits_exactly_regenerated':credits==m.release_credits(c),'track_titles_in_credits':sum(('Music: '+t['title']+' by '+t['artist'])in credits for t in ts),'cached_source_hash_matches':sum(any(p['matches_catalog_hash'] for p in r['cached_originals']) for r in rows),'peritune_recordings':sum(t['artist']=='PeriTune' for t in ts),'peritune_pre_cutoff_metadata_verified':sum(t.get('before_custom_terms',False) for t in rows),'peritune_metadata_unresolved':[t['id'] for t in rows if t['artist']=='PeriTune' and not t.get('before_custom_terms')],'missing_source_license_link':[t['id'] for t in rows if not t['license_link_present']],'missing_download_link':[t['id'] for t in rows if not t['download_link_present']]}
 dump(HERE/'summary.json',summary);print(json.dumps(summary,indent=2))
if __name__=='__main__':
 if sys.argv[1]=='fetch':
  c,slots,ts=tracks();urls=sorted({t['source'] for t in ts}|set(TERMS))
  with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
   for i,r in enumerate(pool.map(fetch,urls),1):
    if i%25==0 or r.get('error'): print(i,len(urls),r['url'],r.get('error','OK'),flush=True)
 elif sys.argv[1]=='report':report()
 else:raise SystemExit('fetch|report')
