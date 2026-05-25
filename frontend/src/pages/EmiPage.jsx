import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { IndianRupee, TrendingUp } from "lucide-react";
import LeadModal from "@/components/site/LeadModal";

const EmiPage = () => {
    const [params] = useSearchParams();
    const initial = parseInt(params.get("price") || "150000");
    const [price, setPrice] = useState(initial);
    const [rate, setRate] = useState(14);
    const [tenure, setTenure] = useState(24);
    const [leadOpen, setLeadOpen] = useState(false);

    const calc = useMemo(() => {
        const down = Math.round(price * 0.15);
        const loan = price - down;
        const r = rate / 12 / 100;
        const n = tenure;
        const monthly = (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = monthly * n;
        const interestAmt = total - loan;
        // Year-wise breakdown
        let balance = loan;
        const yearly = [];
        let yearPrincipal = 0, yearInterest = 0;
        for (let i = 1; i <= n; i++) {
            const interestI = balance * r;
            const principalI = monthly - interestI;
            balance -= principalI;
            yearPrincipal += principalI;
            yearInterest += interestI;
            if (i % 12 === 0 || i === n) {
                yearly.push({
                    year: Math.ceil(i / 12),
                    principal: Math.round(yearPrincipal),
                    interest: Math.round(yearInterest),
                    balance: Math.max(0, Math.round(balance)),
                });
                yearPrincipal = 0; yearInterest = 0;
            }
        }
        return {
            down, loan,
            monthly: Math.round(monthly),
            total: Math.round(total),
            interestAmt: Math.round(interestAmt),
            yearly,
        };
    }, [price, rate, tenure]);

    const fmt = (n) => `₹${n?.toLocaleString("en-IN")}`;

    return (
        <section className="container-x py-10" data-testid="emi-page">
            <div className="mb-8">
                <span className="eyebrow">Plan your purchase</span>
                <h1 className="font-display font-bold text-3xl md:text-4xl mt-3">EMI Calculator</h1>
                <p className="text-sm text-[#4a4a52] mt-1">15% down payment, 14% default interest. Calculated instantly.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Inputs */}
                <div className="lg:col-span-2 bike-card p-6">
                    <h2 className="font-display font-bold text-lg mb-5">Loan details</h2>

                    <div className="mb-5">
                        <label className="label">Bike Price</label>
                        <input type="number" value={price} onChange={(e) => setPrice(parseInt(e.target.value) || 0)} className="input" data-testid="emi-price" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                        <div className="p-4 rounded-xl bg-[#fafafa] border border-[#e5e7eb]">
                            <p className="label mb-1">Down Payment (15% fixed)</p>
                            <p className="font-display font-bold text-xl" data-testid="emi-down">{fmt(calc.down)}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-[#fafafa] border border-[#e5e7eb]">
                            <p className="label mb-1">Loan Amount</p>
                            <p className="font-display font-bold text-xl" data-testid="emi-loan">{fmt(calc.loan)}</p>
                        </div>
                    </div>

                    <div className="mb-5">
                        <div className="flex items-center justify-between mb-2">
                            <label className="label mb-0">Interest Rate (p.a.)</label>
                            <span className="font-display font-bold text-[#ED1C24]" data-testid="emi-rate-value">{rate}%</span>
                        </div>
                        <input type="range" min="8" max="24" step="0.5" value={rate} onChange={(e) => setRate(parseFloat(e.target.value))} data-testid="emi-rate" />
                    </div>

                    <div className="mb-2">
                        <label className="label">Loan Tenure</label>
                        <select className="input" value={tenure} onChange={(e) => setTenure(parseInt(e.target.value))} data-testid="emi-tenure">
                            {[18, 24, 30, 36].map(t => <option key={t} value={t}>{t} months</option>)}
                        </select>
                    </div>
                </div>

                {/* Results */}
                <div className="bike-card p-6 bg-gradient-to-br from-[#ED1C24] to-[#C0151B] text-white">
                    <div className="flex items-center gap-2 mb-3">
                        <IndianRupee size={18} />
                        <p className="text-sm uppercase font-display font-bold tracking-wider">Monthly EMI</p>
                    </div>
                    <p className="font-display font-black text-5xl" data-testid="emi-monthly">{fmt(calc.monthly)}</p>
                    <p className="text-sm opacity-80 mt-1">for {tenure} months</p>

                    <div className="mt-6 space-y-3 text-sm">
                        <div className="flex justify-between"><span className="opacity-80">Total Payable</span><strong data-testid="emi-total">{fmt(calc.total)}</strong></div>
                        <div className="flex justify-between"><span className="opacity-80">Total Interest</span><strong data-testid="emi-interest">{fmt(calc.interestAmt)}</strong></div>
                        <div className="flex justify-between"><span className="opacity-80">Principal</span><strong>{fmt(calc.loan)}</strong></div>
                    </div>

                    <button onClick={() => setLeadOpen(true)} className="mt-6 w-full bg-white text-[#ED1C24] font-display font-bold py-3 rounded-full hover:bg-[#fff5f5] transition-colors" data-testid="emi-apply">
                        Apply for Loan
                    </button>
                </div>
            </div>

            {/* Amortization */}
            <div className="mt-8 bike-card p-6 overflow-x-auto" data-testid="emi-table">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp size={18} className="text-[#ED1C24]" />
                    <h3 className="font-display font-bold text-lg">Year-wise Breakdown</h3>
                </div>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-[#7a7a84] uppercase text-xs">
                            <th className="py-2 px-3">Year</th>
                            <th className="py-2 px-3">Principal Paid</th>
                            <th className="py-2 px-3">Interest Paid</th>
                            <th className="py-2 px-3">Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {calc.yearly.map(y => (
                            <tr key={y.year} className="border-t border-[#e5e7eb]">
                                <td className="py-3 px-3 font-display font-bold">Year {y.year}</td>
                                <td className="py-3 px-3">{fmt(y.principal)}</td>
                                <td className="py-3 px-3 text-[#ED1C24]">{fmt(y.interest)}</td>
                                <td className="py-3 px-3 font-semibold">{fmt(y.balance)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <LeadModal open={leadOpen} onOpenChange={setLeadOpen} intent="loan_inquiry" />
        </section>
    );
};

export default EmiPage;
