"""Bounded local-only static request burst; never run against production.
Start the local serve-preview.py with a built export, then run this script.
Measures this local server, not CDN capacity or simultaneous real users.
"""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
from pathlib import Path
from time import perf_counter
import gzip
import json
import statistics
import hashlib

ROOT=Path('out')
ORIGIN='http://127.0.0.1:4173'
ROUTES=['/','/tools/','/studio/']+['/tools/'+p.parent.name+'/' for p in sorted((ROOT/'tools').glob('*/index.html'))]
assets=sorted(p for p in (ROOT/'_next/static').rglob('*') if p.is_file() and p.suffix in ('.js','.css'))
paths=ROUTES+['/'+p.relative_to(ROOT).as_posix() for p in assets]
def request(path):
    start=perf_counter()
    with urlopen(ORIGIN+path,timeout=15) as response:
        body=response.read()
        assert response.status==200 and len(body)>0,path
        cache=response.headers.get('Cache-Control','')
        assert response.headers.get('X-Content-Type-Options')=='nosniff',path
        if path.startswith('/_next/static/'):
            assert 'immutable' in cache,path
        else:
            assert 'immutable' not in cache,path
        return path,hashlib.sha256(body).hexdigest(),(perf_counter()-start)*1000,len(body)
warm={path:digest for path,digest,_,_ in map(request,paths)}
start=perf_counter()
with ThreadPoolExecutor(max_workers=16) as executor:
    results=list(executor.map(request,[paths[i%len(paths)] for i in range(512)]))
ms=[row[2] for row in results]
assert all(warm[path]==digest for path,digest,_,_ in results),'Response changed during burst'
print(json.dumps({'requests':len(results),'concurrency':16,'route_and_asset_paths':len(paths),'errors':0,'wall_seconds':round(perf_counter()-start,3),'median_ms':round(statistics.median(ms),3),'p95_ms':round(sorted(ms)[int((len(ms)-1)*.95)],3),'bytes_served':sum(r[3] for r in results),'export_bytes':sum(p.stat().st_size for p in ROOT.rglob('*') if p.is_file()),'javascript_css_gzip_bytes':sum(len(gzip.compress(p.read_bytes(),mtime=0)) for p in assets)},indent=2))
