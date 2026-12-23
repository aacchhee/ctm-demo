// Exercise the actual CASText program with controlled parent/iframe ordering.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function board(value, options={}) {
    const name = options.question || 'fold';
    const source = readFileSync(new URL('../../_jsx-3d/stack/' + name + '.xml', import.meta.url),'utf8')
        .split('input-ref-ans1="ans1Ref"]]')[1].split('[[/jsxgraph]]')[0]
        .replace('{#parval#}', name === 'waves' ? '4' : '3');
    class Element extends EventTarget {
        style = {};
        children = [];
        append(...items) { this.children.push(...items); }
        appendChild(item) { this.append(item); }
        hasAttribute(key) { return key === 'readonly' && options.readonly; }
        setAttribute() {}
    }
    const field = new Element(), host = new Element();
    field.value = value;
    const document = {
        getElementById: id => id === 'ans1' ? field : host,
        createElement: () => new Element(),
        hasFocus: () => !!document.activeElement
    };
    const updates = [], styles = {}, elements = {};
    const api = {
        JSXGraph: {initBoard: (id, options) => { styles.board = options; return {update() {}}; }},
        GL3D: {createSurfaceView: () => ({
            create(type, parents, attrs) {
                styles[type] = attrs;
                elements[type] = {setPath: points => updates.push(points), setData() {}};
                return elements[type];
            }
        }), createBoxAxes() {}}
    };
    runInNewContext(source, {
        BOARDID:'board', ans1Ref:'ans1', document, Event,
        ResizeObserver: class { observe() {} },
        ...(options.missing ? {} : {JXG:api})
    });
    const [plot, controls] = host.children[0].children;
    const [,slider,readout,note] = controls.children;
    return {field, document, plot, controls, slider, readout, note, updates, styles, elements};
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
    const {styles, elements} = board('1', {question:'waves'});
    assert.ok(elements.glsurface3d);
    assert.equal(styles.point3d.occlusion.on, elements.glsurface3d);
});

test('the focusable 3D board keeps its rotation instructions at startup', () => {
    for (const question of ['fold', 'flood', 'waves']) {
        const {styles} = board('', {question});
        assert.match(styles.board.title, /Rotate .* arrow keys/);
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
