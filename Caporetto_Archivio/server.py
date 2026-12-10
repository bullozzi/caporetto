"""Tre processi HTTP indipendenti e un gateway locale. Solo libreria standard."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from multiprocessing import Process
from functools import partial
from urllib.request import urlopen
from urllib.error import URLError
import time
ROOT = Path(__file__).resolve().parent
SERVICES = {'dati1GM.json': 8001, 'morti1GM.json': 8002, 'cronologia_caporetto.json': 8003}
def service(filename, port):
    class JSONHandler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != '/' + filename:
                self.send_error(404); return
            try: data = (ROOT / filename).read_bytes()
            except OSError:
                self.send_error(404); return
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers(); self.wfile.write(data)
    ThreadingHTTPServer(('127.0.0.1', port), JSONHandler).serve_forever()
class Gateway(SimpleHTTPRequestHandler):
    def do_GET(self):
        filename = self.path.split('?', 1)[0].lstrip('/')
        if filename not in SERVICES: return super().do_GET()
        try:
            with urlopen(f'http://127.0.0.1:{SERVICES[filename]}/{filename}', timeout=5) as response: data = response.read()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers(); self.wfile.write(data)
        except (URLError, TimeoutError): self.send_error(502, 'Servizio non raggiungibile')
if __name__ == '__main__':
    processes = [Process(target=service, args=(name, port), daemon=True) for name, port in SERVICES.items()]
    try:
        for p in processes: p.start()
        for name, port in SERVICES.items():
            for attempt in range(30):
                try:
                    with urlopen(f'http://127.0.0.1:{port}/{name}', timeout=.3): break
                except (URLError, TimeoutError): time.sleep(.1)
            else: raise RuntimeError(f'Servizio {name} non avviato; verifica la porta {port}.')
        with ThreadingHTTPServer(('127.0.0.1', 8000), partial(Gateway, directory=str(ROOT))) as gateway:
            print('Web app: http://localhost:8000', flush=True); gateway.serve_forever()
    except KeyboardInterrupt: pass
    finally:
        for p in processes:
            if p.is_alive(): p.terminate()
            p.join()
