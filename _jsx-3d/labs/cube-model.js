// Fixed axes +x right, +y back, +z up. Each face is read left-to-right,
// top-to-bottom from outside, as on a net with U above F and D below F.
export const COLORS = Object.freeze({
    U: '#f8fafc', R: '#f13746', F: '#0eb87c', D: '#ffda32', L: '#ff8b26', B: '#2480ed'
});

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const neg = v => v.map(x => -x);
// Outward normal, direction of increasing column and increasing row.
const frames = {
    U: [Z, X, neg(Y)], R: [X, Y, neg(Z)], F: [neg(Y), X, neg(Z)],
    D: [neg(Z), X, Y], L: [neg(X), neg(Y), neg(Z)], B: [Y, neg(X), neg(Z)]
};
const keys = Object.keys(frames);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// The renderer uses these same slots throughout a turn. Several stickers can
// share one little cube at position p, but each has a different normal n.
export const slots = keys.flatMap(face => {
    const [n, right, down] = frames[face];
    return Array.from({ length: 9 }, (_, index) => {
        const x = index % 3 - 1, y = Math.floor(index / 3) - 1;
        const p = n.map((a, i) => a + right[i] * x + down[i] * y);
        return { face, index, p, n, right, down };
    });
});

function check(move) {
    if (typeof move !== 'string' || !/^[URFDLB]'?$/.test(move)) throw RangeError('Invalid turn: ' + move);
}

export function inverse(move) {
    check(move);
    return move.length === 1 ? move + "'" : move[0];
}

// Clockwise seen from outside means a negative right-hand rotation. At
// completion use exact integer coefficients, so model turns never drift.
export function rotation(move, fraction = 1) {
    check(move);
    const n = frames[move[0]][0];
    const direction = move.length === 1 ? -1 : 1;
    const angle = fraction * Math.PI / 2;
    const s = direction * (fraction === 1 ? 1 : Math.sin(angle));
    const c = fraction === 1 ? 0 : Math.cos(angle);
    function rotate(v) {
        const parallel = (1 - c) * dot(n, v);
        return v.map((x, i) => {
            const j = (i + 1) % 3, k = (i + 2) % 3;
            return x * c + n[i] * parallel + s * (n[j] * v[k] - n[k] * v[j]);
        });
    }
    return { rotate, moves: p => dot(p, n) === 1 };
}

const destination = new Map(slots.map(({ p, n }, i) => [String([p, n]), i]));
const permutations = new Map();
for (const face of keys) {
    for (const move of [face, inverse(face)]) {
        const { rotate, moves } = rotation(move);
        permutations.set(move, slots.map(({ p, n }, i) =>
            moves(p) ? destination.get(String([rotate(p), rotate(n)])) : i));
    }
}

export class Cube {
    #stickers = slots.map(slot => slot.face);

    reset() {
        this.#stickers = slots.map(slot => slot.face);
        return this;
    }

    turn(move) {
        check(move);
        const old = this.#stickers;
        this.#stickers = new Array(54);
        permutations.get(move).forEach((to, from) => { this.#stickers[to] = old[from]; });
        return this;
    }

    solved() {
        return this.#stickers.every((color, i) => color === slots[i].face);
    }

    faces() {
        return Object.fromEntries(keys.map((face, i) => [face, this.#stickers.slice(9 * i, 9 * i + 9)]));
    }
}

// No immediate undos, repeats, or commuting turns on opposite faces.
export function scramble(length = 20) {
    if (!Number.isSafeInteger(length) || length < 0) throw RangeError('Expected a nonnegative scramble length');
    const moves = [];
    let last;
    while (moves.length < length) {
        const choices = keys.filter(face => !last || dot(frames[face][0], frames[last][0]) === 0);
        last = choices[Math.floor(Math.random() * choices.length)];
        moves.push(Math.random() < 0.5 ? last : inverse(last));
    }
    return moves;
}
