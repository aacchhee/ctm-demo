// All cases use a 1 kg mass and a 4 N/m spring. The mass starts at rest.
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
const fixed = n => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3);

function responseSurface({ force, omega, b }) {
    const height = (w, damping) => amplitude(force, w, damping);
    const point = (w, damping) => [w, damping, height(w, damping)];
    const current = point(omega, b);
    const frequencies = [0, 4];
    const damping = [0.5, 6];
    return {
        box: [frequencies, damping, [0, 1.05 * force]],
        axes: ['ω', 'b', 'A'],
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

function chart(solution) {
    const traces = [
        [solution.x, blue, '', 'Total', 12],
        [solution.steady, orange, '6 4', 'Steady', 116],
        [solution.transient, violet, '2 4', 'Transient', 226]
    ].filter(([fn]) => fn);
    const data = traces.map(([fn]) => samples(360, u => fn(u * duration)));
    const maximum = Math.max(...data.flat().map(Math.abs));
    const limit = Math.max(0.1, Math.ceil(maximum * 10) / 10);
    const left = 43;
    const width = 300;
    const y = x => 151 - 55 * x / limit;
    const key = traces.map(([, color, dash, label, start]) =>
        `<path d="M${start} 65h27" stroke="${color}" stroke-width="3" stroke-dasharray="${dash || 'none'}"/>
        <text x="${start + 32}" y="69">${label}</text>`).join('');
    const curves = traces.map(([, color, dash], index) => {
        const d = data[index].map((v, i) => `${(left + i * width / 360).toFixed(1)},${y(v).toFixed(2)}`).join(' ');
        return `<polyline points="${d}" fill="none" stroke="${color}" stroke-width="${dash ? 2 : 2.6}" stroke-dasharray="${dash || 'none'}"/>`;
    }).join('');
    const ticks = [0, 3, 6, 9, 12, 15].map(t => {
        const x = left + t * width / duration;
        return `<path d="M${x} 96v110" stroke="${grid}"/><text x="${x}" y="222" text-anchor="middle">${t}</text>`;
    }).join('');
    const levels = [-limit, 0, limit].map(v =>
        `<path d="M${left} ${y(v)}h${width}" stroke="${v ? grid : '#8dabb6'}"/>
        <text x="37" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    return { limit, draw(t, x) {
        const mass = 186 + 118 * x / limit;
        const cursor = left + t * width / duration;
        const coils = samples(26, u => `${(26 + (mass - 56) * u).toFixed(1)},${u === 0 || u === 1 ? 27 : Math.round(26 * u) % 2 ? 17 : 37}`);
        return `<svg role="img" aria-label="Moving spring and displacement against time" viewBox="0 0 360 232" font-family="system-ui, sans-serif" font-size="12" fill="${ink}">
            <path d="M15 7v40" stroke="${ink}" stroke-width="5"/>
            <path d="M16 44H344" stroke="${grid}" stroke-width="3"/>
            <path d="M186 4V50" stroke="${ink}" stroke-dasharray="3 3"/>
            <polyline points="15,27 ${coils.join(' ')} ${mass},27" fill="none" stroke="${teal}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="${mass - 19}" y="12" width="38" height="30" rx="5" fill="${blue}"/>
            <text x="${mass}" y="31" text-anchor="middle" fill="white">1 kg</text>
            ${key}
            <text x="10" y="86">x (m)</text><text x="345" y="86" text-anchor="end">Time (s)</text>
            ${ticks}${levels}${curves}
            <path d="M${cursor} 93v116" stroke="${ink}" stroke-width="1.5"/>
            <circle cx="${cursor}" cy="${y(x)}" r="4.5" stroke="white" stroke-width="1.5" fill="${blue}"/>
        </svg>`;
    } };
}

function freeType(b) {
    if (!b) return 'Undamped';
    if (b === 4) return 'Critical';
    return b < 4 ? 'Underdamped' : 'Overdamped';
}

function observation({ b, force, omega }) {
    if (!force) return 'Free release. The dashed line marks equilibrium. Increase F₀ to apply a drive.';
    if (!b) return omega === natural
        ? 'Undamped resonance. The oscillation envelope grows with time. There is no finite steady amplitude.'
        : 'Without damping the free component can persist indefinitely. The arrow shows the applied force.';
    return 'The surface spans b = 0.5 to 6 N·s/m. The solid curve holds b fixed and the dashed ridge tracks maximum A. ' +
        (omega === 0 ? 'Here the drive is constant and A is the static displacement.' :
            'The steady trace remains after the transient decays.');
}

export default {
    id: 'springs',
    title: 'Spring Lab',
    question: 'Does the largest displacement occur at the natural frequency?',
    intro: 'Set F₀ and b to zero and release the mass from rest. Add damping, turn on the drive, then sweep ω to find the largest steady amplitude.',
    model: 'm x″ + b x′ + kx = F₀ cos(ωt), with m = 1 kg and k = 4 N/m. For b > 0 and F₀ > 0 the response surface shows A = F₀ / √((k − mω²)² + b²ω²) in metres. With either zero, the 3D view shows the mass instead. The trace rescales to fit each run.',
    prediction: {
        result: 'The displacement peaks below 2 rad/s. Compare the steady response at √2 and 2 rad/s with damping fixed at 2 N·s/m.',
        prompt: 'A 1 kg mass has k = 4 N/m and b = 2 N·s/m. Where will its steady displacement peak under a sinusoidal drive?',
        options: ['Below 2 rad/s', 'At 2 rad/s', 'Above 2 rad/s']
    },
    controls: [
        { key: 'pull', label: 'Initial pull', min: -1, max: 1, step: 0.05, value: 0.6, unit: 'm' },
        { key: 'b', label: 'Damping b', min: 0, max: 6, step: 0.5, value: 2, unit: 'N·s/m' },
        { key: 'force', label: 'Drive force F₀', min: 0, max: 2, step: 0.1, value: 1, unit: 'N' },
        { key: 'omega', label: 'Drive frequency ω', min: 0, max: 4, step: 0.01, value: 2, unit: 'rad/s', when: s => s.force > 0 }
    ],
    clock: { max: duration, step: 0.01, speed: 1, unit: 's', label: 'Time' },
    create() {
        let last, solution, trace;
        return {
            change(s, key) {
                if (['pull', 'b', 'force', 'omega'].includes(key)) s.t = 0;
            },
            frame(s) {
                const key = [s.pull, s.force, s.omega, s.b].join('/');
                if (last !== key) {
                    solution = motion(s);
                    trace = chart(solution);
                    last = key;
                }
                const x = solution.x(s.t);
                const driven = Boolean(solution.steady);
                const metrics = [['Position x', fixed(x) + ' m'], ['Free motion', freeType(s.b)]];
                let caption = `At ${s.t.toFixed(2)} s the mass is at ${fixed(x)} m.`;
                if (!s.predicted) {
                    caption += ' The drive starts at maximum force.';
                } else if (driven) {
                    metrics.push(['Steady A', fixed(amplitude(s.force, s.omega, s.b)) + ' m'],
                        ['Peak ω', fixed(peakFrequency(s.b)) + ' rad/s']);
                    caption += ` Steady displacement is ${fixed(solution.steady(s.t))} m and the transient contributes ${fixed(solution.transient(s.t))} m.`;
                } else if (s.b < 4) {
                    metrics.push(['Free frequency', fixed(Math.sqrt(stiffness - s.b ** 2 / 4)) + ' rad/s']);
                }
                return {
                    scene: driven && s.predicted ? responseSurface(s) : mechanism(x / trace.limit, s.force * Math.cos(s.omega * s.t)),
                    metrics, graphic: trace.draw(s.t, x), caption,
                    note: s.predicted ? observation(s) : 'The arrow shows the applied force. The response surface appears after your prediction.'
                };
            }
        };
    },
    practice: [
        {
            prompt: 'For m = 1 kg and k = 4 N/m, find the undamped natural angular frequency.',
            unit: 'rad/s', answer: 2,
            hint: 'The ratio k/m is the square of the natural angular frequency.',
            explanation: 'ω₀ = √(k/m) = √4 = 2 rad/s.'
        },
        {
            prompt: 'A free release has m = 1 kg, k = 4 N/m and b = 2 N·s/m. What angular frequency can you measure from successive peaks of the displacement trace?',
            unit: 'rad/s', answer: Math.sqrt(3), tolerance: 0.01,
            hint: 'Which term dissipates energy? For a free oscillation subtract (b/2m)² from k/m before taking the square root.',
            explanation: 'The free oscillation frequency is √(4 − 1) = √3 rad/s. The envelope decays as exp(−t).'
        },
        {
            prompt: 'For m = 1 kg, k = 4 N/m, b = 2 N·s/m and F₀ = 1 N, at what angular frequency does the response surface reach its maximum along this fixed-b section?',
            unit: 'rad/s', answer: Math.sqrt(2), tolerance: 0.01,
            hint: 'Minimize the squared denominator of A. With u = ω² it becomes (4 − u)² + 4u.',
            explanation: 'The denominator squared is (u − 2)² + 12. Its minimum at u = 2 gives the driven peak √2 rad/s.'
        },
        {
            prompt: 'Why does damping move the displacement peak below the natural frequency in this driven case?',
            options: ['Damping increases the mass.', 'The damping term in the squared denominator grows with ω².', 'Damping reduces the stiffness to zero.'],
            answer: 1, hint: 'At ω₀ the stiffness and inertia cancel. What part of the denominator remains?',
            explanation: 'The b²ω² term penalizes higher frequencies. Reducing ω slightly below ω₀ lowers the denominator and increases A.'
        }
    ],
    transfer: [
        {
            prompt: 'Let b rise to 3 N·s/m for m = 1 kg, k = 4 N/m and F₀ = 1 N. What nonnegative ω maximizes A, including a constant force at ω = 0?',
            unit: 'rad/s', answer: 0,
            hint: 'Write (4 − ω²)² + 9ω² as a polynomial in ω² and inspect its minimum on ω² ≥ 0.',
            explanation: 'The denominator squared is 16 + ω² + ω⁴. It increases for ω > 0, so the largest displacement is static.'
        },
        {
            prompt: 'With m = 1 kg, k = 4 N/m and b = 3 N·s/m, why can a free release oscillate even without a positive-frequency displacement peak?',
            options: ['The mass has reached critical damping.', 'The natural frequency is now zero.', 'b² exceeds 2mk but remains below 4mk.'],
            answer: 2,
            hint: 'Compare the condition for a positive driven peak with the condition for complex roots of the free equation.',
            explanation: 'Here 8 < 9 < 16. The driven peak reaches zero frequency at b² = 2mk. Free oscillations survive until b² = 4mk.'
        }
    ]
};
