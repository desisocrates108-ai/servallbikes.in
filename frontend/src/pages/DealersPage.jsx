import React, { useEffect, useMemo, useState } from "react";
import { MapPin, Phone, Mail, Clock, Navigation } from "lucide-react";
import api from "@/lib/api";

const DealersPage = () => {
    const [dealers, setDealers] = useState([]);
    const [city, setCity] = useState("");
    const [brand, setBrand] = useState("");

    useEffect(() => {
        const params = new URLSearchParams();
        if (city) params.set("city", city);
        if (brand) params.set("brand", brand);
        api.get(`/dealers?${params.toString()}`).then(r => setDealers(r.data || []));
    }, [city, brand]);

    const cities = useMemo(() => Array.from(new Set(dealers.map(d => d.city))).sort(), [dealers]);
    const [allCities, setAllCities] = useState([]);
    const [allBrands, setAllBrands] = useState([]);

    useEffect(() => {
        api.get("/dealers").then(r => {
            setAllCities(Array.from(new Set((r.data || []).map(d => d.city))).sort());
            setAllBrands(Array.from(new Set((r.data || []).map(d => d.brand))).sort());
        });
    }, []);

    const grouped = useMemo(() => {
        const m = {};
        dealers.forEach(d => { (m[d.city] = m[d.city] || []).push(d); });
        return m;
    }, [dealers]);

    return (
        <section className="container-x py-10" data-testid="dealers-page">
            <div className="mb-8">
                <span className="eyebrow">Branch Locator</span>
                <h1 className="font-display font-bold text-3xl md:text-4xl mt-3">Find a Branch Near You</h1>
                <p className="text-sm text-[#4a4a52] mt-1">{dealers.length} branches across India.</p>
            </div>

            <div className="bike-card p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="dealers-filters">
                <div>
                    <label className="label">City</label>
                    <select className="input" value={city} onChange={(e) => setCity(e.target.value)} data-testid="dealer-city">
                        <option value="">All cities</option>
                        {allCities.map(c => <option key={c}>{c}</option>)}
                    </select>
                </div>
                <div>
                    <label className="label">Brand</label>
                    <select className="input" value={brand} onChange={(e) => setBrand(e.target.value)} data-testid="dealer-brand">
                        <option value="">All brands</option>
                        {allBrands.map(b => <option key={b}>{b}</option>)}
                    </select>
                </div>
            </div>

            {Object.keys(grouped).sort().map(cityName => (
                <div key={cityName} className="mb-10">
                    <h2 className="font-display font-bold text-2xl mb-4 flex items-center gap-2">
                        <MapPin size={18} className="text-[#ED1C24]" /> {cityName}
                        <span className="chip">{grouped[cityName].length}</span>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {grouped[cityName].map(d => (
                            <div key={d.id} className="bike-card p-5" data-testid={`dealer-${d.id}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="font-display font-bold text-base leading-tight">{d.name}</h3>
                                    <span className="chip chip-brand text-[10px]">{d.brand}</span>
                                </div>
                                <p className="text-sm text-[#4a4a52] mt-2 leading-relaxed flex gap-2">
                                    <MapPin size={14} className="flex-shrink-0 mt-0.5 text-[#7a7a84]" /> {d.address}
                                </p>
                                <p className="text-sm text-[#4a4a52] mt-2 flex items-center gap-2"><Clock size={14} className="text-[#7a7a84]" /> {d.working_hours}</p>
                                <p className="text-sm text-[#4a4a52] mt-1 flex items-center gap-2"><Phone size={14} className="text-[#7a7a84]" /> {d.phone}</p>
                                <p className="text-sm text-[#4a4a52] mt-1 flex items-center gap-2"><Mail size={14} className="text-[#7a7a84]" /> {d.email}</p>

                                <div className="mt-4 flex gap-2">
                                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}`} target="_blank" rel="noreferrer"
                                        className="btn btn-primary btn-sm flex-1 justify-center" data-testid={`dealer-directions-${d.id}`}>
                                        <Navigation size={14} /> Directions
                                    </a>
                                    <a href={`tel:${d.phone.replace(/\s/g, '')}`} className="btn btn-white btn-sm flex-1 justify-center" data-testid={`dealer-call-${d.id}`}>
                                        <Phone size={14} /> Call
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {dealers.length === 0 && (
                <div className="bike-card p-10 text-center text-[#7a7a84]">No branches found for this filter.</div>
            )}
        </section>
    );
};

export default DealersPage;
