"""Loopback-only oefenserver. Geen directory- of bestandsdoorvoer."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1:49173'
PREFIX = '/vl-a/'
URL = 'http://' + HOST + PREFIX
FILES = {name: ROOT / name for name in (
    'index.html', 'app.css', 'app.mjs', 'model.mjs', 'bijdrage.mjs', 'sw.js',
    'test.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png')}
FILES['js/config.js'] = ROOT / 'config.js'
for name in ['css/base.css', 'js/core/dom.js', 'js/core/nav.js']:
    FILES[name] = ROOT.parent / name
MIME = {'js':'text/javascript', 'mjs':'text/javascript', 'html':'text/html',
        'css':'text/css', 'png':'image/png', 'webmanifest':'application/manifest+json'}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.headers.get('Host') != HOST or not self.path.startswith(PREFIX):
            return self.send_error(403)
        path = FILES.get(self.path[len(PREFIX):] or 'index.html')
        if not path or not path.is_file():
            return self.send_error(404)
        data = path.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', MIME[path.suffix[1:]])
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Content-Security-Policy', "default-src 'self'; connect-src 'self'; "
                         "frame-ancestors 'none'; form-action 'none'; base-uri 'none'; object-src 'none'")
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 49173), Handler) as server:
        print('TEST', URL, 'Stop met Ctrl+C')
        webbrowser.open(URL)
        server.serve_forever()
