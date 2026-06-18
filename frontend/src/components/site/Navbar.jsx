import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, User, LogOut, Truck, Zap, Phone, Mail, Home as HomeIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { openActionModal } from "@/components/site/ActionModals";
import api from "@/lib/api";

// Single source of truth — change here and it flows everywhere.
export const CONTACT_PHONE_DISPLAY = "+91 90050 09500";
export const CONTACT_PHONE_DIGITS = "919005009500";
export const CONTACT_WHATSAPP_URL = `https://wa.me/${CONTACT_PHONE_DIGITS}`;
export const CONTACT_EMAIL = "info@servall.in";

const TopBar = () => {
    const [cfg, setCfg] = useState({
        topbarAlert: "• Servall India — 38+ Authorized Outlets Live Now",
        btnServiceLabel: "Book Service Showroom",
        btnTrackerLabel: "Vehicle Delivery Tracker",
    });
    useEffect(() => {
        api.get("/config/homepage-layout").then(r => setCfg(prev => ({ ...prev, ...r.data }))).catch(() => {});
    }, []);
    return (
        <div className="bg-[#E31837] text-white text-[11px] font-bold tracking-[0.16em] uppercase" data-testid="top-bar">
            <div className="container-x flex flex-col md:flex-row items-center justify-between gap-1.5 md:gap-3 py-2">
                {/* LEFT — Enquiry info */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1">
                    <span className="hidden md:inline opacity-90">Enquiry:</span>
                    <a
                        href={CONTACT_WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                        data-testid="topbar-whatsapp"
                        aria-label="Chat on WhatsApp"
                    >
                        <Phone size={11} />
                        <span>{CONTACT_PHONE_DISPLAY}</span>
                    </a>
                    <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="inline-flex items-center gap-1 hover:underline"
                        data-testid="topbar-email"
                    >
                        <Mail size={11} />
                        <span className="normal-case tracking-normal">{CONTACT_EMAIL}</span>
                    </a>
                </div>
                {/* RIGHT — quick CTAs */}
                <div className="flex items-center gap-2">
                    <button onClick={() => openActionModal("service")} className="inline-flex items-center gap-1.5 bg-white text-[#E31837] px-3 py-1 rounded-full text-[10px] font-black hover:bg-zinc-100 transition" data-testid="topbar-book-service">
                        <Zap size={11} /> {cfg.btnServiceLabel}
                    </button>
                    <button onClick={() => openActionModal("tracker")} className="inline-flex items-center gap-1.5 bg-[#FFD400] text-black px-3 py-1 rounded-full text-[10px] font-black hover:bg-yellow-300 transition" data-testid="topbar-tracker">
                        <Truck size={11} /> {cfg.btnTrackerLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

const NAV_LINKS = [
    { label: "Home", to: "/", icon: HomeIcon, end: true },
    { label: "Buy Bikes", to: "/bikes" },
    { label: "Locate Outlet", to: "/dealers" },
    { label: "YouTube Hub", to: "/youtube-hub" },
    { label: "Contact", to: "/contact" },
];

const Navbar = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const userMenuRef = useRef(null);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const handler = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleLogout = () => { logout(); setUserOpen(false); navigate("/"); };

    const handleNavClick = (e, to) => {
        if (to.startsWith("/#")) {
            e.preventDefault();
            const id = to.slice(2);
            if (window.location.pathname !== "/") {
                navigate("/");
                setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 200);
            } else {
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
            }
        }
    };

    return (
        <header className="sticky top-0 z-[100] bg-white" data-testid="site-navbar">
            <TopBar />
            <div className="bg-white/95 backdrop-blur-md border-b border-zinc-100">
                <div className="container-x flex items-center justify-between h-[78px]">
                    <Link to="/" className="flex items-center gap-3 flex-shrink-0" data-testid="navbar-logo">
                        <img src="/assets/servall-logo.png" alt="Servall" className="h-12 w-auto" />
                        <div className="hidden sm:flex flex-col leading-none">
                            <span className="font-display text-[26px] tracking-[0.04em] text-[#0A2540]">SERVALL</span>
                            <span className="text-[9px] font-bold tracking-[0.32em] text-zinc-400 uppercase mt-1">Motors</span>
                        </div>
                    </Link>

                    <nav className="hidden lg:flex items-center gap-7" data-testid="primary-nav">
                        {NAV_LINKS.map((lnk) => {
                            const Icon = lnk.icon;
                            return (
                                <NavLink
                                    key={lnk.label}
                                    to={lnk.to}
                                    end={lnk.end}
                                    onClick={(e) => handleNavClick(e, lnk.to)}
                                    className={({ isActive }) =>
                                        `inline-flex items-center gap-1.5 text-[11.5px] font-black uppercase tracking-[0.12em] transition-colors ${isActive ? "text-[#E31837]" : "text-zinc-600 hover:text-[#E31837]"}`
                                    }
                                    data-testid={`nav-${lnk.label.replace(/\s/g, '').toLowerCase()}`}
                                >
                                    {Icon && <Icon size={13} />}
                                    {lnk.label}
                                </NavLink>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-3">
                        {user ? (
                            <>
                                <div ref={userMenuRef} className="relative">
                                    <button onClick={() => setUserOpen(!userOpen)} className="w-10 h-10 rounded-full border-2 border-[#0A2540] bg-white text-[#0A2540] hover:bg-[#0A2540] hover:text-white font-bold flex items-center justify-center text-sm transition" data-testid="navbar-user-menu" aria-label="Profile">
                                        {user.name?.[0]?.toUpperCase() || <User size={15} />}
                                    </button>
                                    {userOpen && (
                                        <div className="absolute right-0 mt-2 w-52 bg-white border border-zinc-200 rounded-md shadow-xl py-2 z-50">
                                            <div className="px-4 py-2 border-b border-zinc-100">
                                                <p className="font-bold text-sm text-[#0A2540]">{user.name}</p>
                                                <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                                            </div>
                                            <Link to="/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#F4F6F8]" data-testid="nav-profile-link"><User size={14} /> Profile</Link>
                                            <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-[#E31837] hover:bg-[#F4F6F8]" data-testid="nav-logout"><LogOut size={14} /> Logout</button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <Link to="/login" className="hidden md:inline-flex items-center gap-2 bg-zinc-900 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full hover:bg-[#E31837] transition" data-testid="nav-login">
                                <span className="h-2 w-2 rounded-full bg-emerald-400" /> Login
                            </Link>
                        )}
                        <div className="hidden sm:block text-xs font-black text-[#0A2540] border-l border-zinc-200 pl-3" data-testid="navbar-currency">₹ INR</div>

                        <button className="lg:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} data-testid="nav-mobile-toggle" aria-label="Toggle menu">
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            {mobileOpen && (
                <div className="lg:hidden border-b border-zinc-100 bg-white" data-testid="nav-mobile-menu">
                    <div className="container-x py-4 flex flex-col gap-1">
                        {NAV_LINKS.map((lnk) => (
                            <Link key={lnk.label} to={lnk.to} onClick={(e) => { handleNavClick(e, lnk.to); setMobileOpen(false); }} className="py-2 text-sm font-bold uppercase tracking-wider text-[#0A2540] hover:text-[#E31837]">{lnk.label}</Link>
                        ))}
                        {!user && (
                            <div className="pt-3 mt-2 border-t border-zinc-100 flex flex-col gap-2">
                                <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 py-2 border-2 border-[#0A2540] text-[#0A2540] text-center text-xs font-bold uppercase tracking-wider">Login</Link>
                                <Link to="/signup" onClick={() => setMobileOpen(false)} className="px-4 py-2 bg-[#E31837] text-white text-center text-xs font-bold uppercase tracking-wider">Sign Up</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
