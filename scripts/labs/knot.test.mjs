import assert from "node:assert/strict";
import { test } from "node:test";
import knot, { gcd, phaseSegments, phaseTurns, threadPoint, torusNormal } from "../../_jsx-3d/labs/knot.js";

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

test("a single step or a partial trace shows only the active guide, without a thread count", () => {
    const model = knot.create();
    for (const t of [0, knot.clock.step, 50, 100 - knot.clock.step]) {
        const frame = model.frame({p: 2, q: 4, t});
        assert.ok(!frame.metrics.some(([label]) => /thread|link/i.test(label)));
        assert.equal(frame.scene.lines.some(line => line.dash), false);
        assert.doesNotMatch(frame.graphic, /stroke-dasharray/);
        assert.doesNotMatch(frame.caption + frame.note, /one dashed|1 dashed|two threads/i);
    }
});

test("the full link appears at closure and keeps the active guide linked", () => {
    const model = knot.create();
    const s = { p: 2, q: 4, t: 0 };
    const before = model.frame(s);
    assert.equal(before.scene.lines.filter(line => line.points.length).length, 0);

    s.t = 100;
    const experiment = model.frame(s);
    const guides = experiment.scene.lines.filter(line => line.dash);
    assert.deepEqual(experiment.metrics.map(([, value]) => value), ["360°", "720°", "(0°, 0°)"]);
    assert.equal(guides.length, 1);
    assert.notDeepEqual(guides[0].points[0], experiment.scene.lines[0].points[0]);
    assert.deepEqual(experiment.scene.lines.at(-1).points.at(-1), experiment.scene.points[0].xyz);
    assert.match(experiment.graphic, /stroke-dasharray/);

    model.interact(s, 128.75, 97.5);
    assert.equal(s.t, 25);
    model.change(s, "q");
    assert.equal(s.t, 0);
});

test("paired arrows show the exit and re-entry edges at the two different halfway wraps", () => {
    const model = knot.create();
    for (const [q, angles, axis, exit, entry] of [
        [3, ["360°", "540°", "(0°, 180°)"], "longitude", "326.00 97.50", "63.00 97.50"],
        [4, ["180°", "360°", "(180°, 0°)"], "meridian", "194.50 25.00", "194.50 170.00"]
    ]) {
        const s = {p: 2, q, t: 50};
        model.change(s, "preset");
        const frame = model.frame(s);
        assert.deepEqual(frame.metrics.map(([, value]) => value), angles);
        const arrows = frame.graphic.split(`data-wrap="${axis}"`)[1]?.split("</g>")[0];
        assert.ok(arrows?.includes(`translate(${exit})`));
        assert.ok(arrows?.includes(`translate(${entry})`));
        assert.deepEqual(frame.scene.lines.at(-1).points.at(-1), frame.scene.points[0].xyz);
    }
});

test("at full progress the solid and dashed components each have all their wraps", () => {
    const model = knot.create();
    for (let p = 1; p <= 6; p++) {
        for (let q = 1; q <= 6; q++) {
            const {graphic, scene} = model.frame({p, q, t: 100});
            const count = axis => graphic.split(`data-wrap="${axis}"`).length - 1;
            assert.equal(count("both"), 1);
            assert.equal(count("longitude") + count("both"), p);
            assert.equal(count("meridian") + count("both"), q);
            assert.equal(scene.lines.filter(line => line.dash).length, gcd(p, q) - 1);
        }
    }
});

test("the guide compares both ratios, then practice asks about closure and a dashed start", () => {
    assert.match(knot.lesson.read, /100%.*first return/i);
    assert.match(knot.lesson.bridge, /greatest common divisor/i);
    assert.deepEqual(knot.lesson.steps.map(step => step.preset), [
        {p: 2, q: 3, t: 50}, {p: 2, q: 4, t: 50}, {p: 2, q: 4, t: 100}
    ]);
    const [halfway, start, coprime] = knot.practice;
    assert.match(halfway.options[halfway.answer], /longitude.*180°/i);
    assert.equal(start.answer, 360 * phaseSegments(2, 4, 1, 1)[0].start[1]);
    assert.match(coprime.options[coprime.answer], /common.*1/i);
});

test("new links outside the controls distinguish a count with a reason from turns on one thread", () => {
    const [count, turns] = knot.transfer;
    assert.match(count.prompt, /\(12, 8\)/);
    assert.match(count.options[count.answer], /four.*3.*2/i);
    assert.match(turns.prompt, /\(8, 6\)/);
    assert.equal(turns.answer, phaseTurns(8, 6, 1)[1]);
    assert.notEqual(gcd(12, 8), turns.answer);
    for (const question of knot.transfer) assert.match(question.method, /on paper/i);
});

test("the normal at the thread points straight out of the torus", () => {
    for (const progress of [0, 0.13, 0.4, 0.77]) {
        const inner = threadPoint(2, 3, progress);
        const outer = threadPoint(2, 3, progress, 0, 0.1);
        const normal = torusNormal(inner);
        const length = Math.hypot(...normal);
        normal.forEach((value, i) => close(value / length, (outer[i] - inner[i]) / 0.1));
    }
});
