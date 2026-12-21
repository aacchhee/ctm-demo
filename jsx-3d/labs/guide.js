import {button, el} from './questions.js';

// Navigation preserves the experiment. Loading a named setup is a separate
// action so it never overwrites a measurement while the learner is writing.
export function guide(root, lab, prediction, load, pause) {
    const {steps} = lab.lesson;
    const focus = root.querySelector('.lab-focus');
    const observation = root.querySelector('.lab-observation');
    const reflection = root.querySelector('.lab-reflection');
    const records = root.querySelector('.lab-records');
    const notes = [];
    let index = 0;
    reflection.open = false;
    reflection.querySelector('.lab-choice').textContent = lab.prediction.prompt + ' ' + prediction;
    reflection.querySelector('.lab-result').textContent = lab.prediction.result;
    records.replaceChildren();
    observation.replaceChildren();
    for (const step of steps) {
        const field = el('label');
        const note = el('textarea');
        note.rows = 2;
        note.placeholder = 'Optional notes · cleared on reload or New attempt';
        note.autocomplete = 'off';
        const row = el('li');
        const record = () => {row.textContent = step.record + ' — ' + (note.value.trim() || 'No note yet');};
        note.addEventListener('input',record);
        record();
        records.append(row);
        field.append(el('span','lab-tag','Record your observation'), el('span','',step.record), note);
        notes.push(field);
        observation.append(field);
    }
    const actions = el('div','lab-actions');
    observation.append(actions);

    function show(i, move = true) {
        index = i;
        const step = steps[i];
        const title = el('div','lab-subhead');
        const heading = el('h2','',step.title);
        title.append(el('span','lab-tag','Step ' + (i+1) + ' of ' + steps.length));
        if (step.preset) {
            const setup = button('Load step settings', () => {
                load(step.preset);
                status.textContent = 'Settings loaded. ' + step.record;
            }, 'minor lab-setup');
            title.append(setup);
        }
        const status = el('p', 'lab-record-prompt', step.record);
        status.setAttribute('role', 'status');
        focus.replaceChildren(title, heading, el('p','lab-action',step.action), status);
        notes.forEach((field, j) => {field.hidden = j !== i;});
        actions.replaceChildren();
        if (i) actions.append(button('Previous step', () => show(i-1), 'minor lab-back'));
        if (i+1 < steps.length) {
            actions.append(button('Next step', () => show(i+1), 'primary lab-next'));
        } else {
            actions.append(button('Compare observations', () => {
                pause();
                reflection.open = true;
                reflection.querySelector('summary').focus();
            }, 'primary'));
        }
        if (move) {
            pause();
            focus.focus({preventScroll:true});
            focus.scrollIntoView({block:'start'});
        }
    }
    show(0, false);
    return function task(q, form, number) {
        load(q.preset);
        const box = el('div','lab-task');
        const back = button('Return to question ' + number, () => {
            show(index,false);
            pause();
            form.querySelector('input:checked, input').focus({preventScroll:true});
            form.scrollIntoView({block:'center'});
        }, 'primary lab-return');
        box.append(el('span','lab-tag','Practice ' + number + ' · Settings loaded'),
            el('h2','',q.prompt), el('p','',q.method));
        focus.replaceChildren(box);
        notes.forEach(field => {field.hidden = true;});
        actions.replaceChildren(back,button('Resume steps', () => show(index),'link'));
        focus.focus({preventScroll:true});
        focus.scrollIntoView({block:'start'});
    };
}
