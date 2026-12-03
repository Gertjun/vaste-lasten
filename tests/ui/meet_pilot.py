"""Lokale prestatiemeting WP4.17 met synthetische Core-kluizen."""
import argparse
import json
from pathlib import Path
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


def measure(browser, origin, size, viewport=None):
    viewport = viewport or {'width': 390, 'height': 844}
    requests = []
    errors = []
    with _vl.met_kluisscherm(
        browser, viewport=viewport,
        timezone_id='Europe/Amsterdam', service_workers='block',
    ) as context:
        context.route('**/*', lambda route: route.continue_()
                      if route.request.url.startswith(origin + '/') else route.abort())
        page = context.new_page()
        page.on('request', lambda request: requests.append(request.url))
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(10000)
        page.set_default_navigation_timeout(15000)
        page.clock.set_fixed_time('2026-12-03T12:00:00+01:00')
        start = perf_counter()
        page.goto(origin, wait_until='load')
        expect(page.locator('#core-empty-name')).to_be_visible()
        startup_ms = (perf_counter() - start) * 1000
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
        start = perf_counter()
        page.locator('#restoreBk').click()
        expect(page.locator('#toast')).to_contain_text(f'{size} lasten')
        restore_ms = (perf_counter() - start) * 1000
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
                void document.querySelector('#v-inzicht').offsetHeight;
                const ms = performance.now() - started;
                if (own.getAttribute('aria-pressed') !== 'true') throw new Error('Filter Eigen niet actief');
                all.click();
                if (i >= 3) samples.push(ms);
            }
            const graph = () => [...document.querySelectorAll('#v-inzicht .bars button')].map(b => b.getAttribute('aria-label'));
            const allLabels = graph();
            own.click();
            const ownLabels = graph();
            all.click();
            if (JSON.stringify(graph()) !== JSON.stringify(allLabels)) throw new Error('Filterreset wijzigt grafiekwaarden');
            return {samples, allLabels, ownLabels, nodes: document.querySelector('#v-inzicht').querySelectorAll('*').length};
        }""")
        expect(page.locator('#v-inzicht .bars button')).to_have_count(12)
        assert not errors, errors
        assert len(samples['allLabels']) == len(samples['ownLabels']) == 12
        assert samples['allLabels'] != samples['ownLabels'], 'Eigen filter wijzigt geen grafiekwaarden'
        return {'startupMs': startup_ms, 'setupMs': setup_ms, 'restoreMs': restore_ms,
                'filterMs': median(samples['samples']), 'filterSamples': samples['samples'],
                'allLabels': samples['allLabels'], 'ownLabels': samples['ownLabels'],
                'nodes': samples['nodes'], 'requests': len(requests),
                'external': sum(not url.startswith(origin + '/') for url in requests)}


def compare(browser, origins, output):
    results = []
    for profile, viewport in [('telefoon', {'width': 390, 'height': 844}),
                              ('laptop', {'width': 1280, 'height': 800})]:
        for size in (100, 500):
            samples = {'baseline': [], 'candidate': []}
            for i in range(5):
                for variant in (['baseline', 'candidate'] if i % 2 == 0 else ['candidate', 'baseline']):
                    print(f'WP4.17 SAMPLE {profile} {size} {variant} {i+1}', flush=True)
                    samples[variant].append(measure(browser, origins[variant], size, viewport))
            a = samples['baseline'][0]
            for sample in samples['baseline'] + samples['candidate']:
                for key in ('allLabels', 'ownLabels'):
                    assert sample[key] == a[key], (profile, size, key, sample[key], a[key])
            summary = {}
            for variant, values in samples.items():
                summary[variant] = {}
                for key in ('startupMs', 'setupMs', 'restoreMs', 'filterMs', 'nodes', 'requests', 'external'):
                    nums = [v[key] for v in values]
                    summary[variant][key] = {'min': min(nums), 'median': median(nums), 'max': max(nums)}
            review = [key for key, base in summary['baseline'].items()
                      if (key.endswith('Ms') and summary['candidate'][key]['median'] > 1.1 * base['median'])
                      or (key in ('requests', 'external') and summary['candidate'][key]['median'] > base['median'])]
            result = {'profile': profile, 'size': size, 'summary': summary,
                      'reviewRequired': review, 'samples': samples}
            results.append(result)
            print('WP4.17 PERF ' + json.dumps({k: v for k, v in result.items() if k != 'samples'}), flush=True)
            Path(output).write_text(json.dumps(results, indent=2), encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', required=True, help='Exacte oorspronkelijke checkout')
    parser.add_argument('--output', default='tests/ui/pilot-performance.json')
    args = parser.parse_args()
    roots = {'baseline': str(Path(args.baseline).resolve()), 'candidate': _vl.APP}
    servers = {k: ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=root))
               for k, root in roots.items()}
    for server in servers.values():
        Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            print(f'Chromium {browser.version} · dezelfde runner/browser voor beide varianten', flush=True)
            compare(browser, {k: f'http://127.0.0.1:{s.server_port}' for k,s in servers.items()}, args.output)
            browser.close()
    finally:
        for server in servers.values():
            server.shutdown()
            server.server_close()


if __name__ == '__main__':
    main()
