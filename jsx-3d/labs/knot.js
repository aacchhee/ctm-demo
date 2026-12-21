const TURN = 2 * Math.PI;
const MAJOR = 2.18;
const MINOR = 0.78;
const TRACED = "#00796f";
const GUIDES = ["#7345b3", "#c64828", "#2562b9", "#8a671c", "#a33c76"];
const INK = "#153044";

export function gcd(p, q) {
    while (q !== 0) [p, q] = [q, p % q];
    return p;
}

export function phaseTurns(p, q, progress, component = 0) {
    const divisor = gcd(p, q);
    return [p / divisor * progress, q / divisor * progress + component / p];
}

function torusPoint(longitude, meridian, radius = MINOR) {
    const distance = MAJOR + radius * Math.cos(meridian);
    return [distance * Math.cos(longitude), distance * Math.sin(longitude), radius * Math.sin(meridian)];
}

export function threadPoint(p, q, progress, component = 0, lift = 0) {
    const [around, through] = phaseTurns(p, q, progress, component);
    return torusPoint(TURN * around, TURN * through, MINOR + lift);
}

function trace(p, q, progress, component) {
    if (progress === 0) return [];
    const samples = Math.ceil(40 * Math.max(p, q) / gcd(p, q) * progress);
    return Array.from({ length: samples + 1 }, (_, i) => threadPoint(p, q, progress * i / samples, component, 0.018));
}

const TORUS = {
    parents: [
        (u, v) => torusPoint(u, v)[0],
        (u, v) => torusPoint(u, v)[1],
        (u, v) => torusPoint(u, v)[2],
        [0, TURN], [0, TURN]
    ],
    attrs: {
        resolution: [60, 36],
        colorMap: "#8fc4c8",
        fillOpacity: 0.76,
        wire: { visible: true, lines: 16, strength: 0.24 },
        seam: { u: "periodic", v: "periodic" }
    },
    key: "knot-torus"
};

const MAP = { x: 63, y: 25, width: 263, height: 145 };
const mapPoint = (u, v) => [MAP.x + MAP.width * u, MAP.y + MAP.height * (1 - v)];

export function phaseSegments(p, q, progress, component = 0) {
    if (progress === 0) return [];
    const [du, dv] = phaseTurns(p, q, 1);
    const [, start] = phaseTurns(p, q, 0, component);
    const breaks = [0, progress];
    for (let i = 1; i / du < progress; i++) breaks.push(i / du);
    for (let i = 1; (i - start) / dv < progress; i++) breaks.push((i - start) / dv);
    breaks.sort((a, b) => a - b);

    const segments = [];
    for (let i = 1; i < breaks.length; i++) {
        const a = breaks[i - 1];
        const b = breaks[i];
        if (b - a < 1e-12) continue;
        const middle = (a + b) / 2;
        const uTile = Math.floor(du * middle);
        const vTile = Math.floor(dv * middle + start);
        segments.push({
            a, b,
            start: [du * a - uTile, dv * a + start - vTile],
            end: [du * b - uTile, dv * b + start - vTile]
        });
    }
    return segments;
}

function mapPath(segments) {
    return segments.map(({ start, end }) => {
        const [x1, y1] = mapPoint(...start);
        const [x2, y2] = mapPoint(...end);
        return `M${x1.toFixed(2)},${y1.toFixed(2)}L${x2.toFixed(2)},${y2.toFixed(2)}`;
    }).join(" ");
}

function phaseMap(p, q, progress, loops) {
    const { x, y, width, height } = MAP;
    const [u, v] = phaseTurns(p, q, progress);
    const [cx, cy] = mapPoint(u % 1, v % 1);
    const paths = loops.map((loop, index) => `<path d="${mapPath(loop.phase)}" fill="none"
        stroke="${loop.color}" stroke-width="${index === 0 ? 1.4 : 2}" stroke-opacity="${index === 0 ? 0.32 : 0.91}"
        ${index > 0 ? 'stroke-dasharray="6 4"' : ""}/>`).join("");
    return `<svg viewBox="0 0 360 225" role="img" aria-label="Phase map with longitude and meridian in degrees"
        style="font-family:system-ui,sans-serif;font-size:14px" fill="${INK}">
        <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="2" fill="#f3f9fa" stroke="#a5bec4"/>
        <path d="M${x + width / 2},${y}v${height}M${x},${y + height / 2}h${width}" stroke="#d3e2e5"/>
        <g aria-hidden="true">${paths}
            <path d="${mapPath(phaseSegments(p, q, progress))}" fill="none" stroke="${TRACED}" stroke-width="3.2"/>
            <circle cx="${cx}" cy="${cy}" r="6" fill="${TRACED}" stroke="white" stroke-width="2"/>
        </g>
        <g text-anchor="middle">
            <text x="${x}" y="190">0°</text><text x="${x + width / 2}" y="190">180°</text>
            <text x="${x + width}" y="190">360°</text>
            <text x="${x + width / 2}" y="214" font-weight="600">Longitude θ · around the hole</text>
        </g>
        <g text-anchor="end">
            <text x="54" y="${y + 4}">360°</text><text x="54" y="${y + height / 2 + 4}">180°</text>
            <text x="54" y="${y + height + 4}">0°</text>
        </g>
        <text transform="translate(16 99) rotate(-90)" text-anchor="middle" font-weight="600">Meridian φ · over the tube</text>
    </svg>`;
}

const formatDegrees = turns => `${(360 * turns).toFixed(1).replace(/\.0$/, "")}°`;

export default {
    id: "knot",
    title: "Knot Lab",
    question: "When do two geared rotations make more than one closed thread?",
    intro: "Follow a guide as it lays thread around a torus. Compare windings (2, 3) and (2, 4), and trace the phase map across its paired edges.",
    model: "The longitude θ circles the hole and the meridian φ circles the tube. For windings p and q with d = gcd(p, q), each closed thread makes p/d longitude turns and q/d meridian turns. The d components start at the same longitude and at meridian angles spaced by 360°/p.",
    prediction: {
        result: 'There are two threads. Each makes one turn around the hole and two around the tube. A single guide retraces its own thread if it keeps going.',
        prompt: "What will a complete torus link with windings (2, 4) look like?",
        options: ["One closed thread", "Two distinct closed threads", "Four distinct closed threads"]
    },
    controls: [
        { key: "p", label: "Longitude winding p", min: 1, max: 6, step: 1, value: 2 },
        { key: "q", label: "Meridian winding q", min: 1, max: 6, step: 1, value: 4 }
    ],
    clock: { max: 100, step: 0.25, speed: 12.5, unit: "%", label: "Trace progress" },
    create() {
        let geometry;
        return {
            change(s, key) {
                if (key === "p" || key === "q") s.t = 0;
            },
            frame(s) {
                const { p, q } = s;
                const progress = s.t / 100;
                const divisor = gcd(p, q);
                if (geometry?.p !== p || geometry?.q !== q) {
                    geometry = {
                        p, q,
                        loops: Array.from({ length: divisor }, (_, k) => ({
                            points: trace(p, q, 1, k),
                            phase: phaseSegments(p, q, 1, k),
                            color: k === 0 ? TRACED : GUIDES[k - 1]
                        }))
                    };
                }
                const loops = progress > 0 ? geometry.loops : [];
                const [longitude, meridian] = phaseTurns(p, q, progress);
                return {
                    scene: {
                        box: [[-3.25, 3.25], [-3.25, 3.25], [-1.14, 1.14]],
                        aspect: [1, 1, 0.36],
                        camera: [0.8, 0.58],
                        axes: false,
                        floor: false,
                        occlusion: true, round: true,
                        surfaces: [TORUS],
                        lines: [
                            ...loops.map((loop, i) => ({
                                points: loop.points,
                                color: i === 0 ? "#619a99" : loop.color,
                                width: i === 0 ? 1.2 : 3.3,
                                dash: i > 0
                            })),
                            { points: trace(p, q, progress, 0), color: TRACED, width: 4 }
                        ],
                        points: [{ xyz: threadPoint(p, q, progress, 0, 0.018), color: TRACED, size: 6 }]
                    },
                    metrics: [
                        ["Longitude advanced", formatDegrees(longitude)],
                        ["Meridian advanced", formatDegrees(meridian)],
                        ["Closed threads in full link", progress > 0 ? String(divisor) : "Advance the trace to reveal"]
                    ],
                    graphic: phaseMap(p, q, progress, loops),
                    caption: progress === 0
                        ? "The guide starts at zero on both phase axes. Opposite edges represent the same angles."
                        : `The guide has turned ${formatDegrees(longitude)} in longitude and ${formatDegrees(meridian)} in meridian. ${divisor > 1
                            ? `The ${divisor - 1} dashed ${divisor === 2 ? "curve starts" : "curves start"} at a different meridian angle.`
                            : "The solid thread traces the entire link in one closed loop."}`,
                    note: progress === 0
                        ? "Play, advance the trace or select a phase in the map to move the guide."
                        : progress === 1
                            ? `The guide returned to its start after ${p / divisor} longitude and ${q / divisor} meridian turns.`
                            : divisor > 1
                                ? "The solid line grows as the guide moves. Dashed lines mark the other closed threads."
                                : "The solid line grows as the guide moves."
                };
            },
            interact(s, x, y) {
                if (x < MAP.x || x > MAP.x + MAP.width || y < MAP.y || y > MAP.y + MAP.height) return;
                let nearest = { distance: Infinity, progress: 0 };
                for (const segment of phaseSegments(s.p, s.q, 1)) {
                    const [x1, y1] = mapPoint(...segment.start);
                    const [x2, y2] = mapPoint(...segment.end);
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const ratio = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
                    const distance = (x - x1 - dx * ratio) ** 2 + (y - y1 - dy * ratio) ** 2;
                    if (distance < nearest.distance) nearest = { distance, progress: segment.a + (segment.b - segment.a) * ratio };
                }
                s.t = Math.round(nearest.progress * 400) / 4;
            }
        };
    },
    practice: [
        {
            prompt: "A guide starts at (0°, 0°) with windings (2, 4). How many longitude turns has it made when both angles first return to their starts?",
            unit: "turns",
            answer: 1,
            hint: "Find the first time both accumulated angles are whole multiples of 360°.",
            explanation: "The guide returns after one longitude turn and two meridian turns. Further motion at the same gearing revisits that component."
        },
        {
            prompt: "How many closed threads make up the full (2, 4) torus link?",
            answer: 2,
            hint: "The number of components is the greatest common divisor of the two windings.",
            explanation: "The greatest common divisor is 2. The second thread can start at (0°, 180°) and follow the same gearing."
        },
        {
            prompt: "The guide starts at (0°, 0°) for windings (2, 3). Why does it complete the entire link in one closed thread?",
            options: [
                "The two windings have no common divisor greater than 1.",
                "The first angle returns to zero halfway through the trace.",
                "Any two unequal windings give just one thread."
            ],
            answer: 0,
            hint: "Compare the divisors of 2 and 3.",
            explanation: "Since gcd(2, 3) = 1, the full link has one component. The guide completes two longitude turns and three meridian turns."
        }
    ],
    transfer: [
        {
            prompt: "A complete torus link has windings (6, 4). How many different closed threads are needed?",
            answer: 2,
            hint: "Which positive integers divide both 6 and 4?",
            explanation: "Their greatest common divisor is 2, so there are two phase-offset components."
        },
        {
            prompt: "For the (6, 4) link, how many meridian turns does a guide make on one component before returning to its start?",
            unit: "turns",
            answer: 2,
            hint: "Divide the meridian winding by the number of closed threads in the link.",
            explanation: "Each component has three longitude turns and two meridian turns. Together the two components account for all six and four turns."
        }
    ]
};
