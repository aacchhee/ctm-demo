import assert from "node:assert/strict";
import { test } from "node:test";
import railway, { ribbonPoint, transportedNormal } from "../../_jsx-3d/labs/railway.js";

const TURN = 2 * Math.PI;
const close = (actual, expected) =>
    assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} should equal ${expected}`);
const same = (actual, expected) => actual.forEach((value, i) => close(value, expected[i]));
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

test("the Möbius seam reverses across-ribbon coordinates and the ring seam preserves them", () => {
    for (const v of [-0.69, -0.1, 0, 0.2, 0.69]) {
        same(ribbonPoint(TURN, v, 1), ribbonPoint(0, -v, 1));
        same(ribbonPoint(TURN, v, 0), ribbonPoint(0, v, 0));
    }
    assert.notDeepEqual(ribbonPoint(TURN, 0.69, 1), ribbonPoint(0, 0.69, 1));
});

test("the transported vector stays a unit normal, reverses after one lap and recovers after two", () => {
    for (const twists of [0, 1]) {
        for (let i = 0; i <= 100; i++) {
            const u = i * 2 * TURN / 100;
            const n = transportedNormal(u, twists);
            const tangent = [-Math.sin(u), Math.cos(u), 0];
            const center = ribbonPoint(u, 0, twists);
            const across = ribbonPoint(u, 1, twists).map((value, index) => value - center[index]);
            close(dot(n, n), 1);
            close(dot(n, tangent), 0);
            close(dot(n, across), 0);
        }
    }
    const start = transportedNormal(0, 1);
    close(dot(start, transportedNormal(0.5 * TURN, 1)), 0);
    close(dot(start, transportedNormal(TURN, 1)), -1);
    close(dot(start, transportedNormal(2 * TURN, 1)), 1);
    close(dot(start, transportedNormal(TURN, 0)), 1);
    assert.ok(dot(transportedNormal(TURN - 0.001, 1), transportedNormal(TURN + 0.001, 1)) > 0.99);
});

test("the cart's marker, plot, seam and readout agree with the selected ribbon", () => {
    const model = railway.create();
    const s = { ribbon: "mobius", t: 0 };
    const start = model.frame(s);
    assert.equal(start.scene.arrows.length, 1);
    assert.equal(start.scene.surfaces[0].attrs.seam.u, "flip");

    model.interact(s, (54 + 329) / 2, 146);
    assert.equal(s.t, 1);
    const firstLap = model.frame(s);
    assert.equal(firstLap.metrics[1][1], "-1.000");
    assert.equal(firstLap.metrics[2][1], "2π rad");
    const marker = firstLap.scene.arrows.at(-1);
    assert.ok(marker.to[2] < marker.from[2]);

    s.t = 2;
    assert.equal(model.frame(s).metrics[1][1], "1.000");

    s.ribbon = "ring";
    model.change(s, "ribbon");
    assert.equal(s.t, 0);
    s.t = 1;
    const ring = model.frame(s);
    assert.equal(ring.scene.surfaces[0].attrs.seam.u, "periodic");
    assert.equal(ring.metrics[1][1], "1.000");
    assert.equal(ring.metrics[2][1], "2π rad");
});

test("the same off-centre rail point follows the signed cut and the ribbon through both seams", () => {
    const model = railway.create();
    for (const ribbon of ["mobius", "ring"]) {
        const twists = ribbon === "mobius" ? 1 : 0;
        for (const t of [0, 0.5, 0.99, 1, 1.01, 1.5, 1.99, 2]) {
            const frame = model.frame({ribbon, t});
            const marker = frame.scene.points.at(-1);
            same(marker.xyz, ribbonPoint(TURN * t, 0.25, twists));
            const sign = twists && Math.floor(t) === 1 ? -1 : 1;
            same(marker.xyz, ribbonPoint(TURN * (t % 1), sign * 0.25, twists));
            const svg = frame.graphic;
            const rail = svg.match(/<circle data-rail[^>]+>/)?.[0];
            assert.ok(rail?.includes(`fill="${marker.color}"`));
            close(Number(rail.match(/cx="([^"]+)"/)[1]), 64 + 252 * (t % 1));
            close(Number(rail.match(/cy="([^"]+)"/)[1]), 46 - sign * 12.5);
            for (const label of ["+v", "−v"]) assert.equal(svg.split(`>${label}</text>`).length - 1, 2);
            assert.match(frame.caption, sign === 1 ? /\+v/ : /−v/);
        }
    }
});

test("the lesson stops at a half lap, distinguishes the two whole laps and compares the ring", () => {
    const model = railway.create();
    const {steps, read, bridge} = railway.lesson;
    assert.match(read, /\+1.*0.*−1/);
    assert.match(bridge, /cos\(kπL\)/);
    assert.deepEqual(steps.map(step => step.preset), [
        {ribbon: "mobius", t: 0.5}, {ribbon: "mobius", t: 1}, {ribbon: "ring", t: 1}
    ]);
    assert.match(steps[1].action, /2 laps/);
    const [first, angle] = railway.practice;
    assert.match(first.options[first.answer], /1 lap.*2 laps/);
    const s = {...angle.preset};
    model.change(s, "preset");
    const half = model.frame(s);
    assert.equal(half.metrics[1][1], "0.000");
    assert.equal(half.metrics[2][1], "π rad");
    assert.doesNotMatch(JSON.stringify(half.metrics) + half.caption, /perpendicular|horizontal/i);
    assert.equal(angle.answer, 90);
});

test("paper problems extend the seam and normal rules to two and three half twists", () => {
    const [seam, direction] = railway.transfer;
    for (const question of railway.transfer) assert.match(question.method, /on paper/i);
    assert.match(seam.options[seam.answer], /\+v.*up.*−v.*down/i);
    assert.match(direction.prompt, /2\/9/);
    close(direction.answer, transportedNormal(TURN * 2 / 9, 3)[2]);
    assert.ok(direction.tolerance <= 0.001);
});
