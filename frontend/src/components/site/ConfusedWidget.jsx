import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, X, ChevronRight, HelpCircle } from "lucide-react";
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
            {/* Floating pill button (white bg, red border) */}
            <button onClick={() => setOpen(!open)}
                className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-white border-2 border-[#ED1C24] text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white pl-4 pr-5 py-3 rounded-full shadow-[0_12px_30px_rgba(237,28,36,0.25)] transition-all hover:scale-105 font-heading font-semibold text-sm"
                data-testid="confused-widget-button"
                aria-label="Confused? Help me decide">
                <span className="relative flex w-2 h-2">
                    <span className="absolute inset-0 rounded-full bg-[#ED1C24] animate-ping opacity-60" />
                    <span className="relative rounded-full bg-[#ED1C24] w-2 h-2" />
                </span>
                <HelpCircle size={16} />
                <span className="hidden sm:inline">Confused? Help me decide</span>
                <span className="sm:hidden">Help</span>
            </button>

            {open && (
                <div className="fixed bottom-24 right-6 z-40 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-[#e5e7eb] overflow-hidden animate-fade-up" data-testid="confused-widget-popup">
                    <div className="flex items-center justify-between p-4 border-b border-[#e5e7eb] bg-gradient-to-r from-[#ED1C24] to-[#C0151B] text-white">
                        <div>
                            <p className="font-heading font-bold">Find Your Ride</p>
                            <p className="text-xs opacity-90">Step {step + 1} of {STEPS.length}</p>
                        </div>
                        <button onClick={() => { setOpen(false); reset(); }} className="p-1 hover:bg-white/20 rounded" data-testid="confused-close">
                            <X size={18} />
                        </button>
                    </div>
                    <div className="p-4">
                        <p className="font-heading font-bold mb-3 text-[#0f0f12]">{STEPS[step].title}</p>
                        <div className="flex flex-col gap-2">
                            {STEPS[step].options.map((o, i) => (
                                <button key={i} onClick={() => choose(o.value)}
                                    className="flex items-center justify-between p-3 border border-[#e5e7eb] rounded-xl hover:border-[#ED1C24] hover:text-[#ED1C24] hover:bg-[#fff5f5] transition-colors text-left"
                                    data-testid={`confused-opt-${step}-${i}`}>
                                    <span className="text-sm font-medium">{o.label}</span>
                                    <ChevronRight size={16} />
                                </button>
                            ))}
                        </div>
                        {wa && (
                            <a href={`https://wa.me/${wa}?text=Hi%20Servall%20Bikes,%20I%20need%20help%20finding%20a%20bike`} target="_blank" rel="noreferrer"
                                className="mt-3 flex items-center justify-center gap-2 text-sm w-full p-3 bg-[#25D366] text-white rounded-xl hover:bg-[#1ea952] font-heading font-semibold" data-testid="confused-whatsapp">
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
