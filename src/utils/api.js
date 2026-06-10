const BASE = "/api/krl";

// ─── Station cache ────────────────────────────────────────────
// Disimpan dalam memori setelah fetch pertama.
// Key: sta_id (uppercase) → sta_name (dari API, sudah benar)
let _stationMap = null; // Map<sta_id, sta_name>
let _stationList = null; // array mentah dari API

export async function fetchStations() {
    if (_stationList) return _stationList;

    const res = await fetch(`${BASE}/stations`);
    if (!res.ok) throw new Error("Gagal mengambil data stasiun");
    const json = await res.json();

    const data = json.data.filter((s) => s.fg_enable === 1);

    // Bangun map id → nama sekali saja
    _stationMap = new Map(data.map((s) => [s.sta_id.toUpperCase(), s.sta_name]));
    _stationList = data;

    return data;
}

/**
 * Ambil nama stasiun dari API (bukan hardcode).
 * Jika stasiun belum di-fetch atau id tidak dikenal, kembalikan sta_id.
 *
 * @param {string} staId  - Station ID, contoh "SUDB", "MRI"
 * @param {Array}  [stationList] - Array dari fetchStations() (opsional, pakai cache jika tidak diberikan)
 * @returns {string} Nama stasiun dalam Title Case
 */
export function getStaName(staId, stationList) {
    // Coba dari list yang diberikan (untuk komponen yang sudah punya state)
    if (stationList?.length) {
        const found = stationList.find((s) => s.sta_id.toUpperCase() === staId?.toUpperCase());
        if (found) return toTitleCase(found.sta_name);
    }

    // Fallback ke cache global
    if (_stationMap) {
        const name = _stationMap.get(staId?.toUpperCase());
        if (name) return toTitleCase(name);
    }

    // Last resort: kembalikan ID itu sendiri
    return staId ?? "—";
}

/**
 * Kembalikan semua stasiun sebagai Map<sta_id, sta_name>.
 * Hanya tersedia setelah fetchStations() dipanggil minimal sekali.
 */
export function getStationMap() {
    return _stationMap;
}

// ─── Helpers ─────────────────────────────────────────────────
function toTitleCase(str) {
    if (!str) return str;
    return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Schedule & Fare ─────────────────────────────────────────
export async function fetchSchedules(stationId, timeFrom = "00:00", timeTo = "23:59") {
    const params = new URLSearchParams({
        stationid: stationId,
        timefrom: timeFrom,
        timeto: timeTo,
    });
    const res = await fetch(`${BASE}/schedules?${params}`);
    if (!res.ok) throw new Error("Gagal mengambil jadwal");
    const json = await res.json();
    return json.data || [];
}

export async function fetchFare(from, to) {
    const params = new URLSearchParams({ stationfrom: from, stationto: to });
    const res = await fetch(`${BASE}/fare?${params}`);
    if (!res.ok) throw new Error("Gagal mengambil tarif");
    const json = await res.json();
    return json.data?.[0] || null;
}

// ─── Formatters ───────────────────────────────────────────────
export function formatTime(timeStr) {
    return timeStr?.slice(0, 5) ?? "-";
}

export function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(amount);
}

export function getLineColor(color) {
    const map = {
        "#E30A16": "bg-red-600",
        "#0084D8": "bg-blue-500",
        "#00A651": "bg-green-600",
        "#FFC72C": "bg-yellow-400",
        "#7B2D8B": "bg-purple-700",
        "#FF6B35": "bg-orange-500",
        "#F77F00": "bg-orange-500",
        "#00AEEF": "bg-sky-400",
    };
    return map[color?.toUpperCase()] ?? "bg-gray-500";
}

export function getLineName(kaName) {
    return kaName?.replace("COMMUTER LINE ", "")?.replace("KRL ", "") ?? kaName;
}

export function getLineHex(color) {
    return color ?? "#6B7280";
}

export function getLineBgStyle(color) {
    return { backgroundColor: color ?? "#6B7280" };
}
