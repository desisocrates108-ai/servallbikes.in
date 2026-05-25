import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, TrendingUp } from "lucide-react";
import api, { formatPriceRange } from "@/lib/api";
import { useSettings } from "@/contexts/SettingsContext";

const HeroShowcase = () => {
    const { settings } = useSettings();
    const [bikes, setBikes] = useState([]);
    const [idx, setIdx] = useState(0);
    const [fadeKey, setFadeKey] = useState(0);

    useEffect(() => {
        const ids = settings?.hero_showcase_bike_ids || [];
        if (ids.length === 0) {
            api.get("/bikes?is_featured=true&limit=6").then((r) => setBikes(r.data.items || []));
            return;
        }
        Promise.all(ids.map((id) => api.get(`/bikes/${id}`).then((r) => r.data).catch(() => null)))
            .then((list) => setBikes(list.filter(Boolean)));
    }, [settings]);

    useEffect(() => {
        if (bikes.length < 2) return;
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (mq.matches) return;
        const t = setInterval(() => {
            setIdx((i) => (i + 1) % bikes.length);
            setFadeKey((k) => k + 1);
        }, 3500);
        return () => clearInterval(t);
    }, [bikes]);

    if (bikes.length === 0) {
        return <div className="bike-card aspect-[4/5] flex items-center justify-center text-[#7a7a84]">Loading showcase…</div>;
    }

    const bike = bikes[idx];

    return (
        <Link to={`/bikes/${bike.id}`} className="block group relative" data-testid="hero-showcase">
            <div className="relative bg-white rounded-[20px] border border-[#e5e7eb] shadow-[0_20px_60px_-20px_rgba(15,15,18,0.18)] overflow-hidden transition-all duration-300 hover:shadow-[0_24px_70px_-15px_rgba(237,28,36,0.22)]">
                {/* Trending badge */}
                <div className="absolute top-4 left-4 z-10">
                    <span className="badge-trending">
                        <TrendingUp size={11} /> Trending
                    </span>
                </div>

                {/* Image */}
                <div key={fadeKey} className="relative h-[360px] md:h-[400px] bg-gradient-to-br from-[#fafafa] via-white to-[#fff5f5] overflow-hidden animate-fade-up">
                    <img src={bike.image} alt={bike.name} className="absolute inset-0 w-full h-full object-cover" />
                </div>

                {/* Dots */}
                <div className="flex items-center justify-center gap-1.5 py-4">
                    {bikes.map((_, i) => (
                        <span key={i} className={`h-1.5 rounded-full transition-all ${i === idx ? "w-6 bg-[#ED1C24]" : "w-1.5 bg-[#e5e7eb]"}`} />
                    ))}
                </div>

                {/* Info */}
                <div className="px-5 pb-5">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] text-[#ED1C24] font-bold uppercase tracking-[0.14em]">{bike.brand}</p>
                            <h3 className="font-heading font-bold text-xl text-[#0f0f12] mt-1 leading-tight">{bike.name}</h3>
                        </div>
                        <div className="flex items-center gap-1 text-[#0f0f12]">
                            <Star size={14} className="fill-[#F59E0B] text-[#F59E0B]" />
                            <span className="text-sm font-bold font-heading">{bike.rating?.toFixed(1)}</span>
                        </div>
                    </div>
                    <p className="font-heading font-bold text-lg text-[#ED1C24] mt-2">{formatPriceRange(bike.price_min, bike.price_max)}</p>
                </div>
            </div>
        </Link>
    );
};

export default HeroShowcase;
