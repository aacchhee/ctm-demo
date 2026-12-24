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
        <p>${esc(lab.lesson.start.purpose)}</p></div></a>`);
    write(file, lab.title, `
<article id="lab">
  <div class="lab-trail"><a href="labs.html">← All labs</a><span>${n} / 09 &nbsp; · &nbsp; ${tag}</span></div>
  <h1>${esc(lab.title)}</h1>
  <p class="lab-lead">${esc(lab.lesson.start.purpose)}</p>
  <aside class="lab-fallback"><p>${esc(lab.lesson.start.action)}</p><p>${esc(lab.model)}</p>
    <p>Loading the experiment requires JavaScript. If it does not appear, check that the lesson scripts can load and refresh this page.</p>
    <noscript>Enable JavaScript to run the experiment and check answers.</noscript></aside>
  <section class="lab-start" hidden tabindex="-1">
    <p><strong>Start here</strong> ${esc(lab.lesson.start.action)}</p>
  </section>
  <section class="lab-route" hidden>
    <div class="lab-subhead"><h2>${esc(lab.question)}</h2><button type="button" class="lab-btn link lab-replay">Revisit first experiment</button></div>
    <details class="lab-brief"><summary>What’s given and how to read the plots</summary>
      <p class="lab-given"><strong>Given</strong> ${esc(lab.lesson.given)}</p>
      <p class="lab-find"><strong>Find</strong> ${esc(lab.lesson.find)}</p>
      <p class="lab-read"><strong>Read the plots</strong> ${esc(lab.lesson.read)}</p>
    </details>
    <div class="lab-focus" tabindex="-1"></div>
  </section>
  <div class="lab-work">
    <div class="lab-visuals">
      <section class="lab-space">
        <div class="lab-subhead"><h2>${view}</h2><div class="lab-view-buttons"></div></div>
        <div class="lab-board" role="group"></div>
        <p class="lab-guide">Drag the 3D view or use the arrow keys to look around. Up raises the viewpoint. Zoom with + and −.</p>
      </section>
      <section class="lab-comparison">
        <div class="lab-stop-row">
          <div class="lab-stops" role="group" aria-label="Jump to a reading"></div>
          <div class="lab-reading"></div>
        </div>
        <p class="lab-notice" role="status"></p>
      </section>
      <section class="lab-plot">
        <div class="lab-subhead"><h2>${chart}</h2></div>
        <div class="lab-graphic"></div>
        <p class="lab-caption"></p>
      </section>
    </div>
    <div class="lab-after-start">
      <div class="lab-subhead"><h2>Next, take measurements</h2><button type="button" class="lab-btn primary lab-measure">Start measuring →</button></div>
      <p>${esc(lab.question)}</p>
      <details class="lab-guess"><summary>Make a prediction (optional)</summary><div class="lab-prediction"></div></details>
    </div>
    <dl class="lab-metrics" hidden></dl>
    <div class="lab-panel" hidden>
      <fieldset class="lab-controls" aria-label="Experiment controls"></fieldset>
      <p class="lab-note"></p>
      <div class="lab-observation"></div>
      <details class="lab-reflection"><summary>Review your observations</summary>
        <p class="lab-choice"></p><ol class="lab-records"></ol><p class="lab-result"></p>
      </details>
      <div class="lab-actions lab-path">
        <button class="lab-btn minor lab-explain" type="button">See a worked example →</button>
        <button class="lab-btn link lab-new" type="button">New attempt</button>
      </div>
    </div>
  </div>
  <section class="lab-maths" tabindex="-1" hidden>
    <p class="lab-tag">From a reading to a calculation</p>
    <h2>Worked example</h2>
    <ol>${lab.lesson.start.example.map((line,j) => '<li><strong>'+['Read','Calculate','Interpret'][j]+'</strong> '+esc(line)+'</li>').join('')}</ol>
    <details class="lab-model"><summary>Mathematical model</summary><p>${esc(lab.model)}</p></details>
    <p class="lab-bridge"><strong>Connect the mathematics</strong> ${esc(lab.lesson.bridge)}</p>
    <div class="lab-actions">
      <button class="lab-btn primary lab-practise" type="button">Try the questions →</button>
      <button class="lab-btn link lab-plots" type="button">Back to the plots</button>
    </div>
  </section>
  <div class="lab-quiz" tabindex="-1" hidden></div>
  ${exercise ? '<p class="lab-stack" hidden><a href="stack/index.html#'+exercise+'">Try a related STACK question in 3D →</a></p>' : ''}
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
  <p class="lab-lead">Move one slider and watch what changes in both pictures. Then take measurements and work through an example before trying the questions.</p>
  <p class="lab-recommend">New to 3D plots? <a href="lab-flood.html">Start with Flood the Pass</a> and watch two pools join as you raise the water.</p>
  <div class="lab-cards">${cards.join('\n')}</div>
  <p>Ready to try the mathematics? <a href="stack.html">Solve three STACK questions in 3D →</a></p>
  <p class="lab-privacy">Your notes and answers stay on this page. Reloading clears them.</p>
</div>`);
