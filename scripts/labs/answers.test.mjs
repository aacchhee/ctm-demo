import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numeric, grade, coordinatePair, inDisk } from '../../_jsx-3d/labs/answers.js';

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
    assert.ok(numeric('1 / 2π', 1 / (2 * Math.PI), .00001));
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

test('numeric responses accept equivalent notation and standard precedence', () => {
    for (const [answer, valid, tolerance] of [
        [Math.sqrt(3), ['2 * pi / 3.63', '2 π ÷ 3,63', 'sqrt ( 3 )', '√(1 + 2)'], .01],
        [3 * Math.PI, ['3pi', '3 π', '3 * pi']],
        [3.375, ['(3/2)^3', '1.5 × (3/2)^2', '27 / 8']],
        [0, ['cos(pi/2)', 'sin(−π)', 'cos( 3 * π / 2 )', 'sin(2pi)']],
        [1, ['sin(π / 2)', 'cos(0)', '1 / 2 + .5', '3 × (1 / 3)']],
        [512, ['2^3^2']],
        [-4, ['-2^2', '2 * (1 - 3)']],
        [.25, ['2 ^ -2', '(-1/2)^2']],
        [2000 * Math.sin(Math.PI / 3600), ['2000 * sin(pi/3600)'], .00001]
    ]) {
        for (const text of valid) assert.equal(grade({ answer, tolerance }, text), 'correct', text);
    }
});

test('arithmetic on rationals keeps inclusive bounds without losing precision', () => {
    for (const text of ['1 + 0.01', '(3 - 0.03)/3', '0.1^2 + 1', '0.1+0.2+0.7']) {
        assert.equal(grade({answer:1, tolerance:.01}, text), 'correct', text);
    }
    for (const text of ['1.01 + 1e-30', '(0.99 - 1e-20) / 1', '1 + 1/100 + 2^-2 / 1e50',
        '1.01 + cos(pi/2) + 1e-30', 'sqrt(1) + .01 + 1e-30']) {
        assert.equal(grade({answer:1, tolerance:.01}, text), 'wrong', text);
    }
});

test('invalid syntax and impossible operations are distinct from wrong and missing', () => {
    const q = {answer:0};
    for (const bad of ['2 cm', '1 2', 'sin 0', '(3', '1/0', '2/(1-1)', 'sqrt(-1)', '1//1',
        '0^-1', '2^50000', '2^2^2^2^2^2', '2^2.00000000000000001', '(1e999^10)^10', '1'.repeat(121), '2e1234',
        '2.3.4', 'pi()', 'console.log(1)', 'Math.sin(0)', 'alert(1)', 'constructor', 'NaN', 'Infinity']) {
        assert.equal(grade(q, bad), 'format', bad);
        assert.equal(numeric(bad, 0), false, bad);
    }
    assert.equal(grade(q, '    '), 'missing');
    assert.equal(grade(q, '1 / 2'), 'wrong');
    assert.equal(grade({check: raw => raw === 'name'}, 'name'), 'correct');
    assert.equal(grade({check: () => false}, 'abc'), 'wrong');
    assert.equal(grade({options:['Yes','No'],answer:0}, '1 - 1'), 'wrong');
});

test('coordinate questions can opt into the same signed decimal pair syntax', () => {
    assert.deepEqual(coordinatePair(' ( −1.20, +.25E+1 ) '), ['-1.20', '+.25e+1']);
    const q = {valid: coordinatePair, check: raw => inDisk(coordinatePair(raw), .08)};
    for (const raw of ['0,0', '(0, 0)', '(−.08, 0)', '4.8e-2, -0.064']) assert.equal(grade(q, raw), 'correct', raw);
    for (const raw of ['0.08, 1e-18', '0.08000000000000001, 0']) assert.equal(grade(q, raw), 'wrong', raw);
    for (const raw of ['(0,0', '0,0)', '0,', '0, 0, 0', '1e309,0', '0x1,0', '0, NaN', '0, 1+1']) {
        assert.equal(grade(q, raw), 'format', raw);
    }
});

test('sphere volume ratios cancel common π before rounding', () => {
    for (const value of ['(6^3*pi)/(4^3*pi)', '(216π)/(64π)', '288*pi/(256*pi/3)']) {
        assert.equal(grade({answer:27/8},value), 'correct', value);
    }
    assert.equal(grade({answer:27/8}, '(216π)/(64π)+1e-20'), 'wrong');
});

test('the pendulum solution notation can be typed directly', () => {
    assert.equal(grade({answer:2.618,tolerance:0.001}, '2000 sin(π/2400)'), 'correct');
    assert.equal(grade({answer:13.35,tolerance:0.005}, '100√(0.110570^2 + 0.074772^2)'), 'correct');
});
