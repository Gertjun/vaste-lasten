"""WP4.18/WP9.4: echte browserupdate van de baseline naar deze versie, twee lokale kluizen."""
import argparse
import json
import base64
import re
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--baseline', required=True)
args = parser.parse_args()
root = Path(args.baseline).resolve()
candidate = Path(__file__).resolve().parents[2]

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/vaste-lasten/test-install.html':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(b'<!doctype html><title>Synthetic installation</title>')
            return
        if not path.startswith('/vaste-lasten/'):
            self.send_error(404)
            return
        self.directory = str(root)
        self.path = self.path[len('/vaste-lasten'):]
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
url = origin + '/vaste-lasten/'
def release(folder):
    cache = re.search(r"const CACHE='([^']+)'", (folder / 'sw.js').read_text(encoding='utf-8')).group(1)
    return cache, 'v' + json.loads((folder / 'version.json').read_text(encoding='utf-8'))['version']
old_cache, old_version = release(root)
new_cache, new_version = release(candidate)
assert old_cache != new_cache and old_version != new_version, 'Baseline en kandidaat zijn dezelfde versie'
sibling = 'shell:/sibling/:1.0.0'
shared_pw = 'synthetic shared password 123'
personal_pw = 'synthetic personal password 456'

def open_settings(page, name):
    # De instellingen behouden hun submenu bij opnieuw klikken op dezelfde tab.
    page.locator('#t-overzicht').click()
    page.locator('#t-instellingen').click()
    page.locator('#vlCoreSettingsMenu [data-vl-page="' + name + '"]').click()

def backup_data(page):
    open_settings(page, 'backup')
    with page.expect_download() as download:
        page.locator('#dlBk').click()
    return json.loads(Path(download.value.path()).read_text(encoding='utf-8'))

def restore(page, entries):
    open_settings(page, 'backup')
    page.locator('#bkText').fill(json.dumps(entries))
    page.locator('#restoreBk').click()
    count = sum(len(s['items']) for s in entries.values())
    expect(page.locator('#toast')).to_contain_text(f'{count} lasten')

def unlock(page):
    page.locator('#core-u-e').fill(personal_pw)
    page.locator('#core-personal-verify').click()
    page.locator('#core-u-s').fill(shared_pw)
    page.locator('#core-unlock').click()
    page.locator('#coreGate').wait_for(state='detached', timeout=30000)

def lock(page):
    open_settings(page, 'sync')
    page.locator('#core-lock').click()
    expect(page.locator('#core-u-e')).to_be_visible()

def records(data):
    return {key: sorted(data[key]['items'], key=lambda x:x['id']) for key in ('samen','eigen')}

def entry(id, name, amount):
    return {'id': id, 'name':name, 'amount':amount, 'freq':'m', 'day':1, 'month':1,
            'cat':'overig', 'example':False, 'u':1700000000000}

def fixture(shared, personal):
    return {'samen':{'items':shared,'del':{},'paid':{}},'eigen':{'items':personal,'del':{},'paid':{}}}

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        with browser.new_context(viewport={'width':1280,'height':900},
                                 service_workers='allow', accept_downloads=True,
                                 timezone_id='Europe/Amsterdam') as ctx:
            ctx.route('**/*', lambda route: route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
            page = ctx.new_page()
            page.set_default_timeout(15000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.clock.set_fixed_time('2026-12-03T12:00:00+01:00')
            page.goto(url+'test-install.html')
            page.evaluate("async()=>{await navigator.serviceWorker.register('./sw.js');}")
            page.wait_for_function("""async()=>{const r=await navigator.serviceWorker.getRegistration();
              return !!(r?.active?.state==='activated' && navigator.serviceWorker.controller && !r.installing && !r.waiting)}""",timeout=30000)
            page.goto(url)
            expect(page.locator('#verBtn')).to_have_text(old_version)
            page.locator('#core-empty-name').fill('Synthetische upgrade')
            page.locator('#core-empty-storage').select_option('local')
            page.locator('#core-empty-s').fill(shared_pw)
            page.locator('#core-empty-e').fill(personal_pw)
            page.locator('#core-empty-setup').click()
            page.locator('#coreGate').wait_for(state='detached',timeout=30000)
            restore(page,fixture([entry('upgrade-s','Synthetisch samen',123)],[entry('upgrade-e','Synthetisch eigen',45)]))
            before = records(backup_data(page))
            assert [x['id'] for x in before['samen']] == ['upgrade-s'], before
            assert [x['id'] for x in before['eigen']] == ['upgrade-e'], before
            # Oude worker heeft een origin-brede delete; voeg de zustercache
            # pas toe NADAT de oude worker volledig actief is.
            page.evaluate("""async name=>{const c=await caches.open(name);
              await c.put('/sibling/index.html',new Response('sibling-marker'));}""",sibling)
            assert old_cache in page.evaluate('()=>caches.keys()')
            # Vergrendelen flusht beide kluizen. Heropenen vóór de normale
            # updateklik, omdat de knop op het vergrendelscherm inert is.
            lock(page)
            unlock(page)
            root = candidate
            page.clock.set_fixed_time('2026-12-03T12:06:00+01:00')
            page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
            expect(page.locator('#verBtn')).to_have_attribute('data-update','1')
            page.locator('#verBtn').click()
            expect(page.locator('#core-u-e')).to_be_visible(timeout=30000)
            # De oude applyUpdate wacht op reg.update(),
            # niet op activatie. #911: eerste reload toont weer de oude versie.
            # Wacht op daadwerkelijke nieuwe cache/activatie voordat één
            # extra normale gebruikersactie wordt toegestaan.
            page.wait_for_function("""async ({old,current,sibling})=>{
              const keys=await caches.keys();return !keys.includes(old)&&keys.includes(current)&&keys.includes(sibling);
            }""",arg={'old':old_cache,'current':new_cache,'sibling':sibling},timeout=30000)
            page.wait_for_function("""async()=>{const r=await navigator.serviceWorker.getRegistration();
              return !!(r?.active?.state==='activated' && navigator.serviceWorker.controller && !r.installing && !r.waiting)}""",timeout=30000)
            if page.locator('#verBtn').inner_text().strip() != new_version:
                expect(page.locator('#verBtn')).to_have_attribute('data-update','1')
                # Oude versielabel is inert op het lockscherm. Eerst via
                # bestaande wachtwoorden openen en vóór herladen vergelijken.
                unlock(page)
                assert records(backup_data(page)) == before
                page.locator('#verBtn').click()
                expect(page.locator('#core-u-e')).to_be_visible(timeout=30000)
                print('WP9.4 Vaste Lasten: tweede normale updateklik nodig na activering',flush=True)
            else:
                print('WP9.4 Vaste Lasten: eerste updateklik voldoende',flush=True)
            expect(page.locator('#verBtn')).to_have_text(new_version,timeout=30000)
            assert page.evaluate("""async name=>(await (await caches.open(name)).match('/sibling/index.html')).text()""",sibling)=='sibling-marker'
            unlock(page)
            assert records(backup_data(page)) == before
            lock(page)
            ctx.set_offline(True)
            page.reload(wait_until='load')
            expect(page.locator('#verBtn')).to_have_text(new_version)
            unlock(page)
            assert records(backup_data(page)) == before
            # First-ever Excel export is offline, after a real worker upgrade.
            assert page.evaluate("()=>typeof window.XLSX === 'undefined'")
            assert page.evaluate("""async name=>!!(await (await caches.open(name)).match(new URL('./js/vendor/xlsx-0.20.3.full.min.js',location.href)))""",new_cache)
            open_settings(page, 'data')
            year = page.locator('#x-year').input_value()
            with page.expect_download() as downloaded:
                page.locator('#x-xlsx').click()
            data = Path(downloaded.value.path()).read_bytes()
            assert data[:4] == bytes.fromhex('504b0304')
            assert downloaded.value.suggested_filename == f'vaste-lasten-{year}.xlsx'
            result = page.evaluate("""encoded=>{
                const X=window.XLSX, bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
                const wb=X.read(bytes,{type:'array'});
                return {version:X.version,names:wb.SheetNames,
                  rows:X.utils.sheet_to_json(wb.Sheets.Lasten,{header:1})};
            }""",base64.b64encode(data).decode('ascii'))
            assert result['version']=='0.20.3'
            assert result['names']==['Lasten',f'Afschrijvingen {year}',f'Per maand {year}',f'Per categorie {year}']
            assert {r[0]:r[4] for r in result['rows'][1:]}=={'Synthetisch samen':123,'Synthetisch eigen':45}
            print('PASS WP9.2: first XLSX export from real offline precache, two vaults unchanged',flush=True)
            restore(page,fixture([], [entry('upgrade-e2','Synthetisch offline',67)]))
            after = records(backup_data(page))
            assert after['samen']==before['samen']
            assert next(x for x in after['eigen'] if x['id']=='upgrade-e')==before['eigen'][0]
            assert {x['id'] for x in after['eigen']}=={'upgrade-e','upgrade-e2'}
            lock(page)
            page.reload(wait_until='load')
            unlock(page)
            assert records(backup_data(page))==after
            assert not errors, errors
            print('PASS WP9.4 Vaste Lasten: echte update, twee lokale kluizen, cache-isolatie, offline herstel en heropening')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
