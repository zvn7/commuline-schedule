import { useState, useEffect, useCallback, useRef } from "react";
import {
    fetchStations,
    fetchSchedules,
    formatTime,
    getLineColor,
    getLineName,
    getLineBgStyle,
} from "../utils/api";
import { Search, Train, Clock, ChevronDown, RefreshCw, X } from "lucide-react";
import { useFavoritesContext } from "../context/FavoritesContext";
import { Star } from "lucide-react";
import { useSearchParams } from "react-router-dom";

// ─── Helpers ────────────────────────────────────────────────
function getNowRange() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const timeFrom = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const to = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const timeTo = `${pad(to.getHours())}:${pad(to.getMinutes())}`;
    return { timeFrom, timeTo };
}

function getMinutesUntil(timeStr) {
    if (!timeStr) return null;
    const now = new Date();
    const [h, m] = timeStr.split(":").map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);
    return Math.round((target - now) / 60000);
}

function formatCountdown(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function NextTrainBanner({ schedule }) {
    const [seconds, setSeconds] = useState(() => {
        const mins = getMinutesUntil(schedule?.time_est);
        return mins !== null ? mins * 60 : 0;
    });

    useEffect(() => {
        if (!schedule) return;
        const mins = getMinutesUntil(schedule.time_est);
        setSeconds(mins !== null ? mins * 60 : 0);
        const interval = setInterval(() => {
            setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, [schedule]);

    if (!schedule) return null;

    const bannerLineName = getLineName(schedule.ka_name);
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");

    return (
        <div className="flex items-end justify-between border-b-2 border-gray-900 pb-4 mb-5">
            <div>
                <p className="text-xs text-gray-400 mb-1 uppercase tracking-widest">
                    Kereta terdekat
                </p>
                <div className="flex items-center gap-2">
                    <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: schedule.color }}
                    />
                    <p className="text-base font-medium text-gray-900">→ {schedule.dest}</p>
                </div>
                <p className="text-xs text-gray-400 mt-1 ml-4">
                    {bannerLineName} · {schedule.train_id}
                </p>
            </div>
            <div className="text-right">
                <p className="text-4xl font-medium text-gray-900 tabular-nums leading-none tracking-tight">
                    {seconds <= 0 ? "Tiba" : `${mm}:${ss}`}
                </p>
                <p className="text-xs text-gray-400 mt-1">Jadwal {formatTime(schedule.time_est)}</p>
            </div>
        </div>
    );
}

function ArrivalPill({ timeStr }) {
    const [seconds, setSeconds] = useState(() => {
        const mins = getMinutesUntil(timeStr);
        return mins !== null ? mins * 60 : null;
    });

    useEffect(() => {
        const mins = getMinutesUntil(timeStr);
        if (mins === null) return;
        setSeconds(mins * 60);
        const interval = setInterval(() => {
            setSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, [timeStr]);

    if (seconds === null) return null;
    if (seconds <= 0) return <span className="text-xs text-gray-400 tabular-nums">Tiba</span>;

    const minutes = Math.floor(seconds / 60);
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");

    const color =
        minutes === 0
            ? "text-red-500"
            : minutes <= 5
              ? "text-orange-500"
              : minutes <= 15
                ? "text-yellow-600"
                : "text-gray-400";

    return <span className={`text-xs font-medium tabular-nums ${color}`}>{`${mm}:${ss}`}</span>;
}

function ScheduleCard({ schedule }) {
    const lineName = getLineName(schedule.ka_name);

    return (
        <div className="flex items-baseline gap-3 py-3 border-b border-gray-100">
            {/* Dot line color */}
            <div
                className="w-2 h-2 rounded-full shrink-0 translate-y-0.5"
                style={{ backgroundColor: schedule.color ?? "#6B7280" }}
            />

            {/* Time */}
            <span className="text-sm font-medium text-gray-900 tabular-nums w-10 shrink-0">
                {formatTime(schedule.time_est)}
            </span>

            {/* Dest + meta */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 truncate">→ {schedule.dest}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                    {lineName} · {schedule.train_id}
                </p>
            </div>

            {/* Countdown */}
            <ArrivalPill timeStr={schedule.time_est} />
        </div>
    );
}

function ScheduleSkeleton() {
    return (
        <div>
            <div className="flex items-end justify-between border-b-2 border-gray-200 pb-4 mb-5 animate-pulse">
                <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-24" />
                    <div className="h-4 bg-gray-200 rounded w-36" />
                    <div className="h-3 bg-gray-100 rounded w-20" />
                </div>
                <div className="h-10 bg-gray-200 rounded w-20" />
            </div>
            {[...Array(5)].map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-3 py-3 border-b border-gray-100 animate-pulse"
                >
                    <div className="w-2 h-2 rounded-full bg-gray-200 shrink-0" />
                    <div className="h-3 bg-gray-200 rounded w-10" />
                    <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-gray-200 rounded w-32" />
                        <div className="h-2.5 bg-gray-100 rounded w-20" />
                    </div>
                    <div className="h-3 bg-gray-100 rounded w-10" />
                </div>
            ))}
        </div>
    );
}

function FilterBar({ schedules, activeLine, activeDest, onLineChange, onDestChange }) {
    const lines = [
        ...new Map(
            schedules.map((s) => [s.color, { color: s.color, name: getLineName(s.ka_name) }]),
        ).values(),
    ];

    const destinations = [
        ...new Set(
            schedules.filter((s) => !activeLine || s.color === activeLine).map((s) => s.dest),
        ),
    ].filter(Boolean);

    return (
        <div className="space-y-2 mb-4">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                    onClick={() => {
                        onLineChange(null);
                        onDestChange(null);
                    }}
                    className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors
            ${
                !activeLine
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-transparent text-gray-500 border-gray-200 hover:border-gray-400"
            }`}
                >
                    Semua
                </button>
                {lines.map((l) => (
                    <button
                        key={l.color}
                        onClick={() => {
                            onLineChange(l.color);
                            onDestChange(null);
                        }}
                        className="shrink-0 text-xs px-3 py-1.5 rounded-full border-0 font-medium text-white transition-all"
                        style={{
                            backgroundColor: l.color,
                            opacity: !activeLine || activeLine === l.color ? 1 : 0.35,
                            outline: activeLine === l.color ? `2px solid ${l.color}` : "none",
                            outlineOffset: "2px",
                        }}
                    >
                        {l.name}
                    </button>
                ))}
            </div>

            {activeLine && destinations.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <button
                        onClick={() => onDestChange(null)}
                        className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors
              ${
                  !activeDest
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-transparent text-gray-500 border-gray-200 hover:border-gray-400"
              }`}
                    >
                        Semua Tujuan
                    </button>
                    {destinations.map((d) => (
                        <button
                            key={d}
                            onClick={() => onDestChange(d)}
                            className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors
                ${
                    activeDest === d
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-transparent text-gray-500 border-gray-200 hover:border-gray-400"
                }`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────
export default function SchedulePage() {
    const [stations, setStations] = useState([]);
    const [selectedStation, setSelectedStation] = useState("");
    const [schedules, setSchedules] = useState([]);
    const [loadingStations, setLoadingStations] = useState(true);
    const [loadingSchedules, setLoadingSchedules] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [activeLine, setActiveLine] = useState(null);
    const [activeDest, setActiveDest] = useState(null);
    const intervalRef = useRef(null);
    const { addStation, removeStation, isStationFav } = useFavoritesContext();
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        fetchStations()
            .then(setStations)
            .catch(() => setError("Gagal memuat daftar stasiun"))
            .finally(() => setLoadingStations(false));
    }, []);

    const loadSchedules = useCallback(async (stationId, showLoading = false) => {
        if (!stationId) return;
        const { timeFrom, timeTo } = getNowRange();
        if (showLoading) setLoadingSchedules(true);
        try {
            const data = await fetchSchedules(stationId, timeFrom, timeTo);
            console.log("Sample schedule:", data[0]); // ← tambah ini
            setSchedules(data);
            setLastUpdated(new Date());
            setError(null);
        } catch {
            setError("Gagal memuat jadwal");
        } finally {
            setLoadingSchedules(false);
        }
    }, []);

    useEffect(() => {
        if (!selectedStation) return;
        setActiveLine(null);
        setActiveDest(null);
        loadSchedules(selectedStation, true);

        intervalRef.current = setInterval(() => {
            loadSchedules(selectedStation, false);
        }, 60000);

        return () => clearInterval(intervalRef.current);
    }, [selectedStation, loadSchedules]);

    useEffect(() => {
        const stationParam = searchParams.get("station");

        fetchStations()
            .then((data) => {
                setStations(data);
                // Setelah stations loaded, langsung cek param
                if (stationParam) {
                    const found = data.find((s) => s.sta_id === stationParam);
                    if (found) {
                        setSelectedStation(found.sta_id);
                        setSearchParams({}, { replace: true });
                    }
                }
            })
            .catch(() => setError("Gagal memuat daftar stasiun"))
            .finally(() => setLoadingStations(false));
    }, []); // eslint-disable-line

    const filteredStations = stations.filter((s) =>
        s.sta_name.toLowerCase().includes(search.toLowerCase()),
    );

    const filteredSchedules = schedules.filter((s) => {
        if (activeLine && s.color !== activeLine) return false;
        if (activeDest && s.dest !== activeDest) return false;
        return true;
    });

    // Kereta terdekat = yang belum lewat
    const nextTrain = filteredSchedules.find((s) => {
        const mins = getMinutesUntil(s.time_est);
        return mins !== null && mins >= 0;
    });

    const selectedStationName = stations.find((s) => s.sta_id === selectedStation)?.sta_name;

    return (
        <div className="max-w-lg mx-auto px-4 pt-6 pb-12">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-medium text-gray-900 leading-none tracking-tight">
                        {selectedStationName
                            ? stations.find((s) => s.sta_id === selectedStation)?.sta_id
                            : "KRL"}
                    </h1>
                    <p className="text-sm text-gray-400 mt-1">
                        {selectedStationName ?? "Pilih stasiun"}
                    </p>
                </div>
                <div className="flex items-center gap-3 mt-1">
                    {selectedStation && (
                        <button
                            onClick={() => {
                                const station = stations.find((s) => s.sta_id === selectedStation);
                                if (!station) return;
                                isStationFav(selectedStation)
                                    ? removeStation(selectedStation)
                                    : addStation(station);
                            }}
                        >
                            <Star
                                size={18}
                                className={
                                    isStationFav(selectedStation)
                                        ? "text-yellow-400 fill-yellow-400"
                                        : "text-gray-300"
                                }
                            />
                        </button>
                    )}
                    {lastUpdated && (
                        <button
                            onClick={() => loadSchedules(selectedStation, false)}
                            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 transition-colors"
                        >
                            <RefreshCw size={12} />
                            {lastUpdated.toLocaleTimeString("id-ID", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </button>
                    )}
                </div>
            </div>

            {/* Station Picker — minimalis */}
            <div className="relative mb-6">
                <button
                    onClick={() => setShowDropdown((v) => !v)}
                    className="w-full flex items-center justify-between border-b border-gray-300 pb-2 hover:border-gray-900 transition-colors group"
                >
                    <span
                        className={`text-sm ${selectedStationName ? "text-gray-700" : "text-gray-400"}`}
                    >
                        {selectedStationName ?? "Pilih stasiun..."}
                    </span>
                    <ChevronDown
                        size={14}
                        className="text-gray-400 group-hover:text-gray-700 transition-colors"
                    />
                </button>

                {showDropdown && (
                    <div className="absolute z-40 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                        <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
                            <Search size={14} className="text-gray-400" />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Cari stasiun..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="flex-1 text-sm outline-none"
                            />
                            {search && (
                                <button onClick={() => setSearch("")}>
                                    <X size={14} className="text-gray-400" />
                                </button>
                            )}
                        </div>
                        <ul className="max-h-56 overflow-y-auto">
                            {loadingStations ? (
                                <li className="px-4 py-3 text-sm text-gray-400">
                                    Memuat stasiun...
                                </li>
                            ) : filteredStations.length === 0 ? (
                                <li className="px-4 py-3 text-sm text-gray-400">
                                    Stasiun tidak ditemukan
                                </li>
                            ) : (
                                filteredStations.map((s) => (
                                    <li
                                        key={s.sta_id}
                                        onClick={() => {
                                            setSelectedStation(s.sta_id);
                                            setShowDropdown(false);
                                            setSearch("");
                                        }}
                                        className={`px-4 py-3 text-sm cursor-pointer hover:bg-gray-50 transition-colors
                    ${selectedStation === s.sta_id ? "text-gray-900 font-medium" : "text-gray-600"}`}
                                    >
                                        <span className="text-gray-400 text-xs mr-2">
                                            {s.sta_id}
                                        </span>
                                        {s.sta_name}
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                )}
            </div>

            {/* Error */}
            {error && <div className="text-sm text-red-500 mb-4">{error}</div>}

            {/* Content */}
            {!selectedStation ? (
                <div className="py-20 text-center">
                    <p className="text-5xl font-medium text-gray-100 tracking-tight mb-3">KRL</p>
                    <p className="text-sm text-gray-400">Pilih stasiun untuk melihat jadwal</p>
                </div>
            ) : loadingSchedules ? (
                <ScheduleSkeleton />
            ) : (
                <>
                    <NextTrainBanner schedule={nextTrain} />

                    {schedules.length > 0 && (
                        <FilterBar
                            schedules={schedules}
                            activeLine={activeLine}
                            activeDest={activeDest}
                            onLineChange={setActiveLine}
                            onDestChange={setActiveDest}
                        />
                    )}

                    {/* Section label */}
                    <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs text-gray-400 uppercase tracking-widest">
                            Selanjutnya
                        </span>
                        <div className="flex-1 h-px bg-gray-100" />
                        <span className="text-xs text-gray-300">{filteredSchedules.length}</span>
                    </div>

                    {filteredSchedules.length === 0 ? (
                        <div className="py-12 text-center">
                            <p className="text-sm text-gray-400">
                                Tidak ada kereta dalam 3 jam ke depan
                            </p>
                        </div>
                    ) : (
                        <div>
                            {filteredSchedules.map((s, i) => (
                                <ScheduleCard key={i} schedule={s} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
