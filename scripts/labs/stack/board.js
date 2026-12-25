// Shared by the Moodle export and the CTM native card. The named STACK
// input is the only submitted state. Camera movements never write an answer.
const host = document.getElementById(BOARDID);
const field = document.getElementById(ans1Ref);
const shell = document.createElement('div');
host.appendChild(shell);
shell.style.cssText = 'display:grid;grid-template-rows:1fr auto;gap:4px;height:100%;font:15px system-ui;color:#153044;background:#fff';
const plot = document.createElement('div');
plot.id = 'scene3d';
plot.tabIndex = 0;
plot.style.cssText = 'position:relative;min-height:0;touch-action:pan-y pinch-zoom;overflow:hidden;cursor:grab';
const instructions = 'Rotate the 3D plot by dragging or using the arrow keys. Up raises the viewpoint.';
plot.setAttribute('aria-label', instructions);
const controls = document.createElement('div');
controls.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:6px 10px;background:#edf6f5';
const label = document.createElement('label');
const range = document.createElement('input');
const valueText = document.createElement('strong');
const note = document.createElement('span');
range.type = 'range';
range.disabled = field.hasAttribute('readonly') || field.disabled;
range.id = 'setting3d';
range.setAttribute('data-stack-3d', 'true');
range.min = '0';
range.max = 'MAXIMUM';
range.value = '0';
range.step = 'STEP';
range.style.cssText = 'flex:1;min-width:100px;height:32px;accent-color:#00796f';
label.htmlFor = range.id;
label.textContent = 'LABEL';
note.style.cssText = 'flex-basis:100%;font-size:13px';
controls.append(label,range,valueText,note);
shell.append(plot,controls);
if (typeof JXG === 'undefined' || !JXG.GL3D) {
    plot.textContent = 'This board needs the GL3D extension. You can still solve the question and type your answer below.';
    controls.style.display = 'none';
} else {
    const limit = Number(range.max);
    const board = JXG.JSXGraph.initBoard(plot.id, {
        title:instructions, boundingbox:[-2,2,2,-2], axis:false, showNavigation:false, showCopyright:false,
        showInfobox:false, registerEvents:false, resize:{enabled:false},
        pan:{enabled:false}, zoom:{enabled:false}, keyboard:{enabled:false}
    });
    // All inserted constants are authored numeric Maxima variables.
    const parameter = {#parval#};
    let value = 0;
    let azimuth = -0.58;
    let elevation = 0.72;
    const space = (x,y,z,names) => {
        const v = JXG.GL3D.createSurfaceView(board, {
            box3D:[x,y,z], boxAspect:[1,1,0.7], camera:{azimuth,elevation}
        });
        v.create('glbox3d',[],{grid:6,fillColor:'#eff7f8',strokeColor:'#b4c9cf'});
        JXG.GL3D.createBoxAxes(v,{names,ticks:8,fmt:n=>String(+n.toFixed(2))});
        return v;
    };
    const paint = (v,form,x,y,attrs) => v.create('glsurface3d',[form,x,y],attrs);
    // Resolve each part of the cut against the current depth buffer, including
    // after a camera turn. Allow for sampling error along the cut itself.
    const occlusion = {bias:0.001,opacity:0.5,width:0.7,dash:[4,4]};
    const curve = (v,points,color) => v.create('polyline3d',[points],{
        strokeColor:color,strokeWidth:2,occlusion
    });
    const dot = (v,coords,on) => JXG.GL3D.occlude(v.create('point3d',[coords],{
        fixed:true, name:'', withLabel:false, size:5, strokeWidth:2, strokeColor:'#fff',fillColor:'#b83918'
    }),{...occlusion,on});
    // SCENE
    function fit() {
        const w = plot.clientWidth, h = plot.clientHeight;
        if (!w || !h) return;
        const scale = Math.max(1,Math.min((w-64)/2.9,(h-50)/3.1));
        board.resizeContainer(w,h,true,true);
        board.setBoundingBox([-w/2/scale,h/2/scale,w/2/scale,-h/2/scale],false);
    }
    new ResizeObserver(fit).observe(plot);
    fit();
    function rotate() {
        elevation = Math.max(0.08,Math.min(1.52,elevation));
        const a = JXG.GL3D.toViewAngles({azimuth,elevation});
        view.setView(a.az,a.el);
    }
    let drag = null;
    plot.addEventListener('pointerdown', e => {
        // A second finger starts a pinch, which belongs to the browser.
        if (!e.isPrimary) drag = null;
        if (e.isPrimary && e.button === 0) {
            drag = {id:e.pointerId,x:e.clientX,y:e.clientY,a:azimuth,b:elevation};
            plot.setPointerCapture(e.pointerId);
        }
    });
    plot.addEventListener('pointermove',e => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
        if (e.pointerType === 'touch' && !drag.active && Math.abs(dy) >= Math.abs(dx)) return;
        drag.active = true;
        // toViewAngles uses π − azimuth, so dragging right decreases azimuth.
        azimuth = drag.a - dx*0.012;
        elevation = drag.b + dy*0.012;
        rotate();
    });
    plot.addEventListener('lostpointercapture',() => {drag = null;});
    plot.addEventListener('keydown',e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'ArrowUp') elevation += 0.1;
        else if (e.key === 'ArrowDown') elevation -= 0.1;
        else if (e.key === 'ArrowLeft') azimuth += 0.1;
        else if (e.key === 'ArrowRight') azimuth -= 0.1;
        else return;
        e.preventDefault();
        rotate();
    });
    function redraw(n, message) {
        value = n;
        range.value = String(n);
        valueText.textContent = n.toFixed(1);
        note.textContent = message || describe(n);
        draw();
        board.update();
    }
    let editing = false, hasPosition = false;
    range.addEventListener('blur',() => { editing = false; });
    function reflect() {
        // Moodle can deliver the previous text field's blur after the learner
        // has moved the slider. Keep the newer value while the slider has focus.
        if (editing && document.hasFocus() && document.activeElement === range) field.value = range.value;
        const text = field.value.trim();
        if (!text) {
            hasPosition = false;
            redraw(0,'Drag to rotate. Move the slider or type an answer below.');
            return;
        }
        const n = Number(text);
        if (Number.isFinite(n) && n >= 0 && n <= limit && Math.abs(10*n-Math.round(10*n)) < 1e-9) {
            hasPosition = true;
            redraw(n);
        } else if (!hasPosition) {
            redraw(0, 'The slider cannot show this answer. STACK checks your typed expression.');
        } else {
            redraw(value, 'Showing the last slider position. STACK checks your typed expression.');
        }
    }
    field.addEventListener('change',reflect);
    range.addEventListener('input',() => {
        if (range.disabled) return;
        editing = document.activeElement === range;
        field.value = range.value;
        field.dispatchEvent(new Event('change'));
    });
    reflect();
}
