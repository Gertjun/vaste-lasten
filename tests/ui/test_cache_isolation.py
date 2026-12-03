"""WP9.2: echte origin-brede CacheStorage-isolatie, synthetische server."""
import functools
import http.server
import pathlib
import tempfile
import threading
import shutil
import re
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
current = re.search(r"const CACHE='([^']+)'", (ROOT / 'sw.js').read_text()).group(1)
old = 'vaste-lasten-3.10.1-core-v1.5.0'
foreign = 'shell:synthetic-games:1.35.0'
unknown = 'vaste-lasten-unrecognised'
with tempfile.TemporaryDirectory() as tmp:
    web = pathlib.Path(tmp)
    app = web / 'vaste-lasten'
    app.mkdir()
    # Alleen de daadwerkelijke statische appbestanden, geen lokale data of repo.
    for name in ['index.html','manifest.webmanifest','sw.js','version.json','core-manifest.json','pwa-core.lock.json',
                 'icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:
        shutil.copy2(ROOT / name, app / name)
    for name in ['js','css']:
        shutil.copytree(ROOT / name, app / name)
    (app / 'probe.html').write_text('<!doctype html><title>Synthetische cacheproef</title>')
    (app / 'probe.txt').write_text('own network asset')
    sibling = web / 'Games-Backlog'
    sibling.mkdir()
    (sibling / 'probe.txt').write_text('sibling network asset')
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            ctx = browser.new_context(service_workers='allow')
            page = ctx.new_page()
            page.goto(base + '/vaste-lasten/probe.html')
            page.evaluate("""async ({old,foreign,unknown})=>{
              const asset=new URL('./probe.txt',location.href);
              const shell=new URL('./index.html',location.href);
              await caches.open(old);
              const f=await caches.open(foreign);
              await f.put(asset,new Response('foreign poisoned asset'));
              await f.put(shell,new Response('foreign poisoned shell'));
              await caches.open(unknown);
              await caches.open('crypto-portfolio-5.7.0-core1.5.0');
            }""", {'old':old,'foreign':foreign,'unknown':unknown})
            page.evaluate("async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready}")
            page.wait_for_function("!!navigator.serviceWorker.controller")
            keys=page.evaluate("()=>caches.keys()")
            assert old not in keys, keys
            assert {current,foreign,unknown,'crypto-portfolio-5.7.0-core1.5.0'}.issubset(keys), keys
            print('OK activering behoudt caches van andere apps en onbekende namen')
            assert page.evaluate("async()=>await (await fetch('./probe.txt')).text()") == 'own network asset'
            assert page.evaluate("async name=>await (await (await caches.open(name)).match('./probe.txt')).text()", foreign) == 'foreign poisoned asset'
            print('OK identieke URL in andere cache wordt niet gelezen of overschreven')
            assert page.evaluate("async()=>await (await fetch('../Games-Backlog/probe.txt')).text()") == 'sibling network asset'
            assert not page.evaluate("async name=>!!(await (await caches.open(name)).match('../Games-Backlog/probe.txt'))", current)
            print('OK zustermap buiten scope komt niet in eigen cache')
            # Een bezochte andere HTML-route mag de echte shell niet vervangen.
            page.reload()
            assert page.title() == 'Synthetische cacheproef'
            ctx.set_offline(True)
            assert page.evaluate("async()=>await (await fetch('./probe.txt')).text()") == 'own network asset'
            shell = page.evaluate("async()=>await (await fetch('./index.html')).text()")
            assert '<title>Vaste Lasten' in shell, shell[:120]
            print('OK offline assets en oorspronkelijke app-shell blijven bruikbaar')
            page.goto(base + '/vaste-lasten/index.html',wait_until='domcontentloaded')
            assert 'Vaste Lasten' in page.title()
            assert foreign in page.evaluate("()=>caches.keys()")
            print('OK echte offline navigatie naar app met eigen shell')
            ctx.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)
