import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";
import api, { ytEmbed, ytThumb } from "@/lib/api";
import { useSettings } from "@/contexts/SettingsContext";

const VideoSection = () => {
    const { settings } = useSettings();
    const [videos, setVideos] = useState([]);
    const [active, setActive] = useState(null);

    useEffect(() => {
        api.get("/videos?section=reels&is_active=true").then(r => setVideos(r.data || []));
    }, []);

    if (!settings?.live_videos_enabled) return null;
    if (videos.length === 0) return null;

    return (
        <section className="section-pad" data-testid="video-section">
            <div className="container-x">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <p className="section-eyebrow">Watch & Explore</p>
                        <h2 className="font-display text-4xl md:text-5xl mt-3 tracking-wider">Reviews & Reels</h2>
                    </div>
                </div>
                <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4">
                    {videos.map(v => (
                        <button key={v.id} onClick={() => setActive(v)}
                            className="relative flex-shrink-0 w-[260px] md:w-[300px] aspect-[9/16] rounded-2xl overflow-hidden group bike-card"
                            data-testid={`video-${v.id}`}>
                            <img src={v.thumbnail || ytThumb(v.youtube_url)} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4">
                                <p className="text-white font-display font-bold text-base leading-tight text-left">{v.title}</p>
                            </div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/95 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Play size={22} className="text-[#ED1C24] fill-[#ED1C24] ml-1" />
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {active && (
                <div onClick={() => setActive(null)} className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                    <div className="relative w-full max-w-3xl aspect-video">
                        <iframe className="w-full h-full rounded-2xl" src={`${ytEmbed(active.youtube_url)}?autoplay=1`} title={active.title} allow="autoplay; encrypted-media" allowFullScreen />
                    </div>
                </div>
            )}
        </section>
    );
};

export default VideoSection;
