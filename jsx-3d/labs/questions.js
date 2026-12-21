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
    box.append(el('strong', 'lab-tag', 'First prediction'), el('p', '', question.prompt));
    const choices = el('div', 'lab-actions');
    for (const option of question.options) {
        choices.append(button(option, () => begin(option), 'choice'));
    }
    choices.append(button('Skip prediction', () => begin(''), 'link'));
    box.append(choices);
    return box;
}

// Responses stay in this page only. Preserve the first attempt and mark a
// transfer response as assisted if a hint or explanation came first.
export function questions(container, lab, {mark, review}) {
    let point;
    const sections = [];
    for (const [id, title, lead] of [
        ['practice', 'Check your reasoning', 'Use the settings in each question. For numbers you can enter a decimal, a fraction, 3pi or sqrt(2).'],
        ['transfer', 'Try a new case', 'Each new question opens after a first attempt or a solution. Use the settings in the question.']
    ]) {
        const section = el('section', 'lab-checks');
        section.id = id;
        const heading = el('h2', '', title);
        const tally = el('span', 'lab-tally');
        const intro = el('p', '', lead);
        const results = [];
        const staged = id === 'transfer';
        heading.append(tally);
        section.append(heading, intro);
        const update = () => {
            tally.textContent = results.filter(r => r.correct).length + ' / ' + results.length + ' correct';
        };
        lab[id].forEach((q, i) => {
            const result = {correct:false};
            results.push(result);
            const form = el('form', 'lab-item');
            form.autocomplete = 'off';
            // Later transfer prompts can contain an earlier problem's key.
            // Show the next only after a first attempt or explicit reveal.
            form.hidden = staged && i > 0;
            const advance = () => {
                if (staged && form.nextElementSibling) form.nextElementSibling.hidden = false;
            };
            const fields = el('fieldset');
            fields.append(el('legend', '', (i + 1) + '. ' + q.prompt));
            const actions = el('div', 'lab-actions');
            const feedback = el('p', 'lab-feedback');
            feedback.setAttribute('role', 'status');
            const first = el('p', 'lab-first');
            const reveal = el('p', 'lab-solution');
            reveal.setAttribute('aria-live','polite');
            let assisted = false;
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
                input.setAttribute('aria-label', isPoint ? 'Map coordinates x, y' : 'Answer' + (q.unit ? ' in ' + q.unit : ''));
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
            form.addEventListener('input', invalidate);
            const check = el('button', 'lab-btn primary', 'Check');
            check.type = 'submit';
            const hint = () => typeof q.hint === 'function' ? q.hint(raw()) : q.hint;
            actions.append(check, button('Hint', () => {
                assisted = true;
                feedback.textContent = hint();
            }), button('Show solution', () => {
                assisted = true;
                reveal.textContent = q.explanation;
                if (staged) {
                    review();
                    advance();
                }
            }, 'link'));
            form.addEventListener('submit', event => {
                event.preventDefault();
                const text = raw();
                const score = grade(q, text);
                if (score === 'missing') {
                    feedback.textContent = 'Enter an answer first.';
                    return;
                }
                result.correct = score === 'correct';
                form.dataset.result = score;
                if (!attempted && id === 'transfer') {
                    first.textContent = (assisted ? 'First try after a hint or solution' : 'First try before hints on this question') +
                        ' · ' + asText(text) + (result.correct ? ' · correct' : ' · revise');
                }
                attempted = true;
                advance();
                feedback.textContent = result.correct ? 'Correct. ' + q.explanation : 'Try again. ' + hint();
                reveal.textContent = '';
                update();
            });
            form.append(fields, actions, feedback, reveal, first);
            section.append(form);
        });
        update();
        sections.push(section);
    }
    container.replaceChildren(...sections);
    return {syncPoint(value) {point?.(value);}};
}
