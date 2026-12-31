import _vl
import importlib.util
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('server', Path(_vl.APP)/'praktijk-a/start.py')
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)
url = server.URL
key = 'vl-test-a-98d7a2:proef1'
with server.ThreadingHTTPServer(('127.0.0.1',49173),server.Handler) as http, sync_playwright() as pw:
    threading.Thread(target=http.serve_forever,daemon=True).start()
    browser = pw.chromium.launch()
    for width in [1366,320,768]:
        ctx = _vl.met_kluisscherm(browser,viewport={'width':width,'height':820})
        errors, requests = [], []
        ctx.on('request',lambda r:requests.append(r.url))
        def open_page():
            p=ctx.new_page()
            p.set_default_timeout(15000)
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.clock.set_fixed_time('2026-01-31T12:00:00Z')
            p.goto(url)
            p.wait_for_selector('h1')
            return p
        p=open_page()
        p.get_by_text("Offline gereed",exact=True).wait_for()
        assert p.evaluate('(async()=> (await navigator.serviceWorker.ready).scope)()') == url
        assert p.evaluate('caches.keys()') == ['vl-test-a-98d7a2-01']
        assert '2.100' in p.inner_text('.hero')
        p.check('#extra')
        assert '2.600' in p.inner_text('.hero')
        assert p.locator('circle').count()==4 and p.locator('line').count()==2
        assert p.locator('tbody tr').count()==6
        p.evaluate("localStorage.setItem('unrelated','untouched')")
        p.reload()
        p.wait_for_selector('.hero')
        assert p.is_checked('#extra')
        for i in [1,3,2,4,5,6,7,0]:
            p.click(f'.app-nav-btn[data-screen="{["home","home","pay","home","pay","pay","plan","wealth"][i]}"]')
            p.click(f'#routes [data-go="{i}"]')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,i)
        p.click('#routes [data-go="1"]')
        assert '4.100' in p.inner_text('#balance') and '20,00' in p.inner_text('#balance')
        p.click('.app-nav-btn[data-screen=pay]')
        p.click('[data-edit="0"]')
        p.fill('#pension','215')
        p.click('#salary .primary')
        assert 'Eerdere invoer' in p.inner_text('details')
        assert '4.000' in p.inner_text('#content')
        p.fill('#net','-2')
        p.click('.primary')
        assert 'positief' in p.inner_text('#notice')
        p.fill('#net','4000')
        p.click('.primary')
        assert 'dubbel' in p.inner_text('#notice')
        p.fill('#net','100')
        p.fill('#regular','0')
        p.select_option('#kind','Bonus')
        p.click('.primary')
        assert '4.100' in p.inner_text('#content')
        p.click('.app-nav-btn[data-screen=home]')
        p.click('#routes [data-go="3"]')
        p.fill('#rate','50')
        p.click('.primary')
        assert '1.750' in p.inner_text('section')
        p.click('[data-screen=settings].app-nav-btn')
        for theme in ['licht','donker','zwart']:
            p.select_option('#theme',theme)
            assert p.get_attribute('html','data-modus')==theme
        p.close()
        ctx.set_offline(True)
        p=open_page()
        assert '4.100' in p.inner_text('#content')
        assert p.get_attribute('html','data-modus')=='zwart'
        assert p.evaluate("localStorage.getItem('unrelated')")=='untouched'
        assert not p.locator('input[type=file],input[type=password]').count()
        p.evaluate("k=>localStorage.setItem(k,'{bad')",key)
        p.reload()
        p.wait_for_selector('h1')
        assert 'onleesbaar' in p.inner_text('h1')
        p.on('dialog',lambda d:d.accept())
        p.click('[data-reset="2"]')
        p.wait_for_selector('.hero')
        assert 'Onbekend' in p.inner_text('.hero')
        assert all(r.startswith(url) for r in requests),requests
        assert not errors,errors
        assert p.evaluate("localStorage.getItem('unrelated')")=='untouched'
        print('OK praktijk A',width,flush=True)
        ctx.close()
    browser.close()
    # Volledige browserherstart met een uitsluitend voor de test gemaakt profiel.
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as profile:
        for offline in [False, True]:
            ctx = pw.chromium.launch_persistent_context(profile,offline=offline)
            p=ctx.pages[0]
            p.goto(url)
            p.wait_for_selector('.hero')
            if not offline:
                p.get_by_text("Offline gereed",exact=True).wait_for()
                p.check('#extra')
            else:
                assert '2.600' in p.inner_text('.hero')
            ctx.close()
        print('OK koude browserstart zonder netwerk')
    http.shutdown()
