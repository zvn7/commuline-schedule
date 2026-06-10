import { useState, useEffect } from "react";

const KEY_STATIONS = "fav_stations";
const KEY_ROUTES = "fav_routes";

function loadFromStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? [];
    } catch {
        return [];
    }
}

export function useFavorites() {
    const [favStations, setFavStations] = useState(() => loadFromStorage(KEY_STATIONS));
    const [favRoutes, setFavRoutes] = useState(() => loadFromStorage(KEY_ROUTES));

    useEffect(() => {
        localStorage.setItem(KEY_STATIONS, JSON.stringify(favStations));
    }, [favStations]);

    useEffect(() => {
        localStorage.setItem(KEY_ROUTES, JSON.stringify(favRoutes));
    }, [favRoutes]);

    // ── Stations ──
    function addStation(station) {
        setFavStations((prev) =>
            prev.find((s) => s.sta_id === station.sta_id) ? prev : [...prev, station],
        );
    }

    function removeStation(sta_id) {
        setFavStations((prev) => prev.filter((s) => s.sta_id !== sta_id));
    }

    function isStationFav(sta_id) {
        return favStations.some((s) => s.sta_id === sta_id);
    }

    // ── Routes ──
    function addRoute(from, to) {
        const id = `${from.sta_id}-${to.sta_id}`;
        setFavRoutes((prev) =>
            prev.find((r) => r.id === id) ? prev : [...prev, { id, from, to }],
        );
    }

    function removeRoute(id) {
        setFavRoutes((prev) => prev.filter((r) => r.id !== id));
    }

    function isRouteFav(fromId, toId) {
        return favRoutes.some((r) => r.id === `${fromId}-${toId}`);
    }

    return {
        favStations,
        favRoutes,
        addStation,
        removeStation,
        isStationFav,
        addRoute,
        removeRoute,
        isRouteFav,
    };
}
