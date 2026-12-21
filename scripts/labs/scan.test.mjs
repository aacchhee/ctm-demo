import { test } from 'node:test';
import assert from 'node:assert/strict';
import scan, { area, scanLayers, sliceRadius } from '../../_jsx-3d/labs/scan.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

function near(actual, expected) {
    assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' ≠ ' + expected);
}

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

test('scored questions use exact volumes independently of the midpoint estimate', () => {
    assert.equal(grade(scan.practice[1], '3π'), 'correct');
    assert.equal(grade(scan.practice[2], '16*pi'), 'correct');
    assert.equal(grade(scan.practice[2], String(scanLayers('A', 2, 4, 1.5).mass)), 'wrong');
    assert.equal(grade(scan.transfer[0], '27/8'), 'correct');
    assert.equal(grade(scan.transfer[0], '9/4'), 'wrong');
});
