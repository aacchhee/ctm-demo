// Live figures of walkthrough.qmd. A classic script: it runs after the core and GL3D.
(() => {
    'use strict';
    const { JSXGraph, GL3D } = window.JXG;
    const $ = id => document.getElementById(id);
    const { sin, cos, PI } = Math;
    const plain = {
        axis: false, showNavigation: false, showCopyright: false, keepAspectRatio: true,
        pan: { enabled: false }, zoom: { enabled: false }
    };
    const hiddenSliders = { az: { slider: { visible: false } }, el: { slider: { visible: false } } };

    function saddle() {
        const board = JSXGraph.initBoard('wt-saddle', { ...plain, title: 'Saddle with a point P and a slider h', boundingbox: [-1.7, 1.55, 1.7, -1.85] });
        const h = board.create('slider', [[-1.1, -1.6], [0.7, -1.6], [-0.35, -0.1, 0.35]], {
            name: 'h', size: 7, tabindex: 0, fillColor: '#087470', strokeColor: '#fff', label: { fontSize: 16 },
            baseline: { strokeWidth: 4, strokeColor: '#c4d9d9' }, highline: { strokeWidth: 4, strokeColor: '#087470' }
        });
        const view = GL3D.createSurfaceView(board, { boxAspect: [1, 1, 0.92], navigation: 'view3d', trackball: true });
        const f = (x, y) => 0.6 * (x * x - y * y) + h.Value();
        const s = view.create('glsurface3d', [f, [-1, 1], [-1, 1]], {
            resolution: 64, dataKey: () => h.Value(), colorRange: [-0.78, 0.56]
        });
        const P = view.create('point3d', [0.4, -0.3, f(0.4, -0.3), s], {
            name: 'P', size: 7, tabindex: 0, gradient: null, strokeWidth: 2, fillColor: '#d64118', strokeColor: 'white',
            label: { fontSize: 18, offset: [9, 14] }
        });
        GL3D.occlude(P, { opacity: 0.4 });
        view.create('polyline3d', [[[-1, 0, 0], [1, 0, 0]]], {
            strokeWidth: 4, strokeColor: '#102d42', occlusion: { dash: [6, 4], opacity: 0.65 }
        });
        h.rendNode.setAttribute('aria-label', 'Height of the saddle');
        P.element2D.rendNode.setAttribute('aria-label', 'Point P');
    }

    // Turn two boards together.
    function link(a, b) {
        let busy = false;
        const follow = (from, to) => from.board.on('update', () => {
            if (busy) return;
            busy = true;
            to.setView(from.az_slide.Value(), from.el_slide.Value());
            busy = false;
        });
        follow(a, b);
        follow(b, a);
    }

    function crossing() {
        // [height, colour, the same colour as hue, saturation and lightness]
        const planes = [
            [(x, y) => 0.45 * (x - 0.35 * y - 0.07), '#c9542b', [16, 65, 48]],
            [(x, y) => -0.45 * (x - 0.35 * y - 0.07), '#2dcdc4', [177, 64, 49]]
        ];
        const side = [-1, 1], steps = 20;
        const views = [['wt-cross-svg', 'SVG'], ['wt-cross-gl', 'WebGL']].map(([id, name]) => {
            const board = JSXGraph.initBoard(id, { ...plain, title: 'Two crossing planes, drawn with ' + name, boundingbox: [-1.65, 1.65, 1.65, -1.65] });
            return GL3D.createSurfaceView(board, { navigation: 'view3d' });
        });
        for (const [f, color, [hue, saturation, light]] of planes) {
            views[0].create('functiongraph3d', [f, side, side], {
                type: 'shader', tiling: 'rectangle', stepsU: steps, stepsV: steps,
                polyhedron: { fillOpacity: 1, strokeWidth: 0.4, strokeColor: '#23424c',
                    shader: { enabled: true, hue, saturation, minLightness: light, maxLightness: light } }
            });
            views[1].create('glsurface3d', [f, side, side], {
                resolution: steps, colorMap: color, wire: { visible: true, lines: steps, strength: 0.36 }
            });
        }
        for (const v of views) v.setView(1.1, 1.0);
        link(...views);
    }

    const shapes = {
        waves(view, look) {
            const wave = (a, b) => (x, y) => 0.45 * sin(3 * (a * x + b * y));
            view.create('glsurface3d', [wave(1, 0.4), [-1, 1], [-1, 1]], { ...look, colorMap: '#0b8f83' });
            view.create('glsurface3d', [wave(-0.4, 1), [-1, 1], [-1, 1]], { ...look, colorMap: '#e4572e' });
        },
        ball(view, look) {
            const side = [-1, 1], zero = () => 0, first = u => u, second = (u, v) => v;
            view.create('glsurface3d', [
                (u, v) => 0.75 * sin(v) * cos(u), (u, v) => 0.75 * sin(v) * sin(u), (u, v) => 0.75 * cos(v), [0, 2 * PI], [0, PI]
            ], { ...look, colorMap: '#f2a93b' });
            view.create('glsurface3d', [first, second, zero, side, side], { ...look, colorMap: '#0b8f83' });
            view.create('glsurface3d', [first, zero, second, side, side], { ...look, colorMap: '#e4572e' });
            view.create('glsurface3d', [zero, first, second, side, side], { ...look, colorMap: '#3567b0' });
        },
        tube(view, look) {
            view.create('glsurface3d', [(x, y) => 0.8 * (x * x - y * y), [-1, 1], [-1, 1]], { ...look, colorMap: '#0b8f83' });
            view.create('glsurface3d', [
                u => 0.55 * cos(u), u => 0.55 * sin(u), (u, v) => v, [0, 2 * PI], [-0.9, 0.9]
            ], { ...look, colorMap: '#e4572e' });
        },
        klein(view, look) {
            const r = (u, v) => 0.4 + 0.2 * (cos(u / 2) * sin(v) - sin(u / 2) * sin(2 * v));
            view.create('glsurface3d', [
                (u, v) => 1.6 * r(u, v) * cos(u), (u, v) => 1.6 * r(u, v) * sin(u),
                (u, v) => 0.4 * (sin(u / 2) * sin(v) + cos(u / 2) * sin(2 * v)), [0, 2 * PI], [0, 2 * PI]
            ], { ...look, resolution: [96, 64], colorMap: '#8a5fb5' });
        }
    };
    let glass;
    const opacity = () => Number($('wt-alpha').value);
    function showShapes() {
        const angles = glass && [glass.az_slide, glass.el_slide, glass.bank_slide].map(slider => slider.Value());
        if (glass) JSXGraph.freeBoard(glass.board);
        const board = JSXGraph.initBoard('wt-glass', { ...plain, title: 'Translucent surfaces', boundingbox: [-1.55, 1.55, 1.55, -1.55] });
        glass = GL3D.createSurfaceView(board, { navigation: 'view3d', trackball: true });
        shapes[$('wt-shape').value](glass, { fillOpacity: opacity(), wire: { visible: false } });
        if (angles) {
            glass.setView(angles[0], angles[1]);
            glass.bank_slide.setValue(angles[2]);
            board.update();
        }
    }

    function proportions() {
        const views = [['wt-box-today', {}], ['wt-box-aspect', { boxAspect: [1, 1, 0.8] }]].map(([id, extra]) => {
            const board = JSXGraph.initBoard(id, { ...plain, title: extra.boxAspect ? 'The same paraboloid with box proportions' : 'Paraboloid that leaves the board', boundingbox: [-8, 8, 8, -8] });
            const view = board.create('view3d', [[-5, -5], [9, 9], [[-5, 5], [-5, 5], [0, 50]]], { ...hiddenSliders, ...extra });
            view.create('functiongraph3d', [(x, y) => x * x + y * y, [-5, 5], [-5, 5]], {
                stepsU: 30, stepsV: 30, strokeColor: '#0b746d', strokeWidth: 0.7
            });
            return view;
        });
        link(...views);
    }

    const test = document.createElement('canvas');
    const gl = test.getContext('webgl2') || test.getContext('webgl');
    $('wt-no-webgl').hidden = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();

    saddle();
    crossing();
    showShapes();
    proportions();
    $('wt-shape').onchange = showShapes;
    $('wt-alpha').oninput = () => {
        for (const el of Object.values(glass.objects)) {
            if (el.elType === 'glsurface3d') el.setAttribute({ fillOpacity: opacity() });
        }
    };
    document.body.dataset.walkthrough = 'ready';
})();
