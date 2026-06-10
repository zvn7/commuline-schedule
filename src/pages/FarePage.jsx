import { useState, useEffect, useRef } from "react";
import { fetchStations, fetchFare, formatRupiah } from "../utils/api";
import { CreditCard, ArrowRight, Search, X, ChevronDown, RefreshCw } from "lucide-react";
import { useFavoritesContext } from "../context/FavoritesContext";
import { Star } from "lucide-react";

// ─── Station Search Input ────────────────────────────────────
function StationInput({ label, stations, value, onChange, excludeId }) {
    const [search, setSearch] = useState(value?.sta_name ?? "");
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // Tutup dropdown kalau klik di luar
    useEffect(() => {
        function handler(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // Sync search text kalau value direset dari luar
    useEffect(() => {
        setSearch(value?.sta_name ?? "");
    }, [value]);

    const filtered = stations
        .filter((s) => s.sta_id !== excludeId)
        .filter((s) => s.sta_name.toLowerCase().includes(search.toLowerCase()));

    function select(station) {
        onChange(station);
        setSearch(station.sta_name);
        setOpen(false);
    }

    return (
        <div className="relative" ref={ref}>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                {label}
            </label>
            <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-3 gap-2 shadow-sm focus-within:border-blue-400 transition-colors">
                <Search size={14} className="text-gray-400 shrink-0" />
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
                    className="flex-1 text-sm outline-none text-gray-800"
                />
                {search && (
                    <button
                        onClick={() => {
                            setSearch("");
                            onChange(null);
                            setOpen(false);
                        }}
                    >
                        <X size={14} className="text-gray-400 hover:text-gray-600" />
                    </button>
                )}
            </div>

            {open && filtered.length > 0 && (
                <div className="absolute z-40 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                    <ul className="max-h-52 overflow-y-auto">
                        {filtered.map((s) => (
                            <li
                                key={s.sta_id}
                                onClick={() => select(s)}
                                className={`px-4 py-3 text-sm cursor-pointer hover:bg-blue-50 transition-colors
                  ${value?.sta_id === s.sta_id ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"}`}
                            >
                                {s.sta_name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

// ─── Fare Result Card ────────────────────────────────────────
function FareResult({ fare, from, to }) {
    if (!fare) return null;

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-blue-600 px-5 py-4 text-white">
                <div className="flex items-center gap-2 text-sm font-medium opacity-90 mb-3">
                    <span className="truncate">{fare.sta_name_from}</span>
                    <ArrowRight size={14} className="shrink-0" />
                    <span className="truncate">{fare.sta_name_to}</span>
                </div>
                <p className="text-3xl font-bold">{formatRupiah(fare.fare)}</p>
                <p className="text-xs opacity-70 mt-1">Tarif KRL Commuter Line</p>
            </div>

            {/* Info rows */}
            <div className="divide-y divide-gray-50">
                <InfoRow label="Jarak" value={`${parseFloat(fare.distance).toFixed(1)} km`} />
                <InfoRow label="Kode Stasiun Asal" value={fare.sta_code_from} />
                <InfoRow label="Kode Stasiun Tujuan" value={fare.sta_code_to} />
            </div>
        </div>
    );
}
function InfoRow({ label, value }) {
    return (
        <div className="flex items-start justify-between px-5 py-3 gap-4">
            <span className="text-xs text-gray-400 uppercase tracking-wide shrink-0">{label}</span>
            <span className="text-sm text-gray-700 font-medium text-right">{value ?? "—"}</span>
        </div>
    );
}

// ─── Skeleton ────────────────────────────────────────────────
function FareSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-pulse">
            <div className="bg-blue-200 px-5 py-4 h-28" />
            <div className="divide-y divide-gray-50">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex justify-between px-5 py-3">
                        <div className="h-3 bg-gray-200 rounded w-20" />
                        <div className="h-3 bg-gray-100 rounded w-28" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────
export default function FarePage() {
    const [stations, setStations] = useState([]);
    const [loadingStations, setLoadingStations] = useState(true);
    const [from, setFrom] = useState(null);
    const [to, setTo] = useState(null);
    const [fare, setFare] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { addRoute, removeRoute, isRouteFav } = useFavoritesContext();

    useEffect(() => {
        fetchStations()
            .then(setStations)
            .catch(() => setError("Gagal memuat daftar stasiun"))
            .finally(() => setLoadingStations(false));
    }, []);

    // Auto cek tarif kalau keduanya sudah dipilih
    useEffect(() => {
        if (!from || !to) {
            setFare(null);
            return;
        }

        let cancelled = false;
        async function load() {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchFare(from.sta_id, to.sta_id);
                if (!cancelled) setFare(data);
            } catch {
                if (!cancelled) setError("Gagal mengambil tarif");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => {
            cancelled = true;
        };
    }, [from, to]);

    function swapStations() {
        setFrom(to);
        setTo(from);
    }

    return (
        <div className="max-w-lg mx-auto px-4 pt-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-2">
                    <CreditCard size={20} className="text-blue-600" />
                    <h1 className="text-xl font-bold text-gray-800">Cek Tarif</h1>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">Hitung tarif KRL antar stasiun</p>
            </div>

            {/* Input Form */}
            <div className="space-y-3 mb-5">
                <StationInput
                    label="Stasiun Asal"
                    stations={stations}
                    value={from}
                    onChange={setFrom}
                    excludeId={to?.sta_id}
                />

                {/* Swap button */}
                <div className="flex justify-center">
                    <button
                        onClick={swapStations}
                        disabled={!from && !to}
                        className="flex items-center gap-1.5 text-xs text-blue-600 font-medium hover:text-blue-800 disabled:text-gray-300 transition-colors"
                    >
                        <RefreshCw size={13} />
                        Tukar Stasiun
                    </button>
                </div>

                <StationInput
                    label="Stasiun Tujuan"
                    stations={stations}
                    value={to}
                    onChange={setTo}
                    excludeId={from?.sta_id}
                />
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm mb-4">
                    {error}
                </div>
            )}

            {/* Result */}
            {!from || !to ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="bg-blue-50 rounded-full p-4 mb-3">
                        <CreditCard size={28} className="text-blue-400" />
                    </div>
                    <p className="text-gray-500 text-sm">Pilih stasiun asal dan tujuan</p>
                    <p className="text-gray-400 text-xs mt-1">Tarif akan otomatis muncul</p>
                </div>
            ) : loading ? (
                <FareSkeleton />
            ) : fare ? (
                <FareResult fare={fare} from={from} to={to} />
            ) : null}

            {fare && !loading && (
                <button
                    onClick={() => {
                        isRouteFav(from.sta_id, to.sta_id)
                            ? removeRoute(`${from.sta_id}-${to.sta_id}`)
                            : addRoute(from, to);
                    }}
                    className={`w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-2xl border text-sm font-medium transition-colors
      ${
          isRouteFav(from?.sta_id, to?.sta_id)
              ? "bg-yellow-50 border-yellow-300 text-yellow-600"
              : "bg-white border-gray-200 text-gray-500 hover:border-yellow-300 hover:text-yellow-500"
      }`}
                >
                    <Star
                        size={15}
                        className={
                            isRouteFav(from?.sta_id, to?.sta_id)
                                ? "fill-yellow-400 text-yellow-400"
                                : ""
                        }
                    />
                    {isRouteFav(from?.sta_id, to?.sta_id)
                        ? "Tersimpan di Favorit"
                        : "Simpan Rute ini"}
                </button>
            )}
        </div>
    );
}
