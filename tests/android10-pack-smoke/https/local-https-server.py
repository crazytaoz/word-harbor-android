#!/usr/bin/env python3
"""Only a private loopback endpoint for the disposable Android test. No production service."""
import http.server
from pathlib import Path
import ssl
import sys

if len(sys.argv)!=2:
    raise SystemExit("Pass a private test directory containing prepared-test1/2, transport-mode.txt and localhost-tls.")
root = Path(sys.argv[1]).resolve()
class Fixture(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        mode = (root / "transport-mode.txt").read_text().strip()
        n = 1 if mode == "1" else 2
        directory = root / f"prepared-test{n}"
        feed = directory / "content-v1.txt"
        assets = list(directory.glob("WordHarbor-content-main-r*.zip"))
        asset, = assets
        if self.path == "/updates/content-v1.txt":
            raw, mime = feed.read_bytes(), "text/plain"
        elif self.path == f"/releases/download/content-main-r{n}/{asset.name}":
            raw, mime = asset.read_bytes(), "application/zip"
            if mode == "2-bad":
                pos = len(raw)//2
                raw = raw[:pos] + bytes([raw[pos]^1]) + raw[pos+1:]
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(raw)))
        self.send_header("Cache-Control","no-store")
        self.end_headers()
        self.wfile.write(raw)
        print(f"mode={mode} path={self.path} response=200 bytes={len(raw)}",flush=True)

server=http.server.ThreadingHTTPServer(("127.0.0.1",45443),Fixture)
ssl_ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ssl_ctx.load_cert_chain(root/"localhost-tls/peer.crt",root/"localhost-tls/peer.key")
server.socket=ssl_ctx.wrap_socket(server.socket,server_side=True)
print("Local TLS server listening on loopback",flush=True)
server.serve_forever()
