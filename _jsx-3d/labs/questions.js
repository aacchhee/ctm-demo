import { grade } from './answers.js';

export function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}
export function button(text, action, style = 'minor') {
    const b = el('button', 'lab-btn ' + style, text);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
}

export function prediction(question, begin) {
    const box = el('div', 'lab-predict');
    box.append(el('strong', 'lab-tag', 'After the first experiment'), el('p', '', question.prompt));
    const choices = el('div', 'lab-actions');
    for (const option of question.options) {
        choices.append(button(option, () => begin(option), 'choice'));
    }
    box.append(el('p', '', 'Choose an idea to test or go straight to measuring. Your choice is ungraded.'));
    box.append(choices);
    return box;
}

// Responses stay in this page only. Preserve the first attempt and mark a
// transfer response as assisted if a hint or explanation came first.
export function questions(container, lab, {mark, task}) {
    let point;
    const sections = [];
    for (const [id, title, lead] of [
        ['practice', 'Check your reasoning', 'Solve each question or open its solution to see the next one. The score counts your current correct answers, including retries.'],
        ['transfer', 'Try a new case', 'Use the new givens in each question. Try to justify your prediction before checking. You can revise it afterwards.']
    ]) {
        const section = el('section', 'lab-checks');
        section.id = id;
        const heading = el('h2', '', title);
        const tally = el('span', 'lab-tally');
        const intro = el('p', '', lead);
        const results = [];
        const record = el('p','lab-progress');
        heading.append(tally);
        section.append(heading, intro, record);
        const formats = el('details','lab-formats');
        formats.append(el('summary','','How to enter an answer'),
            el('p','','Enter numbers without units. You can use decimals, fractions, + − * /, parentheses, integer powers from −16 to 16, pi, sqrt(), sin() and cos() in radians. For example, (3/2)^2 and 2*pi are valid. For coordinates, separate the numbers with a comma and use decimal points.'));
        section.append(formats);
        const update = () => {
            tally.textContent = results.filter(r => r.correct).length + ' / ' + results.length + ' correct';
            record.textContent = results.filter(r => r.independent).length + ' correct on the first try without help · ' +
                results.filter(r => r.helped).length + ' with help before checking';
        };
        lab[id].forEach((q, i) => {
            const result = {correct:false};
            results.push(result);
            const form = el('form', 'lab-item');
            form.autocomplete = 'off';
            // Later prompts can contain an earlier problem's key.
            // Show the next only after success or explicit reveal.
            form.hidden = i > 0;
            const advance = () => {
                if (form.nextElementSibling) form.nextElementSibling.hidden = false;
            };
            const fields = el('fieldset');
            fields.append(el('legend', '', (i + 1) + '. ' + q.prompt));
            const method = el('p','lab-method', q.method);
            const kind = el('span','lab-tag',q.kind);
            const guide = el('div','lab-instruction');
            guide.append(kind, method);
            if (q.preset) guide.append(button('Load on plots', () => task(q,form,i+1), 'minor lab-load'));
            fields.append(guide);
            const pair = !!q.valid;
            const actions = el('div', 'lab-actions');
            const feedback = el('p', 'lab-feedback');
            feedback.setAttribute('role', 'status');
            const first = el('p', 'lab-first');
            const reveal = el('p', 'lab-solution');
            reveal.setAttribute('aria-live','polite');
            let attempted = false;
            const raw = () => String(new FormData(form).get('response') ?? '').trim();
            const asText = text => q.options ? q.options[Number(text)] : text + (q.unit ? ' ' + q.unit : '');
            const invalidate = () => {
                result.correct = false;
                form.removeAttribute('data-result');
                feedback.textContent = '';
                reveal.textContent = '';
                update();
            };
            if (q.options) {
                for (const [j, opt] of q.options.entries()) {
                    const label = el('label','lab-radio');
                    const input = el('input');
                    Object.assign(input, {name:'response', type:'radio', value:String(j)});
                    label.append(input, el('span', '', opt));
                    fields.append(label);
                }
            } else {
                const input = el('input');
                const line = el('div', 'lab-entry');
                const isPoint = q.response === 'point';
                Object.assign(input, {type:'text', name:'response', maxLength:120,
                    placeholder:q.placeholder || (isPoint ? 'x, y' : 'Your answer')});
                input.setAttribute('aria-label', pair ? 'Coordinates ' + q.placeholder : 'Answer' + (q.unit ? ' in ' + q.unit : ''));
                if (pair) fields.append(el('small','lab-pair','Enter two coordinates separated by a comma. Use decimal points.'));
                line.append(input);
                if (q.unit) line.append(el('span', '', q.unit));
                if (q.tolerance) line.append(el('small', '', '± ' + q.tolerance));
                fields.append(line);
                if (isPoint) {
                    input.addEventListener('input', () => mark(input.value));
                    point = value => {
                        if (input.value === value) return;
                        input.value = value;
                        invalidate();
                    };
                    line.append(button('Clear', () => {
                        point('');
                        mark('');
                        input.focus();
                    }, 'link'));
                }
            }
            fields.addEventListener('input', invalidate);
            const why = el('label','lab-reason');
            if (id === 'transfer') {
                const reason = el('textarea');
                reason.rows = 2;
                reason.placeholder = 'Optional · use a measurement, equation or sketch description';
                why.append(el('span','','Why do you expect this?'), reason);
            }
            const help = () => {
                if (!attempted) {
                    result.helped = true;
                    first.textContent = 'Help used before the first check';
                    update();
                }
            };
            const check = el('button', 'lab-btn primary', 'Check');
            check.type = 'submit';
            const hint = () => typeof q.hint === 'function' ? q.hint(raw()) : q.hint;
            actions.append(check, button('Hint', () => {
                help();
                feedback.textContent = hint();
            }), button('Show solution', () => {
                help();
                reveal.textContent = q.explanation;
                advance();
            }, 'link'));
            form.addEventListener('submit', event => {
                event.preventDefault();
                const text = raw();
                const score = grade(q, text);
                if (score === 'missing') {
                    feedback.textContent = 'Enter an answer first.';
                    return;
                }
                if (score === 'format') {
                    feedback.textContent = pair ? 'Enter two coordinates as ' + q.placeholder + ' using decimal numbers in the allowed range.' :
                        'Check the format. Use a number or expression without units, for example 2*pi. See “How to enter an answer” above.';
                    return;
                }
                result.correct = score === 'correct';
                form.dataset.result = score;
                if (!attempted) {
                    result.independent = result.correct && !result.helped;
                    first.textContent = (result.helped ? 'First try after a hint or solution' : 'First try before hints on this question') +
                        ' · ' + asText(text) + (result.correct ? ' · correct' : ' · revise');
                    const reason = why.querySelector('textarea')?.value.trim();
                    if (reason) first.textContent += ' · ' + reason;
                }
                attempted = true;
                if (result.correct) advance();
                feedback.textContent = result.correct ? 'Correct. ' + q.explanation : 'Try again. ' + hint();
                reveal.textContent = '';
                update();
            });
            form.append(fields);
            if (id === 'transfer') form.append(why);
            form.append(actions, feedback, reveal, first);
            section.append(form);
        });
        update();
        sections.push(section);
    }
    const [practice, transfer] = sections;
    transfer.hidden = true;
    transfer.tabIndex = -1;
    const more = button('Try a new case →', () => {
        transfer.hidden = false;
        more.hidden = true;
        transfer.focus({preventScroll:true});
        transfer.scrollIntoView({block:'start'});
    }, 'primary lab-transfer');
    practice.append(more);
    container.replaceChildren(...sections);
    return {syncPoint(value) {point?.(value);}};
}
