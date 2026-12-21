import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numeric, grade } from '../../_jsx-3d/labs/answers.js';

test('inclusive height checks keep both decimal endpoints and reject values just outside', () => {
    for (const [height, valid, invalid] of [
        [1, ['.99', '1.01', '1,00', '99/100'], ['.98999999999999999', '1.01000000000000001']],
        [.64, ['.63', '.65', '13/20', '6.4e-1'], ['.62999', '.65001']]
    ]) {
        for (const x of valid) assert.equal(numeric(x, height, .01), true, x);
        for (const x of invalid) assert.equal(numeric(x, height, .01), false, x);
    }
});
test('bounded notation, choices, missing responses and zero', () => {
    assert.ok(numeric('√2', Math.SQRT2));
    assert.ok(numeric('sqrt(3)', Math.sqrt(3)));
    assert.ok(numeric('2π / 3', 2 * Math.PI / 3, .00001));
    assert.ok(numeric('−1/2', -.5));
    assert.ok(numeric('+0', 0));
    for (const bad of ['', '.', '2.3.4', 'sqrt(-1)', '1/0', '1//1', '0x01', '1 2', 'NaN', '2e10000', 'alert(1)'])
        assert.equal(numeric(bad, 0, 10), false, bad);
    for (const q of [{options:['A','B'],answer:0},{answer:0},{check:x => x === '0'}]) {
        assert.equal(grade(q, '   '), 'missing');
        assert.equal(grade(q, '0'), 'correct');
        assert.equal(grade(q, '1'), 'wrong');
    }
});
