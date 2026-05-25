import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const AuthPages = ({ mode = "login" }) => {
    const { user, login, signup } = useAuth();
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(mode === "login");
    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [loading, setLoading] = useState(false);

    useEffect(() => { if (user) navigate("/"); }, [user, navigate]);
    useEffect(() => { setIsLogin(mode === "login"); }, [mode]);

    const submit = async (e) => {
        e.preventDefault();
        if (!isLogin && form.password !== form.confirm) {
            toast.error("Passwords do not match");
            return;
        }
        setLoading(true);
        try {
            if (isLogin) {
                await login(form.email, form.password);
                toast.success("Welcome back!");
            } else {
                await signup(form.name, form.email, form.password);
                toast.success("Account created!");
            }
            navigate("/");
        } catch (err) {
            const msg = err.response?.data?.detail || "Something went wrong";
            toast.error(typeof msg === "string" ? msg : "Failed to authenticate");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="container-x py-16 max-w-md" data-testid="auth-page">
            <div className="bike-card p-8">
                <h1 className="font-display font-bold text-3xl">{isLogin ? "Welcome back" : "Create account"}</h1>
                <p className="text-sm text-[#4a4a52] mt-1">{isLogin ? "Login to access wishlist & deals" : "Join thousands of Indian riders"}</p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="label">Full Name</label>
                            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required data-testid="auth-name" />
                        </div>
                    )}
                    <div>
                        <label className="label">Email</label>
                        <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required data-testid="auth-email" />
                    </div>
                    <div>
                        <label className="label">Password</label>
                        <input type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required data-testid="auth-password" />
                    </div>
                    {!isLogin && (
                        <div>
                            <label className="label">Confirm Password</label>
                            <input type="password" className="input" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required data-testid="auth-confirm" />
                        </div>
                    )}
                    <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center" data-testid="auth-submit">
                        {loading ? "…" : (isLogin ? "Login" : "Create account")}
                    </button>
                </form>

                <p className="text-sm text-center mt-5 text-[#4a4a52]">
                    {isLogin ? "New here? " : "Already a member? "}
                    <Link to={isLogin ? "/signup" : "/login"} className="text-[#ED1C24] font-semibold" data-testid="auth-toggle">
                        {isLogin ? "Sign up" : "Login"}
                    </Link>
                </p>
            </div>
        </section>
    );
};

export default AuthPages;
