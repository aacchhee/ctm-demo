import { test } from 'node:test';
import assert from 'node:assert/strict';
import flood, { height, shoreline } from '../../_jsx-3d/labs/flood.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

const [point, pass] = flood.practice;
const [changed] = flood.transfer;

test('the ridge lower bound and the connecting path agree for both terrains', () => {
    for (const [c, question] of [[1, pass], [0.8, changed]]) {
        const saddle = height(0, 0, c);
        assert.ok(Math.abs(saddle - question.answer) < 1e-12);
        assert.ok(height(Math.sqrt(c), 0, c) < 1e-24);
        assert.ok(height(-Math.sqrt(c), 0, c) < 1e-24);
        for (let i = -100; i <= 100; i++) {
            assert.ok(height(0, 1.5 * i / 100, c) >= saddle);
            assert.ok(height(Math.sqrt(c) * i / 100, 0, c) <= saddle);
        }
    }
});

test('every contour lies on the water plane and the original terrain, even at contact', () => {
    for (const w of [0, 0.01, 0.9, 0.999999, 1, 1.000001, 1.1, flood.clock.max]) {
        const loops = shoreline(w);
        assert.equal(loops.length, w <= 1 ? 2 : 1);
        for (const loop of loops) {
            const [a, b] = loop[0];
            assert.ok(Math.hypot(a - loop.at(-1)[0], b - loop.at(-1)[1]) < 1e-12);
            assert.equal(loop.some(([x, y]) => x === 0 && y === 0), w === 1);
            for (const [x, y, z] of loop) {
                assert.ok(Math.max(Math.abs(x), Math.abs(y)) <= 1.5);
                assert.ok(Math.abs(height(x, y) - w) < 1e-12);
                assert.equal(z, w);
            }
        }
    }
});

test('map and coordinate entry share one response, clear on reset and hide height', () => {
    const model = flood.create();
    const s = { t: 0.9, predicted: true };
    assert.equal(grade(point, model.point(s)), 'missing');
    model.interact(s, 150, 114);
    assert.equal(model.point(s), '0, 0');
    assert.equal(grade(point, model.point(s)), 'correct');
    model.interact(s, 218, 114);
    assert.equal(model.point(s), '1, 0');
    assert.equal(grade(point, model.point(s)), 'wrong');
    assert.match(point.hint(model.point(s)), /bottom of a lake/);
    model.setPoint(s, '(0.08, 0)');
    const { scene, graphic, metrics, caption, note } = model.frame(s);
    assert.equal(grade(point, model.point(s)), 'correct');
    assert.deepEqual(scene.points[0].xyz, [0.08, 0, height(0.08, 0)]);
    assert.doesNotMatch(JSON.stringify([graphic, metrics, caption, note]), /0\.98724|H\(P\)/);
    assert.equal(grade(pass, String(height(0.08, 0))), 'wrong');
    model.setPoint(s, '');
    assert.equal(model.point(s), '');
    model.setPoint(s, '0,0');
    model.change(s, 'reset');
    assert.equal(model.point(s), '');
    assert.deepEqual(model.frame(s).scene.points, []);
});

test('point grading uses a closed disk and rejects malformed and out-of-domain marks', () => {
    for (const raw of ['0,0', '(−0.08, 0)', '0, .08', '4.8e-2, -0.064']) {
        assert.equal(grade(point, raw), 'correct', raw);
    }
    const model = flood.create();
    for (const bad of ['NaN,0', '0,Infinity', '0,0,', '0,', ',0', '0x00, 0', '0,0)', '(0,0', '0,1.50001', '1e309,0']) {
        model.setPoint({}, bad);
        assert.equal(model.point({}), '', bad);
        assert.equal(grade(point, bad), 'wrong', bad);
    }
    for (const wrong of ['0.08, 0.000001', '0.080001,0', '0.06, 0.06', '-1,0', '1,0']) {
        assert.equal(grade(point, wrong), 'wrong', wrong);
    }
});

test('the pass tolerance is inclusive even for typed decimals on the circle', () => {
    assert.equal(grade(point, '0.08,0.000000001'), 'wrong');
    assert.equal(grade(point, '0.01806201300713472,0.07793435497988096'), 'correct');
});
