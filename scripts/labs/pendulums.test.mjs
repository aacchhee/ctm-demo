import test from 'node:test';
import assert from 'node:assert/strict';
import lab, { trajectory } from '../../_jsx-3d/labs/pendulums.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function energy({ state: [a, b, u, v] }) {
    const kinetic = u * u + v * v / 2 + u * v * Math.cos(a - b);
    return kinetic + 9.81 * (3 - 2 * Math.cos(a) - Math.cos(b));
}

test('downward rest is stationary and tiny releases follow both normal modes', () => {
    for (const { tip } of trajectory(0, 0)) {
        assert.deepEqual(tip.slice(0, 2), [0, -2]);
    }
    for (const ratio of [Math.SQRT2, -Math.SQRT2]) {
        const frequency = Math.sqrt(9.81 * (2 - ratio));
        for (const { state, tip } of trajectory(0.001, ratio * 0.001)) {
            const predicted = Math.PI / 180000 * Math.cos(frequency * tip[2]);
            assert.ok(Math.abs(state[0] - predicted) < 2e-12);
            assert.ok(Math.abs(state[1] - ratio * predicted) < 2e-12);
        }
    }
});

// Independent DOP853 integration of the explicit double-pendulum equations,
// with a maximum step of 0.01 s and relative tolerance 5e-14.
for (const [upper, referenceA, referenceB, distance] of [
    [5, [0.20486118, -1.98947926], [0.20587078, -1.98937581], 0.001014880877],
    [120, [0.18972406, 0.15532497], [0.02357820, 0.01912400], 0.214837500878]
]) {
    test(upper + '° release preserves energy and agrees with the half-step and independent runs', () => {
        const tracks = [10, 10.1].map(lower => {
            const full = trajectory(upper, lower);
            const half = trajectory(upper, lower, 20);
            assert.equal(full.length, 501);
            full.forEach((p, i) => {
                assert.equal(p.tip[2], i / 100);
                assert.ok(Math.abs(gap(p.joint, [0, 0]) - 1) < 1e-14);
                assert.ok(Math.abs(gap(p.joint, p.tip) - 1) < 1e-14);
                assert.ok(Math.abs(energy(p) - energy(full[0])) < 2e-8);
                assert.ok(gap(p.tip, half[i].tip) < 1e-8);
            });
            return full;
        });
        const [a, b] = tracks;
        assert.ok(Math.abs(gap(a[0].tip, b[0].tip) - 2 * Math.sin(Math.PI / 3600)) < 1e-14);
        const tipA = a.at(-1).tip, tipB = b.at(-1).tip;
        assert.ok(gap(tipA, referenceA) < 2e-8);
        assert.ok(gap(tipB, referenceB) < 2e-8);
        assert.ok(Math.abs(gap(tipA, tipB) - distance) < 1e-8);
    });
}

test('replay, slice and both plots stay synchronized across angle changes and scrubs', () => {
    const instance = lab.create();
    const s = { t: 0, upper: 5, lower: 10.1, predicted: false };
    const prediction = instance.frame(s);
    assert.doesNotMatch(prediction.graphic, /polyline/);
    assert.ok(prediction.scene.lines.every(line => line.points.length < 10));
    s.predicted = true;
    instance.interact(s, 346, 210);
    assert.equal(s.t, 5);
    const end = instance.frame(s);
    assert.deepEqual(end.metrics.slice(2).map(row => row[1]), ['1.015 mm', '21.48 cm']);
    assert.equal(end.scene.surfaces[0].parents[0](), 5);
    assert.equal(end.graphic.match(/polyline/g).length, 2);
    s.upper = 120;
    instance.change(s, 'upper');
    assert.equal(s.t, 0);
    s.t = 3.14159;
    const middle = instance.frame(s);
    assert.ok(middle.scene.points.every(p => p.xyz[2] === s.t));
    assert.equal(middle.scene.surfaces[0].parents[0](), s.t);
    s.t = 5;
    assert.deepEqual(instance.frame(s).metrics.slice(2), end.metrics.slice(2).reverse());
    s.t = 3.14159;
    assert.equal(instance.frame(s).graphic, middle.graphic);
    s.lower = 10;
    instance.change(s, 'lower');
    assert.equal(s.t, 0);
    s.t = 5;
    assert.deepEqual(instance.frame(s).metrics.slice(2).map(row => row[1]), ['0.000 mm', '0.000 mm']);
});

test('practice and transfer keys match the chord, trace and supplied tip positions', () => {
    const [chord, interval] = lab.practice;
    assert.equal(grade(chord, String(2000 * Math.sin(Math.PI / 3600))), 'correct');
    assert.equal(grade(chord, String(2000 * Math.sin(0.05))), 'wrong');
    const a = trajectory(120, 10), b = trajectory(120, 10.1);
    const d = i => gap(a[i].tip, b[i].tip);
    const declines = [[150, 200], [250, 300], [300, 350]].map(([i, j]) => d(i) > d(j));
    assert.deepEqual(declines, interval.options.map((_, i) => i === interval.answer));
    const cm = 100 * gap([0.189724, 0.155325], [0.023578, 0.019124]);
    assert.equal(grade(lab.transfer[0], String(cm)), 'correct');
    assert.equal(grade(lab.transfer[0], '21.48'), 'correct');
    assert.equal(grade(lab.transfer[0], String(cm / 100)), 'wrong');
});
