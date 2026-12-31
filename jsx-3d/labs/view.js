// One View3D per mounted lab. Model coordinates stay in the lab's units.
// JSXGraph supplies the projection, WebGL surfaces and CPU wireframe fallback.
const ink = '#153044';
const outline = 'paint-order:stroke;stroke:white;stroke-width:3px;stroke-linejoin:round';
const tick = value => String(+value.toPrecision(3)).replace('-', '−');
const defaultAspect = [1, 1, 0.75];
const defaultCamera = [-0.55, 0.55];
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
let serial = 0;

// createSurfaceView projects half the x extent to one board unit. A fixed scale
// for all angles keeps the scene from growing and shrinking while orbiting.
export function viewport(width, height, scene, zoom = 1) {
    const [x, y, z] = scene.aspect ?? defaultAspect;
    const axes = scene.axes !== false;
    // A torus or a ribbon fits inside the cylinder inscribed in its box.
    const halfWidth = (scene.round ? Math.max(x, y) : Math.hypot(x, y)) / x;
    const halfHeight = Math.hypot(halfWidth, z / x);
    const padX = axes ? 40 : 12;
    const padY = axes ? 26 : 12;
    const scale = zoom * Math.max(1, Math.min(
        (width / 2 - padX) / halfWidth,
        (height / 2 - padY) / halfHeight
    ));
    return [-width / 2 / scale, height / 2 / scale, width / 2 / scale, -height / 2 / scale];
}

export function createView(root, isPlaying = () => false) {
    const { JSXGraph, GL3D } = window.JXG;
    const host = document.createElement('div');
    do {
        host.id = 'physics-view-' + ++serial;
    } while (document.getElementById(host.id));
    host.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    host.setAttribute('aria-hidden', 'true');
    root.append(host);
    root.tabIndex = 0;
    root.style.touchAction = 'pan-y pinch-zoom';
    if (!root.hasAttribute('aria-label')) {
        root.setAttribute('aria-label', '3D scene. Drag or use arrow keys to rotate (Up raises the viewpoint), plus and minus to zoom, Home to reset.');
    }
    const events = new AbortController();
    const on = (name, fn) => root.addEventListener(name, fn, { signal: events.signal });
    let board, view, axes, scene, drag, pending, depthTimer, disposed = false;
    let animatingSurface = false;
    let azimuth, elevation, magnification = 1;
    const surfaces = [], lines = [], arrows = [], points = [];

    const bounds = () => viewport(host.clientWidth, host.clientHeight, scene, magnification);
    function resize() {
        if (!board || !host.clientWidth || !host.clientHeight) return;
        board.resizeContainer(host.clientWidth, host.clientHeight, true, true);
        board.setBoundingBox(bounds(), false);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    // Print layout can finish before the observer runs on this event-free board.
    matchMedia('print').addEventListener('change', resize, { signal: events.signal });

    function start() {
        board = JSXGraph.initBoard(host, {
            boundingbox: bounds(), axis: false, showNavigation: false,
            showCopyright: false, showInfobox: false, registerEvents: false,
            pan: { enabled: false }, zoom: { enabled: false, wheel: false },
            resize: { enabled: false }, keyboard: { enabled: false }
        });
        view = GL3D.createSurfaceView(board, {
            box3D: scene.box, boxAspect: scene.aspect ?? defaultAspect, camera: { azimuth, elevation }
        });
        // Only the native, invisible axes and planes exist at this point.
        // Skip this auxiliary geometry on ordinary animation updates.
        for (const el of board.objectsList) {
            if (el !== view && !el.visPropCalc.visible && el.elType !== 'view3d_slider') {
                el.needsRegularUpdate = false;
            }
        }
        view.create('glbox3d', [], {
            grid: 6, fillColor: '#f7fafb', strokeColor: '#d3e2e5',
            visible: () => scene.floor !== false
        });
    }

    function createAxes() {
        const boxAxes = GL3D.createBoxAxes(view, {
            names: scene.axes, ticks: 8, edgeColor: '#93aeb7',
            fmt: tick,
            labelStyle: { fontSize: 12, strokeColor: '#486471', cssStyle: outline },
            nameStyle: { fontSize: 14, strokeColor: ink, cssStyle: 'font:600 14px system-ui;' + outline }
        });
        // Looking along an axis collapses its two ends onto each other.
        // Hide its labels as soon as there's too little room between them.
        function fits(k) {
            const aspect = scene.aspect ?? defaultAspect;
            const eye = boxAxes.state().eye[k];
            const projected = 2 * board.unitX * aspect[k] / aspect[0] * Math.sqrt(1 - eye * eye);
            const minWidth = scene.axes?.[k]?.length > 2 ? 75 : 55;
            return projected >= (k === 2 ? 30 : minWidth);
        }
        boxAxes.names.forEach((el, k) => el.setAttribute({ visible: () => fits(k) }));
        boxAxes.labels.z.forEach(el => el.setAttribute({ visible: () => fits(2) }));
        // The near corner belongs to both horizontal axes. Give both values
        // there when they differ (e.g. frequency and damping).
        boxAxes.labels.y.forEach((el, i) => el.setAttribute({
            visible: () => fits(1) && (i !== boxAxes.state().iy || !fits(0))
        }));
        boxAxes.labels.x.forEach((el, i) => {
            el.setAttribute({ visible: () => fits(0) });
            el.setText(() => {
                const { ix, nearX, nearY } = boxAxes.state();
                return i === ix && fits(1) && nearX !== nearY
                    ? '(' + tick(nearX) + ', ' + tick(nearY) + ')' : tick(scene.box[0][i]);
            });
        });
        return boxAxes;
    }

    // A moving surface invalidates the depth buffer used for hidden lines.
    // Keep full colour detail, but avoid a synchronous GPU readback per frame.
    function previewDepth() {
        const layer = view.glLayer();
        clearTimeout(depthTimer);
        // The pendulum slice cannot hide a line. The scanner can also
        // lose its last opaque disk before a pending preview settles.
        if (!layer.occluders().length) {
            if (layer.previewDepth) layer.setMotion(false);
            return;
        }
        layer.setMotion(true, { overlayOnly: true });
        // Defer readback across slow animation frames. A static edit
        // (e.g. changing the railway track) can settle during playback.
        animatingSurface = isPlaying();
        depthTimer = setTimeout(function settle() {
            if (animatingSurface && isPlaying()) {
                depthTimer = setTimeout(settle, 150);
                return;
            }
            layer.setMotion(false);
            board.update();
        }, 150);
    }

    function syncSurfaces(items = []) {
        let changed = surfaces.length > items.length && view.glLayer().previewDepth;
        while (surfaces.length > items.length) view.removeObject(surfaces.pop().el);
        items.forEach(({ key, parents, attrs = {} }, i) => {
            const old = surfaces[i];
            if (old && key != null && key === old.key) return;
            if (old) changed = true;
            // Keep the SVG fallback sparse enough for fine curves to remain
            // readable. A cutting plane needs only a few grid lines.
            const wireframe = {
                lines: attrs.resolution === 2 ? 4 : Math.min(16, attrs.wire?.lines ?? 12),
                strokeColor: typeof attrs.colorMap === 'string' && attrs.colorMap.startsWith('#')
                    ? attrs.colorMap : '#47758c'
            };
            const style = { wireframe, ...attrs };
            let el = old?.el;
            if (el && Object.keys(old.attrs).every(k => k in attrs)) {
                el.setAttribute(style);
                el.setData(parents);
            } else {
                if (el) view.removeObject(el);
                el = view.create('glsurface3d', parents, style);
            }
            surfaces[i] = { key, attrs, el };
        });
        if (changed && !drag?.active) previewDepth();
    }

    // At the far edge of a surface, each pixel of the surface is a little nearer
    // than its edge. The depth alone would hide the edge behind its own surface.
    // Ask also whether the surface shows these parameters at that place.
    function edgeTest(index) {
        return (context, { p, uv }, hidden) => hidden(p, { bias: 0.001 }) &&
            (!uv || !surfaces[index] || hidden(p, { on: surfaces[index].el, uv }));
    }

    // A line on a closed surface is hidden where the surface faces away. Depth cannot
    // tell the two sides apart near the outline, where they meet. On the side facing
    // the viewer, test a point 1.5 px above the surface, clear of its own pixels.
    function skinTest(normal) {
        return ({ m64: m, W }, { p }, hidden) => {
            const n = normal(p), length = Math.hypot(...n);
            // The line of sight keeps screen x and y (first two rows of the matrix).
            const sight = [m[4] * m[9] - m[8] * m[5], m[8] * m[1] - m[0] * m[9], m[0] * m[5] - m[4] * m[1]];
            const away = m[2] * sight[0] + m[6] * sight[1] + m[10] * sight[2];
            if ((n[0] * sight[0] + n[1] * sight[1] + n[2] * sight[2]) * away >= 0) return true;
            const lift = 3 / (W * Math.hypot(m[0], m[4], m[8]) * length);
            return hidden(p.map((x, i) => x + lift * n[i]), { bias: 0.001 });
        };
    }

    // Coordinates can change on every frame. Keep the existing elements and
    // their SVG nodes unless a slot disappears or its appearance changes.
    function sync(pool, items = [], create) {
        while (pool.length > items.length) view.removeObject(pool.pop().el);
        items.forEach((item, i) => {
            const style = [item.color, item.width, item.dash, item.size, item.label, item.edgeOf, item.cover, !!item.normal].join('|');
            const old = pool[i];
            if (old?.style === style) return;
            if (old) view.removeObject(old.el);
            pool[i] = { style, el: create(item, i) };
        });
    }

    function draw(next, timeOnly = false) {
        // The clock can keep moving a point while the surface holds still.
        animatingSurface = false;
        // Models may reuse the same scene object while only their chart changes.
        if (disposed || next === scene) return;
        const prior = scene;
        const changeAxes = !prior || String(next.axes) !== String(prior.axes);
        if (changeAxes) axes?.remove();
        scene = next;
        if (!board) {
            [azimuth, elevation] = scene.camera ?? defaultCamera;
            start();
        }
        board.suspendUpdate();
        try {
            view.bbox3D = scene.box;
            if (prior && (changeAxes || scene.round !== prior.round || String(scene.aspect) !== String(prior.aspect))) {
                view.setAttribute({ boxAspect: scene.aspect ?? defaultAspect });
                board.setBoundingBox(bounds(), false);
            }
            if (changeAxes) axes = scene.axes === false ? null : createAxes();
            syncSurfaces(scene.surfaces);
            const occlusion = { bias: 0.001, opacity: 0.45, width: 0.7, dash: [3, 4] };
            sync(lines, scene.lines, ({ color, width, dash, edgeOf, cover, normal }, i) => {
                const test = normal ? skinTest(normal) : edgeOf == null ? null : edgeTest(edgeOf);
                return view.create('polyline3d', [() => scene.lines[i].points], {
                    strokeColor: color ?? ink, strokeWidth: width ?? 3, dash: dash ? [6, 4] : 0,
                    occlusion: cover === false ? false : { ...occlusion, test }
                });
            });
            sync(arrows, scene.arrows, ({ color, width }, i) =>
                view.create('arrow3d', [() => scene.arrows[i].from, () => scene.arrows[i].to], {
                    strokeColor: color ?? ink, strokeWidth: width ?? 3, occlusion
                }));
            // Point3D prepends a homogeneous coordinate to an array returned
            // by a function. A point may share its coordinates with a path.
            sync(points, scene.points, ({ color, size, label }, i) =>
                GL3D.occlude(view.create('point3d', [() => scene.points[i].xyz.slice()], {
                    name: label ?? '', withLabel: !!label, fixed: true, highlight: false,
                    label: { display: 'internal', fontSize: 14, strokeColor: ink, offset: [10, 10],
                        cssStyle: 'font-weight:bold;' + outline },
                    strokeColor: '#fff', strokeWidth: 2, fillColor: color ?? ink, size: size ?? 5
                }), occlusion));
        } finally {
            // unsuspendUpdate requests a full layout, including hidden planes.
            // Only the view and its live children need an ordinary frame.
            board.isSuspendedUpdate = false;
        }
        // During a time step the pendulum trails have the same projection
        // and the translucent plane cannot hide them. Restore the ordinary
        // update flags before any orbit, zoom, resize or depth refresh.
        const held = [];
        if (timeOnly && prior && scene.lines?.some(line => line.trail) &&
            !view.glLayer().motion && !view.glLayer().occluders().length) {
            scene.lines.forEach(({ points, trail }, i) => {
                if (!trail || prior.lines?.[i]?.points !== points) return;
                const { el } = lines[i];
                for (const part of [el, el.element2D, el.hiddenCurve]) {
                    if (part?.needsRegularUpdate) held.push(part);
                }
            });
        }
        try {
            for (const part of held) part.needsRegularUpdate = false;
            board.update();
        } finally {
            for (const part of held) part.needsRegularUpdate = true;
        }
    }

    function rotate() {
        pending = null;
        if (!view) return;
        elevation = clamp(elevation, -Math.PI / 2, Math.PI / 2);
        const { az, el } = GL3D.toViewAngles({ azimuth, elevation });
        view.setView(az, el < 0 ? el + Math.PI * 2 : el);
    }

    function zoom(factor) {
        if (!board) return;
        magnification = clamp(magnification * factor, 0.6, 3);
        board.setBoundingBox(bounds(), false);
    }

    function reset() {
        if (!scene || !board) return;
        [azimuth, elevation] = scene.camera ?? defaultCamera;
        magnification = 1;
        board.setBoundingBox(bounds(), false);
        rotate();
    }

    on('keydown', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.target !== root) return;
        switch (event.key) {
            case 'ArrowLeft': azimuth += 0.12; break;
            case 'ArrowRight': azimuth -= 0.12; break;
            case 'ArrowUp': elevation += 0.1; break;
            case 'ArrowDown': elevation -= 0.1; break;
            case '+': case '=': zoom(1.15); break;
            case '-': zoom(1 / 1.15); break;
            case 'Home': reset(); break;
            default: return;
        }
        event.preventDefault();
        if (event.key.startsWith('Arrow')) rotate();
    });

    on('pointerdown', e => {
        // A second finger starts a pinch, which belongs to the browser.
        if (!e.isPrimary && drag) end({ pointerId: drag.id });
        if (!view || !e.isPrimary || e.button !== 0 || drag) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, azimuth, elevation };
        root.setPointerCapture(e.pointerId);
    });
    on('pointermove', e => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.active) {
            if (Math.hypot(dx, dy) < 5 || (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx))) return;
            drag.active = true;
            clearTimeout(depthTimer);
            view.glLayer().setMotion(true);
        }
        // toViewAngles uses π − azimuth, so dragging right decreases azimuth.
        azimuth = drag.azimuth - dx * 0.012;
        elevation = drag.elevation + dy * 0.01;
        pending ??= requestAnimationFrame(rotate);
    });
    function end(e) {
        if (drag?.id !== e.pointerId) return;
        if (drag.active) {
            cancelAnimationFrame(pending);
            view.glLayer().setMotion(false);
            rotate();
        }
        drag = null;
    }
    on('pointerup', end);
    on('pointercancel', end);
    on('lostpointercapture', end);

    function destroy() {
        if (disposed) return;
        disposed = true;
        observer.disconnect();
        events.abort();
        clearTimeout(depthTimer);
        cancelAnimationFrame(pending);
        if (board) {
            board.suspendUpdate();
            // Remove the three view sliders before freeBoard visits their
            // baselines, which a slider also removes as part of its teardown.
            for (const slider of [view.az_slide, view.el_slide, view.bank_slide]) board.removeObject(slider);
            JSXGraph.freeBoard(board);
            board = view = null;
        }
        host.remove();
    }

    return { draw, zoom, reset, destroy };
}
