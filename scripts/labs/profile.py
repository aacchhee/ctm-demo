"""Compare real playback on two rendered sites in alternating order.

Run python3 scripts/labs/profile.py BEFORE AFTER. These are diagnostics, not
pass/fail timing thresholds. Each run gets a new browser context and records
requestAnimationFrame intervals and slider changes. These measure playback
cadence, not the number of frames physically displayed by a GPU.
"""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from math import ceil
import os
from pathlib import Path
from statistics import median
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def serve(site):
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=site)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}'
        finally:
            server.shutdown()
            thread.join()


def playback(browser, origin, lab):
    with browser.new_context(viewport={'width': 1280, 'height': 940}, has_touch=True,
                             service_workers='block') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.goto(f'{origin}/lab-{lab}.html')
        page.locator('#lab[data-ready=true]').wait_for(state='attached')
        if lab == 'springs':
            # The opening experiment is free motion. The reset defaults use
            # a driven spring with a stationary 3D frequency response.
            page.locator('.lab-measure').click()
            page.get_by_role('button', name='Reset experiment').click()
            page.locator('.lab-metrics').get_by_text('Steady A').wait_for()
        page.locator('.lab-board').first.scroll_into_view_if_needed()
        page.wait_for_timeout(450)
        frames = page.evaluate("""async () => {
            const slider = document.querySelector('.lab-clock input[type=range]');
            const play = document.querySelector('.lab-clock button');
            slider.value = 0;
            slider.dispatchEvent(new Event('input', {bubbles:true}));
            const view = Object.values(JXG.boards)[0].objectsList.find(e => e.elType === 'view3d');
            if (!view.glLayer().live) throw Error('WebGL required');
            const frames = [];
            let previous, lastValue, changes = 0;
            play.click();
            for (let i = 0; i < 45; i++) {
                await new Promise(requestAnimationFrame);
                const now = performance.now();
                if (!play.hasAttribute('data-playing')) break;
                if (i >= 5) {
                    frames.push(now - previous);
                    if (slider.value !== lastValue) changes++;
                }
                previous = now;
                lastValue = slider.value;
            }
            if (play.hasAttribute('data-playing')) play.click();
            if (!changes) throw Error('Playback did not advance');
            return {frames, changes};
        }""")
        if errors:
            raise RuntimeError(errors)
        return frames['frames'], frames['changes']


def describe(values):
    p95 = sorted(values)[ceil(0.95 * len(values)) - 1]
    return f'n={len(values)} median={median(values):.2f} ms p95={p95:.2f} ms'


def compare(before, after):
    labs = ('pendulums', 'springs', 'waves')
    with serve(before) as a, serve(after) as b, sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM'),
            args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
        )
        print(f'Chromium {browser.version}, ANGLE SwiftShader, 1280 × 940', flush=True)
        runs = {name: {lab: [] for lab in labs} for name in ('before', 'after')}
        for name in ('before', 'after', 'after', 'before'):
            for lab in labs:
                samples, changes = playback(browser, a if name == 'before' else b, lab)
                runs[name][lab].extend(samples)
                print(lab, name, describe(samples), f'slider changes={changes}', flush=True)
        browser.close()
    for lab in labs:
        for name in runs:
            print('combined', lab, name, describe(runs[name][lab]))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('before', type=Path)
    parser.add_argument('after', type=Path)
    args = parser.parse_args()
    for site in (args.before, args.after):
        if not (site / 'lab-pendulums.html').is_file():
            parser.error(f'Missing rendered labs in {site}')
    compare(args.before, args.after)
