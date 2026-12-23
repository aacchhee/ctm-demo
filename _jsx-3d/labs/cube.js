import { Cube, COLORS, inverse, scramble } from './cube-model.js';
import { createCubeView } from './cube-view.js';

const puzzle = document.querySelector('#puzzle');
const el = name => document.querySelector('#cu-' + name);
const names = { U: 'Up', D: 'Down', L: 'Left', R: 'Right', F: 'Front', B: 'Back' };
const cube = new Cube();
const view = createCubeView(el('board'), cube);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const display = moves => moves.join(' ').replaceAll("'", '′');
const net = {};
const history = [], redo = [];
let busy = false, challenge = '';

for (const [face, name] of Object.entries(names)) {
    const pair = document.createElement('div');
    pair.className = 'cu-pair';
    pair.innerHTML = '<span class="cu-face"><i></i>' + name + '</span>';
    pair.style.setProperty('--color', COLORS[face]);
    for (const clockwise of [true, false]) {
        const move = clockwise ? face : inverse(face);
        const button = document.createElement('button');
        button.dataset.move = move;
        button.textContent = display([move]) + (clockwise ? ' ↻' : ' ↺');
        button.ariaLabel = button.textContent + ' ' + name + (clockwise ? ' clockwise' : ' counterclockwise');
        button.addEventListener('click', () => turn(move));
        pair.append(button);
    }
    el('turns').append(pair);
    const block = document.createElement('div');
    block.style.gridArea = face;
    block.dataset.side = face;
    block.setAttribute('role', 'img');
    net[face] = block;
    el('net').append(block);
    for (let i = 0; i < 9; i++) block.append(document.createElement('span'));
}

function updateHistory() {
    const undo = el('prev'), again = el('next');
    const focused = document.activeElement;
    undo.disabled = history.length === 0;
    again.disabled = redo.length === 0;
    // The board, not the other button: one Enter too many must not redo the moves.
    if ((focused === undo || focused === again) && focused.disabled) el('board').focus({ preventScroll: true });
}

function render() {
    for (const [face, stickers] of Object.entries(cube.faces())) {
        const block = net[face];
        block.ariaLabel = names[face] + ' face, row by row. ' + stickers.join(' ');
        stickers.forEach((key, i) => {
            const cell = block.children[i];
            if (cell.textContent === key) return;
            cell.textContent = key;
            cell.style.background = COLORS[key];
            cell.style.color = 'RB'.includes(key) ? '#07111d' : '#10283c';
        });
    }
    puzzle.dataset.solved = String(cube.solved());
    el('count').textContent = history.length + (history.length === 1 ? ' move' : ' moves');
    updateHistory();
    el('log').textContent = history.length ? (history.length > 15 ? '… ' : '') + display(history.slice(-15)) : '—';
    el('status').textContent = cube.solved() ? (history.length ? 'Solved!' : 'Solved cube')
        : challenge || 'Free play';
    puzzle.dataset.ready = 'true';
}

// One animation owns the stickers at a time. A fast sequence of key presses
// still executes in order. Resolve undo and redo only when their turn arrives.
const queue = [];
async function turn(action) {
    queue.push(action);
    if (busy) return;
    busy = true;
    puzzle.setAttribute('aria-busy', 'true');
    try {
        while (queue.length) {
            const item = queue.shift();
            let move;
            if (item === 'undo') {
                if (!history.length) continue;
                const last = history.pop();
                redo.push(last);
                move = inverse(last);
            } else {
                if (item === 'redo' && !redo.length) continue;
                move = item === 'redo' ? redo.pop() : item;
                if (item !== 'redo') redo.length = 0;
                history.push(move);
            }
            updateHistory();
            await view.turn(move, !reduced.matches && queue.length < 3);
            render();
        }
    } finally {
        busy = false;
        puzzle.setAttribute('aria-busy', 'false');
    }
}

function start(moves, label) {
    queue.length = history.length = redo.length = 0;
    challenge = label;
    cube.reset();
    for (const move of moves) cube.turn(move);
    view.redraw();
    view.home();
    el('starting').replaceChildren();
    if (moves.length) {
        const list = document.createElement('b');
        list.textContent = display(moves);
        el('starting').append('Starting turns ', list);
    }
    render();
}

el('easy').onclick = () => start(['R', 'U', "F'"], 'Three turns');
el('mix').onclick = () => start(scramble(), 'Scrambled');
el('reset').onclick = () => start([], '');
el('prev').onclick = () => turn('undo');
el('next').onclick = () => turn('redo');
el('home').onclick = () => view.home();
for (const btn of puzzle.querySelectorAll('[data-orbit]')) {
    btn.onclick = () => view.orbit(...btn.dataset.orbit.split(',').map(Number));
}
puzzle.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const face = e.key.toUpperCase();
    if (!Object.hasOwn(names, face)) return;
    e.preventDefault();
    if (!e.repeat) turn(e.shiftKey ? inverse(face) : face);
});
render();
