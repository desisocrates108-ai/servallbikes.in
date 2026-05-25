import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, User, LogOut, Shield } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const [bikesOpen, setBikesOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const closeAll = () => { setOpen(false); setBikesOpen(false); setUserOpen(false); };

    const handleLogout = () => {
        logout();
        closeAll();
        navigate("/");
    };

    const navLinkCls = ({ isActive }) =>
        `text-sm font-medium transition-colors ${isActive ? "text-[#ED1C24]" : "text-[#0f0f12] hover:text-[#ED1C24]"}`;

    return (
        <header className="glass sticky top-0 z-50" data-testid="site-navbar">
            <div className="container-x flex items-center justify-between h-16">
                <Link to="/" onClick={closeAll} className="flex items-center gap-2" data-testid="navbar-logo">
                    <div className="w-8 h-8 rounded-lg bg-[#ED1C24] flex items-center justify-center text-white font-display font-black text-lg">S</div>
                    <span className="font-display font-bold text-lg tracking-tight">SERVALL <span className="text-[#ED1C24]">BIKES</span></span>
                </Link>

                {/* Desktop nav */}
                <nav className="hidden lg:flex items-center gap-8">
                    <NavLink to="/" end className={navLinkCls} data-testid="nav-home">Home</NavLink>

                    <div className="relative"
                        onMouseEnter={() => setBikesOpen(true)}
                        onMouseLeave={() => setBikesOpen(false)}>
                        <button className="flex items-center gap-1 text-sm font-medium hover:text-[#ED1C24] transition-colors" data-testid="nav-bikes-trigger">
                            Bikes <ChevronDown size={14} />
                        </button>
                        {bikesOpen && (
                            <div className="absolute top-full -left-4 pt-2 w-[520px]" data-testid="nav-bikes-dropdown">
                                <div className="bg-white border border-[#e5e7eb] rounded-2xl shadow-xl p-6 grid grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-xs font-display font-bold text-[#ED1C24] tracking-wider uppercase mb-3">Scooty & EV</p>
                                        <Link to="/bikes?subcategory=110cc%20Scooty" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-110">110cc Scooty</Link>
                                        <Link to="/bikes?subcategory=125cc%20Sport%20Scooty" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-125sport">125cc Sport Scooty</Link>
                                        <Link to="/bikes?subcategory=Electric%20Scooter" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-electric">Electric Scooter</Link>
                                    </div>
                                    <div>
                                        <p className="text-xs font-display font-bold text-[#ED1C24] tracking-wider uppercase mb-3">Motorcycle</p>
                                        <Link to="/bikes?subcategory=125cc%2B" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-125">125cc+</Link>
                                        <Link to="/bikes?subcategory=150cc%2B" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-150">150cc+</Link>
                                        <Link to="/bikes?subcategory=200cc%2B" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-200">200cc+</Link>
                                        <Link to="/bikes?subcategory=350cc%20%26%20Above" className="block py-1.5 text-sm hover:text-[#ED1C24]" data-testid="nav-sub-350">350cc & Above</Link>
                                    </div>
                                    <div className="col-span-2 border-t border-[#e5e7eb] pt-3 flex items-center gap-5">
                                        <Link to="/bikes?is_featured=true" className="text-sm font-semibold hover:text-[#ED1C24]" data-testid="nav-featured">Featured Bikes</Link>
                                        <Link to="/bikes?is_upcoming=true" className="text-sm font-semibold hover:text-[#ED1C24]" data-testid="nav-upcoming">Upcoming Bikes</Link>
                                        <Link to="/compare" className="text-sm font-semibold hover:text-[#ED1C24]" data-testid="nav-compare">Compare</Link>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <NavLink to="/emi" className={navLinkCls} data-testid="nav-emi">EMI Calculator</NavLink>
                    <NavLink to="/dealers" className={navLinkCls} data-testid="nav-dealers">Branch Locator</NavLink>
                    <NavLink to="/news" className={navLinkCls} data-testid="nav-news">News & Blogs</NavLink>
                </nav>

                <div className="hidden lg:flex items-center gap-3">
                    {user ? (
                        <div className="relative">
                            <button onClick={() => setUserOpen(!userOpen)} className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-[#f3f4f6]" data-testid="nav-user-menu">
                                <div className="w-8 h-8 rounded-full bg-[#ED1C24] text-white flex items-center justify-center text-sm font-semibold">
                                    {user.name?.[0]?.toUpperCase() || "U"}
                                </div>
                                <ChevronDown size={14} />
                            </button>
                            {userOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#e5e7eb] rounded-xl shadow-xl py-2">
                                    <Link to="/profile" onClick={closeAll} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#f3f4f6]" data-testid="nav-profile-link">
                                        <User size={14} /> Profile
                                    </Link>
                                    {user.role === "admin" && (
                                        <Link to="/admin" onClick={closeAll} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#f3f4f6]" data-testid="nav-admin-link">
                                            <Shield size={14} /> Admin Panel
                                        </Link>
                                    )}
                                    <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-[#ED1C24] hover:bg-[#fef2f2]" data-testid="nav-logout">
                                        <LogOut size={14} /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-white btn-sm" data-testid="nav-login">Login</Link>
                            <Link to="/signup" className="btn btn-primary btn-sm" data-testid="nav-signup">Sign Up</Link>
                        </>
                    )}
                </div>

                {/* Mobile toggle */}
                <button className="lg:hidden p-2" onClick={() => setOpen(!open)} data-testid="nav-mobile-toggle" aria-label="Toggle menu">
                    {open ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Mobile menu */}
            {open && (
                <div className="lg:hidden border-t border-[#e5e7eb] bg-white" data-testid="nav-mobile-menu">
                    <div className="container-x py-4 flex flex-col gap-1">
                        <Link to="/" onClick={closeAll} className="py-2 text-sm font-medium">Home</Link>
                        <Link to="/bikes" onClick={closeAll} className="py-2 text-sm font-medium">Bikes</Link>
                        <Link to="/emi" onClick={closeAll} className="py-2 text-sm font-medium">EMI Calculator</Link>
                        <Link to="/dealers" onClick={closeAll} className="py-2 text-sm font-medium">Branch Locator</Link>
                        <Link to="/news" onClick={closeAll} className="py-2 text-sm font-medium">News & Blogs</Link>
                        <Link to="/compare" onClick={closeAll} className="py-2 text-sm font-medium">Compare</Link>
                        <div className="pt-2 mt-2 border-t border-[#e5e7eb] flex flex-col gap-2">
                            {user ? (
                                <>
                                    <Link to="/profile" onClick={closeAll} className="btn btn-white btn-sm">Profile</Link>
                                    {user.role === "admin" && <Link to="/admin" onClick={closeAll} className="btn btn-white btn-sm">Admin</Link>}
                                    <button onClick={handleLogout} className="btn btn-primary btn-sm">Logout</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={closeAll} className="btn btn-white btn-sm">Login</Link>
                                    <Link to="/signup" onClick={closeAll} className="btn btn-primary btn-sm">Sign Up</Link>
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
