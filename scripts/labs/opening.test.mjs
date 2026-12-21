import test from 'node:test';
import assert from 'node:assert/strict';
import valley from '../../_jsx-3d/labs/valley.js';
import bifurcation from '../../_jsx-3d/labs/bifurcation.js';
import knot from '../../_jsx-3d/labs/knot.js';
import { illustration } from './illustrations.mjs';

function initial(lab) {
    const s = {predicted:false, t:0, ...Object.fromEntries(lab.controls.map(c => [c.key, c.value]))};
    const lesson = lab.create();
    lesson.change?.(s,'reset',{...s});
    return {s, ...lesson.frame(s)};
}

test('the bead and winding experiments open with the case in the prediction prompt', () => {
    const {s,scene} = initial(valley);
    assert.equal(s.mode, 'sweep');
    assert.deepEqual(scene.points[0].xyz.slice(0,2), [-Math.sqrt(3), 1]);
    const fold = initial(bifurcation);
    assert.equal(fold.s.h, 0);
    assert.equal(fold.scene.points[0].xyz[0], -1.1);
    assert.doesNotMatch(fold.caption, /asymptotically|approaches/);
    assert.equal(initial(knot).s.q, 4);
});

test('the Flood catalogue diagram uses closed level sets', () => {
    const paths = [...illustration('flood').matchAll(/points="([^"]+)"/g)];
    assert.ok(paths.length >= 10);
    for (const [,points] of paths) {
        const vertices = points.split(' ');
        assert.equal(vertices.at(-1), vertices[0]);
    }
});

for (const id of 'pendulums valley bifurcation springs flood waves scan knot railway'.split(' ')) {
    test(id + ' starts with a reproducible comparison and works through a numerical example', async () => {
        const lab = (await import('../../_jsx-3d/labs/' + id + '.js')).default;
        const intro = lab.lesson.start;
        assert.ok(intro?.purpose && intro.action, 'first observation needs a purpose and a control');
        assert.ok(intro.action.includes(lab.clock.label.split(' ')[0]));
        assert.equal(intro.example.length, 3);
        assert.ok(intro.example.every(line => line.trim()));
        assert.match(intro.example[1], /[0-9]/);
        const model = lab.create();
        const initial = {...Object.fromEntries(lab.controls.map(c => [c.key, c.value])),
            predicted:true, t:0, ...intro.preset};
        model.change?.(initial, 'preset', {...initial});
        assert.equal(initial.t, intro.stops[0].t);
        const max = typeof lab.clock.max === 'function' ? lab.clock.max(initial) : lab.clock.max;
        const readings = new Set();
        let last = -1;
        for (const stop of intro.stops) {
            assert.ok(stop.label && stop.notice && stop.t > last && stop.t <= max);
            assert.ok(Math.abs(Math.round(stop.t / lab.clock.step) * lab.clock.step - stop.t) < 1e-8);
            const frame = model.frame({...initial,t:stop.t});
            const reading = new Map(frame.metrics).get(intro.metric);
            assert.ok(reading, intro.metric);
            readings.add(reading);
            last = stop.t;
        }
        assert.ok(readings.size > 1, 'two stops must show different readings');
    });
}
