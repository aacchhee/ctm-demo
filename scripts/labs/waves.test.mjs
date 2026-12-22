import assert from 'node:assert/strict';
import test from 'node:test';
import lab, { tank, nodalLines } from '../../_jsx-3d/labs/waves.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

const defaults = Object.fromEntries(lab.controls.map(({ key, value }) => [key, value]));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} ≠ ${expected}`);

test('initial buoy matches the half-wavelength prediction without revealing its full cycle', () => {
    const labModel = lab.create();
    const s = { ...defaults, t: 0, predicted: false };
    const probe = tank(s).probe(s.x, s.y);
    close(probe.left - probe.right, s.wavelength / 2);
    const preview = labModel.frame(s);
    assert.doesNotMatch(preview.caption + preview.graphic, /stays at zero|Sum|Nodes|Height at P/);
    assert.deepEqual(preview.scene.lines[0].points, []);
    s.predicted = true;
    const experiment = labModel.frame(s);
    assert.doesNotMatch(experiment.caption + experiment.note, /stays at zero|P is a node/);
    assert.match(experiment.graphic, /Height at P/);
    assert.deepEqual(preview.scene.points, experiment.scene.points);
});

test('moving the buoy reuses the nodal lines and each control refreshes exactly the affected curves', () => {
    const model = lab.create();
    const s = { ...defaults, t: 0, predicted: true };
    const nodes = model.frame(s).scene.lines[0].points;
    for (const change of [
        { t: 0.23 }, { x: 0.505 }, { y: -2.11 }, { a: -1.5 }, { b: 0.5 },
        { wavelength: 5 }, { phase: 'reverse' }, { predicted: false }, { predicted: true }
    ]) {
        Object.assign(s, change);
        const actual = model.frame(s);
        const fresh = lab.create().frame(s);
        if ('t' in change || 'x' in change || 'y' in change) {
            assert.ok(actual.scene.lines[0].points === nodes);
        }
        assert.equal(actual.graphic, fresh.graphic);
        assert.deepEqual(actual.metrics, fresh.metrics);
        assert.deepEqual(actual.scene.lines, fresh.scene.lines);
        assert.deepEqual(actual.scene.points, fresh.scene.points);
    }
});

test('the map labels x and y and the text gives both contributions even when their traces overlap', () => {
    const s = { ...defaults, x: 0, t: .5, predicted: true };
    const { graphic, caption } = lab.create().frame(s);
    assert.match(graphic, />x<\/text>/);
    assert.match(graphic, />y<\/text>/);
    assert.match(caption, /A = −1.000 cm.*B = −1.000 cm/);
    assert.match(lab.lesson.read, /blue.*purple.*orange/);
    assert.match(lab.lesson.read, /Time/);
});

test('the guide pairs simultaneous zero readings and checks each over a full cycle before reversal', () => {
    const ui = lab.create();
    const [right, middle, reversal] = lab.lesson.steps;
    for (const [step, x, amplitude, later, pathA, pathB] of [
        [right, .5, 0, 0, 2.5, 1.5],
        [middle, 0, 2, -2, 2, 2]
    ]) {
        const s = { ...defaults, ...step.preset, predicted: true };
        ui.change(s, 'preset', { ...s, wavelength: 3, phase: 'reverse' });
        assert.deepEqual([s.a, s.b, s.wavelength, s.phase, s.x, s.y, s.t], [-2, 2, 2, 'same', x, 0, .25]);
        const probe = tank(s).probe(x, 0);
        close(probe.left, pathA);
        close(probe.right, pathB);
        const readings = Object.fromEntries(ui.frame(s).metrics);
        assert.equal(readings['Buoy height'], '0.000 cm');
        assert.equal(readings['Buoy amplitude'], amplitude.toFixed(3) + ' cm');
        close(probe.sum(.5), later);
        assert.match(step.record, /cm/);
    }
    assert.match(reversal.action, /Reversed by π/);
    const reversed = tank({ ...defaults, ...reversal.preset, phase: 'reverse' });
    close(reversed.probe(.5, 0).amplitude, 2);
    close(reversed.probe(0, 0).amplitude, 0);
    assert.match(lab.lesson.bridge, /λ/);
});

test('permanent nodes cancel across the entire cycle, while a single crossing can have amplitude 2 cm', () => {
    const model = tank(defaults);
    const antinode = model.probe(0, 0);
    close(antinode.sum(0.25), 0);
    close(antinode.amplitude, 2);
    assert.equal(antinode.node, false);
    for (const x of [-1.5, -0.5, 0.5, 1.5]) {
        const probe = model.probe(x, 0);
        assert.equal(probe.node, true);
        close(probe.amplitude, 0);
        for (let i = 0; i <= 40; i++) {
            close(model.height(x, 0, i / 40), 0);
            close(probe.first(i / 40), -probe.second(i / 40));
        }
    }
});

test('phase reversal moves the nodes to integer wavelengths and includes the external rays', () => {
    const settings = { ...defaults, phase: 'reverse' };
    const model = tank(settings);
    assert.equal(nodalLines(settings).length, 5);
    for (const [x, y] of [[0, 3.5], [0, 0], [1, 0], [-4, 0], [2, 0]]) {
        const probe = model.probe(x, y);
        assert.ok(probe.node);
        close(probe.delta % settings.wavelength, 0);
    }
    close(model.probe(0.5, 0).amplitude, 2);
    assert.deepEqual(nodalLines({ ...defaults, a: -0.5, b: 0.5, wavelength: 5 }), []);
});

test('analytic nodal curves are in bounds and cancel even for asymmetric source positions', () => {
    for (const [a, b] of [[-4, 1], [-0.5, 4], [-1.3, 1.2], [-4, 4]]) {
        for (const wavelength of [2, 2.5, 5]) {
            for (const phase of ['same', 'reverse']) {
                const settings = { ...defaults, a, b, wavelength, phase };
                const waves = tank(settings);
                for (const line of nodalLines(settings)) {
                    for (const [x, y] of line) {
                        assert.ok(Math.abs(x) <= 5 + 1e-12 && Math.abs(y) <= 5);
                        close(waves.height(x, y, 0), 0);
                        close(waves.height(x, y, wavelength / 8), 0);
                    }
                }
            }
        }
    }
});

test('buoy amplitude and instantaneous height agree with both the 3D surface and the component waves', () => {
    for (const phase of ['same', 'reverse']) {
        const s = { ...defaults, a: -3, b: 1.5, x: 2.31, y: -3.21, wavelength: 3.5, phase, t: 0.15, predicted: true };
        const T = lab.clock.max(s);
        close(T, 1.75);
        const probe = tank(s).probe(s.x, s.y);
        const frame = lab.create().frame(s);
        const [surface] = frame.scene.surfaces[0].parents;
        const [x, y, z] = frame.scene.points[2].xyz;
        close(probe.amplitude, Math.hypot(probe.sum(0), probe.sum(T / 4)));
        close(probe.sum(s.t), probe.sum(s.t + T));
        close(probe.first(s.t) + probe.second(s.t), z);
        s.t = 0;
        close(surface(x, y), z);
        assert.doesNotMatch(frame.graphic, /NaN|Infinity/);
    }
});

test('map and typed coordinates produce the same buoy, preserve time, and ignore out-of-map input', () => {
    const labModel = lab.create();
    const s = { ...defaults, t: 0.5, predicted: true };
    labModel.interact(s, 104.2, 106);
    close(s.x, 0.5);
    close(s.y, 0);
    assert.match(labModel.frame(s).caption, /2.500 m.*1.500 m/);
    labModel.interact(s, 25, 34);
    assert.deepEqual([s.x, s.y, s.t], [-5, 5, 0.5]);
    labModel.interact(s, 220, 120);
    assert.deepEqual([s.x, s.y], [-5, 5]);
    labModel.change(s, 'wavelength');
    assert.equal(s.t, 0);
    const preview = labModel.frame({ ...s, predicted: false });
    assert.deepEqual(preview.scene.lines[0].points, []);
});

test('practice checks the first possible phase lag, feasible paths and full-cycle evidence', () => {
    const [first, paths, evidence] = lab.practice;
    assert.match(first.prompt, /3.5 m/);
    assert.equal(grade(first, '3.5 / 2'), 'correct');
    assert.equal(grade(first, '1'), 'wrong');
    assert.match(first.explanation, /smaller/);
    const trial = tank({ ...defaults, a: -1.5, b: 1.5 }).probe(-4.5, 0);
    assert.deepEqual([trial.left, trial.right, trial.node], [3, 6, true]);
    assert.match(paths.options[paths.answer], /3 m and 6 m/);
    assert.match(paths.method, /subtract/i);
    assert.match(evidence.prompt, /0.25 s/);
    assert.match(lab.prediction.result, /in phase.*[Rr]evers/);
    assert.notEqual(evidence.preset.x, defaults.x);
    assert.match(evidence.options[evidence.answer], /2 cm.*0 cm/);
    const experiment = tank(defaults);
    for (const [x, amplitude] of [[1, 2],[-1.5, 0]]) {
        close(experiment.probe(x, 0).sum(.25), 0);
        close(experiment.probe(x, 0).amplitude, amplitude);
    }
});

test('reversal transfer uses an attainable new wavelength and rotates the equal-distance line on paper', () => {
    const [positive, line] = lab.transfer;
    assert.match(positive.prompt, /3 m/);
    assert.match(positive.prompt, /−2.*2/);
    const waves = tank({ ...defaults, wavelength: 3, phase: 'reverse' });
    assert.equal(grade(positive, '3/2'), 'correct');
    assert.equal(grade(positive, '3'), 'wrong');
    for (let i = 1; i < 300; ++i) assert.equal(waves.probe(i / 200, 0).node, false);
    assert.equal(waves.probe(positive.answer, 0).node, true);
    assert.match(line.method, /paper/i);
    assert.match(line.prompt, /\(0, −1\).*\(0, 3\).*y = 1/);
    assert.match(line.options[line.answer], /every point/i);
    // Exchange x and y to verify the rotated tank with the same model.
    const rotated = tank({ ...defaults, a: -1, b: 3, phase: 'reverse' });
    for (const x of [-5, -2, 0, 3, 5]) assert.equal(rotated.probe(1, x).node, true);
});
