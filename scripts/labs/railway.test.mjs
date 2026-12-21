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
    assert.equal(firstLap.metrics[2][1], "Opposite to start");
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
    assert.equal(ring.metrics[2][1], "Aligned with start");
});
