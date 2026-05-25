import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Search, Filter as FilterIcon, X, ChevronDown, GitCompareArrows } from "lucide-react";
import api from "@/lib/api";
import BikeCard from "@/components/site/BikeCard";

const SUBS = {
    "Scooty & EV": ["110cc Scooty", "125cc Sport Scooty", "Electric Scooter"],
    "Motorcycle": ["125cc+", "150cc+", "200cc+", "350cc & Above"],
};

const SORTS = [
    { value: "popularity", label: "Popularity" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "rating", label: "Rating" },
    { value: "newest", label: "Newest" },
];

const BikesPage = () => {
    const [params, setParams] = useSearchParams();
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState([]);
    const [multi, setMulti] = useState(false);

    const limit = 12;

    const filters = useMemo(() => ({
        q: params.get("q") || "",
        category: params.get("category") || "",
        subcategory: params.get("subcategory") || "",
        fuel_type: params.get("fuel_type") || "",
        brand: params.get("brand") || "",
        price_min: params.get("price_min") || "",
        price_max: params.get("price_max") || "",
        sort: params.get("sort") || "popularity",
        is_featured: params.get("is_featured") || "",
        is_upcoming: params.get("is_upcoming") || "",
    }), [params]);

    useEffect(() => { api.get("/bikes/meta").then(r => setMeta(r.data)); }, []);

    useEffect(() => {
        const q = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => { if (v) q.set(k, v); });
        q.set("limit", String(limit));
        q.set("skip", String((page - 1) * limit));
        api.get(`/bikes?${q.toString()}`).then(r => {
            setItems(r.data.items || []);
            setTotal(r.data.total || 0);
        });
    }, [filters, page]);

    const setFilter = (k, v) => {
        const next = new URLSearchParams(params);
        if (v == null || v === "") next.delete(k);
        else next.set(k, v);
        // reset subcategory if category changes
        if (k === "category") next.delete("subcategory");
        setParams(next);
        setPage(1);
    };

    const toggleBrand = (b) => {
        const cur = (filters.brand || "").split(",").filter(Boolean);
        const next = cur.includes(b) ? cur.filter(x => x !== b) : [...cur, b];
        setFilter("brand", next.join(","));
    };

    const clearAll = () => { setParams({}); setPage(1); };

    const onCompare = (bike) => {
        const ids = JSON.parse(localStorage.getItem("compare_ids") || "[]");
        if (ids.includes(bike.id)) {
            navigate("/compare");
            return;
        }
        if (ids.length >= 3) { ids.shift(); }
        ids.push(bike.id);
        localStorage.setItem("compare_ids", JSON.stringify(ids));
        navigate("/compare");
    };

    const toggleSelect = (b) => {
        setSelected(s => {
            if (s.find(x => x.id === b.id)) return s.filter(x => x.id !== b.id);
            if (s.length >= 3) return s;
            return [...s, b];
        });
    };

    const goCompareSelected = () => {
        localStorage.setItem("compare_ids", JSON.stringify(selected.map(b => b.id)));
        navigate("/compare");
    };

    const brands = Object.keys(meta?.brands || {}).sort();
    const subs = filters.category ? (SUBS[filters.category] || []) : [];
    const pages = Math.max(1, Math.ceil(total / limit));

    return (
        <section className="container-x py-10" data-testid="bikes-page">
            <div className="flex items-end justify-between mb-6">
                <div>
                    <h1 className="font-display font-bold text-3xl md:text-4xl">Browse Bikes</h1>
                    <p className="text-sm text-[#4a4a52] mt-1">{total} models available</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => { setMulti(!multi); if (multi) setSelected([]); }}
                        className={`btn btn-sm ${multi ? "btn-primary" : "btn-white"}`} data-testid="toggle-multiselect">
                        <GitCompareArrows size={14} /> {multi ? "Done" : "Compare Mode"}
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bike-card p-5 mb-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Search */}
                    <div className="lg:col-span-4">
                        <label className="label">Search</label>
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7a7a84]" />
                            <input className="input pl-9" placeholder="Bike or brand name…" value={filters.q}
                                onChange={(e) => setFilter("q", e.target.value)} data-testid="filter-search" />
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        <label className="label">Category</label>
                        <select className="input" value={filters.category} onChange={(e) => setFilter("category", e.target.value)} data-testid="filter-category">
                            <option value="">All</option>
                            <option>Scooty & EV</option>
                            <option>Motorcycle</option>
                        </select>
                    </div>

                    {subs.length > 0 && (
                        <div className="lg:col-span-2">
                            <label className="label">Subcategory</label>
                            <select className="input" value={filters.subcategory} onChange={(e) => setFilter("subcategory", e.target.value)} data-testid="filter-subcategory">
                                <option value="">All</option>
                                {subs.map(s => <option key={s}>{s}</option>)}
                            </select>
                        </div>
                    )}

                    <div className="lg:col-span-2">
                        <label className="label">Fuel</label>
                        <select className="input" value={filters.fuel_type} onChange={(e) => setFilter("fuel_type", e.target.value)} data-testid="filter-fuel">
                            <option value="">All</option>
                            <option>Petrol</option>
                            <option>Electric</option>
                        </select>
                    </div>

                    <div className="lg:col-span-2">
                        <label className="label">Sort By</label>
                        <select className="input" value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)} data-testid="filter-sort">
                            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>

                    <div className="lg:col-span-3">
                        <label className="label">Min Price</label>
                        <input type="number" className="input" placeholder="0" value={filters.price_min} onChange={(e) => setFilter("price_min", e.target.value)} data-testid="filter-price-min" />
                    </div>
                    <div className="lg:col-span-3">
                        <label className="label">Max Price</label>
                        <input type="number" className="input" placeholder="500000" value={filters.price_max} onChange={(e) => setFilter("price_max", e.target.value)} data-testid="filter-price-max" />
                    </div>

                    <div className="lg:col-span-6">
                        <label className="label">Brands</label>
                        <div className="flex flex-wrap gap-2">
                            {brands.map(b => {
                                const active = (filters.brand || "").split(",").includes(b);
                                return (
                                    <button key={b} onClick={() => toggleBrand(b)}
                                        className={`pill ${active ? "active" : ""}`} data-testid={`filter-brand-${b.replace(/\s/g, '')}`}>
                                        {b} <span className="text-[10px] opacity-60">{meta?.brands?.[b] || 0}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {(filters.q || filters.category || filters.subcategory || filters.fuel_type || filters.brand || filters.price_min || filters.price_max || filters.is_featured || filters.is_upcoming) && (
                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-xs text-[#7a7a84]">Filters applied</p>
                        <button onClick={clearAll} className="text-xs text-[#ED1C24] font-semibold flex items-center gap-1" data-testid="filter-clear">
                            <X size={12} /> Clear all
                        </button>
                    </div>
                )}
            </div>

            {/* Grid */}
            {items.length === 0 ? (
                <div className="bike-card p-10 text-center">
                    <p className="text-[#4a4a52]">No bikes match your filters.</p>
                    <button onClick={clearAll} className="btn btn-primary mt-4">Reset filters</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map(b => (
                        <BikeCard key={b.id} bike={b}
                            onCompare={onCompare}
                            multiSelect={multi}
                            selected={!!selected.find(x => x.id === b.id)}
                            onToggleSelect={toggleSelect} />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8" data-testid="pagination">
                    <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="btn btn-white btn-sm disabled:opacity-40">Prev</button>
                    <span className="text-sm text-[#4a4a52]">Page {page} of {pages}</span>
                    <button onClick={() => setPage(Math.min(pages, page + 1))} disabled={page === pages} className="btn btn-white btn-sm disabled:opacity-40">Next</button>
                </div>
            )}

            {/* Sticky compare bar */}
            {multi && selected.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 bg-[#0f0f12] text-white rounded-full shadow-2xl px-5 py-3 flex items-center gap-4" data-testid="compare-sticky">
                    <span className="text-sm font-medium">{selected.length} selected</span>
                    <button onClick={goCompareSelected} disabled={selected.length < 2} className="btn btn-primary btn-sm" data-testid="compare-now">
                        Compare Now
                    </button>
                </div>
            )}
        </section>
    );
};

export default BikesPage;
