from pathlib import Path
from html.parser import HTMLParser
from xml.etree import ElementTree
from urllib.parse import urlparse
root=Path('out')
class Parser(HTMLParser):
    def __init__(self): super().__init__(); self.links=[]; self.canon=None; self.robots=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href','').startswith('/') and not a['href'].startswith('//'): self.links.append(a['href'])
        if tag=='link' and a.get('rel')=='canonical': self.canon=a.get('href')
        if tag=='meta' and a.get('name')=='robots': self.robots=a.get('content')
def parse(p):
    parser=Parser(); parser.feed(p.read_text()); return parser
sitemap=ElementTree.parse(root/'sitemap.xml')
urls=[n.text for n in sitemap.findall('.//{*}loc')]
assert len(urls)==21 and len(set(urls))==21
for url in urls:
    path=urlparse(url).path.strip('/')
    file=root/path/'index.html'
    assert file.is_file(),file
    page=parse(file)
    assert page.canon==url,(file,page.canon,url)
    assert 'noindex' not in (page.robots or '')
    for href in page.links:
        p=root/urlparse(href).path.lstrip('/')
        assert p.is_file() or (p/'index.html').is_file(),(file,href)
assert 'noindex' in parse(root/'studio/index.html').robots
assert all('/studio/' not in url for url in urls)
assert 'Sitemap: ' in (root/'robots.txt').read_text()
assert 'frame-ancestors' in (root/'_headers').read_text()
assert len(list((root/'tools').glob('*/index.html')))==16
print('Static output checked: 21 canonical URLs, sixteen tools, internal links, sitemap, Studio noindex, headers.')
