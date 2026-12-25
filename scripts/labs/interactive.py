"""Exercise the cube and linked renderer comparison on the rendered site."""
import csv
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import math
import os
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def wait_frames(page):
    page.evaluate("() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))")


def lab_print(page, origin):
    page.goto(origin + '/lab-knot.html')
    page.wait_for_selector('#lab[data-ready=true] .lab-board canvas')
    wait_frames(page)
    before = page.evaluate("""() => {
        const b = Object.values(JXG.boards).find(b => b.containerObj.closest('.lab-board'));
        const size = () => [b.canvasWidth, b.canvasHeight, b.containerObj.clientWidth, b.containerObj.clientHeight,
            b.unitX, b.unitY];
        window.labSize = size;
        matchMedia('print').addEventListener('change', e => {
            if (e.matches) window.paperSize = size();
        });
        return size();
    }""")
    page.pdf(format='A4')
    w, h, width, height, sx, sy = page.evaluate('paperSize')
    assert width < before[0] and abs(w - width) <= 1 and abs(h - height) <= 1, (w, h, width, height)
    assert math.isclose(sx, sy), (sx, sy)
    page.wait_for_function('width => labSize()[0] === width', arg=before[0])
    assert page.evaluate('labSize()') == before


def check_print(page):
    page.emulate_media(media='print')
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    wait_frames(page)
    page.evaluate("""async () => {
        for (const board of Object.values(JXG.boards)) {
            const view = board.objectsList.find(e => e.elType === 'view3d');
            if (view.glLayer(false)?.live) {
                const image = board.containerObj.querySelector('.jxg-gl-snapshot:not([hidden])');
                await image.decode();
            }
        }
    }""")
    # A print engine can change the paper width and paint before ResizeObserver
    # runs. Force both operations into a single layout pass.
    fits = page.evaluate("""() => Promise.all(Object.values(JXG.boards).map(async board => {
        const svg = board.renderer.svgRoot, host = board.containerObj;
        const width = host.style.width;
        try {
            host.style.width = Math.floor(board.canvasWidth * 0.6) + 'px';
            const box = host.getBoundingClientRect(), m = svg.getScreenCTM();
            const a = new DOMPoint(0, 0).matrixTransform(m);
            const b = new DOMPoint(board.canvasWidth, board.canvasHeight).matrixTransform(m);
            await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
            return box.width < 0.65 * board.canvasWidth && a.x >= box.left - 1 && a.y >= box.top - 1 && b.x <= box.right + 1 &&
                b.y <= box.bottom + 1 && b.x - a.x >= box.width - 2;
        } finally {
            host.style.width = width;
        }
    }))""")
    assert fits and all(fits), fits
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
    page.emulate_media(media='screen')
    wait_frames(page)


def angles(page):
    return page.evaluate("""() => Object.values(JXG.boards).map(b => {
        const v = b.objectsList.find(e => e.elType === 'view3d');
        return [v.angles.az, v.angles.el];
    })""")


def drag(page, selector):
    board = page.locator(selector)
    board.scroll_into_view_if_needed()
    box = board.bounding_box()
    x, y = box['x'] + box['width'] * 0.34, box['y'] + box['height'] * 0.45
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 46, y + 16, steps=4)
    page.mouse.up()
    wait_frames(page)


def mobile(page):
    page.set_viewport_size({'width': 360, 'height': 800})
    page.wait_for_function("""() => Object.values(JXG.boards).every(b =>
        b.canvasWidth === b.containerObj.clientWidth && b.canvasHeight === b.containerObj.clientHeight)""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")


def cube(page, origin, fallback):
    page.goto(origin + '/cube.html')
    page.wait_for_selector('#puzzle[data-ready="true"]')
    page.wait_for_function("""cpu => {
        const v = Object.values(JXG.boards)[0].objectsList.find(e => e.elType === 'view3d');
        return v.glLayer().mode === (cpu ? 'cpu' : 'webgl2');
    }""", arg=fallback)
    assert len(angles(page)) == 1
    assert page.locator('#cu-net span').count() == 54
    if fallback:
        assert page.locator('#cu-board svg polygon').count() >= 27
    else:
        assert page.locator('#cu-board foreignObject canvas').count() == 1

    def moves(*commands):
        page.evaluate("""items => {
            for (const c of items) {
                const b = c.startsWith('#') ? document.querySelector(c) :
                    Array.from(document.querySelectorAll('[data-move]')).find(el => el.dataset.move === c);
                b.click();
            }
        }""", list(commands))
        page.wait_for_function("document.querySelector('#puzzle').getAttribute('aria-busy') !== 'true'")

    def check(count, solved):
        assert page.locator('#cu-count').text_content().split()[0] == str(count)
        assert page.locator('#puzzle').get_attribute('data-solved') == str(solved).lower()
        assert page.evaluate("""() => Array.from(document.querySelectorAll('#cu-net [data-side]'))
            .every(f => f.textContent === f.dataset.side.repeat(9))""") == solved

    check(0, True)
    moves('R', '#cu-prev')
    check(0, True)
    moves('#cu-next')
    check(1, False)
    moves('#cu-prev', '#cu-next')
    check(1, False)
    moves('U', 'F', '#cu-reset')
    check(0, True)
    before = angles(page)
    original = page.locator('#cu-net').text_content()
    drag(page, '#cu-board')
    assert angles(page) != before and page.locator('#cu-net').text_content() == original
    page.locator('#cu-home').click()
    assert angles(page) == before
    page.evaluate("""() => {
        const b = document.querySelector('#cu-board');
        b.setPointerCapture = () => {};
        for (const [type, x] of [['pointerdown', 30], ['pointermove', 70]]) {
            b.dispatchEvent(new PointerEvent(type, { clientX:x, clientY:40, pointerId:18, isPrimary:true }));
        }
        document.querySelector('#cu-home').click();
        b.dispatchEvent(new PointerEvent('pointerup', {pointerId:18, isPrimary:true}));
    }""")
    wait_frames(page)
    assert angles(page) == before
    page.locator('#cu-easy').click()
    check(0, False)
    moves('F', "U'", "R'")
    check(3, True)
    assert page.locator('#cu-status').text_content() == 'Solved!'
    page.locator('#cu-mix').click()
    check(0, False)
    sequence = page.locator('#cu-starting b').text_content().split()
    assert len(sequence) == 20
    moves(*(m[0] if '′' in m else m + "'" for m in reversed(sequence)))
    check(20, True)
    page.locator('#cu-reset').click()
    page.locator('#cu-board').focus()
    page.keyboard.press('f')
    page.keyboard.press('Shift+f')
    page.wait_for_function("document.querySelector('#puzzle').getAttribute('aria-busy') === 'false'")
    check(2, True)
    page.locator('#cu-reset').click()
    mobile(page)
    page.get_by_role('button', name='Right clockwise').tap()
    page.wait_for_function("document.querySelector('#puzzle').dataset.solved === 'false'")
    check(1, False)
    print('Cube turns, solution, undo/redo, mobile and orbit passed', 'SVG' if fallback else 'WebGL')


def check_summary(page):
    assert page.locator('#pair-results').is_visible(), page.locator('#pair-status').inner_text()
    copy = page.get_by_role('button', name='Copy summary', exact=True)
    assert copy.is_visible()
    assert page.locator('#pair-summary a[href^="mailto:"]').count() == 0
    page.evaluate("""() => {
        window.copied = null;
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true, value: { async writeText(text) { window.copied = text; } }
        });
    }""")
    copy.click()
    body = page.evaluate('window.copied')
    assert body.startswith('JSXGraph 3D') and len(body) < 950
    assert page.locator('#copy-status').inner_text() == 'Summary copied.'
    assert 'CSV' not in body and '\t' not in body and 'SVG/GL3D' in body
    assert page.locator('#pair-status').inner_text() in body
    for row in page.locator('#pair-results tbody tr').all():
        name = row.locator('th').evaluate('th => th.firstChild.textContent')
        task = row.locator('th span').text_content()
        a, b, c, d = row.locator('td').all_text_contents()
        assert task in body and f'{name}  {a}/{b}  {c}/{d}' in body
    assert page.evaluate("""() => {
        const visible = s => {
            const r = document.querySelector(s).getBoundingClientRect();
            return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
        };
        const tappable = s => {
            const link = document.querySelector(s), r = link.getBoundingClientRect();
            return visible(s) && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === link;
        };
        return visible('#pair-summary h2') && visible('#pair-results tbody tr') &&
            tappable('#pair-csv') && tappable('#pair-copy');
    }""")
    report = page.locator('#pair-text').input_value().splitlines()
    with page.expect_download() as saved:
        page.get_by_text('Export CSV', exact=True).click()
    assert saved.value.suggested_filename.endswith('.csv')
    with saved.value.path().open(encoding='utf-8-sig', newline='') as stream:
        rows = list(csv.reader(stream))
    assert rows[0] == report[3].split('\t') + ['JSXGraph', 'Browser']
    assert rows[1:] == [line.split('\t') + report[1:3] for line in report[4:]]


def page_controls(page, origin):
    page.goto(origin + '/cube.html')
    page.wait_for_selector('#puzzle[data-ready=true]')
    assert page.locator('#cu-board').get_attribute('role') == 'group'
    assert page.locator('.navbar-brand-logo img').first.get_attribute('alt')
    assert page.locator('[data-move]').evaluate_all(
        'buttons => buttons.length === 12 && buttons.every(b => b.ariaLabel.startsWith(b.textContent))')
    # The buttons turn the cube like the arrow keys.
    for side, key in [('right', 'ArrowLeft'), ('left', 'ArrowRight')]:
        turns = []
        for turn in (lambda: page.get_by_role('button', name=f'See the {side} side').click(),
                     lambda: page.locator('#cu-board').press(key)):
            page.locator('#cu-home').click()
            start = angles(page)[0][0]
            turn()
            turns.append(angles(page)[0][0] - start)
        assert turns[0] * turns[1] > 0, (side, turns)
    page.locator('[data-move=U]').press('Enter')
    for action, other in [('prev', 'next'), ('next', 'prev')]:
        page.wait_for_selector('#puzzle[aria-busy=false]')
        page.locator('#cu-' + action).press('Enter')
        page.wait_for_selector('#puzzle[aria-busy=false]')
        assert page.evaluate('document.activeElement.id') == 'cu-board'
        assert page.locator('#cu-' + other).is_enabled()
    page.goto(origin + '/stack.html')
    assert page.locator('table a[download]').evaluate_all(
        'links => links.length === 6 && links.every(a => a.ariaLabel.startsWith(a.textContent.trim()))')
    page.set_viewport_size({'width': 320, 'height': 640})
    page.goto(origin + '/maintainers.html')
    assert page.evaluate('document.documentElement.scrollWidth') == 320


def missing_scripts(page, origin):
    pages = [('lab-waves', '#lab'), ('cube', '#puzzle'), ('compare', '#compare')]
    for slug, root in pages:
        page.goto(f'{origin}/{slug}.html')
        page.wait_for_selector(f'{root}:is([data-ready], [data-shape])')
        assert 'requires JavaScript' not in page.locator(root).inner_text(), slug
    page.route('**/labs/*.js*', lambda route: route.abort())
    for width in [1280, 390]:
        page.set_viewport_size({'width': width, 'height': 900})
        for slug, root in pages:
            page.goto(f'{origin}/{slug}.html')
            message = page.locator(root).get_by_text('requires JavaScript')
            assert message.is_visible(), slug + ' says nothing without its script'
            box, title = message.bounding_box(), page.locator('h1').bounding_box()
            assert title['x'] <= box['x'] < title['x'] + 60 and box['width'] > 300, (slug, width, box, title)
            assert box['y'] + box['height'] < 900, (slug, width, box)


def forced_colours(page, origin):
    page.emulate_media(forced_colors='active', color_scheme='dark')
    page.goto(origin + '/lab-waves.html')
    page.wait_for_selector('.lab-graphic svg text')
    assert page.evaluate("""() => {
        const sample = document.createElement('span');
        sample.style.color = 'CanvasText';
        document.body.append(sample);
        const foreground = getComputedStyle(sample).color;
        sample.remove();
        const labels = [...document.querySelectorAll('.lab-graphic svg text')]
            .filter(t => t.textContent.trim() && t.getBoundingClientRect().width);
        return labels.length > 0 && labels.every(t => getComputedStyle(t).fill === foreground
            && getComputedStyle(t).stroke !== foreground);
    }"""), 'lab labels must follow the forced foreground colour and keep an outline in the other one'


def keyboard_scroll(page, origin):
    # Returning to a control near the top of the viewport must leave it in view.
    page.set_viewport_size({'width': 1280, 'height': 720})
    for slug, target in [('cube', '[data-move=R]'), ('lab-waves', '[aria-label="Buoy x (m)"]')]:
        page.goto(f'{origin}/{slug}.html')
        if slug == 'lab-waves':
            page.locator('.lab-measure').click()
        control = page.locator(target)
        control.wait_for(state='visible')
        control.focus()
        page.keyboard.press('Tab')
        page.keyboard.press('Shift+Tab')
        assert control.evaluate('el => document.activeElement === el')
        control.evaluate("el => el.scrollIntoView({block:'start', behavior:'instant'})")
        wait_frames(page)
        assert control.evaluate("""el => {
            const r = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
        }"""), f'{slug} hides {target} behind a fixed bar'
    page.set_viewport_size({'width': 360, 'height': 680})
    assert page.locator('.lab-clock').evaluate("el => getComputedStyle(el).position !== 'sticky'")


def phone(page, origin):
    page.add_init_script("""window.screenRequests = [];
        Object.defineProperty(navigator, 'wakeLock', {value: {
            async request(kind) {
                screenRequests.push(kind);
                return { async release() { screenRequests.push('released'); } };
            }
        }});""")
    page.goto(origin + '/compare.html')
    page.wait_for_selector('#compare[data-mode="webgl2"]')
    page.select_option('#shape', 'fold')
    page.locator('#pair-run').tap()
    page.wait_for_function("document.getElementById('pair-meter').value > 0")
    # The toolbar retracts, leaving both plots exactly the same size.
    page.set_viewport_size({'width': 360, 'height': 740})
    page.wait_for_function("!document.querySelector('#pair-run').disabled", timeout=60000)
    wait_frames(page)
    check_summary(page)
    assert 'WebView 154 on Android' in page.evaluate('window.copied')
    report = page.locator('#pair-text').input_value()
    page.set_viewport_size({'width': 740, 'height': 360})
    wait_frames(page)
    assert page.locator('#pair-results').is_visible()
    assert page.locator('#pair-text').input_value() == report
    page.set_viewport_size({'width': 360, 'height': 680})
    # WebKitGTK also advertises Safari, with an unrelated version number.
    page.evaluate("""Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15 Version/60.5 Safari/605.1.15'
    })""")
    page.locator('#pair-all').tap()
    assert page.evaluate('screenRequests') == ['screen']
    page.wait_for_function("document.getElementById('pair-meter').value > 12", timeout=120000)
    page.locator('#pair-stop').tap()
    page.wait_for_function("!document.querySelector('#pair-run').disabled")
    wait_frames(page)
    assert page.evaluate('screenRequests') == ['screen', 'released']
    assert 'Stopped' in page.locator('#pair-status').inner_text()
    assert page.locator('#pair-results tbody tr').count() >= 1
    assert 'Radial waves' in page.locator('#pair-results tbody').inner_text()
    check_summary(page)
    assert 'AppleWebKit 605 on Linux' in page.evaluate('window.copied')
    print('Phone toolbar, rotation, completed comparisons and CSV passed')


def touches(page, origin):
    device = page.context.new_cdp_session(page)

    def touch(kind, *fingers):
        device.send('Input.dispatchTouchEvent', dict(type='touch' + kind, touchPoints=[
            dict(id=i, x=x, y=y) for i, (x, y) in enumerate(fingers)]))
        wait_frames(page)

    def middle(slug, selector):
        # A blank page in between also resets the zoom.
        page.goto('about:blank')
        page.goto(f'{origin}/{slug}.html')
        page.wait_for_selector(selector + ' canvas')
        board = page.locator(selector)
        board.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        wait_frames(page)
        box = board.bounding_box()
        return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2

    for figure in [('lab-waves', '#lab .lab-board'), ('compare', '#gl-view'), ('cube', '#cu-board')]:
        x, y = middle(*figure)
        start, scroll = angles(page), page.evaluate('scrollY')
        touch('Start', (x, y))
        for i in range(1, 13):
            touch('Move', (x + 1, y - 10*i))
        touch('End')
        page.wait_for_function('y => scrollY > y', arg=scroll)
        assert angles(page) == start, f'{figure[0]}: a page scroll must not tilt the figure'

        # One finger turns the figure first in the second round.
        for turn in [0, 40]:
            x, y = middle(*figure)
            start = angles(page)
            touch('Start', (x, y))
            for i in range(10, turn + 1, 10):
                touch('Move', (x + i, y + i/2))
            turned = angles(page)
            assert (turned != start) == bool(turn), f'{figure[0]}: one finger must turn the figure'
            touch('Start', (x + turn, y + turn/2), (x - 30, y - 30))
            for i in range(5, 41, 5):
                touch('Move', (x + turn + i, y + turn/2 + i), (x - 30 - i, y - 30 - i))
            touch('End')
            assert angles(page) == turned, f'{figure[0]}: a pinch must not turn the figure'
    print('One finger turns the figures, a pinch and a page scroll leave them alone')


def watch_writes(page):
    # Core defers SVG face colours to 1 ms timers. Measure outstanding work,
    # independently of how fast a frame happens to run on this machine.
    page.evaluate(r"""() => {
        const schedule = window.setTimeout;
        let waiting = 0;
        window.pendingWrites = [];
        window.setTimeout = function (fn, delay, ...args) {
            if (delay !== 1) return schedule.call(this, fn, delay, ...args);
            waiting++;
            return schedule.call(this, () => { waiting--; fn(...args); }, delay);
        };
        const progress = document.getElementById('pair-now');
        new MutationObserver(() => {
            if (/run \d+ of/.test(progress.textContent))
                pendingWrites.push([progress.textContent, waiting]);
        }).observe(progress, {childList: true});
    }""")


def check_writes(page, blocks):
    counts = page.evaluate('pendingWrites')
    assert len(counts) == blocks, counts
    assert all(waiting == 0 for _, waiting in counts), [item for item in counts if item[1]]


def compare(page, origin):
    page.goto(origin + '/compare.html')
    page.wait_for_selector('#compare[data-mode="webgl2"]')
    # Quarto's table float can duplicate the ID and leave the inner table hidden.
    assert page.locator('[id="pair-results"]').count() == 1
    assert page.locator('table#pair-results').is_hidden()

    def check_cameras():
        wait_frames(page)
        a, b = angles(page)
        assert a == b
        assert page.locator('#gl-view canvas').count() == 1 and page.locator('#svg-view canvas').count() == 0
        # A live canvas alone can sit over a second SVG construction. The
        # comparison must actually send one surface to the WebGL renderer.
        assert page.evaluate("""() => {
            const board = Object.values(JXG.boards).find(b => b.container === 'gl-view');
            const view = board.objectsList.find(e => e.elType === 'view3d');
            const surfaces = view.glLayer(false).drawables.filter(d => d.kind === 'surface');
            return surfaces.length === 1 && surfaces[0].mesh().indices.length > 0;
        }""")
        assert page.evaluate("""() => {
            const views = Object.values(JXG.boards).map(b => b.objectsList.find(e => e.elType==='view3d'));
            return [[0,0,0],[1,2,-1],[-2,1,4]].every(p => {
                const [a,b] = views.map(v => v.project3DTo2D(p));
                return a.every((x,i) => Math.abs(x-b[i]) < 1e-8);
            });
        }""")

    def heights(expected):
        wait_frames(page)
        z = page.evaluate("""() => Object.values(JXG.boards).map(b => {
            const v=b.objectsList.find(o=>o.elType==='view3d');
            const surf=v.glLayer(false)?.drawables.find(d=>d.kind==='surface');
            if(surf) return surf.mesh().positions.at(-1);
            return b.objectsList.find(o=>o.points?.[70]?.[70]).points[70][70][3];
        })""")
        assert len(z) == 2 and all(math.isclose(x, expected, abs_tol=1e-6) for x in z), (z, expected)

    for shape in ['saddle', 'klein', 'ripple', 'fold', 'canopy', 'terrain', 'saddle']:
        page.select_option('#shape', shape)
        page.wait_for_selector(f'#compare[data-shape="{shape}"][data-mode="webgl2"]')
        check_cameras()
        if shape == 'fold':
            for opening in ['180', '70']:
                page.locator('#param').fill(opening)
                wait_frames(page)
                assert page.evaluate("""() => Object.values(JXG.boards).some(b => {
                    const v = b.objectsList.find(e => e.elType === 'view3d');
                    return v.glLayer(false)?.drawables.find(s => s.kind === 'surface')?.mesh().indices.length === 12;
                })"""), opening
        if shape == 'saddle':
            heights(4.75)
            page.locator('#param').fill('-0.1')
            heights(-0.5)
            page.click('#pair-home')
            heights(4.75)
        for selector in ['#svg-view', '#gl-view']:
            old = angles(page)
            drag(page, selector)
            check_cameras()
            assert angles(page) != old
    page.locator('#gl-view').press('ArrowRight')
    check_cameras()
    before = angles(page)
    page.locator('#pair-run').click()
    page.wait_for_selector('#pair-results tbody tr', timeout=60000)
    assert page.locator('#pair-results tbody tr').count() == 1
    assert all(float(s) >= 0 for s in page.locator('#pair-results tbody td').all_text_contents())
    assert angles(page) == before
    page.evaluate("document.getElementById('pair-all').click()")
    page.locator('#pair-stop').click()
    page.wait_for_function("!document.querySelector('#pair-all').disabled")
    assert page.locator('#pair-results').is_hidden()
    assert page.locator('#pair-copy').is_hidden()
    assert 'Stopped' in page.locator('#pair-status').inner_text()
    assert angles(page) == before
    page.locator('#pair-run').click()
    page.wait_for_selector('#pair-progress')
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_function("!document.querySelector('#pair-run').disabled")
    assert 'visible' in page.locator('#pair-status').inner_text()
    assert page.locator('#pair-results').is_hidden() and page.locator('#pair-export').is_hidden()
    assert angles(page) == before
    watch_writes(page)
    page.locator('#pair-all').click()
    page.wait_for_function("!document.querySelector('#pair-all').disabled", timeout=360000)
    check_writes(page, 120)
    assert page.locator('#pair-results').is_visible(), page.locator('#pair-status').text_content()
    assert page.locator('#pair-results tbody tr').count() == 10
    check_summary(page)
    assert angles(page) == before
    check_cameras()
    report = page.locator('#pair-text').input_value()
    assert page.locator('#compare').get_attribute('data-revision') in report
    rows = [s.split('\t') for s in report.splitlines()[4:]]
    assert len(rows) == 80 and len({r[0] for r in rows}) == 6
    for i in range(0, len(rows), 4):
        group = rows[i:i+4]
        assert [r[-3] for r in group] == ['1', '2', '3', 'Mean']
        assert group[0][-4] == ('SVG' if i % 8 == 0 else 'GL3D')
        for column in [-1, -2]:
            average = sum(float(row[column]) for row in group[:3]) / 3
            assert abs(float(group[-1][column]) - average) < 0.0011
    page.evaluate("Object.defineProperty(navigator, 'clipboard', { value: null })")
    page.locator('#pair-copy').click()
    plain = page.locator('#pair-plain')
    assert plain.is_visible() and plain.input_value() == page.evaluate('window.copied')
    assert plain.evaluate("t => t.selectionEnd - t.selectionStart === t.value.length")
    assert page.locator('#shape').input_value() == 'saddle'
    print(report, flush=True)
    check_print(page)
    assert page.locator('#pair-results').is_visible()
    assert page.locator('#pair-text').input_value() == report
    mobile(page)
    check_cameras()
    page.locator('#pair-run').click()
    page.wait_for_selector('#pair-progress')
    page.set_viewport_size({'width': 375, 'height': 800})
    page.wait_for_function("!document.querySelector('#pair-run').disabled")
    # A second layout pass after cancellation must preserve its explanation.
    mobile(page)
    wait_frames(page)
    assert page.locator('#pair-results').is_hidden()
    assert 'visible' in page.locator('#pair-status').inner_text()
    check_cameras()
    print('SVG and WebGL camera alignment, surface heights, measurements and resize passed')


def walkthrough(page, origin, cpu=False):
    """The live figures of the walk-through: a glider, two linked pairs and translucent shapes."""
    page.goto(origin + '/walkthrough.html')
    page.wait_for_selector('body[data-walkthrough=ready]')
    page.evaluate("""() => {
        window.part = (id, type) => Object.values(JXG.boards).find(b => b.container === id)
            .objectsList.filter(o => o.elType === type);
        window.pose = id => { const v = part(id, 'view3d')[0]; return [v.az_slide.Value(), v.el_slide.Value()]; };
    }""")

    def centre(name):
        page.locator('#' + name).evaluate("e => e.scrollIntoView({block: 'center'})")
        wait_frames(page)
        return page.locator('#' + name).bounding_box()

    def drag(x, y, dx, dy):
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=6)
        page.mouse.up()
        wait_frames(page)

    if not cpu:
        for name in ('wt-saddle', 'wt-cross-gl', 'wt-glass'):
            centre(name)
            page.wait_for_function("id => part(id, 'view3d')[0].glLayer().mode === 'webgl2'", arg=name)
    box = centre('wt-saddle')
    before, at = page.evaluate("""() => { const p = part('wt-saddle', 'point3d').find(o => o.name === 'P');
        return [p.coords.slice(1), p.element2D.coords.scrCoords.slice(1)]; }""")
    drag(box['x'] + at[0], box['y'] + at[1], -40, 10)
    x, y, z = page.evaluate("part('wt-saddle', 'point3d').find(o => o.name === 'P').coords.slice(1)")
    h = page.evaluate("part('wt-saddle', 'slider')[0].Value()")
    assert abs(x - before[0]) > 0.05 and abs(z - (0.6 * (x * x - y * y) + h)) < 1e-6, (before, x, y, z, h)
    # A click on the dark line leaves no frame around it.
    spot = page.evaluate("""() => { const line = part('wt-saddle', 'curve').map(c => c.rendNode)
        .find(n => n.tagName === 'path' && n.getTotalLength() > 60 && n.hasAttribute('tabindex'));
        const at = line.getPointAtLength(line.getTotalLength() * 0.35), m = line.getScreenCTM();
        return [at.x * m.a + m.e, at.y * m.d + m.f]; }""")
    page.mouse.click(*spot)
    assert page.evaluate("document.activeElement.tagName") == 'path'
    assert page.evaluate("getComputedStyle(document.activeElement).outlineStyle") == 'none'
    # P and h can be reached and moved with the keyboard.
    page.locator('#wt-saddle').evaluate("e => { e.tabIndex = -1; e.focus(); }")
    for name in ('Height of the saddle', 'Point P'):
        for _ in range(4):
            page.keyboard.press('Tab')
            if page.evaluate('document.activeElement.ariaLabel') == name:
                break
        read = ("[...part('wt-saddle', 'point3d').find(o => o.name === 'P').coords, "
                "part('wt-saddle', 'slider')[0].Value()]")
        old = page.evaluate(read)
        page.keyboard.press('ArrowRight')
        wait_frames(page)
        assert page.evaluate('document.activeElement.ariaLabel') == name and page.evaluate(read) != old, name
    assert page.locator('#wt-no-webgl').is_visible() == cpu
    for left, right in [('wt-cross-svg', 'wt-cross-gl'), ('wt-box-today', 'wt-box-aspect')]:
        box = centre(right)
        old = page.evaluate('id => pose(id)', right)
        drag(box['x'] + box['width'] / 2, box['y'] + 15, 50, 12)
        poses = page.evaluate('ids => ids.map(pose)', [left, right])
        assert poses[0] == poses[1] and poses[1][0] != old[0], (left, old, poses)
    box = centre('wt-glass')
    drag(box['x'] + box['width'] / 2, box['y'] + 15, 60, 40)
    turned = "['az', 'el', 'bank'].map(n => part('wt-glass', 'view3d')[0][n + '_slide'].Value())"
    angles = page.evaluate(turned)
    assert angles[2] != 0, angles
    page.locator('#wt-alpha').fill('0.8')
    for shape, count in [('ball', 4), ('tube', 2), ('klein', 1), ('waves', 2)]:
        page.select_option('#wt-shape', shape)
        wait_frames(page)
        opacity = page.evaluate("part('wt-glass', 'glsurface3d').map(s => s.evalVisProp('fillopacity'))")
        assert all(abs(a - b) < 1e-9 for a, b in zip(page.evaluate(turned), angles)), (shape, angles)
        assert opacity == [0.8] * count and page.evaluate('Object.keys(JXG.boards).length') == 6, (shape, opacity)
    for width in (820, 320):
        page.set_viewport_size({'width': width, 'height': 800})
        wait_frames(page)
        assert page.evaluate('document.documentElement.scrollWidth') == width
    # Reached by its address only.
    assert page.locator('meta[name=robots]').get_attribute('content') == 'noindex'
    for slug in ('index', 'maintainers', 'compare'):
        page.goto(f'{origin}/{slug}.html')
        assert page.locator('a[href*=walkthrough]').count() == 0, slug
    print('Walk-through figures passed', 'without WebGL' if cpu else '')


def run(site):
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=site)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}'
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
            args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for test, cpu in [(lab_print, False), (page_controls, False), (missing_scripts, False), (forced_colours, False), (keyboard_scroll, False), (touches, False), (phone, False), (compare, False), (cube, False), (cube, True), (walkthrough, False), (walkthrough, True)]:
            device = (dict(viewport={'width': 360, 'height': 680}, is_mobile=True, device_scale_factor=2.625,
                           user_agent='Mozilla/5.0 (Linux; Android 16; wv) AppleWebKit/537.36 '
                                      'Version/4.0 Chrome/154.0.0.0 Mobile Safari/537.36')
                      if test in (phone, touches) else dict(viewport={'width': 1200, 'height': 960}))
            with browser.new_context(**device, has_touch=True,
                                     reduced_motion='reduce' if cpu else 'no-preference', service_workers='block') as ctx:
                ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(origin + '/') else r.abort())
                page = ctx.new_page()
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                if cpu:
                    page.add_init_script("""const get = HTMLCanvasElement.prototype.getContext;
                        HTMLCanvasElement.prototype.getContext = function (t, ...a) {
                            return /webgl/i.test(t) ? null : get.call(this,t,...a);
                        }""")
                if test == cube:
                    cube(page, origin, cpu)
                    check_print(page)
                elif test == walkthrough:
                    walkthrough(page, origin, cpu)
                else:
                    test(page, origin)
                assert not errors, errors
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    run(Path(sys.argv[1]).resolve())
