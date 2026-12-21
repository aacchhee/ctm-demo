import {guide} from './guide.js';
import {createView} from './view.js';
import {button, el, prediction, questions} from './questions.js';

const $ = selector => document.querySelector('#lab ' + selector);
const number = x => String(+x.toFixed(6));
const seconds = ms => ms / 1000;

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
    const view = createView(board);
    const settings = [];
    const maxTime = () => typeof clock.max === 'function' ? clock.max(s) : clock.max;
    const defaults = () => Object.fromEntries(lab.controls.map(c => [c.key, c.value]));
    let s, model, answers, active, play, slider, timeValue;
    let animation = 0;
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
        view.draw(frame.scene);
        if (frame.graphic !== lastGraphic) {
            graphic.innerHTML = frame.graphic;
            lastGraphic = frame.graphic;
        }
        $('.lab-caption').textContent = frame.caption || '';
        $('.lab-note').textContent = s.predicted ? frame.note || '' : '';
        metrics.hidden = !s.predicted;
        if (s.predicted) {
            metrics.replaceChildren(...frame.metrics.map(([key,value]) => {
                const cell = el('div');
                cell.append(el('dt','',key),el('dd','',value));
                return cell;
            }));
        }
        if ((key === 'graphic' || key === 'reset') && model.point) answers?.syncPoint(model.point(s));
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
        if (!s.predicted) return;
        pause();
        const previous = {...s};
        s[key] = value;
        update(key, previous);
    }
    function reset(predicted) {
        pause();
        model = lab.create();
        s = {...defaults(), t:0, predicted, review:false};
        update('reset', {...s});
    }
    function load(preset) {
        pause();
        const previous = s;
        s = {...defaults(), t:0, predicted:true, review:false, ...preset};
        update('preset', previous);
    }
    function begin(choice) {
        const previous = {...s};
        s.predicted = true;
        const copy = choice ? 'Your prediction · ' + choice : 'Exploring without a prediction';
        predictionBox.replaceChildren(el('span', '', copy), button('New attempt', start, 'link'));
        $('.lab-route').hidden = false;
        const task = guide(document.getElementById('lab'), lab, copy, load, pause);
        predictionBox.classList.add('recorded');
        controls.disabled = false;
        panel.hidden = false;
        $('.lab-clock').hidden = false;
        quiz.hidden = false;
        graphic.classList.toggle('interactive', !!model.interact);
        answers = questions(quiz, lab, {
            task,
            mark(raw) {
                pause();
                model.setPoint(s, raw);
                update('point', {...s});
            }
        });
        update('predicted', previous);
        $('.lab-focus').focus({preventScroll:true});
    }
    function start() {
        const sawPrediction = s?.predicted;
        answers = null;
        quiz.replaceChildren();
        $('.lab-route').hidden = true;
        $('.lab-observation').replaceChildren();
        $('.lab-records').replaceChildren();
        quiz.hidden = panel.hidden = $('.lab-clock').hidden = true;
        controls.disabled = true;
        predictionBox.classList.remove('recorded');
        predictionBox.replaceChildren(prediction(lab.prediction, begin));
        graphic.classList.remove('interactive');
        reset(false);
        if (sawPrediction) predictionBox.querySelector('button').focus({preventScroll:true});
    }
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
    controls.append(rows, button('Reset experiment', () => reset(true), 'link'));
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
        if (!s.predicted || !model.interact || !event.isPrimary || event.button !== 0) return;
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
