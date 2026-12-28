"""3.10.3: een update bewaart nooit oude bestanden uit de browsercache (GitHub Pages: 10 minuten)."""
import functools
import http.server
import pathlib
import re
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
VAULT = 'js/core/vault-factory.js'
MARKER = '// synthetische nieuwe versie'
fouten = 0


def controle(naam, goed):
    global fouten
    fouten += not goed
    print(('OK  ' if goed else 'FOUT') + ' ' + naam)


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'max-age=600')  # zoals GitHub Pages
        super().end_headers()

    def log_message(self, *args):
        pass


with tempfile.TemporaryDirectory() as tmp:
    app = pathlib.Path(tmp) / 'vaste-lasten'
    app.mkdir()
    for pad in ROOT.iterdir():
        if pad.is_file() and pad.suffix in {'.html', '.js', '.json', '.png', '.webmanifest'}:
            shutil.copy2(pad, app / pad.name)
    for name in ['js', 'css']:
        shutil.copytree(ROOT / name, app / name)
    (app / 'probe.html').write_text('<!doctype html><title>Synthetische updateproef</title>')
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=tmp))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_context(service_workers='allow').new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/vaste-lasten/probe.html')
            page.evaluate("""async pad=>{
              await (await fetch(pad)).text();
              await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;}""", VAULT)
            # Publiceer binnen de bewaartijd een nieuwe versie.
            sw = (app / 'sw.js').read_text(encoding='utf-8')
            old = re.search(r"const CACHE='([^']+)'", sw).group(1)
            new = 'vaste-lasten-99.0.0-core-v99.0.0'
            (app / 'sw.js').write_text(sw.replace(old, new), encoding='utf-8')
            with (app / VAULT).open('a', encoding='utf-8') as file:
                file.write('\n' + MARKER + '\n')
            browsercache = page.evaluate("async pad=>(await fetch(pad,{cache:'force-cache'})).text()", VAULT)
            controle('de browser bewaart het oude bestand nog (proef is geldig)', MARKER not in browsercache)
            page.evaluate("async()=>{await (await navigator.serviceWorker.getRegistration()).update()}")
            # Zelf wachten: wait_for_function wacht niet op het antwoord van een async functie.
            page.evaluate("""async({old,current})=>{
              for(let i=0;i<300;i++){
                const k=await caches.keys();
                if(k.includes(current)&&!k.includes(old))return;
                await new Promise(r=>setTimeout(r,100));
              }
              throw Error('nieuwe versie niet geactiveerd');}""", {'old': old, 'current': new})
            stored = page.evaluate("""async({name,pad})=>(await (await caches.open(name)).match(new URL(pad,location.href))).text()""",
                                   {'name': new, 'pad': VAULT})
            controle('de nieuwe offline-cache bevat het nieuwe kluisbestand', MARKER in stored)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
raise SystemExit(1 if fouten else 0)
