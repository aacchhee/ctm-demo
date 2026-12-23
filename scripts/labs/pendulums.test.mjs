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

test('changing only rod B reuses the reference trajectory and keeps the comparison run warm', () => {
    const model = lab.create();
    const paths = (upper, lower) => model.frame({ upper, lower, t: 1, predicted: true })
        .scene.lines.slice(2, 4).map(line => line.points);
    const [a, b] = paths(5, 10.1);
    const [sameA, nextB] = paths(5, 10.2);
    assert.ok(a === sameA, 'the fixed 10° trajectory should survive a change in B');
    assert.notDeepEqual(b[0], nextB[0]);
    const [other] = paths(120, 10.2);
    assert.notDeepEqual(a[0], other[0]);
    for (const upper of [6, 7, 8, 9]) paths(upper, 10.2);
    assert.ok(paths(120, 10.2)[0] === other, 'each upper-angle frame also displays the 120° comparison');
});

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

const release = { predicted: true, upper: 5, lower: 10.1, t: 0 };
const coordinates = text => text.slice(1, text.indexOf(')')).split(', ').map(Number);

test('visible coordinates recover the initial chord and both final gaps at the stated precision', () => {
    const model = lab.create();
    for (const upper of [5, 120]) {
        for (const t of [0, 5]) {
            const {metrics} = model.frame({ ...release, upper, t });
            const [a, b] = metrics.slice(0, 2).map(([, value]) => coordinates(value));
            const mm = 1000 * gap(a, b);
            if (t === 0) assert.ok(Math.abs(mm - 2000 * Math.sin(Math.PI / 3600)) < 0.005);
            const [value, unit] = metrics[2][1].split(' ');
            assert.ok(Math.abs(mm - Number(value) * (unit === 'cm' ? 10 : 1)) < (unit === 'cm' ? 0.05 : 0.002));
        }
    }
});

test('active angle labels follow the 3D trails, views and positions while run colours stay fixed', () => {
    const model = lab.create();
    const colors = new Map();
    for (const upper of [5, 120]) {
        const {graphic, scene, metrics, caption} = model.frame({ ...release, upper, t: 5 });
        assert.equal(scene.points[0].label, upper + '° start');
        assert.match(graphic, new RegExp('Active ' + upper + '°'));
        assert.match(graphic, new RegExp('Other ' + (upper === 5 ? 120 : 5) + '°'));
        assert.match(caption, new RegExp('3D.*' + upper + '°'));
        for (const [name] of metrics.slice(0, 2)) assert.ok(name.includes(upper + '°'));
        for (const [i, [, color]] of [...graphic.matchAll(/<polyline [^>]*stroke="([^"]+)"/g)].entries()) {
            const name = metrics[i + 2][0];
            if (colors.has(name)) assert.equal(color, colors.get(name));
            colors.set(name, color);
        }
    }
    assert.equal(new Set(colors.values()).size, 2);
    assert.match(lab.lesson.read, /solid.*dashed/i);
});

test('guided settings reproduce the synchronized readings and a change of angle restarts the clock', () => {
    const model = lab.create();
    const [start, finish, compare] = lab.lesson.steps;
    for (const [step, t, upper] of [[start, 0, 5], [finish, 5, 5], [compare, 4, 120]]) {
        const s = { ...release, ...step.preset };
        model.change(s, 'preset', release);
        assert.deepEqual(s, { ...release, t, upper });
        assert.equal(model.frame(s).scene.surfaces[0].parents[0](), t);
    }
    const s = { ...release, ...compare.preset };
    const gaps = () => model.frame(s).metrics.slice(2).map(([,value]) => value);
    assert.deepEqual(gaps(), ['2.05 cm', '1.583 mm']);
    s.t = 4.5;
    assert.deepEqual(gaps(), ['7.89 cm', '0.187 mm']);
    s.lower = 10;
    model.change(s, 'lower');
    assert.equal(s.t, 0);
    assert.deepEqual(gaps(), ['0.000 mm', '0.000 mm']);
    assert.doesNotMatch(lab.prediction.result, /crosses/);
});

test('practice uses a fresh chord, endpoint evidence and the lever arm at release', () => {
    const [chord, interval, torque] = lab.practice;
    assert.match(chord.method, /on paper/i);
    assert.match(chord.prompt, /0\.15°/);
    assert.equal(grade(chord, String(2000 * Math.sin(Math.PI / 2400))), 'correct');
    assert.equal(grade(chord, '2000 * sin(0.15 * pi / 360)'), 'correct');
    for (const other of ['1.745', '0.002618', '149.86']) assert.equal(grade(chord, other), 'wrong');
    assert.equal(interval.preset.upper, 120);
    assert.match(interval.method, /cm/);
    const a = trajectory(120, 10), b = trajectory(120, 10.1);
    const d = i => gap(a[i].tip, b[i].tip);
    const declines = [[150, 200], [250, 300], [300, 350]].map(([i, j]) => d(i) > d(j));
    assert.deepEqual(declines, interval.options.map((_, i) => i === interval.answer));
    assert.match(torque.method, /horizontal/);
    assert.match(torque.options[torque.answer], /torque/);
});

test('the paper case supplies both tip positions from an independent half-degree release', () => {
    const [distance, length] = lab.transfer;
    for (const item of lab.transfer) assert.match(item.method, /on paper/i);
    assert.match(distance.prompt, /119\.5°/);
    const [a,b] = [10,10.1].map(lower => trajectory(119.5, lower, 20).at(-1).tip);
    for (const p of [a, b]) for (const v of p.slice(0, 2)) {
        assert.ok(distance.prompt.replaceAll('−','-').includes(v.toFixed(6)));
    }
    const cm = 100 * gap(a, b);
    assert.equal(grade(distance, String(cm)), 'correct');
    assert.equal(grade(distance, '13.35'), 'correct');
    assert.equal(grade(distance, '100 * sqrt((0.027649 - (-0.082921))^2 + (0.021783 - (-0.052989))^2)'), 'correct');
    for (const other of ['21.48', String(cm / 100), '11.06']) assert.equal(grade(distance, other), 'wrong');
    assert.match(length.method, /sin/);
    assert.match(length.options[length.answer], /starting gap doubles/i);
});

test('a moving flat time slice uses a small grid and keeps the original wire density', () => {
    const model = lab.create();
    for (const t of [0, 0.71, 5]) {
        const frame = model.frame({ upper: 120, lower: 10.1, predicted: true, t });
        const [{ parents: [height, u, v], attrs }] = frame.scene.surfaces;
        assert.deepEqual([u, v], [[-2, 2], [-2, 2]]);
        assert.ok(attrs.resolution <= 2);
        assert.equal(attrs.wire.lines, 4);
        for (const x of [-2, -0.13, 2]) for (const y of [-2, 0.19, 2]) {
            assert.equal(height(x, y), t);
        }
    }
});
