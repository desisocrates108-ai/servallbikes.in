import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { User, ArrowLeft } from "lucide-react";
import api from "@/lib/api";

const NewsDetailPage = () => {
    const { slug } = useParams();
    const [article, setArticle] = useState(null);

    useEffect(() => {
        api.get(`/news/${slug}`).then(r => setArticle(r.data));
    }, [slug]);

    if (!article) return <div className="container-x py-20 text-center text-[#7a7a84]">Loading…</div>;

    return (
        <article className="container-x py-10 max-w-4xl" data-testid="news-detail-page">
            <Link to="/news" className="text-sm text-[#ED1C24] inline-flex items-center gap-1 mb-5"><ArrowLeft size={14} /> Back to News</Link>
            <span className="chip chip-red text-[10px]">{article.category}</span>
            <h1 className="font-display font-bold text-4xl md:text-5xl mt-4 leading-tight">{article.title}</h1>
            <p className="text-sm text-[#7a7a84] mt-3 flex items-center gap-2"><User size={14} /> {article.author}</p>

            <div className="aspect-[16/9] rounded-2xl overflow-hidden bike-card mt-6">
                <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
            </div>

            <p className="text-lg text-[#4a4a52] leading-relaxed mt-8 font-medium">{article.excerpt}</p>
            <div className="text-base text-[#4a4a52] leading-relaxed mt-4 whitespace-pre-line">{article.content}</div>
        </article>
    );
};

export default NewsDetailPage;
