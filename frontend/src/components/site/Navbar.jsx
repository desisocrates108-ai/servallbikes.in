import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, User, LogOut, Shield, Search, Heart, MapPin, Bike } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const TopTicker = () => (
    <div className="bg-[#0f0f12] text-white text-[11px] tracking-[0.08em] uppercase font-medium" data-testid="top-ticker">
        <div className="container-x flex items-center justify-between h-8 overflow-hidden">
            <div className="hidden sm:flex items-center gap-3 opacity-90">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ED1C24] animate-pulse" />
                <span>India's Most Trusted Bike Discovery Platform · 45+ Models · 20+ Brands · 120+ Branches</span>
            </div>
            <div className="flex sm:hidden text-[10px] opacity-80">India's Smartest Bike Finder</div>
            <div className="flex items-center gap-4 text-[10px] opacity-70">
                <span>EN</span>
                <span className="opacity-40">|</span>
                <Link to="/news" className="hover:opacity-100">News</Link>
                <span className="opacity-40">|</span>
                <Link to="/dealers" className="hover:opacity-100">Showrooms</Link>
            </div>
        </div>
    </div>
);

const SubNav = () => {
    const [openKey, setOpenKey] = useState(null);
    const containerRef = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpenKey(null);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // Close on Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === "Escape") setOpenKey(null); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, []);

    const items = [
        {
            key: "bikes", label: "Bikes",
            cols: [
                { title: "By Engine Size", links: [
                    { l: "125cc+ Commuter", to: "/bikes?subcategory=125cc%2B" },
                    { l: "150cc+ Street", to: "/bikes?subcategory=150cc%2B" },
                    { l: "200cc+ Sport", to: "/bikes?subcategory=200cc%2B" },
                    { l: "350cc & Above Cruiser", to: "/bikes?subcategory=350cc%20%26%20Above" },
                ]},
                { title: "Popular Brands", links: [
                    { l: "Royal Enfield", to: "/bikes?brand=Royal%20Enfield" },
                    { l: "KTM", to: "/bikes?brand=KTM" },
                    { l: "Bajaj", to: "/bikes?brand=Bajaj" },
                    { l: "Yamaha", to: "/bikes?brand=Yamaha" },
                    { l: "Honda", to: "/bikes?brand=Honda" },
                ]},
                { title: "Quick Links", links: [
                    { l: "All Motorcycles", to: "/bikes?category=Motorcycle" },
                    { l: "Featured Bikes", to: "/bikes?is_featured=true" },
                    { l: "Upcoming Bikes", to: "/bikes?is_upcoming=true" },
                    { l: "Best Mileage", to: "/bikes?sort=rating" },
                ]},
            ],
        },
        {
            key: "scooters", label: "Scooters",
            cols: [
                { title: "By Type", links: [
                    { l: "110cc Family Scooty", to: "/bikes?subcategory=110cc%20Scooty" },
                    { l: "125cc Sport Scooty", to: "/bikes?subcategory=125cc%20Sport%20Scooty" },
                    { l: "Electric Scooter", to: "/bikes?subcategory=Electric%20Scooter" },
                ]},
                { title: "Popular Brands", links: [
                    { l: "Honda", to: "/bikes?category=Scooty%20%26%20EV&brand=Honda" },
                    { l: "TVS", to: "/bikes?category=Scooty%20%26%20EV&brand=TVS" },
                    { l: "Suzuki", to: "/bikes?category=Scooty%20%26%20EV&brand=Suzuki" },
                    { l: "Yamaha", to: "/bikes?category=Scooty%20%26%20EV&brand=Yamaha" },
                ]},
                { title: "Quick Links", links: [
                    { l: "All Scooters", to: "/bikes?category=Scooty%20%26%20EV" },
                    { l: "Best Mileage Scooters", to: "/bikes?category=Scooty%20%26%20EV&sort=rating" },
                    { l: "Under ₹1L", to: "/bikes?category=Scooty%20%26%20EV&price_max=100000" },
                ]},
            ],
        },
        {
            key: "electric", label: "Electric",
            cols: [
                { title: "By Type", links: [
                    { l: "All Electric", to: "/bikes?fuel_type=Electric" },
                    { l: "Electric Scooters", to: "/bikes?subcategory=Electric%20Scooter" },
                    { l: "Upcoming EVs", to: "/bikes?fuel_type=Electric&is_upcoming=true" },
                ]},
                { title: "EV Brands", links: [
                    { l: "Ola Electric", to: "/bikes?brand=Ola%20Electric" },
                    { l: "Ather", to: "/bikes?brand=Ather" },
                    { l: "Ultraviolette", to: "/bikes?brand=Ultraviolette" },
                    { l: "TVS Electric", to: "/bikes?fuel_type=Electric&brand=TVS" },
                    { l: "Bajaj Chetak", to: "/bikes?fuel_type=Electric&brand=Bajaj" },
                ]},
                { title: "By Range", links: [
                    { l: "Best Range (150+ km)", to: "/bikes?fuel_type=Electric&sort=rating" },
                    { l: "Budget EVs (Under ₹1.5L)", to: "/bikes?fuel_type=Electric&price_max=150000" },
                    { l: "Premium EVs", to: "/bikes?fuel_type=Electric&price_min=150000" },
                ]},
            ],
        },
        { key: "compare", label: "Compare", to: "/compare" },
        {
            key: "news", label: "News",
            cols: [
                { title: "Categories", links: [
                    { l: "Latest Stories", to: "/news" },
                    { l: "New Launches", to: "/news?category=Launches" },
                    { l: "Bike Reviews", to: "/news?category=Reviews" },
                    { l: "EV Trends", to: "/news?category=EV" },
                    { l: "Riding Tips", to: "/news?category=Tips" },
                    { l: "Industry News", to: "/news?category=News" },
                ]},
                { title: "Featured", links: [
                    { l: "Editor's Picks", to: "/news" },
                    { l: "Comparison Stories", to: "/news?category=Reviews" },
                    { l: "Maintenance Guides", to: "/news?category=Tips" },
                ]},
            ],
        },
        {
            key: "tools", label: "Tools",
            cols: [
                { title: "Buyer Tools", links: [
                    { l: "EMI Calculator", to: "/emi" },
                    { l: "Compare Bikes (up to 3)", to: "/compare" },
                    { l: "Branch Locator", to: "/dealers" },
                ]},
                { title: "Help Me Decide", links: [
                    { l: "Bikes Under ₹1L", to: "/bikes?price_max=100000" },
                    { l: "Best Value (Under ₹2L)", to: "/bikes?price_max=200000&sort=rating" },
                    { l: "Premium Picks", to: "/bikes?price_min=300000" },
                    { l: "Trending Now", to: "/bikes?sort=popularity" },
                ]},
            ],
        },
    ];

    return (
        <div ref={containerRef} className="border-t border-b border-[#e5e7eb] bg-white" data-testid="subnav">
            <div className="container-x flex items-center justify-between h-11">
                <nav className="flex items-center gap-1 lg:gap-2">
                    {items.map(it => (
                        <div key={it.key} className="relative">
                            {it.to ? (
                                <NavLink to={it.to}
                                    onClick={() => setOpenKey(null)}
                                    className={({ isActive }) => `flex items-center gap-1 px-3 lg:px-4 h-11 text-[13px] font-heading font-semibold whitespace-nowrap transition-colors ${isActive ? "text-[#ED1C24]" : "text-[#0f0f12] hover:text-[#ED1C24]"}`}
                                    data-testid={`subnav-${it.key}`}>
                                    {it.label}
                                </NavLink>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setOpenKey(openKey === it.key ? null : it.key)}
                                    aria-expanded={openKey === it.key}
                                    className={`flex items-center gap-1 px-3 lg:px-4 h-11 text-[13px] font-heading font-semibold whitespace-nowrap transition-colors ${openKey === it.key ? "text-[#ED1C24]" : "text-[#0f0f12] hover:text-[#ED1C24]"}`}
                                    data-testid={`subnav-${it.key}`}>
                                    {it.label}
                                    <ChevronDown size={12} className={`transition-transform ${openKey === it.key ? "rotate-180" : ""}`} />
                                </button>
                            )}

                            {openKey === it.key && it.cols && (
                                <div className={`absolute top-full left-0 mt-1 bg-white border border-[#e5e7eb] rounded-2xl shadow-2xl p-5 grid gap-5 z-[70] ${it.cols.length >= 3 ? "min-w-[560px] grid-cols-3" : "min-w-[360px] grid-cols-2"}`}
                                    data-testid={`subnav-dropdown-${it.key}`}>
                                    {it.cols.map((col, idx) => (
                                        <div key={idx}>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#ED1C24] mb-2">{col.title}</p>
                                            {col.links.map(lnk => (
                                                <Link
                                                    key={lnk.l}
                                                    to={lnk.to}
                                                    onClick={() => setOpenKey(null)}
                                                    className="block py-1.5 text-sm font-heading font-medium text-[#0f0f12] hover:text-[#ED1C24]"
                                                    data-testid={`subnav-link-${lnk.l.replace(/[^a-z0-9]/gi, '').toLowerCase()}`}>
                                                    {lnk.l}
                                                </Link>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </nav>

                <div className="hidden md:flex items-center gap-2 text-xs text-[#4a4a52] whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                    Live in <strong className="text-[#0f0f12]">India</strong>
                </div>
            </div>
        </div>
    );
};

const Navbar = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const [searchQ, setSearchQ] = useState("");
    const userMenuRef = useRef(null);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Close user dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setUserOpen(false);
            }
        };
        if (userOpen) document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [userOpen]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!searchQ.trim()) return;
        navigate(`/bikes?q=${encodeURIComponent(searchQ.trim())}`);
        setSearchQ("");
    };

    const handleLogout = () => {
        logout();
        setUserOpen(false);
        navigate("/");
    };

    return (
        <header className="sticky top-0 z-[100] bg-white" data-testid="site-navbar">
            <TopTicker />

            {/* Main row */}
            <div className="border-b border-[#e5e7eb] glass">
                <div className="container-x flex items-center gap-4 h-[72px]">
                    <Link to="/" className="flex items-center gap-2 flex-shrink-0" data-testid="navbar-logo">
                        <div className="w-10 h-10 rounded-xl bg-[#ED1C24] flex items-center justify-center text-white">
                            <Bike size={20} />
                        </div>
                        <div className="hidden sm:block">
                            <p className="font-display text-[22px] leading-none tracking-wider">SERVALL BIKES</p>
                            <p className="text-[9px] text-[#ED1C24] font-bold uppercase tracking-[0.2em] mt-0.5">Bike & Scooter Discovery</p>
                        </div>
                    </Link>

                    <form onSubmit={handleSearch} className="flex-1 max-w-2xl hidden md:block" data-testid="navbar-search-form">
                        <div className="relative">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a7a84]" />
                            <input
                                type="text"
                                value={searchQ}
                                onChange={(e) => setSearchQ(e.target.value)}
                                placeholder="Search Bikes or Brands…"
                                className="w-full pl-11 pr-4 py-3 bg-[#f3f4f6] border border-[#e5e7eb] rounded-full text-sm focus:outline-none focus:bg-white focus:border-[#ED1C24] transition-colors"
                                data-testid="navbar-search"
                            />
                        </div>
                    </form>

                    <div className="flex items-center gap-2 ml-auto">
                        <button className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full hover:bg-[#f3f4f6] text-sm font-heading font-semibold" data-testid="navbar-location">
                            <MapPin size={14} className="text-[#ED1C24]" />
                            India
                            <ChevronDown size={12} className="text-[#7a7a84]" />
                        </button>

                        {user && (
                            <Link to="/profile" className="hidden md:flex w-10 h-10 rounded-full items-center justify-center hover:bg-[#fff5f5] hover:text-[#ED1C24]" data-testid="navbar-wishlist" aria-label="Wishlist">
                                <Heart size={16} />
                            </Link>
                        )}

                        {user ? (
                            <>
                                {user.role === "admin" && (
                                    <Link to="/admin" className="btn btn-brand-outline btn-sm hidden md:inline-flex" data-testid="navbar-admin-btn">
                                        <Shield size={14} /> Admin
                                    </Link>
                                )}
                                <div ref={userMenuRef} className="relative">
                                    <button onClick={() => setUserOpen(!userOpen)} className="w-10 h-10 rounded-full bg-[#ED1C24] text-white font-bold flex items-center justify-center text-sm hover:bg-[#C0151B] transition-colors" data-testid="navbar-user-menu">
                                        {user.name?.[0]?.toUpperCase() || "U"}
                                    </button>
                                    {userOpen && (
                                        <div className="absolute right-0 mt-2 w-52 bg-white border border-[#e5e7eb] rounded-xl shadow-2xl py-2 z-50">
                                            <div className="px-4 py-2 border-b border-[#e5e7eb]">
                                                <p className="font-heading font-bold text-sm">{user.name}</p>
                                                <p className="text-xs text-[#7a7a84] truncate">{user.email}</p>
                                            </div>
                                            <Link to="/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#fff5f5]" data-testid="nav-profile-link">
                                                <User size={14} /> Profile
                                            </Link>
                                            {user.role === "admin" && (
                                                <Link to="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#fff5f5]" data-testid="nav-admin-link">
                                                    <Shield size={14} /> Admin Panel
                                                </Link>
                                            )}
                                            <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-[#ED1C24] hover:bg-[#fff5f5]" data-testid="nav-logout">
                                                <LogOut size={14} /> Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <button onClick={handleLogout} className="hidden md:flex w-10 h-10 rounded-full items-center justify-center text-[#7a7a84] hover:bg-[#fff5f5] hover:text-[#ED1C24]" data-testid="navbar-logout-icon" aria-label="Logout">
                                    <LogOut size={16} />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-white btn-sm hidden md:inline-flex" data-testid="nav-login">Login</Link>
                                <Link to="/signup" className="btn btn-primary btn-sm" data-testid="nav-signup">Sign Up</Link>
                            </>
                        )}

                        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} data-testid="nav-mobile-toggle" aria-label="Toggle menu">
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            <div className="hidden md:block">
                <SubNav />
            </div>

            {mobileOpen && (
                <div className="md:hidden border-b border-[#e5e7eb] bg-white" data-testid="nav-mobile-menu">
                    <div className="container-x py-4 flex flex-col gap-1">
                        <form onSubmit={handleSearch} className="relative mb-3">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7a7a84]" />
                            <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Search…" className="w-full pl-9 pr-3 py-2 bg-[#f3f4f6] rounded-full text-sm" />
                        </form>
                        <Link to="/bikes?category=Motorcycle" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">Bikes</Link>
                        <Link to="/bikes?category=Scooty%20%26%20EV" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">Scooters</Link>
                        <Link to="/bikes?fuel_type=Electric" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">Electric</Link>
                        <Link to="/compare" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">Compare</Link>
                        <Link to="/news" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">News</Link>
                        <Link to="/emi" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">EMI Calculator</Link>
                        <Link to="/dealers" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-heading font-semibold">Branch Locator</Link>
                        <div className="pt-2 mt-2 border-t border-[#e5e7eb] flex flex-col gap-2">
                            {user ? (
                                <>
                                    <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn btn-white btn-sm">Profile</Link>
                                    {user.role === "admin" && <Link to="/admin" onClick={() => setMobileOpen(false)} className="btn btn-brand-outline btn-sm">Admin</Link>}
                                    <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="btn btn-primary btn-sm">Logout</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-white btn-sm">Login</Link>
                                    <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm">Sign Up</Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
