import { numeric } from './answers.js';

// The simulation uses a 1 kg mass and a 4 N/m spring. The mass starts at rest.
const natural = 2;
const stiffness = natural ** 2;
const duration = 15;
const blue = '#2562b9';
const orange = '#c64828';
const teal = '#00796f';
const violet = '#7345b3';
const ink = '#153044';
const grid = '#d3e2e5';

export function peakFrequency(b) {
    return Math.sqrt(Math.max(0, stiffness - b * b / 2));
}

export function amplitude(force, omega, b) {
    return force / Math.hypot(stiffness - omega ** 2, b * omega);
}

// Homogeneous solution with arbitrary initial position and velocity.
function freeMotion(b, position, velocity) {
    const gamma = b / 2;
    const d = Math.sqrt(Math.abs(stiffness - gamma ** 2));
    const slope = velocity + gamma * position;
    if (gamma === natural) {
        return t => (position + slope * t) * Math.exp(-gamma * t);
    }
    if (gamma < natural) {
        return t => Math.exp(-gamma * t) *
            (position * Math.cos(d * t) + slope * Math.sin(d * t) / d);
    }
    return t => ((position + slope / d) * Math.exp((-gamma + d) * t) +
        (position - slope / d) * Math.exp((-gamma - d) * t)) / 2;
}

export function motion({ pull, force, omega, b }) {
    if (!force) return { x: freeMotion(b, pull, 0) };
    if (!b) {
        // Combine both persistent terms. At exact resonance use the limit directly.
        const driven = omega === natural
            ? t => force * t * Math.sin(natural * t) / (2 * natural)
            : t => force * (Math.cos(omega * t) - Math.cos(natural * t)) /
                (stiffness - omega ** 2);
        return { x: t => pull * Math.cos(natural * t) + driven(t) };
    }
    const real = stiffness - omega ** 2;
    const imaginary = b * omega;
    const scale = force / (real ** 2 + imaginary ** 2);
    const steady = t => scale * (real * Math.cos(omega * t) + imaginary * Math.sin(omega * t));
    const transient = freeMotion(b, pull - scale * real, -scale * imaginary * omega);
    return { x: t => transient(t) + steady(t), steady, transient };
}

const samples = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const fixed = n => Math.abs(n) < 1e-12 ? '0.000' : Math.abs(n) < 0.001 ? n.toPrecision(3) : n.toFixed(3);
const millimetres = x => Number((1000 * x).toPrecision(4)) + ' mm';

function responseSurface({ force, omega, b }) {
    const height = (w, damping) => amplitude(force, w, damping);
    const point = (w, damping) => [w, damping, height(w, damping)];
    const current = point(omega, b);
    const frequencies = [0, 4];
    const damping = [0.5, 6];
    return {
        box: [frequencies, damping, [0, 1.05 * force]],
        axes: ['ω (rad/s)', 'b (N·s/m)', 'A (m)'],
        aspect: [1, 1, 0.72],
        surfaces: [{
            key: 'response-' + force,
            parents: [height, frequencies, damping],
            attrs: { resolution: 60, wire: { lines: 18, strength: 0.21 } }
        }],
        lines: [
            { points: samples(120, u => point(4 * u, b)), color: ink, width: 3 },
            { points: samples(150, u => {
                const drag = 0.5 + 5.5 * u;
                return point(peakFrequency(drag), drag);
            }), color: violet, width: 3, dash: true },
            { points: [[omega, b, 0], current], color: orange, width: 2, dash: true }
        ],
        points: [{ xyz: current, color: orange, size: 5, label: 'A' }]
    };
}

// No response surface in the free and undamped cases. Show the mechanism instead.
function mechanism(x, appliedForce) {
    const center = 1.15 * x;
    const radius = 0.22;
    const wall = -1.95;
    const helix = samples(360, u => {
        const angle = 24 * Math.PI * u;
        return [wall + (center - radius - wall) * u, 0.14 * Math.cos(angle), 0.14 * Math.sin(angle)];
    });
    return {
        box: [[-2, 2], [-0.7, 0.7], [-0.7, 0.7]],
        aspect: [1, 0.35, 0.35],
        axes: false,
        surfaces: [{
            key: 'mass-' + center,
            parents: [
                (u, v) => center + radius * Math.cos(u) * Math.cos(v),
                (u, v) => radius * Math.sin(u) * Math.cos(v),
                (u, v) => radius * Math.sin(v),
                [0, 2 * Math.PI], [-Math.PI / 2, Math.PI / 2]
            ],
            attrs: { colorMap: blue, resolution: 28, wire: { visible: false } }
        }],
        lines: [
            { points: [[wall, 0, 0], [center - radius, 0, 0], null, [center + radius, 0, 0], [2, 0, 0]], color: grid, width: 4 },
            { points: [[0, 0, -0.52], [0, 0, 0.52]], color: ink, width: 2, dash: true },
            { points: [[wall, 0, -0.45], [wall, 0, 0.45]], color: ink, width: 6 },
            { points: [[wall, 0, 0], ...helix, [center - radius, 0, 0]], color: teal, width: 3 }
        ],
        arrows: Math.abs(appliedForce) > 0.01 ? [{
            from: [center, 0, 0.35], to: [center + 0.32 * appliedForce, 0, 0.35], color: orange
        }] : []
    };
}

const left = 43, width = 300;
const timeX = t => left + t * width / duration;
const detailLeft = 114, detailWidth = 229, halfWindow = 0.45;

// For a release from rest, x′ is proportional to exp(−bt/2) sin(dt).
// Keep the exact extremum for drawing and round only the selectable time.
function likePeaks({ force, pull, b }) {
    if (force || !pull || b >= 4) return null;
    const second = 2 * Math.PI / Math.sqrt(stiffness - b ** 2 / 4);
    return {
        second,
        label: pull > 0 ? 'Positive peaks' : 'Negative troughs',
        times: '0.00 s and ' + second.toFixed(2) + ' s',
        detail: b > 0
    };
}

// Plot a separate linear scale around the second extremum. The main graph
// retains the full excursion, even when the next peak nearly vanishes.
function detailTrace(x, second) {
    const peak = x(second);
    const zero = peak > 0 ? 282 : 244;
    const px = u => detailLeft + u * detailWidth;
    const py = v => zero - 35 * v / Math.abs(peak);
    const at = u => second + (2 * u - 1) * halfWindow;
    const points = samples(60, u => px(u).toFixed(1) + ',' + py(x(at(u))).toFixed(2));
    const labels = ['start', 'middle', 'end'].map((anchor, i) =>
        `<text x="${px(i/2)}" y="300" text-anchor="${anchor}">${at(i/2).toFixed(2)} s</text>`).join('');
    const plot = `<path d="M10 232H350" stroke="${grid}"/>
        <text x="10" y="253" font-weight="700">${peak > 0 ? 'Peak' : 'Trough'} detail</text>
        <text x="10" y="273">${millimetres(peak)}</text>
        <text x="${detailLeft - 6}" y="${zero + 4}" text-anchor="end">0</text>
        <path d="M${detailLeft} ${zero}h${detailWidth}" stroke="#8dabb6"/>
        <polyline points="${points.join(' ')}" fill="none" stroke="${blue}" stroke-width="2.5"/>
        <path d="M${px(0.5)} 240v46" stroke="${teal}" stroke-dasharray="4 3" stroke-width="2"/>
        ${labels}`;
    return t => {
        const u = (t - second + halfWindow) / (2 * halfWindow);
        return plot + (u >= 0 && u <= 1 ? `<path d="M${px(u)} 240v46" stroke="${ink}" stroke-width="1.5"/>` : '');
    };
}

function chart(solution, peaks) {
    const traces = [
        [solution.x, blue, '', 'Total', 12],
        [solution.steady, orange, '6 4', 'Steady', 116],
        [solution.transient, violet, '2 4', 'Transient', 226]
    ].filter(([fn]) => fn);
    const data = traces.map(([fn]) => samples(360, u => fn(u * duration)));
    const maximum = Math.max(...data.flat().map(Math.abs));
    const limit = Math.max(0.1, Math.ceil(maximum * 10) / 10);
    const y = x => 151 - 55 * x / limit;
    const marks = peaks ? [0, peaks.second].map(t =>
        `<g transform="translate(${timeX(t)} 0)">
            <path d="M0 92V209" stroke="${teal}" stroke-dasharray="4 3" stroke-width="2"/>
            <path d="M0 -8L8 0L0 8L-8 0Z" transform="translate(0 ${y(solution.x(t))})" fill="${teal}" stroke="white"/>
            <text y="86" fill="${teal}" font-weight="700" text-anchor="${t ? 'middle' : 'start'}">${t.toFixed(2)} s</text>
        </g>`).join('') : '';
    const detail = peaks?.detail ? detailTrace(solution.x, peaks.second) : null;
    const key = traces.map(([, color, dash, label, start]) =>
        `<path d="M${start} 65h27" stroke="${color}" stroke-width="3" stroke-dasharray="${dash || 'none'}"/>
        <text x="${start + 32}" y="69">${label}</text>`).join('');
    const curves = traces.map(([, color, dash], index) => {
        const d = data[index].map((v, i) => `${(left + i * width / 360).toFixed(1)},${y(v).toFixed(2)}`).join(' ');
        return `<polyline data-trace points="${d}" fill="none" stroke="${color}" stroke-width="${dash ? 2 : 2.6}" stroke-dasharray="${dash || 'none'}"/>`;
    }).join('');
    const ticks = [0, 3, 6, 9, 12, 15].map(t => {
        const x = timeX(t);
        return `<path d="M${x} 96v110" stroke="${grid}"/><text x="${x}" y="222" text-anchor="middle">${t}</text>`;
    }).join('');
    const levels = [-limit, 0, limit].map(v =>
        `<path d="M${left} ${y(v)}h${width}" stroke="${v ? grid : '#8dabb6'}"/>
        <text x="32" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    return { limit, draw(t, x) {
        const mass = 186 + 118 * x / limit;
        const cursor = timeX(t);
        const coils = samples(26, u => `${(26 + (mass - 56) * u).toFixed(1)},${u === 0 || u === 1 ? 27 : Math.round(26 * u) % 2 ? 17 : 37}`);
        const label = peaks ? `. ${peaks.label} at ${peaks.times}.` : '';
        return `<svg role="img" aria-label="Moving spring and displacement against time${label}" viewBox="0 0 360 ${detail ? 310 : 232}" font-family="system-ui, sans-serif" font-size="12" fill="${ink}">
            <path d="M15 7v40" stroke="${ink}" stroke-width="5"/>
            <path d="M16 44H344" stroke="${grid}" stroke-width="3"/>
            <path d="M186 4V50" stroke="${ink}" stroke-dasharray="3 3"/>
            <polyline points="15,27 ${coils.join(' ')} ${mass},27" fill="none" stroke="${teal}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="${mass - 19}" y="12" width="38" height="30" rx="5" fill="${blue}"/>
            <text x="${mass}" y="31" text-anchor="middle" fill="white">1 kg</text>
            ${key}
            <text x="4" y="86">x (m)</text><text x="345" y="86" text-anchor="end">Time (s)</text>
            ${ticks}${levels}${curves}
            <path d="M${cursor} 93v116" stroke="${ink}" stroke-width="1.5"/>
            ${marks}
            <circle cx="${cursor}" cy="${y(x)}" r="${peaks ? 3.5 : 4.5}" stroke="white" stroke-width="1.5" fill="${blue}"/>
            ${detail ? `<g>${detail(t)}</g>` : ''}
        </svg>`;
    } };
}

function freeType(b) {
    if (!b) return 'Undamped';
    if (b === 4) return 'Critical';
    return b < 4 ? 'Underdamped' : 'Overdamped';
}

function frequencyHint(raw, period, fallback) {
    if (numeric(raw, period, 0.005)) return 'That is the correct period in seconds. Divide 2π by that time to get radians per second.';
    if (numeric(raw, 1 / period, 0.005)) return 'That is the rate in cycles per second. How many radians make one full cycle?';
    return fallback;
}

function observation({ b, force, omega, pull }, peaks) {
    if (!force) {
        if (!pull) return 'At equilibrium the mass stays still. Set Initial pull to 0.6 m for a free release.';
        if (!peaks) return 'The mass returns toward equilibrium without oscillating. There is no second peak to time.';
        return 'Select either diamond to set Time to the nearest 0.01 s. Use the time marks even when several positions round to the same value.' +
            (peaks.detail ? ' The detail plot enlarges the second turning point of the same sign.' : '');
    }
    if (!b) return omega === natural
        ? 'Undamped resonance. The oscillation envelope grows with time. There is no finite steady amplitude.'
        : 'Without damping the free component can persist indefinitely. The arrow shows the applied force.';
    return 'The 3D dot marks Steady A. The solid curve holds b fixed. The dashed ridge follows the maximum for each b. ' +
        (omega === 0 ? 'Here the drive is constant and A is the static displacement.' :
            'The steady trace remains after the transient decays.');
}

export default {
    id: 'springs',
    title: 'Spring Lab',
    question: 'Does driving a spring at its natural frequency give the largest steady displacement amplitude?',
    lesson: {
        start: {
            purpose: 'How long does one bounce take?',
            action: 'Drag Time to the right. Watch the weight as the dot on Total moves between the diamonds.',
            preset: { pull: 0.6, force: 0, b: 0, t: 0 },
            metric: 'Position x',
            stops: [
                { t: 0, label: '0 s', notice: 'The spring starts stretched, with the dot at the first diamond.' },
                { t: 1.57, label: '1.57 s', notice: 'The spring is squeezed and the dot has reached the bottom of the curve.' },
                { t: 3.14, label: '3.14 s', notice: 'The weight is back where it started and the dot is at the second diamond.' }
            ],
            example: [
                'With no drive or damping, the two diamonds mark consecutive peaks at 0.00 s and 3.14 s.',
                'The time for one complete cycle is called the period. Subtract the peak times to get T ≈ 3.14 s − 0.00 s = 3.14 s.',
                'One cycle is a full turn of 2π radians. Divide that turn by the period to find how many radians the motion covers per second.'
            ]
        },
        given: 'A 1 kg mass on a spring of stiffness 4 N/m starts from rest at x = 0.6 m. For the driven test, damping b = 2 N·s/m and a force of amplitude F₀ = 1 N oscillates at angular frequency ω.',
        find: 'Time the free oscillations, then compare steady amplitudes to locate the strongest response relative to the undamped natural frequency.',
        read: 'Drag the time graph or use Time to match the dot on Total to the moving mass. The graph shows x (m) against time (s). Changing a setting restarts Time and rescales the graph. With drive and damping, the 3D surface shows the amplitude A (m) of the Steady trace across ω (rad/s) and b (N·s/m).',
        steps: [
            {
                title: 'Time a free cycle',
                action: 'Set Initial pull to 0.6 m and both Drive force and Damping to zero. Read the times above the two diamonds on Total and subtract the earlier time from the later one.',
                record: 'Peak times and undamped period T (s)',
                preset: { pull: 0.6, force: 0, b: 0, t: 0 }
            },
            {
                title: 'Add damping',
                action: 'Keep the same pull and no drive. Raise Damping to 2 N·s/m. Select the second diamond or enter its time to see the small peak in detail.',
                record: 'Damped period (s) and second peak height (mm)',
                preset: { pull: 0.6, force: 0, b: 2, t: 0 }
            },
            {
                title: 'Compare steady amplitudes',
                action: 'Keep Damping at 2 N·s/m and set Drive force to 1 N. Try Drive frequency at 1, 1.5 and 2 rad/s. Follow the dot along the solid curve in 3D and read Steady A at each stop.',
                record: 'Steady A (m) at 1, 1.5 and 2 rad/s',
                preset: { pull: 0.6, force: 1, b: 2, omega: 1, t: 0 }
            }
        ],
        bridge: 'One cycle covers 2π radians. Use 2π/T for each free run. With a drive, Total = Steady + Transient, so the largest early excursion can be misleading. The largest steady amplitude occurs where D = (k − mω²)² + b²ω² is smallest, since A = F₀/√D.'
    },
    model: 'The motion obeys m x″ + b x′ + kx = F₀ cos(ωt), with m = 1 kg and k = 4 N/m. Without a drive, the natural angular frequency is √(k/m). Damping changes the free oscillation frequency to √(k/m − (b/2m)²) when the radicand is positive. For b > 0 and F₀ > 0 the steady amplitude in metres is A = F₀/√((k − mω²)² + b²ω²).',
    prediction: {
        result: 'At 1.5 rad/s the steady amplitude is about 0.288 m. At 2 rad/s it is 0.250 m. The 3D ridge meets the fixed-damping curve below 2 rad/s.',
        prompt: 'With b = 2 N·s/m and F₀ = 1 N, which drive frequency gives the greatest steady amplitude?',
        options: ['Below the natural frequency', 'At the natural frequency', 'Above the natural frequency']
    },
    controls: [
        { key: 'pull', label: 'Initial pull', min: -1, max: 1, step: 0.05, value: 0.6, unit: 'm' },
        { key: 'b', label: 'Damping b', min: 0, max: 6, step: 0.5, value: 2, unit: 'N·s/m' },
        { key: 'force', label: 'Drive force F₀', min: 0, max: 2, step: 0.1, value: 1, unit: 'N' },
        { key: 'omega', label: 'Drive frequency ω', min: 0, max: 4, step: 0.01, value: 2, unit: 'rad/s', when: s => s.force > 0 }
    ],
    clock: { max: duration, step: 0.01, speed: 1, unit: 's', label: 'Time' },
    create() {
        let last, solution, trace, peaks;
        let responseKey, response;
        return {
            change(s, key) {
                if (['pull', 'b', 'force', 'omega'].includes(key)) s.t = 0;
            },
            interact(s, x, y) {
                const marks = likePeaks(s);
                let time;
                if (y >= 75 && y < 232) {
                    time = (x - left) * duration / width;
                    // Include the time labels and diamonds, leaving the axis ticks free.
                    if (marks && y < 210) {
                        if (x <= left + (y < 90 ? 38 : 8)) time = 0;
                        if (Math.abs(x - timeX(marks.second)) <= (y < 90 ? 22 : 8)) time = marks.second;
                    }
                } else if (marks?.detail && y >= 232 && x >= detailLeft) {
                    const u = Math.min(1, (x - detailLeft) / detailWidth);
                    time = marks.second + (2 * u - 1) * halfWindow;
                } else return;
                s.t = Number(Math.max(0, Math.min(duration, time)).toFixed(2));
            },
            frame(s) {
                const drive = [s.force, s.omega, s.b].join('/');
                const key = s.pull + '/' + drive;
                if (last !== key) {
                    solution = motion(s);
                    peaks = likePeaks(s);
                    trace = chart(solution, peaks);
                    last = key;
                }
                const x = solution.x(s.t);
                const driven = Boolean(solution.steady);
                // The response surface and its marked point depend on the
                // drive and damping alone. Time and initial pull move the chart.
                if (driven && s.predicted && drive !== responseKey) {
                    response = responseSurface(s);
                    responseKey = drive;
                }
                const metrics = [['Position x', fixed(x) + ' m'], ['Damping regime', freeType(s.b)]];
                let caption = `At ${s.t.toFixed(2)} s the mass is at ${fixed(x)} m.`;
                if (!s.predicted) {
                    caption += ' The drive starts at maximum force.';
                } else if (driven) {
                    metrics.push(['Drive ω', s.omega + ' rad/s'], ['Steady A', amplitude(s.force, s.omega, s.b).toFixed(6) + ' m']);
                    caption += ` Steady displacement is ${fixed(solution.steady(s.t))} m and the transient contributes ${fixed(solution.transient(s.t))} m.`;
                } else if (peaks) {
                    metrics.push([peaks.label, peaks.times]);
                    if (peaks.detail) {
                        metrics.push([s.pull > 0 ? 'Second peak' : 'Second trough', millimetres(solution.x(peaks.second))]);
                    }
                }
                return {
                    scene: driven && s.predicted ? response : mechanism(x / trace.limit, s.force * Math.cos(s.omega * s.t)),
                    metrics, graphic: trace.draw(s.t, x), caption,
                    note: s.predicted ? observation(s, peaks) : 'The arrow shows the applied force. The response surface appears after your prediction.'
                };
            }
        };
    },
    practice: [
        {
            kind: 'Measure',
            prompt: 'A 1 kg mass on a 4 N/m spring starts at rest at 0.6 m. With F₀ = 0 N and b = 0 N·s/m, what is its natural angular frequency in rad/s?',
            method: 'Read the two positive peak times at the diamonds on Total. Record the period T = t₂ − t₁ in seconds, then enter 2π/T.',
            preset: { pull: 0.6, force: 0, b: 0, t: 0 },
            unit: 'rad/s', answer: 2, tolerance: 0.01,
            hint: raw => frequencyHint(raw, Math.PI, 'From a peak to a trough is half a cycle. For a full cycle, find when the mass returns to its starting position.'),
            explanation: 'The peaks at 0.00 and 3.14 s give T ≈ 3.14 s and 2π/T ≈ 2.00 rad/s. The model gives ω₀ = √(k/m) = √4 = 2 rad/s.'
        },
        {
            kind: 'Measure',
            prompt: 'For m = 1 kg, k = 4 N/m and a 0.6 m release from rest, keep F₀ = 0 N and set b = 2 N·s/m. What is the damped free angular frequency in rad/s?',
            method: 'Read both positive peak times from the diamonds on Total. Use the time marks to 0.01 s because rounded heights repeat. Subtract to get T in seconds, then enter 2π/T.',
            preset: { pull: 0.6, force: 0, b: 2, t: 0 },
            unit: 'rad/s', answer: Math.sqrt(3), tolerance: 0.01,
            hint: raw => frequencyHint(raw, 2 * Math.PI / Math.sqrt(3), 'The next positive peak is tiny. Select its diamond and check the detail plot. One cycle takes longer than in the undamped run.'),
            explanation: 'T ≈ 3.63 − 0.00 = 3.63 s, so 2π/T ≈ 1.73 rad/s. This agrees with √(k/m − (b/2m)²) = √3 rad/s. Damping also reduces the height to about 16 mm.'
        },
        {
            kind: 'Calculate',
            prompt: 'For m = 1 kg, k = 4 N/m, b = 2 N·s/m and F₀ = 1 N, which drive frequency ω maximizes steady amplitude A? Give rad/s to two decimal places.',
            method: 'Use the solid curve at b = 2 to estimate the peak. For precision, set u = ω² and minimize D = (4 − u)² + 4u for u ≥ 0 by completing the square. Convert u back to ω.',
            preset: { pull: 0.6, force: 1, b: 2, omega: 1.5, t: 0 },
            unit: 'rad/s', answer: Math.sqrt(2), tolerance: 0.005,
            hint: 'Expand to u² − 4u + 16. Which square starts with u² − 4u? A is largest when that square vanishes.',
            explanation: 'D = (u − 2)² + 12 is smallest at u = 2. The drive frequency is √2 ≈ 1.41 rad/s. The steady amplitude there is about 0.289 m.'
        },
        {
            kind: 'Explain',
            prompt: 'With m = 1 kg, k = 4 N/m, b = 2 N·s/m and F₀ = 1 N, why is Steady A larger at √2 rad/s than at the natural frequency 2 rad/s?',
            method: 'On paper, compare the two terms of D = (4 − ω²)² + 4ω² at each frequency. A = 1/√D. The slider can approximate √2 with 1.41 rad/s.',
            preset: { pull: 0.6, force: 1, b: 2, omega: 1.41, t: 0 },
            options: [
                'The stiffness and inertia cancel at √2, making the first term zero.',
                'The damping term falls by more than the first term rises.',
                'A larger initial transient at √2 increases the steady amplitude.'
            ],
            answer: 1, hint: 'Substitute ω² = 4 and then ω² = 2. Which change has the larger magnitude?',
            explanation: 'At 2 rad/s the terms are 0 + 16. At √2 rad/s they are 4 + 8. The drop of 8 in the damping term outweighs the rise of 4 in the first term. A smaller denominator gives a larger amplitude.'
        }
    ],
    transfer: [
        {
            kind: 'Calculate',
            prompt: 'A stiffer spring has k = 6 N/m, m = 1 kg, b = 3 N·s/m and F₀ = 1 N. Which nonnegative drive frequency maximizes steady amplitude, in rad/s?',
            method: 'Work on paper because the lab fixes k at 4 N/m. Set u = ω² and minimize (k − mu)² + b²u for u ≥ 0, including the constant force at u = 0.',
            unit: 'rad/s', answer: Math.sqrt(1.5), tolerance: 0.01,
            hint: 'Expand (6 − u)² + 9u. Complete the square, check that the minimizing u is allowed, then take its square root.',
            explanation: 'D = u² − 3u + 36 = (u − 1.5)² + 33.75. Its minimum occurs at u = 1.5, so ω = √1.5 ≈ 1.22 rad/s.'
        },
        {
            kind: 'Predict',
            prompt: 'For k = 6 N/m, m = 1 kg and b = 4 N·s/m, compare a free release from 0.6 m with a drive of amplitude 1 N. Does the free mass oscillate, and where is the driven maximum?',
            method: 'Reason on paper. For u = ω², the linear term of D is (b² − 2mk)u, so a positive peak frequency requires b² < 2mk. Free oscillation requires k/m − (b/2m)² > 0, or b² < 4mk.',
            options: [
                'Free motion decays without oscillation and the maximum is at zero frequency.',
                'Free motion oscillates and the maximum is at a positive frequency.',
                'Free motion oscillates and the maximum is at zero frequency.'
            ],
            answer: 2,
            hint: 'Compare b² with both thresholds. A zero-frequency drive applies a constant force.',
            explanation: 'Here 2mk = 12, b² = 16 and 4mk = 24. D increases for u ≥ 0, so the largest steady displacement occurs at zero frequency. The free oscillation frequency is still √(6 − 4) = √2 rad/s.'
        }
    ]
};
