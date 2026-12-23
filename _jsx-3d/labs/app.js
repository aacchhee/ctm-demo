import {guide} from './guide.js';
import {createView} from './view.js';
import {button, el, prediction, questions} from './questions.js';

const $ = selector => document.querySelector('#lab ' + selector);
const number = x => String(+x.toFixed(6));
const seconds = ms => ms / 1000;

// During playback retain the painted traces underneath moving markers. Compare
// with the complete authored SVG so a changed curve, label or group also updates.
function updatePlot(node, next) {
    if (node.isEqualNode(next)) return;
    if (node.nodeName !== next.nodeName || !node.childNodes.length ||
        node.childNodes.length !== next.childNodes.length) {
        node.replaceWith(next);
        return;
    }
    for (const name of node.getAttributeNames()) {
        if (!next.hasAttribute(name)) node.removeAttribute(name);
    }
    for (const {name, value} of next.attributes) {
        if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    }
    // Replacing a child detaches it from next, so traverse from the end.
    for (let i = node.childNodes.length - 1; i >= 0; i--) {
        updatePlot(node.childNodes[i], next.childNodes[i]);
    }
}

// Only the lesson module supplies SVG markup. Values in model state originate
// from bounded numeric controls or authored options, never URL parameters.
export function mount(lab) {
    const board = $('.lab-board');
    const graphic = $('.lab-graphic');
    const metrics = $('.lab-metrics');
    const controls = $('.lab-controls');
    const panel = $('.lab-panel');
    const quiz = $('.lab-quiz');
    const predictionBox = $('.lab-prediction');
    const clock = lab.clock;
    const intro = lab.lesson.start;
    const stops = intro.stops.map(({t, label}) => {
        const stop = button(label, () => set('t',t));
        $('.lab-stops').append(stop);
        return stop;
    });
    const measured = el('strong');
    const meter = {
        railway: 'Upward component', knot: 'Turn around the hole',
        valley: 'Bead position (x, y)', bifurcation: 'Bead position (x, y)'
    };
    $('.lab-reading').append(meter[lab.id] || intro.metric, ' ', measured);
    let exploring, task, investigation;
    const maths = $('.lab-maths');
    const focus = node => {
        node.focus({preventScroll:true});
        node.scrollIntoView({block:'start', behavior:'instant'});
    };
    let animation = 0;
    const view = createView(board, () => !!animation);
    const settings = [];
    const maxTime = () => typeof clock.max === 'function' ? clock.max(s) : clock.max;
    const defaults = () => Object.fromEntries(lab.controls.map(c => [c.key, c.value]));
    let s, model, answers, active, play, slider, timeValue;
    let last = 0, elapsed = 0;
    let contact = null;
    let lastGraphic = '';
    const update = (key, previous) => {
        model.change?.(s, key, previous);
        if (clock) {
            s.t = Math.max(0, Math.min(maxTime(), s.t));
            slider.max = maxTime();
            slider.value = s.t;
            timeValue.max = slider.max;
            if (active !== timeValue) timeValue.value = number(s.t);
        }
        for (const {label, c, inputs} of settings) {
            label.hidden = Boolean(c.when && !c.when(s));
            for (const input of inputs) {
                if (input !== active) input.value = s[c.key];
            }
        }
        const frame = model.frame(s);
        view.draw(frame.scene, key === 't');
        if (frame.graphic !== lastGraphic) {
            if ((key === 't' || key === 'graphic') && graphic.querySelector('[data-trace]')) {
                const template = document.createElement('template');
                template.innerHTML = frame.graphic;
                updatePlot(graphic.firstElementChild, template.content.firstElementChild);
            } else {
                graphic.innerHTML = frame.graphic;
            }
            lastGraphic = frame.graphic;
        }
        $('.lab-caption').textContent = frame.caption || '';
        if (exploring) {
            measured.textContent = frame.metrics.find(([key]) => key === intro.metric)[1];
            const i = intro.stops.findIndex(stop => Math.abs(stop.t - s.t) < 1e-7);
            stops.forEach((stop,j) => stop.setAttribute('aria-pressed',String(i === j)));
            const notice = intro.stops[i]?.notice || 'Use the marked values to compare two moments in the experiment.';
            if ($('.lab-notice').textContent !== notice) $('.lab-notice').textContent = notice;
        } else {
            $('.lab-note').textContent = frame.note || '';
            metrics.replaceChildren(...frame.metrics.map(([key,value]) => {
                const cell = el('div');
                cell.append(el('dt','',key),el('dd','',value));
                return cell;
            }));
        }
        if (!exploring && (key === 'graphic' || key === 'reset') && model.point) answers?.syncPoint(model.point(s));
    };
    function pause() {
        if (animation) cancelAnimationFrame(animation);
        animation = 0;
        if (play) play.textContent = 'Play';
        play?.removeAttribute('data-playing');
    }
    function tick(now) {
        const dt = Math.max(0, Math.min(0.12, seconds(now - last))) * (clock.speed ?? 1);
        last = now;
        const previous = {...s};
        const limit = maxTime();
        // Keep sub-step time between animation frames. The rendered state,
        // data, and slider must all cross a threshold on the same step.
        elapsed += dt;
        if (clock.loop && elapsed >= limit) elapsed %= limit;
        const steps = Math.floor(elapsed / clock.step + 1e-9);
        s.t = Math.min(limit, +(steps * clock.step).toFixed(8));
        if (s.t !== previous.t) update('t', previous);
        if ((!clock.loop && s.t >= limit) || limit <= 0) pause();
        else animation = requestAnimationFrame(tick);
    }
    function set(key, value) {

        pause();
        const previous = {...s};
        s[key] = value;
        update(key, previous);
    }
    function load(preset, key = 'preset') {
        pause();
        const previous = s;
        s = {...defaults(), t:0, predicted:true, review:false, ...preset};
        update(key, previous ?? {...s});
    }
    function reset() {
        model = lab.create();
        load({}, 'reset');
    }
    function showTrial(trial) {
        exploring = trial;
        for (const name of ['.lab-start','.lab-comparison','.lab-after-start']) $(name).hidden = !trial;
        for (const node of [$('.lab-route'),$('.lab-caption'),metrics,panel]) node.hidden = trial;
        controls.disabled = trial;
        graphic.classList.toggle('interactive', !trial && !!model.interact);
    }
    function workedExample() {
        pause();
        maths.hidden = false;
        focus(maths);
    }
    function practice() {
        pause();
        if (!answers) {
            answers = questions(quiz, lab, {
                task,
                mark(raw) {
                    pause();
                    model.setPoint(s, raw);
                    update('point', {...s});
                }
            });
        }
        quiz.hidden = false;
        if ($('.lab-stack')) $('.lab-stack').hidden = false;
        focus(quiz);
    }
    function begin(choice) {
        pause();
        showTrial(false);
        if (investigation) {
            // Keep the learner's settings, marks, notes and checked answers intact.
            ({s, model} = investigation);
            maths.hidden = investigation.hideMaths;
            quiz.hidden = investigation.hideQuiz;
            if ($('.lab-stack')) $('.lab-stack').hidden = quiz.hidden;
            investigation = null;
            update('predicted', {...s});
        } else {
            const copy = choice ? 'Your prediction · ' + choice : 'No prediction recorded.';
            model = lab.create();
            task = guide(document.getElementById('lab'), lab, copy, load, pause);
            load(lab.lesson.steps[0].preset);
        }
        focus($('.lab-route'));
    }
    function trial() {
        pause();
        showTrial(true);
        maths.hidden = quiz.hidden = true;
        if ($('.lab-stack')) $('.lab-stack').hidden = true;
        $('.lab-guess').hidden = !!investigation;
        $('.lab-measure').textContent = investigation ? 'Resume measurements' : 'Start measuring →';
        $('.lab-after-start h2').textContent = investigation ? 'Your work is saved on this page' : 'Next, take measurements';
        model = lab.create();
        load(intro.preset);
    }
    function start() {
        answers = task = investigation = null;
        quiz.replaceChildren();
        $('.lab-observation').replaceChildren();
        $('.lab-records').replaceChildren();
        $('.lab-guess').open = $('.lab-model').open = $('.lab-brief').open = false;
        predictionBox.replaceChildren(prediction(lab.prediction, begin));
        trial();
    }
    $('.lab-route').tabIndex = -1;
    $('.lab-measure').onclick = () => begin('');
    $('.lab-replay').onclick = () => {
        investigation = {s,model,hideMaths:maths.hidden,hideQuiz:quiz.hidden};
        trial();
        focus($('.lab-start'));
    };
    $('.lab-explain').onclick = workedExample;
    $('.lab-practise').onclick = practice;
    $('.lab-plots').onclick = () => focus($('.lab-focus'));
    $('.lab-new').onclick = () => {
        start();
        view.reset();
        focus($('.lab-start'));
    };
    $('.lab-view-buttons').append(
        button('−', () => view.zoom(.84)), button('+', () => view.zoom(1/.84)),
        button('Reset view', () => view.reset()));
    for (const [i, label] of ['Zoom out', 'Zoom in'].entries()) {
        $('.lab-view-buttons').children[i].setAttribute('aria-label', label);
    }
    function bindNumber(input, key) {
        input.inputMode = 'decimal';
        input.onfocus = pause;
        input.oninput = () => {
            if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) return;
            active = input;
            set(key, input.valueAsNumber);
            active = undefined;
        };
        input.onblur = () => {input.value = number(s[key]);};
    }
    if (clock) {
        const bar = el('div', 'lab-clock');
        play = button('Play', () => {
            if (animation) return pause();
            if (s.t >= maxTime()) set('t', 0);
            play.textContent = 'Pause';
            play.dataset.playing = '';
            elapsed = s.t;
            last = performance.now();
            animation = requestAnimationFrame(tick);
        }, 'primary');
        slider = el('input');
        Object.assign(slider, {type:'range', min:0, step:clock.step});
        slider.setAttribute('aria-label',clock.label || 'Time');
        slider.addEventListener('input', () => set('t', slider.valueAsNumber));
        const reading = el('label','lab-time');
        timeValue = el('input');
        Object.assign(timeValue, {type:'number', min:0, step:clock.step});
        timeValue.setAttribute('aria-label', (clock.label || 'Time') + ' value' + (clock.unit ? ' in ' + clock.unit : ''));
        bindNumber(timeValue, 't');
        reading.append(timeValue, ' ' + (clock.unit || ''));
        bar.append(play, button('Step', () => set('t', Math.min(maxTime(), +(s.t + clock.step).toFixed(8)))),
            el('span','',clock.label || 'Time'), slider, reading);
        $('.lab-work').prepend(bar);
    }
    const rows = el('div', 'lab-settings');
    for (const c of lab.controls) {
        const label = el('div', 'lab-setting');
        const name = c.label + (c.unit ? ' (' + c.unit + ')' : '');
        const title = el('label','',name);
        title.htmlFor = 'lab-' + c.key;
        label.append(title);
        const inputs = [];
        if (c.options) {
            const select = el('select');
            for (const opt of c.options) select.add(new Option(opt.label, opt.value));
            select.onchange = () => set(c.key, select.value);
            inputs.push(select);
        } else {
            for (const type of ['range','number']) {
                const input = el('input');
                Object.assign(input, {type, min:c.min, max:c.max, step:c.step});
                input.setAttribute('aria-label',name + (type === 'number' ? ' value' : ''));
                if (type === 'number') bindNumber(input, c.key);
                else input.oninput = () => set(c.key, input.valueAsNumber);
                inputs.push(input);
            }
        }
        inputs[0].id = title.htmlFor;
        label.append(...inputs);
        rows.append(label);
        settings.push({c, inputs, label});
    }
    controls.append(rows, button('Reset experiment', reset, 'link'));
    const drag = event => {
        const svg = graphic.querySelector('svg');
        const transform = svg?.getScreenCTM();
        if (!transform) return;
        const p = new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
        const previous = {...s};
        model.interact(s, p.x, p.y, contact.target);
        update('graphic', previous);
    };
    graphic.addEventListener('pointerdown', event => {
        if (exploring || !model.interact || !event.isPrimary || event.button !== 0) return;
        const touch = event.pointerType === 'touch';
        contact = {id:event.pointerId, target:event.target, x:event.clientX, y:event.clientY, pending:touch};
        graphic.setPointerCapture(event.pointerId);
        if (!touch) {
            pause();
            drag(event);
        }
    });
    graphic.addEventListener('pointermove', event => {
        if (contact?.id !== event.pointerId) return;
        // A touch can become page scroll or pinch. Wait for a horizontal
        // gesture or a completed tap before changing a student's answer.
        if (contact.pending) {
            const dx = Math.abs(event.clientX - contact.x);
            const dy = Math.abs(event.clientY - contact.y);
            if (Math.max(dx,dy) < 8) return;
            if (dy >= dx) {
                contact = null;
                return;
            }
            pause();
            contact.pending = false;
        }
        drag(event);
    });
    graphic.addEventListener('pointerup', event => {
        if (contact?.id === event.pointerId && contact.pending) {
            pause();
            drag(event);
        }
        contact = null;
    });
    for (const action of ['pointercancel','lostpointercapture']) {
        graphic.addEventListener(action, () => {contact = null;});
    }
    document.addEventListener('visibilitychange', () => {if (document.hidden) pause();});
    window.addEventListener('pagehide', e => {
        pause();
        if (!e.persisted) view.destroy();
    });
    start();
    document.getElementById('lab').dataset.ready = 'true';
}
