"""Build and preview the clean URLs used on GitHub Pages."""

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from build import OUT, build


class PagesHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=OUT, **kwargs)

    def translate_path(self, path):
        file = Path(super().translate_path(path))
        if not file.suffix and not file.is_dir() and file.with_suffix('.html').is_file():
            file = file.with_suffix('.html')
        return str(file)

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        self.send_response(code)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write((OUT / '404.html').read_bytes())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    build()
    with ThreadingHTTPServer(('127.0.0.1', parser.parse_args().port), PagesHandler) as server:
        print('Preview at http://127.0.0.1:%d/' % server.server_port, flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
