import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, X, ChevronRight } from "lucide-react";
import { useSettings } from "@/contexts/SettingsContext";

const STEPS = [
    {
        key: "budget",
        title: "What's your budget?",
        options: [
            { label: "Under ₹1L", value: { price_max: "100000" } },
            { label: "₹1L–₹2L", value: { price_min: "100000", price_max: "200000" } },
            { label: "₹2L–₹3L", value: { price_min: "200000", price_max: "300000" } },
            { label: "Above ₹3L", value: { price_min: "300000" } },
        ],
    },
    {
        key: "category",
        title: "Scooter or Motorcycle?",
        options: [
            { label: "Scooty & EV", value: { category: "Scooty & EV" } },
            { label: "Motorcycle", value: { category: "Motorcycle" } },
            { label: "Either", value: {} },
        ],
    },
    {
        key: "fuel",
        title: "Petrol or Electric?",
        options: [
            { label: "Petrol", value: { fuel_type: "Petrol" } },
            { label: "Electric", value: { fuel_type: "Electric" } },
            { label: "Both OK", value: {} },
        ],
    },
];

const ConfusedWidget = () => {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const navigate = useNavigate();
    const { settings } = useSettings();
    const wa = (settings?.social_whatsapp || "").replace(/\D/g, "");

    const choose = (val) => {
        const merged = { ...answers, ...val };
        if (step < STEPS.length - 1) {
            setAnswers(merged);
            setStep(step + 1);
        } else {
            // last step → navigate
            const params = new URLSearchParams(merged);
            navigate(`/bikes?${params.toString()}`);
            setOpen(false);
            setStep(0);
            setAnswers({});
        }
    };

    const reset = () => { setStep(0); setAnswers({}); };

    return (
        <>
            {/* Floating button */}
            <button onClick={() => setOpen(!open)}
                className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#ED1C24] hover:bg-[#C0151B] text-white pl-3 pr-4 py-3 rounded-full shadow-2xl transition-all hover:scale-105 font-display font-semibold text-sm"
                data-testid="confused-widget-button"
                aria-label="Confused? Help me!">
                <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <MessageCircle size={18} />
                </span>
                <span className="hidden sm:inline">Confused? Help me!</span>
            </button>

            {/* Popup */}
            {open && (
                <div className="fixed bottom-24 right-6 z-40 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-[#e5e7eb] overflow-hidden animate-fade-up" data-testid="confused-widget-popup">
                    <div className="flex items-center justify-between p-4 border-b border-[#e5e7eb] bg-[#fafafa]">
                        <div>
                            <p className="font-display font-bold">Find Your Ride</p>
                            <p className="text-xs text-[#7a7a84]">Step {step + 1} of {STEPS.length}</p>
                        </div>
                        <button onClick={() => { setOpen(false); reset(); }} className="p-1 hover:bg-[#f3f4f6] rounded" data-testid="confused-close">
                            <X size={18} />
                        </button>
                    </div>
                    <div className="p-4">
                        <p className="font-display font-semibold mb-3">{STEPS[step].title}</p>
                        <div className="flex flex-col gap-2">
                            {STEPS[step].options.map((o, i) => (
                                <button key={i} onClick={() => choose(o.value)}
                                    className="flex items-center justify-between p-3 border border-[#e5e7eb] rounded-xl hover:border-[#ED1C24] hover:text-[#ED1C24] transition-colors text-left"
                                    data-testid={`confused-opt-${step}-${i}`}>
                                    <span className="text-sm font-medium">{o.label}</span>
                                    <ChevronRight size={16} />
                                </button>
                            ))}
                        </div>
                        {wa && (
                            <a href={`https://wa.me/${wa}?text=Hi%20Servall%20Bikes,%20I%20need%20help%20finding%20a%20bike`} target="_blank" rel="noreferrer"
                                className="mt-3 flex items-center justify-center gap-2 text-sm w-full p-3 bg-[#10B981] text-white rounded-xl hover:bg-[#0e9d6e]" data-testid="confused-whatsapp">
                                <MessageCircle size={16} /> Chat on WhatsApp
                            </a>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default ConfusedWidget;
