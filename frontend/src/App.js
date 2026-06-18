import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "@/App.css";
import { Toaster } from "sonner";

import { AuthProvider } from "@/contexts/AuthContext";
import { SettingsProvider } from "@/contexts/SettingsContext";

import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import ConfusedWidget from "@/components/site/ConfusedWidget";
import ActionModals from "@/components/site/ActionModals";

import HomePage from "@/pages/HomePage";
import BikesPage from "@/pages/BikesPage";
import BikeDetailPage from "@/pages/BikeDetailPage";
import ComparePage from "@/pages/ComparePage";
import EmiPage from "@/pages/EmiPage";
import DealersPage from "@/pages/DealersPage";
import NewsPage from "@/pages/NewsPage";
import NewsDetailPage from "@/pages/NewsDetailPage";
import AuthPages from "@/pages/AuthPages";
import ProfilePage from "@/pages/ProfilePage";
import PrivacyPolicyPage from "@/pages/PrivacyPolicyPage";
import ContactPage from "@/pages/ContactPage";
import YouTubeHubPage from "@/pages/YouTubeHubPage";
import AdminPanel from "@/pages/AdminPanel";

// Detect if we're on the admin subdomain (admin.servallbikes.in)
// Returns true for admin.* hosts so we can serve admin-only routes there.
const isAdminHost = () => {
    if (typeof window === "undefined") return false;
    return /^admin\./i.test(window.location.hostname);
};

function Shell({ children, hideChrome }) {
    if (hideChrome) return <>{children}</>;
    return (
        <>
            <Navbar />
            <main className="min-h-[60vh]">{children}</main>
            <Footer />
            <ConfusedWidget />
            <ActionModals />
        </>
    );
}

// Adds <meta name="robots" content="noindex,nofollow"> when route is admin/auth.
// Removes the tag on public routes so SEO crawling works.
const RobotsControl = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        const isAdminRoute = isAdminHost() || pathname.startsWith("/auth/secure-gate") || pathname.startsWith("/admin");
        let tag = document.querySelector('meta[name="robots"][data-dynamic="1"]');
        if (isAdminRoute) {
            if (!tag) {
                tag = document.createElement("meta");
                tag.setAttribute("name", "robots");
                tag.setAttribute("data-dynamic", "1");
                document.head.appendChild(tag);
            }
            tag.setAttribute("content", "noindex,nofollow");
        } else if (tag) {
            tag.remove();
        }
    }, [pathname]);
    return null;
};

// On the admin subdomain, all public paths redirect to /auth/secure-gate.
const AdminSubdomainRoutes = () => (
    <Routes>
        <Route path="/auth/secure-gate/*" element={<Shell hideChrome><AdminPanel /></Shell>} />
        <Route path="*" element={<Navigate to="/auth/secure-gate" replace />} />
    </Routes>
);

const PublicRoutes = () => (
    <Routes>
        <Route path="/" element={<Shell><HomePage /></Shell>} />
        <Route path="/bikes" element={<Shell><BikesPage /></Shell>} />
        <Route path="/bikes/:id" element={<Shell><BikeDetailPage /></Shell>} />
        <Route path="/compare" element={<Shell><ComparePage /></Shell>} />
        <Route path="/emi" element={<Shell><EmiPage /></Shell>} />
        <Route path="/dealers" element={<Shell><DealersPage /></Shell>} />
        <Route path="/news" element={<Shell><NewsPage /></Shell>} />
        <Route path="/news/:slug" element={<Shell><NewsDetailPage /></Shell>} />
        <Route path="/contact" element={<Shell><ContactPage /></Shell>} />
        <Route path="/youtube-hub" element={<Shell><YouTubeHubPage /></Shell>} />
        <Route path="/login" element={<Shell><AuthPages mode="login" /></Shell>} />
        <Route path="/signup" element={<Shell><AuthPages mode="signup" /></Shell>} />
        <Route path="/profile" element={<Shell><ProfilePage /></Shell>} />
        <Route path="/privacy-policy" element={<Shell><PrivacyPolicyPage /></Shell>} />
        <Route path="/admin/*" element={<Navigate to="/auth/secure-gate" replace />} />
        <Route path="/auth/secure-gate/*" element={<Shell hideChrome><AdminPanel /></Shell>} />
    </Routes>
);

function App() {
    const adminMode = isAdminHost();
    return (
        <div className="App">
            <SettingsProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <RobotsControl />
                        {adminMode ? <AdminSubdomainRoutes /> : <PublicRoutes />}
                    </BrowserRouter>
                    <Toaster richColors position="top-right" />
                </AuthProvider>
            </SettingsProvider>
        </div>
    );
}

export default App;
