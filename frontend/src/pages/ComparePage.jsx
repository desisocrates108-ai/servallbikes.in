import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { X, Plus, Check } from "lucide-react";
import api, { formatPriceRange } from "@/lib/api";

const ROWS = [
    { key: "price_min", label: "Price (min)", fmt: (v) => `₹${v?.toLocaleString("en-IN")}` },
    { key: "fuel_type", label: "Fuel Type" },
    { key: "engine_cc", label: "Engine", fmt: (v) => v ? `${v} cc` : "—" },
    { key: "power_bhp", label: "Power", fmt: (v) => `${v} bhp` },
    { key: "torque_nm", label: "Torque", fmt: (v) => `${v} Nm` },
    { key: "top_speed", label: "Top Speed", fmt: (v) => `${v} km/h` },
    { key: "mileage", label: "Mileage", fmt: (v) => v ? `${v} kmpl` : "—" },
    { key: "range_km", label: "Range", fmt: (v) => v ? `${v} km` : "—" },
    { key: "battery_kwh", label: "Battery", fmt: (v) => v ? `${v} kWh` : "—" },
    { key: "weight", label: "Weight", fmt: (v) => `${v} kg` },
    { key: "fuel_tank", label: "Fuel Tank", fmt: (v) => v ? `${v} L` : "—" },
    { key: "abs", label: "ABS", fmt: (v) => v ? "Yes" : "No" },
    { key: "bluetooth", label: "Bluetooth", fmt: (v) => v ? "Yes" : "No" },
    { key: "rating", label: "Rating", fmt: (v) => `${v?.toFixed(1)} / 5` },
];

const ComparePage = () => {
    const [params] = useSearchParams();
    const [bikes, setBikes] = useState([]);
    const [pool, setPool] = useState([]);
    const [showAdd, setShowAdd] = useState(false);

    const ids = useMemo(() => {
        const fromUrl = params.get("ids");
        if (fromUrl) return fromUrl.split(",").filter(Boolean);
        const stored = JSON.parse(localStorage.getItem("compare_ids") || "[]");
        return stored;
    }, [params]);

    useEffect(() => {
        if (ids.length === 0) { setBikes([]); return; }
        Promise.all(ids.map(id => api.get(`/bikes/${id}`).then(r => r.data).catch(() => null)))
            .then(list => setBikes(list.filter(Boolean)));
    }, [ids]);

    useEffect(() => {
        api.get("/bikes?limit=100").then(r => setPool(r.data.items || []));
    }, []);

    const remove = (id) => {
        const next = bikes.filter(b => b.id !== id);
        setBikes(next);
        localStorage.setItem("compare_ids", JSON.stringify(next.map(b => b.id)));
    };

    const add = (b) => {
        if (bikes.length >= 3) return;
        const next = [...bikes, b];
        setBikes(next);
        localStorage.setItem("compare_ids", JSON.stringify(next.map(x => x.id)));
        setShowAdd(false);
    };

    return (
        <section className="container-x py-10" data-testid="compare-page">
            <div className="mb-6">
                <span className="eyebrow">Side-by-side</span>
                <h1 className="font-display font-bold text-3xl md:text-4xl mt-3">Compare Bikes</h1>
                <p className="text-sm text-[#4a4a52] mt-1">Add up to 3 bikes and see the differences instantly.</p>
            </div>

            {bikes.length === 0 ? (
                <div className="bike-card p-10 text-center">
                    <p className="text-[#4a4a52] mb-4">No bikes selected yet.</p>
                    <Link to="/bikes" className="btn btn-primary">Browse Bikes</Link>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full" data-testid="compare-table">
                        <thead>
                            <tr>
                                <th className="text-left p-3 text-xs uppercase tracking-wider text-[#7a7a84] w-40">Specification</th>
                                {bikes.map(b => (
                                    <th key={b.id} className="p-3 align-top min-w-[220px]">
                                        <div className="bike-card p-3 relative">
                                            <button onClick={() => remove(b.id)} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#fafafa] hover:bg-[#ED1C24] hover:text-white flex items-center justify-center" data-testid={`compare-remove-${b.id}`}>
                                                <X size={14} />
                                            </button>
                                            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#f3f4f6] mb-3">
                                                <img src={b.image} alt={b.name} className="w-full h-full object-cover" />
                                            </div>
                                            <p className="text-[10px] uppercase text-[#7a7a84]">{b.brand}</p>
                                            <p className="font-display font-bold text-sm leading-tight">{b.name}</p>
                                            <p className="font-display font-bold text-[#ED1C24] mt-1 text-sm">{formatPriceRange(b.price_min, b.price_max)}</p>
                                            <Link to={`/bikes/${b.id}`} className="btn btn-white btn-sm w-full justify-center mt-2">View</Link>
                                        </div>
                                    </th>
                                ))}
                                {bikes.length < 3 && (
                                    <th className="p-3 align-top min-w-[220px]">
                                        <button onClick={() => setShowAdd(true)} className="bike-card aspect-[4/5] flex flex-col items-center justify-center text-[#7a7a84] hover:text-[#ED1C24] hover:border-[#ED1C24] w-full" data-testid="compare-add-slot">
                                            <Plus size={32} />
                                            <span className="mt-2 text-sm font-medium">Add Bike</span>
                                        </button>
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {ROWS.map(r => (
                                <tr key={r.key} className="border-t border-[#e5e7eb]">
                                    <td className="p-3 text-xs font-semibold text-[#7a7a84] uppercase">{r.label}</td>
                                    {bikes.map(b => {
                                        const v = b[r.key];
                                        return (
                                            <td key={b.id} className="p-3 text-sm text-[#0f0f12] font-medium">
                                                {r.fmt ? r.fmt(v) : (v ?? "—")}
                                            </td>
                                        );
                                    })}
                                    {bikes.length < 3 && <td />}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add modal */}
            {showAdd && (
                <div onClick={() => setShowAdd(false)} className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6" data-testid="compare-add-modal">
                        <h3 className="font-display font-bold text-xl mb-4">Add a bike</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {pool.filter(p => !bikes.find(b => b.id === p.id)).map(b => (
                                <button key={b.id} onClick={() => add(b)} className="text-left bike-card p-2 hover:border-[#ED1C24]" data-testid={`compare-add-${b.id}`}>
                                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#f3f4f6] mb-2">
                                        <img src={b.image} alt={b.name} className="w-full h-full object-cover" />
                                    </div>
                                    <p className="text-[10px] uppercase text-[#7a7a84]">{b.brand}</p>
                                    <p className="font-display font-bold text-xs">{b.name}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default ComparePage;
