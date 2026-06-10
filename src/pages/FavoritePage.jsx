import { useNavigate } from "react-router-dom";
import { useFavoritesContext } from "../context/FavoritesContext";
import { Star, Train, CreditCard, Trash2, ArrowRight } from "lucide-react";

export default function FavoritePage() {
    const { favStations, favRoutes, removeStation, removeRoute } = useFavoritesContext();
    const navigate = useNavigate();

    const isEmpty = favStations.length === 0 && favRoutes.length === 0;

    return (
        <div className="max-w-lg mx-auto px-4 pt-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-2">
                    <Star size={20} className="text-blue-600" />
                    <h1 className="text-xl font-bold text-gray-800">Favorit</h1>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                    Stasiun & rute yang sering kamu gunakan
                </p>
            </div>

            {isEmpty ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="bg-blue-50 rounded-full p-4 mb-3">
                        <Star size={28} className="text-blue-300" />
                    </div>
                    <p className="text-gray-500 text-sm font-medium">Belum ada favorit</p>
                    <p className="text-gray-400 text-xs mt-1">
                        Tambahkan stasiun atau rute dari halaman Jadwal & Tarif
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Stasiun Favorit */}
                    {favStations.length > 0 && (
                        <section>
                            <div className="flex items-center gap-2 mb-3">
                                <Train size={14} className="text-gray-400" />
                                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    Stasiun ({favStations.length})
                                </h2>
                            </div>
                            <div className="space-y-2">
                                {favStations.map((s) => (
                                    <div
                                        key={s.sta_id}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3"
                                    >
                                        <div className="bg-blue-50 rounded-xl p-2">
                                            <Train size={16} className="text-blue-500" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-800 truncate">
                                                {s.sta_name}
                                            </p>
                                            <p className="text-xs text-gray-400">{s.sta_id}</p>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/jadwal?station=${s.sta_id}`)}
                                            className="text-xs text-blue-600 font-medium hover:text-blue-800 transition-colors px-3 py-1.5 bg-blue-50 rounded-lg"
                                        >
                                            Lihat Jadwal
                                        </button>
                                        <button
                                            onClick={() => removeStation(s.sta_id)}
                                            className="text-gray-300 hover:text-red-400 transition-colors ml-1"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Rute Favorit */}
                    {favRoutes.length > 0 && (
                        <section>
                            <div className="flex items-center gap-2 mb-3">
                                <CreditCard size={14} className="text-gray-400" />
                                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    Rute ({favRoutes.length})
                                </h2>
                            </div>
                            <div className="space-y-2">
                                {favRoutes.map((r) => (
                                    <div
                                        key={r.id}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3"
                                    >
                                        <div className="bg-green-50 rounded-xl p-2">
                                            <CreditCard size={16} className="text-green-500" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <p className="text-sm font-semibold text-gray-800 truncate">
                                                    {r.from.sta_name}
                                                </p>
                                                <ArrowRight
                                                    size={12}
                                                    className="text-gray-400 shrink-0"
                                                />
                                                <p className="text-sm font-semibold text-gray-800 truncate">
                                                    {r.to.sta_name}
                                                </p>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {r.from.sta_id} → {r.to.sta_id}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/tarif?from=${r.from.sta_id}&to=${r.to.sta_id}`,
                                                )
                                            }
                                            className="text-xs text-green-600 font-medium hover:text-green-800 transition-colors px-3 py-1.5 bg-green-50 rounded-lg"
                                        >
                                            Cek Tarif
                                        </button>
                                        <button
                                            onClick={() => removeRoute(r.id)}
                                            className="text-gray-300 hover:text-red-400 transition-colors ml-1"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
}
