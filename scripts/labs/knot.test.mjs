import assert from "node:assert/strict";
import { test } from "node:test";
import knot, { gcd, phaseSegments, phaseTurns, threadPoint } from "../../_jsx-3d/labs/knot.js";

function close(a, b) {
    assert.ok(Math.abs(a - b) < 1e-10, `${a} should equal ${b}`);
}

test("a component first closes at the primitive winding", () => {
    assert.equal(gcd(2, 3), 1);
    assert.equal(gcd(2, 4), 2);
    assert.deepEqual(phaseTurns(2, 3, 1), [2, 3]);
    assert.deepEqual(phaseTurns(2, 4, 1), [1, 2]);
    assert.deepEqual(phaseTurns(6, 4, 1), [3, 2]);

    for (let p = 1; p <= 6; p++) {
        for (let q = 1; q <= 6; q++) {
            const divisor = gcd(p, q);
            assert.equal(gcd(p / divisor, q / divisor), 1);
            for (let component = 0; component < divisor; component++) {
                const start = threadPoint(p, q, 0, component);
                const end = threadPoint(p, q, 1, component);
                start.forEach((value, i) => close(value, end[i]));
                for (const progress of [0, 0.2, 0.5, 0.75, 1]) {
                    const [u, v] = phaseTurns(p, q, progress, component);
                    close(q * u - p * v, -component);
                }
            }
        }
    }
});

test("phase paths split at actual wrap boundaries", () => {
    const segments = phaseSegments(2, 3, 1);
    assert.equal(segments.length, 4);
    segments.forEach(({ start, end, a, b }) => {
        assert.ok(b > a);
        [...start, ...end].forEach(position => assert.ok(position >= -1e-10 && position <= 1 + 1e-10));
        close(end[0] - start[0], 2 * (b - a));
        close(end[1] - start[1], 3 * (b - a));
    });
    close(segments[0].end[1], 1);
    close(segments[1].start[1], 0);
    assert.deepEqual(phaseSegments(2, 4, 0), []);
    assert.deepEqual(phaseSegments(2, 4, 1, 1)[0].start, [0, 0.5]);
});

test("the experiment explicitly draws other components and keeps the active guide linked", () => {
    const model = knot.create();
    const s = { p: 2, q: 4, t: 0 };
    const before = model.frame(s);
    assert.equal(before.metrics[2][1], "Advance the trace to reveal");
    assert.equal(before.scene.lines.filter(line => line.points.length).length, 0);

    s.t = 50;
    const experiment = model.frame(s);
    const guides = experiment.scene.lines.filter(line => line.dash);
    assert.equal(experiment.metrics[2][1], "2");
    assert.equal(guides.length, 1);
    assert.notDeepEqual(guides[0].points[0], experiment.scene.lines[0].points[0]);
    assert.deepEqual(experiment.scene.lines.at(-1).points.at(-1), experiment.scene.points[0].xyz);
    assert.match(experiment.graphic, /stroke-dasharray/);

    model.interact(s, 128.75, 97.5);
    assert.equal(s.t, 25);
    model.change(s, "q");
    assert.equal(s.t, 0);
});
