import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Truck, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

/*
 * Global Action Modals — opened via window CustomEvent
 *   window.dispatchEvent(new CustomEvent('servall:open-modal', { detail: 'service' | 'tracker' }))
 * Mounted once in App.js so it works from anywhere (Navbar, HomePage, Footer).
 */
const ActionModals = () => {
    const [mode, setMode] = useState(null); // 'service' | 'tracker' | null
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    // Form state
    const [form, setForm] = useState({ name: "", phone: "", city: "", regOrBookingId: "" });

    useEffect(() => {
        const handler = (e) => {
            setMode(e.detail);
            setSuccess(false);
            setForm({ name: "", phone: "", city: "", regOrBookingId: "" });
        };
        window.addEventListener("servall:open-modal", handler);
        return () => window.removeEventListener("servall:open-modal", handler);
    }, []);

    const close = () => { setMode(null); setSuccess(false); };

    const submit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.phone.trim()) {
            toast.error("Name and phone are required");
            return;
        }
        setSubmitting(true);
        try {
            await api.post("/leads", {
                intent: mode === "service" ? "service_booking" : "delivery_tracker",
                name: form.name,
                phone: form.phone,
                city: form.city,
                bike_name: form.regOrBookingId,
            });
            setSuccess(true);
            toast.success(mode === "service" ? "Service slot request received" : "Tracking request received");
            setTimeout(close, 1800);
        } catch {
            toast.error("Something went wrong. Try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const isService = mode === "service";

    return (
        <AnimatePresence>
            {mode && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-zinc-950/70 backdrop-blur-md z-[200] flex items-center justify-center p-4"
                    onClick={close}
                    data-testid="action-modal-overlay"
                >
                    <motion.div
                        initial={{ scale: 0.92, y: 30, opacity: 0, rotateX: -8 }}
                        animate={{ scale: 1, y: 0, opacity: 1, rotateX: 0 }}
                        exit={{ scale: 0.92, y: 20, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 26 }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ transformStyle: "preserve-3d", perspective: 1000 }}
                        className="bg-white rounded-[28px] border border-zinc-200 p-7 md:p-9 max-w-md w-full shadow-2xl relative overflow-hidden"
                        data-testid={`action-modal-${mode}`}
                    >
                        {/* Decorative gradient */}
                        <div className={`absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl pointer-events-none ${isService ? "bg-[#E31837]/15" : "bg-yellow-400/30"}`} />

                        <button
                            onClick={close}
                            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 flex items-center justify-center transition z-10"
                            data-testid="action-modal-close"
                            aria-label="Close"
                        >
                            <X size={16} />
                        </button>

                        <AnimatePresence mode="wait">
                            {success ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="py-10 text-center space-y-4"
                                    data-testid="action-modal-success"
                                >
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }} className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <CheckCircle2 size={36} className="text-emerald-500" />
                                    </motion.div>
                                    <h3 className="font-display text-2xl tracking-wide text-[#0A2540] uppercase">
                                        {isService ? "Slot Booked" : "Tracking Live"}
                                    </h3>
                                    <p className="text-sm text-zinc-500">Our team will contact you on <span className="font-bold text-[#0A2540]">{form.phone}</span> within 15 minutes.</p>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    onSubmit={submit}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="space-y-4 relative"
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${isService ? "bg-[#E31837]/10 text-[#E31837]" : "bg-yellow-400/20 text-yellow-700"}`}>
                                            {isService ? <Zap size={20} /> : <Truck size={20} />}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#E31837]">// Express Channel</p>
                                            <h3 className="font-display text-xl tracking-wide text-[#0A2540] uppercase leading-tight">
                                                {isService ? "Book Service Showroom" : "Vehicle Delivery Tracker"}
                                            </h3>
                                        </div>
                                    </div>
                                    <p className="text-zinc-500 text-xs leading-relaxed pb-2">
                                        {isService
                                            ? "Secure an express maintenance slot at your nearest authorized outlet. Avg. response under 15 minutes."
                                            : "Track your factory-secured transit pipeline. Enter your booking reference to see real-time allocation status."}
                                    </p>

                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            placeholder="Full Name"
                                            className="col-span-2 input"
                                            data-testid="action-modal-name"
                                            required
                                        />
                                        <input
                                            value={form.phone}
                                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                            placeholder="Phone (10-digit)"
                                            className="input"
                                            data-testid="action-modal-phone"
                                            required
                                        />
                                        <input
                                            value={form.city}
                                            onChange={(e) => setForm({ ...form, city: e.target.value })}
                                            placeholder="City"
                                            className="input"
                                            data-testid="action-modal-city"
                                        />
                                        <input
                                            value={form.regOrBookingId}
                                            onChange={(e) => setForm({ ...form, regOrBookingId: e.target.value })}
                                            placeholder={isService ? "Registration No. (e.g. GJ15-AB-1234)" : "Booking Reference ID"}
                                            className="col-span-2 input"
                                            data-testid="action-modal-ref"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className={`w-full font-black uppercase text-xs tracking-[0.16em] py-4 rounded-xl transition-all flex items-center justify-center gap-2 ${
                                            isService
                                                ? "bg-[#E31837] text-white hover:bg-[#B81229] shadow-lg shadow-[#E31837]/20"
                                                : "bg-[#0A2540] text-white hover:bg-black shadow-lg shadow-[#0A2540]/20"
                                        } disabled:opacity-60`}
                                        data-testid="action-modal-submit"
                                    >
                                        {submitting && <Loader2 size={14} className="animate-spin" />}
                                        {isService ? "Secure Priority Slot →" : "Initialize Real-Time Tracking →"}
                                    </button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export const openActionModal = (mode) => {
    window.dispatchEvent(new CustomEvent("servall:open-modal", { detail: mode }));
};

export default ActionModals;
