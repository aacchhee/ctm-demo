import { test } from 'node:test';
import assert from 'node:assert/strict';
import scan, { area, scanLayers, sliceRadius } from '../../_jsx-3d/labs/scan.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

function near(actual, expected) {
    assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' ≠ ' + expected);
}

const defaults = Object.fromEntries(scan.controls.map(c => [c.key, c.value]));
function load(preset) {
    const model = scan.create();
    const s = { ...defaults, predicted: true, ...preset };
    model.change(s, 'preset', { ...defaults, predicted: true, t: 0 });
    return model.frame(s);
}

test('the worked scan runs from the equator to the top with signed heights and an estimated mass', () => {
    assert.match(scan.clock.label, /d = z \+ R/);
    const { steps, bridge } = scan.lesson;
    assert.deepEqual(steps.map(step => step.preset.t), [1.5, 2.5, 3]);
    for (const [i, step] of steps.entries()) {
        const frame = load(step.preset);
        const metrics = Object.fromEntries(frame.metrics);
        assert.equal(metrics['Height z'], ['0.00 cm', '1.00 cm', '1.50 cm'][i]);
        assert.equal(metrics['Slice area'], ['7.07 cm²', '3.93 cm²', '0.00 cm²'][i]);
        if (i < 2) assert.ok(metrics['Est. mass scanned']);
        else assert.equal(metrics['Estimated total mass'], '28.37 g');
    }
    assert.match(bridge, /r² = R² − z²/);
    assert.match(bridge, /R²z − z³\/3/);
    assert.match(steps[2].record, /estimate.*integral/i);
});

test('the revealed radius triangle uses the same sphere, slice and height as the chart', () => {
    const { scene } = load({ sample: 'A', display: 'solid', radius: 1.5, t: 2.5 });
    const triangle = scene.lines.find(line => line.points.length === 4 && line.points[0][2] === 0);
    assert.ok(triangle);
    const [centre, foot, rim, back] = triangle.points;
    assert.deepEqual(centre, [0, 0, 0]);
    assert.deepEqual(back, centre);
    assert.deepEqual(foot, [0, 0, 1]);
    assert.equal(rim[2], foot[2]);
    near(Math.hypot(rim[0], rim[1]), Math.sqrt(1.25));
    near(Math.hypot(...rim), 1.5);
    // At the initial camera angle the legs also appear perpendicular on screen.
    const [azimuth] = scene.camera;
    near(rim[0] * Math.sin(azimuth) - rim[1] * Math.cos(azimuth), 0);
});

test('one midpoint ring and bar share a highlight and teach layer width, area and volume', () => {
    const initial = load({ t: 0 });
    assert.doesNotMatch(initial.note, /layer 4/i);
    for (const sample of ['A', 'B', 'C']) {
        for (const d of [1.5, 3]) {
            const { scene, graphic, note } = load({ sample, radius: 1.5, t: d });
            const { layers, dz } = scanLayers(sample, 1.5, d, 1);
            const layer = layers[3];
            const ring = scene.lines.find(line => line.points.length === 49 && line.points[0][2] === layer.z);
            assert.ok(ring);
            near(Math.PI * ring.points[0][0] ** 2, layer.area);
            assert.ok(graphic.includes('stroke="' + ring.color + '"'));
            assert.match(note, /layer 4/i);
            assert.ok(note.includes(layer.area.toFixed(2) + ' cm²'));
            assert.ok(note.includes(String(dz) + ' cm'));
            assert.ok(note.includes((layer.area * dz).toFixed(3) + ' cm³'));
        }
    }
    assert.doesNotMatch(load({ radius: 2, t: 3.99 }).caption, /100%|whole solid/);
});

test('all three specimens have the stated radius profiles and finite support', () => {
    for (const sample of ['A', 'B', 'C']) {
        for (const z of [-2.01, 2.01]) assert.equal(area(sample, 2, z), 0);
    }
    for (let i = -20; i <= 20; i++) {
        const z = i / 10;
        near(area('A', 2, z), Math.PI * (4 - z * z));
        near(area('B', 2, z), 4 * Math.PI);
        near(sliceRadius('C', 2, z), 1 - z / 2);
    }
});

test('the prediction gives only the three measured slices', () => {
    const frame = scan.create().frame({ predicted: false, t: 0 });
    assert.deepEqual(frame.metrics, []);
    assert.doesNotMatch(frame.caption + frame.graphic, /sphere|cylinder|cone/i);
    for (const z of [-1, 0, 1]) assert.ok(frame.graphic.includes('z = ' + z + ' cm'));
    assert.equal(frame.scene.surfaces.length, 2);
});

test('the twelve midpoint layers give the expected quadratic integration error', () => {
    for (const r of [1, 2.5, 4]) {
        const m = Math.PI * r ** 3 * 1.5;
        const sphere = scanLayers('A', r, 2 * r, 1.5);
        const cylinder = scanLayers('B', r, 2 * r, 1.5);
        const cone = scanLayers('C', r, 2 * r, 1.5);
        const n = sphere.layers.length;
        assert.equal(n, 12);
        near(sphere.mass, 4 * m / 3 * (1 + 1 / (2 * n ** 2)));
        near(cylinder.mass, 2 * m);
        near(cone.mass, 2 * m / 3 * (1 - 1 / (4 * n ** 2)));
        near(scanLayers('B', r, 0, 1.5).mass, 0);
        near(scanLayers('B', r, r, 1.5).mass, m);
    }
});

test('slicing the displayed solid gives exactly the radius used by the graph', () => {
    const model = scan.create();
    for (const sample of ['A', 'B', 'C']) {
        const state = { sample, radius: 2, density: 1, display: 'solid', t: 2, predicted: true };
        const { scene } = model.frame(state);
        const [x, y, z, , [lo, hi]] = scene.surfaces[0].parents;
        for (let i = 0; i <= 16; i++) {
            const v = lo + i * (hi - lo) / 16;
            near(Math.hypot(x(1, v), y(1, v)), sliceRadius(sample, 2, z(1, v)));
        }
        const hidden = model.frame({ ...state, display: 'scan' });
        assert.doesNotMatch(hidden.caption, /sphere|cylinder|cone/i);
        assert.equal(hidden.scene.surfaces.length, 2);
    }
});

test('dragging the area graph and changing controls update one scan', () => {
    const model = scan.create();
    const s = { sample: 'A', radius: 2, density: 1, display: 'solid', t: 0 };
    model.interact(s, 249, 87);
    assert.equal(s.t, 2);
    model.interact(s, 20, 87);
    assert.equal(s.t, 2);
    const previous = { ...s };
    s.radius = 3;
    model.change(s, 'radius', previous);
    assert.equal(s.t, 3);
    model.interact(s, 343, 160);
    assert.equal(s.t, scan.clock.max(s));
    s.sample = 'B';
    model.change(s, 'sample', previous);
    assert.equal(s.t, 0);
    assert.equal(s.display, 'scan');
});

test('the solid is identified from measured radii without giving the readings away', () => {
    const q = scan.practice[0];
    const readings = [0, 2, 4].map(t => {
        const frame = load({ ...q.preset, t });
        assert.doesNotMatch(frame.caption, /cone/i);
        return parseFloat(Object.fromEntries(frame.metrics)['Slice radius']);
    });
    assert.deepEqual(readings, [2, 1, 0]);
    assert.match(q.options[q.answer], /cone.*radius/i);
    assert.equal(q.options.filter(option => /cone/i.test(option)).length, 2);
    assert.doesNotMatch(q.prompt, /2, 1 and 0/);
});

test('the area change is attainable from geometry, displayed radii, or the two chart readings', () => {
    const q = scan.practice[1];
    const readings = t => Object.fromEntries(load({ ...q.preset, t }).metrics);
    const mid = readings(2), upper = readings(3);
    const areaChange = parseFloat(mid['Slice area']) - parseFloat(upper['Slice area']);
    const r = parseFloat(upper['Slice radius']);
    assert.equal(upper['Height z'], '1.00 cm');
    assert.equal(grade(q, String(areaChange)), 'correct');
    assert.equal(grade(q, String(Math.PI * (4 - r * r))), 'correct');
    assert.equal(grade(q, 'π'), 'correct');
    assert.equal(grade(q, '3π'), 'wrong');
});

test('the full scan is compared with the integral and the nearest hundredth is unambiguous', () => {
    const q = scan.practice[2];
    const estimate = Object.fromEntries(load(q.preset).metrics)['Estimated total mass'];
    assert.equal(estimate, '50.44 g');
    assert.match(q.method, /estimate/i);
    assert.match(q.method, /z³\/3/);
    assert.equal(grade(q, '16*pi'), 'correct');
    assert.equal(grade(q, '50.27'), 'correct');
    assert.equal(grade(q, '50.26'), 'wrong');
    assert.equal(grade(q, String(parseFloat(estimate))), 'wrong');
    assert.equal(grade(q, String(scanLayers('A', 2, 4, 1.5).mass)), 'wrong');
    assert.match(q.hint('50.44'), /midpoint/i);
    assert.match(q.explanation, /0\.17 g/);
});

test('transfer requires a scale factor beyond the controls and both area and mass ratios', () => {
    const [scale, cone] = scan.transfer;
    assert.match(scale.method, /on paper/i);
    assert.match(scale.prompt, /6 cm/);
    assert.equal(grade(scale, '27/8'), 'correct');
    assert.equal(grade(scale, '(3/2)^3'), 'correct');
    assert.equal(grade(scale, '9/4'), 'wrong');
    assert.equal(grade(scale, '113.49/33.63'), 'wrong');
    assert.doesNotMatch(cone.prompt, /one third|1\/3/);
    assert.match(cone.options[cone.answer], /1\/4.*1\/3/);
    assert.ok(cone.options.filter(opt => opt.includes('1/3')).length > 1);
});
