import assert from 'node:assert/strict';
import test from 'node:test';
import lab, { amplitude, motion, peakFrequency } from '../../_jsx-3d/labs/springs.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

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

test('time and initial pull leave the response scene fixed while the mass and plot move', () => {
    const model = lab.create();
    const s = { ...defaults, predicted: true, t: 0 };
    const initial = model.frame(s);
    s.t = 1;
    const later = model.frame(s);
    assert.ok(later.scene === initial.scene, 'playback should reuse the response scene');
    assert.notEqual(later.graphic, initial.graphic);
    assert.notEqual(later.metrics[0][1], initial.metrics[0][1]);
    s.pull = -0.5;
    model.change(s, 'pull');
    const pulled = model.frame(s);
    assert.ok(pulled.scene === initial.scene);
    assert.equal(pulled.metrics[0][1], '-0.500 m');

    for (const [key, value] of [['omega', 1.4], ['b', 1], ['force', 2]]) {
        s[key] = value;
        const { scene } = model.frame(s);
        assert.deepEqual(scene.points[0].xyz, [s.omega, s.b, amplitude(s.force, s.omega, s.b)]);
        close(scene.surfaces[0].parents[0](1, 2), amplitude(s.force, 1, 2));
    }
    close(initial.scene.surfaces[0].parents[0](1, 2), amplitude(defaults.force, 1, 2));
    for (const mode of [{ predicted: false }, { b: 0 }, { force: 0 }]) {
        const at = t => model.frame({ ...s, ...mode, t }).scene.surfaces[0].key;
        assert.notEqual(at(0), at(1), 'the 3D spring mechanism must keep moving');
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

const released = { ...defaults, force: 0, t: 0, predicted: true };

test('both free frequencies can be recovered from labelled like peaks alone', () => {
    const model = lab.create();
    for (const [index, b, expected] of [[0, 0, '3.14'], [1, 2, '3.63']]) {
        const question = lab.practice[index];
        const s = { ...released, b };
        const { graphic, metrics } = model.frame(s);
        const times = Object.fromEntries(metrics)['Positive peaks'];
        assert.equal(times, '0.00 s and ' + expected + ' s');
        assert.ok(graphic.includes('>' + expected + ' s<'));
        assert.ok(graphic.includes('>0.00 s<'));
        const [first, second] = times.split(' and ').map(t => parseFloat(t));
        assert.equal(grade(question, String(2 * Math.PI / (second - first))), 'correct');
        assert.equal(grade(question, `2 * pi / (${second} - ${first})`), 'correct');
        assert.equal(grade(question, String(second - first)), 'wrong');
        assert.equal(grade(question, String(1 / (second - first))), 'wrong');
        assert.match(question.hint(String(second - first)), /period.*seconds/i);
        assert.match(question.hint(String(1 / (second - first))), /cycles per second/i);
        assert.doesNotMatch(JSON.stringify(metrics), /Free frequency|rad\/s/);
        assert.deepEqual({ ...defaults, ...question.preset, predicted: true }, s);
        assert.match(question.method, /2π/);
        assert.match(question.method, /peak/i);
    }
});

test('selecting either time label keeps the marker visible and the detail cursor synchronized', () => {
    const model = lab.create();
    const s = { ...released };
    for (const [x, y, expected] of [[130,80,3.63], [65,80,0], [228,255,3.63], [103,220,3]]) {
        model.interact(s, x, y);
        assert.equal(s.t, expected);
        if (s.t === 3.63) {
            const { graphic } = model.frame(s);
            assert.ok(graphic.includes('M' + (43 + 20 * 3.63) + ' 93v116'));
            assert.match(graphic, /M22[89]\.\d+ 240v46" stroke="#153044"/);
            const labelX = Number(graphic.match(/<text x="(\d+)" y="100" text-anchor="end">0\.6/)[1]);
            assert.ok(labelX + 8 < 43, 'vertical axis labels must clear the release diamond');
        }
    }
});

test('dragging near a marked peak snaps to the stated time despite identical rounded positions', () => {
    const model = lab.create();
    const s = { ...released };
    const position = () => Object.fromEntries(model.frame(s).metrics)['Position x'];
    for (const t of [3.52, 3.63, 3.75]) {
        s.t = t;
        assert.equal(position(), '0.016 m');
        model.interact(s, 43 + 20 * t, 150);
        assert.equal(s.t, 3.63);
    }
    assert.equal(grade(lab.practice[1], String(2 * Math.PI / 3.75)), 'wrong');
    model.interact(s, 43, 110);
    assert.equal(s.t, 0);
    model.interact(s, 143, 110);
    assert.equal(s.t, 5);
    s.force = 1;
    model.change(s, 'force');
    model.interact(s, 118, 150);
    assert.equal(s.t, 3.75);
});

test('magnified free trace exposes small signed peaks only when the motion actually oscillates', () => {
    const model = lab.create();
    for (const pull of [0.6, -0.6]) {
        for (const b of [0.5, 2, 3, 3.5]) {
            const s = { ...released, b, pull };
            const period = 2 * Math.PI / Math.sqrt(4 - b ** 2 / 4);
            s.t = Number(period.toFixed(2));
            const { graphic, metrics } = model.frame(s);
            const readings = Object.fromEntries(metrics);
            const kind = pull > 0 ? 'Positive peaks' : 'Negative troughs';
            assert.equal(readings[kind], '0.00 s and ' + period.toFixed(2) + ' s');
            const height = parseFloat(readings[pull > 0 ? 'Second peak' : 'Second trough']);
            const expected = 1000 * pull * Math.exp(-b * period / 2);
            close(height, expected, 0.0005 * Math.abs(expected));
            assert.match(graphic, /[Dd]etail/);
            assert.equal(Math.sign(parseFloat(readings['Position x'])), Math.sign(pull));
            assert.doesNotMatch(graphic, /NaN|Infinity/);
        }
    }
    for (const overrides of [{ b:4 }, { b:6 }, { pull:0 }, { force:1 }, { b:0, force:1 }]) {
        const { graphic, metrics } = model.frame({ ...released, ...overrides });
        assert.doesNotMatch(JSON.stringify(metrics), /peaks|troughs/);
        assert.doesNotMatch(graphic, /[Dd]etail|NaN|Infinity/);
    }
});

test('guided cases separate free motion, damping and an amplitude sweep without revealing peak frequency', () => {
    const model = lab.create();
    const steps = lab.lesson.steps;
    for (const [i, b, force] of [[0,0,0],[1,2,0],[2,2,1]]) {
        const s = { ...released, ...steps[i].preset };
        model.change(s, 'preset', released);
        assert.deepEqual([s.b, s.force, s.pull, s.t], [b, force, 0.6, 0]);
        assert.equal(Boolean(model.frame(s).scene.axes), i === 2);
    }
    for (const omega of [1, 1.38, 1.41, 1.42, 1.45, 1.5, 2]) {
        const s = { ...released, ...lab.practice[2].preset, omega };
        const { metrics, scene, caption } = model.frame(s);
        const readings = Object.fromEntries(metrics);
        assert.ok(!('Peak ω' in readings));
        assert.deepEqual(scene.axes, ['ω (rad/s)', 'b (N·s/m)', 'A (m)']);
        close(parseFloat(readings['Steady A']), amplitude(1, omega, 2), 0.0000005);
        assert.match(caption, /steady/i);
        assert.match(caption, /transient/i);
    }
    assert.equal(lab.practice[2].kind, 'Calculate');
    assert.match(lab.practice[2].method, /u = ω²/);
    assert.equal(grade(lab.practice[2], '1.41'), 'correct');
    assert.equal(grade(lab.practice[2], '1.42'), 'wrong');
    assert.equal(grade(lab.practice[2], '1.45'), 'wrong');
    assert.match(lab.practice[3].method, /ω²/);
});

test('paper transfer changes the stiffness and distinguishes the two damping thresholds', () => {
    const [peak, regimes] = lab.transfer;
    for (const question of lab.transfer) {
        assert.match(question.method, /on paper/i);
        assert.match(question.prompt, /6 N\/m/);
    }
    const m = 1, k = 6;
    const driven = b => Math.sqrt(Math.max(0, k/m - b*b/(2*m*m)));
    assert.equal(grade(peak, String(driven(3))), 'correct');
    assert.equal(grade(peak, '0'), 'wrong');
    assert.equal(grade(peak, '1.41'), 'wrong');
    assert.equal(driven(4), 0);
    assert.ok(4 ** 2 < 4 * m * k);
    assert.match(regimes.options[regimes.answer], /oscillat.*(zero|0 rad\/s)/i);
    assert.match(regimes.method, /2mk/);
    assert.match(regimes.method, /4mk/);
});

test('the prediction leaves the undamped reference frequency to measure', () => {
    assert.doesNotMatch(lab.prediction.options.join(' '), /2 rad\/s/);
    assert.match(lab.prediction.options.join(' '), /natural frequency/);
});
