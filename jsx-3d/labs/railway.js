const TURN = 2 * Math.PI;
const RADIUS = 2;
const HALF_WIDTH = 0.69;
const RAIL_WIDTH = 0.25;
const INK = "#153044";
const TEAL = "#00796f";
const ORANGE = "#c64828";
const REFERENCE = "#5b7788";

export function ribbonPoint(u, v, twists) {
    const halfTwist = twists * u / 2;
    const radial = RADIUS + v * Math.cos(halfTwist);
    return [radial * Math.cos(u), radial * Math.sin(u), v * Math.sin(halfTwist)];
}

export function transportedNormal(u, twists) {
    const halfTwist = twists * u / 2;
    return [
        -Math.sin(halfTwist) * Math.cos(u),
        -Math.sin(halfTwist) * Math.sin(u),
        Math.cos(halfTwist)
    ];
}

function coordinatePath(v, twists) {
    return Array.from({ length: 121 }, (_, i) => ribbonPoint(i * TURN / 120, v, twists));
}

function buildRibbon(twists) {
    const sleepers = [];
    for (let i = 0; i < 40; i++) {
        const u = i * TURN / 40;
        sleepers.push(ribbonPoint(u, -0.34, twists), ribbonPoint(u, 0.34, twists), null);
    }
    const ends = [-HALF_WIDTH, HALF_WIDTH].map(v => coordinatePath(v, twists));
    const edges = twists ? [[...ends[0], ...ends[1]]] : ends;
    return {
        surface: {
            parents: [
                (u, v) => ribbonPoint(u, v, twists)[0],
                (u, v) => ribbonPoint(u, v, twists)[1],
                (u, v) => ribbonPoint(u, v, twists)[2],
                [0, TURN], [-HALF_WIDTH, HALF_WIDTH]
            ],
            attrs: {
                resolution: [60, 12],
                colorMap: "#8dc7c5",
                fillOpacity: 0.86,
                seam: { u: twists ? "flip" : "periodic", v: "none" },
                wire: { visible: false },
                wireframe: { strokeColor: "#5b9599", strokeWidth: 0.8, lines: 16 }
            },
            key: `railway-${twists}`
        },
        lines: [
            ...edges.map(points => ({ points, color: TEAL, width: 2 })),
            { points: sleepers, color: "#578388", width: 0.9 },
            { points: coordinatePath(-RAIL_WIDTH, twists), color: INK, width: 1.55 },
            { points: coordinatePath(RAIL_WIDTH, twists), color: INK, width: 1.55 }
        ]
    };
}

const RIBBONS = [buildRibbon(0), buildRibbon(1)];

function cartAt(u, twists) {
    const centre = ribbonPoint(u, 0, twists);
    const tangent = [-Math.sin(u), Math.cos(u), 0];
    const across = ribbonPoint(u, 1, twists).map((coordinate, i) => coordinate - centre[i]);
    const normal = transportedNormal(u, twists);
    const position = (width, length, height) => centre.map((coordinate, i) =>
        coordinate + width * across[i] + length * tangent[i] + height * normal[i]);
    const wheels = [[-0.25, -0.16], [0.25, -0.16], [-0.25, 0.16], [0.25, 0.16]];
    const top = [[-0.26, -0.2], [0.26, -0.2], [0.26, 0.2], [-0.26, 0.2], [-0.26, -0.2]];
    return {
        lines: [
            { points: top.map(([x, y]) => position(x, y, 0.14)), color: INK, width: 3 },
            { points: [position(0, -0.2, 0.14), position(0, 0.2, 0.14)], color: INK, width: 3 }
        ],
        points: wheels.map(([x, y]) => ({ xyz: position(x, y, 0.05), color: INK, size: 2.2 })),
        marker: { from: position(0, 0, 0.13), to: position(0, 0, 0.96), color: ORANGE, width: 4 }
    };
}

const PLOT = { left: 54, right: 329, top: 110, bottom: 182 };
const lapsX = laps => PLOT.left + laps * (PLOT.right - PLOT.left) / 2;
const normalY = z => (PLOT.top + PLOT.bottom - z * (PLOT.bottom - PLOT.top)) / 2;
const CUT_X = 64;
const CUT_WIDTH = 252;

function splitRibbonMap(laps, twists) {
    const trackLaps = laps % 1;
    const currentX = CUT_X + CUT_WIDTH * trackLaps;
    const dot = Math.cos(Math.PI * twists * laps);
    const grid = [1, 0, -1].map(z => `<line x1="${PLOT.left}" y1="${normalY(z)}" x2="${PLOT.right}" y2="${normalY(z)}"
        stroke="${z === 0 ? "#a6bcc2" : "#d3e2e5"}"/>`).join("");
    const steps = Math.max(1, Math.ceil(laps * 48));
    const history = Array.from({ length: steps + 1 }, (_, i) => {
        const at = laps * i / steps;
        return `${lapsX(at).toFixed(2)},${normalY(Math.cos(Math.PI * twists * at)).toFixed(2)}`;
    }).join(" ");
    return `<svg viewBox="0 0 360 225" role="img" aria-label="Cut ribbon with seam labels and graph of the cart normal against its starting direction"
        style="font-family:system-ui,sans-serif;font-size:14px" fill="${INK}">
        <text x="54" y="15" font-weight="600">Cut ribbon</text>
        <rect x="${CUT_X}" y="25" width="${CUT_WIDTH}" height="42" fill="#e7f3f2"/>
        <path d="M${CUT_X},25h${CUT_WIDTH}M${CUT_X},67h${CUT_WIDTH}" stroke="${TEAL}" stroke-width="1.3"/>
        <path d="M${CUT_X},25v42m${CUT_WIDTH},-42v42" stroke="${INK}" stroke-dasharray="3 3"/>
        <path d="M${CUT_X},46h${CUT_WIDTH}" stroke="#6a9196" stroke-width="1.3"/>
        <g fill="white" stroke="${ORANGE}" stroke-width="2">
            <circle cx="${currentX}" cy="46" r="5.5"/>
        </g>
        <g text-anchor="middle" font-weight="600">
            <text x="50" y="31">A</text><text x="50" y="70">B</text>
            <text x="330" y="31">${twists ? "B" : "A"}</text>
            <text x="330" y="70">${twists ? "A" : "B"}</text>
        </g>
        <text x="${PLOT.left}" y="98" font-weight="600">Normal · starting normal</text>
        <rect x="${PLOT.left}" y="${PLOT.top}" width="${PLOT.right - PLOT.left}" height="${PLOT.bottom - PLOT.top}" fill="#f3f9fa" stroke="#a5bec4"/>
        ${grid}
        <line x1="${lapsX(1)}" y1="${PLOT.top}" x2="${lapsX(1)}" y2="${PLOT.bottom}" stroke="#d3e2e5"/>
        <polyline points="${history}" fill="none" stroke="${ORANGE}" stroke-width="2.5"/>
        <circle cx="${lapsX(laps)}" cy="${normalY(dot)}" r="5.5" fill="${ORANGE}" stroke="white" stroke-width="1.7"/>
        <g text-anchor="end">
            <text x="46" y="${normalY(1) + 4}">+1</text>
            <text x="46" y="${normalY(0) + 4}">0</text>
            <text x="46" y="${normalY(-1) + 4}">−1</text>
        </g>
        <g text-anchor="middle">
            <text x="${lapsX(0)}" y="200">0</text>
            <text x="${lapsX(1)}" y="200">1</text>
            <text x="${lapsX(2)}" y="200">2</text>
            <text x="${lapsX(1)}" y="220" font-weight="600">Laps</text>
        </g>
    </svg>`;
}

function orientation(dot) {
    if (dot > 1 - 1e-8) return "Aligned with start";
    if (dot < -1 + 1e-8) return "Opposite to start";
    if (Math.abs(dot) < 1e-8) return "Perpendicular to start";
    return dot > 0 ? "Above horizontal" : "Below horizontal";
}

const START_MARKER = { from: [RADIUS, 0, 0], to: [RADIUS, 0, 1.02], color: REFERENCE, width: 2.5 };

export default {
    id: "railway",
    title: "One-Sided Railway",
    question: "What happens to an upright marker after one lap around a twisted track?",
    intro: "Watch the cart carry a marker that stays perpendicular to the local ribbon. Stop at each whole lap and compare the Möbius track with the untwisted ring.",
    model: "The cart travels along the centreline. At angle u in radians, the across-ribbon direction turns by ku/2 in the radial plane, where k counts half twists. The marker follows the local unit normal, whose dot product with its starting direction is cos(ku/2).",
    prediction: {
        result: 'One trip around the Möbius ribbon brings the marker back pointing downward. A second lap restores the initial orientation.',
        prompt: "The marker starts upright on the Möbius track. Which way will it point after exactly one lap?",
        options: ["Upward", "Downward", "Horizontally"]
    },
    controls: [
        {
            key: "ribbon", label: "Track",
            options: [
                { label: "Möbius strip · one half twist", value: "mobius" },
                { label: "Ring · no twist", value: "ring" }
            ],
            value: "mobius"
        }
    ],
    clock: { max: 2, step: 0.01, speed: 0.17, unit: "laps", label: "Distance around track" },
    create() {
        return {
            change(s, key) {
                if (key === "ribbon") s.t = 0;
            },
            frame(s) {
                const twists = s.ribbon === "mobius" ? 1 : 0;
                const u = s.t * TURN;
                const cart = cartAt(u, twists);
                const dot = transportedNormal(u, twists)[2];
                const ribbon = RIBBONS[twists];
                const heading = orientation(dot);
                return {
                    scene: {
                        box: [[-3.15, 3.15], [-3.15, 3.15], [-1.15, 1.15]],
                        aspect: [1, 1, 0.37],
                        camera: [0.72, 0.53],
                        axes: false,
                        floor: false,
                        occlusion: true, round: true,
                        surfaces: [ribbon.surface],
                        lines: [...ribbon.lines, ...cart.lines],
                        points: cart.points,
                        arrows: s.t > 0 ? [START_MARKER, cart.marker] : [cart.marker]
                    },
                    metrics: [
                        ["Laps travelled", s.t.toFixed(2)],
                        ["Normal · starting normal", (Math.abs(dot) < 0.0005 ? 0 : dot).toFixed(3)],
                        ["Marker orientation", heading]
                    ],
                    graphic: splitRibbonMap(s.t, twists),
                    caption: `The seam joins matching letters. ${twists ? "A is above B on the left, below B on the right." : "A is above B at both ends."} At ${s.t.toFixed(2)} laps, the marker is ${heading.toLowerCase()}.`,
                    note: s.t === 0
                        ? "The arrow marks the cart’s local normal. Select a lap in the plot to move the cart."
                        : "The orange arrow moves with the cart. The gray arrow shows its starting orientation."
                };
            },
            interact(s, x, y) {
                if (x < PLOT.left || x > PLOT.right || y < PLOT.top || y > PLOT.bottom) return;
                s.t = Math.round(200 * (x - PLOT.left) / (PLOT.right - PLOT.left)) / 100;
            }
        };
    },
    practice: [
        {
            prompt: "The Möbius cart starts with its marker pointing up. When does the cart first return to its starting location with the marker pointing up again?",
            unit: "laps",
            answer: 2,
            hint: "Each lap carries the normal through another half turn in the radial plane.",
            explanation: "After one lap the cart is back at the start with the normal reversed. The second half turn brings the normal back to its starting direction."
        },
        {
            prompt: "For the Möbius track, what is the dot product of the normal with its starting direction after half a lap?",
            answer: 0,
            hint: "At half a lap u = π, so the angle ku/2 is π/2.",
            explanation: "The marker is horizontal at half a lap. Its dot product with the vertical starting direction is cos(π/2) = 0."
        }
    ],
    transfer: [
        {
            prompt: "For the untwisted ring, how do the seam points join when v measures the position across the cut ribbon?",
            options: ["v at one end joins v at the other.", "v at one end joins −v at the other.", "Every v joins the centreline."],
            answer: 0,
            hint: "Match the corners of the rectangle when the ends meet without a twist.",
            explanation: "The untwisted seam preserves the across-ribbon position. The Möbius seam reverses it, joining v to −v."
        },
        {
            prompt: "After one lap on the untwisted ring, what is the dot product of the normal with its starting direction?",
            answer: 1,
            hint: "The untwisted ring uses k = 0.",
            explanation: "The marker remains upright throughout, so the dot product of the two unit normals is +1."
        }
    ]
};
