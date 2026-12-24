"""Exercise the native CTM cards and their sandboxed graphs on a static HTTP server."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import os
import re
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from browser import QuietHandler, check_horizontal_rotation, check_mobile_width


# The expected answers here are independent of the generated XML and its qtests.
CASES = [
    ('flood', '2.1', '4', '2^2'),
    ('fold', '0.9', '2', '6/3'),
    ('waves', '2', '1', '3-2'),
]


def wave_cut(scene):
    # GL3D cuts actual SVG subpaths at the depth transitions. Count the
    # rendered dashes, including at the initial phone angle.
    parts = scene.evaluate("""s => [...s.querySelectorAll('path[stroke="#133956"]')]
        .filter(p => p.getTotalLength() > 0)
        .map(p => [Number(p.getAttribute('stroke-opacity')),parseFloat(p.getAttribute('stroke-width')),
                    p.getTotalLength(),p.getAttribute('d').split('M').length-1]).sort()""")
    assert len(parts) == 2, parts
    hidden, visible = parts
    assert 0 < hidden[0] < visible[0] == 1 and 0 < hidden[1] < visible[1] <= 2, parts
    assert hidden[3] > 5 and visible[2] > 10, parts
    return visible[2]


def skips_answer(slider, answer, exact):
    # From the typed answer one key press leads to either side of it. The
    # browser itself decides which values its slider can take.
    for key, side in [('ArrowRight', 1), ('ArrowLeft', -1)]:
        answer.fill(f'{exact:g}')
        slider.press(key)
        expect(answer).not_to_have_value(f'{exact:g}')
        assert (float(answer.input_value()) - exact) * side > 0, (key, answer.input_value())
    values = []
    slider.press('Home')
    for _ in range(100):
        values.append(float(slider.input_value()))
        if values[-1] == float(slider.get_attribute('max')):
            break
        slider.press('ArrowRight')
    assert values[0] == 0 and values[-1] == float(slider.get_attribute('max')), values
    assert all(abs(x - exact) > 0.05 for x in values), values
    slider.press('End')
    expect(answer).to_have_value(slider.get_attribute('max'))


def attempt(page, name, wrong, right, equivalent):
    card = page.locator(f'#{name} .ctm-stack[data-backend="maxima"]')
    card.scroll_into_view_if_needed()
    answer = card.locator('input.stack-answer[data-name="ans1"]')
    result = card.locator('.stack-result')
    iframe = card.locator('iframe.stack-jsxgraph-frame')
    expect(iframe).to_have_attribute('sandbox', 'allow-scripts')
    frame = iframe.content_frame
    scene = frame.locator('#scene3d')
    slider = frame.locator('#setting3d')
    expect(scene).to_have_attribute('aria-label', re.compile('Rotate .* arrow keys'))
    expect(scene.locator('canvas').first).to_be_visible(timeout=30000)
    assert scene.evaluate("() => origin === 'null' && !!JXG.GL3D && !!stack_jxg")
    expect(frame.locator('script[src$="/jsxgraph-3d.js"]')).to_have_attribute(
        'src', page.url.rsplit('/', 1)[0] + '/jsxgraph-3d.js')
    expect(card.locator('.stack-toolbar, .stack-new-variant, .stack-variant-approval')).to_have_count(0)
    check_horizontal_rotation(page, scene)
    if name == 'waves':
        length = wave_cut(scene)
        for _ in range(9):
            scene.press('ArrowLeft')
        assert wave_cut(scene) > length + 25
    before = scene.screenshot()
    scene.press('ArrowRight')
    assert scene.screenshot() != before, f'{name}: camera did not move'
    expect(answer).to_have_value('')

    def submit(expected, button='check'):
        card.locator('.stack-' + button).click()
        expect(result).to_have_attribute('data-state', expected, timeout=180000)

    # Real board -> CTM input -> Maxima -> the XML's incorrect feedback.
    slider.fill(wrong)
    expect(answer).to_have_value(wrong)
    submit('retry')
    expect(card.locator('.stack-generalfeedback')).to_be_hidden()
    expect(result.locator('.stack-prt-feedback')).to_be_visible()

    # The other direction must also work. An invalid expression cannot grade.
    answer.fill('1+')
    submit('invalid')
    answer.fill(right)
    expect(frame.locator('strong')).to_have_text(f'{float(right):.1f}')
    if name == 'waves':
        expect(slider).to_have_value(right)
        # The buoy at the sharp zero-amplitude minimum is visible from
        # above. The surrounding mesh alone can wrongly hide it here.
        for _ in range(7):
            scene.press('ArrowUp')
        for _ in range(4):
            scene.press('ArrowLeft')
            expect(scene.locator('[fill="#b83918"]').first).to_have_attribute('fill-opacity', '1')
        expect(answer).to_have_value(right)
    else:
        skips_answer(slider, answer, float(right))
        answer.fill(right)
    submit('valid', 'validate')
    submit('correct')
    expect(result.locator('.stack-prt-feedback')).to_be_visible()

    expect(card.locator('.stack-generalfeedback')).to_be_visible()
    assert card.locator('.stack-generalfeedback').inner_text().strip()

    # The slider cannot represent an expression. A board flush on Check must
    # preserve the written expression, which STACK grades by equivalence.
    answer.fill(equivalent)
    submit('correct')
    expect(answer).to_have_value(equivalent)
    card.locator('.stack-reset').click()
    expect(answer).to_have_value('')
    expect(slider).to_have_value('0')
    expect(result).to_be_empty()
    expect(card.locator('.stack-jsxgraph-error')).to_have_count(0)
    print(f'Passed STACK {name}', flush=True)


def pinch(page, origin):
    page.goto(origin + '/stack/index.html')
    card = page.locator('#flood .ctm-stack')
    scene = card.locator('iframe').content_frame.locator('#scene3d')
    card.scroll_into_view_if_needed()
    expect(scene.locator('canvas').first).to_be_visible(timeout=60000)
    scene.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
    box = scene.bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    device = page.context.new_cdp_session(page)

    def touch(kind, *fingers):
        device.send('Input.dispatchTouchEvent', dict(type='touch' + kind, touchPoints=[
            dict(id=i, x=x, y=y) for i, (x, y) in enumerate(fingers)]))
        # The gesture reaches the sandboxed frame after a frame or two.
        return scene.evaluate("""async () => {
            for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
            const {az, el} = Object.values(JXG.boards)[0].objectsList.find(o => o.elType === 'view3d').angles;
            return [az, el];
        }""")

    start = touch('Start', (x, y))
    turned = touch('Move', (x + 30, y + 15))
    assert turned != start, 'one finger must turn the board'
    touch('Start', (x + 30, y + 15), (x - 30, y - 30))
    for i in range(5, 41, 5):
        now = touch('Move', (x + 30 + i, y + 15 + i), (x - 30 - i, y - 30 - i))
        assert now == turned, 'a pinch must not turn the board'
    touch('End')
    print('Passed pinch on a STACK board', flush=True)


def typed_without_board(page, origin):
    page.goto(origin + '/stack/index.html')
    for name, _, right, _ in CASES:
        card = page.locator(f'#{name} .ctm-stack')
        card.scroll_into_view_if_needed()
        expect(card.locator('.stack-jsxgraph-error')).to_be_visible(timeout=30000)
        answer = card.locator('input.stack-answer')
        answer.fill(right)
        card.locator('.stack-check').click()
        result = card.locator('.stack-result')
        expect(result).to_have_attribute('data-state', re.compile(r'^(correct|error|retry|invalid)$'), timeout=180000)
        assert result.get_attribute('data-state') == 'correct', result.inner_text()
        expect(answer).to_have_value(right)
        print(f'Passed typed answer without the {name} plot', flush=True)


def run(site):
    errors, loaded = [], set()

    class Assets(QuietHandler):
        missing_board = False

        def do_GET(self):
            if self.missing_board and self.path.endswith('/stack/jsxgraph-3d.js'):
                self.send_error(404)
                return
            super().do_GET()

        # Chromium can start an opaque frame before Playwright sees its
        # subrequests. Record what the HTTP server actually delivered.
        def log_request(self, code, size=None):
            if code == 200:
                loaded.add(self.path.split('/')[-1])
            elif code == 404 and self.missing_board and self.path.endswith('/stack/jsxgraph-3d.js'):
                return
            elif code >= 400 and self.path != '/favicon.ico':
                errors.append(f'HTTP {code} {self.path}')

    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Assets, directory=site)) as server:
        origin = f'http://127.0.0.1:{server.server_port}'
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()

        def local_only(route):
            if route.request.url.startswith(origin + '/'):
                route.continue_()
            else:
                errors.append('External request ' + route.request.url)
                route.abort()

        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(
                    executable_path=os.environ.get('CHROMIUM'),
                    args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
                context = browser.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')
                context.route('**/*', local_only)
                page = context.new_page()
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.goto(origin + '/stack/index.html')
                for case in CASES:
                    if case[0] == 'waves':
                        page.set_viewport_size({'width': 360, 'height': 800})
                    attempt(page, *case)
                check_mobile_width(page)
                assert not errors, '\n'.join(errors)
                required = {'maxima.wasm', 'board.html', 'jsxgraph-3d.js', 'tex-chtml.js'}
                assert required <= loaded, f'Missing local assets: {required - loaded}'
                with browser.new_context(viewport={'width': 360, 'height': 800}, is_mobile=True, has_touch=True,
                                         service_workers='block') as phone:
                    phone.route('**/*', local_only)
                    pinch(phone.new_page(), origin)
                Assets.missing_board = True
                with browser.new_context(service_workers='block') as fallback:
                    fallback.route('**/*', local_only)
                    typed_without_board(fallback.new_page(), origin)
                assert not errors, '\n'.join(errors)
                browser.close()
        finally:
            server.shutdown()
            thread.join()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path)
    run(parser.parse_args().site.resolve())
