"""WP4.9 en WP4.10: perioden en prijsontwikkeling via de echte Core-app."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

import csv
import json
import base64
import hashlib
import io
from decimal import Decimal
from urllib.request import Request, urlopen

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
            page.locator('#t-instellingen').click()
            page.locator('#vlCoreSettingsMenu [data-vl-page="huis"]').click()
            page.locator('#cat-new').fill('Synthetische categorie')
            page.locator('#cat-add').click()
            category = page.locator('#catPanel .catrow').filter(has_text='Synthetische categorie')
            expect(category).to_have_count(1)

            page.locator('#t-lasten').click()
            page.locator('#filters [data-filter="eigen"]').click()
            page.get_by_role('button', name='Eigen testlast bewerken', exact=True).click()
            expect(page.locator('#f-name')).to_be_focused()
            page.locator('#f-cat').select_option(label='Synthetische categorie')
            page.locator('#form [type="submit"]').click()
            expect(page.locator('#scrim')).to_be_hidden()
            page.locator('#t-inzicht').click()
            category_total = page.locator('.ov-cats .cat-row').filter(has_text='Synthetische categorie')
            expect(category_total).to_contain_text('22,00')
            page.locator('#filters [data-filter="samen"]').click()
            expect(category_total).to_have_count(0)

            page.locator('#t-instellingen').click()
            page.locator('#vlCoreSettingsMenu [data-vl-page="data"]').click()
            page.locator('#x-year').select_option('2027')
            with page.expect_download() as downloaded:
                page.locator('#x-csv').click()
            with open(downloaded.value.path(), encoding='utf-8-sig', newline='') as exported:
                rows = list(csv.DictReader(exported, delimiter=';'))
            categorized = [row for row in rows if row['Categorie'] == 'Synthetische categorie']
            assert len(categorized) == 12, categorized
            assert {row['Naam'] for row in categorized} == {'Eigen testlast'}, categorized
            assert sum(int(row['Gepland'].replace(',', '')) for row in categorized) == 26400

            page.locator('#vlSettingsBack').click()
            page.locator('#vlCoreSettingsMenu [data-vl-page="huis"]').click()
            category.locator('summary').click()
            delete_category = category.locator('[data-catdel]')
            delete_category.click()
            expect(delete_category).to_contain_text('1 last gaat naar Overig')
            delete_category.click()
            expect(category).to_have_count(0)
            page.locator('#t-lasten').click()
            page.locator('#filters [data-filter="eigen"]').click()
            page.get_by_role('button', name='Eigen testlast bewerken', exact=True).click()
            expect(page.locator('#f-cat option:checked')).to_have_text('Overig')
            page.locator('#cancelBtn').click()
            print('OK categorie aanmaken, toewijzen, filteren, exporteren en terugval naar Overig')
            page.locator('#t-maand').click()
            page.locator('#monthClosePanel > details > summary').click()
            page.get_by_role('button', name='Maand afsluiten', exact=True).click()
            expect(page.locator('#monthClosePanel')).to_contain_text('Afgesloten')
            expect(page.locator('#dueTotal')).to_contain_text('45,00')
            expect(page.locator('#maandList [data-amt]')).to_have_count(0)
            page.locator('#t-lasten').click()
            page.get_by_role('button', name='Eigen testlast (kopie) bewerken', exact=True).click()
            expect(page.locator('#f-name')).to_be_focused()
            page.locator('#f-amount').fill('26')
            page.locator('#f-from').select_option('2027-01')
            page.locator('#form [type="submit"]').click()
            expect(page.locator('#scrim')).to_be_hidden()
            page.locator('#t-maand').click()
            expect(page.locator('#dueTotal')).to_contain_text('45,00')
            expect(page.locator('#openAmt')).to_contain_text('20,00')
            page.get_by_role('button', name='Maand heropenen', exact=True).click()
            expect(page.locator('#dueTotal')).to_contain_text('51,00')
            page.get_by_role('button', name='Maand afsluiten', exact=True).click()
            expect(page.locator('#monthClosePanel')).to_contain_text('Eerdere afsluitingen (1)')
            expect(page.locator('#dueTotal')).to_contain_text('51,00')
            page.locator('#filters [data-filter="samen"]').click()
            expect(page.locator('#dueTotal')).to_contain_text('30,00')
            expect(page.get_by_role('button', name='Maand heropenen', exact=True)).to_have_count(0)
            print('OK persoonlijke maandafsluiting, heropenen en nieuwe versie met eerdere afsluiting')
            page.locator('#t-instellingen').click()
            page.locator('#vlCoreSettingsMenu [data-vl-page="backup"]').click()
            page.evaluate("() => { navigator.clipboard.writeText = () => Promise.reject(new Error('test fallback')); }")
            page.locator('#copyBk').click()
            expect(page.locator('#bkText')).not_to_have_value('')
            backup = json.loads(page.locator('#bkText').input_value())
            assert 'monthClosures' not in backup['samen'] and 'monthClosures' not in backup['eigen']
            page.locator('#restoreBk').click()
            expect(page.locator('#toast')).to_contain_text('teruggezet')
            page.locator('#t-maand').click()
            page.locator('#filters [data-filter="eigen"]').click()
            expect(page.locator('#dueTotal')).to_contain_text('51,00')
            expect(page.locator('#monthClosePanel')).to_contain_text('Eerdere afsluitingen (1)')
            print('OK onversleutelde back-up bevat geen afsluitingen en terugzetten behoudt de versies')
            page.locator('#t-inzicht').click()
            page.locator('#v-inzicht [data-scen=""]').click()
            expect(page.locator('#sc-name')).to_be_focused()
            page.locator('#sc-name').fill('Privé proefdraaien')
            page.locator('#sc-add').click()
            page.locator('.sa-n').fill('Fictieve scenario-uitgave')
            page.locator('.sa-a').fill('99')
            expect(page.locator('#sc-res tr').filter(has_text='Totale vaste lasten')).to_contain_text('99,00')
            page.locator('#scenForm [type="submit"]').click()
            scenario = page.locator('.scen-item').filter(has_text='Privé proefdraaien')
            expect(scenario).to_be_visible()

            page.locator('#t-instellingen').click()
            page.locator('#vlCoreSettingsMenu [data-vl-page="backup"]').click()
            page.locator('#bkText').clear()
            page.locator('#copyBk').click()
            expect(page.locator('#bkText')).not_to_have_value('')
            saved = json.loads(page.locator('#bkText').input_value())
            assert 'scen' not in saved['samen']
            assert {item['name'] for item in saved['eigen']['scen'].values()} == {'Privé proefdraaien'}
            backup['samen']['scen'] = saved['eigen']['scen']
            page.locator('#bkText').fill(json.dumps(backup))
            page.locator('#restoreBk').click()
            expect(page.locator('#toast')).to_contain_text('teruggezet')
            page.locator('#copyBk').click()
            expect(page.locator('#toast')).to_contain_text('Back-up staat in het tekstvak')
            restored = json.loads(page.locator('#bkText').input_value())
            assert 'scen' not in restored['samen']
            assert restored['eigen']['scen'] == saved['eigen']['scen']
            page.locator('#vlSettingsBack').click()
            page.locator('#vlCoreSettingsMenu [data-vl-page="data"]').click()
            with page.expect_download() as downloaded:
                page.locator('#x-csv').click()
            with open(downloaded.value.path(), encoding='utf-8-sig') as exported:
                csv_text = exported.read()
            assert 'Fictieve scenario-uitgave' not in csv_text and 'Privé proefdraaien' not in csv_text
            print('OK persoonlijk scenario behouden bij herstel, geweerd uit gezamenlijke kluis en CSV')
            xlsx = page.locator('#x-xlsx')
            xlsx.click()
            expect(page.locator('#toast')).to_contain_text('Het Excel-bestand kon niet worden gemaakt')
            expect(xlsx).to_be_enabled()
            context.set_offline(True)
            xlsx.click()
            expect(page.locator('#toast')).to_contain_text('Voor de eerste export is internet nodig.')
            expect(xlsx).to_be_enabled()
            with page.expect_download() as downloaded:
                page.locator('#x-csv').click()
            with open(downloaded.value.path(), encoding='utf-8-sig') as exported:
                assert exported.read() == csv_text
            print('OK Excel-foutmelding online en offline, CSV blijft offline beschikbaar')
            # Real, independently hashed distribution bytes; the browser still
            # enforces the candidate CSP and SRI on the exact cross-origin URL.
            context.set_offline(False)
            xlsx_url = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js'
            with urlopen(Request(xlsx_url, headers={'Origin': origin}), timeout=45) as response:
                assert response.geturl() == xlsx_url
                cors = response.headers.get('Access-Control-Allow-Origin')
                assert cors in ('*', origin), 'SheetJS requires anonymous CORS for SRI'
                library = response.read(2_000_000)
            assert hashlib.sha256(library).hexdigest() == 'cc015130aa8521e7f088f88898eba949ccdcbfb38df0bd129b44b7273c3a6f41'
            context.route(xlsx_url, lambda route: route.fulfill(
                status=200, body=library,
                headers={'content-type': 'application/javascript', 'access-control-allow-origin': cors}))
            year = page.locator('#x-year').input_value()
            with page.expect_download() as downloaded:
                xlsx.click()
            assert downloaded.value.suggested_filename == f'vaste-lasten-{year}.xlsx'
            with open(downloaded.value.path(), 'rb') as exported:
                data = exported.read()
            assert data[:4] == bytes.fromhex('504b0304')
            workbook = page.evaluate('''encoded => {
                const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
                const X = window.XLSX;
                const wb = X.read(bytes, {type: 'array'});
                return {version:X.version, names:wb.SheetNames,
                    rows:X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[1]], {header:1}),
                    months:X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[2]], {header:1}),
                    categories:X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[3]], {header:1})};
            }''', base64.b64encode(data).decode('ascii'))
            assert workbook['version'] == '0.20.3'
            assert workbook['names'] == ['Lasten', f'Afschrijvingen {year}', f'Per maand {year}', f'Per categorie {year}']
            csv_rows = list(csv.DictReader(io.StringIO(csv_text.lstrip(chr(0xfeff))), delimiter=';'))
            assert len(workbook['rows']) == len(csv_rows) + 1
            assert [r[1] for r in workbook['rows'][1:]] == [r['Naam'] for r in csv_rows]
            expected = sum((Decimal(r['Werkelijk'].replace(',', '.')) for r in csv_rows), Decimal(0))
            assert abs(Decimal(str(workbook['months'][-1][1])) - expected) < Decimal('0.005')
            assert abs(sum((Decimal(str(r[1])) for r in workbook['categories'][1:]), Decimal(0)) - expected) < Decimal('0.005')
            assert 'Fictieve scenario-uitgave' not in json.dumps(workbook) and 'Privé proefdraaien' not in json.dumps(workbook)
            expect(xlsx).to_be_enabled()
            print('OK echte SheetJS 0.20.3 XLSX-export: vier werkbladen, CSV-equivalente namen en totalen, CSP/SRI')

            page.locator('#t-inzicht').click()
            page.locator('#filters [data-filter="alle"]').click()
            january = page.locator('.chart .bars [data-month="0"]')
            page.set_viewport_size({'width': 320, 'height': 640})
            for theme in ('light', 'dark'):
                page.evaluate('(theme) => document.documentElement.dataset.theme = theme', theme)
                expect(january).to_have_accessible_name(
                    'januari: € 75,00, waarvan € 25,00 betaald, 2026: € 50,00. Open deze maand.')
                assert january.locator('.vl-chart-stack .o').evaluate(
                    'element => getComputedStyle(element).backgroundColor'
                ) != january.locator('.vl-chart-stack .p').evaluate(
                    'element => getComputedStyle(element).backgroundColor'
                )
                january.focus()
                page.keyboard.press('Tab')
                page.keyboard.press('Shift+Tab')
                tooltip = january.locator('.tip')
                expect(tooltip).to_be_visible()
                box = tooltip.bounding_box()
                assert box['x'] >= 0 and box['x'] + box['width'] <= 320, box
            print('OK grafiektip op 320 CSS-px, betaald/open en toegankelijke waarden in licht en donker')
            page.locator('#privacyToggle').click()
            expect(page.locator('#privacyStatus')).to_be_visible()
            expect(january).to_be_hidden()
            snapshot = page.locator('body').aria_snapshot()
            assert '75,00' not in snapshot and 'Eigen testlast' not in snapshot, snapshot
            assert 'Bedragen verborgen' in snapshot
            page.keyboard.press('n')
            expect(page.locator('#scrim')).to_be_hidden()
            page.locator('#t-instellingen').click()
            expect(page.locator('#x-csv')).to_be_hidden()
            expect(page.locator('#copyBk')).to_be_hidden()
            page.evaluate("document.getElementById('x-csv').click()")
            expect(page.locator('#toast')).to_be_hidden()
            page.locator('#t-maand').click()
            expect(page.locator('#privacySummary')).to_have_text('januari 2027')
            page.locator('#privacyPrev').click()
            expect(page.locator('#privacySummary')).to_have_text('december 2026')
            page.locator('#privacyToggle').click()
            expect(page.locator('#monthLabel')).to_have_text('december 2026')
            expect(page.locator('#dueTotal')).to_be_visible()

            page.locator('#privacyToggle').click()
            page.locator('#privacyLock').click()
            expect(page.locator('#coreGate')).to_be_visible()
            context.set_offline(False)
            page.reload(wait_until='networkidle')
            page.locator('#core-u-e').fill('synthetic personal password 456')
            page.locator('#core-personal-verify').click()
            page.locator('#core-u-s').fill('synthetic shared password 123')
            page.locator('#core-unlock').click()
            page.locator('#coreGate').wait_for(state='detached')
            expect(page.locator('#privacyStatus')).to_be_visible()
            expect(page.locator('#privacyToggle')).to_have_text('Bedragen tonen')
            page.locator('#privacyLock').click()
            expect(page.locator('#coreGate')).to_be_visible()
            print('OK privacystand scherm, toegankelijkheid, bewerken, export, herstart en vergrendelen')
            assert not errors, errors
            context.close()
    finally:
        server.shutdown()
