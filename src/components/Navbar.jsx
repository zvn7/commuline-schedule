import { NavLink } from "react-router-dom";
import { Train, CreditCard, Star, MapPin } from "lucide-react";

const links = [
    { to: "/jadwal", label: "Jadwal", icon: Train },
    { to: "/rute", label: "Rute", icon: MapPin },
    { to: "/tarif", label: "Tarif", icon: CreditCard },
    { to: "/favorit", label: "Favorit", icon: Star },
];

export default function Navbar() {
    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
            <nav className="flex items-center justify-around rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl">
                {links.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex flex-1 flex-col items-center py-3 transition-all duration-300
              ${isActive ? "text-black" : "text-slate-400 hover:text-slate-300"}`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <div
                                    className={`p-2 rounded-2xl transition-all duration-300
                  ${isActive ? "bg-white/20 shadow-lg" : ""}`}
                                >
                                    <Icon size={20} />
                                </div>

                                <span className="text-[11px] mt-1 font-medium">{label}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
