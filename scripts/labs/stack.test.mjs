// Exercise the actual CASText program with controlled parent/iframe ordering.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function board(value, options={}) {
    const name = options.question || 'fold';
    const source = readFileSync(new URL('../../_jsx-3d/stack/' + name + '.xml', import.meta.url),'utf8')
        .split('input-ref-ans1="ans1Ref"]]')[1].split('[[/jsxgraph]]')[0]
        .replace('{#parval#}', {flood:'2', fold:'3', waves:'4'}[name]);
    class Element extends EventTarget {
        style = {};
        children = [];
        append(...items) { this.children.push(...items); }
        appendChild(item) { this.append(item); }
        hasAttribute(key) { return key === 'readonly' && options.readonly; }
        setAttribute() {}
        setPointerCapture() {}
    }
    const field = new Element(), host = new Element();
    field.value = value;
    const document = {
        getElementById: id => id === 'ans1' ? field : host,
        createElement: () => new Element(),
        hasFocus: () => !!document.activeElement
    };
    const updates = [], turns = [], styles = {}, elements = {};
    const api = {
        JSXGraph: {initBoard: (id, options) => { styles.board = options; return {update() {}}; }},
        GL3D: {occlude(point, settings) {
            point.occlusion = settings;
            return point;
        }, createSurfaceView: () => ({
            create(type, parents, attrs) {
                styles[type] = attrs;
                elements[type] = {setPath: points => updates.push(points), setData() {}};
                return elements[type];
            },
            setView: (...angles) => turns.push(angles)
        }), createBoxAxes() {}, toViewAngles: ({azimuth, elevation}) => ({az:azimuth, el:elevation})}
    };
    runInNewContext(source, {
        BOARDID:'board', ans1Ref:'ans1', document, Event,
        ResizeObserver: class { observe() {} },
        ...(options.missing ? {} : {JXG:api})
    });
    const [plot, controls] = host.children[0].children;
    const [,slider,readout,note] = controls.children;
    return {field, document, plot, controls, slider, readout, note, updates, turns, styles, elements};
}

test('A late Moodle blur message cannot undo a subsequent slider edit', () => {
    const {document, field, slider, readout} = board('1.9');
    document.activeElement = slider;
    slider.value = '2';
    slider.dispatchEvent(new Event('input'));
    field.value = '1.9';
    field.dispatchEvent(new Event('change'));
    assert.equal(slider.value, '2');
    assert.equal(readout.textContent, '2.0');
    assert.equal(field.value, '2');
    document.activeElement = null;
    field.value = '1';
    field.dispatchEvent(new Event('change'));
    assert.equal(slider.value, '1');
});

test('A restored symbolic answer keeps its text and draws the initial profile', () => {
    const {field, updates, readout, slider} = board('6/3', {readonly:true});
    assert.equal(slider.disabled, true);
    assert.equal(field.value, '6/3');
    assert.equal(updates.length, 1);
    assert.equal(readout.textContent, '0.0');
    slider.dispatchEvent(new Event('input'));
    assert.equal(field.value, '6/3');
});

test('A missing external Moodle script leaves a typed-answer fallback', () => {
    const {field, controls, plot} = board('2', {missing:true});
    assert.match(plot.textContent, /type your answer/);
    assert.equal(controls.style.display, 'none');
    assert.equal(field.value, '2');
});

test('Focusing a slider without moving it keeps a typed expression', () => {
    const {field, slider, document} = board('6/3');
    document.activeElement = slider;
    field.dispatchEvent(new Event('change'));
    assert.equal(field.value, '6/3');
});

test('the cut has a fine continuous foreground and a fainter dashed background', () => {
    const line = board('1').styles.polyline3d;
    assert.ok(line.strokeWidth <= 2);
    assert.ok(!line.dash);
    assert.deepEqual(Array.from(line.occlusion.dash), [4, 4]);
    assert.ok(line.occlusion.opacity < 0.7 && line.occlusion.width < 1);
});

test('the wave buoy uses its own sheet for visibility at the sharp node', () => {
    const {elements} = board('1', {question:'waves'});
    assert.ok(elements.glsurface3d);
    assert.equal(elements.point3d.occlusion.on, elements.glsurface3d);
});

test('the focusable 3D board keeps its rotation instructions at startup', () => {
    for (const question of ['fold', 'flood', 'waves']) {
        const {styles} = board('', {question});
        assert.match(styles.board.title, /Rotate .* arrow keys/);
    }
});

test('a second finger ends the turn of a 3D board', () => {
    for (const question of ['fold', 'flood', 'waves']) {
        const {plot, turns} = board('1', {question});
        const touch = (type, pointerId, clientX) => plot.dispatchEvent(Object.assign(new Event(type), {
            pointerId, isPrimary:pointerId === 1, button:0, pointerType:'touch', clientX, clientY:0
        }));
        const turn = () => {
            touch('pointerdown', 1, 0);
            touch('pointermove', 1, 20);
        };
        turn();
        assert.equal(turns.length, 1);
        touch('pointerdown', 2, 90);
        touch('pointermove', 1, 10);
        touch('pointermove', 2, 100);
        assert.equal(turns.length, 1, question + ' turns during a pinch');
        turn();
        assert.equal(turns.length, 2, question + ' does not turn after a pinch');
    }
});

test('only refer to a previous slider position after a representable answer', () => {
    const {field, note} = board('6/3');
    assert.match(note.textContent, /cannot show/i);
    assert.doesNotMatch(note.textContent, /last slider position/i);
    for (const text of ['2', '6/3']) {
        field.value = text;
        field.dispatchEvent(new Event('change'));
    }
    assert.match(note.textContent, /last slider position/i);
});

// The first question test of an export holds the teacher's answer.
const exports = ['flood', 'fold', 'waves'].map(question => {
    const xml = readFileSync(new URL('../../_jsx-3d/stack/' + question + '.xml', import.meta.url),'utf8');
    return {question, prompt:xml.split('[[jsxgraph')[0], answer:Number(xml.match(/<value>RAW:(.+?)</)[1])};
});
const exact = exports.filter(({prompt}) => /\bexact\b/.test(prompt));

test('a slider skips the answer of a question for an exact value and reaches both sides', () => {
    assert.deepEqual(exact.map(({question}) => question), ['flood', 'fold']);
    for (const {question, answer} of exact) {
        const {slider, field, readout, note} = board('', {question});
        const said = [];
        // Whole steps, since adding 0.3 repeatedly could hide a hit in rounding noise.
        const steps = (slider.max-slider.min)/slider.step, last = Math.round(steps);
        assert.ok(Math.abs(steps-last) < 1e-9, question + ' cannot reach the end of its slider');
        for (let i=0;i<=last;i++) {
            slider.value = String(+(slider.min*1 + i*slider.step).toFixed(6));
            slider.dispatchEvent(new Event('input'));
            const x = Number(field.value);
            assert.ok(Math.abs(x-answer) > 0.05, question + ' slider step ' + i + ' is the answer ' + answer);
            assert.equal(Number(readout.textContent), x);
            said.push([x, note.textContent]);
        }
        const below = said.filter(([x]) => x < answer), above = said.filter(([x]) => x > answer);
        assert.ok(below.length > 2 && above.length > 2);
        // A typed answer is drawn with the words of its neighbours.
        field.value = String(answer);
        field.dispatchEvent(new Event('change'));
        assert.equal(field.value, String(answer));
        assert.equal(readout.textContent, answer.toFixed(1));
        assert.ok([below.at(-1)[1], above[0][1]].includes(note.textContent), note.textContent);
    }
});

test('a restored answer between two slider steps is drawn and keeps its text', () => {
    for (const [question, value] of [['flood', '4.1'], ['fold', '1.9'], ['flood', '4'], ['fold', '2']]) {
        for (const readonly of [false, true]) {
            const {field, slider, readout, document} = board(value, {question, readonly});
            assert.equal(readout.textContent, Number(value).toFixed(1));
            document.activeElement = slider;
            field.dispatchEvent(new Event('change'));
            assert.equal(field.value, value);
        }
    }
});
