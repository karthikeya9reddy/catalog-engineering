"""Read-only audit of the current live Cloudflare deployment, not a preview.

No credentials, customer data, uploads, analytics beacons, or writes.
Run from an authorized network with access to the public site.
"""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree
import json
import os
import re

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://catalog-engineering.pages.dev"
MAX_RESPONSE = 25 * 1024 * 1024

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def get(path):
    assert path.startswith("/") and not path.startswith("//"), path
    request = Request(ORIGIN + path, headers={"User-Agent": "CatalogEngineeringReleaseAudit/1.0", "Accept-Encoding": "identity"})
    with build_opener(NoRedirect()).open(request, timeout=20) as response:
        assert response.status == 200, (path, response.status)
        assert response.geturl() == ORIGIN + path, (path, "unexpected URL")
        data = response.read(MAX_RESPONSE + 1)
        assert len(data) <= MAX_RESPONSE, (path, "response too large")
        return response.headers, data

def security_policy():
    lines = (ROOT / "public/_headers").read_text().splitlines()
    assert lines[0] == "/*"
    result = {}
    for line in lines[1:]:
        if not line.startswith("  "):
            break
        key, value = line.strip().split(":", 1)
        result[key] = value.strip()
    assert len(result) == 7
    return result

EXPECTED_HEADERS = security_policy()

def check_headers(path, headers):
    for key, expected in EXPECTED_HEADERS.items():
        values = headers.get_all(key, [])
        assert len(values) == 1 and " ".join(values[0].split()) == " ".join(expected.split()), (path, key, "missing or changed")

class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.og_url = []
        self.og_image = []
        self.twitter_image = []
        self.icons = []
        self.descriptions = []
        self.robots = []
        self.external_scripts = set()
        self.title = ""
        self.in_title = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "link" and "icon" in a.get("rel", "").split():
            self.icons.append((a.get("type"), urlsplit(a.get("href", "")).path))
        if tag == "meta":
            if a.get("name", "").lower() in ("robots", "googlebot", "bingbot"):
                self.robots.append(a.get("content", ""))
            if a.get("name") == "description":
                self.descriptions.append(a.get("content", ""))
            if a.get("property") == "og:url":
                self.og_url.append(a.get("content"))
            if a.get("property") == "og:image":
                self.og_image.append(a.get("content"))
            if a.get("name") == "twitter:image":
                self.twitter_image.append(a.get("content"))
        if tag == "title":
            self.in_title = True
        if tag == "script" and a.get("src"):
            src = urlsplit(a["src"])
            if src.netloc and src.netloc != urlsplit(ORIGIN).netloc:
                self.external_scripts.add(src.netloc)
    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
    def handle_data(self, data):
        if self.in_title:
            self.title += data

def page(path):
    headers, data = get(path)
    check_headers(path, headers)
    assert headers.get_content_type() == "text/html", (path, "not HTML")
    meta = Metadata()
    meta.feed(data.decode("utf-8"))
    robots = " ".join(meta.robots + headers.get_all("X-Robots-Tag", [])).lower()
    if path == "/studio/":
        assert "noindex" in robots, (path, "Studio indexing protection missing")
    else:
        assert meta.canonical == [ORIGIN + path], (path, "canonical mismatch")
        assert meta.og_url == [ORIGIN + path], (path, "Open Graph URL mismatch")
        assert meta.title.strip() and len(meta.descriptions) == 1 and meta.descriptions[0].strip(), (path, "title or description missing")
        assert "noindex" not in robots and "none" not in robots.split(","), (path, "unexpected noindex")
        if os.environ.get("CE_LIVE_DISCOVERY_EXPECTED") == "1":
            image = ORIGIN + "/social/catalog-preview.jpg"
            assert meta.og_image == [image] and meta.twitter_image == [image], (path, "social preview metadata missing")
            assert ("image/svg+xml", "/icon.svg") in meta.icons, (path, "original SVG icon link missing")
            assert ("image/x-icon", "/favicon.ico") in meta.icons, (path, "ICO favicon link missing")
    return path, meta.title, meta.descriptions, sorted(meta.external_scripts)

def main():
    routes = json.loads((ROOT / "public/_routes.json").read_text())["include"]
    assert len(routes) == len(set(routes)) == 21
    sitemap_headers, sitemap = get("/sitemap.xml")
    assert sitemap_headers.get_content_type() in ("application/xml", "text/xml"), "Sitemap MIME"
    urls = [n.text for n in ElementTree.fromstring(sitemap).findall(".//{*}loc")]
    newer = routes + ["/tools/" + name + "/" for name in ("csv-merger", "csv-splitter", "csv-column-mapper", "csv-to-excel")]
    expected = os.environ.get("CE_LIVE_EXPECTED_TOOLS", "auto")
    assert expected in ("16", "20", "auto"), "Explicit live target must be 16 or 20 tools"
    if expected == "20" or expected == "auto" and len(urls) == 25:
        routes = newer
    assert len(urls) == len(set(urls)) == len(routes) and set(urls) == {ORIGIN + path for path in routes}, "Live sitemap differs from exact selected release route allowlist"
    if len(routes) == 25:
        _, directory = get("/tools/")
        _, studio = get("/studio/")
        directory = re.sub(rb"<!--.*?-->", b"", directory, flags=re.S)
        assert re.search(rb"<h1[^>]*>20 free tools\.</h1>", directory) and b"Catalog Engineering \xc2\xb7 V1.5" in directory, "Full release directory/version missing"
        assert b'id="operations-review"' in studio, "Operations Review missing"
    _, robots_bytes = get("/robots.txt")
    robots = robots_bytes.decode("utf-8")
    assert "Sitemap: " + ORIGIN + "/sitemap.xml" in robots, "Live robots sitemap declaration missing"
    if os.environ.get("CE_LIVE_DISCOVERY_EXPECTED") == "1":
        txt_headers, txt = get("/sitemap.txt")
        assert txt_headers.get_content_type() == "text/plain"
        assert txt.decode("utf-8").splitlines() == urls
        assert "Sitemap: " + ORIGIN + "/sitemap.txt" in robots
        favicon_headers, favicon = get("/favicon.ico")
        assert favicon_headers.get_content_type() in ("image/x-icon", "image/vnd.microsoft.icon")
        assert favicon.startswith(b"\x00\x00\x01\x00")
        share_headers, share = get("/social/catalog-preview.jpg")
        assert share_headers.get_content_type() == "image/jpeg" and share.startswith(b"\xff\xd8\xff")
        print("PASS: Live text/XML sitemap parity, favicon, share image and both robots declarations.")
    parser = RobotFileParser()
    parser.parse(robots.splitlines())
    for path in routes:
        assert parser.can_fetch("Googlebot", ORIGIN + path), (path, "robots blocks Googlebot")
        assert parser.can_fetch("bingbot", ORIGIN + path), (path, "robots blocks Bingbot")
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(page, routes + ["/studio/"]))
    titles = set()
    descriptions = set()
    for path, title, desc, external in results:
        if path != "/studio/":
            assert title not in titles and desc[0] not in descriptions, (path, "duplicate metadata")
            titles.add(title)
            descriptions.add(desc[0])
        print("PASS", path, "HTTP 200; security policy and metadata checked")
        if external:
            print("NOTICE", path, "external script markup present:", ", ".join(external), "(execution not tested; CSP remains enforced)")
    print(f"PASS: {len(routes)} public routes ({len(routes)-5} tools), Studio, sitemap, robots, seven security headers, canonical and unique metadata. This is a live HTTP audit, not browser execution or authenticated dashboard verification.")

if __name__ == "__main__":
    main()
