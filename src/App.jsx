import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FavoritesProvider } from "./context/FavoritesContext";
import Navbar from "./components/Navbar";
import SchedulePage from "./pages/SchedulePage";
import FarePage from "./pages/FarePage";
import FavoritePage from "./pages/FavoritePage";
import RoutePage from "./pages/RoutePage";

export default function App() {
    return (
        <BrowserRouter>
            <FavoritesProvider>
                <div className="min-h-screen bg-gray-50 flex flex-col">
                    <div className="flex-1 pb-20">
                        <Routes>
                            <Route path="/" element={<Navigate to="/jadwal" replace />} />
                            <Route path="/jadwal" element={<SchedulePage />} />
                            <Route path="/tarif" element={<FarePage />} />
                            <Route path="/favorit" element={<FavoritePage />} />
                            <Route path="/rute" element={<RoutePage />} />
                        </Routes>
                    </div>
                    <Navbar />
                </div>
            </FavoritesProvider>
        </BrowserRouter>
    );
}
