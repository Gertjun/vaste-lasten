"""Lokale prestatiemeting WP4.17 met synthetische Core-kluizen."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from statistics import median
from threading import Thread
from time import perf_counter

import _vl
from playwright.sync_api import expect, sync_playwright


def backup(size):
    stores = {scope: {'items': [], 'del': {}, 'paid': {}} for scope in ('samen', 'eigen')}
    for index in range(size):
        scope = 'samen' if index % 2 else 'eigen'
        stores[scope]['items'].append({
            'id': f'pilot-{index}', 'name': f'Synthetische last {index:04}',
            'amount': 10 + index % 90, 'freq': 'm', 'day': 1 + index % 28,
            'cat': 'overig', 'u': 1,
        })
    return json.dumps(stores)


def measure(browser, origin, size):
    with _vl.met_kluisscherm(
        browser, viewport={'width': 390, 'height': 844},
        timezone_id='Europe/Amsterdam', service_workers='block',
    ) as context:
        context.route('**/*', lambda route: route.continue_()
                      if route.request.url.startswith(origin + '/') else route.abort())
        page = context.new_page()
        page.clock.set_fixed_time('2026-12-03T12:00:00+01:00')
        page.goto(origin)
        page.locator('#core-empty-name').fill('Synthetische prestatiemeting')
        page.locator('#core-empty-storage').select_option('local')
        page.locator('#core-empty-s').fill('synthetic shared password 123')
        page.locator('#core-empty-e').fill('synthetic personal password 456')
        start = perf_counter()
        page.locator('#core-empty-setup').click()
        page.locator('#coreGate').wait_for(state='detached')
        setup_ms = (perf_counter() - start) * 1000

        page.locator('#t-instellingen').click()
        page.locator('#vlCoreSettingsMenu [data-vl-page="backup"]').click()
        page.locator('#bkText').fill(backup(size))
        page.locator('#restoreBk').click()
        expect(page.locator('#toast')).to_contain_text(f'{size} lasten')
        page.locator('#t-overzicht').click()
        expect(page.locator('.ov-month')).to_be_visible()

        samples = page.evaluate("""() => {
            document.querySelector('#t-inzicht').click();
            const own = document.querySelector('#filters [data-filter="eigen"]');
            const all = document.querySelector('#filters [data-filter="alle"]');
            const samples = [];
            for (let i = 0; i < 13; i++) {
                const started = performance.now();
                own.click();
                const ms = performance.now() - started;
                if (own.getAttribute('aria-pressed') !== 'true') throw new Error('Filter Eigen niet actief');
                all.click();
                if (i >= 3) samples.push(ms);
            }
            return samples;
        }""")
        expect(page.locator('#v-inzicht .bars button')).to_have_count(12)
        return setup_ms, samples


def main():
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=_vl.APP)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                print(f'Chromium {browser.version} · 390 × 844 CSS-px')
                for size in (100, 500):
                    setups, filters = [], []
                    for _ in range(3):
                        setup, result = measure(browser, f'http://127.0.0.1:{server.server_port}', size)
                        setups.append(setup)
                        filters.extend(result)
                    print(f'{size} lasten · nieuwe kluis mediaan {median(setups):.1f} ms · '
                          f'filter en render mediaan {median(filters):.1f} ms, maximum {max(filters):.1f} ms')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
