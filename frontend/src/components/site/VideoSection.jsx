import React, { useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";
import api from "@/lib/api";
import { useSettings } from "@/contexts/SettingsContext";

const ReelCard = ({ video }) => {
    const ref = useRef(null);
    const [muted, setMuted] = useState(true);
    const [hovered, setHovered] = useState(false);

    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    v.play().catch(() => {});
                } else {
                    v.pause();
                }
            });
        }, { threshold: 0.3 });
        io.observe(v);
        return () => io.disconnect();
    }, []);

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="relative flex-shrink-0 w-[200px] md:w-[220px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#0f0f12] group shadow-lg"
            data-testid={`reel-${video.id}`}
        >
            <video
                ref={ref}
                src={video.video_url}
                poster={video.thumbnail || undefined}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onCanPlay={(e) => { e.currentTarget.play().catch(() => {}); }}
                className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Bottom gradient + title */}
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/30 to-transparent">
                <p className="text-white font-heading font-bold text-sm leading-tight">{video.title}</p>
            </div>
            {/* Hover play overlay */}
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${hovered ? "opacity-100" : "opacity-0"}`}>
                <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center backdrop-blur-sm">
                    <Play size={22} className="text-[#ED1C24] fill-[#ED1C24] ml-1" />
                </div>
            </div>
            {/* Mute toggle */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    const v = ref.current;
                    if (!v) return;
                    v.muted = !v.muted;
                    setMuted(v.muted);
                }}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80"
                data-testid={`reel-mute-${video.id}`}
                aria-label="Toggle mute"
            >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
        </div>
    );
};

const VideoSection = () => {
    const { settings } = useSettings();
    const [videos, setVideos] = useState([]);

    useEffect(() => {
        api.get("/videos?section=reels&is_active=true").then((r) => setVideos(r.data || []));
    }, []);

    if (!settings?.live_videos_enabled) return null;
    // Only show reels that have a direct video URL
    const reels = videos.filter((v) => v.video_url);
    if (reels.length === 0) return null;

    return (
        <section className="section-pad" data-testid="video-section">
            <div className="container-x">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <p className="section-eyebrow">Watch & Explore</p>
                        <h2 className="font-display text-4xl md:text-5xl mt-3 tracking-wider">Reviews & Reels</h2>
                    </div>
                </div>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
                    {reels.map((v) => <ReelCard key={v.id} video={v} />)}
                </div>
            </div>
        </section>
    );
};

export default VideoSection;
