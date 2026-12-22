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
            { points: nodes.points, color: ink, width: 2, dash: true },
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
const fmt = n => Math.abs(n) < 0.0005 ? '0.000' : n.toFixed(3).replace('-', '−');

function nodeGeometry(s) {
    const lines = s.predicted ? nodalLines(s) : [];
    const paths = lines.map(line => {
        const points = line.map(([u, v]) => `${mapX(u).toFixed(2)},${mapY(v).toFixed(2)}`).join(' ');
        return `<polyline points="${points}" fill="none" stroke="${ink}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
    }).join('');
    const points = lines.flatMap(line => [...line.map(([u, v]) => [u, v, 0]), null]);
    return { points, paths };
}

function plan({ x, y, a, b, t, phase, wavelength }, nodes) {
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
        <text x="177" y="195" font-weight="bold">x</text>
        <text x="11" y="20" font-weight="bold">y</text>
        <rect x="25" y="34" width="144" height="144" fill="#edf8fa" stroke="${grid}"/>
        <path d="M25 106H169M97 34V178" stroke="${grid}"/>
        <clipPath id="wave-tank"><rect x="25" y="34" width="144" height="144"/></clipPath>
        <g clip-path="url(#wave-tank)">${rings}</g>
        <g data-trace>${nodes.paths}</g>
        <path d="M${mapX(a)} 106L${mapX(x)} ${mapY(y)}L${mapX(b)} 106" fill="none" stroke="${teal}" stroke-width="2"/>
        ${markers}
        <circle cx="${mapX(x)}" cy="${mapY(y)}" r="5" fill="${orange}" stroke="white" stroke-width="1.5"/>
        ${[-5, 0, 5].map(v => `<text x="${mapX(v)}" y="195" text-anchor="middle">${v}</text>
        <text x="18" y="${mapY(v) + 4}" text-anchor="end">${v}</text>`).join('')}`;
}

function traceCurves(probe, time) {
    const traces = [
        [probe.first, blue, '5 3', 'A', 189],
        [probe.second, violet, '1 3', 'B', 234],
        [probe.sum, orange, 'none', 'Sum', 279]
    ];
    return traces.map(([fn, color, dash, label, start]) => {
        const points = sample(120, u => `${(207 + 144 * u).toFixed(1)},${(106 - 36 * fn(u * time)).toFixed(2)}`).join(' ');
        return `<g stroke="${color}" stroke-width="${label === 'Sum' ? 2.8 : 2}" stroke-linecap="round" stroke-dasharray="${dash}">
            <polyline data-trace points="${points}" fill="none"/><path d="M${start} 215h22"/>
        </g><text x="${start + 26}" y="219">${label}</text>`;
    }).join('');
}

function graphic(s, probe, nodes, curves) {
    if (!s.predicted) {
        return `<svg role="img" aria-label="Tank map with paths from A and B to P" viewBox="0 0 360 232" font-family="system-ui, sans-serif" font-size="12" fill="${ink}">
            <g transform="translate(75 2) scale(1.08)">${plan(s, nodes)}
                <text x="${mapX(s.x)}" y="${mapY(s.y) + 19}" fill="${orange}" font-weight="bold" text-anchor="middle">P</text>
            </g>
        </svg>`;
    }
    const time = period(s);
    const cursor = 207 + 144 * s.t / time;
    return `<svg role="img" aria-label="Tank map with x right and y up in metres. Heights from A and B and their sum at P in centimetres over one cycle in seconds." viewBox="0 0 360 232" font-family="system-ui, sans-serif" font-size="12" fill="${ink}">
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
        ${nodes.points.length ? `<path d="M24 215h23" stroke="${ink}" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="52" y="219">Nodes</text>` : ''}
        <circle cx="118" cy="215" r="4.5" fill="${orange}"/><text x="128" y="219">P</text>
    </svg>`;
}

function observation(s, probe, nodes) {
    if (!nodes.points.length) return 'The sources are less than half a wavelength apart. The paths cannot differ enough for cancellation.';
    if (!probe.node && probe.amplitude < 0.05) return 'A tap near a dashed line can leave a small amplitude. Check the readout and type precise Buoy x and Buoy y values.';
    if (probe.node) return 'Move Time to a crest of A. Where is B at the same instant? Compare their contributions again half a period later.';
    if (Math.abs(probe.amplitude - 2) < 1e-12) return 'Where A and B overlap, compare their values in the caption. Follow Sum through a zero crossing and on to a peak.';
    if (s.phase === 'reverse') return 'Try the midpoint between the sources. How does the shape of Sum change?';
    const firstNode = (s.a + s.b) / 2 + s.wavelength / 4;
    return `Try Buoy x = ${+firstNode.toFixed(3)} m and Buoy y = 0 m on the first dashed line to the right of the midpoint. Compare amplitudes.`;
}

const right = { x: 0.5, y: 0, t: 0.25 };
const middle = { x: 0, y: 0, t: 0.25 };

export default {
    id: 'waves',
    title: 'Wave Detective',
    question: 'Does a buoy at zero height always sit on a node?',
    lesson: {
        start: {
            purpose: 'Can a moving buoy have zero height?',
            action: 'Drag Time to the right. Watch buoy P as the orange dot on the Sum curve crosses zero.',
            preset: { x: 0, y: 0, t: 0 },
            metric: 'Buoy height',
            stops: [
                { t: 0, label: '0 s', notice: 'The buoy rides a crest and the dot sits at the top of the curve.' },
                { t: 0.25, label: '0.25 s', notice: 'The buoy passes through its resting height and the dot is on the zero line.' },
                { t: 0.5, label: '0.50 s', notice: 'The dot is below zero now, so the buoy kept moving down.' }
            ],
            example: [
                'With the buoy at (0.5, 0) m, the waves travel 2.5 m from A and 1.5 m from B.',
                'The extra distance is 2.5 − 1.5 = 1 m. Dividing by the 2 m wavelength gives 1 ÷ 2 = ½ of a cycle.',
                'A crest from one wave meets a trough from the other. Their heights cancel throughout the cycle, so the Sum curve stays flat.'
            ]
        },
        given: 'Sources A at (−2, 0) m and B at (2, 0) m send out matching crests together. Each wave has amplitude 1 cm, speed 2 m/s and wavelength λ = 2 m, with no loss or reflections.',
        find: 'Compare the buoy at (0.5, 0) and (0, 0) m over one cycle to decide where it sits on a node, a point that stays still.',
        read: 'The 3D tank exaggerates height. On the map (x right, y up, metres), rings track crests, teal lines show paths to P and dashes mark nodes. Tap to move P or type precise coordinates. At right, blue A and purple B add to orange Sum at P. Read height in cm against time in seconds. The black line follows Time.',
        steps: [
            {
                title: 'Watch the buoy at (0.5, 0)',
                action: 'Set Buoy x to 0.5 m, Buoy y to 0 m and Time to 0.25 s. Read both path lengths in the caption. Follow Sum across the full second to see how far it gets from zero.',
                record: 'Paths A and B (m), height now and largest absolute height (cm)',
                preset: right
            },
            {
                title: 'Move to the midpoint',
                action: 'Move Buoy x back to 0 m, keeping Buoy y at 0 m. Read Buoy height at 0.25 s and 0.50 s. Compare the shape of Sum with the previous run.',
                record: 'Paths (m), heights at 0.25 s and 0.50 s, largest absolute height (cm)',
                preset: middle
            },
            {
                title: 'Reverse the second wave',
                action: 'Set Source B to Reversed by π to swap its crests and troughs. Keep Buoy y at 0 m. Compare Sum at Buoy x of 0 m and 0.5 m.',
                record: 'Largest absolute height (cm) at each position before and after reversal',
                preset: middle
            }
        ],
        bridge: 'One cycle takes T = λ / speed. Amplitude is the largest absolute height over T. Divide the path difference |AP − BP| by λ to get the shift in cycles. Equal waves cancel throughout a cycle when the shift is half a cycle plus any whole cycles. Reversing B adds half a cycle.'
    },
    model: 'For each path length r in metres, the wave contributes cos(2π(r − 2t)/λ) cm at time t in seconds. Add the two contributions when the sources are in phase, meaning they start each cycle together. Reversing B by π radians changes the sign of its contribution. Changing λ resets Time.',
    prediction: {
        result: 'With the sources in phase, at (0.5, 0) m the paths differ by half a wavelength, so every crest meets a trough. At (0, 0) m the paths match and both waves cross zero together. At 0.50 s they add to −2 cm. Reversing B swaps the amplitudes at the two positions.',
        prompt: 'At 0.25 s both locations read zero. Where will the buoy stay at zero for the entire cycle?',
        options: ['Both locations', 'Only (0.5, 0) m', 'Only (0, 0) m', 'Neither location']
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
        let field, buoy;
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
                // Neither the nodal lines nor a whole cycle at P depends
                // on the clock. Moving P changes only the latter.
                const key = [s.a, s.b, s.phase, s.wavelength, s.predicted].join('/');
                if (field?.key !== key) {
                    field = { key, model: tank(s), nodes: nodeGeometry(s) };
                    buoy = null;
                }
                const { model, nodes } = field;
                if (!buoy || buoy.x !== s.x || buoy.y !== s.y) {
                    const probe = model.probe(s.x, s.y);
                    const curves = s.predicted ? traceCurves(probe, period(s)) : '';
                    buoy = { x: s.x, y: s.y, probe, curves };
                }
                const { probe, curves } = buoy;
                const amplitude = !probe.node && probe.amplitude < 0.0005
                    ? probe.amplitude.toPrecision(2) : fmt(probe.amplitude);
                const paths = `Paths to P are ${fmt(probe.left)} m from A and ${fmt(probe.right)} m from B.`;
                const contributions = `At ${s.t.toFixed(2)} s, A = ${fmt(probe.first(s.t))} cm and B = ${fmt(probe.second(s.t))} cm.`;
                return {
                    scene: scene(s, model, nodes),
                    metrics: s.predicted ? [
                        ['Path difference', fmt(probe.delta) + ' m'],
                        ['Buoy height', fmt(probe.sum(s.t)) + ' cm'],
                        ['Buoy amplitude', amplitude + ' cm'],
                        ['Period', period(s) + ' s']
                    ] : [['Path difference', fmt(probe.delta) + ' m'], ['Wavelength', s.wavelength + ' m']],
                    graphic: graphic(s, probe, nodes, curves),
                    caption: s.predicted ? paths + ' ' + contributions : `P starts at (${s.x}, ${s.y}) m at time zero. ${paths}`,
                    note: s.predicted ? observation(s, probe, nodes) : ''
                };
            }
        };
    },
    practice: [
        {
            kind: 'Calculate',
            prompt: 'Equal in-phase sources 4 m apart now have λ = 3.5 m. What is the smallest absolute path difference that gives a node?',
            method: 'Find the first trough after a crest. Convert that fraction of a cycle to metres by multiplying by λ.',
            unit: 'm', answer: 1.75,
            preset: { wavelength: 3.5, x: 0, y: 0, t: 0 },
            hint: 'At equal distances the crests arrive together. How far through a cycle is the first trough?',
            explanation: 'The first trough follows a crest by half a cycle. That gives 3.5/2 = 1.75 m. Any smaller difference gives a shift below π radians, so the waves cannot cancel throughout the cycle. Check at (0.875, 0) m with sources at (±2, 0) m.'
        },
        {
            kind: 'Calculate',
            prompt: 'With equal in-phase sources and λ = 2 m, which pair of paths gives a permanent node?',
            method: 'Subtract the shorter length from the longer in each pair and divide by λ. Use the supplied paths on paper. You need no map measurements.',
            options: ['3 m and 3 m', '3 m and 5 m', '3 m and 6 m'],
            answer: 2,
            hint: 'A whole cycle brings another crest. Look for a shift that puts a trough there instead.',
            explanation: 'The shifts are 0, 1 and 1.5 cycles. Only 1.5 puts crests opposite troughs. Check the last pair with A at −1.5 m, B at 1.5 m and P at −4.5 m, all on y = 0.'
        },
        {
            kind: 'Explain',
            prompt: 'With in-phase sources at (±2, 0) m and λ = 2 m, P reads zero at (1, 0) and (−1.5, 0) m at 0.25 s. Which amplitudes, in that order, explain the two readings?',
            method: 'Use Buoy y = 0 m. Change Buoy x from 1 to −1.5 m and compare the largest distance of Sum from zero over 1 s.',
            preset: { x: 1, y: 0, t: 0.25 },
            options: ['0 cm and 0 cm. Both positions stay still.', '0 cm and 2 cm. Only the first position stays still.', '2 cm and 0 cm. Only the second position stays still.'],
            answer: 2,
            hint: 'Move Time to 0.50 s. Which position now has a crest?',
            explanation: 'At (1, 0) m the paths differ by one wavelength. The waves cross zero together and add to 2 cm at 0.50 s. At (−1.5, 0) m they differ by 1.5 wavelengths and cancel throughout the cycle.'
        }
    ],
    transfer: [
        {
            kind: 'Predict',
            prompt: 'A at (−2, 0) m and B at (2, 0) m emit equal waves with λ = 3 m. Reverse B by π. Between the sources on y = 0, what is the smallest positive x that gives a node?',
            method: 'Predict on paper before testing. For 0 < x < 2, compare the paths 2 + x and 2 − x in metres. Include the half-cycle reversal.',
            unit: 'm', answer: 1.5,
            hint: 'Equal paths now cancel. How much extra distance restores the same phase after one full cycle?',
            explanation: 'Reversal supplies half a cycle, so the path difference must be a whole number of wavelengths. The difference is 2x. Its first positive value is 3 m, giving x = 1.5 m. The paths there are 3.5 m and 0.5 m.'
        },
        {
            kind: 'Explain',
            prompt: 'Move A to (0, −1) m and B to (0, 3) m. Both have amplitude 1 cm and λ = 2 m, with B reversed by π. What happens along y = 1 m?',
            method: 'Work on paper since the controls keep both sources on y = 0. Compare distances from (3, 1) m to A and B, then replace 3 with any x.',
            options: ['Every point is a node.', 'Every point has amplitude 2 cm.', 'Only the midpoint is a node.'],
            answer: 0,
            hint: 'Each vertical distance is 2 m. What happens to the two horizontal distances as you move along the line?',
            explanation: 'At (3, 1) m both paths are √13 m. At any (x, 1) they are both √(x² + 4) m. This equal-distance line is the perpendicular bisector of AB. Reversing B makes the two heights opposite everywhere on it, at all times.'
        }
    ]
};
