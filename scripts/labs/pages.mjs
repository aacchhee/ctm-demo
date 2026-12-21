// Materialise ordinary Quarto pages. Every experiment has its own permanent URL
// and the gallery and model descriptions work with JavaScript disabled.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {illustration} from './illustrations.mjs';
const out = process.argv[2];
const courses = [
    ['pendulums','Dynamics', 'Time and position', 'Tip separation'],
    ['valley','Energy', 'Potential energy', 'Valley profile'],
    ['bifurcation','Stability', 'Energy landscape', 'Equilibria'],
    ['springs','Resonance', 'Spring response', 'Displacement'],
    ['flood','Level sets', 'Flooded terrain', 'Contour map'],
    ['waves','Interference', 'Ripple tank', 'Buoy motion'],
    ['scan','Integration', 'Scan volume', 'Cross sections'],
    ['knot','Winding numbers', 'Torus winding', 'Phase angles'],
    ['railway','Topology', 'Track and normal', 'Orientation']
];
function esc(t) {
    return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
function write(name, title, html) {
    const block = ['---','pagetitle: '+JSON.stringify(title),'---','',
        '```{=html}', '<link rel="stylesheet" href="labs/labs.css">', html, '```',''];
    writeFileSync(join(out,name+'.qmd'), block.join('\n'));
}
const modules = await Promise.all(courses.map(async ([id])=>
    (await import('../../_jsx-3d/labs/'+id+'.js')).default));
const cards = [];
for (const [i, [id,tag,view,chart]] of courses.entries()) {
    const lab = modules[i];
    if (lab.id !== id) throw Error('Mismatched lab '+id);
    const file = 'lab-'+id;
    const n = String(i+1).padStart(2,'0');
    const next = modules[i+1];
    const exercise = {flood:'flood',bifurcation:'fold',waves:'waves'}[id];
    cards.push(`<a class="lab-tile" href="${file}.html">
        <div class="lab-art">${illustration(id)}</div>
        <div class="lab-summary"><span class="lab-tag">${n} &nbsp; / &nbsp; ${tag}</span>
        <h2>${esc(lab.title)} <span aria-hidden="true">→</span></h2>
        <p>${esc(lab.question)}</p></div></a>`);
    write(file, lab.title, `
<article id="lab">
  <div class="lab-trail"><a href="labs.html">← All labs</a><span>${n} / 09 &nbsp; · &nbsp; ${tag}</span></div>
  <h1>${esc(lab.title)}</h1>
  <p class="lab-lead">${esc(lab.question)}</p>
  <aside class="lab-fallback"><p>${esc(lab.prediction.prompt)}</p><p>${esc(lab.model)}</p>
  <p>Loading the experiment requires JavaScript. If it does not appear, check that the lesson scripts can load and refresh this page.</p>
  <noscript>Enable JavaScript to run the experiment and check answers.</noscript></aside>
  <div class="lab-prediction"></div>
  <div class="lab-work">
    <div class="lab-visuals">
      <section class="lab-space">
        <div class="lab-subhead"><h2>${view}</h2><div class="lab-view-buttons"></div></div>
        <div class="lab-board" role="group"></div>
        <p class="lab-guide">Drag or use arrow keys to rotate. Use + and − to zoom.</p>
      </section>
      <section class="lab-plot">
        <div class="lab-subhead"><h2>${chart}</h2></div>
        <div class="lab-graphic"></div>
        <p class="lab-caption"></p>
      </section>
    </div>
    <dl class="lab-metrics" hidden></dl>
    <div class="lab-panel" hidden>
      <p class="lab-intro">${esc(lab.intro)}</p>
      <fieldset class="lab-controls" aria-label="Experiment controls"></fieldset>
      <p class="lab-note"></p>
      <details class="lab-reflection"><summary>Compare with your prediction</summary><p></p><p></p></details>
      <details><summary>Mathematical model</summary><p>${esc(lab.model)}</p></details>
    </div>
  </div>
  <div class="lab-quiz" hidden></div>
  ${exercise ? '<p><a href="stack/index.html#'+exercise+'">Try a related STACK question in 3D →</a></p>' : ''}
  <footer class="lab-end"><a href="labs.html">All nine labs</a>${next ? '<a href="lab-'+next.id+'.html">Next · '+esc(next.title)+' →</a>' : ''}</footer>
</article>
<link rel="stylesheet" href="distrib/jsxgraph.css">
<script src="distrib/jsxgraphcore.js"></script>
<script src="distrib/jsxgraph-surface.js"></script>
<script type="module">
import lab from './labs/${id}.js';
import {mount} from './labs/app.js';
mount(lab);
</script>`);
}
write('labs','Physics labs',`
<div id="lab-catalog">
  <p class="lab-tag">Nine interactive experiments</p>
  <h1>Physics labs</h1>
  <p class="lab-lead">Predict what will happen, run the experiment in 3D, then use the mathematics to explain what you see.</p>
  <div class="lab-cards">${cards.join('\n')}</div>
  <p>Ready to try the mathematics? <a href="stack.html">Solve three STACK questions in 3D →</a></p>
  <p class="lab-privacy">Practice answers stay in this tab. Reloading starts a fresh attempt.</p>
</div>`);
