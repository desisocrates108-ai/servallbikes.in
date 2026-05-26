import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Wrench, Zap, HardHat, RotateCcw, RotateCw, Play, ChevronRight } from "lucide-react";
import api, { formatPriceRange } from "@/lib/api";
import { useSettings } from "@/contexts/SettingsContext";
import BikeCard from "@/components/site/BikeCard";
import LeadModal from "@/components/site/LeadModal";

/* ---------------- 360° Bike Viewer ---------------- */
const Viewer360 = ({ bikes }) => {
    const [index, setIndex] = useState(0);
    const dragRef = useRef({ active: false, startX: 0, startIndex: 0 });
    const containerRef = useRef(null);

    if (!bikes || bikes.length === 0) {
        return <div className="aspect-[4/3] bg-[#F8F9FA] rounded-2xl flex items-center justify-center text-[#7a7a84]">Loading bikes…</div>;
    }

    const total = bikes.length;
    const bike = bikes[index];

    const onDown = (clientX) => {
        dragRef.current = { active: true, startX: clientX, startIndex: index };
    };
    const onMove = (clientX) => {
        if (!dragRef.current.active) return;
        const dx = clientX - dragRef.current.startX;
        const step = Math.round(dx / 25);
        const next = (((dragRef.current.startIndex + step) % total) + total) % total;
        setIndex(next);
    };
    const onUp = () => { dragRef.current.active = false; };

    const rotate = (dir) => setIndex((i) => (((i + dir) % total) + total) % total);

    return (
        <div className="relative" data-testid="viewer-360">
            <div
                ref={containerRef}
                onMouseDown={(e) => onDown(e.clientX)}
                onMouseMove={(e) => onMove(e.clientX)}
                onMouseUp={onUp}
                onMouseLeave={onUp}
                onTouchStart={(e) => onDown(e.touches[0].clientX)}
                onTouchMove={(e) => onMove(e.touches[0].clientX)}
                onTouchEnd={onUp}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing select-none"
                style={{
                    background: "radial-gradient(circle at 50% 50%, #ffffff 0%, #fef2f4 45%, #f8d7dd 100%)",
                }}
            >
                {/* Top label */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-[#E31837] text-white text-[10px] font-bold uppercase tracking-[0.15em] rounded-sm">// 360° Live</span>
                </div>
                <div className="absolute top-4 right-4 z-10 px-3 py-1 bg-white/80 backdrop-blur-sm text-[#1A1A1A] text-[10px] font-bold uppercase tracking-[0.15em] rounded-sm border border-[#e5e7eb]">
                    {index + 1} / {total}
                </div>

                {/* Bike image */}
                <motion.img
                    key={bike.id}
                    src={bike.image}
                    alt={bike.name}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 w-full h-full object-contain p-8 pointer-events-none"
                    draggable={false}
                />

                {/* Floor shadow */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-2/3 h-3 bg-black/10 blur-md rounded-full" />

                {/* Info bottom */}
                <div className="absolute bottom-4 left-4 z-10">
                    <p className="text-[10px] uppercase tracking-[0.15em] text-[#E31837] font-bold">{bike.brand}</p>
                    <p className="font-display text-xl text-[#1A1A1A] tracking-wider">{bike.name}</p>
                    <p className="font-bold text-[#1A1A1A] text-sm mt-0.5">{formatPriceRange(bike.price_min, bike.price_max)}</p>
                </div>

                <Link to={`/bikes/${bike.id}`} className="absolute bottom-4 right-4 inline-flex items-center gap-1 px-3 py-1.5 bg-[#1A1A1A] text-white text-[10px] font-bold uppercase tracking-wider rounded-sm hover:bg-[#E31837] transition" data-testid="viewer-inspect">
                    Inspect <ChevronRight size={11} />
                </Link>
            </div>

            {/* Controls */}
            <div className="mt-3 flex items-center justify-center gap-2" data-testid="viewer-controls">
                <button onClick={() => rotate(-1)} className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#e5e7eb] bg-white text-[#1A1A1A] text-[11px] font-bold uppercase tracking-wider rounded-sm hover:bg-[#1A1A1A] hover:text-white transition" data-testid="viewer-rotate-left">
                    <RotateCcw size={12} /> Rotate Left
                </button>
                <div className="px-3 py-2 bg-[#F8F9FA] border border-[#e5e7eb] rounded-sm text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                    360° Interactive Canvas
                </div>
                <button onClick={() => rotate(1)} className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#e5e7eb] bg-white text-[#1A1A1A] text-[11px] font-bold uppercase tracking-wider rounded-sm hover:bg-[#1A1A1A] hover:text-white transition" data-testid="viewer-rotate-right">
                    Rotate Right <RotateCw size={12} />
                </button>
            </div>
        </div>
    );
};

/* ---------------- Service Grid ---------------- */
const SERVICES = [
    { icon: ShieldCheck, label: "Insurance Services" },
    { icon: Wrench, label: "Engine Repairs" },
    { icon: Zap, label: "EV Maintenance" },
    { icon: HardHat, label: "Smart Accessories" },
];

const ServiceGrid = () => (
    <section className="bg-white py-2" data-testid="service-grid">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0">
            {SERVICES.map((s, i) => {
                const Icon = s.icon;
                return (
                    <motion.div
                        key={s.label}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.4, delay: i * 0.08 }}
                        whileHover={{ y: -6 }}
                        className="bg-[#E31837] text-white py-12 px-6 flex flex-col items-center justify-center text-center border-r border-white/15 last:border-r-0 transition-colors hover:bg-[#B81229] cursor-pointer"
                        data-testid={`service-card-${i}`}
                    >
                        <Icon size={36} strokeWidth={1.5} />
                        <p className="mt-4 font-display text-base tracking-[0.16em] uppercase">{s.label}</p>
                    </motion.div>
                );
            })}
        </div>
    </section>
);

/* ---------------- Reels Marquee ---------------- */
const ReelCard = ({ reel }) => {
    const ref = useRef(null);
    const [hovered, setHovered] = useState(false);

    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        v.muted = true;
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) v.play().catch(() => {});
                else v.pause();
            });
        }, { threshold: 0.2 });
        io.observe(v);
        return () => io.disconnect();
    }, []);

    return (
        <motion.div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            whileHover={{ y: -6 }}
            className="relative flex-shrink-0 w-[220px] md:w-[240px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#1A1A1A] border border-[#e5e7eb] shadow-lg"
            data-testid={`reel-${reel.id}`}
        >
            <video
                ref={ref}
                src={reel.video_url}
                poster={reel.thumbnail || undefined}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onCanPlay={(e) => e.currentTarget.play().catch(() => {})}
                className="absolute inset-0 w-full h-full object-cover"
            />
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${hovered ? "opacity-100" : "opacity-0"}`}>
                <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center">
                    <Play size={22} className="text-[#E31837] fill-[#E31837] ml-1" />
                </div>
            </div>
            {/* Outlet badge */}
            <div className="absolute bottom-3 left-3 right-3 px-3 py-2 bg-white/15 backdrop-blur-md border border-white/25 rounded-lg">
                <p className="text-[10px] uppercase tracking-[0.14em] text-white/80 font-bold">{reel.outletName || "Servall Outlet"}</p>
                <p className="text-white font-bold text-sm leading-tight">{reel.title}</p>
            </div>
        </motion.div>
    );
};

const ReelsMarquee = () => {
    const { settings } = useSettings();
    const [reels, setReels] = useState([]);

    useEffect(() => {
        api.get("/videos?section=reels&is_active=true").then((r) => {
            const data = (r.data || []).filter((v) => v.is_active && v.video_url);
            // Inject sample outlet names for display
            const outlets = ["Servall Mumbai", "Servall Delhi", "Servall Bangalore", "Servall Pune", "Servall Chennai"];
            setReels(data.map((v, i) => ({ ...v, outletName: outlets[i % outlets.length], isActiveBoolean: v.is_active })));
        });
    }, []);

    if (!settings?.live_videos_enabled) return null;
    const active = reels.filter((r) => r.isActiveBoolean === true);
    if (active.length === 0) return null;

    return (
        <section className="py-20 bg-white" data-testid="reels-section">
            <div className="container-x">
                <div className="text-center mb-10">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold">// Live Footage</p>
                    <h2 className="font-display text-4xl md:text-5xl tracking-wider text-[#1A1A1A] mt-2">Servall in Action</h2>
                    <p className="text-sm text-[#4a4a52] mt-2">Curated video insights straight from our authorized outlets.</p>
                </div>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 snap-x">
                    {active.map((r) => (
                        <div key={r.id} className="snap-start">
                            <ReelCard reel={r} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

/* ---------------- Purpose / Mission / Vision Tabs ---------------- */
const PMV_TABS = [
    {
        key: "purpose", label: "Purpose",
        body: "Servall is dedicated to transforming vehicle care by becoming the premier provider of sales, maintenance, and repair services across 38+ active outlets. Our purpose is centered on delivering a seamless and comprehensive service experience to every single customer."
    },
    {
        key: "mission", label: "Mission",
        body: "Make two-wheeler ownership effortless for every Indian rider — from first-time buyers to performance enthusiasts. We do this by combining transparent pricing, certified service technicians, and a digital-first inventory you can inspect and book in seconds."
    },
    {
        key: "vision", label: "Vision",
        body: "Build India's most-trusted two-wheeler platform — where 1 in 3 new bike buyers begins their journey on Servall. We aim to scale to 200+ outlets and become the default choice for sales, EV transition, and lifecycle care by 2030."
    },
];

const PMVTabs = () => {
    const [active, setActive] = useState("purpose");
    const current = PMV_TABS.find((t) => t.key === active);

    return (
        <section className="py-20 bg-[#F8F9FA]" data-testid="pmv-section">
            <div className="container-x max-w-4xl text-center">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold">// Who We Are</p>
                <h2 className="font-display text-4xl md:text-5xl tracking-wider text-[#1A1A1A] mt-2">Your Ultimate Two Wheeler Care Partner</h2>

                <div className="mt-10 flex items-center justify-center gap-1 border-b border-[#e5e7eb]">
                    {PMV_TABS.map((t) => (
                        <button
                            key={t.key}
                            onClick={() => setActive(t.key)}
                            className="relative px-6 md:px-10 py-3 text-sm font-bold uppercase tracking-[0.14em] transition-colors"
                            data-testid={`pmv-tab-${t.key}`}
                        >
                            <span className={active === t.key ? "text-[#E31837]" : "text-[#1A1A1A]/60 hover:text-[#1A1A1A]"}>{t.label}</span>
                            {active === t.key && (
                                <motion.span layoutId="pmv-underline" className="absolute left-0 right-0 -bottom-px h-[3px] bg-[#E31837]" />
                            )}
                        </button>
                    ))}
                </div>

                <motion.p
                    key={current.key}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="mt-8 text-base md:text-lg text-[#4a4a52] leading-relaxed max-w-3xl mx-auto"
                    data-testid="pmv-body"
                >
                    {current.body}
                </motion.p>
            </div>
        </section>
    );
};

/* ---------------- Main HomePage ---------------- */
const HomePage = () => {
    const { settings } = useSettings();
    const [showcase, setShowcase] = useState([]);
    const [featured, setFeatured] = useState([]);
    const [upcoming, setUpcoming] = useState([]);
    const [news, setNews] = useState([]);
    const [notifyOpen, setNotifyOpen] = useState(false);
    const [notifyBike, setNotifyBike] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        api.get("/bikes?is_featured=true&limit=8").then((r) => {
            const items = r.data.items || [];
            setShowcase(items);
            setFeatured(items);
        });
        api.get("/bikes?is_upcoming=true&limit=6").then((r) => setUpcoming(r.data.items || []));
        api.get("/news?limit=3").then((r) => setNews(r.data || []));
    }, []);

    return (
        <>
            {/* HERO */}
            <section className="bg-white relative overflow-hidden">
                <div className="absolute inset-0 -z-10 opacity-[0.04]" style={{
                    backgroundImage: "linear-gradient(#1A1A1A 1px, transparent 1px), linear-gradient(90deg, #1A1A1A 1px, transparent 1px)",
                    backgroundSize: "60px 60px",
                }} />
                <div className="container-x py-14 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        data-testid="hero-left"
                    >
                        <p className="text-[11px] md:text-[12px] font-bold text-[#E31837] uppercase tracking-[0.16em]" data-testid="hero-eyebrow">
                            // Welcome to the Future of Bike Buying
                        </p>
                        <h1 className="font-display tracking-[0.005em] text-[#1A1A1A] mt-5 leading-[0.95] text-[clamp(44px,6.5vw,84px)]">
                            Find Your<br />
                            Perfect Ride.<br />
                            <span className="text-[#E31837]">Inspect in 360°.</span>
                        </h1>
                        <p className="mt-6 text-base md:text-lg text-[#4a4a52] max-w-xl leading-relaxed">
                            Browse the absolute best collection of two-wheelers. Filter by brand, engine capacity, or budget, and inspect every single mechanical detail from the comfort of your screen before booking.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/bikes" className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#E31837] text-white font-bold uppercase tracking-wider text-sm rounded-full hover:bg-[#B81229] transition group" data-testid="hero-cta-primary">
                                Explore Live Inventory
                                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link to="/dealers" className="inline-flex items-center gap-2 px-7 py-3.5 border-2 border-[#1A1A1A] text-[#1A1A1A] font-bold uppercase tracking-wider text-sm rounded-full hover:bg-[#1A1A1A] hover:text-white transition" data-testid="hero-cta-secondary">
                                Book a Showroom Visit
                            </Link>
                        </div>

                        {/* Stat strip */}
                        <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
                            <div>
                                <p className="font-display text-3xl text-[#E31837]">45+</p>
                                <p className="text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60 font-bold mt-1">Live Models</p>
                            </div>
                            <div>
                                <p className="font-display text-3xl text-[#E31837]">20+</p>
                                <p className="text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60 font-bold mt-1">Brands</p>
                            </div>
                            <div>
                                <p className="font-display text-3xl text-[#E31837]">120+</p>
                                <p className="text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60 font-bold mt-1">Branches</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 }}
                    >
                        <Viewer360 bikes={showcase} />
                    </motion.div>
                </div>
            </section>

            <ServiceGrid />

            {/* FEATURED BIKES */}
            <section className="py-20 bg-[#F8F9FA]" data-testid="featured-section">
                <div className="container-x">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold">// Hot Right Now</p>
                            <h2 className="font-display text-4xl md:text-5xl tracking-wider text-[#1A1A1A] mt-2">Featured Bikes</h2>
                        </div>
                        <Link to="/bikes?is_featured=true" className="inline-flex items-center gap-1 px-4 py-2 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] hover:text-white transition" data-testid="featured-view-all">View All <ArrowRight size={12} /></Link>
                    </div>
                    <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
                        {featured.map((b) => (
                            <motion.div
                                key={b.id}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.4 }}
                                className="flex-shrink-0 w-[280px] md:w-[320px]"
                            >
                                <BikeCard bike={b} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <ReelsMarquee />

            <PMVTabs />

            {/* UPCOMING */}
            {upcoming.length > 0 && (
                <section className="py-20 bg-white" data-testid="upcoming-section">
                    <div className="container-x">
                        <div className="mb-10">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold">// Stay Tuned</p>
                            <h2 className="font-display text-4xl md:text-5xl tracking-wider text-[#1A1A1A] mt-2">Coming Soon</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {upcoming.map((b) => (
                                <div key={b.id} className="relative">
                                    <BikeCard bike={b} dimmed />
                                    <button onClick={() => { setNotifyBike(b); setNotifyOpen(true); }} className="absolute bottom-4 left-4 right-4 px-4 py-2 bg-[#E31837] text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#B81229]" data-testid={`notify-${b.id}`}>
                                        Notify Me
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* NEWS */}
            <section className="py-20 bg-[#F8F9FA]" data-testid="news-section">
                <div className="container-x">
                    <div className="flex items-end justify-between mb-10">
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-bold">// Latest</p>
                            <h2 className="font-display text-4xl md:text-5xl tracking-wider text-[#1A1A1A] mt-2">News & Blogs</h2>
                        </div>
                        <Link to="/news" className="inline-flex items-center gap-1 px-4 py-2 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-bold uppercase tracking-wider hover:bg-[#1A1A1A] hover:text-white transition" data-testid="news-view-all">View All <ArrowRight size={12} /></Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {news.map((a) => (
                            <Link key={a.id} to={`/news/${a.slug}`} className="bike-card overflow-hidden" data-testid={`news-${a.slug}`}>
                                <div className="aspect-[16/10] bg-[#f3f4f6] overflow-hidden">
                                    <img src={a.image} alt={a.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                                </div>
                                <div className="p-5">
                                    <span className="inline-block px-2 py-1 bg-[#E31837]/10 text-[#E31837] text-[10px] font-bold uppercase tracking-wider">{a.category}</span>
                                    <h3 className="font-heading font-bold text-lg mt-3 leading-snug">{a.title}</h3>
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
