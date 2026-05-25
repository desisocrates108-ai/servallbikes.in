import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { User } from "lucide-react";
import api from "@/lib/api";

const CATS = ["All", "Launches", "Reviews", "News", "Tips", "EV"];

const NewsPage = () => {
    const [news, setNews] = useState([]);
    const [params, setParams] = useSearchParams();
    const cat = params.get("category") || "All";

    const setCat = (c) => {
        const next = new URLSearchParams(params);
        if (c === "All") next.delete("category");
        else next.set("category", c);
        setParams(next);
    };

    useEffect(() => {
        const q = cat === "All" ? "" : `?category=${encodeURIComponent(cat)}`;
        api.get(`/news${q}`).then(r => setNews(r.data || []));
    }, [cat]);

    const featured = news[0];
    const rest = news.slice(1);

    return (
        <section className="container-x py-10" data-testid="news-page">
            <div className="mb-8">
                <span className="eyebrow">News & Blogs</span>
                <h1 className="font-display font-bold text-3xl md:text-4xl mt-3">Latest Stories</h1>
                <p className="text-sm text-[#4a4a52] mt-1">Reviews, tips, and announcements from India's bike world.</p>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
                {CATS.map(c => (
                    <button key={c} onClick={() => setCat(c)} className={`pill ${cat === c ? "active" : ""}`} data-testid={`news-cat-${c.toLowerCase()}`}>
                        {c}
                    </button>
                ))}
            </div>

            {featured && (
                <Link to={`/news/${featured.slug}`} className="bike-card overflow-hidden grid grid-cols-1 md:grid-cols-2 mb-8" data-testid="news-featured">
                    <div className="aspect-[16/10] md:aspect-auto bg-[#f3f4f6] overflow-hidden">
                        <img src={featured.image} alt={featured.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-6 md:p-8 flex flex-col justify-center">
                        <span className="chip chip-red text-[10px] w-fit">{featured.category}</span>
                        <h2 className="font-display font-bold text-2xl md:text-3xl mt-3 leading-tight">{featured.title}</h2>
                        <p className="text-[#4a4a52] mt-3">{featured.excerpt}</p>
                        <div className="flex items-center gap-3 mt-4 text-xs text-[#7a7a84]">
                            <span className="flex items-center gap-1"><User size={12} /> {featured.author}</span>
                        </div>
                    </div>
                </Link>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {rest.map(a => (
                    <Link key={a.id} to={`/news/${a.slug}`} className="bike-card overflow-hidden" data-testid={`news-${a.slug}`}>
                        <div className="aspect-[16/10] bg-[#f3f4f6] overflow-hidden">
                            <img src={a.image} alt={a.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="p-5">
                            <span className="chip chip-red text-[10px]">{a.category}</span>
                            <h3 className="font-display font-bold text-lg mt-3 leading-snug">{a.title}</h3>
                            <p className="text-sm text-[#4a4a52] mt-2 line-clamp-2">{a.excerpt}</p>
                            <p className="text-xs text-[#7a7a84] mt-3 flex items-center gap-1"><User size={12} /> {a.author}</p>
                        </div>
                    </Link>
                ))}
            </div>

            {news.length === 0 && (
                <div className="bike-card p-10 text-center text-[#7a7a84]">No articles in this category yet.</div>
            )}
        </section>
    );
};

export default NewsPage;
