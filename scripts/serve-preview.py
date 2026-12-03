from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1] / 'out')
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for line in Path('_headers').read_text().splitlines():
            if line.startswith('/studio/'): break
            if line.startswith('  '):
                key, val = line.strip().split(': ', 1)
                self.send_header(key, val)
        if self.path.startswith('/studio/'):
            self.send_header('X-Robots-Tag', 'noindex, nofollow')
        super().end_headers()
ThreadingHTTPServer(('127.0.0.1', 4173), Handler).serve_forever()
