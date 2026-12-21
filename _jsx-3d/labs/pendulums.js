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

function pair(upper, lower) {
    const a = trajectory(upper, 10), b = trajectory(upper, lower);
    return {
        upper, lower, a, b,
        trails: [a, b].map(track => track.map(p => p.tip)),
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
                colorMap: '#64b2ce', fillOpacity: 0.24, resolution: 24,
                lighting: false, wire: { visible: true, lines: 4, strength: 0.25 }
            }
        }],
        lines: [
            { points: [[0, 0, 0], [0, 0, duration]], color: '#7d919b', dash: true, width: 1.5 },
            { points: [[-2, -2, t], [2, -2, t], [2, 2, t], [-2, 2, t], [-2, -2, t]], color: '#508ba5', width: 1.5 },
            { points: revealed ? run.trails[0] : [], color: teal, width: 3 },
            { points: revealed ? run.trails[1] : [], color: orange, width: 2, dash: true },
            { points: [pivot, aNow.joint, aNow.tip], color: teal, width: 6 },
            { points: [pivot, bNow.joint, bNow.tip], color: orange, width: 3, dash: true }
        ],
        points: [
            { xyz: pivot, color: ink, size: 4 },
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
        <path d="M0 0V49" stroke="#76909a" stroke-dasharray="3 3"/>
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

function graph(run, t, base, color) {
    const { points, yGap, label } = run.plot;
    return `<g transform="translate(0 ${base})">
        <text x="5" y="-29" font-weight="700" font-size="15" fill="${color}">${run.upper}°</text>
        <text x="5" y="-11">${formatGap(run.gap)}</text>
        <path d="M${left} ${-height}H${right}M${left} 0H${right}" stroke="#cadce1"/>
        <text x="${left - 5}" y="3" text-anchor="end">0</text>
        <text x="${left - 5}" y="${3 - height}" text-anchor="end">${label}</text>
        ${yGap(0.1) >= -height ? `<path d="M${left} ${yGap(0.1)}H${right}" stroke="${orange}" stroke-dasharray="5 3"/>` : ''}
        <polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.2"/>
        <path d="M${xTime(t)} ${-height}V0" stroke="${ink}" stroke-width="1.5"/>
        <circle cx="${xTime(t)}" cy="${yGap(run.gap)}" r="4" fill="${color}" stroke="white"/>
    </g>`;
}

const coordinates = p => '(' + p.tip.slice(0, 2).map(x => x.toFixed(4)).join(', ') + ') m';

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
        lower,
        aNow: pose([angle * rad, 10 * rad, 0, 0], 0),
        bNow: pose([angle * rad, lower * rad, 0, 0], 0)
    });
    const first = release(upper);
    const caption = 'Both pairs start from rest. The lower rods differ by just 0.1° in each pair.';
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
    const caption = `At ${t.toFixed(2)} s with upper rods released at ${s.upper}°, the tip gap is ${formatGap(active.gap)}. With ${comparison.upper}° it is ${formatGap(comparison.gap)}.`;
    const ticks = Array.from({ length: duration + 1 }, (_, i) =>
        `<path d="M${xTime(i)} 137V253" stroke="#e1e9ec"/>
         <text x="${xTime(i)}" y="270" text-anchor="middle">${i} s</text>`).join('');
    return {
        scene: scene(active, t, true),
        metrics: [
            ['Tip A (x, y)', coordinates(aNow)],
            ['Tip B (x, y)', coordinates(bNow)],
            ['Gap at ' + s.upper + '°', formatGap(active.gap)],
            ['Gap at ' + comparison.upper + '°', formatGap(comparison.gap)]
        ],
        graphic: graphic(caption, `
            ${frontViews(active)}
            <text x="5" y="123" font-weight="700">Tip separation</text>
            <text x="346" y="123" text-anchor="end">Separate vertical scales</text>
            ${ticks}
            ${graph(active, t, 186, blue)}
            ${graph(comparison, t, 253, violet)}`),
        caption,
        note: 'Time runs upward along both tip trails. Drag either plot to move the slice. The lower plot changes only the upper release angle. A dashed line marks 10 cm where in range.'
    };
}

export default {
    id: 'pendulums',
    title: 'Twin Pendulums',
    question: 'Can a 0.1° difference put two pendulum tips more than 10 cm apart after five seconds?',
    intro: 'Release both pendulums from rest with the upper rods at 5°, then repeat at 120°. Scrub the plots to find a stretch when the tips draw closer again.',
    model: 'Each pendulum has two rigid, massless 1 m rods and two 1 kg point masses. Gravity is 9.81 m/s² with no friction. Measure the upper angle a and lower angle b from downward vertical. The tip is (sin a + sin b, −cos a − cos b) m. The gap is the straight-line distance between tips. One large gap alone cannot establish chaos.',
    prediction: {
        result: 'Only the 120° release crosses the 10 cm threshold at five seconds. The 5° pair is still about a millimetre apart. The large gap in the second trial alone cannot establish chaos.',
        prompt: 'Release both pendulums from rest with lower rods at 10° and 10.1°. Which common upper angle gives a tip gap above 10 cm at 5 s?',
        options: ['Only 5°', 'Only 120°', 'Both angles', 'Neither angle']
    },
    controls: [
        { key: 'upper', label: 'Both upper rods', min: 0, max: 150, step: 1, value: 5, unit: '°' },
        { key: 'lower', label: 'Lower rod B', min: 9, max: 11, step: 0.1, value: 10.1, unit: '°' }
    ],
    clock: { max: duration, step: 0.01, speed: 1, unit: 's', label: 'Time' },
    create() {
        let runs = [];
        function get(upper, lower) {
            const found = runs.find(run => run.upper === upper && run.lower === lower);
            if (found) return found;
            const run = pair(upper, lower);
            runs = [run, ...runs.slice(0, 2)];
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
            prompt: 'The two upper rods coincide. The 1 m lower rods differ by 0.1°. What is the initial tip gap in millimetres?',
            unit: 'mm', answer: 1.745329, tolerance: 0.005,
            hint(raw) {
                const value = Number(raw);
                if (Math.abs(value - 100) < 1) return 'What angle unit does sine expect? Convert 0.1° to radians before bisecting it.';
                if (value > 0 && value < 0.002) return 'Your distance may be in metres. How many millimetres make one metre?';
                return 'The tips form a chord of a 1 m circle. Bisect the angle and convert degrees to radians before using sine.';
            },
            explanation: 'The gap is 2|sin(δ/2)| metres with δ = π/1800 radians. Multiplying by 1000 gives about 1.745 mm.'
        },
        {
            prompt: 'With upper rods at 120° and lower rods at 10° and 10.1°, which interval ends with a smaller tip gap than it starts with?',
            options: ['1.5 to 2 s', '2.5 to 3 s', '3 to 3.5 s'], answer: 1,
            hint: 'Compare the heights at the two endpoints of each interval on the 120° trace.',
            explanation: 'The gap drops from about 3.11 cm at 2.5 s to 1.12 cm at 3 s. A growing gap can shrink again.'
        },
        {
            prompt: 'The 5° and 120° runs have the same initial tip gap. Why do their traces differ?',
            options: [
                'The change in height changes the masses.',
                'The initial gap determines all future gaps, so the traces should match.',
                'The angles change gravitational torques and hence the coupled angular accelerations.'
            ], answer: 2,
            hint: 'Think about the horizontal lever arm of each mass when gravity acts vertically.',
            explanation: 'Rotating the upper rods moves the masses relative to the pivot. The change in torque changes the acceleration, even though the lower rods still span the same initial chord.'
        }
    ],
    transfer: [
        {
            prompt: 'At 5 s in the 120° run, tip A is at (0.189724, 0.155325) m and B at (0.023578, 0.019124) m. What is the gap in centimetres?',
            unit: 'cm', answer: 21.48375, tolerance: 0.01,
            hint: 'Use both coordinate differences under the square root. Convert metres to centimetres once.',
            explanation: '100√(0.166146² + 0.136201²) ≈ 21.48 cm. The gap exceeds 10 cm for this release.'
        },
        {
            prompt: 'Double both lower rod lengths to 2 m, keeping the same release angles. What can you conclude from the chord formula alone?',
            options: ['The gap doubles at every instant.', 'The starting gap doubles.', 'The starting gap stays the same.'],
            answer: 1,
            hint: 'Which angle difference is known before solving for the motion?',
            explanation: 'The starting gap is 2L|sin(δ/2)|, proportional to the lower rod length L. Changing L also changes the motion, so predicting the gap at 5 s needs a new calculation.'
        }
    ]
};
