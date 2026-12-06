from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from fnmatch import fnmatchcase
from urllib.parse import urlsplit
import os
os.chdir(Path(os.environ.get('CE_PREVIEW_ROOT', Path(__file__).resolve().parents[1] / 'out')).resolve())
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        headers={}
        matched=False
        path=urlsplit(self.path).path
        for line in Path('_headers').read_text().splitlines():
            if not line.strip() or line.lstrip().startswith('#'):
                continue
            if not line.startswith(' '):
                matched=fnmatchcase(path,line.strip())
            elif matched:
                entry=line.strip()
                if entry.startswith('! '):
                    headers.pop(entry[2:].lower(),None)
                else:
                    key,val=entry.split(': ',1)
                    headers[key.lower()]=(key,val)
        for key,val in headers.values():
            self.send_header(key,val)
        super().end_headers()
ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('CE_PREVIEW_PORT', '4173'))), Handler).serve_forever()
