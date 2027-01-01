import os
from http.server import BaseHTTPRequestHandler, HTTPServer
APK = "universo-incontrolavel.apk"
HTML = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Universo Incontrolável</title></head><body style="font-family:sans-serif;text-align:center;padding:40px"><h1>Universo Incontrolável</h1><p>Baixe o aplicativo do jogo.</p><a href="/baixar" style="display:inline-block;background:#111;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-size:18px">Baixar</a></body></html>'
class H(BaseHTTPRequestHandler):
 def do_GET(self):
  path = self.path.split("?")[0]
  if path in ("/baixar", "/universo-incontrolavel.apk"):
   data = open(APK, "rb").read()
   self.send_response(200)
   self.send_header("Content-Type", "application/vnd.android.package-archive")
   self.send_header("Content-Disposition", 'attachment; filename="universo-incontrolavel.apk"')
   self.send_header("Content-Length", str(len(data)))
   self.end_headers()
   self.wfile.write(data)
  elif path == "/":
   data = HTML.encode("utf-8")
   self.send_response(200)
   self.send_header("Content-Type", "text/html; charset=utf-8")
   self.send_header("Content-Length", str(len(data)))
   self.end_headers()
   self.wfile.write(data)
  else:
   self.send_response(404)
   self.end_headers()
   self.wfile.write(b"Nao encontrado")
 def do_HEAD(self):
  if self.path.split("?")[0] == "/baixar":
   self.send_response(200)
   self.send_header("Content-Type", "application/vnd.android.package-archive")
   self.send_header("Content-Disposition", 'attachment; filename="universo-incontrolavel.apk"')
   self.send_header("Content-Length", str(os.path.getsize(APK)))
   self.end_headers()
  else:
   self.do_GET()
HTTPServer(("0.0.0.0", int(os.environ.get("PORT", "10000"))), H).serve_forever()
