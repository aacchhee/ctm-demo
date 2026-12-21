import assert from 'node:assert/strict';
import test from 'node:test';
import lab, { amplitude, motion, peakFrequency } from '../../_jsx-3d/labs/springs.js';

const defaults = Object.fromEntries(lab.controls.map(({ key, value }) => [key, value]));
const close = (actual, expected, tolerance = 1e-10) =>
    assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);

test('spring releases from rest and satisfies the equation through all damping regimes', () => {
    const h = 1e-4;
    for (const b of [0, 0.5, 2, 3, 4, 6]) {
        for (const force of [0, 1.5]) {
            for (const omega of [0, 1.99, 2, 2.01, 4]) {
                const { x } = motion({ b, force, omega, pull: -0.6 });
                close(x(0), -0.6);
                close((x(h) - x(-h)) / (2 * h), 0, 5e-8);
                for (const t of [0.5, 3, 10]) {
                    const v = (x(t + h) - x(t - h)) / (2 * h);
                    const a = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h);
                    close(a + b * v + 4 * x(t), force * Math.cos(omega * t), 3e-5);
                }
            }
        }
    }
});

test('free, critically damped and resonant limits have the expected time dependence', () => {
    const free = motion({ ...defaults, force: 0, pull: 1, b: 0 });
    const critical = motion({ ...defaults, force: 0, pull: 1, b: 4 });
    const resonant = motion({ ...defaults, b: 0, force: 2, pull: 0 });
    for (const t of [0, Math.PI / 4, Math.PI * 9 / 4, 15]) {
        close(free.x(t), Math.cos(2 * t));
        close(critical.x(t), (1 + 2 * t) * Math.exp(-2 * t));
        close(resonant.x(t), t * Math.sin(2 * t) / 2);
    }
    assert.equal(free.steady, undefined);
    assert.equal(critical.steady, undefined);
    assert.equal(resonant.steady, undefined);
});

test('long-time amplitude and response surface agree for all damping regimes with a drive', () => {
    for (const b of [0.5, 2, 3, 4, 6]) {
        for (const omega of [0, Math.SQRT2, 2, 3.5]) {
            const s = { ...defaults, b, force: 1.5, omega };
            const solution = motion(s);
            const quarter = omega === 0 ? 0 : Math.PI / (2 * omega);
            const observed = Math.hypot(solution.x(120), quarter ? solution.x(120 + quarter) : 0);
            close(observed, amplitude(s.force, omega, b));
            close(solution.x(2), solution.transient(2) + solution.steady(2));
            const { scene } = lab.create().frame({ ...s, predicted: true, t: 2 });
            const [height] = scene.surfaces[0].parents;
            close(height(omega, b), observed);
            close(scene.points[0].xyz[2], observed);
        }
    }
});

test('displacement peak vanishes at the correct threshold before critical damping', () => {
    close(peakFrequency(2), Math.SQRT2);
    close(peakFrequency(Math.sqrt(8)), 0);
    close(peakFrequency(3), 0);
    for (const b of [0.5, 2, 3, 4, 6]) {
        const maximum = amplitude(1, peakFrequency(b), b);
        for (let i = 0; i <= 400; i++) assert.ok(amplitude(1, i / 100, b) <= maximum + 1e-12);
    }
    const free = motion({ ...defaults, b: 3, force: 0 });
    assert.ok(free.x(0) * free.x(Math.PI / Math.sqrt(1.75)) < 0);
});

test('changed settings restart from rest and free or undamped cases omit the response surface', () => {
    const experiment = lab.create();
    const s = { ...defaults, predicted: false, t: 0 };
    const preview = experiment.frame(s);
    assert.ok(!preview.metrics.some(([label]) => label === 'Peak ω'));
    s.predicted = true;
    const initial = experiment.frame(s);
    assert.match(initial.scene.surfaces[0].key, /^response-/);
    s.t = 6;
    experiment.change(s, 't');
    assert.equal(s.t, 6);
    for (const [force, b] of [[1, 0], [0, 0], [0, 4]]) {
        Object.assign(s, { force, b });
        experiment.change(s, 'b');
        assert.equal(s.t, 0);
        const frame = experiment.frame(s);
        assert.match(frame.scene.surfaces[0].key, /^mass-/);
        assert.doesNotMatch(frame.graphic, /NaN|Infinity|Steady|Transient/);
    }
    Object.assign(s, defaults);
    assert.equal(experiment.frame(s).graphic, initial.graphic);
});
