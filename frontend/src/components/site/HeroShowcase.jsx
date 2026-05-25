import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, ChevronRight } from "lucide-react";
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
            // Fallback: load featured bikes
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
        return (
            <div className="bike-card aspect-[4/5] flex items-center justify-center text-[#7a7a84]">Loading showcase…</div>
        );
    }

    const bike = bikes[idx];
    const label = settings?.hero_showcase_label || "Featured Pick";

    return (
        <Link to={`/bikes/${bike.id}`} className="block group" data-testid="hero-showcase">
            <div className="relative bike-card aspect-[4/5] overflow-hidden">
                <span className="absolute top-4 left-4 z-10 chip chip-red px-3 py-1 text-[10px] font-bold">{label}</span>
                <div key={fadeKey} className="absolute inset-0 animate-fade-up">
                    <img src={bike.image} alt={bike.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="chip chip-brand text-[10px]">{bike.brand}</span>
                            <span className="text-white text-xs flex items-center gap-1">
                                <Star size={12} className="fill-white" /> {bike.rating?.toFixed(1)}
                            </span>
                        </div>
                        <h3 className="font-display font-bold text-2xl text-white leading-tight">{bike.name}</h3>
                        <div className="flex items-center justify-between mt-3">
                            <p className="font-display font-bold text-xl text-white">{formatPriceRange(bike.price_min, bike.price_max)}</p>
                            <span className="text-white flex items-center gap-1 text-sm">View <ChevronRight size={16} /></span>
                        </div>
                    </div>
                </div>
                {/* dots */}
                <div className="absolute bottom-3 right-3 z-20 flex gap-1.5">
                    {bikes.map((_, i) => (
                        <span key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === idx ? "bg-white w-4" : "bg-white/50"}`} />
                    ))}
                </div>
            </div>
        </Link>
    );
};

export default HeroShowcase;
