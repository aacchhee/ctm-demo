import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewport } from '../../_jsx-3d/labs/view.js';

test('rotated boxes fit phones and desktops with space for axis labels', () => {
    for (const [width, height] of [[260, 265], [320, 310], [470, 410], [680, 320]]) {
        for (const aspect of [[1, 1, 1.05], [1, 0.72, 0.72], [2, 2, 0.8]]) {
            const [left, top, right, bottom] = viewport(width, height, { aspect });
            const scale = width / (right - left);
            assert.equal(left, -right);
            assert.equal(bottom, -top);
            assert.ok(Math.abs(scale - height / (top - bottom)) < 1e-9);
            // Project all eight corners, including the worst-case orientations
            // where a face diagonal or the space diagonal faces the screen.
            const [x, y, z] = aspect.map(d => d / aspect[0]);
            for (const a of [0, 0.5, Math.atan2(y, x), Math.atan2(x, y), 2.9]) {
                for (const e of [0, -0.62, Math.atan2(Math.hypot(x, y), z), Math.PI / 2]) {
                    for (const u of [-x, x]) for (const v of [-y, y]) for (const w of [-z, z]) {
                        const horizontal = u * Math.cos(a) + v * Math.sin(a);
                        const depth = v * Math.cos(a) - u * Math.sin(a);
                        const vertical = depth * Math.sin(e) + w * Math.cos(e);
                        assert.ok(Math.abs(scale * horizontal) <= width / 2 - 39);
                        assert.ok(Math.abs(scale * vertical) <= height / 2 - 25);
                    }
                }
            }
        }
    }
});

test('round scenes use the available space and zoom stays centred', () => {
    const scene = { aspect: [1, 1, 0.36], axes: false, round: true };
    for (const [width, height] of [[260, 265], [470, 410]]) {
        const bounds = viewport(width, height, scene);
        // A circle of radius one occupies at least three quarters of the shorter side.
        const diameter = width / bounds[2];
        assert.ok(diameter > 0.75 * Math.min(width, height));
        assert.ok(diameter * Math.hypot(1, 0.36) < height);
        assert.deepEqual(viewport(width, height, scene, 2), bounds.map(x => x / 2));
    }
});
