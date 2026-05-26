import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, User, LogOut, Shield, Search, Phone, Wrench, Building2, LayoutGrid } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const TopBar = () => {
    return (
        <div className="bg-[#E31837] text-white text-[12px] font-semibold" data-testid="top-bar">
            <div className="container-x flex items-center justify-between h-10">
                <div className="hidden md:flex items-center gap-2 tracking-wider uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    <span>Servall · India's Smartest Bike Finder</span>
                </div>
                <a href="tel:+919876543210" className="hidden md:flex items-center gap-2 hover:opacity-80" data-testid="topbar-phone">
                    <Phone size={13} />
                    <span className="tracking-wider">Sales Inquiry · +91 98765 43210</span>
                </a>
                <div className="flex items-center gap-2 ml-auto md:ml-0">
                    <Link to="/dealers" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFD400] text-black rounded-sm hover:brightness-95 transition" data-testid="topbar-book-service">
                        <Wrench size={12} /><span className="uppercase tracking-wider text-[11px]">Book Service</span>
                    </Link>
                    <Link to="/dealers" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFD400] text-black rounded-sm hover:brightness-95 transition" data-testid="topbar-franchise">
                        <Building2 size={12} /><span className="uppercase tracking-wider text-[11px] hidden sm:inline">Franchise Inquiry</span>
                        <span className="uppercase tracking-wider text-[11px] sm:hidden">Franchise</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

const NAV_LINKS = [
    { label: "About Us", to: "/privacy-policy" },
    { label: "Buy Bikes", to: "/bikes" },
    { label: "Own a Franchise", to: "/dealers" },
    { label: "Run Performance", to: "/bikes?is_featured=true" },
    { label: "Gallery", to: "/news" },
    { label: "Contact Us", to: "/dealers" },
];

const Navbar = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const [megaOpen, setMegaOpen] = useState(false);
    const userMenuRef = useRef(null);
    const megaRef = useRef(null);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const handler = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserOpen(false);
            if (megaRef.current && !megaRef.current.contains(e.target)) setMegaOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleLogout = () => { logout(); setUserOpen(false); navigate("/"); };

    return (
        <header className="sticky top-0 z-[100] bg-white shadow-sm" data-testid="site-navbar">
            <TopBar />

            <div className="border-b border-[#e5e7eb] bg-white">
                <div className="container-x flex items-center justify-between h-[80px]">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 flex-shrink-0" data-testid="navbar-logo">
                        <img src="/assets/servall-logo.png" alt="Servall" className="h-14 w-auto" />
                        <div className="hidden sm:block leading-tight">
                            <p className="font-display text-[26px] text-[#1A1A1A] tracking-[0.04em]">SERVALL</p>
                            <p className="text-[9px] text-[#1A1A1A]/60 font-semibold uppercase tracking-[0.22em] mt-0.5">Two Wheeler Sales & Service</p>
                        </div>
                    </Link>

                    {/* Center nav */}
                    <nav className="hidden lg:flex items-center gap-1" data-testid="primary-nav">
                        {NAV_LINKS.map((lnk) => (
                            <NavLink
                                key={lnk.label}
                                to={lnk.to}
                                className={({ isActive }) => `px-3 xl:px-4 py-2 text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors ${isActive ? "text-[#E31837]" : "text-[#1A1A1A] hover:text-[#E31837]"}`}
                                data-testid={`nav-${lnk.label.replace(/\s/g, '').toLowerCase()}`}
                            >
                                {lnk.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Right actions */}
                    <div className="flex items-center gap-2">
                        {user ? (
                            <>
                                {user.role === "admin" && (
                                    <Link to="/admin" className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 bg-[#1A1A1A] text-white text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-[#E31837] transition" data-testid="navbar-admin-btn">
                                        <Shield size={13} /> Admin
                                    </Link>
                                )}
                                <div ref={userMenuRef} className="relative">
                                    <button onClick={() => setUserOpen(!userOpen)} className="w-11 h-11 rounded-full border-2 border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white font-bold flex items-center justify-center text-sm transition" data-testid="navbar-user-menu" aria-label="Profile">
                                        {user.name?.[0]?.toUpperCase() || <User size={16} />}
                                    </button>
                                    {userOpen && (
                                        <div className="absolute right-0 mt-2 w-52 bg-white border border-[#e5e7eb] rounded-md shadow-xl py-2 z-50">
                                            <div className="px-4 py-2 border-b border-[#e5e7eb]">
                                                <p className="font-heading font-bold text-sm">{user.name}</p>
                                                <p className="text-xs text-[#7a7a84] truncate">{user.email}</p>
                                            </div>
                                            <Link to="/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#F8F9FA]" data-testid="nav-profile-link"><User size={14} /> Profile</Link>
                                            {user.role === "admin" && <Link to="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#F8F9FA]" data-testid="nav-admin-link"><Shield size={14} /> Admin Panel</Link>}
                                            <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-[#E31837] hover:bg-[#F8F9FA]" data-testid="nav-logout"><LogOut size={14} /> Logout</button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="hidden md:inline-flex w-11 h-11 rounded-full border-2 border-[#1A1A1A] items-center justify-center text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition" data-testid="nav-login" aria-label="Login">
                                    <User size={16} />
                                </Link>
                            </>
                        )}

                        {/* Mega menu grid button */}
                        <div ref={megaRef} className="relative">
                            <button onClick={() => setMegaOpen(!megaOpen)} className="w-11 h-11 rounded-full bg-[#E31837] text-white flex items-center justify-center hover:bg-[#B81229] transition" data-testid="nav-mega-toggle" aria-label="Menu">
                                {megaOpen ? <X size={18} /> : <LayoutGrid size={16} />}
                            </button>
                            {megaOpen && (
                                <div className="absolute right-0 mt-2 w-[320px] bg-white border border-[#e5e7eb] rounded-md shadow-2xl py-3 z-50" data-testid="nav-mega-menu">
                                    <p className="px-5 text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold mb-1">Quick Shop</p>
                                    <Link to="/bikes?category=Motorcycle" onClick={() => setMegaOpen(false)} className="block px-5 py-2 text-sm font-bold uppercase tracking-wider hover:bg-[#F8F9FA] hover:text-[#E31837]">Motorcycles</Link>
                                    <Link to="/bikes?category=Scooty%20%26%20EV" onClick={() => setMegaOpen(false)} className="block px-5 py-2 text-sm font-bold uppercase tracking-wider hover:bg-[#F8F9FA] hover:text-[#E31837]">Scooters</Link>
                                    <Link to="/bikes?fuel_type=Electric" onClick={() => setMegaOpen(false)} className="block px-5 py-2 text-sm font-bold uppercase tracking-wider hover:bg-[#F8F9FA] hover:text-[#E31837]">Electric</Link>
                                    <div className="border-t border-[#e5e7eb] my-2" />
                                    <p className="px-5 text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold mb-1">Tools</p>
                                    <Link to="/emi" onClick={() => setMegaOpen(false)} className="block px-5 py-2 text-sm font-bold uppercase tracking-wider hover:bg-[#F8F9FA] hover:text-[#E31837]">EMI Calculator</Link>
                                    <Link to="/compare" onClick={() => setMegaOpen(false)} className="block px-5 py-2 text-sm font-bold uppercase tracking-wider hover:bg-[#F8F9FA] hover:text-[#E31837]">Compare Bikes</Link>
                                    <Link to="/dealers" onClick={() => setMegaOpen(false)} className="block px-5 py-2 text-sm font-bold uppercase tracking-wider hover:bg-[#F8F9FA] hover:text-[#E31837]">Branch Locator</Link>
                                    {!user && (
                                        <>
                                            <div className="border-t border-[#e5e7eb] my-2" />
                                            <div className="px-5 pt-1 flex flex-col gap-2">
                                                <Link to="/login" onClick={() => setMegaOpen(false)} className="px-3 py-2 border-2 border-[#1A1A1A] text-[#1A1A1A] text-center text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] hover:text-white">Login</Link>
                                                <Link to="/signup" onClick={() => setMegaOpen(false)} className="px-3 py-2 bg-[#E31837] text-white text-center text-xs font-bold uppercase tracking-wider hover:bg-[#B81229]">Sign Up</Link>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <button className="lg:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} data-testid="nav-mobile-toggle" aria-label="Toggle menu">
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            {mobileOpen && (
                <div className="lg:hidden border-b border-[#e5e7eb] bg-white" data-testid="nav-mobile-menu">
                    <div className="container-x py-4 flex flex-col gap-1">
                        {NAV_LINKS.map((lnk) => (
                            <Link key={lnk.label} to={lnk.to} onClick={() => setMobileOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider hover:text-[#E31837]">{lnk.label}</Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
