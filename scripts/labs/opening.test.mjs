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
    assert.equal(fold.s.h, 2);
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
