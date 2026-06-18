import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

const ContactPage = () => {
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", consent: false });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const validate = () => {
        if (!form.name.trim()) return "Please enter your name";
        if (!form.email.trim()) return "Please enter your email";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Please enter a valid email";
        if (!form.subject.trim()) return "Please enter a subject";
        if (!form.message.trim()) return "Please enter your message";
        if (!form.consent) return "Please accept the consent checkbox";
        return null;
    };

    const submit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (err) { toast.error(err); return; }
        setSubmitting(true);
        try {
            await api.post("/contact", form);
            setSuccess(true);
            toast.success("Message sent · we'll reply within 24 hours");
            setForm({ name: "", email: "", subject: "", message: "", consent: false });
        } catch {
            toast.error("Could not send message. Please try again.");
        } finally { setSubmitting(false); }
    };

    return (
        <div className="bg-white text-[#0A2540] min-h-screen" data-testid="contact-page">
            {/* HEADER */}
            <section className="bg-[#0A2540] text-white py-16 md:py-20 px-4 sm:px-6 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E31837]/20 blur-3xl pointer-events-none" />
                <div className="container-x relative">
                    <p className="text-[11px] font-bold text-[#E31837] tracking-[0.2em] uppercase mb-3">// Get in Touch</p>
                    <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight uppercase leading-none">Contact Us</h1>
                    <p className="text-zinc-300 mt-3 max-w-xl text-sm sm:text-base">Questions about AMC plans, franchise opportunities, or service bookings? Drop us a message — we respond within 24 hours.</p>
                </div>
            </section>

            {/* MAIN GRID */}
            <section className="container-x py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                {/* LEFT: contact info */}
                <aside className="lg:col-span-4 space-y-4">
                    <div className="bike-card p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#E31837]/10 text-[#E31837] flex items-center justify-center"><Mail size={18} /></div>
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Email</p>
                                <a href="mailto:info@servall.in" className="text-sm font-bold hover:text-[#E31837] transition" data-testid="contact-email">info@servall.in</a>
                            </div>
                        </div>
                    </div>
                    <div className="bike-card p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#E31837]/10 text-[#E31837] flex items-center justify-center"><Phone size={18} /></div>
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.16em] text-zinc-500">WhatsApp</p>
                                <a href="https://wa.me/919005009500" target="_blank" rel="noopener noreferrer" className="text-sm font-bold hover:text-[#E31837] transition" data-testid="contact-phone">+91 90050 09500</a>
                            </div>
                        </div>
                    </div>
                    <div className="bike-card p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#E31837]/10 text-[#E31837] flex items-center justify-center"><MapPin size={18} /></div>
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Visit Us</p>
                                <p className="text-sm font-bold">Servall Automotive Pvt Ltd<br />Gujarat, India</p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* RIGHT: form */}
                <div className="lg:col-span-8">
                    {success ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bike-card p-10 text-center"
                            data-testid="contact-success"
                        >
                            <CheckCircle2 size={56} className="text-emerald-500 mx-auto mb-4" />
                            <h2 className="font-display text-3xl tracking-wide uppercase">Message Received</h2>
                            <p className="text-zinc-500 mt-2 max-w-md mx-auto">Thank you for reaching out. Our team will get back to you within 24 hours on the email you provided.</p>
                            <button onClick={() => setSuccess(false)} className="btn btn-white btn-sm mt-6" data-testid="contact-send-another">Send another message</button>
                        </motion.div>
                    ) : (
                        <form onSubmit={submit} className="bike-card p-6 sm:p-8 space-y-4" data-testid="contact-form">
                            <h2 className="font-display text-2xl sm:text-3xl tracking-wide uppercase mb-2">Send Us a Message</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Name <span className="text-[#E31837]">*</span></label>
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="input"
                                        placeholder="Your full name"
                                        data-testid="contact-name"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label">Email <span className="text-[#E31837]">*</span></label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        className="input"
                                        placeholder="you@example.com"
                                        data-testid="contact-email-input"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="label">Subject <span className="text-[#E31837]">*</span></label>
                                <input
                                    type="text"
                                    value={form.subject}
                                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                    className="input"
                                    placeholder="What is this about?"
                                    data-testid="contact-subject"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Message <span className="text-[#E31837]">*</span></label>
                                <textarea
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    className="input min-h-[140px]"
                                    rows={6}
                                    placeholder="Tell us how we can help..."
                                    data-testid="contact-message"
                                    required
                                />
                            </div>
                            <label className="flex items-start gap-2 text-xs text-zinc-600 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={form.consent}
                                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                                    className="mt-1"
                                    data-testid="contact-consent"
                                />
                                <span>I agree to be contacted by Servall Bikes about my inquiry and confirm I have read the <a href="/privacy" className="text-[#E31837] underline">Privacy Policy</a>.</span>
                            </label>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn btn-primary w-full sm:w-auto justify-center"
                                data-testid="contact-submit"
                            >
                                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                {submitting ? "Sending..." : "Send Message"}
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </div>
    );
};

export default ContactPage;
