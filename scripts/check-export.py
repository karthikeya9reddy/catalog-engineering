import json
import os
import re
import struct
expected_tools=20 if os.environ.get('NEXT_PUBLIC_CE_OPERATIONS')=='true' and os.environ.get('NEXT_PUBLIC_CE_FILE_UTILITIES')=='true' else 16
from pathlib import Path
from html.parser import HTMLParser
from xml.etree import ElementTree
from urllib.parse import urlparse
root=Path('out')
class Parser(HTMLParser):
    def __init__(self): super().__init__(); self.links=[]; self.canon=None; self.robots=None; self.title=""; self.description=None; self.og_url=None; self.og_image=None; self.twitter_image=None; self.icons=[]; self.json_ld=[]; self.in_json_ld=False; self.in_title=False
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href','').startswith('/') and not a['href'].startswith('//'): self.links.append(a['href'])
        if tag=='link' and a.get('rel')=='canonical': self.canon=a.get('href')
        if tag=='link' and 'icon' in a.get('rel','').split(): self.icons.append(a.get('href',''))
        if tag=='meta' and a.get('name')=='robots': self.robots=a.get('content')
        if tag=='meta' and a.get('name')=='description': self.description=a.get('content')
        if tag=='meta' and a.get('property')=='og:url': self.og_url=a.get('content')
        if tag=='meta' and a.get('property')=='og:image': self.og_image=a.get('content')
        if tag=='meta' and a.get('name')=='twitter:image': self.twitter_image=a.get('content')
        if tag=='script' and a.get('type')=='application/ld+json': self.in_json_ld=True; self.json_ld.append('')
        if tag=='title': self.in_title=True
    def handle_endtag(self, tag):
        if tag=='title': self.in_title=False
        if tag=='script': self.in_json_ld=False
    def handle_data(self, data):
        if self.in_title: self.title+=data
        if self.in_json_ld: self.json_ld[-1]+=data
def parse(p):
    parser=Parser(); parser.feed(p.read_text()); return parser
sitemap=ElementTree.parse(root/'sitemap.xml')
urls=[n.text for n in sitemap.findall('.//{*}loc')]
assert len(urls)==expected_tools+5 and len(set(urls))==expected_tools+5
assert (root/'sitemap.txt').read_text().splitlines()==urls, 'Text fallback must match XML exactly'
origin=urlparse(urls[0]).scheme+'://'+urlparse(urls[0]).netloc
image_url=origin+'/social/catalog-preview.jpg'
assert (root/'social/catalog-preview.jpg').read_bytes()[:3]==b'\xff\xd8\xff', 'Missing JPEG social image'
ico=(root/'favicon.ico').read_bytes()
reserved, icon_type, count=struct.unpack_from('<HHH', ico)
assert reserved==0 and icon_type==1 and count>=1
sizes={(ico[6+i*16] or 256,ico[7+i*16] or 256) for i in range(count)}
assert any(w==h and w>=48 for w,h in sizes), 'Favicon requires a square image at least 48px'
home=parse(root/'index.html')
assert any(urlparse(href).path=='/favicon.ico' for href in home.icons), 'Missing favicon link'
assert any(urlparse(href).path=='/icon.svg' for href in home.icons), 'Missing original SVG icon link'
assert {'@context':'https://schema.org','@type':'WebSite','name':'Catalog Engineering','url':origin+'/'} in [json.loads(x) for x in home.json_ld]
for file, phrase in [(root/'index.html',f'{expected_tools} focused tools'),(root/'help/index.html',f'{expected_tools} free tools')]:
    assert phrase in re.sub(r'<!--.*?-->', '', file.read_text(), flags=re.S), (file,'incorrect displayed tool count')

# Public edge counts must match the sitemap exactly; no wildcard or Studio route.
edge_routes=json.loads((root/'_routes.json').read_text())
assert edge_routes['version']==1 and edge_routes['exclude']==[]
assert len(edge_routes['include'])==len(urls) and set(edge_routes['include'])=={urlparse(u).path for u in urls}
titles=set(); descriptions=set()
for url in urls:
    path=urlparse(url).path.strip('/')
    file=root/path/'index.html'
    assert file.is_file(),file
    page=parse(file)
    assert page.canon==url,(file,page.canon,url)
    assert 'noindex' not in (page.robots or '')
    assert page.og_url==url, (file,page.og_url,url)
    assert page.og_image==image_url and page.twitter_image==image_url, (file,"missing social preview")
    assert page.title and page.title not in titles, (file,page.title)
    assert page.description and page.description not in descriptions, (file,page.description)
    titles.add(page.title); descriptions.add(page.description)
    for href in page.links:
        p=root/urlparse(href).path.lstrip('/')
        assert p.is_file() or (p/'index.html').is_file(),(file,href)
assert 'noindex' in parse(root/'studio/index.html').robots
assert not (root/'learn/index.html').exists()
assert all('/learn/' not in url for url in urls)
assert all('/studio/' not in url for url in urls)
origin=urlparse(urls[0]).scheme+'://'+urlparse(urls[0]).netloc
assert all(urlparse(u).scheme=='https' and urlparse(u).netloc==urlparse(urls[0]).netloc for u in urls)
assert 'Sitemap: '+origin+'/sitemap.xml' in (root/'robots.txt').read_text()
assert 'Sitemap: '+origin+'/sitemap.txt' in (root/'robots.txt').read_text()
assert 'Allow: /' in (root/'robots.txt').read_text()
tool_urls=[u for u in urls if urlparse(u).path.startswith('/tools/') and urlparse(u).path!='/tools/']
assert len(tool_urls)==expected_tools
# The directory must give a crawler a plain HTML link to every tool.
directory=parse(root/'tools/index.html')
assert all(urlparse(u).path in directory.links for u in tool_urls)
for u in tool_urls:
    tool=parse(root/urlparse(u).path.strip('/')/'index.html')
    assert tool.title.startswith('Free '), (u,tool.title)
    assert 'no account required' in tool.description.lower(), (u,tool.description)
assert 'frame-ancestors' in (root/'_headers').read_text()
assert len(list((root/'tools').glob('*/index.html')))==expected_tools
# Check every exported route and local asset, not only indexed pages.
from urllib.parse import unquote
from collections import Counter
class Assets(HTMLParser):
    def __init__(self):
        super().__init__(); self.refs=[]; self.ids=[]; self.intro=False
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if a.get('id'): self.ids.append(a['id'])
        if 'page-entrance' in a.get('class','').split() or a.get('id')=='route-liquid-mask': self.intro=True
        for key in ('href','src'):
            if tag in ('a','script','link','img') and a.get(key,'').startswith('/') and not a[key].startswith('//'):
                self.refs.append(a[key])
pages=list(root.rglob('*.html'))
for file in pages:
    parser=Assets(); parser.feed(file.read_text())
    assert not parser.intro, ('Obsolete entrance markup',file)
    assert not [k for k,v in Counter(parser.ids).items() if v>1], ('Duplicate element ID',file)
    for href in parser.refs:
        path=unquote(urlparse(href).path)
        if not path: continue
        target=root/path.lstrip('/')
        assert target.is_file() or (target/'index.html').is_file(), (file,href)
headers=(root/'_headers').read_text()
for directive in ('nosniff','frame-ancestors','object-src','form-action','Cross-Origin-Resource-Policy','X-DNS-Prefetch-Control'):
    assert directive in headers,directive
# Only Next-generated immutable assets receive long browser caching, not route HTML
# or unversioned public art/fonts; reject any dynamic server bundle in the static export.
assert '/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable' in headers
assert not (root/'api').exists() and not (root/'functions').exists()
static_files=list((root/'_next/static').rglob('*'))
assert any(p.is_file() and p.suffix=='.js' for p in static_files)
assert not any(p.is_file() and p.stat().st_size>25*1024*1024 for p in root.rglob('*')), 'Static asset exceeds Pages single-file limit'
print(f'Static output checked: {len(pages)} HTML files, canonical URLs, {expected_tools} tools, all local asset/link references, unique IDs, no intro markup, Studio noindex, security headers, sitemap parity, favicon, social preview and site identity.')
