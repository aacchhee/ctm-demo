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

// Direction out of the torus at a point near it.
export function torusNormal([x, y, z]) {
    const scale = 1 - MAJOR / Math.hypot(x, y);
    return [x * scale, y * scale, z];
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

// Exit and re-entry share an angle along the seam. Leave room for the
// guide at the entry, including a simultaneous wrap at the top right.
function wrapArrows(segments, color) {
    return segments.map(({end: [u, v]}) => {
        const right = u >= 1 - 1e-12;
        const top = v >= 1 - 1e-12;
        if (!right && !top) return "";
        const seam = right && top ? "both" : right ? "longitude" : "meridian";
        const angle = right && top ? -45 : right ? 0 : -90;
        const place = (a, b) => {
            const [x, y] = mapPoint(a, b);
            return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle})`;
        };
        return `<g data-wrap="${seam}" fill="${color}">
            <path transform="${place(u, v)}" d="M2 -4L10 0L2 4Z"/>
            <path transform="${place(right ? 0 : u, top ? 0 : v)}" d="M-15 -4L-7 0L-15 4Z"/>
        </g>`;
    }).join("");
}

function phaseMap(p, q, progress, loops) {
    const { x, y, width, height } = MAP;
    const [u, v] = phaseTurns(p, q, progress);
    const [cx, cy] = mapPoint(u % 1, v % 1);
    const traced = phaseSegments(p, q, progress);
    const paths = loops.map((loop, index) => `<path d="${mapPath(loop.phase)}" fill="none"
        stroke="${loop.color}" stroke-width="${index === 0 ? 1.4 : 2}" stroke-opacity="${index === 0 ? 0.32 : 0.91}"
        ${index > 0 ? 'stroke-dasharray="6 4"' : ""}/>
        ${index > 0 ? wrapArrows(loop.phase, loop.color) : ""}`).join("");
    const starts = loops.slice(1).map(loop => formatDegrees(loop.phase[0].start[1]));
    const dashed = starts.length ? ` Dashed threads start on the left at ${starts.join(", ")}.` : "";
    return `<svg viewBox="0 0 360 225" role="img" aria-label="Phase map with longitude and meridian in degrees.${dashed}"
        style="font-family:system-ui,sans-serif;font-size:14px" fill="${INK}">
        <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="2" fill="#f3f9fa" stroke="#a5bec4"/>
        <path d="M${x + width / 2},${y}v${height}M${x},${y + height / 2}h${width}" stroke="#d3e2e5"/>
        <g aria-hidden="true">${paths}
            <path d="${mapPath(traced)}" fill="none" stroke="${TRACED}" stroke-width="3.2"/>
            ${wrapArrows(traced, TRACED)}
            <circle cx="${cx}" cy="${cy}" r="6" fill="${TRACED}" stroke="white" stroke-width="2"/>
        </g>
        <g text-anchor="middle">
            <text x="${x}" y="198">0°</text><text x="${x + width / 2}" y="198">180°</text>
            <text x="${x + width}" y="198">360°</text>
            <text x="${x + width / 2}" y="218" font-weight="600">Longitude θ · around the hole</text>
        </g>
        <g text-anchor="end">
            <text x="46" y="${y + 4}">360°</text><text x="46" y="${y + height / 2 + 4}">180°</text>
            <text x="46" y="${y + height + 4}">0°</text>
        </g>
        <text transform="translate(12 99) rotate(-90)" text-anchor="middle" font-weight="600">Meridian φ · over the tube</text>
    </svg>`;
}

const formatDegrees = turns => `${(360 * turns).toFixed(1).replace(/\.0$/, "")}°`;

export default {
    id: "knot",
    title: "Knot Lab",
    question: "When do two geared rotations make more than one closed thread?",
    lesson: {
        start: {
            purpose: "Where does the dot go at the map’s edge?",
            action: "Drag Trace progress past 50%. Follow the winding thread and the dot between matching arrows.",
            preset: {p: 2, q: 1, t: 0},
            metric: "Longitude advanced",
            stops: [
                {t: 0, label: "0%", notice: "The dot starts in the lower left corner, on the outside of the doughnut."},
                {t: 50, label: "50%", notice: "The dot leaves the right edge and reappears on the left at the same height."},
                {t: 100, label: "100%", notice: "The dot is back in its starting corner and the thread forms a closed loop."}
            ],
            example: [
                "In the opening run with p = 2 and q = 1, the dot finished at the left edge but Longitude advanced read 720°.",
                "One full trip around the hole takes 360°. The guide made 720° ÷ 360° = 2 trips.",
                "The counter remembers both trips. The map shows only where the guide is now, so the dot sits at 0° again."
            ]
        },
        given: "A guide lays thread on a doughnut shape called a torus. The full pattern, or link, has p turns around the hole and q turns around the tube in total, with both rotations geared in the ratio p to q.",
        find: "Use the first return of both angles to explain how many distinct closed threads make up the (2, 4) link.",
        read: "The dot marks the same guide in 3D and on the map. Longitude θ runs right and meridian φ runs up. Follow paired arrows from right to left or top to bottom at 360°. The counters keep adding degrees. Trace progress reaches 100% at the first return of one guide.",
        steps: [
            {
                title: "Follow a wrap",
                action: "Set p = 2 and q = 3. At 50%, read the dot across and up the map. At 100%, divide each angle counter by 360° to count turns.",
                record: "Map angles at 50% (°) and turns at 100% for (2, 3)",
                preset: {p: 2, q: 3, t: 50}
            },
            {
                title: "Change the gearing",
                action: "Keep p = 2 and change q to 4. The trace resets. Move to 50% and use the paired arrows to find the edge the dot just crossed.",
                record: "Map angles (°) and edge crossed at 50% for (2, 4)",
                preset: {p: 2, q: 4, t: 50}
            },
            {
                title: "Account for every turn",
                action: "Keep (2, 4) and move to 100%. Count the solid thread’s turns. Follow each dashed path across matching arrows and check the pattern in 3D.",
                record: "Turns per thread and how they add up to (2, 4)",
                preset: {p: 2, q: 4, t: 100}
            }
        ],
        bridge: "Both angles must complete whole turns together. Reduce the winding ratio by dividing p and q by their greatest common divisor d, the largest whole number that divides both exactly. One thread makes p/d and q/d turns. It takes d such threads with different starts to account for all p and q turns."
    },
    model: "The guide starts at (θ, φ) = (0°, 0°). Each angle wraps after every full turn. For example, 450° lands at 90°. At the same pair of angles the guide is back at the same point on the torus. Continuing with the same gears retraces that thread.",
    prediction: {
        result: "The solid path closes before it accounts for all the turns. Following the dashes across the edges gives one more closed path, so the (2, 4) link has two threads.",
        prompt: "How many closed threads will you need for p = 2 and q = 4?",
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
                // Preview only this guide's route until its first return.
                const loops = progress === 1 ? geometry.loops : progress > 0 ? [geometry.loops[0]] : [];
                const [longitude, meridian] = phaseTurns(p, q, progress);
                return {
                    scene: {
                        box: [[-3.25, 3.25], [-3.25, 3.25], [-1.14, 1.14]],
                        aspect: [1, 1, 0.36],
                        camera: [0.8, 0.58],
                        axes: false,
                        floor: false,
                        round: true,
                        surfaces: [TORUS],
                        lines: [
                            ...loops.map((loop, i) => ({
                                points: loop.points,
                                color: i === 0 ? "#619a99" : loop.color,
                                width: i === 0 ? 1.2 : 3.3,
                                dash: i > 0,
                                normal: torusNormal
                            })),
                            { points: trace(p, q, progress, 0), color: TRACED, width: 4, normal: torusNormal }
                        ],
                        points: [{ xyz: threadPoint(p, q, progress, 0, 0.018), color: TRACED, size: 6 }]
                    },
                    metrics: [
                        ["Longitude advanced", formatDegrees(longitude)],
                        ["Meridian advanced", formatDegrees(meridian)],
                        ["Guide on map (θ, φ)", `(${formatDegrees(longitude % 1)}, ${formatDegrees(meridian % 1)})`]
                    ],
                    graphic: phaseMap(p, q, progress, loops),
                    caption: progress === 0
                        ? "The guide starts at the lower left. All four corners represent the same point on the torus."
                        : progress === 1
                            ? "The full link is now visible. Each dashed colour, if present, traces a separate thread."
                            : "The solid line shows the thread laid so far. The pale line shows the rest of its route.",
                    note: "Select a point on the map to move the guide to the nearest position on its route."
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
            kind: "Explain",
            prompt: "For (2, 4) the guide starts at (0°, 0°). Why is the thread still open at 50%?",
            method: "Set Trace progress to 50%. Match the two totals to the dot by removing whole turns of 360°.",
            preset: {p: 2, q: 4, t: 50},
            options: [
                "Longitude has returned to zero but meridian is at 180°.",
                "Meridian has returned to zero but longitude is at 180°.",
                "Both angles are at 180°, halfway around their circles."
            ],
            answer: 1,
            hint: "The top and bottom edges share a meridian angle. Where is the dot along the bottom edge?",
            explanation: "The meridian has advanced 360°, a whole turn. Longitude has advanced 180°, so the guide is across the hole from its start. At 100% the totals are 360° and 720° and both angles return together."
        },
        {
            kind: "Read",
            prompt: "For (2, 4) at 100%, at what meridian angle does the dashed thread meet the left edge?",
            method: "Follow the purple arrows from the right edge to the left at the same height. Read φ on the vertical scale in degrees.",
            preset: {p: 2, q: 4, t: 100},
            unit: "°",
            answer: 180,
            hint: "Compare the purple arrow’s height with the 0° and 360° corners.",
            explanation: "The dashed thread crosses the left edge halfway up, at (0°, 180°). The solid guide returns to (0°, 0°) every time it reaches this edge, so it can never trace the dashed thread."
        },
        {
            kind: "Explain",
            prompt: "For (2, 3), longitude returns to zero at 50%. Why does one closed thread still need all 2 longitude turns and 3 meridian turns?",
            method: "Check the meridian at 50%, then test whether a smaller pair of whole turns could have the same ratio.",
            preset: {p: 2, q: 3, t: 50},
            options: [
                "The meridian also returns at 50%, so the second half repeats the first.",
                "The meridian is still half a turn away at 50%, so two threads must join there.",
                "The meridian is still half a turn away at 50%, and 2 and 3 have no common divisor greater than 1."
            ],
            answer: 2,
            hint: "Subtract 360° from the meridian total. Can two separate closed threads each make half of three turns?",
            explanation: "At 50% the totals are 360° and 540°, so φ is 180°. At 100% they are 720° and 1080°. The greatest common divisor is 1, so this first closure uses the entire winding pair."
        }
    ],
    transfer: [
        {
            kind: "Predict",
            prompt: "A larger link has windings (12, 8). Which thread count and first return agree?",
            method: "Work on paper. Find the smallest whole turns in the same ratio, then check how many copies give both totals.",
            options: [
                "Two threads because each first closes after 6 longitude and 4 meridian turns.",
                "Four threads because each first closes after 3 longitude and 2 meridian turns.",
                "One thread because it first closes after 12 longitude and 8 meridian turns."
            ],
            answer: 1,
            hint: "A ratio that you can still reduce would send the guide over its own thread again.",
            explanation: "The greatest common divisor of 12 and 8 is 4. Each guide closes after 3 and 2 turns. Four distinct starts give the required 12 and 8 turns."
        },
        {
            kind: "Calculate",
            prompt: "For a link with windings (8, 6), how many meridian turns does one guide make before its first return?",
            method: "Work on paper. Find the greatest common divisor d and use q/d for the turns around the tube.",
            unit: "turns",
            answer: 3,
            hint: "The meridian winding q is the second number. Divide it by the number of threads.",
            explanation: "The greatest common divisor of 8 and 6 is 2. Each of the two threads makes 8/2 = 4 longitude turns and 6/2 = 3 meridian turns. Check one thread with (4, 3) at 100%."
        }
    ]
};
