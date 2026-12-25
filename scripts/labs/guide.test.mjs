import assert from 'node:assert/strict';
import {test} from 'node:test';
import {grade} from '../../_jsx-3d/labs/answers.js';

for (const id of 'pendulums valley bifurcation springs waves flood scan knot railway'.split(' ')) {
    test(id + ' gives a reproducible route from observation to reasoning', async () => {
        const lab = (await import('../../_jsx-3d/labs/' + id + '.js')).default;
        const {lesson} = lab;
        for (const key of ['given','find','read','bridge']) assert.ok(lesson?.[key]?.trim(), key);
        assert.ok(lesson.steps.length >= 2 && lesson.steps.length <= 3);
        for (const step of lesson.steps) {
            for (const key of ['title','action','record']) assert.ok(step[key]?.trim(), key);
        }
        for (const question of [...lab.practice,...lab.transfer]) {
            assert.match(question.kind, /^(Read|Measure|Calculate|Predict|Explain)$/);
            assert.ok(question.method?.trim());
            assert.equal(grade(question, question.exampleAnswer ?? question.answer), 'correct', question.prompt);
        }
        const defaults = Object.fromEntries(lab.controls.map(c => [c.key, c.value]));
        const model = lab.create();
        let current = {...defaults, t:0, predicted:true, review:false};
        model.change?.(current, 'reset', {...current});
        for (const {preset} of [...lesson.steps, ...lab.practice]) {
            if (!preset) continue;
            const next = {...defaults, t:0, predicted:true, review:false, ...preset};
            for (const key of Object.keys(preset)) assert.ok(key === 't' || key in defaults, key);
            model.change?.(next, 'preset', current);
            const max = typeof lab.clock.max === 'function' ? lab.clock.max(next) : lab.clock.max;
            for (const c of [...lab.controls,{key:'t',min:0,max,step:lab.clock.step}]) {
                const v = next[c.key];
                if (c.key in preset) assert.equal(v,preset[c.key],c.key);
                if (c.options) assert.ok(c.options.some(opt => opt.value === v), c.key);
                else {
                    assert.ok(v >= c.min && v <= c.max, [c.key,v,c.min,c.max]);
                    const n = (v-c.min)/c.step;
                    assert.ok(Math.abs(n-Math.round(n)) < 1e-6, [c.key,v,c.step]);
                }
            }
            assert.ok(model.frame(next).metrics.length);
            current = next;
        }
    });
}

test('both saddle descriptions give the five visible contour heights', async () => {
    const {readFile} = await import('node:fs/promises');
    for (const page of ['plot3d', 'authoring']) {
        const text = await readFile(new URL('../../_jsx-3d/' + page + '.qmd', import.meta.url), 'utf8');
        assert.match(text, /fallback="The saddle [^"]*five level curves/, page);
    }
});

test('dependency instructions link to the demo core and identify upstream fixes', async () => {
    const {readFile} = await import('node:fs/promises');
    const guide = await readFile(new URL('../../_jsx-3d/maintainers.qmd', import.meta.url), 'utf8');
    const updates = guide.split('### Updating a dependency')[1].split('\n2.')[0];
    assert.ok(updates.includes('https://github.com/aacchhee/jsxgraph/tree/candidate/course-2027-01-repairs'));
    assert.ok(guide.includes("JXG.GL3D.occlude("));
    assert.ok(guide.includes("jsxgraph-scene.js"));
    assert.ok(!guide.includes("ctm-demo/blob/feature/"));
    for (const number of [956, 957, 958]) {
        assert.ok(guide.includes('https://github.com/jsxgraph/jsxgraph/pull/' + number));
    }
});
