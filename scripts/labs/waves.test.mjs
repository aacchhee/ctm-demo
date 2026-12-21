import assert from 'node:assert/strict';
import test from 'node:test';
import lab, { tank, nodalLines } from '../../_jsx-3d/labs/waves.js';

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
    assert.match(experiment.caption, /stays at zero/);
    assert.match(experiment.graphic, /Height at P/);
    assert.deepEqual(preview.scene.points, experiment.scene.points);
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
    assert.match(labModel.frame(s).note, /P is a node/);
    labModel.interact(s, 25, 34);
    assert.deepEqual([s.x, s.y, s.t], [-5, 5, 0.5]);
    labModel.interact(s, 220, 120);
    assert.deepEqual([s.x, s.y], [-5, 5]);
    labModel.change(s, 'wavelength');
    assert.equal(s.t, 0);
    const preview = labModel.frame({ ...s, predicted: false });
    assert.deepEqual(preview.scene.lines[0].points, []);
});
