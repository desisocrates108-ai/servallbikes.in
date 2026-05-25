import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Heart, Star, Zap, Fuel, GitCompareArrows, Bike, Bell, IndianRupee, Wallet, ShieldCheck, Bluetooth, Gauge, Battery, MapPin } from "lucide-react";
import api, { formatPriceRange, formatPrice, ytEmbed } from "@/lib/api";
import BikeCard from "@/components/site/BikeCard";
import LeadModal from "@/components/site/LeadModal";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const SpecRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-center gap-3 py-3 border-b border-[#e5e7eb]" data-testid={`spec-${label.replace(/\s/g, '').toLowerCase()}`}>
        <div className="w-9 h-9 rounded-lg bg-[#fff5f5] flex items-center justify-center text-[#ED1C24]"><Icon size={16} /></div>
        <div>
            <p className="text-xs text-[#7a7a84]">{label}</p>
            <p className="font-display font-semibold text-sm">{value}</p>
        </div>
    </div>
);

const BikeDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, refresh } = useAuth();
    const [bike, setBike] = useState(null);
    const [similar, setSimilar] = useState([]);
    const [mainImg, setMainImg] = useState("");
    const [color, setColor] = useState(0);

    const [leadOpen, setLeadOpen] = useState(false);
    const [leadIntent, setLeadIntent] = useState("test_ride");

    // EMI inline
    const [emiTenure, setEmiTenure] = useState(24);
    const [interest] = useState(14);

    useEffect(() => {
        api.get(`/bikes/${id}`).then(r => {
            setBike(r.data);
            setMainImg(r.data.image);
        });
        api.get(`/bikes/${id}/similar`).then(r => setSimilar(r.data || []));
    }, [id]);

    const wishlisted = user?.wishlist?.includes(id);

    const toggleWishlist = async () => {
        if (!user) { toast.error("Please login to save"); navigate("/login"); return; }
        await api.post(`/wishlist/${id}`);
        await refresh();
        toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
    };

    const emi = useMemo(() => {
        if (!bike) return null;
        const price = bike.price_min;
        const down = Math.round(price * 0.15);
        const loan = price - down;
        const r = interest / 12 / 100;
        const n = emiTenure;
        const m = (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = m * n;
        return { down, loan, monthly: Math.round(m), total: Math.round(total), interestAmt: Math.round(total - loan) };
    }, [bike, emiTenure, interest]);

    const openLead = (intent) => { setLeadIntent(intent); setLeadOpen(true); };

    if (!bike) return <div className="container-x py-20 text-center text-[#7a7a84]">Loading…</div>;

    const isElectric = bike.fuel_type === "Electric";

    return (
        <section className="container-x py-10" data-testid="bike-detail-page">
            <div className="text-sm text-[#7a7a84] mb-5">
                <Link to="/" className="hover:text-[#ED1C24]">Home</Link> /{" "}
                <Link to="/bikes" className="hover:text-[#ED1C24]">Bikes</Link> /{" "}
                <span className="text-[#0f0f12]">{bike.name}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Gallery */}
                <div>
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#f3f4f6]" data-testid="bike-main-image">
                        <img src={mainImg} alt={bike.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex gap-3 mt-3 flex-wrap">
                        {(bike.images || []).map((img, i) => (
                            <button key={i} onClick={() => setMainImg(img)}
                                className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${mainImg === img ? "border-[#ED1C24]" : "border-transparent"}`}>
                                <img src={img} alt={`view ${i}`} className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info */}
                <div>
                    <span className="chip chip-brand">{bike.brand}</span>
                    <h1 className="font-display font-bold text-3xl md:text-4xl mt-3" data-testid="bike-name">{bike.name}</h1>
                    <div className="flex items-center gap-3 mt-3 text-sm text-[#4a4a52]">
                        <span className="flex items-center gap-1"><Star size={14} className="fill-[#ED1C24] text-[#ED1C24]" /> {bike.rating?.toFixed(1)}</span>
                        <span>•</span>
                        <span className="chip chip-red text-[10px]">{isElectric ? "Electric" : "Petrol"}</span>
                        <span>•</span>
                        <span>{bike.subcategory}</span>
                    </div>
                    <div className="mt-5">
                        <p className="text-xs text-[#7a7a84]">Ex-showroom price</p>
                        <p className="font-display font-bold text-3xl text-[#ED1C24]" data-testid="bike-price">{formatPriceRange(bike.price_min, bike.price_max)}</p>
                    </div>

                    {/* Colors */}
                    {bike.colors?.length > 0 && (
                        <div className="mt-5">
                            <p className="label">Colors ({bike.colors.length})</p>
                            <div className="flex gap-2 flex-wrap">
                                {bike.colors.map((c, i) => (
                                    <button key={i} onClick={() => setColor(i)}
                                        className={`px-3 py-1.5 rounded-full text-xs border-2 ${color === i ? "border-[#ED1C24] text-[#ED1C24]" : "border-[#e5e7eb] text-[#4a4a52]"}`}>
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="mt-6 grid grid-cols-2 gap-2">
                        <button onClick={toggleWishlist} className={`btn btn-sm justify-center ${wishlisted ? "btn-primary" : "btn-white"}`} data-testid="detail-wishlist">
                            <Heart size={14} fill={wishlisted ? "currentColor" : "none"} /> {wishlisted ? "Saved" : "Wishlist"}
                        </button>
                        <Link to={`/compare?ids=${bike.id}`} className="btn btn-white btn-sm justify-center" data-testid="detail-compare">
                            <GitCompareArrows size={14} /> Compare
                        </Link>
                        <button onClick={() => openLead("test_ride")} className="btn btn-primary btn-sm justify-center col-span-2" data-testid="detail-test-ride">
                            <Bike size={14} /> Book Test Ride
                        </button>
                        <button onClick={() => openLead("whatsapp_inquiry")} className="btn btn-ghost btn-sm justify-center" data-testid="detail-best-deal">
                            <Wallet size={14} /> Get Best Deal
                        </button>
                        <button onClick={() => openLead("price_drop")} className="btn btn-ghost btn-sm justify-center" data-testid="detail-price-alert">
                            <Bell size={14} /> Price Alert
                        </button>
                    </div>
                </div>
            </div>

            {/* Specs */}
            <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bike-card p-6">
                    <h2 className="font-display font-bold text-xl mb-4">Key Specifications</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                        {!isElectric && <SpecRow icon={Bike} label="Engine" value={`${bike.engine_cc} cc`} />}
                        {isElectric && <SpecRow icon={Battery} label="Battery" value={`${bike.battery_kwh} kWh`} />}
                        <SpecRow icon={Gauge} label="Power" value={`${bike.power_bhp} bhp`} />
                        <SpecRow icon={Zap} label="Torque" value={`${bike.torque_nm} Nm`} />
                        <SpecRow icon={Gauge} label="Top Speed" value={`${bike.top_speed} km/h`} />
                        {!isElectric && <SpecRow icon={Fuel} label="Mileage" value={`${bike.mileage} kmpl`} />}
                        {isElectric && <SpecRow icon={MapPin} label="Range" value={`${bike.range_km} km`} />}
                        <SpecRow icon={Bike} label="Weight" value={`${bike.weight} kg`} />
                        <SpecRow icon={ShieldCheck} label="ABS" value={bike.abs ? "Yes" : "No"} />
                        <SpecRow icon={Bluetooth} label="Bluetooth" value={bike.bluetooth ? "Yes" : "No"} />
                    </div>

                    <div className="mt-6">
                        <h3 className="font-display font-bold text-lg mb-2">About this bike</h3>
                        <p className="text-[#4a4a52] leading-relaxed text-sm">{bike.description}</p>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-display font-bold text-sm text-[#10B981] uppercase tracking-wider mb-2">Pros</h4>
                            <ul className="space-y-1 text-sm text-[#4a4a52]">
                                {(bike.pros || []).map((p, i) => <li key={i}>• {p}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-display font-bold text-sm text-[#ED1C24] uppercase tracking-wider mb-2">Cons</h4>
                            <ul className="space-y-1 text-sm text-[#4a4a52]">
                                {(bike.cons || []).map((p, i) => <li key={i}>• {p}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* EMI mini */}
                <div className="bike-card p-6 h-fit" data-testid="emi-mini">
                    <div className="flex items-center gap-2 mb-3">
                        <IndianRupee size={18} className="text-[#ED1C24]" />
                        <h3 className="font-display font-bold text-lg">EMI Calculator</h3>
                    </div>
                    <div className="text-xs text-[#7a7a84]">Bike price</div>
                    <div className="font-display font-bold text-xl">{formatPrice(bike.price_min)}</div>
                    <div className="mt-3 text-xs text-[#7a7a84]">Down payment (15%)</div>
                    <div className="font-display font-semibold">{formatPrice(emi?.down || 0)}</div>
                    <div className="mt-3 text-xs text-[#7a7a84]">Tenure</div>
                    <select value={emiTenure} onChange={(e) => setEmiTenure(parseInt(e.target.value))} className="input mt-1" data-testid="emi-mini-tenure">
                        {[18, 24, 30, 36].map(t => <option key={t} value={t}>{t} months</option>)}
                    </select>
                    <div className="mt-4 p-4 rounded-xl bg-[#fff5f5]">
                        <p className="text-xs text-[#7a7a84]">Monthly EMI @ 14% p.a.</p>
                        <p className="font-display font-black text-2xl text-[#ED1C24]" data-testid="emi-mini-amount">₹{emi?.monthly?.toLocaleString("en-IN")}</p>
                    </div>
                    <Link to={`/emi?price=${bike.price_min}`} className="btn btn-white btn-sm w-full justify-center mt-3" data-testid="emi-mini-full">Open Full Calculator</Link>
                </div>
            </div>

            {/* YouTube */}
            {bike.youtube_url && ytEmbed(bike.youtube_url) && (
                <div className="mt-12" data-testid="bike-video">
                    <h2 className="font-display font-bold text-2xl mb-4">Watch the Review</h2>
                    <div className="aspect-video rounded-2xl overflow-hidden bike-card">
                        <iframe className="w-full h-full" src={ytEmbed(bike.youtube_url)} title="Bike review" allow="encrypted-media" allowFullScreen />
                    </div>
                </div>
            )}

            {/* Similar */}
            {similar.length > 0 && (
                <div className="mt-12">
                    <h2 className="font-display font-bold text-2xl mb-4">Similar Bikes</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {similar.slice(0, 3).map(b => <BikeCard key={b.id} bike={b} />)}
                    </div>
                </div>
            )}

            <LeadModal open={leadOpen} onOpenChange={setLeadOpen} intent={leadIntent} bike={bike} />
        </section>
    );
};

export default BikeDetailPage;
