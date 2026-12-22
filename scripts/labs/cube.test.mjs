import test from 'node:test';
import assert from 'node:assert/strict';
import { Cube, COLORS, inverse, rotation, scramble, slots } from '../../_jsx-3d/labs/cube-model.js';

const names = 'URFDLB';
const state = cube => [...names].map(face => cube.faces()[face].join(''));
const solved = [...names].map(face => face.repeat(9));

test('solved net, independent snapshots, reset and validation', () => {
    const cube = new Cube();
    assert.equal(cube.solved(), true);
    assert.deepEqual(state(cube), solved);
    assert.equal(new Set(Object.values(COLORS)).size, 6);
    cube.faces().U[0] = 'B';
    for (const bad of ['X', "R''", 'U2', '', 'r', 'FF', 1, null]) {
        assert.throws(() => cube.turn(bad), RangeError);
        assert.throws(() => inverse(bad), RangeError);
    }
    assert.deepEqual(state(cube), solved);
    cube.turn('U').turn("F'");
    assert.equal(cube.solved(), false);
    cube.reset();
    assert.deepEqual(state(cube), solved);
});

test('clockwise turns as viewed from outside, including back and bottom', () => {
    // Independent expected nets in URFDLB order. Each row is read directly
    // from the unfolded cube, not through the renderer or the model frames.
    const nets = {
        U: ['UUUUUUUUU', 'BBBRRRRRR', 'RRRFFFFFF', 'DDDDDDDDD', 'FFFLLLLLL', 'LLLBBBBBB'],
        R: ['UUFUUFUUF', 'RRRRRRRRR', 'FFDFFDFFD', 'DDBDDBDDB', 'LLLLLLLLL', 'UBBUBBUBB'],
        F: ['UUUUUULLL', 'URRURRURR', 'FFFFFFFFF', 'RRRDDDDDD', 'LLDLLDLLD', 'BBBBBBBBB'],
        D: ['UUUUUUUUU', 'RRRRRRFFF', 'FFFFFFLLL', 'DDDDDDDDD', 'LLLLLLBBB', 'BBBBBBRRR'],
        L: ['BUUBUUBUU', 'RRRRRRRRR', 'UFFUFFUFF', 'FDDFDDFDD', 'LLLLLLLLL', 'BBDBBDBBD'],
        B: ['RRRUUUUUU', 'RRDRRDRRD', 'FFFFFFFFF', 'DDDDDDLLL', 'ULLULLULL', 'BBBBBBBBB']
    };
    for (const face of names) assert.deepEqual(state(new Cube().turn(face)), nets[face], face);
});

test('four quarter turns and a move followed by its inverse restore a mixed net', () => {
    const cube = new Cube().turn('R').turn('D').turn("F'").turn('B').turn("L'");
    const initial = state(cube);
    for (const face of names) {
        for (const move of [face, inverse(face)]) {
            assert.equal(inverse(inverse(move)), move);
            cube.turn(move).turn(inverse(move));
            assert.deepEqual(state(cube), initial);
            for (let i = 0; i < 4; i++) cube.turn(move);
            assert.deepEqual(state(cube), initial);
        }
    }
});

test("R U R' U' has order six and travels through five distinct unsolved positions", () => {
    const cube = new Cube();
    const seen = new Set();
    for (let i = 1; i <= 6; i++) {
        cube.turn('R').turn('U').turn("R'").turn("U'");
        assert.equal(cube.solved(), i === 6);
        seen.add(state(cube).join(''));
    }
    assert.equal(seen.size, 6);
});

test('a scramble preserves all physical pieces and can be undone in reverse order', () => {
    // Pairs and triples that meet along the seams on an ordinary printed net.
    const pieces = ['U7F1', 'U5R1', 'U1B1', 'U3L1', 'D1F7', 'D5R7', 'D7B7', 'D3L7',
        'F5R3', 'R5B3', 'B5L3', 'L5F3', 'U8F2R0', 'U2R2B0', 'U0B2L0', 'U6L2F0',
        'D2F8R6', 'D8R8B6', 'D6B8L6', 'D0L8F6'];
    const inventory = faces => pieces.map(piece => piece.match(/../g)
        .map(([face, i]) => faces[face][i]).sort().join('')).sort();
    const cube = new Cube(), initial = inventory(cube.faces());
    assert.deepEqual(scramble(0), []);
    assert.throws(() => scramble(-1), RangeError);
    assert.throws(() => scramble(1.5), RangeError);
    assert.equal(scramble().length, 20);
    const moves = scramble(80);
    assert.equal(moves.length, 80);
    for (const [i, move] of moves.entries()) {
        assert.match(move, /^[URFDLB]'?$/);
        if (i) assert.notEqual(names.indexOf(move[0]) % 3, names.indexOf(moves[i - 1][0]) % 3);
        const faces = cube.turn(move).faces();
        for (const face of names) assert.equal(faces[face][4], face);
        assert.deepEqual(inventory(faces), initial);
    }
    for (const move of moves.reverse()) cube.turn(inverse(move));
    assert.equal(cube.solved(), true);
});

test('every animated layer moves exactly 21 stickers rigidly around a fixed centre', () => {
    for (const move of names) {
        const { moves, rotate } = rotation(move, 0.5);
        const moving = slots.filter(({ p }) => moves(p));
        assert.equal(moving.length, 21);
        assert.equal(new Set(moving.map(({ p }) => String(p))).size, 9);
        for (const { p } of moving) {
            const end = rotation(move).rotate(p);
            assert.ok(rotate(rotate(p)).every((x, i) => Math.abs(x - end[i]) < 1e-10));
            assert.ok(end.every(Number.isInteger));
        }
    }
});
