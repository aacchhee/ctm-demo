import { test } from 'node:test';
import assert from 'node:assert/strict';
import flood, { height, shoreline } from '../../_jsx-3d/labs/flood.js';
import { grade } from '../../_jsx-3d/labs/answers.js';

const [point, pass] = flood.practice;
const [changed] = flood.transfer;

test('point-sized pools are visible at the start and the marker leaves the contact visible', () => {
    const model = flood.create();
    const initial = model.frame({ t: 0, predicted: false });
    assert.match(initial.graphic, /circle cx="82" cy="114"/);
    assert.match(initial.graphic, /circle cx="218" cy="114"/);
    assert.deepEqual(initial.scene.points.map(p => p.xyz), [[-1, 0, 0], [1, 0, 0]]);
    model.interact({}, 150, 114);
    const contact = model.frame({ t: 1, predicted: true });
    assert.match(contact.graphic, /circle cx="150" cy="114"[^>]+fill="none"/);
});

test('the measured span runs from shore to shore and turns from horizontal to vertical', () => {
    const model = flood.create();
    for (const w of [0.9, 0.99, 1.01, 1.1]) {
        const frame = model.frame({ t: w, predicted: true });
        const span = frame.graphic.match(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/);
        assert.ok(span);
        const [x1, y1, x2, y2] = span.slice(1).map(Number);
        assert.equal(y1 === y2, w < 1);
        assert.equal(x1 === x2, w > 1);
        for (const [x, y] of [[x1, y1], [x2, y2]]) {
            assert.ok(Math.abs(height((x - 150) / 68, (114 - y) / 68) - w) < 1e-12);
        }
        assert.ok(frame.caption.includes((Math.hypot(x2 - x1, y2 - y1) / 68).toFixed(2)));
    }
});

test('the map and the exact checker distinguish a gap, first contact and an open channel', () => {
    const model = flood.create();
    for (const [w, state] of [[0.99, /gap.*0\.14/i], [1, /touch.*one point/i], [1.01, /channel.*0\.20/i]]) {
        const frame = model.frame({ t: w, predicted: true });
        assert.equal(grade(pass, String(w)), w === 1 ? 'correct' : 'wrong');
        assert.match(frame.caption, state);
    }
    for (const wrong of ['0.999999999999999999', '1.000000000000000001']) {
        assert.equal(grade(pass, wrong), 'wrong');
    }
    assert.equal(grade(pass, '1.00'), 'correct');
});

test('the three guided levels keep a map answer and lead to the slope comparison', () => {
    const model = flood.create();
    const steps = flood.lesson.steps;
    assert.deepEqual(steps.map(step => step.preset.t), [0.9, 1, 1.1]);
    assert.match(flood.lesson.read, /H = w/);
    assert.match(flood.lesson.read, /H ≤ w/);
    assert.match(point.method, /replace|change/);
    assert.match(point.hint(''), /gap/);
    assert.equal(grade(point, point.exampleAnswer), 'correct');
    let s = { t: 0, predicted: true };
    model.interact(s, 150, 114);
    for (const [i, step] of steps.entries()) {
        const previous = s;
        s = { ...step.preset, predicted: true };
        model.change(s, 'preset', previous);
        const frame = model.frame(s);
        assert.match(frame.caption, [/gap.*0\.45/i, /touch.*one point/i, /channel.*0\.63/i][i]);
        assert.equal(grade(point, model.point(s)), 'correct');
    }
    const slopes = flood.practice[2];
    assert.match(slopes.method, /gradient.*slope/i);
    assert.ok(height(0.1, 0) < height(0, 0) && height(0, 0.1) > height(0, 0));
    assert.match(slopes.options[slopes.answer], /lower.*higher/i);
});

test('the unseen pass moves off the map centre and needs both halves of the proof', () => {
    const [, lower, upper] = flood.transfer;
    for (const q of flood.transfer) {
        assert.match(q.method, /on paper/i);
        assert.match(q.prompt, /\(y − 0\.5\)²/);
    }
    assert.equal(grade(changed, '0.64'), 'correct');
    for (const wrong of ['0.63', '0.65', '0.89']) assert.equal(grade(changed, wrong), 'wrong');
    assert.match(lower.method, /intermediate value/i);
    assert.match(lower.options[lower.answer], /x = 0/);
    // The route alone does not establish sufficiency. Two arguments use
    // the correct route, but only one bounds every intermediate height.
    assert.equal(upper.options.filter(option => option.includes('y = 0.5')).length, 2);
    assert.match(upper.options[upper.answer], /y = 0\.5.*0 ≤ x² ≤ c/);
    assert.match(upper.explanation, /0 ≤ x² ≤ c/);
});

test('the ridge lower bound and the connecting path agree for both terrains', () => {
    for (const [c, offset, question] of [[1, 0, pass], [0.8, 0.5, changed]]) {
        const terrain = (x, y) => height(x, y - offset, c);
        const saddle = terrain(0, offset);
        assert.ok(Math.abs(saddle - question.answer) < 1e-12);
        assert.ok(terrain(Math.sqrt(c), offset) < 1e-24);
        assert.ok(terrain(-Math.sqrt(c), offset) < 1e-24);
        for (let i = -100; i <= 100; i++) {
            assert.ok(terrain(0, 1.5 * i / 100) >= saddle);
            assert.ok(terrain(Math.sqrt(c) * i / 100, offset) <= saddle);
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
        assert.equal(grade(point, bad), 'format', bad);
    }
    for (const wrong of ['0.08, 0.000001', '0.080001,0', '0.06, 0.06', '-1,0', '1,0']) {
        assert.equal(grade(point, wrong), 'wrong', wrong);
    }
});

test('the pass tolerance is inclusive even for typed decimals on the circle', () => {
    assert.equal(grade(point, '0.08,0.000000001'), 'wrong');
    assert.equal(grade(point, '0.01806201300713472,0.07793435497988096'), 'correct');
});
