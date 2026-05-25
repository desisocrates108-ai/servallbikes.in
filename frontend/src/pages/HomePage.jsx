import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bike, Zap, ShieldCheck, Sparkles, Bell, Star, TrendingUp } from "lucide-react";
import api, { formatPriceRange } from "@/lib/api";
import { useSettings } from "@/contexts/SettingsContext";
import HeroShowcase from "@/components/site/HeroShowcase";
import DecisionPanel from "@/components/site/DecisionPanel";
import BikeCard from "@/components/site/BikeCard";
import VideoSection from "@/components/site/VideoSection";
import LeadModal from "@/components/site/LeadModal";

const CAT_GROUPS = [
    {
        title: "Scooty & EV",
        groupKey: "Scooty & EV",
        items: [
            { name: "110cc Scooty", sub: "110cc Scooty", icon: Bike, hint: "City favourite" },
            { name: "125cc Sport Scooty", sub: "125cc Sport Scooty", icon: Sparkles, hint: "Pep & style" },
            { name: "Electric Scooter", sub: "Electric Scooter", icon: Zap, hint: "Future ready" },
        ],
    },
    {
        title: "Motorcycle",
        groupKey: "Motorcycle",
        items: [
            { name: "125cc+", sub: "125cc+", icon: Bike, hint: "Daily rider" },
            { name: "150cc+", sub: "150cc+", icon: Bike, hint: "Balanced" },
            { name: "200cc+", sub: "200cc+", icon: TrendingUp, hint: "Sport-tuned" },
            { name: "350cc & Above", sub: "350cc & Above", icon: ShieldCheck, hint: "Big & bold" },
        ],
    },
];

const HomePage = () => {
    const { settings } = useSettings();
    const [meta, setMeta] = useState(null);
    const [featured, setFeatured] = useState([]);
    const [upcoming, setUpcoming] = useState([]);
    const [news, setNews] = useState([]);
    const [notifyOpen, setNotifyOpen] = useState(false);
    const [notifyBike, setNotifyBike] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        api.get("/bikes/meta").then(r => setMeta(r.data));
        api.get("/bikes?is_featured=true&limit=10").then(r => setFeatured(r.data.items || []));
        api.get("/bikes?is_upcoming=true&limit=6").then(r => setUpcoming(r.data.items || []));
        api.get("/news?limit=3").then(r => setNews(r.data || []));
    }, []);

    const s = settings || {};
    const subCounts = meta?.subcategories || {};

    const handleNotify = (bike) => {
        setNotifyBike(bike);
        setNotifyOpen(true);
    };

    return (
        <>
            {/* HERO */}
            <section className="relative hero-glow">
                <div className="container-x relative z-10 pt-12 md:pt-16 pb-16 md:pb-24 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-12 items-start">
                    {/* Left */}
                    <div data-testid="hero-left" className="pt-2">
                        <span className="eyebrow" data-testid="hero-eyebrow">{s.hero_eyebrow || "India's Smartest Bike Finder"}</span>

                        <h1 className="hero-headline mt-6 text-[#0f0f12]">
                            <span className="block" data-testid="hero-title-1">
                                Find the <span className="text-[#ED1C24]">Perfect</span>
                            </span>
                            <span className="block text-[#ED1C24]" data-testid="hero-title-2">Bike</span>
                            <span className="block">for Your Needs</span>
                        </h1>

                        <p className="mt-6 text-base md:text-lg text-[#4a4a52] max-w-xl leading-relaxed">
                            {s.hero_subtitle || "Compare price, mileage, EMI and choose the right bike in seconds."}
                        </p>

                        <div className="mt-5 inline-flex items-center gap-2 text-sm text-[#4a4a52]">
                            <ShieldCheck size={16} className="text-[#10B981]" />
                            <span>Trusted by <strong className="text-[#0f0f12]">thousands of riders</strong> across India</span>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <button onClick={() => document.getElementById("decision-anchor")?.scrollIntoView({ behavior: "smooth" })} className="btn btn-primary" data-testid="hero-cta-primary">
                                {s.hero_cta_primary || "Find Best Bike for Me"} <ArrowRight size={16} />
                            </button>
                            <button onClick={() => navigate("/bikes")} className="btn btn-white" data-testid="hero-cta-secondary">
                                {s.hero_cta_secondary || "Explore All Bikes"}
                            </button>
                        </div>

                        {/* Popular Brands */}
                        <div className="mt-10">
                            <p className="section-eyebrow mb-4">Popular Brands</p>
                            <div className="flex flex-wrap gap-2">
                                {(meta?.brands ? Object.entries(meta.brands).sort((a, b) => b[1] - a[1]).slice(0, 8) : []).map(([name, count]) => (
                                    <Link key={name} to={`/bikes?brand=${encodeURIComponent(name)}`}
                                        className="px-4 py-2 rounded-full border border-[#e5e7eb] bg-white text-sm font-heading font-semibold text-[#0f0f12] hover:border-[#ED1C24] hover:text-[#ED1C24] transition-colors"
                                        data-testid={`hero-brand-${name.replace(/\s/g, '')}`}>
                                        {name} <span className="text-[10px] text-[#7a7a84] ml-1">({count})</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right */}
                    <div className="flex flex-col gap-5">
                        <HeroShowcase />
                        <div id="decision-anchor">
                            <DecisionPanel ctaLabel={s.hero_cta_primary || "Find Best Bike for Me"} />
                        </div>
                    </div>
                </div>
            </section>

            {/* DISCOVER CATEGORIES */}
            <section className="section-pad" data-testid="categories-section">
                <div className="container-x">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <p className="section-eyebrow">Discover</p>
                            <h2 className="font-display text-4xl md:text-5xl mt-3 tracking-wider">Discover by Category</h2>
                            <p className="text-[#4a4a52] mt-2">Pick a segment and we'll show you the best in class.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {CAT_GROUPS.map(g => (
                            <div key={g.title} className="bike-card p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="font-heading font-bold text-xl">{g.title}</h3>
                                    <span className="chip">{meta?.categories?.[g.groupKey] || 0} models</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {g.items.map(it => {
                                        const Icon = it.icon;
                                        const count = subCounts[it.sub] || 0;
                                        return (
                                            <Link key={it.sub} to={`/bikes?subcategory=${encodeURIComponent(it.sub)}`}
                                                className="group p-4 rounded-xl border border-[#e5e7eb] hover:border-[#ED1C24] hover:bg-[#fff5f5] transition-colors"
                                                data-testid={`cat-${it.sub}`}>
                                                <Icon size={22} className="text-[#ED1C24]" />
                                                <p className="font-heading font-bold text-sm mt-3 leading-tight">{it.name}</p>
                                                <p className="text-xs text-[#7a7a84] mt-1">{count} bikes • {it.hint}</p>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FEATURED BIKES */}
            <section className="section-pad pt-0" data-testid="featured-section">
                <div className="container-x">
                    <div className="flex items-end justify-between mb-8">
                        <div>
                            <p className="section-eyebrow">Hot Right Now</p>
                            <h2 className="font-display text-4xl md:text-5xl mt-3 tracking-wider">Featured Bikes</h2>
                        </div>
                        <Link to="/bikes?is_featured=true" className="btn btn-white btn-sm" data-testid="featured-view-all">View All <ArrowRight size={14} /></Link>
                    </div>
                    <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
                        {featured.map(b => (
                            <div key={b.id} className="flex-shrink-0 w-[280px] md:w-[320px]">
                                <BikeCard bike={b} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* UPCOMING */}
            {upcoming.length > 0 && (
                <section className="section-pad pt-0" data-testid="upcoming-section">
                    <div className="container-x">
                        <div className="mb-8">
                            <p className="section-eyebrow">Stay Tuned</p>
                            <h2 className="font-display text-4xl md:text-5xl mt-3 tracking-wider">Coming Soon</h2>
                            <p className="text-[#4a4a52] mt-2">Be the first to know when these drop.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {upcoming.map(b => (
                                <div key={b.id} className="relative">
                                    <BikeCard bike={b} dimmed />
                                    <button onClick={() => handleNotify(b)} className="absolute bottom-4 left-4 right-4 btn btn-primary btn-sm justify-center" data-testid={`notify-${b.id}`}>
                                        <Bell size={14} /> Notify Me
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* VIDEOS */}
            <VideoSection />

            {/* NEWS */}
            <section className="section-pad pt-0" data-testid="news-section">
                <div className="container-x">
                    <div className="flex items-end justify-between mb-8">
                        <div>
                            <p className="section-eyebrow">Latest</p>
                            <h2 className="font-display text-4xl md:text-5xl mt-3 tracking-wider">News & Blogs</h2>
                        </div>
                        <Link to="/news" className="btn btn-white btn-sm" data-testid="news-view-all">View All <ArrowRight size={14} /></Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {news.map(a => (
                            <Link key={a.id} to={`/news/${a.slug}`} className="bike-card overflow-hidden" data-testid={`news-${a.slug}`}>
                                <div className="aspect-[16/10] bg-[#f3f4f6] overflow-hidden">
                                    <img src={a.image} alt={a.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                                </div>
                                <div className="p-5">
                                    <span className="chip chip-red text-[10px]">{a.category}</span>
                                    <h3 className="font-display font-bold text-lg mt-3 leading-snug">{a.title}</h3>
                                    <p className="text-sm text-[#4a4a52] mt-2 line-clamp-2">{a.excerpt}</p>
                                    <p className="text-xs text-[#7a7a84] mt-3">{a.author}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <LeadModal open={notifyOpen} onOpenChange={setNotifyOpen} intent="price_drop" bike={notifyBike} />
        </>
    );
};

export default HomePage;
