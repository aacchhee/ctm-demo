// Horizontal distances in metres, vertical displacements in centimetres.
// Two outgoing waves have the same constant amplitude and speed.
const speed = 2;
const tau = 2 * Math.PI;
const edge = 5;
const period = s => s.wavelength / speed;
const blue = '#2562b9';
const orange = '#c64828';
const violet = '#7345b3';
const teal = '#00796f';
const ink = '#153044';
const grid = '#d3e2e5';
const sample = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

export function tank({ a, b, wavelength, phase }) {
    const sign = phase === 'reverse' ? -1 : 1;
    const k = tau / wavelength;
    const wave = (distance, t) => Math.cos(k * (distance - speed * t));
    return {
        height(x, y, t) {
            return wave(Math.hypot(x - a, y), t) + sign * wave(Math.hypot(x - b, y), t);
        },
        probe(x, y) {
            const left = Math.hypot(x - a, y);
            const right = Math.hypot(x - b, y);
            const delta = Math.abs(left - right);
            const angle = k * delta / 2;
            const amplitude = 2 * Math.abs(sign === 1 ? Math.cos(angle) : Math.sin(angle));
            const node = amplitude < 1e-12;
            return {
                left, right, delta, node, amplitude: node ? 0 : amplitude,
                first: t => wave(left, t),
                second: t => sign * wave(right, t),
                sum: t => node ? 0 : wave(left, t) + sign * wave(right, t)
            };
        }
    };
}

// A fixed absolute path difference d cuts out two hyperbola branches.
// At the extremes these degenerate into the centre line or two exterior rays.
export function nodalLines({ a, b, wavelength, phase }) {
    const mid = (a + b) / 2;
    const half = (b - a) / 2;
    const lines = [];
    for (let d = phase === 'reverse' ? 0 : wavelength / 2; d <= b - a + 1e-12; d += wavelength) {
        if (d === 0) {
            lines.push([[mid, -edge], [mid, edge]]);
        } else if (Math.abs(d - (b - a)) < 1e-12) {
            lines.push([[-edge, 0], [a, 0]], [[b, 0], [edge, 0]]);
        } else {
            const major = d / 2;
            const minor = Math.sqrt(half ** 2 - major ** 2);
            for (const direction of [-1, 1]) {
                const extent = Math.min(edge, minor * Math.sqrt(((edge - direction * mid) / major) ** 2 - 1));
                lines.push(sample(48, u => {
                    const y = (2 * u - 1) * extent;
                    return [mid + direction * major * Math.hypot(1, y / minor), y];
                }));
            }
        }
    }
    return lines;
}

function scene({ a, b, phase, wavelength, t, x, y }, model, nodes) {
    const height = (u, v) => model.height(u, v, t);
    const buoy = [x, y, height(x, y)];
    return {
        box: [[-edge, edge], [-edge, edge], [-2, 2]],
        aspect: [1, 1, 0.43],
        axes: ['x (m)', 'y (m)', 'h (cm)'],
        camera: [-0.48, 0.75],
        surfaces: [{
            key: [a, b, phase, wavelength, t].join('/'),
            parents: [height, [-edge, edge], [-edge, edge]],
            attrs: {
                resolution: 56, colorRange: [-2, 2], wire: { lines: 16, strength: 0.14 },
                colorMap: (_u, _v, z) => {
                    const f = (z + 2) / 4;
                    return [28 + 188 * f * f, 89 + 145 * f, 164 + 61 * f];
                }
            }
        }],
        lines: [
            { points: nodes.flatMap(line => [...line.map(([u, v]) => [u, v, 0]), null]), color: ink, width: 2, dash: true },
            { points: [[x, y, -2], buoy], color: orange, width: 2 }
        ],
        points: [
            { xyz: [a, 0, height(a, 0)], color: blue, size: 4, label: 'A' },
            { xyz: [b, 0, height(b, 0)], color: violet, size: 4, label: 'B' },
            { xyz: buoy, color: orange, size: 6, label: 'P' }
        ]
    };
}

const map = { cx: 97, cy: 106, scale: 14.4 };
const mapX = x => map.cx + x * map.scale;
const mapY = y => map.cy - y * map.scale;
const fmt = n => Math.abs(n) < 0.0005 ? '0.000' : n.toFixed(3);

function plan({ x, y, a, b, t, phase, wavelength }, nodes) {
    const paths = nodes.map(line => {
        const points = line.map(([u, v]) => `${mapX(u).toFixed(2)},${mapY(v).toFixed(2)}`).join(' ');
        return `<polyline points="${points}" fill="none" stroke="${ink}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
    }).join('');
    const sources = [[a, blue, 'A'], [b, violet, 'B']];
    const rings = sources.map(([u, color, label]) => {
        // Each ring follows one crest of the corresponding incident wave.
        const offset = label === 'B' && phase === 'reverse' ? wavelength / 2 : 0;
        const circles = [];
        for (let r = (speed * t + offset) % wavelength; r < 11; r += wavelength) {
            circles.push(`<circle cx="${mapX(u)}" cy="${map.cy}" r="${r * map.scale}" fill="none" stroke="${color}" opacity=".22"/>`);
        }
        return circles.join('');
    }).join('');
    const markers = sources.map(([u, color, label]) =>
        `<circle cx="${mapX(u)}" cy="${map.cy}" r="4.5" stroke="white" fill="${color}"/>
        <text x="${mapX(u)}" y="${map.cy - 9}" text-anchor="middle" fill="${color}" font-weight="bold">${label}</text>`).join('');
    return `<text x="97" y="18" text-anchor="middle" font-weight="600">Tank (m)</text>
        <rect x="25" y="34" width="144" height="144" fill="#edf8fa" stroke="${grid}"/>
        <path d="M25 106H169M97 34V178" stroke="${grid}"/>
        <clipPath id="wave-tank"><rect x="25" y="34" width="144" height="144"/></clipPath>
        <g clip-path="url(#wave-tank)">${rings}</g>
        ${paths}
        <path d="M${mapX(a)} 106L${mapX(x)} ${mapY(y)}L${mapX(b)} 106" fill="none" stroke="${teal}" stroke-width="2"/>
        ${markers}
        <circle cx="${mapX(x)}" cy="${mapY(y)}" r="5" fill="${orange}" stroke="white" stroke-width="1.5"/>
        ${[-5, 0, 5].map(v => `<text x="${mapX(v)}" y="195" text-anchor="middle">${v}</text>
        <text x="18" y="${mapY(v) + 4}" text-anchor="end">${v}</text>`).join('')}`;
}

function graphic(s, probe, nodes) {
    if (!s.predicted) {
        return `<svg role="img" aria-label="Tank map with paths from A and B to P" viewBox="0 0 360 232" font-family="system-ui, sans-serif" font-size="12" fill="${ink}">
            <g transform="translate(75 2) scale(1.08)">${plan(s, [])}
                <text x="${mapX(s.x)}" y="${mapY(s.y) + 19}" fill="${orange}" font-weight="bold" text-anchor="middle">P</text>
            </g>
        </svg>`;
    }
    const time = period(s);
    const cursor = 207 + 144 * s.t / time;
    const traces = [
        [probe.first, blue, '5 3', 'A', 189],
        [probe.second, violet, '1 3', 'B', 234],
        [probe.sum, orange, 'none', 'Sum', 279]
    ];
    const curves = traces.map(([fn, color, dash, label, start]) => {
        const points = sample(120, u => `${(207 + 144 * u).toFixed(1)},${(106 - 36 * fn(u * time)).toFixed(2)}`).join(' ');
        return `<g stroke="${color}" stroke-width="${label === 'Sum' ? 2.8 : 2}" stroke-linecap="round" stroke-dasharray="${dash}">
            <polyline points="${points}" fill="none"/><path d="M${start} 215h22"/>
        </g><text x="${start + 26}" y="219">${label}</text>`;
    }).join('');
    return `<svg role="img" aria-label="Tank map and buoy height over one cycle" viewBox="0 0 360 232" font-family="system-ui, sans-serif" font-size="12" fill="${ink}">
        ${plan(s, nodes)}
        <text x="279" y="18" text-anchor="middle" font-weight="600">Height at P (cm)</text>
        <rect x="207" y="34" width="144" height="144" fill="#f7fafb" stroke="${grid}"/>
        <path d="M207 70h144M207 142h144M279 34v144" stroke="${grid}"/>
        <path d="M207 106h144" stroke="#8dabb6"/>
        ${[-2, 0, 2].map(v => `<text x="201" y="${110 - 36 * v}" text-anchor="end">${v}</text>`).join('')}
        ${curves}
        <path d="M${cursor} 32V180" stroke="${ink}" stroke-width="1.4"/>
        <circle cx="${cursor}" cy="${106 - 36 * probe.sum(s.t)}" r="4.5" fill="${orange}" stroke="white" stroke-width="1.5"/>
        <text x="207" y="195">0</text><text x="279" y="195" text-anchor="middle">Time (s)</text>
        <text x="351" y="195" text-anchor="end">${time}</text>
        ${nodes.length ? `<path d="M24 215h23" stroke="${ink}" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="52" y="219">Nodes</text>` : ''}
        <circle cx="118" cy="215" r="4.5" fill="${orange}"/><text x="128" y="219">P</text>
    </svg>`;
}

function observation(s, probe, nodes) {
    if (!nodes.length) return 'The sources are less than half a wavelength apart. The paths cannot differ enough for cancellation.';
    if (probe.node) return 'P is a node. The two waves cancel throughout the cycle. Move P off the dashed line to see how its amplitude changes.';
    if (s.phase === 'reverse') return 'P moves over a cycle. Try the midpoint of the two sources, where the two paths are equal.';
    const firstNode = (s.a + s.b) / 2 + s.wavelength / 4;
    return `P moves over a cycle. Try x = ${+firstNode.toFixed(3)} m, y = 0 on the first dashed line to the right of the midpoint.`;
}

export default {
    id: 'waves',
    title: 'Wave Detective',
    question: 'Does a buoy at zero height always sit on a node?',
    intro: 'Move the buoy P on the tank map or enter its coordinates. Follow it for one cycle, then move a source or reverse B and see where the water stays still.',
    model: 'The sources lie on y = 0. Each sends out a 1 cm wave at 2 m/s. Add cos(2π(r − 2t)/λ) for the two path lengths r in metres, subtracting B when reversed. The ideal waves have no spreading loss or reflections. Heights are exaggerated.',
    prediction: {
        result: 'At half a wavelength of path difference every crest meets a trough. The buoy remains still even as the two component waves change.',
        prompt: 'With equal in-phase waves, the buoy is exactly half a wavelength farther from A than from B. What will it do over one cycle?',
        options: ['Stay at zero height', 'Cross zero twice', 'Cross zero four times']
    },
    controls: [
        { key: 'phase', label: 'Source B', value: 'same',
            options: [{ value: 'same', label: 'In phase with A' }, { value: 'reverse', label: 'Reversed by π' }] },
        { key: 'a', label: 'Source A x', min: -4, max: -0.5, step: 0.1, value: -2, unit: 'm' },
        { key: 'b', label: 'Source B x', min: 0.5, max: 4, step: 0.1, value: 2, unit: 'm' },
        { key: 'wavelength', label: 'Wavelength λ', min: 2, max: 5, step: 0.5, value: 2, unit: 'm' },
        { key: 'x', label: 'Buoy x', min: -5, max: 5, step: 0.005, value: 0.5, unit: 'm' },
        { key: 'y', label: 'Buoy y', min: -5, max: 5, step: 0.01, value: 0, unit: 'm' }
    ],
    clock: { max: period, step: 0.01, speed: 0.3, unit: 's', label: 'Time', loop: true },
    create() {
        return {
            change(s, key) {
                if (key === 'wavelength') s.t = 0;
            },
            interact(s, x, y) {
                if (x < 25 || x > 169 || y < 34 || y > 178) return;
                s.x = Math.round(200 * (x - map.cx) / map.scale) / 200;
                s.y = Math.round(100 * (map.cy - y) / map.scale) / 100;
            },
            frame(s) {
                const model = tank(s);
                const probe = model.probe(s.x, s.y);
                const nodes = s.predicted ? nodalLines(s) : [];
                const amplitude = !probe.node && probe.amplitude < 0.0005
                    ? probe.amplitude.toPrecision(2) : fmt(probe.amplitude);
                const range = probe.node ? 'The sum stays at zero.' : `The sum ranges from −${amplitude} to ${amplitude} cm.`;
                const paths = `At P the paths are ${fmt(probe.left)} m from A and ${fmt(probe.right)} m from B.`;
                return {
                    scene: scene(s, model, nodes),
                    metrics: s.predicted ? [
                        ['Path difference', fmt(probe.delta) + ' m'],
                        ['Buoy height', fmt(probe.sum(s.t)) + ' cm'],
                        ['Buoy amplitude', amplitude + ' cm'],
                        ['Period', period(s) + ' s']
                    ] : [['Path difference', fmt(probe.delta) + ' m'], ['Wavelength', s.wavelength + ' m']],
                    graphic: graphic(s, probe, nodes),
                    caption: paths + ' ' + (s.predicted ? range : `Each wave has wavelength ${s.wavelength} m.`),
                    note: s.predicted ? observation(s, probe, nodes) : ''
                };
            }
        };
    },
    practice: [
        {
            prompt: 'Two equal waves are in phase and λ = 2 m. What is the smallest absolute path difference that keeps a buoy still?',
            unit: 'm', answer: 1,
            hint: 'At equal distances the crests arrive together. How far apart are a crest and the next trough?',
            explanation: 'A half-cycle shift aligns every crest with a trough. The first node is at λ/2 = 1 m.'
        },
        {
            prompt: 'With equal in-phase sources and λ = 2 m, which pair of paths gives a permanent node?',
            options: ['3 m and 3 m', '3 m and 5 m', '3 m and 6 m'],
            answer: 2,
            hint: 'Subtract the path lengths. Cancellation requires a half-integer number of wavelengths.',
            explanation: 'The difference is 3 m = 1.5λ. All nodal differences are (n + ½)λ for nonnegative integers n.'
        },
        {
            prompt: 'A buoy is at zero height at one instant. Which further observation establishes that it lies on a node?',
            options: ['Both waves have the same speed.', 'Its height remains zero throughout a whole cycle.', 'It reaches zero again half a cycle later.'],
            answer: 1,
            hint: 'An ordinary moving buoy crosses zero twice in every cycle.',
            explanation: 'A node has zero oscillation amplitude. A single crossing, or even two crossings, also occurs away from the nodes.'
        }
    ],
    transfer: [
        {
            prompt: 'Reverse B by π with equal amplitudes and λ = 2 m. What is the smallest strictly positive absolute path difference that gives a node?',
            unit: 'm', answer: 2,
            hint: 'The reversal supplies the half-cycle offset. Which path difference preserves that offset?',
            explanation: 'The new nodes satisfy |rA − rB| = nλ. The first positive difference is 2 m.'
        },
        {
            prompt: 'Two equal in-phase sources are 4 m apart with λ = 2 m. What happens on the perpendicular bisector when B is reversed by π?',
            options: ['Every point on the bisector becomes a node.', 'Every point doubles its amplitude.', 'Only the midpoint becomes a node.'],
            answer: 0, hint: 'Compare the two distances at any point on the perpendicular bisector.',
            explanation: 'The paths are equal everywhere on the bisector. The phase reversal makes the two contributions opposite at every instant.'
        }
    ]
};
