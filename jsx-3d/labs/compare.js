// Adaptations of three JSXGraph Share examples, CC BY-SA 4.0.
// The Center of Mobile Learning with Digital Technology. Links in compare.qmd.
import { observeBoardSize } from './board-size.js';

const $ = id => document.getElementById(id);
const { JSXGraph, GL3D } = window.JXG;
const rad = Math.PI / 180, tau = 2 * Math.PI;
const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const clamp = a => Math.max(2, Math.min(87, a));
const next = () => new Promise(requestAnimationFrame);
const compare = $('compare');
let az = 56, el = 28, factor = 0.11, pair = [], busy = false, pending, drag;
const box = [-5, 5];

// Same HSV scale as the gallery, with its hue evaluated at GL vertices.
function rainbow(x, y, z) {
    const h = 4 * (3.5 - z) / 7;
    return [5, 3, 1].map(n => {
        const k = (n + h) % 6;
        return Math.round(255 * 0.9 * (1 - 0.7 * Math.max(0, Math.min(k, 4 - k, 1))));
    });
}

// A folded sheet can be represented by just two planar quadrilaterals.
// Compare this with a sparse net and a changing, densely sampled height field.
const canopy = (x, y) => factor * (x * x - y * y);
function terrain(x, y) {
    const peak = (cx, cy) => Math.exp(-0.34 * ((x - cx) ** 2 + (y - cy) ** 2));
    return 4.5 * (peak(-factor, 0.55) + peak(factor, -0.55)) - 2.45;
}

const shapes = {
    ripple: {
        title: 'Colour map', grid: [40, 40], projection: 'central', extent: 1.95,
        prompt: 'Follow a red crest as it passes behind the next one. Look at the edges of the overlapping rings.',
        detail: '40 × 40 cells · Central projection · Height is 3 sin(√(x² + y²)). Red marks the crests and blue the troughs.',
        parents: [(x, y) => 3 * Math.sin(Math.hypot(x, y)), box, box],
        svg: { type: 'colormap', tiling: 'rectangle', colormap: { min: [-3.5, 240], max: [3.5, 0], s: 0.7, v: 0.9 },
            polyhedron: { strokeWidth: 0.3, fillOpacity: 1 } },
        gl: { colorMap: rainbow, lighting: false, wire: { visible: true, lines: 40, strength: 0.16 } }
    },
    klein: {
        title: 'Shaded faces', grid: [16, 25], projection: 'central', extent: 1.28,
        prompt: 'Look through the neck of the bottle. Turn it until the narrow tube passes through the wider wall.',
        detail: '16 × 25 cells · Central projection · The translucent Klein bottle from JSXGraph Share. Transparency and light are calculated differently.',
        parents: [
            (u, v) => (1 - Math.sin(u)) * Math.cos(u) + (2 - Math.cos(u)) * Math.cos(v) *
                (2 * Math.exp(-((u / 2 - Math.PI) ** 2)) - 1),
            (u, v) => (2 - Math.cos(u)) * Math.sin(v),
            (u, v) => 4 * Math.sin(u) + 0.5 * (2 - Math.cos(u)) * Math.sin(u) * Math.cos(v) *
                Math.exp(-((u - 1.5 * Math.PI) ** 2)),
            [0, tau], [0, tau]
        ],
        svg: { type: 'shader', tiling: 'rectangle', polyhedron: { fillOpacity: 0.7, shader: {
            fixed: true, type: 'angle', hue: 20, saturation: 90, minLightness: 50, maxLightness: 80, light: { dir: 1 }
        } } },
        gl: { colorMap: '#f97c40', fillOpacity: 0.7, wire: { visible: false } }
    },
    saddle: {
        control: ['Slope factor', -0.16, 0.16, 0.01, 0.11],
        title: 'Wireframe', grid: [70, 70], projection: 'parallel', extent: 1.94,
        prompt: 'Move the slope factor through zero. Watch how the red tangent plane tilts at the marked point.',
        detail: '70 × 70 cells · Parallel projection · z = sxy + 2. The red patch touches the surface at x = y = 2. The point and patch are SVG on both boards.',
        parents: [(x, y) => factor * x * y + 2, box, box],
        svg: { strokeWidth: 0.5, strokeColor: '#166c7c' },
        gl: { dataKey: () => factor, colorMap: '#36b4b6', wire: { visible: true, lines: 70, strength: 0.36 } }
    },
    fold: {
        title: 'Two faces', grid: [2, 1], projection: 'parallel', extent: 1.43,
        control: ['Opening angle', 30, 180, 1, 115],
        prompt: 'Close the book halfway, then look along the spine. How many faces have to move as it opens?',
        detail: '2 × 1 cells · Parallel projection · Two rigid pages rotate around a common edge. The slider sets the angle between them in degrees.',
        parents: [
            (u, v) => u * Math.sin(factor * rad / 2), (u, v) => v,
            (u, v) => factor === 180 ? -1 : Math.abs(u) * Math.cos(factor * rad / 2) - 1,
            [-4.6, 4.6], [-3.6, 3.6]
        ],
        svg: { type: 'shader', tiling: 'rectangle', polyhedron: { fillOpacity: 1, strokeColor: '#14465f',
            strokeWidth: 1, shader: { type: 'angle', hue: 200, saturation: 70, minLightness: 30, maxLightness: 74 } } },
        gl: { dataKey: () => factor, colorMap: '#348eca', wire: { visible: false } }
    },
    canopy: {
        title: 'Cable net', grid: [6, 6], projection: 'parallel', extent: 1.66,
        control: ['Curvature', -0.16, 0.16, 0.01, 0.12],
        prompt: 'Move the curvature across zero. Which two sides go up when the other two come down?',
        detail: '6 × 6 cells · Parallel projection · The roof follows z = a(x² − y²). Compare the sparse SVG net with a filled, triangulated skin.',
        parents: [canopy, box, box],
        svg: { strokeWidth: 2, strokeColor: '#5d4ba0' },
        gl: { dataKey: () => factor, colorMap: '#9a86e2', wire: { visible: true, lines: 6, strength: 0.8 } }
    },
    terrain: {
        title: 'Colour map', grid: [44, 44], projection: 'parallel', extent: 1.66,
        control: ['Peak offset', 1, 3.5, 0.01, 2.2],
        prompt: 'Bring the summits closer. Watch how the height of the pass between the peaks changes.',
        detail: '44 × 44 cells · Parallel projection · Two Gaussian hills overlap. Turning the camera preserves the heights. Moving the peaks recalculates them.',
        parents: [terrain, box, box],
        svg: { type: 'colormap', tiling: 'rectangle', colormap: { min: [-3.5, 240], max: [3.5, 0], s: 0.7, v: 0.9 },
            polyhedron: { strokeWidth: 0.25, fillOpacity: 1 } },
        gl: { dataKey: () => factor, colorMap: rainbow, lighting: false, wire: { visible: true, lines: 44, strength: 0.16 } }
    }
};

function addTangent(view) {
    const coords = (dx, dy) => () => [2 + dx, 2 + dy, 2 + factor * (4 + 2 * dx + 2 * dy)];
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y]) =>
        view.create('point3d', [coords(x, y)], { visible: false, fixed: true, withLabel: false }));
    view.create('polygon3d', corners, { fillColor: '#f94745', fillOpacity: 0.8,
        borders: { strokeColor: '#b02d29', strokeWidth: 1.5 } });
    view.create('point3d', [coords(0, 0)], { fixed: true, withLabel: false, strokeColor: 'white', fillColor: '#302445', size: 4 });
}

function build(node, spec, gl) {
    const r = spec.extent;
    const board = JSXGraph.initBoard(node.id, {
        title: (gl ? 'WebGL' : 'SVG') + ' plot', boundingbox: [-r, r, r, -r], axis: false, showNavigation: false, showCopyright: false,
        keepaspectratio: true, registerEvents: false, pan: { enabled: false }, zoom: { enabled: false }
    });
    board.suspendUpdate();
    const view = GL3D.createSurfaceView(board, {
        box3D: [box.slice(), box.slice(), box.slice()], projection: spec.projection, sliderLabels: false
    });
    const [stepsU, stepsV] = spec.grid;
    // GL3D leaves the native SVG creators unchanged.
    const svgType = spec.parents.length === 3 ? 'functiongraph3d' : 'parametricsurface3d';
    const attrs = gl ? { resolution: spec.grid.slice(), ...spec.gl } : { stepsU, stepsV, ...spec.svg };
    view.create(gl ? 'glsurface3d' : svgType, spec.parents.slice(), attrs);
    if (spec === shapes.saddle) addTangent(view);
    board.unsuspendUpdate();
    const resize = observeBoardSize(board, () => board.setBoundingBox([-r, r, r, -r], true));
    let lastFactor = factor;
    function pose(a, e) {
        const old = board._change3DView;
        // Only a camera-only update can reuse all of the current coordinates.
        board._change3DView = lastFactor === factor;
        lastFactor = factor;
        try {
            view.setView((a * rad + tau) % tau, e * rad);
        } finally {
            board._change3DView = old;
        }
    }
    function destroy() {
        resize.disconnect();
        if (gl) view.glLayer(false)?.destroy();
        board.suspendUpdate();
        for (const slider of [view.az_slide, view.el_slide, view.bank_slide]) board.removeObject(slider);
        JSXGraph.freeBoard(board);
    }
    return { pose, destroy, board, view };
}

function draw() {
    pending = null;
    for (const item of pair) item.pose(az, el);
    for (const [id, value] of [['az', az], ['el', el], ['param', factor]]) {
        $(id).value = value;
        $(id).previousElementSibling.value = id === 'param' ? value.toFixed(2) : Math.round(value) + '°';
    }
}
function schedule() {
    pending ??= requestAnimationFrame(draw);
}
function home() {
    drag = null;
    az = 56;
    el = $('shape').value === 'fold' ? 54 : 28;
    factor = shapes[$('shape').value].control?.[4] ?? 0;
    if (pending != null) cancelAnimationFrame(pending);
    draw();
}
function change() {
    const spec = shapes[$('shape').value];
    drag = null;
    for (const item of pair) item.destroy();
    factor = spec.control?.[4] ?? 0;
    pair = [build($('svg-view'), spec, false), build($('gl-view'), spec, true)];
    $('left-kind').textContent = spec.title;
    $('compare-prompt').textContent = spec.prompt;
    $('pair-detail').textContent = spec.detail;
    $('param-label').hidden = !spec.control;
    $('pair-task').querySelector('[value=geometry]').disabled = !spec.control;
    if (!spec.control) $('pair-task').value = 'orbit';
    if (spec.control) {
        const [title, min, max, step] = spec.control;
        $('param-name').textContent = title;
        Object.assign($('param'), { min, max, step });
    }
    const current = pair[1], gl = current.view.glLayer();
    const mode = () => {
        if (pair[1] !== current) return;
        $('gl-kind').textContent = gl.mode === 'lost' ? 'Context lost · wireframe' : gl.mode === 'cpu' ? 'CPU fallback' : 'WebGL';
        compare.dataset.mode = gl.mode;
    };
    current.board.on('glmode', mode);
    mode();
    home();
    compare.dataset.shape = $('shape').value;
}

for (const node of document.querySelectorAll('.pair-view')) {
    node.addEventListener('pointerdown', e => {
        // A second finger starts a pinch, which belongs to the browser.
        if (!e.isPrimary) drag = null;
        if (busy || drag || !e.isPrimary || e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, az, el };
        node.setPointerCapture(e.pointerId);
    });
    node.addEventListener('pointermove', e => {
        if (busy || drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        // A touch that starts vertically scrolls the page.
        if (e.pointerType === 'touch' && !drag.active &&
            (Math.hypot(dx, dy) < 5 || Math.abs(dy) > Math.abs(dx))) return;
        drag.active = true;
        az = wrap(drag.az + dx * 0.48);
        el = clamp(drag.el + dy * 0.4);
        schedule();
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        node.addEventListener(event, e => { if (e.pointerId === drag?.id) drag = null; });
    }
    node.addEventListener('keydown', e => {
        if (busy || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === 'ArrowLeft') az = wrap(az - 6);
        else if (e.key === 'ArrowRight') az = wrap(az + 6);
        else if (e.key === 'ArrowUp') el = clamp(el + 5);
        else if (e.key === 'ArrowDown') el = clamp(el - 5);
        else return;
        e.preventDefault();
        schedule();
    });
}
$('shape').onchange = change;
$('pair-home').onclick = home;
$('az').oninput = () => { az = $('az').valueAsNumber; schedule(); };
$('el').oninput = () => { el = $('el').valueAsNumber; schedule(); };
$('param').oninput = () => { factor = $('param').valueAsNumber; schedule(); };

const RUNS = 3, HALF = 12, WARMUP = 3;
const mean = values => values.reduce((sum, v) => sum + v, 0) / values.length;
const sceneLabel = () => $('shape').selectedOptions[0].text;
const taskLabel = changing => changing ? 'Shape change' : 'Rotation';

function displayResults(results, count, message) {
    const summary = $('pair-summary');
    $('pair-summary-title').textContent = results.length ? 'Results' : 'Run stopped';
    const completed = count === 1 ? 'Complete' : results.length + ' of ' + count + ' comparisons complete';
    $('pair-status').textContent = message ? message + (results.length ? ' ' + completed + '.' : '') : completed;
    if (results.length) fillTable(results);
    summary.hidden = false;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function plainSummary(first, lines) {
    const ua = navigator.userAgent;
    // Android WebView includes Version/4.0 and Safari tokens around its Chrome version.
    const platform = ua.match(/Android|iPhone|iPad|Windows|Macintosh/) || ua.match(/Linux/);
    const browser = ua.match(/(?:EdgA?|EdgiOS|Firefox|FxiOS|SamsungBrowser)\/\d+/) ||
        ua.match(/(?:Chrome|CriOS)\/\d+/) ||
        (/(?:Macintosh|iPhone|iPad)/.test(ua) && ua.match(/Version\/\d+(?=.*Safari\/)/)) ||
        ua.match(/AppleWebKit\/\d+/);
    let label = browser?.[0].replace('Version/', 'Safari/').replace('/', ' ');
    if (ua.includes('; wv)')) label = label?.replace('Chrome ', 'WebView ');
    const device = [label, platform?.[0]].filter(Boolean).join(' on ');
    return [
        'JSXGraph 3D — SVG vs GL3D',
        [device, first.size + ' px', 'DPR ' + first.dpr, first.mode, compare.dataset.revision.slice(0, 9)]
            .filter(Boolean).join(' · '),
        $('pair-status').textContent,
        'Mean ms per step over 3 runs. Each pair is SVG/GL3D.',
        'Board update first, then time to next frame.',
        ...lines
    ].join('\n');
}

function fillTable(results) {
    const body = $('pair-results').querySelector('tbody');
    body.replaceChildren();
    const revision = 'JSXGraph ' + (window.JXG.version || '') + ' · ' + compare.dataset.revision;
    const headers = ['Scene', 'Task', 'Plot CSS px', 'DPR', 'GL mode', 'Buffer px', 'Initial camera and parameter',
        'Renderer', 'Run', 'Board update ms', 'Next frame ms'];
    const rows = [], summary = new Map();
    for (const { name, task, size, dpr, mode, buffer, start, runs } of results) {
        const row = body.insertRow(), label = document.createElement('th'), activity = document.createElement('span');
        label.scope = 'row';
        activity.textContent = task;
        label.append(name, activity);
        row.append(label);
        const averages = runs.map(series => ({
            sync: mean(series.map(r => r.sync)), frame: mean(series.map(r => r.frame))
        }));
        const values = ['sync', 'frame'].map(key => averages.map(r => r[key].toFixed(2)));
        for (const value of values.flat()) row.insertCell().textContent = value;
        if (!summary.has(task)) summary.set(task, ['', task]);
        summary.get(task).push(name + '  ' + values.map(pair => pair.join('/')).join('  '));
        runs.forEach((series, i) => {
            [...series, averages[i]].forEach(({ sync, frame }, j) => {
                rows.push([name, task, size, dpr, mode, buffer, start, i ? 'GL3D' : 'SVG',
                    j === series.length ? 'Mean' : j + 1, sync.toFixed(3), frame.toFixed(3)]);
            });
        });
    }
    $('pair-text').value = [
        'JSXGraph View3D · milliseconds per step · 3 runs × 24 steps per renderer · full detail',
        revision, navigator.userAgent, headers.join('\t'), ...rows.map(row => row.join('\t'))
    ].join('\n');
    const csv = [[...headers, 'JSXGraph', 'Browser'], ...rows.map(row => [...row, revision, navigator.userAgent])]
        .map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const file = new Blob(['\uFEFF', csv, '\r\n'], { type: 'text/csv;charset=utf-8' });
    $('pair-csv').href = URL.createObjectURL(file);
    $('pair-plain').value = plainSummary(results[0], [...summary.values()].flat());
    document.querySelector('.pair-actions').hidden = false;
    $('pair-export').hidden = false;
    $('pair-results').hidden = false;
}

// Core defers SVG face colours to 1 ms timers. A timer with the same
// delay runs after all writes scheduled so far.
const afterColours = () => new Promise(resolve => setTimeout(resolve, 1));

// Timed stages run one board at a time. Reverse the starting renderer on the
// next pass, and give each renderer both an early and a late block per run.
async function sample(changing, check) {
    const control = shapes[$('shape').value].control;
    const initial = factor, runs = [[], []], name = sceneLabel(), task = taskLabel(changing);
    const b = pair[0].board, layer = pair[1].view.glLayer();
    const size = b.canvasWidth + '×' + b.canvasHeight;
    const initialMode = layer.mode, dpr = devicePixelRatio;
    const start = az.toFixed(1) + '° / ' + el.toFixed(1) + '°' + (control ? ' / ' + control[0] + ' ' + initial : '');
    const buffer = layer.gl.drawingBufferWidth + '×' + layer.gl.drawingBufferHeight;
    // Scene setup and restoring the previous pose can also queue writes.
    await afterColours();
    try {
        for (let run = 0; run < RUNS; run++) {
            const samples = pair.map(() => ({ sync: [], frames: [] }));
            for (const [side, offset] of [[0, 0], [1, 0], [1, HALF], [0, HALF]]) {
                const index = side ^ (run % 2), item = pair[index];
                $('pair-now').textContent = name + ' · ' + task + ' · ' + (index ? 'GL3D' : 'SVG') +
                    ' · run ' + (run + 1) + ' of ' + RUNS;
                await next();
                for (let i = -WARMUP; i < HALF; i++) {
                    check();
                    const step = offset + i + 1;
                    if (changing) {
                        const t = (step + WARMUP - 1) / (2 * HALF + WARMUP - 1);
                        factor = control[1] + (control[2] - control[1]) * t;
                    }
                    const t = performance.now();
                    item.pose(changing ? az : az + step * 1.2, el);
                    const sync = performance.now() - t;
                    await Promise.all([next(), afterColours()]);
                    const frame = performance.now() - t;
                    if (i >= 0) {
                        samples[index].sync.push(sync);
                        samples[index].frames.push(frame);
                    }
                }
                check();
                if (devicePixelRatio !== dpr || initialMode !== layer.mode ||
                    pair.some(p => p.board.canvasWidth + '×' + p.board.canvasHeight !== size) ||
                    layer.gl.drawingBufferWidth + '×' + layer.gl.drawingBufferHeight !== buffer) {
                    throw Error('The plot or renderer changed. Repeat at a fixed window size.');
                }
                $('pair-meter').value++;
            }
            samples.forEach(({ sync, frames }, i) => runs[i].push({ sync: mean(sync), frame: mean(frames) }));
        }
        return { name, task, size, buffer, dpr: devicePixelRatio, mode: layer.mode, start, runs };
    } finally {
        factor = initial;
        draw();
    }
}

async function measure(all) {
    if (busy) return;
    busy = true;
    drag = null;
    const original = { shape: $('shape').value, task: $('pair-task').value, az, el, factor };
    const controls = compare.querySelectorAll('button:not(#pair-stop),select,input');
    const scenes = all ? Object.keys(shapes) : [original.shape], results = [];
    const count = all ? scenes.reduce((n, key) => n + (shapes[key].control ? 2 : 1), 0) : 1;
    let message = '';
    const width = window.innerWidth;
    const interrupt = () => { message ||= 'Run interrupted. Keep both plots visible and the phone in one orientation.'; };
    // Mobile browser toolbars change the window height without resizing the
    // plots. The actual board and GL buffer dimensions are checked in sample().
    const resize = () => { if (window.innerWidth !== width) interrupt(); };
    const check = () => {
        if (message) throw Error(message);
        if (document.hidden || !pair[1].view.glLayer().live) throw Error('Keep the pictures visible with WebGL enabled.');
    };
    if (pending != null) {
        cancelAnimationFrame(pending);
        draw();
    }
    clearResults();
    controls.forEach(c => c.disabled = true);
    $('pair-stop').onclick = () => { message = 'Stopped.'; };
    $('pair-meter').max = count * RUNS * 4;
    $('pair-meter').value = 0;
    $('pair-now').textContent = 'Preparing…';
    $('pair-progress').hidden = false;
    $('pair-progress').scrollIntoView({ block: 'start', behavior: 'instant' });
    const visibility = new IntersectionObserver(entries => {
        if (entries.some(entry => !entry.isIntersecting)) interrupt();
    });
    for (const node of document.querySelectorAll('.pair-view')) visibility.observe(node);
    document.addEventListener('visibilitychange', interrupt);
    window.addEventListener('resize', resize);
    window.addEventListener('beforeprint', interrupt);
    // A full run can outlast the phone's screen timeout. The benchmark also
    // works when the browser lacks this API or power saving denies the request.
    const wakeLock = all && navigator.wakeLock?.request('screen').catch(() => null);
    try {
        for (const key of scenes) {
            if (all) {
                $('shape').value = key;
                if (compare.dataset.shape !== key) change();
                else home();
            }
            // Wait for layout, the intersection observer and the first GL frame.
            await next();
            await next();
            for (let i = 0; i < 20 && pair[1].view.glLayer().mode === 'pending' && !message; i++) await next();
            check();
            const tasks = all ? (shapes[key].control ? [false, true] : [false]) : [original.task === 'geometry'];
            for (const changing of tasks) {
                $('pair-task').value = changing ? 'geometry' : 'orbit';
                results.push(await sample(changing, check));
            }
        }
        check();
    } catch (error) {
        message = error.message;
    } finally {
        if (wakeLock) wakeLock.then(lock => lock?.release()).catch(() => {});
        visibility.disconnect();
        document.removeEventListener('visibilitychange', interrupt);
        window.removeEventListener('resize', resize);
        window.removeEventListener('beforeprint', interrupt);
        if (original.shape !== compare.dataset.shape) {
            $('shape').value = original.shape;
            change();
        }
        $('pair-task').value = original.task;
        az = original.az;
        el = original.el;
        factor = original.factor;
        draw();
        controls.forEach(c => c.disabled = false);
        $('pair-progress').hidden = true;
        busy = false;
    }
    // Only sample() calls that completed all three runs contribute a row.
    displayResults(results, count, message);
}

$('pair-copy').onclick = async () => {
    const text = $('pair-plain');
    try {
        await navigator.clipboard.writeText(text.value);
        $('copy-status').textContent = 'Summary copied.';
    } catch {
        text.hidden = false;
        text.focus();
        text.select();
        $('copy-status').textContent = 'Use the copy command on the selected text.';
    }
};
function clearResults() {
    $('pair-summary').hidden = true;
    const link = $('pair-csv');
    if (link.href) URL.revokeObjectURL(link.href);
    link.removeAttribute('href');
    $('pair-plain').hidden = true;
    document.querySelector('.pair-actions').hidden = true;
    $('pair-export').querySelector('details').open = false;
    $('pair-export').hidden = true;
    $('copy-status').textContent = '';
    $('pair-results').hidden = true;
    $('pair-status').textContent = '';
}
$('pair-run').onclick = () => measure(false);
$('pair-all').onclick = () => measure(true);
change();
