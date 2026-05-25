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
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white to-[#fafafa]" />
                <div className="container-x pt-12 md:pt-20 pb-12 md:pb-20 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                    {/* Left */}
                    <div data-testid="hero-left">
                        <span className="eyebrow" data-testid="hero-eyebrow">{(s.hero_eyebrow || "India's Smartest Bike Finder")} 🏍️</span>
                        <h1 className="font-display font-black mt-5 text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-[#0f0f12]">
                            <span className="block" data-testid="hero-title-1">{s.hero_title_1 || "Find Your"}</span>
                            <span className="block text-[#ED1C24]" data-testid="hero-title-2">{s.hero_title_2 || "Perfect Ride"}</span>
                        </h1>
                        <p className="mt-5 text-base md:text-lg text-[#4a4a52] max-w-xl leading-relaxed">
                            {s.hero_subtitle || "Compare 50+ bikes, calculate EMI instantly, and book a test ride near you."}
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <button onClick={() => document.getElementById("decision-anchor")?.scrollIntoView({ behavior: "smooth" })} className="btn btn-primary" data-testid="hero-cta-primary">
                                {s.hero_cta_primary || "Find Best Bike for Me"} <ArrowRight size={16} />
                            </button>
                            <button onClick={() => navigate("/bikes")} className="btn btn-ghost" data-testid="hero-cta-secondary">
                                {s.hero_cta_secondary || "Explore All Bikes"}
                            </button>
                        </div>

                        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#e5e7eb]">
                            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                            <span className="text-sm text-[#4a4a52]"><strong className="text-[#0f0f12]">1,247 riders</strong> helped this week</span>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-4 text-sm text-[#4a4a52]">
                            <span className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-[#10B981]" /> Verified Prices</span>
                            <span className="flex items-center gap-1.5"><Star size={16} className="text-[#10B981]" /> Real Reviews</span>
                            <span className="flex items-center gap-1.5"><Sparkles size={16} className="text-[#10B981]" /> EMI Calculator</span>
                        </div>
                    </div>

                    {/* Right */}
                    <div className="grid grid-cols-1 gap-5">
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
                            <span className="eyebrow">Discover</span>
                            <h2 className="font-display font-bold text-3xl md:text-4xl mt-3">Discover by Category</h2>
                            <p className="text-[#4a4a52] mt-2">Pick a segment and we'll show you the best in class.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {CAT_GROUPS.map(g => (
                            <div key={g.title} className="bike-card p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="font-display font-bold text-xl">{g.title}</h3>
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
                                                <p className="font-display font-bold text-sm mt-3 leading-tight">{it.name}</p>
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
                            <span className="eyebrow">Hot Right Now</span>
                            <h2 className="font-display font-bold text-3xl md:text-4xl mt-3">Featured Bikes</h2>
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
                            <span className="eyebrow">Stay Tuned</span>
                            <h2 className="font-display font-bold text-3xl md:text-4xl mt-3">Coming Soon 🔜</h2>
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
                            <span className="eyebrow">Latest</span>
                            <h2 className="font-display font-bold text-3xl md:text-4xl mt-3">News & Blogs</h2>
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
