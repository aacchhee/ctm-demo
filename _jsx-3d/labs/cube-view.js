// A single JSXGraph View3D. Only a face turn changes the mesh. Moving the
// camera changes the projection, never the meanings of U, R, F, D, L and B.
import { COLORS, rotation, slots } from './cube-model.js';

const rad = Math.PI / 180;
const homeAngle = [36, 27];
const materials = { shell: '#202835', ...COLORS };
const point = ({ p, n, right, down }, x, y, z) =>
    p.map((v, i) => v + x * right[i] + y * down[i] + z * n[i]);

// A soft light from above left in addition to GL3D's normal-based lighting.
// Leave a little headroom on white so its bevel is visible against the page.
function tint(name) {
    const rgb = materials[name].slice(1).match(/../g).map(pair => parseInt(pair, 16));
    return (x, y, z) => {
        const light = (z - 0.7 * x - 0.3 * y) / 2.5;
        const gain = (name === 'U' ? 0.925 : 1) + light * 0.09;
        return rgb.map(c => gain * c + (255 - c) * Math.max(0, light) * 0.09);
    };
}

// One reusable local template. Round the edges by projecting the boundary
// samples onto a small sphere around the nearest point of the inner box.
function shell() {
    const vertices = [], triangles = [];
    const levels = [-0.494, -0.462, 0.462, 0.494];
    for (const face of slots.filter(s => s.index === 4)) {
        const local = { ...face, p: [0, 0, 0] };
        levels.forEach((y, j) => levels.forEach((x, i) => {
            const p = point(local, x, y, 0.494);
            const q = p.map(v => Math.max(-0.462, Math.min(0.462, v)));
            const d = p.map((v, k) => v - q[k]);
            const scale = 0.032 / Math.hypot(...d);
            const a = vertices.length;
            vertices.push(q.map((v, k) => v + scale * d[k]));
            if (i && j) triangles.push([a - 5, a - 1, a], [a - 5, a, a - 4]);
        }));
    }
    return { vertices, triangles };
}

// Two rounded rims form the chamfer on each slightly raised sticker.
function sticker() {
    const vertices = [[0, 0, 0.505]], triangles = [];
    for (let i = 0; i < 20; i++) {
        const corner = Math.floor(i / 5);
        const angle = (corner + (i % 5) / 4) * Math.PI / 2;
        const x = corner === 0 || corner === 3 ? 0.354 : -0.354;
        const y = corner < 2 ? 0.354 : -0.354;
        for (const [r, z] of [[0.068, 0.505], [0.080, 0.494]]) {
            vertices.push([x + r * Math.cos(angle), y + r * Math.sin(angle), z]);
        }
        const a = 1 + 2 * i, b = 1 + 2 * ((i + 1) % 20);
        triangles.push([0, b, a], [a, b, b + 1], [a, b + 1, a + 1]);
    }
    return { vertices, triangles };
}

// Batch the 27 bodies and 54 stickers by material into seven indexed meshes.
// GL3D's pre-sampled grid accepts explicit triangles and a square vertex array.
function geometry() {
    const body = shell(), tile = sticker(), parts = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
        const p = [x, y, z];
        parts.push({ p, vertices: body.vertices.map(v => v.map((a, k) => a + p[k])) });
    }
    for (const slot of slots) {
        parts.push({ ...slot, vertices: tile.vertices.map(v => point(slot, ...v)) });
    }
    const grids = {};
    for (const name of Object.keys(materials)) {
        const { vertices, triangles } = name === 'shell' ? body : tile;
        const count = name === 'shell' ? 27 : 9;
        const n = Math.ceil(Math.sqrt(vertices.length * count)) - 1;
        grids[name] = {
            n, lo: -2.6, hi: 2.6, domain: [[-2.6, 2.6], [-2.6, 2.6]],
            vertices: Array((n + 1) ** 2).fill([NaN, NaN, NaN]),
            triangles: Array.from({ length: count }, (_, i) =>
                triangles.map(t => t.map(k => k + i * vertices.length))).flat()
        };
    }
    function pose(colors, twist) {
        const offsets = {};
        for (const part of parts) {
            const name = part.face ? colors[part.face][part.index] : 'shell';
            const vertices = grids[name].vertices;
            const moving = twist?.moves(part.p);
            let k = offsets[name] ?? 0;
            for (const v of part.vertices) vertices[k++] = moving ? twist.rotate(v) : v;
            offsets[name] = k;
        }
    }
    return { grids, pose };
}

// Coloured SVG polygons in the same projection keep the puzzle playable with
// WebGL disabled or after a context loss. No extra board or canvas is needed.
function fallback(board, view, colors, twist) {
    const group = board.renderer.layer[3];
    const svg = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
    const { glMatrixFromView, toScreen } = window.JXG.GL3D.projection;
    const m = glMatrixFromView(view);
    function square(slot, moving, half, offset) {
        return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
            const p = point(slot, half * x, half * y, offset);
            return toScreen(m, moving ? twist.rotate(p) : p, board.canvasWidth, board.canvasHeight);
        });
    }
    const front = ([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0]);
    function polygon(corners, color) {
        const shape = svg('polygon');
        shape.setAttribute('points', corners.map(([x, y]) => [x, y].join(',')).join(' '));
        shape.setAttribute('fill', color);
        shape.setAttribute('stroke', materials.shell);
        shape.setAttribute('stroke-width', board.unitX * 0.08);
        shape.setAttribute('stroke-linejoin', 'round');
        return shape;
    }
    const fixed = [], turning = [];
    for (const slot of slots) {
        const moving = twist?.moves(slot.p);
        const corners = square(slot, moving, 0.5, 0.5);
        if (front(corners)) (moving ? turning : fixed).push(polygon(corners, COLORS[colors[slot.face][slot.index]]));
    }
    // The two convex blocks are separated by one flat cut. Draw the far
    // block first, cover its exposed inner side, then draw the near block.
    const result = svg('g');
    if (!twist) result.append(...fixed);
    else {
        const center = slots.find(s => s.index === 4 && twist.moves(s.p));
        const cut = square(center, false, 1.5, -0.5);
        if (front(cut)) result.append(...fixed, polygon(cut, materials.shell), ...turning);
        else result.append(...turning, polygon(square(center, true, 1.5, -0.5), materials.shell), ...fixed);
    }
    group.append(result);
    return result;
}

export function createCubeView(node, cube) {
    const { JSXGraph, GL3D } = window.JXG;
    const host = document.createElement('div');
    host.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    host.setAttribute('aria-hidden', 'true');
    node.append(host);
    node.tabIndex = 0;
    node.style.touchAction = 'pan-y pinch-zoom';
    if (!node.hasAttribute('aria-label')) node.setAttribute('aria-label', 'Cube. Drag or use arrow keys to rotate. Home resets the view.');
    const bounds = () => {
        const w = host.clientWidth || 1, h = host.clientHeight || 1;
        const scale = 2.82 / Math.min(w, h);
        return [-w * scale, h * scale, w * scale, -h * scale];
    };
    const board = JSXGraph.initBoard(host, {
        boundingbox: bounds(), axis: false, showNavigation: false, showCopyright: false,
        showInfobox: false, registerEvents: false, pan: { enabled: false },
        zoom: { enabled: false, wheel: false }, resize: { enabled: false }, keyboard: { enabled: false }
    });
    let [az, el] = homeAngle;
    const angles = () => ({ azimuth: az * rad, elevation: el * rad });
    const hidden = { slider: { visible: false, withLabel: false }, pointer: { enabled: false }, keyboard: { enabled: false } };
    const view = GL3D.createSurfaceView(board, {
        box3D: [[-2.6, 2.6], [-2.6, 2.6], [-2.6, 2.6]], size: 5.2,
        camera: angles(), attributes: { az: hidden, el: hidden, bank: hidden }
    });
    const { grids, pose } = geometry();
    let colors = cube.faces(), twist, svg, animation, drag, pending, destroyed = false;
    const layer = view.glLayer();
    const needSVG = () => layer.mode === 'cpu' || layer.mode === 'lost';
    const surfaces = {};
    pose(colors);
    board.suspendUpdate();
    for (const name of Object.keys(materials)) {
        surfaces[name] = view.create('glsurface3d', [grids[name]], {
            colorMap: tint(name), wire: { visible: false }, occluder: false, visible: () => !needSVG()
        });
    }
    board.on('update', () => {
        svg?.remove();
        svg = needSVG() ? fallback(board, view, colors, twist) : null;
    });
    board.unsuspendUpdate();
    const observer = new ResizeObserver(() => {
        if (destroyed || !host.clientWidth || !host.clientHeight ||
            (board.canvasWidth === host.clientWidth && board.canvasHeight === host.clientHeight)) return;
        board.renderer.resize(host.clientWidth, host.clientHeight);
        board.setBoundingBox(bounds(), false);
    });
    observer.observe(host);

    function draw(nextColors, nextTwist) {
        colors = nextColors;
        twist = nextTwist;
        pose(colors, twist);
        for (const [name, surface] of Object.entries(surfaces)) surface.setData([grids[name]]);
        board.update();
    }
    function redraw() {
        if (destroyed) return;
        if (animation) {
            cancelAnimationFrame(animation.id);
            animation.resolve();
            animation = null;
        }
        draw(cube.faces());
    }
    async function turn(move, animate = true) {
        if (destroyed) return;
        if (animation) redraw();
        const start = cube.faces();
        cube.turn(move);
        if (!animate) return redraw();
        await new Promise(resolve => {
            const t0 = performance.now();
            function frame(now) {
                const t = Math.max(0, (now - t0) / 210);
                if (t >= 1) return redraw();
                draw(start, rotation(move, t * t * (3 - 2 * t)));
                animation.id = requestAnimationFrame(frame);
            }
            animation = { id: requestAnimationFrame(frame), resolve };
        });
    }

    function setCamera(azimuth, elevation) {
        if (destroyed) return;
        az = azimuth % 360;
        el = Math.max(-90, Math.min(90, elevation));
        const next = GL3D.toViewAngles(angles());
        view.setView(next.az, next.el < 0 ? next.el + 2 * Math.PI : next.el);
    }
    function cancelDrag() {
        cancelAnimationFrame(pending);
        pending = null;
        drag = null;
    }
    function orbit(dx, dy) {
        cancelDrag();
        setCamera(az - dx, el + dy);
    }
    function home() {
        cancelDrag();
        setCamera(...homeAngle);
    }
    const events = new AbortController();
    const on = (type, fn) => node.addEventListener(type, fn, { signal: events.signal });
    on('keydown', e => {
        if (e.target !== node || e.ctrlKey || e.altKey || e.metaKey) return;
        switch (e.key) {
            case 'ArrowLeft': orbit(-15, 0); break;
            case 'ArrowRight': orbit(15, 0); break;
            case 'ArrowUp': orbit(0, 15); break;
            case 'ArrowDown': orbit(0, -15); break;
            case 'Home': home(); break;
            default: return;
        }
        e.preventDefault();
    });
    on('pointerdown', e => {
        if (drag || !e.isPrimary || e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, az, el };
        node.setPointerCapture(e.pointerId);
    });
    function rotate() {
        pending = null;
        setCamera(drag.az - drag.dx * 0.55, drag.el + drag.dy * 0.55);
    }
    on('pointermove', e => {
        if (e.pointerId !== drag?.id) return;
        drag.dx = e.clientX - drag.x;
        drag.dy = e.clientY - drag.y;
        if (!drag.active && (Math.hypot(drag.dx, drag.dy) < 4 ||
            (e.pointerType === 'touch' && Math.abs(drag.dy) > Math.abs(drag.dx)))) return;
        drag.active = true;
        pending ??= requestAnimationFrame(rotate);
    });
    function end(e) {
        if (e.pointerId !== drag?.id) return;
        if (pending != null) {
            cancelAnimationFrame(pending);
            rotate();
        }
        drag = null;
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) on(type, end);
    function destroy() {
        if (destroyed) return;
        destroyed = true;
        events.abort();
        observer.disconnect();
        cancelAnimationFrame(pending);
        if (animation) {
            cancelAnimationFrame(animation.id);
            animation.resolve();
        }
        board.suspendUpdate();
        for (const slider of [view.az_slide, view.el_slide, view.bank_slide]) board.removeObject(slider);
        JSXGraph.freeBoard(board);
        host.remove();
    }
    return { turn, redraw, orbit, home, destroy };
}
