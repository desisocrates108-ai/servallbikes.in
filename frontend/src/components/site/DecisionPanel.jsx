import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Wallet, Bike, MapPin, ArrowRight } from "lucide-react";

const BUDGETS = [
    { label: "Under ₹50K", value: "50000" },
    { label: "₹50K–₹1L", value: "50000-100000" },
    { label: "₹1L–₹1.5L", value: "100000-150000" },
    { label: "₹1.5L–₹2.5L", value: "150000-250000" },
    { label: "Above ₹2.5L", value: "250000-9999999" },
];

const CATEGORIES = [
    "Scooty & EV", "Motorcycle", "Daily Commute", "Long Rides", "Performance", "Delivery/Work",
];

const USAGES = ["City", "Highway", "Both"];

const toggle = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];

const DecisionPanel = ({ ctaLabel = "Find Best Bike for Me" }) => {
    const [budgets, setBudgets] = useState([]);
    const [cats, setCats] = useState([]);
    const [usages, setUsages] = useState([]);
    const navigate = useNavigate();

    const onSubmit = () => {
        const params = new URLSearchParams();
        if (budgets.length) {
            const ranges = budgets.map(b => {
                const [a, c] = b.split("-");
                return [parseInt(a), c ? parseInt(c) : parseInt(a)];
            });
            const minVal = Math.min(...ranges.map(r => r[0]));
            const maxVal = Math.max(...ranges.map(r => r[1]));
            if (minVal > 0) params.set("price_min", "0");
            params.set("price_max", String(maxVal));
        }
        if (cats.includes("Scooty & EV")) params.set("category", "Scooty & EV");
        if (cats.includes("Motorcycle")) params.set("category", "Motorcycle");
        if (cats.length) params.set("usecase", cats.join(","));
        if (usages.length) params.set("usage", usages.join(","));
        navigate(`/bikes?${params.toString()}`);
    };

    return (
        <div className="bg-white border border-[#e5e7eb] rounded-[20px] p-5 md:p-6 shadow-[0_10px_30px_-10px_rgba(15,15,18,0.08)]" data-testid="decision-panel">
            <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ED1C24] to-[#C0151B] flex items-center justify-center text-white">
                    <Sparkles size={16} />
                </div>
                <div>
                    <h3 className="font-heading font-bold text-base text-[#0f0f12] leading-tight">Find your perfect bike in 10 seconds</h3>
                    <p className="text-xs text-[#7a7a84] mt-0.5">Tell us your budget and usage — we'll filter the best bikes for you.</p>
                </div>
            </div>

            <div className="mb-4">
                <p className="label flex items-center gap-1.5"><Wallet size={11} className="text-[#ED1C24]" /> Budget</p>
                <div className="flex flex-wrap gap-2">
                    {BUDGETS.map(b => (
                        <button key={b.value}
                            onClick={() => setBudgets(toggle(budgets, b.value))}
                            className={`pill ${budgets.includes(b.value) ? "active" : ""}`}
                            data-testid={`dp-budget-${b.value}`}>
                            {b.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-4">
                <p className="label flex items-center gap-1.5"><Bike size={11} className="text-[#ED1C24]" /> Category</p>
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(c => (
                        <button key={c}
                            onClick={() => setCats(toggle(cats, c))}
                            className={`pill ${cats.includes(c) ? "active" : ""}`}
                            data-testid={`dp-cat-${c.replace(/[^A-Za-z]/g, '').toLowerCase()}`}>
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-5">
                <p className="label flex items-center gap-1.5"><MapPin size={11} className="text-[#ED1C24]" /> Usage</p>
                <div className="flex flex-wrap gap-2">
                    {USAGES.map(u => (
                        <button key={u}
                            onClick={() => setUsages(toggle(usages, u))}
                            className={`pill ${usages.includes(u) ? "active" : ""}`}
                            data-testid={`dp-usage-${u.toLowerCase()}`}>
                            {u}
                        </button>
                    ))}
                </div>
            </div>

            <button onClick={onSubmit} className="btn btn-primary w-full justify-center" data-testid="decision-submit">
                {ctaLabel} <ArrowRight size={16} />
            </button>
        </div>
    );
};

export default DecisionPanel;
