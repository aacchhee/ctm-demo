"""Exercise the nine physics labs in the rendered Quarto site using Chromium."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from math import exp, isclose, pi, sqrt
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Experiment:
    def __init__(self, page):
        self.page = page
        self.root = page.locator('#lab')
        self.clock = self.root.locator('.lab-clock input[type=range]')
        self.board = self.root.locator('.lab-board')
        self.plot = self.root.locator('.lab-graphic svg')
        self.caption = self.root.locator('.lab-caption')

    def choose(self, key, option):
        self.root.locator(f'#lab-{key}').select_option(option)

    def enter(self, key, value):
        self.root.locator(f'#lab-{key} + input[type=number]').fill(str(value))

    def scrub(self, value):
        # Count only the synchronous updates caused by the input event.
        updates = self.clock.evaluate('''(slider, value) => {
            const board = Object.values(JXG.boards)[0];
            let count = 0;
            const record = () => count++;
            slider.valueAsNumber = value;
            board.on('update', record);
            try {
                slider.dispatchEvent(new Event('input', { bubbles: true }));
            } finally {
                board.off('update', record);
            }
            return count;
        }''', value)
        self.measure_time(value)
        return updates

    def measure_time(self, value, tolerance=0.001):
        near(float(self.clock.input_value()), value, tolerance)

    def click_plot(self, x, y):
        self.plot.scroll_into_view_if_needed()
        screen_x, screen_y = self.plot.evaluate('''(svg, [x, y]) => {
            const point = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM());
            return [point.x, point.y];
        }''', [x, y])
        self.page.mouse.click(screen_x, screen_y)

    def metric(self, name):
        term = self.root.locator('.lab-metrics dt').get_by_text(name, exact=True)
        return term.locator('xpath=following-sibling::dd').inner_text()

    def number(self, name):
        return float(self.metric(name).replace('−', '-').split()[0])

    def x(self):
        return float(self.metric('Bead (x, y)').split(',')[0][1:].replace('−', '-'))

    def plot_value(self, selector, attr):
        return float(self.plot.locator(selector).get_attribute(attr))

    def scene(self):
        return self.board.screenshot(animations='disabled')


def near(actual, expected, tolerance):
    assert isclose(actual, expected, rel_tol=0, abs_tol=tolerance), (actual, expected, tolerance)


def scrub_with_fixed_traces(lab, value, count):
    # The long curves should stay painted as the time marker moves. A node
    # replaced by an identical copy would still have to be rasterized again.
    traces = lab.plot.evaluate_handle('''svg => [...svg.querySelectorAll('polyline')]
        .filter(p => p.points.length > 100).map(p => [p, p.getAttribute('points')])''')
    try:
        updates = lab.scrub(value)
        assert traces.evaluate('''(lines, count) => lines.length === count && lines.every(([p, points]) =>
            p.isConnected && p.getAttribute('points') === points && getComputedStyle(p).willChange === 'transform'
        )''', count), 'time scrub replaced a fixed plot trace or lost the CSS compositing hint'
        return updates
    finally:
        traces.dispose()


def check_depth_refresh(lab, value, *, occluding):
    # After the depth preview settles, only an occluding surface needs a
    # second board update to restore full-precision hidden lines.
    state = lab.clock.evaluate('''async (input, value) => {
        const board = Object.values(JXG.boards)[0];
        const layer = board.objectsList.find(e => e.elType === 'view3d').glLayer();
        let updates = 0;
        const record = () => updates++;
        board.on('update', record);
        try {
            input.valueAsNumber = value;
            input.dispatchEvent(new Event('input', {bubbles:true}));
            const preview = layer.previewDepth;
            await new Promise(resolve => setTimeout(resolve, 220));
            return [preview, layer.pickScale, updates];
        } finally {
            board.off('update', record);
        }
    }''', value)
    assert state == [occluding, 1, 2 if occluding else 1], state
    lab.measure_time(value)


def solid_pieces(lab, color, width):
    """Pieces of the solid line and whether any part of it is dashed, from eight sides."""
    views = []
    for _ in range(8):
        lab.page.wait_for_timeout(200)
        views.append(lab.board.evaluate('''(board, [color, width]) => {
            const drawn = [...board.querySelectorAll('svg path')].filter(p => {
                const style = getComputedStyle(p);
                return style.stroke === color && style.display !== 'none' && p.getTotalLength() > 0;
            });
            const shape = w => drawn.filter(p => Math.abs(parseFloat(getComputedStyle(p).strokeWidth) - w) < 0.01)
                .map(p => p.getAttribute('d')).join('');
            return [(shape(width).match(/M/g) ?? []).length, shape(0.7 * width) !== ''];
        }''', [color, width]))
        for _ in range(4):
            lab.board.press('ArrowLeft')
    return views


def check_playback_depth(lab, *, hold=False):
    # A slow frame can outlast the 150 ms depth preview. Recover full depth
    # on pause, or when a second tick moves only the bead on a static surface.
    state = lab.page.evaluate('''async hold => {
        const board = Object.values(JXG.boards)[0];
        const layer = board.objectsList.find(e => e.elType === 'view3d').glLayer();
        const play = document.querySelector('.lab-clock button');
        const raf = window.requestAnimationFrame;
        // Capture the clock frame requested by Play and hold its successor.
        let next, updates = 0;
        const increment = () => updates++;
        board.on('update', increment);
        window.requestAnimationFrame = callback => {
            if (next && callback !== next) return raf.call(window, callback);
            next = callback;
            return 1e8;
        };
        try {
            play.click();
            const now = performance.now();
            next(now + 100);
            if (hold) next(now + 200);
            const preview = layer.previewDepth;
            await new Promise(resolve => setTimeout(resolve, 230));
            const state = [preview, layer.previewDepth, updates];
            play.click();
            await new Promise(resolve => setTimeout(resolve, 220));
            return [...state, layer.previewDepth, updates];
        } finally {
            window.requestAnimationFrame = raf;
            if (play.hasAttribute('data-playing')) play.click();
            board.off('update', increment);
        }
    }''', hold)
    expected = [True, False, 3, False, 3] if hold else [True, True, 1, False, 2]
    assert state == expected, state


def pendulums(lab):
    lab.enter('upper', 120)
    lab.enter('lower', 10.1)
    # Updating the time slice leaves the full trails in place. Camera and
    # angle changes must still project fresh curves, including the dashed one.
    trails = lab.board.evaluate_handle('''() => {
        const board = Object.values(JXG.boards)[0];
        const curves = board.objectsList.filter(e => e.elType === 'polyline3d' && e.points3D().length === 501);
        const paths = curves.map(e => e.element2D.rendNode);
        const observer = new MutationObserver(() => {});
        for (const path of paths) observer.observe(path, {attributes:true, attributeFilter:['d']});
        const read = () => paths.map(p => p.getAttribute('d'));
        return {observer, read, curves, start:read()};
    }''')
    assert trails.evaluate('o => o.start.length === 2 && o.start.every(Boolean)')
    assert lab.clock.evaluate('''(input, o) => {
        o.observer.takeRecords();
        const versions = o.curves.map(e => e.pathVersion);
        input.value = 0.55;
        input.dispatchEvent(new Event('input', {bubbles:true}));
        const writes = o.observer.takeRecords().length;
        o.observer.disconnect();
        return writes === 0 && o.curves.every((e, i) => e.pathVersion === versions[i]);
    }''', trails), 'the time control recomputed an unchanged 3D trail'
    check_depth_refresh(lab, 0.61, occluding=False)
    before = lab.number('Gap at 120°')
    scrub_with_fixed_traces(lab, 0.71, 2)
    assert '0.71 s' in lab.plot.get_attribute('aria-label')
    minimum = lab.number('Gap at 120°')
    near(minimum, 0.247, 0.001)
    scene = lab.scene()
    marker = 'circle[r="4"]'
    near(lab.plot_value(marker + ' >> nth=0', 'cx'), 129.784, 0.001)
    lab.scrub(0.81)
    after = lab.number('Gap at 120°')
    assert minimum < min(before, after), (before, minimum, after)
    lab.clock.press('End')
    assert lab.metric('Gap at 120°') == '21.48 cm'
    assert lab.metric('Gap at 5°') == '1.015 mm'
    near(lab.plot_value(marker + ' >> nth=0', 'cx'), 346, 0.001)
    assert lab.scene() != scene, 'the time slice and pendulum tips stayed still'
    lab.board.press('ArrowRight')
    rotated = trails.evaluate('o => o.read()')
    assert trails.evaluate('o => o.read().every((p, i) => p !== o.start[i])')
    lab.enter('lower', 10.3)
    changed = trails.evaluate('o => o.read()')
    assert changed[0] == rotated[0] and changed[1] != rotated[1]
    trails.dispose()


def valley(lab):
    lab.choose('mode', 'sweep')
    lab.scrub(1.95)
    near(lab.x(), -sqrt(3), 0.001)
    assert lab.metric('Shape a, tilt h') == '3, 0'
    before = lab.scene()
    check_playback_depth(lab, hold=True)
    lab.scrub(10.95)
    assert lab.x() < -1
    lab.scrub(19)
    near(lab.x(), sqrt(3), 0.001)
    assert lab.metric('Shape a, tilt h') == '3, 0'
    # At the same tilt, the time plot records the right-hand well.
    near(lab.plot_value('circle[r="6.5"]:last-child', 'cy'), 209 - 14 * sqrt(3), 0.01)
    assert lab.scene() != before, 'the bead stayed at its original well'
    lab.scrub(38)
    near(lab.x(), -sqrt(3), 0.001)
    near(lab.plot_value('circle[r="6.5"]:last-child', 'cy'), 209 + 14 * sqrt(3), 0.01)


def bifurcation(lab):
    lab.choose('mode', 'hold')
    lab.enter('h', 2)
    lab.choose('release', 'approaching')
    lab.scrub(10)
    near(lab.x(), -1.025, 0.005)
    expect(lab.caption).to_contain_text('−1 (fold), 2 (stable)')
    before = lab.scene()
    lab.enter('h', 2.1)
    lab.measure_time(0)
    assert lab.x() < -1
    lab.scrub(1)
    assert lab.x() < 0, 'the bead escaped without the fold delay'
    lab.scrub(9)
    near(lab.x(), 2.011, 0.003)
    near(lab.plot_value('circle[r="6.5"][stroke="#c64828"] >> nth=1', 'cy'), 121 - 38 * 2.011, 0.12)
    expect(lab.caption).to_contain_text('2.011 (stable)')
    assert lab.scene() != before, 'the bead stayed on the disappearing branch'


def flood(lab):
    lab.click_plot(150, 114)
    x, y = lab.metric('Mark P').strip('()').split(', ')
    near(float(x), 0, 0.02)
    near(float(y), 0, 0.02)
    shore = lab.plot.locator('path[stroke="#154e9a"]')
    lab.scrub(0.9)
    expect(lab.caption).to_contain_text('0.45')
    before = lab.scene()
    below = shore.get_attribute('d')
    assert below.count('M') == 2 and '150.0,114.0' not in below
    lab.scrub(1)
    at_contact = shore.get_attribute('d')
    assert at_contact.count('M') == 2 and at_contact.count('150.0,114.0') >= 2
    lab.scrub(1.1)
    expect(lab.caption).to_contain_text('covers the path between the basin bottoms')
    assert shore.get_attribute('d').count('M') == 1
    assert lab.scene() != before, 'raising the water left the 3D shoreline unchanged'


def springs(lab):
    lab.enter('b', 2)
    lab.enter('pull', 0.6)
    lab.enter('force', 0)
    assert lab.metric('Positive peaks') == '0.00 s and 3.63 s'
    trace = lab.plot.locator('polyline[data-trace]').element_handle()
    lab.click_plot(116, 150)
    lab.measure_time(3.63)
    assert trace.evaluate('p => p.isConnected'), 'plot click replaced the time trace'
    updates = scrub_with_fixed_traces(lab, 1.81, 1)
    assert updates > 0, 'the free spring must move in 3D'
    near(lab.number('Position x'), -0.6 * exp(-1.81), 0.001)
    near(lab.plot_value('circle', 'cx'), 43 + 300 * 1.81 / 15, 0.001)
    before = lab.scene()
    lab.enter('force', 1)
    lab.enter('omega', 1.41)
    expect(lab.root.locator('.lab-metrics')).not_to_contain_text('Peak ω')
    peak = lab.number('Steady A')
    near(peak, 1 / sqrt(12), 0.001)
    expect(lab.plot.locator('polyline')).to_have_count(4)
    lab.enter('omega', 2)
    near(lab.number('Steady A'), 0.25, 0.001)
    assert peak > lab.number('Steady A')
    assert lab.scene() != before, 'the response surface did not replace the free spring'
    updates = scrub_with_fixed_traces(lab, 1.81, 3)
    assert updates == 0, 'time alone should not redraw the response surface'
    near(lab.plot_value('circle', 'cx'), 43 + 300 * 1.81 / 15, 0.001)
    assert lab.number('Position x') != 0.6


def knot(lab):
    lab.enter('p', 2)
    lab.enter('q', 4)
    lab.scrub(25)
    assert lab.metric('Longitude advanced') == '90°'
    assert lab.metric('Meridian advanced') == '180°'
    expect(lab.root.locator('.lab-metrics')).not_to_contain_text('Closed threads')
    near(lab.plot_value('circle', 'cx'), 128.75, 0.001)
    near(lab.plot_value('circle', 'cy'), 97.5, 0.001)
    expect(lab.plot.locator('path[stroke-dasharray="6 4"]')).to_have_count(0)
    before = lab.scene()
    lab.scrub(50)
    assert lab.metric('Guide on map (θ, φ)') == '(180°, 0°)'
    lab.clock.press('End')
    expect(lab.plot.locator('path[stroke-dasharray="6 4"]')).to_have_count(1)
    assert lab.metric('Longitude advanced') == '360°'
    assert lab.metric('Meridian advanced') == '720°'
    near(lab.plot_value('circle', 'cx'), 63, 0.001)
    assert lab.scene() != before, 'the thread stopped growing before closure'
    lab.enter('q', 3)
    lab.scrub(50)
    assert lab.metric('Guide on map (θ, φ)') == '(0°, 180°)'
    lab.clock.press('End')
    expect(lab.plot.locator('path[stroke-dasharray="6 4"]')).to_have_count(0)
    # The thread runs along the outline of the torus. It must not flicker there
    # between solid and dashed.
    views = solid_pieces(lab, 'rgb(0, 121, 111)', 4)
    assert all(1 <= pieces <= 6 and dashed for pieces, dashed in views), views


def railway(lab):
    lab.choose('ribbon', 'mobius')
    views = solid_pieces(lab, 'rgb(0, 121, 111)', 2)
    assert all(1 <= pieces <= 8 for pieces, _ in views), views
    near(lab.plot_value('circle[data-rail]', 'cy'), 33.5, 0.01)
    before = lab.scene()
    lab.click_plot(191.5, 146)
    lab.measure_time(1, 0.01)
    near(lab.plot_value('circle[data-rail]', 'cy'), 58.5, 0.01)
    near(lab.number('Normal · starting normal'), -1, 0.001)
    near(lab.plot_value('circle[fill="#c64828"]', 'cy'), 182, 0.03)
    assert lab.scene() != before, 'the Möbius cart marker failed to reverse'
    lab.clock.press('End')
    near(lab.number('Normal · starting normal'), 1, 0.001)
    near(lab.plot_value('circle[data-rail]', 'cy'), 33.5, 0.01)
    near(lab.plot_value('circle[fill="#c64828"]', 'cy'), 110, 0.001)
    # Playing immediately after a track change only moves the cart.
    # The fixed track should regain full depth without waiting for Pause.
    state = lab.root.locator('#lab-ribbon').evaluate('''async input => {
        const board = Object.values(JXG.boards)[0];
        const layer = board.objectsList.find(e => e.elType === 'view3d').glLayer();
        const play = document.querySelector('.lab-clock button');
        input.value = 'ring';
        input.dispatchEvent(new Event('change', {bubbles: true}));
        const preview = layer.previewDepth;
        // Keep the first cart frame pending so the track must settle on its own.
        const raf = window.requestAnimationFrame;
        try {
            window.requestAnimationFrame = () => 1e8;
            play.click();
        } finally {
            window.requestAnimationFrame = raf;
        }
        await new Promise(resolve => setTimeout(resolve, 220));
        const state = [preview, layer.previewDepth, play.hasAttribute('data-playing')];
        play.click();
        return state;
    }''')
    assert state == [True, False, True], state
    lab.scrub(1)
    near(lab.number('Normal · starting normal'), 1, 0.001)
    near(lab.plot_value('circle[data-rail]', 'cy'), 33.5, 0.01)
    near(lab.plot_value('circle[fill="#c64828"]', 'cy'), 110, 0.001)


def scan(lab):
    lab.choose('sample', 'C')
    lab.enter('radius', 2)
    lab.enter('density', 1.5)
    before = lab.scene()
    lab.click_plot(249, 101)
    near(lab.number('Height z'), 0, 0.03)
    near(lab.number('Slice radius'), 1, 0.02)
    near(lab.number('Slice area'), pi, 0.11)
    expect(lab.plot.locator('rect[fill="#bce5de"]')).to_have_count(12)
    near(lab.plot_value('circle[r="4"]', 'cy'), 162 - 117 / 4, 1)
    assert lab.scene() != before, 'moving the scanner did not move the section'
    # Nothing lies above the slice, so its rim is one solid line from every side.
    views = solid_pieces(lab, 'rgb(198, 72, 40)', 3)
    assert views == [[1, False]] * 8, views
    lab.clock.press('End')
    near(lab.number('Slice area'), 0, 0.001)
    near(lab.number('Estimated total mass'), 8 * pi * (1 - 1 / (4 * 12 ** 2)), 0.005)
    # At the tip the orange disk disappears, leaving a translucent scanner.
    lab.scrub(3.9)
    check_depth_refresh(lab, 4, occluding=False)


def waves(lab):
    cursor = 'circle[fill="#c64828"][stroke="white"][r="4.5"]'
    lab.choose('phase', 'same')
    lab.enter('a', -2)
    lab.enter('b', 2)
    lab.enter('wavelength', 2)
    lab.enter('x', 0.5)
    lab.enter('y', 0)
    # The tank changes with time but the nodal lines and complete time
    # traces stay fixed. Count just the model's cosines, excluding WebGL.
    work = lab.page.evaluate('''async () => {
        const {default: waves} = await import('./labs/waves.js');
        const s = Object.fromEntries(waves.controls.map(c => [c.key, c.value]));
        const model = waves.create();
        const {cos} = Math;
        let calls = 0;
        try {
            Math.cos = angle => { calls++; return cos(angle); };
            const start = model.frame({...s, predicted:true, x:0, t:0});
            const first = calls;
            calls = 0;
            const next = model.frame({...s, predicted:true, x:0, t:0.25});
            return [first, calls, start.scene.lines[0].points === next.scene.lines[0].points];
        } finally {
            Math.cos = cos;
        }
    }''')
    first, tick, same_nodes = work
    assert same_nodes and tick < first / 10, work
    check_depth_refresh(lab, 0.15, occluding=True)
    # Native points need explicit depth testing, independently of their stems.
    assert lab.board.evaluate('''() => Object.values(JXG.boards)[0].objectsList
        .some(e => e.elType === "point3d" && typeof e.occluded === "boolean")''')
    check_playback_depth(lab)
    nodes = lab.plot.locator('g[data-trace] polyline').first.element_handle()
    scrub_with_fixed_traces(lab, 0.25, 3)
    assert nodes.evaluate('p => p.isConnected && getComputedStyle(p.parentNode).willChange === "transform"')
    near(lab.number('Path difference'), 1, 0.001)
    near(lab.number('Buoy amplitude'), 0, 0.001)
    near(lab.plot_value(cursor, 'cy'), 106, 0.001)
    before = lab.scene()
    # The immersed portion of the buoy stem must not sit in front of the
    # waves. Actual run lengths are determined from the board depth buffer.
    assert lab.board.evaluate('''() => Object.values(JXG.boards)[0].objectsList
        .some(e => e.elType === "polyline3d" && e.occlusionStats.hidden > 5)''')
    lab.choose('phase', 'reverse')
    near(lab.number('Buoy amplitude'), 2, 0.001)
    near(lab.number('Buoy height'), 2, 0.001)
    near(lab.plot_value(cursor, 'cy'), 34, 0.001)
    assert lab.scene() != before, 'reversing B left the wave surface unchanged'
    lab.enter('x', 0)
    lab.scrub(0.5)
    near(lab.number('Buoy amplitude'), 0, 0.001)
    near(lab.number('Buoy height'), 0, 0.001)
    near(lab.plot_value(cursor, 'cy'), 106, 0.001)


CHECKS = (pendulums, valley, bifurcation, flood, springs, knot, railway, scan, waves)


def check_mobile_width(page):
    width, total = page.evaluate('''() => [
        document.documentElement.clientWidth, document.documentElement.scrollWidth
    ]''')
    assert width == 360 and total == width, f'mobile viewport {width}px, document {total}px'


def first_experiment(lab, slug):
    """A learner can use the main control before being asked for a prediction."""
    root, page = lab.root, lab.page
    expect(lab.clock).to_be_visible(timeout=2000)
    expect(root.locator('.lab-start')).to_be_visible()
    expect(root.locator('.lab-predict')).to_be_hidden()
    expect(root.locator('.lab-quiz')).to_be_hidden()
    expect(root.locator('.lab-model')).to_be_hidden()
    expect(root.locator('.lab-controls')).to_be_hidden()
    assert lab.clock.bounding_box()['y'] < page.viewport_size['height']
    # Show enough of the first plot to see what the slider changes, even
    # before the learner scrolls past the instructions on a narrow screen.
    y = lab.board.bounding_box()['y']
    assert y + 220 <= page.viewport_size['height'], f'plot starts at {y}px on {slug}'
    stops = root.locator('.lab-stops button')
    reading = root.locator('.lab-reading')
    expect(stops.first).to_have_attribute('aria-pressed', 'true')
    first = reading.inner_text()
    first_plot = lab.plot.evaluate('svg => svg.outerHTML')
    lab.clock.press('ArrowRight')
    expect(stops.first).to_have_attribute('aria-pressed', 'false')
    stops.nth(1).click()
    assert reading.inner_text() != first
    assert first_plot != lab.plot.evaluate('svg => svg.outerHTML')
    expect(stops.nth(1)).to_have_attribute('aria-pressed', 'true')
    expect(root.locator('.lab-notice')).not_to_be_empty()
    stops.first.press('Enter')
    expect(reading).to_have_text(first)
    root.locator('.lab-measure').click()
    expect(root.locator('.lab-focus')).to_be_visible()
    expect(root.locator('.lab-controls')).to_be_visible()
    expect(root.locator('.lab-quiz')).to_be_hidden()
    # Each guided measurement loads its own reproducible setup. Test the
    # original experiment defaults separately below.
    assert page.evaluate("""async slug => {
        const lab = (await import('./labs/' + slug + '.js')).default;
        const preset = lab.lesson.steps[0].preset;
        return Object.entries(preset).every(([name, value]) => {
            const el = document.querySelector(name === 't' ? '.lab-clock input' : '#lab-' + name);
            return String(value) === el.value;
        });
    }""", slug)
    root.get_by_role('button', name='Reset experiment').click()


def check_horizontal_rotation(page, scene):
    """A fixed point on the near side follows a drag and the horizontal arrows."""
    scene.scroll_into_view_if_needed()
    read_x = scene.evaluate_handle("""() => {
        const board = Object.values(JXG.boards)[0];
        const view = board.objectsList.find(o => o.elType === 'view3d');
        // The third rotation row points towards the camera. Keep the
        // same world point as the camera moves.
        const [,x,y] = view.matrix3DRot[3];
        const front = [x, y, 0].map((d, i) => {
            const [lo, hi] = view.bbox3D[i];
            return (lo + hi) / 2 + 0.55 * (hi - lo) / 2 * d / Math.hypot(x, y);
        });
        return () => board.unitX * view.project3DTo2D(front)[1];
    }""")

    def position():
        return read_x.evaluate('read => read()')

    box = scene.bounding_box()
    x, y = box['x'] + box['width'] * 0.45, box['y'] + box['height'] * 0.35
    start = position()
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 30, y, steps=3)
    page.mouse.up()
    dragged = position()
    page.mouse.down()
    page.mouse.move(x, y, steps=3)
    page.mouse.up()
    returned = position()
    scene.press('ArrowRight')
    right = position()
    scene.press('ArrowLeft')
    left = position()
    read_x.dispose()
    assert dragged > start + 1 and right > returned + 1, (start, dragged, returned, right, left)
    near(returned, start, 0.1)
    near(left, start, 0.1)


def check_single_board(page, origin):
    """Exercise the standalone renderer in the published directory, without Quarto or the scene bundle."""
    response = page.goto(origin + '/extensions/surface/gl3d.html')
    assert response and response.ok
    assert page.evaluate("() => !!window.JXG?.GL3D"), 'missing standalone WebGL script'
    page.wait_for_function("view.glLayer().mode === 'webgl2'")
    assert page.evaluate("""() => {
        const canvas = view.glLayer().canvas;
        const host = canvas.parentElement;
        return Object.keys(JXG.boards).length === 1 && view.board === board &&
            height.board === board && probe.board === board && probe.slide === surface &&
            host.localName === 'foreignObject' && host.parentElement === board.renderer.layer[1] &&
            board.renderer.svgRoot.querySelectorAll('foreignObject > canvas').length === 1 &&
            getComputedStyle(host).pointerEvents === 'none' &&
            getComputedStyle(canvas).pointerEvents === 'none';
    }""")
    def state():
        return page.evaluate("""() => {
            const rect = board.containerObj.getBoundingClientRect();
            const [,x,y] = probe.element2D.coords.scrCoords;
            const [,u,v,z] = probe.coords;
            return [rect.left + x, rect.top + y, view.angles.az, view.angles.el,
                z - (0.6 * (u*u - v*v) + height.Value())];
        }""")
    x, y, az, el, dz = state()
    assert abs(dz) < 1e-6
    page.mouse.move(x, y)
    page.mouse.down()
    for step in range(1, 7):
        page.wait_for_timeout(40)
        page.mouse.move(x + step * 4, y + step * 2)
    page.mouse.up()
    px, py, after_az, after_el, dz = state()
    assert abs(px - x - 24) < 2 and abs(py - y - 12) < 2, (x, y, px, py)
    assert (az, el) == (after_az, after_el) and abs(dz) < 1e-6
    page.evaluate("() => { height.setValue(0.2); board.update(); }")
    assert abs(state()[-1]) < 1e-6


def check_intersection(page, origin):
    """The standalone scene has its own script and stylesheet."""
    response = page.goto(origin + '/extensions/surface/intersection.html')
    assert response and response.ok
    page.wait_for_selector('#scene .sx-view canvas')
    assert page.evaluate("() => !!JXG.SurfaceScene && !window.SurfaceScene")
    slider = page.locator('#scene [name=param-a]')
    slider.fill('-0.25')
    page.wait_for_function('section.shareState().par.a === -0.25')


def run(site):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=site))
    thread = Thread(target=server.serve_forever, daemon=True)
    origin = f'http://127.0.0.1:{server.server_port}'
    thread.start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                executable_path=os.environ.get('CHROMIUM'),
                args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
            )
            context = browser.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')
            context.route('**/*', lambda route: (
                route.continue_() if route.request.url.startswith(origin + '/') else route.abort()
            ))
            page = context.new_page()
            page.set_default_timeout(5000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            check_single_board(page, origin)
            check_intersection(page, origin)
            lab = Experiment(page)
            for check in CHECKS:
                slug = check.__name__
                try:
                    page.set_viewport_size({'width': 360, 'height': 800})
                    response = page.goto(f'{origin}/lab-{slug}.html')
                    assert response and response.ok, f'failed to load lab-{slug}.html'
                    expect(lab.root).to_have_attribute('data-ready', 'true')
                    expect(lab.board.locator('canvas').first).to_be_visible()
                    check_mobile_width(page)
                    first_experiment(lab, slug)
                    if check is not waves:
                        page.set_viewport_size({'width': 1280, 'height': 900})
                    expect(lab.plot).to_be_visible()
                    check(lab)
                    check_horizontal_rotation(page, lab.board)
                    if check is waves:
                        check_mobile_width(page)
                    assert not errors, '\n'.join(errors)
                except Exception as error:
                    error.add_note(f'Physics browser regression on lab-{slug}.html')
                    raise
                print(f'Passed lab-{slug}.html', flush=True)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path, help='Directory containing the rendered lab-*.html pages')
    args = parser.parse_args()
    if not args.site.is_dir():
        parser.error(f'Site directory does not exist: {args.site}')
    run(args.site.resolve())
