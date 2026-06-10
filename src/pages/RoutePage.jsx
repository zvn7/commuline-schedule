import { useState, useEffect } from "react";
import { fetchStations, fetchSchedules, formatTime, getStaName } from "../utils/api";
import { findRoute } from "../data/krlNetwork";
import { useFavoritesContext } from "../context/FavoritesContext";
import { Search, X, ArrowRight, ArrowDown, Star } from "lucide-react";

// ─── Station Search Input ────────────────────────────────────
function StationInput({ label, stations, value, onChange, excludeId }) {
    const [search, setSearch] = useState(value?.sta_name ?? "");
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setSearch(value ? getStaName(value.sta_id, stations) : "");
    }, [value, stations]);

    const filtered = stations
        .filter((s) => s.sta_id !== excludeId)
        .filter(
            (s) =>
                s.sta_name.toLowerCase().includes(search.toLowerCase()) ||
                s.sta_id.toLowerCase().includes(search.toLowerCase()),
        );

    return (
        <div className="relative">
            <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">
                {label}
            </label>
            <div className="flex items-center border-b border-gray-300 pb-2 gap-2 focus-within:border-gray-900 transition-colors">
                <Search size={13} className="text-gray-400 shrink-0" />
                <input
                    type="text"
                    placeholder="Cari stasiun..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setOpen(true);
                        if (!e.target.value) onChange(null);
                    }}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setTimeout(() => setOpen(false), 150)}
                    className="flex-1 text-sm outline-none bg-transparent text-gray-800 placeholder-gray-300"
                />
                {value && <span className="text-xs text-gray-400 font-medium">{value.sta_id}</span>}
                {search && (
                    <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                            setSearch("");
                            onChange(null);
                        }}
                    >
                        <X size={13} className="text-gray-400" />
                    </button>
                )}
            </div>

            {open && filtered.length > 0 && (
                <div className="absolute z-40 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                    <ul className="max-h-48 overflow-y-auto">
                        {filtered.map((s) => (
                            <li
                                key={s.sta_id}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                    onChange(s);
                                    setSearch(getStaName(s.sta_id, stations));
                                    setOpen(false);
                                }}
                                className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-gray-50 flex items-center gap-2
                                    ${value?.sta_id === s.sta_id ? "text-gray-900 font-medium" : "text-gray-600"}`}
                            >
                                <span className="text-gray-300 text-xs w-10 shrink-0">
                                    {s.sta_id}
                                </span>
                                {getStaName(s.sta_id, stations)}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

// ─── Route Result ────────────────────────────────────────────
function RouteResult({ segments, from, to, trains, stations }) {
    const totalStations = segments.reduce((acc, s) => acc + s.stations.length - 1, 0);
    const hasTransit = segments.length > 1;

    return (
        <div>
            {/* Summary */}
            <div className="flex items-end justify-between border-b-2 border-gray-900 pb-4 mb-5">
                <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">
                        {hasTransit
                            ? `${segments.length} segmen · perlu transit`
                            : "Langsung · tanpa transit"}
                    </p>
                    <div className="flex items-center gap-2">
                        <p className="text-base font-medium text-gray-900">
                            {getStaName(from.sta_id, stations)}
                        </p>
                        <ArrowRight size={14} className="text-gray-400 shrink-0" />
                        <p className="text-base font-medium text-gray-900">
                            {getStaName(to.sta_id, stations)}
                        </p>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{totalStations} stasiun dilewati</p>
                </div>
                <div className="flex gap-1.5">
                    {segments.map((seg, i) => (
                        <div
                            key={i}
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: seg.color }}
                            title={seg.name}
                        />
                    ))}
                </div>
            </div>

            {/* Segments */}
            <div className="space-y-5 mb-6">
                {segments.map((seg, si) => {
                    const transitStaId = seg.stations[seg.stations.length - 1];

                    return (
                        <div key={si}>
                            {/* Line header */}
                            <div className="flex items-center gap-2 mb-3">
                                <div
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: seg.color }}
                                />
                                <span className="text-xs font-medium text-gray-700">
                                    {seg.name}
                                </span>
                                <div className="flex-1 h-px bg-gray-100" />
                                <span className="text-xs text-gray-400">
                                    {seg.stations.length - 1} stasiun
                                </span>
                            </div>

                            {/* Station list */}
                            <div className="ml-1 relative">
                                <div
                                    className="absolute left-[5px] top-3 bottom-3 w-px"
                                    style={{ backgroundColor: seg.color, opacity: 0.3 }}
                                />
                                {seg.stations.map((staId, idx) => {
                                    const isFirst = idx === 0;
                                    const isLast = idx === seg.stations.length - 1;
                                    const isTransit = isLast && si < segments.length - 1;

                                    return (
                                        <div key={staId} className="flex items-center gap-3 py-1.5">
                                            <div
                                                className="w-2.5 h-2.5 rounded-full border-2 shrink-0 z-10"
                                                style={{
                                                    borderColor:
                                                        isFirst || isLast ? "#111" : seg.color,
                                                    backgroundColor:
                                                        isFirst || isLast ? "#111" : "white",
                                                }}
                                            />
                                            <span
                                                className={`text-sm ${
                                                    isFirst || isLast
                                                        ? "font-medium text-gray-900"
                                                        : "text-gray-500"
                                                }`}
                                            >
                                                {/* Nama dari API, bukan hardcode */}
                                                {getStaName(staId, stations)}
                                            </span>
                                            {isTransit && (
                                                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                                                    Transit
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Transit info */}
                            {si < segments.length - 1 && (
                                <div className="flex items-center gap-2 ml-1 my-3 pl-5">
                                    <ArrowDown size={13} className="text-gray-400 shrink-0" />
                                    <p className="text-xs text-gray-500">
                                        Turun dan ganti kereta di{" "}
                                        <span className="font-medium text-gray-700">
                                            {getStaName(transitStaId, stations)}
                                        </span>{" "}
                                        — naik{" "}
                                        <span
                                            className="font-medium"
                                            style={{ color: segments[si + 1].color }}
                                        >
                                            {segments[si + 1].name}
                                        </span>
                                    </p>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────
export default function RoutePage() {
    const [stations, setStations] = useState([]);
    const [from, setFrom] = useState(null);
    const [to, setTo] = useState(null);
    const [segments, setSegments] = useState(null);
    const [trains, setTrains] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { addRoute, removeRoute, isRouteFav } = useFavoritesContext();

    useEffect(() => {
        fetchStations()
            .then(setStations)
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (!from || !to) {
            setSegments(null);
            setTrains([]);
            return;
        }

        setLoading(true);
        setError(null);

        async function load() {
            try {
                const route = findRoute(from.sta_id, to.sta_id);
                if (!route) {
                    setError("Rute tidak ditemukan. Stasiun mungkin belum ada di data jaringan.");
                    setSegments(null);
                    setTrains([]);
                    return;
                }
                setSegments(route);

                const now = new Date();
                const pad = (n) => String(n).padStart(2, "0");
                const from2 = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
                const to2h = new Date(now.getTime() + 3 * 60 * 60 * 1000);
                const to2 = `${pad(to2h.getHours())}:${pad(to2h.getMinutes())}`;

                const scheduleData = await fetchSchedules(from.sta_id, from2, to2);

                const firstSegLine = route[0]?.color;
                const relevant = firstSegLine
                    ? scheduleData.filter((s) => s.color === firstSegLine)
                    : scheduleData;

                setTrains(relevant.slice(0, 10));
            } catch {
                setError("Gagal memuat data rute");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [from, to]);

    function swapStations() {
        setFrom(to);
        setTo(from);
    }

    return (
        <div className="max-w-lg mx-auto px-4 pt-6 pb-12">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-medium text-gray-900 leading-none tracking-tight">
                        Rute
                    </h1>
                    <p className="text-sm text-gray-400 mt-1">Cari jalur perjalananmu</p>
                </div>
                {from && to && segments && (
                    <button
                        onClick={() =>
                            isRouteFav(from.sta_id, to.sta_id)
                                ? removeRoute(`${from.sta_id}-${to.sta_id}`)
                                : addRoute(from, to)
                        }
                    >
                        <Star
                            size={18}
                            className={
                                isRouteFav(from?.sta_id, to?.sta_id)
                                    ? "text-yellow-400 fill-yellow-400"
                                    : "text-gray-300"
                            }
                        />
                    </button>
                )}
            </div>

            {/* Input */}
            <div className="space-y-4 mb-6">
                <StationInput
                    label="Dari"
                    stations={stations}
                    value={from}
                    onChange={setFrom}
                    excludeId={to?.sta_id}
                />
                <div className="flex justify-end">
                    <button
                        onClick={swapStations}
                        disabled={!from && !to}
                        className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1 transition-colors disabled:opacity-30"
                    >
                        <ArrowDown size={12} />
                        Tukar
                    </button>
                </div>
                <StationInput
                    label="Ke"
                    stations={stations}
                    value={to}
                    onChange={setTo}
                    excludeId={from?.sta_id}
                />
            </div>

            {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

            {!from || !to ? (
                <div className="py-20 text-center">
                    <p className="text-5xl font-medium text-gray-100 tracking-tight mb-3">→</p>
                    <p className="text-sm text-gray-400">Pilih stasiun asal dan tujuan</p>
                </div>
            ) : loading ? (
                <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-48" />
                    <div className="h-3 bg-gray-100 rounded w-32" />
                    <div className="mt-4 space-y-2">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex gap-3 py-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-gray-200 mt-1" />
                                <div className="h-3 bg-gray-100 rounded w-24" />
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                segments && (
                    <RouteResult
                        segments={segments}
                        from={from}
                        to={to}
                        trains={trains}
                        stations={stations}
                    />
                )
            )}
        </div>
    );
}
