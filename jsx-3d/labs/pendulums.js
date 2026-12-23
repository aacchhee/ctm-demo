// Both angles are absolute, measured from the downward vertical. SI units.
const g = 9.81, rad = Math.PI / 180;
const duration = 5, samplesPerSecond = 100;
const stepsPerSample = 10;
const teal = '#00796f', orange = '#c64828', ink = '#153044';
const blue = '#2562b9', violet = '#7345b3';

function rate([a, b, u, v]) {
    // The mass matrix for unit rods and masses has rows (2, c) and (c, 1).
    const c = Math.cos(a - b), s = Math.sin(a - b);
    const f = -2 * g * Math.sin(a) - s * v * v;
    const h = -g * Math.sin(b) + s * u * u;
    return [u, v, (f - c * h) / (2 - c * c), (2 * h - c * f) / (2 - c * c)];
}

function advance(state, seconds, steps) {
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
        const k1 = rate(state);
        const k2 = rate(state.map((q, j) => q + dt * k1[j] / 2));
        const k3 = rate(state.map((q, j) => q + dt * k2[j] / 2));
        const k4 = rate(state.map((q, j) => q + dt * k3[j]));
        state = state.map((q, j) => q + dt * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) / 6);
    }
    return state;
}

function pose(state, time) {
    const [a, b] = state;
    const joint = [Math.sin(a), -Math.cos(a), time];
    const tip = [joint[0] + Math.sin(b), joint[1] - Math.cos(b), time];
    return { state, joint, tip };
}

export function trajectory(upper, lower, steps = stepsPerSample) {
    let state = [rad * upper, rad * lower, 0, 0];
    const track = [pose(state, 0)];
    for (let i = 1; i <= duration * samplesPerSecond; i++) {
        state = advance(state, 1 / samplesPerSecond, steps);
        track.push(pose(state, i / samplesPerSecond));
    }
    return track;
}

function sample(track, t) {
    // Playback and arbitrary scrubs always start at the same stored sample.
    const entry = track[Math.floor(t * samplesPerSecond)];
    const elapsed = t - entry.tip[2];
    return elapsed === 0 ? entry : pose(advance(entry.state, elapsed, stepsPerSample), t);
}

function gap(a, b) {
    return Math.hypot(a.tip[0] - b.tip[0], a.tip[1] - b.tip[1]);
}

function pair(upper, lower, reference) {
    // Only B changes when the lower-angle slider moves.
    const a = reference?.a ?? trajectory(upper, 10);
    const b = lower === 10 ? a : trajectory(upper, lower);
    return {
        upper, lower, a, b,
        trails: [reference?.trails[0] ?? a.map(p => p.tip), b.map(p => p.tip)],
        plot: plotData(a.map((p, i) => gap(p, b[i])))
    };
}

function at(run, t) {
    const a = sample(run.a, t), b = sample(run.b, t);
    return { ...run, aNow: a, bNow: b, gap: gap(a, b) };
}

function scene(run, t, revealed) {
    const { aNow, bNow } = run;
    const pivot = [0, 0, t];
    return {
        box: [[-2, 2], [-2, 2], [0, duration]],
        axes: ['x (m)', 'y (m)', 't (s)'],
        aspect: [1, 1, 1.05], camera: [0.5, 0.58],
        surfaces: [{
            parents: [() => t, [-2, 2], [-2, 2]],
            key: 'slice-' + t,
            attrs: {
                // A flat slice is exact at every resolution. Its grid lines
                // are drawn from the surface parameters, independently.
                colorMap: '#64b2ce', fillOpacity: 0.24, resolution: 2,
                lighting: false, wire: { visible: true, lines: 4, strength: 0.25 }
            }
        }],
        lines: [
            { points: [[0, 0, 0], [0, 0, duration]], color: '#7d919b', dash: true, width: 1.5 },
            { points: [[-2, -2, t], [2, -2, t], [2, 2, t], [-2, 2, t], [-2, -2, t]], color: '#508ba5', width: 1.5 },
            { points: revealed ? run.trails[0] : [], trail: true, color: teal, width: 3 },
            { points: revealed ? run.trails[1] : [], trail: true, color: orange, width: 2, dash: true },
            { points: [pivot, aNow.joint, aNow.tip], color: teal, width: 6 },
            { points: [pivot, bNow.joint, bNow.tip], color: orange, width: 3, dash: true }
        ],
        points: [
            { xyz: pivot, color: ink, size: 4, label: run.upper + '° start' },
            { xyz: aNow.joint, color: teal, size: 5 },
            { xyz: bNow.joint, color: orange, size: 3 },
            { xyz: aNow.tip, color: teal, size: 7 },
            { xyz: bNow.tip, color: orange, size: 4 }
        ]
    };
}

function mechanism(p, label, lower, color, x) {
    const xy = ([a, b]) => [24 * a, -24 * b];
    const [u, v] = xy(p.joint), [w, z] = xy(p.tip);
    return `<g transform="translate(${x} 55)">
        <circle r="49" fill="#f0f6f6" stroke="#d3e2e5"/>
        <path d="M0 -49V49" stroke="#76909a" stroke-dasharray="3 3"/>
        ${p.tip[2] === 0 ? `<path d="M0 ${v}H${u}M0 ${z}H${w}" stroke="${ink}" stroke-width="1.5"/>` : ''}
        <path d="M0 0L${u} ${v}L${w} ${z}" stroke="${color}" fill="none" stroke-width="3"/>
        <circle r="3" fill="${ink}"/>
        <g fill="${color}" stroke="white" stroke-width="1.2">
            <circle cx="${u}" cy="${v}" r="4.5"/>
            <circle cx="${w}" cy="${z}" r="5.5"/>
        </g>
        <text x="59" y="-8" font-weight="700" font-size="16" fill="${color}">${label}</text>
        <text x="59" y="9">Lower</text>
        <text x="59" y="25">${lower}° start</text>
    </g>`;
}

const left = 94, right = 346, height = 49;
const xTime = t => left + (right - left) * t / duration;

function formatGap(d) {
    return d < 0.01 ? (1000 * d).toFixed(3) + ' mm' : (100 * d).toFixed(2) + ' cm';
}

// The trace and its vertical scale stay fixed as the time cursor moves.
function plotData(distances) {
    const peak = Math.max(...distances);
    const scale = peak < 0.01 ? 1000 : 100;
    const unit = scale === 1000 ? 'mm' : 'cm';
    const step = 10 ** Math.floor(Math.log10(Math.max(1, peak * scale)));
    const top = Math.max(1, Math.ceil(peak * scale / step)) * step;
    const yGap = d => -d * scale / top * height;
    const points = distances.map((d, i) =>
        xTime(i / samplesPerSecond).toFixed(1) + ',' + yGap(d).toFixed(2)).join(' ');
    return { points, yGap, label: top + ' ' + unit };
}

function graph(run, t, base, name) {
    const { points, yGap, label } = run.plot;
    const color = run.upper === 120 ? violet : blue;
    return `<g transform="translate(0 ${base})">
        <text x="5" y="-30" font-weight="700" fill="${color}">${name} ${run.upper}°</text>
        <text x="5" y="-14">${formatGap(run.gap)}</text>
        <path d="M${left} ${-height}H${right}M${left} 0H${right}" stroke="#cadce1"/>
        <text x="${left - 5}" y="3" text-anchor="end">0</text>
        <text x="${left - 5}" y="${3 - height}" text-anchor="end">${label}</text>
        ${yGap(0.1) >= -height ? `<path d="M${left} ${yGap(0.1)}H${right}" stroke="${orange}" stroke-dasharray="5 3"/>` : ''}
        <polyline data-trace points="${points}" fill="none" stroke="${color}" stroke-width="2.2"/>
        <path d="M${xTime(t)} ${-height}V0" stroke="${ink}" stroke-width="1.5"/>
        <circle cx="${xTime(t)}" cy="${yGap(run.gap)}" r="4" fill="${color}" stroke="white"/>
    </g>`;
}

// Millimetre-scale chords need the extra digits when students subtract in metres.
const coordinates = p => '(' + p.tip.slice(0, 2).map(x => x.toFixed(6)).join(', ') + ') m';

function frontViews(run) {
    return mechanism(run.aNow, 'A', 10, teal, 56) + mechanism(run.bNow, 'B', run.lower, orange, 236);
}

function graphic(caption, content) {
    return `<svg viewBox="0 0 360 278" role="img" aria-label="Front views of A and B. ${caption}" font-size="12" font-family="system-ui,sans-serif" fill="${ink}">
        ${content}
    </svg>`;
}

function preview({ upper, lower }) {
    const release = angle => ({
        upper: angle, lower,
        aNow: pose([angle * rad, 10 * rad, 0, 0], 0),
        bNow: pose([angle * rad, lower * rad, 0, 0], 0)
    });
    const first = release(upper);
    const caption = `The 3D view shows the ${upper}° release. Compare the upper rods in the two rows of front views.`;
    return {
        scene: scene(first, 0, false),
        caption, metrics: [['Lower rod A', '10°'], ['Lower rod B', lower + '°']],
        graphic: graphic(caption, `
            <text x="6" y="17" fill="${blue}" font-size="14" font-weight="700">Upper rods at ${upper}°</text>
            <g transform="translate(0 22)">${frontViews(first)}</g>
            <path d="M6 138H353" stroke="#d3e2e5"/>
            <text x="6" y="157" fill="${violet}" font-size="14" font-weight="700">Upper rods at 120°</text>
            <g transform="translate(0 162)">${frontViews(release(120))}</g>`)
    };
}

function frame(s, active, comparison) {
    const { t } = s;
    const { aNow, bNow } = active;
    const caption = `At ${t.toFixed(2)} s the 3D view and both front views show the ${s.upper}° release. Its tip gap is ${formatGap(active.gap)}. The ${comparison.upper}° gap is ${formatGap(comparison.gap)}.`;
    const ticks = Array.from({ length: duration + 1 }, (_, i) =>
        `<path d="M${xTime(i)} 137V253" stroke="#e1e9ec"/>
         <text x="${xTime(i)}" y="270" text-anchor="middle">${i} s</text>`).join('');
    return {
        scene: scene(active, t, true),
        metrics: [
            [`Tip A (x, y) · ${s.upper}°`, coordinates(aNow)],
            [`Tip B (x, y) · ${s.upper}°`, coordinates(bNow)],
            ['Gap at ' + s.upper + '°', formatGap(active.gap)],
            ['Gap at ' + comparison.upper + '°', formatGap(comparison.gap)]
        ],
        graphic: graphic(caption, `
            ${frontViews(active)}
            <text x="5" y="121" font-weight="700">3D and front views · ${s.upper}°</text>
            <text x="346" y="121" text-anchor="end">Gap · separate scales</text>
            ${ticks}
            ${graph(active, t, 186, 'Active')}
            ${graph(comparison, t, 253, 'Other')}`),
        caption,
        note: 'Changing either angle resets Time to 0 s. Use Both upper rods to choose the active run. The other row uses 120°, switching to 5° when 120° is active. Lower rod B changes both runs.'
    };
}

export default {
    id: 'pendulums',
    title: 'Twin Pendulums',
    question: 'Can a 0.1° difference put two pendulum tips more than 10 cm apart at five seconds?',
    lesson: {
        start: {
            purpose: 'Will two nearby pendulum tips stay close?',
            action: 'Drag Time to move both tips. On the top graph, a higher dot means a wider gap.',
            preset: { upper: 120, lower: 10.1, t: 0 },
            metric: 'Gap at 120°',
            stops: [
                { t: 0, label: '0 s', notice: 'The tips look like one point, but the gap is already almost two millimetres.' },
                { t: 0.71, label: '0.71 s', notice: 'The tips are even closer now, so the dot nearly touches the bottom line.' },
                { t: 4.5, label: '4.5 s', notice: 'The dot has climbed and the gap is now measured in centimetres.' }
            ],
            example: [
                'At release the lower rods share a hinge. The front views show starting angles of 10° and 10.1°.',
                'Their difference is 0.1°. In radians this is 0.1 × π / 180 ≈ 0.001745.',
                'For such a small turn, the tip gap is almost the rod length times that angle. On a 1000 mm rod this gives about 1.745 mm, matching the first reading.'
            ]
        },
        given: 'Each double pendulum has two 1 m rods and starts from rest. From the downward vertical, the lower rods start at 10° for A and 10.1° for B, while both upper rods start at either 5° or 120°.',
        find: 'Use the two tip gaps at exactly 5 s to decide which releases exceed 10 cm.',
        read: 'Time runs up the 3D trails (A solid, B dashed) and right along both gap plots. The plane and both cursors mark the same instant. The front views and tip coordinates (x, y in m) follow the active top row. Check each gap’s units because the vertical scales differ. A dashed horizontal line marks 10 cm where it fits.',
        steps: [
            {
                title: 'Find the common start',
                action: 'Set Both upper rods to 5° and Lower rod B to 10.1°. At Time 0 s, compare the gap readings beside the two graphs.',
                record: 'Initial gaps for 5° and 120° (mm)',
                preset: { upper: 5, lower: 10.1, t: 0 }
            },
            {
                title: 'Test the threshold',
                action: 'Set Time to 5 s. Read both gaps, checking the units beside each number. Divide any reading in mm by 10 to get cm.',
                record: 'Both gaps at 5 s (cm) and which exceed 10 cm',
                preset: { upper: 5, lower: 10.1, t: 5 }
            },
            {
                title: 'Look for a shrinking gap',
                action: 'Set Both upper rods to 120° to move that run to the top. Keep Lower rod B at 10.1°. Read both gaps at 4 s and again at 4.5 s.',
                record: 'Change in each gap (cm), final minus initial',
                preset: { upper: 120, lower: 10.1, t: 4 }
            }
        ],
        bridge: 'At release the lower rods share a hinge. Bisect their angle δ to form two right triangles, each with half the gap opposite δ/2. The gap is 2L sin(δ/2) for length L and positive δ in radians. Once the hinges move apart, subtract the simultaneous tip coordinates and use √(Δx² + Δy²).'
    },
    model: 'Two rigid, massless rods carry 1 kg point masses at the hinge and tip. Gravity is 9.81 m/s² and friction is absent. For upper and lower angles a and b measured from downward vertical, the tip is (sin a + sin b, −cos a − cos b) m. Gravity turns the rods about the pivot. Each weight times its horizontal offset gives the magnitude of its torque. The rods share a moving hinge, so their accelerations are linked.',
    prediction: {
        result: 'At 5 s the 5° gap is 1.015 mm, or 0.1015 cm. The 120° gap is 21.48 cm, so only this release is above 10 cm at that instant. One large gap alone cannot establish chaos.',
        prompt: 'Release both pendulums from rest with lower rods at 10° and 10.1°. Which common upper angle gives a tip gap above 10 cm at 5 s?',
        options: ['Only 5°', 'Only 120°', 'Both angles', 'Neither angle']
    },
    controls: [
        { key: 'upper', label: 'Both upper rods', min: 0, max: 150, step: 1, value: 5, unit: '°' },
        { key: 'lower', label: 'Lower rod B', min: 9, max: 11, step: 0.1, value: 10.1, unit: '°' }
    ],
    clock: { max: duration, step: 0.01, speed: 1, unit: 's', label: 'Time' },
    create() {
        const runs = [];
        function get(upper, lower) {
            // Refresh hits too. Every frame uses both the active and comparison runs.
            const i = runs.findIndex(run => run.upper === upper && run.lower === lower);
            const run = i >= 0 ? runs.splice(i, 1)[0]
                : pair(upper, lower, runs.find(r => r.upper === upper));
            runs.unshift(run);
            if (runs.length > 3) runs.pop();
            return run;
        }
        return {
            change(s, key) {
                if (key === 'upper' || key === 'lower') s.t = 0;
            },
            interact(s, x, y) {
                if (y >= 132 && y <= 278) {
                    const fraction = Math.min(1, Math.max(0, (x - left) / (right - left)));
                    s.t = Math.round(fraction * duration * samplesPerSecond) / samplesPerSecond;
                }
            },
            frame(s) {
                if (!s.predicted) return preview(s);
                const other = s.upper === 120 ? 5 : 120;
                return frame(s, at(get(s.upper, s.lower), s.t), at(get(other, s.lower), s.t));
            }
        };
    },
    practice: [
        {
            kind: 'Calculate',
            prompt: 'Both upper rods start at 5°. Two 1 m lower rods now start at 10° and 10.15°, a difference of 0.15°. What is the initial tip gap in millimetres?',
            method: 'Work on paper because the slider skips 10.15°. Convert δ to radians by multiplying by π/180, then use the chord 2L sin(δ/2) with L = 1000 mm.',
            unit: 'mm', answer: 2000 * Math.sin(0.075 * rad), tolerance: 0.005,
            hint(raw) {
                const value = Number(raw);
                if (Math.abs(value - 150) < 1) return 'What unit does sine expect? Convert 0.15° to radians before halving it.';
                if (Math.abs(value - 1.745) < 0.01) return 'That matches the original 0.1° run. How much larger is this angle?';
                if (value > 0 && value < 0.003) return 'Your distance may be in metres. How many millimetres make one metre?';
                return 'Sketch the two lower rods as radii. Each half of the chord is opposite an angle of 0.075°.';
            },
            explanation: 'The angle difference is 0.15π/180 = π/1200 radians. Twice the half-chord gives 2000 sin(π/2400) ≈ 2.618 mm.'
        },
        {
            kind: 'Measure',
            prompt: 'With upper rods at 120° and lower rods at 10° and 10.1°, which interval ends with a smaller tip gap than it starts with?',
            method: 'Set Both upper rods to 120° and Lower rod B to 10.1°. Use Time to read the active gap at each endpoint. Record each pair in cm, dividing mm by 10 when needed.',
            preset: { upper: 120, lower: 10.1, t: 1.5 },
            options: ['1.5 to 2 s', '2.5 to 3 s', '3 to 3.5 s'], answer: 1,
            hint: 'Subtract the starting gap from the ending gap. Which difference is negative even if the trace turns in between?',
            explanation: 'The three pairs in cm are about 0.31 → 1.86, 3.11 → 1.12 and 1.12 → 6.61. Only the gap from 2.5 to 3 s ends smaller.'
        },
        {
            kind: 'Explain',
            prompt: 'The 5° and 120° releases have the same initial tip gap with lower rods at 10° and 10.1°. Why can the gaps evolve differently?',
            method: 'Keep Lower rod B at 10.1°. At Time 0 s switch Both upper rods from 5° to 120°. Compare tip A’s horizontal offset x from the dashed vertical in the front views. Gravity pulls straight down.',
            preset: { upper: 5, lower: 10.1, t: 0 },
            options: [
                'Gravity acts more strongly on A than B because their tips differ in height.',
                'The two runs differ only in vertical scale because the initial gaps match.',
                'Changing the horizontal offsets changes gravitational torques and hence the linked accelerations.'
            ], answer: 2,
            hint: 'A force turns a lever more easily when applied farther from the pivot. Which distance is perpendicular to the weight?',
            explanation: 'Tip A starts about 0.261 m from the vertical at 5° and 1.040 m away at 120°. Weight times horizontal offset gives torque magnitude. The rods share a moving hinge, so changing the torque affects both rods even when the initial chord is unchanged.'
        }
    ],
    transfer: [
        {
            kind: 'Calculate',
            prompt: 'An extra run starts at 119.5° with lower rods at 10° and 10.1°. At 5 s, A is at (0.027649, 0.021783) m and B is at (−0.082921, −0.052989) m. What is the tip gap in centimetres?',
            method: 'Work on paper using the supplied positions. The slider skips 119.5°. Write Δx and Δy in metres, then use 100√(Δx² + Δy²) to get cm.',
            unit: 'cm', answer: 100 * Math.hypot(0.110570, 0.074772), tolerance: 0.01,
            hint: 'Both coordinates of B are negative. For the horizontal difference subtract the signed x coordinate of B from that of A.',
            explanation: 'Subtracting B from A gives Δx = 0.110570 m and Δy = 0.074772 m. The gap is 100√(0.110570² + 0.074772²) ≈ 13.35 cm, above 10 cm.'
        },
        {
            kind: 'Predict',
            prompt: 'At a 120° upper release with lower rods at 10° and 10.1°, double both lower lengths from 1 m to 2 m. What follows from geometry alone?',
            method: 'Reason on paper because the lab fixes rod length. In the chord 2L sin(δ/2), ask which factors are fixed at release and whether the hinges will still coincide later.',
            options: ['The gap doubles at every instant.', 'The starting gap doubles.', 'The starting gap stays the same.'],
            answer: 1,
            hint: 'Which angle difference is known before solving for the motion?',
            explanation: 'The starting gap is 2L|sin(δ/2)|, proportional to the lower rod length L. Changing L also changes the motion, so predicting the gap at 5 s needs a new calculation.'
        }
    ]
};
