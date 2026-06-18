import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Youtube, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import api from "@/lib/api";

const ytEmbed = (u) => {
    if (!u) return null;
    const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? `https://www.youtube.com/embed/${m[1]}?rel=0` : null;
};

const YouTubeHubPage = () => {
    const [items, setItems] = useState(null);  // null = loading, [] = empty, [...] = ready

    useEffect(() => {
        document.title = "YouTube Hub — Servall Bikes";
        api.get("/videos?section=youtube&is_active=true")
            .then((r) => {
                const data = (r.data || [])
                    .filter((v) => v.is_active && v.youtube_url)
                    .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))
                    .slice(0, 10);
                setItems(data);
            })
            .catch(() => setItems([]));
    }, []);

    return (
        <div className="bg-white text-[#0A2540] min-h-[80vh]" data-testid="youtube-hub-page">
            {/* Header */}
            <section className="bg-gradient-to-br from-[#0A2540] via-[#142b4d] to-[#0A2540] text-white py-14 sm:py-20 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E31837]/20 blur-3xl pointer-events-none" />
                <div className="container-x relative">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-3xl">
                        <p className="inline-flex items-center gap-2 text-[11px] font-bold text-[#FFD400] tracking-[0.22em] uppercase mb-3">
                            <Youtube size={14} /> Servall Cinematic Logs
                        </p>
                        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-wider uppercase leading-none">YouTube Video Hub</h1>
                        <p className="text-zinc-300 text-sm sm:text-base mt-4 max-w-2xl">
                            Detailed bike walkarounds, exhaust sound notes, expert comparisons, and factory walk-throughs — direct from the Servall studio channels.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Grid */}
            <section className="container-x py-12 sm:py-16">
                {items === null ? (
                    <div className="flex items-center justify-center py-24 text-zinc-400" data-testid="yt-page-loading">
                        <Loader2 className="animate-spin mr-2" size={18} /> Loading videos…
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center py-20" data-testid="yt-page-empty">
                        <Youtube size={48} className="mx-auto text-zinc-300 mb-4" />
                        <h2 className="font-display text-2xl text-zinc-700">No videos uploaded yet</h2>
                        <p className="text-sm text-zinc-500 mt-2">The Servall team is curating the next batch of cinematic walkthroughs. Check back soon.</p>
                        <Link to="/" className="inline-flex items-center gap-1.5 mt-6 text-[11px] font-black uppercase tracking-[0.18em] text-[#E31837] hover:gap-2 transition-all" data-testid="yt-page-back-home">
                            ← Back to Home
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center justify-between mb-8 flex-wrap gap-3 border-l-4 border-[#E31837] pl-4">
                            <div>
                                <p className="text-[11px] font-bold text-[#E31837] tracking-[0.22em] uppercase">// Showing {items.length} of max 10</p>
                                <h2 className="font-display text-2xl sm:text-3xl tracking-wider text-[#0A2540] uppercase mt-1">Latest Drops</h2>
                            </div>
                            <Link to="/bikes" className="hidden sm:inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-[0.18em] text-[#0A2540] hover:text-[#E31837] transition-colors" data-testid="yt-page-cta-bikes">
                                Browse Bikes Catalogue <ArrowRight size={12} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                            {items.map((v, i) => {
                                const src = ytEmbed(v.youtube_url);
                                if (!src) return null;
                                return (
                                    <motion.div
                                        key={v.id}
                                        initial={{ opacity: 0, y: 18 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: i * 0.05 }}
                                        className="group flex flex-col bg-[#F4F6F8] rounded-2xl border border-zinc-200/70 overflow-hidden hover:shadow-[0_24px_56px_-20px_rgba(227,24,55,0.3)] transition-shadow"
                                        data-testid={`yt-page-card-${v.id}`}
                                    >
                                        <div className="w-full aspect-video bg-zinc-900 relative">
                                            <iframe
                                                className="w-full h-full"
                                                src={src}
                                                title={v.title}
                                                loading="lazy"
                                                allow="encrypted-media; picture-in-picture"
                                                allowFullScreen
                                                sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                                            />
                                        </div>
                                        <div className="p-4 sm:p-5 bg-white border-t border-zinc-100 flex flex-col gap-2 flex-1">
                                            <h3 className="text-sm font-black text-[#0A2540] uppercase tracking-tight leading-snug group-hover:text-[#E31837] transition-colors line-clamp-2" data-testid={`yt-page-title-${v.id}`}>
                                                {v.title}
                                            </h3>
                                            <a
                                                href={v.youtube_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-auto pt-2 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400 group-hover:text-[#0A2540] transition-colors"
                                                data-testid={`yt-page-launch-${v.id}`}
                                            >
                                                <Youtube size={12} /> Open on YouTube →
                                            </a>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default YouTubeHubPage;
