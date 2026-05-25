import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import BikeCard from "@/components/site/BikeCard";
import { Heart, Inbox } from "lucide-react";

const ProfilePage = () => {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();
    const [tab, setTab] = useState("wishlist");
    const [wishlistBikes, setWishlistBikes] = useState([]);
    const [leads, setLeads] = useState([]);

    useEffect(() => { if (!loading && !user) navigate("/login"); }, [user, loading, navigate]);

    useEffect(() => {
        if (!user) return;
        const wl = user.wishlist || [];
        if (wl.length) {
            Promise.all(wl.map(id => api.get(`/bikes/${id}`).then(r => r.data).catch(() => null)))
                .then(list => setWishlistBikes(list.filter(Boolean)));
        } else {
            setWishlistBikes([]);
        }
        api.get("/leads/mine").then(r => setLeads(r.data || [])).catch(() => {});
    }, [user]);

    if (!user) return null;

    return (
        <section className="container-x py-10" data-testid="profile-page">
            <div className="bike-card p-6 mb-6 flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-[#ED1C24] text-white flex items-center justify-center font-display font-bold text-2xl">
                        {user.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-2xl">{user.name}</h1>
                        <p className="text-sm text-[#4a4a52]">{user.email}</p>
                    </div>
                </div>
                <button onClick={() => { logout(); navigate("/"); }} className="btn btn-white btn-sm" data-testid="profile-logout">Logout</button>
            </div>

            <div className="flex gap-2 mb-6">
                <button onClick={() => setTab("wishlist")} className={`pill ${tab === "wishlist" ? "active" : ""}`} data-testid="tab-wishlist">
                    <Heart size={14} /> Wishlist ({wishlistBikes.length})
                </button>
                <button onClick={() => setTab("inquiries")} className={`pill ${tab === "inquiries" ? "active" : ""}`} data-testid="tab-inquiries">
                    <Inbox size={14} /> Inquiries ({leads.length})
                </button>
            </div>

            {tab === "wishlist" && (
                wishlistBikes.length === 0 ? (
                    <div className="bike-card p-10 text-center">
                        <p className="text-[#4a4a52]">Your wishlist is empty.</p>
                        <Link to="/bikes" className="btn btn-primary mt-4">Browse Bikes</Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlistBikes.map(b => <BikeCard key={b.id} bike={b} wishlisted />)}
                    </div>
                )
            )}

            {tab === "inquiries" && (
                leads.length === 0 ? (
                    <div className="bike-card p-10 text-center text-[#4a4a52]">No inquiries yet.</div>
                ) : (
                    <div className="bike-card overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-[#fafafa]">
                                <tr className="text-left text-[#7a7a84] uppercase text-xs">
                                    <th className="py-3 px-4">Date</th>
                                    <th className="py-3 px-4">Intent</th>
                                    <th className="py-3 px-4">Bike</th>
                                    <th className="py-3 px-4">Phone</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads.map(l => (
                                    <tr key={l.id} className="border-t border-[#e5e7eb]">
                                        <td className="py-3 px-4">{new Date(l.created_at).toLocaleDateString("en-IN")}</td>
                                        <td className="py-3 px-4"><span className="chip chip-red text-[10px]">{l.intent}</span></td>
                                        <td className="py-3 px-4 font-medium">{l.bike_name || "—"}</td>
                                        <td className="py-3 px-4">{l.phone}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            )}
        </section>
    );
};

export default ProfilePage;
