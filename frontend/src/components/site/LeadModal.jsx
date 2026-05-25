import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import api from "@/lib/api";
import { toast } from "sonner";

const TITLES = {
    test_ride: "Book a Test Ride",
    price_drop: "Set Price Drop Alert",
    whatsapp_inquiry: "Get Best Deal",
    loan_inquiry: "Apply for Loan",
    general: "Get In Touch",
};

const LeadModal = ({ open, onOpenChange, intent = "general", bike }) => {
    const [form, setForm] = useState({ name: "", phone: "", email: "", city: "" });
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.phone) {
            toast.error("Name and phone are required");
            return;
        }
        setLoading(true);
        try {
            await api.post("/leads", {
                intent, ...form,
                bike_id: bike?.id || "",
                bike_name: bike?.name || "",
            });
            toast.success("Thanks! Our team will reach out shortly.");
            setForm({ name: "", phone: "", email: "", city: "" });
            onOpenChange(false);
        } catch (err) {
            toast.error("Failed to submit. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md rounded-2xl" data-testid="lead-modal">
                <DialogHeader>
                    <DialogTitle className="font-display text-2xl">{TITLES[intent] || TITLES.general}</DialogTitle>
                    <DialogDescription>
                        {bike ? <>For <strong>{bike.name}</strong> — </> : null}
                        Fill in your details and we'll get in touch within 30 minutes.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-3 mt-2">
                    <div>
                        <label className="label">Name *</label>
                        <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" data-testid="lead-name" />
                    </div>
                    <div>
                        <label className="label">Phone *</label>
                        <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98xxx xxxxx" data-testid="lead-phone" />
                    </div>
                    <div>
                        <label className="label">Email</label>
                        <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" data-testid="lead-email" />
                    </div>
                    <div>
                        <label className="label">City</label>
                        <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Your city" data-testid="lead-city" />
                    </div>
                    <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center" data-testid="lead-submit">
                        {loading ? "Submitting…" : "Submit"}
                    </button>
                    <p className="text-xs text-[#7a7a84] text-center pt-1">By submitting you agree to our Privacy Policy.</p>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default LeadModal;
