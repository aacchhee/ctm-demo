// Adaptations of three JSXGraph Share examples, CC BY-SA 4.0.
// The Center of Mobile Learning with Digital Technology. Links in compare.qmd.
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
        detail: '16 × 25 cells · Central projection · The gallery’s translucent Klein bottle. Transparency and light are calculated differently.',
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
        title: 'Wireframe', grid: [70, 70], projection: 'parallel', extent: 1.94,
        prompt: 'Move the slope factor through zero. Watch how the red tangent plane tilts at the marked point.',
        detail: '70 × 70 cells · Parallel projection · z = sxy + 2. The red patch touches the surface at x = y = 2. The point and patch are SVG on both boards.',
        parents: [(x, y) => factor * x * y + 2, box, box],
        svg: { strokeWidth: 0.5, strokeColor: '#166c7c' },
        gl: { dataKey: () => factor, colorMap: '#36b4b6', wire: { visible: true, lines: 70, strength: 0.36 } }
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
        boundingbox: [-r, r, r, -r], axis: false, showNavigation: false, showCopyright: false,
        keepaspectratio: true, registerEvents: false, pan: { enabled: false }, zoom: { enabled: false }
    });
    board.suspendUpdate();
    const view = GL3D.createSurfaceView(board, {
        box3D: [box.slice(), box.slice(), box.slice()], projection: spec.projection, sliderLabels: false
    });
    const [stepsU, stepsV] = spec.grid;
    const type = spec.parents.length === 3 ? 'functiongraph3d' : 'parametricsurface3d';
    const attrs = gl ? { renderer: 'webgl', resolution: spec.grid.slice(), ...spec.gl } : { stepsU, stepsV, ...spec.svg };
    view.create(type, spec.parents.slice(), attrs);
    if (spec === shapes.saddle) addTangent(view);
    board.unsuspendUpdate();
    const resize = new ResizeObserver(() => {
        const w = node.clientWidth, h = node.clientHeight;
        if (!w || !h || (board.canvasWidth === w && board.canvasHeight === h)) return;
        board.renderer.resize(w, h);
        board.setBoundingBox([-r, r, r, -r], true);
        $('pair-results').hidden = true;
    });
    resize.observe(node);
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
    el = 28;
    factor = 0.11;
    if (pending != null) cancelAnimationFrame(pending);
    draw();
}
function change() {
    const spec = shapes[$('shape').value];
    drag = null;
    for (const item of pair) item.destroy();
    pair = [build($('svg-view'), spec, false), build($('gl-view'), spec, true)];
    $('left-kind').textContent = spec.title;
    $('compare-prompt').textContent = spec.prompt;
    $('pair-detail').textContent = spec.detail;
    $('param-label').hidden = spec !== shapes.saddle;
    $('pair-results').hidden = true;
    $('pair-status').textContent = '';
    const current = pair[1], gl = current.view.glLayer();
    const mode = () => {
        if (pair[1] !== current) return;
        $('gl-kind').textContent = gl.mode === 'cpu' ? 'CPU fallback' : 'WebGL';
        compare.dataset.mode = gl.mode;
    };
    current.board.on('glmode', mode);
    mode();
    home();
    compare.dataset.shape = $('shape').value;
}

for (const node of document.querySelectorAll('.pair-view')) {
    node.addEventListener('pointerdown', e => {
        if (busy || drag || !e.isPrimary || e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, az, el };
        node.setPointerCapture(e.pointerId);
    });
    node.addEventListener('pointermove', e => {
        if (busy || drag?.id !== e.pointerId) return;
        az = wrap(drag.az + (e.clientX - drag.x) * 0.48);
        el = clamp(drag.el + (e.clientY - drag.y) * 0.4);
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

function median(values) {
    const sorted = values.slice().sort((a, b) => a - b);
    return (sorted[11] + sorted[12]) / 2;
}
async function measure() {
    if (busy) return;
    busy = true;
    drag = null;
    let interrupted = false;
    const interrupt = () => { interrupted = true; };
    window.addEventListener('resize', interrupt);
    document.addEventListener('visibilitychange', interrupt);
    const controls = compare.querySelectorAll('button,select,input');
    controls.forEach(c => c.disabled = true);
    const status = $('pair-status'), table = $('pair-results'), rows = table.querySelector('tbody');
    table.hidden = true;
    rows.replaceChildren();
    try {
        if (document.hidden || !pair[1].view.glLayer().live) throw Error('Keep the pictures visible with WebGL enabled.');
        const samples = pair.map(() => ({ sync: [], frames: [] }));
        // Two passes in opposite order. Both views traverse the same path in isolation.
        for (const [index, offset] of [[0, 0], [1, 0], [1, 12], [0, 12]]) {
            status.textContent = 'Measuring ' + (index ? 'WebGL' : 'SVG') + '…';
            const item = pair[index];
            await next();
            for (let i = -3; i < 12; i++) {
                if (document.hidden || !pair[1].view.glLayer().live) throw Error('Keep the pictures visible with WebGL enabled.');
                if (interrupted) throw Error('The window changed. Run again with the page visible.');
                const t = performance.now();
                item.pose(az + (offset + i + 1) * 1.2, el);
                const dt = performance.now() - t;
                await next();
                if (i >= 0) {
                    samples[index].sync.push(dt);
                    samples[index].frames.push(performance.now() - t);
                }
            }
        }
        if (interrupted) throw Error('The window changed. Run again with the page visible.');
        for (const [i, { sync, frames }] of samples.entries()) {
            const row = rows.insertRow();
            const label = document.createElement('th');
            label.scope = 'row';
            label.textContent = i ? 'WebGL' : 'SVG';
            row.append(label);
            for (const series of [sync, frames]) row.insertCell().textContent = median(series).toFixed(1) + ' ms';
        }
        status.textContent = '24 poses each · median time';
        table.hidden = false;
    } catch (e) {
        status.textContent = e.message;
    } finally {
        window.removeEventListener('resize', interrupt);
        document.removeEventListener('visibilitychange', interrupt);
        draw();
        busy = false;
        controls.forEach(c => c.disabled = false);
    }
}

$('pair-run').onclick = measure;
change();
