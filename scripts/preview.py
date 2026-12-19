"""Preview the static site locally, including GitHub Pages' custom 404 behavior."""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ERROR_PAGE = ROOT / "docs" / "404.html"


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = urlsplit(self.path).path
        if path == "/":
            self.send_response(302)
            self.send_header("Location", "/docs/")
            self.end_headers()
            return
        if path == "/docs/404.html":
            self.serve_error_page(200)
            return
        return super().send_head()

    def send_error(self, code, message=None, explain=None):
        if code == 404 and self.command in ("GET", "HEAD"):
            self.serve_error_page(code)
        else:
            super().send_error(code, message, explain)

    def serve_error_page(self, status):
        # Only rewrite root-relative site URLs, leaving GitHub links intact.
        html = ERROR_PAGE.read_bytes().replace(b'="/new-tab-dashboard/', b'="/docs/')
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(html)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(html)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    with ThreadingHTTPServer(("127.0.0.1", port), PreviewHandler) as server:
        print(f"Preview at http://localhost:{port}/docs/", flush=True)
        server.serve_forever()
