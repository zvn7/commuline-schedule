// ─────────────────────────────────────────────────────────────
// KRL Jabodetabek — Network Data & Route Finder
// Sumber: Peta Rute Jabodetabek & Merak (KAI Commuter)
// ─────────────────────────────────────────────────────────────
//
// File ini HANYA berisi data topologi jaringan (sta_id) dan algoritma routing.
// Nama stasiun TIDAK di-hardcode di sini — diambil dari API via getStaName() di api.js.
//
// CATATAN ARSITEKTUR:
// 1. Lin Serpong tidak ada di LINES — Rangkasbitung cover semua stasiunnya.
//    buildSegments() otomatis tampilkan "Lin Serpong" jika segmen ≤ Parung Panjang.
// 2. Lin Lingkar direpresentasikan linear (JNG→PSE), sisi PSE→JNG
//    sudah terhubung via Lin Cikarang & Tanjung Priok.
// 3. SUD, SUDB, KAT hanya ada di Lin Lingkar (bukan Serpong/Rangkasbitung).

// ─── Stasiun dalam jangkauan Lin Serpong (untuk display) ─────
export const SERPONG_STATIONS = new Set([
    "THB",
    "PLM",
    "KBY",
    "PDJ",
    "JMU",
    "SDM",
    "RU",
    "SRP",
    "CSK",
    "CC",
    "JTK",
    "PRP",
]);

// ─── Data Jalur ───────────────────────────────────────────────
export const LINES = {
    bogor: {
        name: "Lin Bogor",
        color: "#E30A16",
        stations: [
            "JAKK",
            "JAY",
            "MGB",
            "SW",
            "JUA",
            "GDD",
            "CKI",
            "MRI",
            "TEB",
            "CW",
            "DRN",
            "PSMB",
            "PSM",
            "TNT",
            "LNA",
            "UP",
            "UI",
            "POC",
            "DPB",
            "DP",
            "CTA",
            "BJD",
            "CLT",
            "BOO",
        ],
    },

    nambo: {
        name: "Lin Nambo",
        color: "#E30A16",
        stations: ["CTA", "PRJ", "CBN", "NMO"],
    },

    cikarang: {
        name: "Lin Cikarang",
        color: "#0084D8",
        stations: [
            "JAKK",
            "JAY",
            "PSE",
            "KMO",
            "GST",
            "KMT",
            "MTR",
            "JNG",
            "KLD",
            "KLDB",
            "BUA",
            "CUK",
            "KRI",
            "BKS",
            "BKST",
            "TB",
            "CIT",
            "TLM",
            "CKR",
        ],
    },

    tanjungpriok: {
        name: "Lin Tanjung Priok",
        color: "#7B2D8B",
        stations: [
            "JAKK",
            "KPB",
            "AC",
            "JIS",
            "RJW",
            "KMO",
            "PSE",
            "GST",
            "KMT",
            "MTR",
            "JNG",
            "POK",
            "TPK",
        ],
    },

    tangerang: {
        name: "Lin Tangerang",
        color: "#FFC72C",
        stations: ["DU", "AK", "PSG", "GGL", "RW", "BOI", "TKO", "KDS", "THI", "TNG"],
    },

    // Lin Serpong TIDAK ada di sini — lihat catatan di atas
    rangkasbitung: {
        name: "Lin Rangkasbitung",
        color: "#F77F00",
        stations: [
            "THB",
            "PLM",
            "KBY",
            "PDJ",
            "JMU",
            "SDM",
            "RU",
            "SRP",
            "CSK",
            "CC",
            "JTK",
            "PRP",
            "DAR",
            "CKY",
            "TEJ",
            "MJ",
            "CTR",
            "TGS",
            "PI",
            "RK",
            "CT",
            "JBU",
            "WLT",
            "CKL",
            "KRA",
            "TOJB",
            "CLG",
            "KEN",
            "MER",
        ],
    },

    lingkar: {
        name: "Lin Lingkar Cikarang",
        color: "#00AEEF",
        // Urutan sesuai peta: JNG→MTR→MRI→SUD→SUDB→KAT→THB→DU→KPB→RJW→KMO→PSE
        stations: [
            "JNG",
            "MTR",
            "MRI",
            "SUD",
            "SUDB",
            "KAT",
            "THB",
            "DU",
            "KPB",
            "RJW",
            "KMO",
            "PSE",
        ],
    },
};

// ─── Build Adjacency Graph ────────────────────────────────────
export function buildGraph() {
    const graph = {};

    Object.entries(LINES).forEach(([lineKey, { stations, name, color }]) => {
        for (let i = 0; i < stations.length; i++) {
            const cur = stations[i];
            if (!graph[cur]) graph[cur] = {};

            if (i > 0) {
                const prev = stations[i - 1];
                if (!graph[cur][prev]) graph[cur][prev] = [];
                if (!graph[cur][prev].some((l) => l.line === lineKey))
                    graph[cur][prev].push({ line: lineKey, name, color });
            }
            if (i < stations.length - 1) {
                const next = stations[i + 1];
                if (!graph[cur][next]) graph[cur][next] = [];
                if (!graph[cur][next].some((l) => l.line === lineKey))
                    graph[cur][next].push({ line: lineKey, name, color });
            }
        }
    });

    return graph;
}

// ─── Route Finder ─────────────────────────────────────────────
// Dijkstra: cost = (transit × 1000) + jumlah_stasiun
// Minimasi jumlah transit dulu, lalu minimasi jumlah stasiun.
export function findRoute(fromId, toId) {
    if (fromId === toId) return [];

    const graph = buildGraph();
    if (!graph[fromId] || !graph[toId]) return null;

    const pq = [{ node: fromId, path: [fromId], currentLine: null, transits: 0, cost: 0 }];
    const insertPQ = (item) => {
        pq.push(item);
        pq.sort((a, b) => a.cost - b.cost);
    };

    const bestCost = new Map();
    bestCost.set(`${fromId}:null`, 0);

    while (pq.length > 0) {
        const { node, path, currentLine, transits } = pq.shift();

        for (const [neighbor, lines] of Object.entries(graph[node] || {})) {
            const sameEdge = currentLine ? lines.find((l) => l.line === currentLine) : null;
            const chosen = sameEdge || lines[0];
            const newT = transits + (currentLine && !sameEdge ? 1 : 0);
            const newCost = newT * 1000 + path.length;
            const stateKey = `${neighbor}:${chosen.line}`;

            if (bestCost.has(stateKey) && bestCost.get(stateKey) <= newCost) continue;
            bestCost.set(stateKey, newCost);

            const newPath = [...path, neighbor];
            if (neighbor === toId) return buildSegments(newPath, graph);

            insertPQ({
                node: neighbor,
                path: newPath,
                currentLine: chosen.line,
                transits: newT,
                cost: newCost,
            });
        }
    }

    return null;
}

// ─── Build Segments ───────────────────────────────────────────
function buildSegments(path, graph) {
    if (path.length < 2) return [];

    const edgeLines = [];
    for (let i = 0; i < path.length - 1; i++) edgeLines.push(graph[path[i]]?.[path[i + 1]] || []);

    const segments = [];
    let segStart = 0;
    let currentLine = null;

    for (let i = 0; i < edgeLines.length; i++) {
        const available = edgeLines[i];
        if (!available.length) continue;
        const same = currentLine ? available.find((l) => l.line === currentLine.line) : null;
        const chosen = same || available[0];

        if (!currentLine) {
            currentLine = chosen;
        } else if (!same) {
            segments.push({
                line: currentLine.line,
                name: currentLine.name,
                color: currentLine.color,
                stations: path.slice(segStart, i + 1),
            });
            segStart = i;
            currentLine = chosen;
        }
    }

    if (currentLine) {
        segments.push({
            line: currentLine.line,
            name: currentLine.name,
            color: currentLine.color,
            stations: path.slice(segStart),
        });
    }

    // Jika segmen Rangkasbitung tapi semua stasiunnya masuk jangkauan Serpong
    // → tampilkan sebagai Lin Serpong di UI
    return segments.map((seg) =>
        seg.line === "rangkasbitung" && seg.stations.every((s) => SERPONG_STATIONS.has(s))
            ? { ...seg, name: "Lin Serpong", color: "#00A651" }
            : seg,
    );
}
