"""3.10.4: een apparaat met echt volle browseropslag overschrijft na heropenen geen nieuwere lasten op GitHub.

Twee apparaten in Core-mode tegen een nagebootste GitHub. Uitsluitend synthetische gegevens.
"""
import base64
import json
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlsplit

import _vl
from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


SHARED = 'synthetic shared password 123'
PERSONAL = 'synthetic personal password 456'
FILES = {}
PUTS = [0]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=_vl.APP))
Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/index.html'


def ok(condition, text):
    print(('OK ' if condition else 'FOUT ') + text, flush=True)


def github(route):
    request = route.request
    path = unquote(urlsplit(request.url).path)
    reply = lambda status, body: route.fulfill(status=status, content_type='application/json', body=json.dumps(body))
    if '/contents/' not in path:
        return reply(200, {'private': True, 'default_branch': 'main'})
    path = path.split('/contents/')[1]
    current = FILES.get(path)
    if request.method == 'PUT':
        body = request.post_data_json
        if body.get('sha') != (current['sha'] if current else None):
            return reply(409, {})
        PUTS[0] += 1
        FILES[path] = {'sha': f'sha-{PUTS[0]}', 'content': body['content']}
        return reply(200, {'content': {'sha': FILES[path]['sha']}})
    return reply(200, {**current, 'encoding': 'base64'}) if current else reply(404, {})


def device(browser):
    ctx = _vl.met_kluisscherm(browser, viewport={'width': 1280, 'height': 900}, service_workers='block', accept_downloads=True)
    ctx.route('https://api.github.com/**', github)
    ctx.route('https://fonts.googleapis.com/**', lambda route: route.fulfill(status=200, body=''))
    return ctx


def open_app(ctx):
    page = ctx.new_page()
    page.set_default_timeout(30000)
    page.goto(URL)
    page.wait_for_load_state('networkidle')    # de app tekent het vergrendelscherm na het laden van Core opnieuw
    return page


def open_settings(page, name):
    page.locator('#t-overzicht').click()
    page.locator('#t-instellingen').click()
    page.locator('#vlCoreSettingsMenu [data-vl-page="' + name + '"]').click()


def unlock(page):
    page.locator('#core-u-e').fill(PERSONAL)
    page.locator('#core-personal-verify').click()
    page.locator('#core-u-s').fill(SHARED)
    page.locator('#core-unlock').click()


def unlocked(page):
    page.locator('#coreGate').wait_for(state='detached')


def sync(page):
    open_settings(page, 'sync')
    page.locator('#core-sync').click()
    expect(page.locator('#core-sync')).to_be_enabled()
    page.wait_for_timeout(500)


def restore(page, count):
    entries = [{'id': f'last-{i}', 'name': f'Synthetische last {i}', 'amount': 10, 'freq': 'm', 'day': 1, 'month': 1,
                'cat': 'overig', 'example': False, 'u': 1700000000000} for i in range(count)]
    empty = {'items': [], 'del': {}, 'paid': {}}
    open_settings(page, 'backup')
    page.locator('#bkText').fill(json.dumps({'samen': {**empty, 'items': entries}, 'eigen': empty}))
    page.locator('#restoreBk').click()
    expect(page.locator('#toast')).to_contain_text(f'{count} lasten')
    sync(page)


def count(page):
    open_settings(page, 'backup')
    with page.expect_download() as download:
        page.locator('#dlBk').click()
    return len(json.loads(Path(download.value.path()).read_text(encoding='utf-8'))['samen']['items'])


def reopen(ctx, page):
    page.close()
    page = open_app(ctx)
    unlock(page)
    return page


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    a_ctx, b_ctx = device(browser), device(browser)
    a = open_app(a_ctx)
    for field, value in [('name', 'Proef volle opslag'), ('owner', 'synthetic'), ('repo', 'synthetic'),
                         ('token', 'synthetic'), ('s', SHARED), ('e', PERSONAL)]:
        a.locator('#core-empty-' + field).fill(value)
    a.locator('#core-empty-storage').select_option('online')
    a.locator('#core-empty-setup').click()
    unlocked(a)
    restore(a, 5)
    shared = next(path for path in FILES if path.endswith('/samen.json'))
    workspace = re.search(r'([a-f0-9-]{36})', shared).group(1)

    b = open_app(b_ctx)
    b.get_by_role('tab', name='Bestaande koppelen').click()
    b.locator('#coreGate details', has=b.locator('#core-existing-connect')).evaluate_all('els => els.forEach(el => { el.open = true; })')
    for field, value in [('name', 'Proef volle opslag'), ('workspace-id', workspace), ('owner', 'synthetic'), ('repo', 'synthetic'),
                         ('token', 'synthetic'), ('s', SHARED), ('e', PERSONAL)]:
        b.locator('#core-existing-' + field).fill(value)
    b.locator('#core-existing-connect').click()
    unlocked(b)
    for page in (a, b, a, b):       # beide apparaten registreren en bijwerken
        sync(page)
    ok(count(b) == 5, 'het tweede apparaat begint met 5 lasten')

    restore(a, 205)
    ok(count(a) == 205, 'het eerste apparaat heeft 205 lasten')
    newest = FILES[shared]['sha']

    # Vul de echte localStorage van apparaat B tot er nog ongeveer 1 kB vrij is.
    free = b.evaluate("""() => {
      let text = '', step = 4194304;
      while (step >= 512) {
        try { localStorage.setItem('synthetische-vulling', text + 'x'.repeat(step)); text += 'x'.repeat(step); }
        catch { step /= 2; }
      }
      localStorage.setItem('synthetische-vulling', text.slice(0, -1024));
      return text.length;
    }""")
    ok(free > 1000000, f'de browseropslag van het tweede apparaat is echt vol ({free} tekens vulling)')
    sync(b)
    ok(FILES[shared]['sha'] == newest, 'ophalen met volle opslag wijzigt GitHub niet')

    b = reopen(b_ctx, b)
    b.wait_for_function("() => !document.getElementById('coreGate') || document.getElementById('core-gate-err')?.textContent")
    message = b.locator('#core-gate-err').inner_text() if b.locator('#coreGate').count() else 'geen'
    ok(FILES[shared]['sha'] == newest, f'heropenen met nog steeds volle opslag wijzigt GitHub niet (melding: {message})')

    b.close()
    b = open_app(b_ctx)
    b_ctx.set_offline(True)
    unlock(b)
    unlocked(b)
    ok(count(b) == 5, 'offline openen en een back-up maken lukt ook met volle opslag')
    b_ctx.set_offline(False)
    b.wait_for_timeout(2000)        # de app synchroniseert vanzelf zodra er weer verbinding is
    ok(FILES[shared]['sha'] == newest, 'weer online met volle opslag wijzigt GitHub niet')

    b.evaluate("() => localStorage.removeItem('synthetische-vulling')")
    b = reopen(b_ctx, b)
    unlocked(b)
    ok(count(b) == 205, 'na ruimte maken en heropenen haalt het tweede apparaat alle 205 lasten op')
    sync(b)
    sync(a)
    ok(count(a) == 205, 'het eerste apparaat houdt alle 205 lasten')
    browser.close()
server.shutdown()
