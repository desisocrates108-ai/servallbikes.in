import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    motion, AnimatePresence, useScroll, useTransform, useSpring,
    useMotionValue
} from "framer-motion";
import {
    ArrowRight, ShieldCheck, Wrench, Zap, HardHat, RotateCcw, RotateCw, Play,
    ChevronRight, Youtube, MapPin, Sparkles, Gauge, Activity
} from "lucide-react";
import api, { formatPriceRange, ytEmbed } from "@/lib/api";
import { useSettings } from "@/contexts/SettingsContext";
import BikeCard from "@/components/site/BikeCard";
import LeadModal from "@/components/site/LeadModal";
import { openActionModal } from "@/components/site/ActionModals";

/* ============== 3D TILT WRAPPER ============== */
const Tilt3D = ({ children, max = 12, scale = 1.02, className = "", style }) => {
    const ref = useRef(null);
    const mx = useMotionValue(0.5);
    const my = useMotionValue(0.5);
    const rx = useSpring(useTransform(my, [0, 1], [max, -max]), { stiffness: 200, damping: 18 });
    const ry = useSpring(useTransform(mx, [0, 1], [-max, max]), { stiffness: 200, damping: 18 });
    const sc = useSpring(1, { stiffness: 200, damping: 18 });

    const onMove = (e) => {
        const r = ref.current.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
    };
    return (
        <motion.div
            ref={ref}
            onMouseMove={onMove}
            onMouseEnter={() => sc.set(scale)}
            onMouseLeave={() => { mx.set(0.5); my.set(0.5); sc.set(1); }}
            style={{ rotateX: rx, rotateY: ry, scale: sc, transformStyle: "preserve-3d", ...style }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

/* ============== MAGNETIC BUTTON ============== */
const MagneticButton = ({ children, className = "", strength = 18, ...rest }) => {
    const ref = useRef(null);
    const x = useSpring(0, { stiffness: 220, damping: 16 });
    const y = useSpring(0, { stiffness: 220, damping: 16 });

    const onMove = (e) => {
        const r = ref.current.getBoundingClientRect();
        x.set(((e.clientX - r.left) / r.width - 0.5) * strength);
        y.set(((e.clientY - r.top) / r.height - 0.5) * strength);
    };
    return (
        <motion.div
            ref={ref}
            onMouseMove={onMove}
            onMouseLeave={() => { x.set(0); y.set(0); }}
            style={{ x, y, display: "inline-block" }}
            className={className}
            {...rest}
        >
            {children}
        </motion.div>
    );
};

/* ============== COUNT-UP NUMBER ============== */
const CountUp = ({ to, suffix = "", duration = 1.6 }) => {
    const [v, setV] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        let start, raf, started = false;
        const obs = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !started) {
                started = true;
                const tick = (t) => {
                    if (!start) start = t;
                    const p = Math.min((t - start) / (duration * 1000), 1);
                    setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
                    if (p < 1) raf = requestAnimationFrame(tick);
                };
                raf = requestAnimationFrame(tick);
            }
        }, { threshold: 0.5 });
        if (ref.current) obs.observe(ref.current);
        return () => { obs.disconnect(); cancelAnimationFrame(raf); };
    }, [to, duration]);
    return <span ref={ref}>{v}{suffix}</span>;
};

/* ============== 360° VIEWER (with 3D tilt + image rotation) ============== */
const Viewer360 = ({ bikes }) => {
    const [index, setIndex] = useState(0);
    const dragRef = useRef({ active: false, startX: 0, startIndex: 0 });

    // Auto-rotate when idle
    useEffect(() => {
        if (!bikes || bikes.length < 2) return;
        const id = setInterval(() => {
            if (!dragRef.current.active) setIndex((i) => (i + 1) % bikes.length);
        }, 3200);
        return () => clearInterval(id);
    }, [bikes]);

    if (!bikes || bikes.length === 0) {
        return <div className="aspect-[4/3] bg-[#F4F6F8] rounded-[28px] flex items-center justify-center text-zinc-400">Loading bikes…</div>;
    }
    const total = bikes.length;
    const bike = bikes[index];

    const onDown = (x) => { dragRef.current = { active: true, startX: x, startIndex: index }; };
    const onMove = (x) => {
        if (!dragRef.current.active) return;
        const step = Math.round((x - dragRef.current.startX) / 30);
        if (step !== 0) {
            const next = (((dragRef.current.startIndex + step) % total) + total) % total;
            setIndex(next);
        }
    };
    const onUp = () => { dragRef.current.active = false; };
    const rotate = (dir) => setIndex((i) => (((i + dir) % total) + total) % total);

    return (
        <div className="relative perspective-1400 w-full max-w-xl mx-auto lg:max-w-none" data-testid="viewer-360">
            <Tilt3D max={6} scale={1.01} className="rounded-[28px]">
                <div className="rounded-[24px] sm:rounded-[28px] bg-[#F4F6F8] border border-zinc-200/60 p-3 sm:p-5 shadow-[0_30px_80px_-20px_rgba(10,37,64,0.25)] relative grain-overlay">
                    {/* Spotlight conic ring behind canvas */}
                    <div className="absolute inset-6 rounded-2xl opacity-40 pointer-events-none spotlight-ring blur-2xl" />

                    <div
                        onMouseDown={(e) => onDown(e.clientX)}
                        onMouseMove={(e) => onMove(e.clientX)}
                        onMouseUp={onUp}
                        onMouseLeave={onUp}
                        onTouchStart={(e) => onDown(e.touches[0].clientX)}
                        onTouchMove={(e) => onMove(e.touches[0].clientX)}
                        onTouchEnd={onUp}
                        className="relative w-full h-[240px] sm:h-[300px] lg:h-[360px] rounded-xl sm:rounded-2xl overflow-hidden cursor-ew-resize select-none bg-white touch-pan-y"
                        style={{
                            background: "radial-gradient(circle at 50% 55%, #ffffff 0%, #fef2f4 38%, #f8d7dd 100%)",
                            transformStyle: "preserve-3d"
                        }}
                    >
                        <span className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 px-2 py-1 bg-[#E31837] text-white text-[8px] sm:text-[9px] font-black uppercase tracking-[0.18em] rounded-full animate-pulse shadow-lg shadow-[#E31837]/30">
                            // 360° Live
                        </span>
                        <span className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 px-2 py-1 bg-white/95 backdrop-blur border border-zinc-200 text-zinc-500 text-[9px] sm:text-[10px] font-bold rounded-md">
                            {index + 1} / {total}
                        </span>

                        <AnimatePresence mode="popLayout">
                            <motion.img
                                key={bike.id}
                                src={bike.image}
                                alt={bike.name}
                                initial={{ opacity: 0, scale: 0.85, rotateY: -25 }}
                                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                                exit={{ opacity: 0, scale: 0.92, rotateY: 25 }}
                                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                className="absolute inset-0 w-full h-full object-contain p-5 sm:p-8 pointer-events-none transform-gpu will-change-transform"
                                style={{ filter: "drop-shadow(0 30px 30px rgba(10,37,64,0.18))" }}
                                draggable={false}
                                loading="eager"
                                decoding="async"
                            />
                        </AnimatePresence>

                        {/* Floor reflection bar */}
                        <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 w-1/2 h-3 bg-black/15 blur-xl rounded-full" />

                        <motion.div
                            key={`info-${bike.id}`}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15, duration: 0.4 }}
                            className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10"
                        >
                            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#E31837] font-black">{bike.brand}</p>
                            <p className="font-display text-lg sm:text-2xl text-[#0A2540] tracking-wider leading-none">{bike.name}</p>
                            <p className="font-bold text-[#0A2540] text-xs sm:text-sm mt-1">{formatPriceRange(bike.price_min, bike.price_max)}</p>
                        </motion.div>

                        <Link
                            to={`/bikes/${bike.id}`}
                            className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-[#0A2540] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider rounded-md hover:bg-[#E31837] transition shadow-lg"
                            data-testid="viewer-inspect"
                        >
                            Inspect <ChevronRight size={11} />
                        </Link>
                    </div>

                    {/* Frame indicator strip */}
                    <div className="mt-3 sm:mt-4 flex items-center gap-1.5">
                        {bikes.slice(0, 8).map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setIndex(i)}
                                aria-label={`Frame ${i + 1}`}
                                className={`h-1 flex-1 rounded-full transition-all ${i === index ? "bg-[#E31837]" : "bg-zinc-200 hover:bg-zinc-300"}`}
                            />
                        ))}
                    </div>

                    <div className="w-full flex items-center justify-between border-t border-zinc-200/80 pt-3 sm:pt-4 px-1 sm:px-2 mt-2 sm:mt-3" data-testid="viewer-controls">
                        <button onClick={() => rotate(-1)} className="text-[9px] sm:text-[10px] font-black text-zinc-500 hover:text-[#E31837] uppercase flex items-center gap-1 tracking-wider transition" data-testid="viewer-rotate-left">
                            <RotateCcw size={11} /> Left
                        </button>
                        <span className="text-[8px] sm:text-[9px] font-black text-zinc-400 uppercase tracking-[0.18em] hidden sm:inline">← Drag to rotate engine details →</span>
                        <span className="text-[8px] font-black text-zinc-400 uppercase tracking-[0.18em] sm:hidden">← Swipe to rotate →</span>
                        <button onClick={() => rotate(1)} className="text-[9px] sm:text-[10px] font-black text-zinc-500 hover:text-[#E31837] uppercase flex items-center gap-1 tracking-wider transition" data-testid="viewer-rotate-right">
                            Right <RotateCw size={11} />
                        </button>
                    </div>
                </div>
            </Tilt3D>
        </div>
    );
};

/* ============== SERVICE GRID ============== */
const SERVICES = [
    { icon: ShieldCheck, label: "Insurance Services", desc: "Hassle-free claim management" },
    { icon: Wrench, label: "Engine Repairs", desc: "Factory-grade workshop bays" },
    { icon: Zap, label: "EV Maintenance", desc: "Certified high-voltage techs" },
    { icon: HardHat, label: "Smart Accessories", desc: "OEM gear & helmets" },
];
const ServiceGrid = () => (
    <section className="bg-white border-t border-b border-zinc-100 grid grid-cols-2 lg:grid-cols-4 divide-x divide-zinc-100" data-testid="service-grid">
        {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
                <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -4 }}
                    className="p-8 text-center group hover:bg-[#E31837] transition-colors duration-500 cursor-pointer relative overflow-hidden"
                    data-testid={`service-card-${i}`}
                >
                    <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-[#E31837]/10 group-hover:bg-white/10 transition-colors blur-2xl" />
                    <Icon size={30} className="mx-auto text-[#0A2540] group-hover:text-white transition-all duration-500 group-hover:scale-125 group-hover:rotate-[8deg] relative z-10" strokeWidth={1.5} />
                    <h4 className="mt-3 text-xs font-black tracking-[0.16em] uppercase text-[#0A2540] group-hover:text-white relative z-10">{s.label}</h4>
                    <p className="mt-1 text-[10px] text-zinc-400 group-hover:text-white/80 transition-colors relative z-10">{s.desc}</p>
                </motion.div>
            );
        })}
    </section>
);

/* ============== REELS ============== */
// Extract Instagram shortcode from any reel/post/tv URL
const igShortcode = (url) => {
    if (!url || !/instagram\.com/i.test(url)) return null;
    const m = url.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    return m ? m[1] : null;
};

const ReelCard = ({ reel }) => {
    const ref = useRef(null);
    const ig = igShortcode(reel.video_url || reel.permalink);

    useEffect(() => {
        if (ig) return;  // No video element for Instagram embed
        const v = ref.current;
        if (!v) return;
        v.muted = true;
        v.play().catch(() => {});
    }, [ig]);

    return (
        <motion.div
            whileHover={{ y: -8, scale: 1.03, rotateY: 4 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            style={{ transformStyle: "preserve-3d" }}
            className="w-56 sm:w-64 aspect-[9/16] flex-shrink-0 rounded-[22px] sm:rounded-[28px] bg-[#0A2540] border border-zinc-200/80 shadow-xl overflow-hidden relative group/card transform-gpu will-change-transform backface-hidden"
            data-testid={`reel-${reel.id}`}
        >
            {ig ? (
                // Instagram embed iframe — works without API token, shows real reel
                <iframe
                    src={`https://www.instagram.com/reel/${ig}/embed/?cr=1&v=14&wp=540&rd=https%3A%2F%2Fservall.com&rp=%2F`}
                    title={reel.title || "Instagram Reel"}
                    loading="lazy"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    allowTransparency="true"
                    scrolling="no"
                    frameBorder="0"
                    className="absolute -top-12 left-0 w-full h-[calc(100%+96px)] bg-white"
                />
            ) : (
                <video
                    ref={ref}
                    src={reel.video_url}
                    poster={reel.thumbnail || undefined}
                    autoPlay loop muted playsInline preload="metadata"
                    onCanPlay={(e) => e.currentTarget.play().catch(() => {})}
                    className="absolute inset-0 w-full h-full object-cover transform-gpu"
                />
            )}
            {!ig && (
                <>
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                        <span className="bg-black/45 backdrop-blur-md text-white text-[8px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full">Live Field Log</span>
                        <span className="w-2 h-2 rounded-full bg-[#E31837] animate-ping" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent transition-opacity duration-300 group-hover/card:from-black/85" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-10">
                        <motion.div whileHover={{ scale: 1.15 }} className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-2xl">
                            <Play size={22} className="text-[#E31837] fill-[#E31837] ml-1" />
                        </motion.div>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 z-10 text-white">
                        <p className="text-[9px] font-black tracking-[0.16em] opacity-80 uppercase">{reel.outletName}</p>
                        <p className="text-sm font-black tracking-tight uppercase leading-tight mt-0.5 whitespace-normal">{reel.title}</p>
                    </div>
                </>
            )}
            {ig && (
                <span className="absolute top-2 right-2 z-10 px-2 py-1 bg-gradient-to-tr from-[#833AB4] via-[#E1306C] to-[#FCAF45] text-white text-[8px] font-black uppercase tracking-[0.18em] rounded-full shadow-lg pointer-events-none">
                    @{reel.outletName?.toLowerCase().replace(/\s+/g, '.') || 'servall'}
                </span>
            )}
        </motion.div>
    );
};

const ReelsMarquee = () => {
    const { settings } = useSettings();
    const [reels, setReels] = useState([]);

    useEffect(() => {
        api.get("/videos?section=reels&is_active=true").then((r) => {
            const data = (r.data || []).filter((v) => v.is_active && v.video_url);
            const outlets = ["Servall Valsad", "Servall Surat", "Servall Vapi", "Servall Ahmedabad", "Servall Navsari"];
            setReels(data.map((v, i) => ({ ...v, outletName: outlets[i % outlets.length] })));
        });
    }, []);

    if (!settings?.live_videos_enabled || reels.length === 0) return null;
    const loop = [...reels, ...reels, ...reels];

    return (
        <section id="outlets" className="py-12 sm:py-20 bg-[#F4F6F8] border-b border-zinc-200/40 overflow-hidden" data-testid="reels-section">
            <div className="container-x mb-8 sm:mb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="text-center">
                    <p className="text-[11px] font-bold text-[#E31837] tracking-[0.2em] uppercase">// Outlet Integration Stream</p>
                    <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-wider text-[#0A2540] mt-2 uppercase leading-none">Servall in Action</h2>
                    <p className="text-zinc-500 text-xs sm:text-sm max-w-md mx-auto mt-2">Curated visual reviews streaming direct from our local authorized outlets. Hover any card to freeze playback.</p>
                </motion.div>
            </div>

            <div className="relative marquee-mask group">
                <div className="flex gap-4 sm:gap-5 animate-marquee-x w-max transform-gpu will-change-transform backface-hidden group-hover:[animation-play-state:paused]">
                    {loop.map((r, i) => <ReelCard key={`${r.id}-${i}`} reel={r} />)}
                </div>
            </div>

            <div className="text-center mt-8 sm:mt-10 px-4">
                <Link to="/dealers" className="inline-flex items-center gap-1 bg-white border border-zinc-200 text-[#0A2540] text-[10px] font-black uppercase tracking-[0.18em] px-5 sm:px-6 py-3 rounded-full shadow-md hover:bg-[#E31837] hover:text-white transition" data-testid="reels-view-all">
                    View All Store Archives (120+) →
                </Link>
            </div>
        </section>
    );
};

/* ============== YOUTUBE HUB (3D tilt cards) ============== */
const YouTubeHub = ({ items }) => {
    if (!items || items.length === 0) return null;
    return (
        <section id="youtube" className="bg-white py-12 sm:py-20" data-testid="youtube-hub">
            <div className="container-x">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8 sm:mb-12 border-l-4 border-[#E31837] pl-4 sm:pl-6">
                    <p className="text-[11px] font-bold text-[#E31837] tracking-[0.2em] uppercase">// Servall Cinematic Logs</p>
                    <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-wider text-[#0A2540] mt-2 uppercase leading-none">YouTube Video Hub</h2>
                    <p className="text-zinc-500 text-xs sm:text-sm mt-2 max-w-xl">Watch detailed walkarounds, exhaust sound notes, and expert vehicle comparisons direct from our studio channels.</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 perspective-1400">
                    {items.map((v, i) => {
                        const src = ytEmbed(v.youtube_url);
                        if (!src) return null;
                        return (
                            <motion.div
                                key={v.id}
                                initial={{ opacity: 0, y: 24, rotateX: -8 }}
                                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                                viewport={{ once: true, margin: "-60px" }}
                                transition={{ duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                                className="transform-gpu"
                                data-testid={`yt-${v.id}`}
                            >
                                <Tilt3D max={8} scale={1.02}>
                                    <div className="group flex flex-col bg-[#F4F6F8] rounded-2xl border border-zinc-200/70 overflow-hidden transition-shadow duration-300 hover:shadow-[0_28px_60px_-20px_rgba(227,24,55,0.35)]">
                                        <div className="w-full aspect-video bg-zinc-900 relative">
                                            <iframe className="w-full h-full" src={src} title={v.title} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" />
                                        </div>
                                        <div className="p-4 sm:p-5 bg-white border-t border-zinc-100 flex flex-col gap-2 flex-1">
                                            <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#E31837] tracking-[0.18em] uppercase bg-[#E31837]/10 px-2 py-1 rounded-md w-fit">
                                                <MapPin size={10} /> {v.location || v.outletName || "Servall Outlet"}
                                            </span>
                                            <h3 className="text-xs sm:text-sm font-black text-[#0A2540] uppercase tracking-tight leading-snug group-hover:text-[#E31837] transition-colors line-clamp-2">{v.title}</h3>
                                            <a href={v.youtube_url} target="_blank" rel="noreferrer" className="mt-auto pt-2 flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400 group-hover:text-[#0A2540] transition-colors" data-testid={`yt-launch-${v.id}`}>
                                                <Youtube size={12} /> Launch Interactive Stream →
                                            </a>
                                        </div>
                                    </div>
                                </Tilt3D>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

/* ============== TRUST BLOCK ============== */
const TRUST_TABS = [
    { key: "standard", label: "Our Standard",
      body: "Servall operates as India's smartest modern bike network. We manage absolute quality control from manufacturing updates to your doorstep delivery. Every transaction is 100% transparent with clear breakdown components — zero hidden documentation fees, zero middleman agency pricing commissions." },
    { key: "delivery", label: "Delivery Commitment",
      body: "Our logistical layout architecture guarantees factory-secured transit lanes. Once your digital token booking processes successfully, localized allocation engines route the vehicle unit straight through detailing protocols directly to your specified home coordinates within 48 hours." },
    { key: "pricing", label: "Transparent Pricing",
      body: "Say goodbye to dealer markups. The price you see on screen contains explicit localization parameter splits matching RTO rules, registration files, and full operational insurance bounds. No tracking add-ons, no forced distributor accessories packages — fair corporate billing." },
];
const TrustBlock = () => {
    const [tab, setTab] = useState("standard");
    const active = TRUST_TABS.find((t) => t.key === tab);
    return (
        <section className="bg-[#F4F6F8] border-t border-zinc-200/80 py-12 sm:py-24 relative overflow-hidden" data-testid="trust-section">
            <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#E31837]/8 blur-3xl pointer-events-none" />
            <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative">
                <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="lg:col-span-5 space-y-4 sm:space-y-5">
                    <p className="text-[11px] font-bold text-[#E31837] tracking-[0.2em] uppercase">// System Compliance Metrics</p>
                    <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl tracking-tight text-[#0A2540] uppercase leading-[0.92]">
                        <CountUp to={38} suffix="+" /> Outlets.<br />
                        <CountUp to={1} suffix=" Lakh+" /> Riders.<br />
                        <span className="text-zinc-300">One Vision.</span>
                    </h2>
                    <p className="text-zinc-500 text-xs sm:text-sm max-w-sm">We govern high-precision digital execution frameworks directly from state production units straight to your doorstep.</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30, rotateX: -6 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.1 }}
                    style={{ transformStyle: "preserve-3d", perspective: 1200 }}
                    className="lg:col-span-7 bg-white border border-zinc-200 rounded-[20px] sm:rounded-[28px] p-5 sm:p-8 lg:p-10 shadow-[0_30px_80px_-20px_rgba(10,37,64,0.18)]"
                >
                    <div className="flex border-b border-zinc-200 gap-6 text-[11px] font-black uppercase tracking-[0.14em] text-zinc-400 overflow-x-auto no-scrollbar">
                        {TRUST_TABS.map((t) => (
                            <button key={t.key} onClick={() => setTab(t.key)} className={`pb-4 relative whitespace-nowrap transition-colors ${tab === t.key ? "text-[#E31837]" : "hover:text-zinc-700"}`} data-testid={`trust-tab-${t.key}`}>
                                {t.label}
                                {tab === t.key && <motion.span layoutId="trust-underline" className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#E31837]" />}
                            </button>
                        ))}
                    </div>
                    <div className="mt-6 min-h-[140px] flex items-start">
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={tab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.4 }}
                                className="text-zinc-600 text-sm leading-relaxed"
                                data-testid="trust-body"
                            >
                                {active.body}
                            </motion.p>
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

/* ============== CTA BLOCK ============== */
const CTABlock = ({ cms = {} }) => (
    <section id="contact" className="bg-[#0A2540] text-white py-12 sm:py-24 px-4 sm:px-6 relative overflow-hidden" data-testid="cta-block">
        <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-[#E31837]/20 blur-3xl pointer-events-none transform-gpu"
        />
        <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-[#E31837]/10 blur-3xl pointer-events-none transform-gpu"
        />
        <div className="max-w-4xl mx-auto text-center space-y-5 sm:space-y-6 relative z-10">
            <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-[#E31837] mx-auto" />
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="font-display text-3xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.95]">
                {cms.ctaFooterTitle || "Ready to Secure Your Next Two Wheeler?"}
            </motion.h2>
            <p className="text-zinc-300 max-w-xl mx-auto text-xs sm:text-sm md:text-base opacity-80">
                {cms.ctaFooterSub || "Connect directly with our central allocation desk. No sales pitch, no follow-up spam. Just straight answers to specifications and immediate on-road quotes."}
            </p>
            <div className="pt-2">
                <MagneticButton strength={20}>
                    <Link to="/dealers" className="inline-flex items-center gap-2 bg-[#E31837] text-white font-bold text-xs uppercase tracking-[0.16em] px-8 sm:px-10 py-4 rounded-xl shadow-lg shadow-[#E31837]/40 hover:bg-white hover:text-[#0A2540] transition-all duration-300" data-testid="cta-book">
                        {cms.ctaFooterButton || "Initiate Direct Showroom Booking Inquiries"} <ArrowRight size={14} />
                    </Link>
                </MagneticButton>
            </div>
        </div>
    </section>
);

/* ============== MAIN HOMEPAGE ============== */
const HomePage = () => {
    const [showcase, setShowcase] = useState([]);
    const [featured, setFeatured] = useState([]);
    const [upcoming, setUpcoming] = useState([]);
    const [news, setNews] = useState([]);
    const [ytItems, setYtItems] = useState([]);
    const [notifyOpen, setNotifyOpen] = useState(false);
    const [notifyBike, setNotifyBike] = useState(null);
    const [cms, setCms] = useState({
        heroEyebrow: "// Direct Factory Access · Welcome to the future of bike buying",
        heroHeadlineLine1: "Find Your",
        heroHeadlineLine2: "Perfect Ride.",
        heroHeadlineAccent: "Inspect in 360°.",
        heroSubcopy: "Direct factory-authorized bike retail across Gujarat. Filter by variant, calculate your exact financing structure, and inspect the vehicle from every mechanical angle before scheduling an immediate home delivery.",
        ctaPrimaryLabel: "Explore Live Digital Showroom",
        ctaSecondaryLabel: "Calculate On-Road Price",
        ctaFooterTitle: "Ready to Secure Your Next Two Wheeler?",
        ctaFooterSub: "Connect directly with our central allocation desk. No sales pitch, no follow-up spam. Just straight answers to specifications and immediate on-road quotes.",
        ctaFooterButton: "Initiate Direct Showroom Booking Inquiries",
    });

    // Hero parallax
    const heroRef = useRef(null);
    const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
    const gridY = useTransform(heroProgress, [0, 1], [0, 120]);
    const gridOpacity = useTransform(heroProgress, [0, 1], [0.06, 0.0]);
    const heroOrbY = useTransform(heroProgress, [0, 1], [0, -80]);

    useEffect(() => {
        api.get("/config/homepage-layout").then(r => setCms(prev => ({ ...prev, ...r.data }))).catch(() => {});
        api.get("/bikes?is_featured=true&limit=8").then((r) => {
            const items = r.data.items || [];
            setShowcase(items);
            setFeatured(items);
            const outlets = ["Valsad Hub", "Surat Main", "Vapi Outlet", "Ahmedabad Central"];
            const yt = items.filter((b) => b.youtube_url).slice(0, 3).map((b, i) => ({
                id: b.id, youtube_url: b.youtube_url,
                title: `${b.name} Detailed Ride Review`, location: outlets[i % outlets.length],
            }));
            setYtItems(yt);
        });
        api.get("/bikes?is_upcoming=true&limit=6").then((r) => setUpcoming(r.data.items || []));
        api.get("/news?limit=3").then((r) => setNews(r.data || []));
    }, []);

    return (
        <div className="bg-white text-[#0A2540] overflow-x-hidden">
            {/* HERO */}
            <section id="buy" ref={heroRef} className="relative bg-white hero-glow">
                <motion.div
                    style={{ y: gridY, opacity: gridOpacity }}
                    className="absolute inset-0 -z-10 pointer-events-none"
                >
                    <div className="w-full h-full" style={{
                        backgroundImage: "linear-gradient(#0A2540 1px, transparent 1px), linear-gradient(90deg, #0A2540 1px, transparent 1px)",
                        backgroundSize: "60px 60px",
                    }} />
                </motion.div>

                {/* Floating crimson orb (parallax) */}
                <motion.div
                    style={{ y: heroOrbY }}
                    className="absolute top-32 right-[5%] w-72 h-72 rounded-full bg-gradient-to-br from-[#E31837]/25 to-transparent blur-3xl pointer-events-none -z-10 animate-float-y"
                />

                <div className="container-x py-8 md:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start lg:items-center min-h-0 relative">
                    <motion.div
                        className="lg:col-span-5 space-y-4 md:space-y-6"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        data-testid="hero-left"
                    >
                        <motion.span
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                            className="text-[11px] font-bold text-[#E31837] tracking-[0.18em] uppercase inline-block bg-[#E31837]/5 px-3 py-1 rounded-md"
                            data-testid="hero-eyebrow"
                        >
                            {cms.heroEyebrow}
                        </motion.span>

                        <h1 className="font-display tracking-tighter text-[#0A2540] uppercase leading-[0.95] text-4xl sm:text-5xl md:text-6xl lg:text-7xl">
                            {[cms.heroHeadlineLine1, cms.heroHeadlineLine2].map((line, i) => (
                                <motion.span
                                    key={`${line}-${i}`}
                                    initial={{ opacity: 0, y: 30, rotateX: -40 }}
                                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                                    transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                    className="block transform-gpu"
                                    style={{ transformStyle: "preserve-3d", transformOrigin: "50% 100%" }}
                                >
                                    {line}
                                </motion.span>
                            ))}
                            <motion.span
                                initial={{ opacity: 0, y: 30, rotateX: -40 }}
                                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                                transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                className="block text-[#E31837] transform-gpu"
                                style={{ transformStyle: "preserve-3d", transformOrigin: "50% 100%" }}
                            >
                                {cms.heroHeadlineAccent}
                            </motion.span>
                        </h1>

                        <motion.p
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
                            className="text-zinc-600 text-sm md:text-base leading-relaxed max-w-md"
                        >
                            {cms.heroSubcopy}
                        </motion.p>

                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="flex flex-col sm:flex-row gap-3 pt-2">
                            <MagneticButton strength={14}>
                                <Link to="/bikes" className="inline-flex items-center gap-2 bg-[#E31837] text-white font-bold text-xs uppercase tracking-[0.14em] px-7 py-3.5 rounded-xl shadow-lg shadow-[#E31837]/25 hover:bg-[#0A2540] hover:shadow-xl transition-all duration-300 group shine-overlay relative overflow-hidden" data-testid="hero-cta-primary">
                                    {cms.ctaPrimaryLabel}
                                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                                </Link>
                            </MagneticButton>
                            <Link to="/emi" className="inline-flex items-center gap-2 border border-zinc-300 text-[#0A2540] font-bold text-xs uppercase tracking-[0.14em] px-7 py-3.5 rounded-xl hover:bg-zinc-50 hover:border-[#0A2540] transition-all" data-testid="hero-cta-secondary">
                                {cms.ctaSecondaryLabel}
                            </Link>
                        </motion.div>

                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 sm:pt-6 max-w-md">
                            {[
                                { v: 45, suffix: "+", label: "Live Models", icon: Gauge },
                                { v: 20, suffix: "+", label: "Brands", icon: Activity },
                                { v: 120, suffix: "+", label: "Branches", icon: MapPin },
                            ].map((s) => {
                                const Icon = s.icon;
                                return (
                                    <div key={s.label} className="group">
                                        <Icon size={16} className="text-[#E31837] mb-1 opacity-60 group-hover:opacity-100 transition" />
                                        <p className="font-display text-3xl text-[#E31837]"><CountUp to={s.v} suffix={s.suffix} /></p>
                                        <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-400 font-bold mt-1">{s.label}</p>
                                    </div>
                                );
                            })}
                        </motion.div>
                    </motion.div>

                    <motion.div
                        className="lg:col-span-7"
                        initial={{ opacity: 0, x: 30, rotateY: 8 }}
                        animate={{ opacity: 1, x: 0, rotateY: 0 }}
                        transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                    >
                        <Viewer360 bikes={showcase} />
                    </motion.div>
                </div>
            </section>

            <ServiceGrid />

            {/* FEATURED — 3D scrolling cards */}
            <section id="inventory" className="py-12 sm:py-20 bg-[#F4F6F8] relative" data-testid="featured-section">
                <div className="container-x">
                    <div className="flex items-end justify-between mb-8 sm:mb-10 flex-wrap gap-3">
                        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E31837] font-bold">// Hot Right Now</p>
                            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-wider text-[#0A2540] mt-2 uppercase leading-none">Featured Bikes</h2>
                        </motion.div>
                        <Link to="/bikes?is_featured=true" className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 border border-[#0A2540] text-[#0A2540] text-[10px] sm:text-xs font-black uppercase tracking-[0.14em] hover:bg-[#0A2540] hover:text-white transition" data-testid="featured-view-all">View All <ArrowRight size={12} /></Link>
                    </div>
                    <div className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 perspective-1400">
                        {featured.map((b, i) => (
                            <motion.div
                                key={b.id}
                                initial={{ opacity: 0, y: 30, rotateY: -10 }}
                                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                                viewport={{ once: true, margin: "-60px" }}
                                whileHover={{ y: -10, rotateY: 4, scale: 1.02 }}
                                transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                                style={{ transformStyle: "preserve-3d" }}
                                className="flex-shrink-0 w-[260px] sm:w-[300px] lg:w-[320px] transform-gpu"
                            >
                                <BikeCard bike={b} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <ReelsMarquee />

            <YouTubeHub items={ytItems} />

            <TrustBlock />

            {/* UPCOMING */}
            {upcoming.length > 0 && (
                <section className="py-12 sm:py-20 bg-white" data-testid="upcoming-section">
                    <div className="container-x">
                        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8 sm:mb-10">
                            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E31837] font-bold">// Stay Tuned</p>
                            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-wider text-[#0A2540] mt-2 uppercase leading-none">Coming Soon</h2>
                        </motion.div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 perspective-1400">
                            {upcoming.map((b, i) => (
                                <motion.div
                                    key={b.id}
                                    initial={{ opacity: 0, y: 24, rotateX: -6 }}
                                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                                    viewport={{ once: true, margin: "-60px" }}
                                    transition={{ duration: 0.55, delay: i * 0.08 }}
                                    whileHover={{ y: -6 }}
                                    className="relative transform-gpu"
                                >
                                    <BikeCard bike={b} dimmed />
                                    <button onClick={() => { setNotifyBike(b); setNotifyOpen(true); }} className="absolute bottom-4 left-4 right-4 px-4 py-2 bg-[#E31837] text-white text-xs font-black uppercase tracking-[0.14em] rounded-full hover:bg-[#B81229] shadow-lg transition" data-testid={`notify-${b.id}`}>
                                        Notify Me
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* News */}
            {news.length > 0 && (
                <section className="py-12 sm:py-20 bg-[#F4F6F8]" data-testid="news-section">
                    <div className="container-x">
                        <div className="flex items-end justify-between mb-8 sm:mb-10 flex-wrap gap-3">
                            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                                <p className="text-[11px] uppercase tracking-[0.2em] text-[#E31837] font-bold">// Latest</p>
                                <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl tracking-wider text-[#0A2540] mt-2 uppercase leading-none">News & Blogs</h2>
                            </motion.div>
                            <Link to="/news" className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 border border-[#0A2540] text-[#0A2540] text-[10px] sm:text-xs font-black uppercase tracking-[0.14em] hover:bg-[#0A2540] hover:text-white transition" data-testid="news-view-all">View All <ArrowRight size={12} /></Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 perspective-1400">
                            {news.map((a, i) => (
                                <motion.div
                                    key={a.id}
                                    initial={{ opacity: 0, y: 26 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-60px" }}
                                    transition={{ duration: 0.55, delay: i * 0.1 }}
                                    whileHover={{ y: -8, rotateX: 3 }}
                                    style={{ transformStyle: "preserve-3d" }}
                                >
                                    <Link to={`/news/${a.slug}`} className="bike-card overflow-hidden block" data-testid={`news-${a.slug}`}>
                                        <div className="aspect-[16/10] bg-zinc-100 overflow-hidden">
                                            <img src={a.image} alt={a.title} className="w-full h-full object-cover hover:scale-110 transition-transform duration-700" />
                                        </div>
                                        <div className="p-5">
                                            <span className="inline-block px-2 py-1 bg-[#E31837]/10 text-[#E31837] text-[10px] font-black uppercase tracking-[0.14em]">{a.category}</span>
                                            <h3 className="font-display text-lg mt-3 leading-tight text-[#0A2540] tracking-wide uppercase">{a.title}</h3>
                                            <p className="text-sm text-zinc-500 mt-2 line-clamp-2">{a.excerpt}</p>
                                            <p className="text-xs text-zinc-400 mt-3">{a.author}</p>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <CTABlock cms={cms} />

            <LeadModal open={notifyOpen} onOpenChange={setNotifyOpen} intent="price_drop" bike={notifyBike} />
        </div>
    );
};

export default HomePage;
