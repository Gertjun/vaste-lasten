"""WP4.9: synthetische maand- en jaargrenzen via de echte Core-app."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

import _vl
from playwright.sync_api import expect, sync_playwright


def add_last(page, name, amount, scope):
    page.locator('#addBtn2').click()
    page.locator(f'label[for="f-type-{scope}"]').click()
    page.locator('#f-name').fill(name)
    page.locator('#f-amount').fill(amount)
    page.locator('#form [type="submit"]').click()


with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=_vl.APP)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            context = _vl.met_kluisscherm(
                browser, viewport={'width': 390, 'height': 844},
                timezone_id='Europe/Amsterdam', service_workers='block',
            )
            origin = f'http://127.0.0.1:{server.server_port}'
            context.route('**/*', lambda route: route.continue_()
                          if route.request.url.startswith(origin + '/') else route.abort())
            page = context.new_page()
            page.clock.set_fixed_time('2027-01-15T12:00:00+01:00')
            page.goto(origin)
            page.locator('#core-empty-name').fill('Synthetische perioden')
            page.locator('#core-empty-storage').select_option('local')
            page.locator('#core-empty-s').fill('synthetic shared password 123')
            page.locator('#core-empty-e').fill('synthetic personal password 456')
            page.locator('#core-empty-setup').click()
            page.locator('#coreGate').wait_for(state='detached')

            page.locator('#t-lasten').click()
            add_last(page, 'Eigen testlast', '20', 'e')
            add_last(page, 'Gezamenlijke testlast', '30', 's')
            page.get_by_role('button', name='Eigen testlast').first.click()
            page.locator('#duplicateBtn').click()
            expect(page.locator('#f-start-month')).to_have_value('2027-01')
            page.locator('#form [type="submit"]').click()

            page.locator('#t-maand').click()
            page.locator('#prev').click()
            expect(page.locator('#monthLabel')).to_have_text('december 2026')
            expect(page.locator('#dueTotal')).to_contain_text('50,00')
            expect(page.locator('#maandList')).not_to_contain_text('Eigen testlast (kopie)')
            page.locator('#next').click()
            expect(page.locator('#monthLabel')).to_have_text('januari 2027')
            expect(page.locator('#dueTotal')).to_contain_text('70,00')
            expect(page.locator('#maandList')).to_contain_text('Eigen testlast (kopie)')
            print('OK december/januari: ingangsmaand bepaalt zichtbaarheid en maandtotaal')

            page.locator('#filters [data-filter="samen"]').click()
            expect(page.locator('#dueTotal')).to_contain_text('30,00')
            expect(page.locator('#maandList')).not_to_contain_text('Eigen testlast')
            page.locator('#filters [data-filter="eigen"]').click()
            expect(page.locator('#dueTotal')).to_contain_text('40,00')
            expect(page.locator('#maandList')).not_to_contain_text('Gezamenlijke testlast')
            page.locator('#filters [data-filter="alle"]').click()
            page.locator('#t-inzicht').click()
            comparison = page.locator('.ov-yoy .yoy-big .note')
            expect(comparison).to_contain_text('840,00 in 2027')
            expect(comparison).to_contain_text('600,00 in 2026')
            print('OK kluizenfilter en jaartotalen: kopie telt pas in 2027 mee')
            context.close()
    finally:
        server.shutdown()
