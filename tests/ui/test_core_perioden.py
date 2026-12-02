"""WP4.9 en WP4.10: perioden en prijsontwikkeling via de echte Core-app."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

import _vl
from playwright.sync_api import expect, sync_playwright


def add_last(page, name, amount, scope):
    page.locator('#addBtn2').click()
    expect(page.locator('#f-name')).to_be_focused()
    page.locator(f'label[for="f-type-{scope}"]').click()
    page.locator('#f-name').fill(name)
    page.locator('#f-amount').fill(amount)
    page.locator('#form [type="submit"]').click()
    expect(page.locator('#scrim')).to_be_hidden()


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
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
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
            expect(page.locator('#f-name')).to_be_focused()
            expect(page.locator('#f-start-month')).to_have_value('2027-01')
            page.locator('#form [type="submit"]').click()
            expect(page.locator('#scrim')).to_be_hidden()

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
            drivers = page.locator('.yoy-drivers')
            expect(drivers).to_contain_text('Andere of eenmalige afschrijvingen')
            expect(drivers).not_to_contain_text('Prijswijzigingen')

            page.locator('#t-lasten').click()
            page.get_by_role('button', name='Eigen testlast bewerken', exact=True).click()
            expect(page.locator('#f-name')).to_be_focused()
            page.locator('#f-amount').fill('22')
            page.locator('#f-from').select_option('2027-01')
            page.locator('#form [type="submit"]').click()
            expect(page.locator('#scrim')).to_be_hidden()
            page.locator('#t-maand').click()
            page.locator('#maandList .amt-btn[aria-label^="Eigen testlast:"]').click()
            expect(page.locator('#amt-v')).to_be_focused()
            page.locator('#amt-v').fill('25')
            page.locator('#amtForm [type="submit"]').click()
            page.locator('#t-inzicht').click()

            expected_drivers = [
                ('Prijswijzigingen', '24,00'),
                ('Andere of eenmalige afschrijvingen', '240,00'),
                ('Afwijkingen van geplande bedragen', '3,00'),
            ]
            for label, amount in expected_drivers:
                expect(drivers.locator('li').filter(has_text=label)).to_contain_text(amount)
            expect(comparison).to_contain_text('867,00 in 2027')
            expect(comparison).to_contain_text('600,00 in 2026')
            page.locator('#filters [data-filter="samen"]').click()
            expect(drivers).to_have_count(0)
            print('OK jaarverschil: € 24 prijs + € 240 gewijzigde afschrijvingen + € 3 betaalafwijking')
            assert not errors, errors
            context.close()
    finally:
        server.shutdown()
