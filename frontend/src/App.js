import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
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
import AdminPanel from "@/pages/AdminPanel";
import { Navigate } from "react-router-dom";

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

function App() {
    return (
        <div className="App">
            <SettingsProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/" element={<Shell><HomePage /></Shell>} />
                            <Route path="/bikes" element={<Shell><BikesPage /></Shell>} />
                            <Route path="/bikes/:id" element={<Shell><BikeDetailPage /></Shell>} />
                            <Route path="/compare" element={<Shell><ComparePage /></Shell>} />
                            <Route path="/emi" element={<Shell><EmiPage /></Shell>} />
                            <Route path="/dealers" element={<Shell><DealersPage /></Shell>} />
                            <Route path="/news" element={<Shell><NewsPage /></Shell>} />
                            <Route path="/news/:slug" element={<Shell><NewsDetailPage /></Shell>} />
                            <Route path="/login" element={<Shell><AuthPages mode="login" /></Shell>} />
                            <Route path="/signup" element={<Shell><AuthPages mode="signup" /></Shell>} />
                            <Route path="/profile" element={<Shell><ProfilePage /></Shell>} />
                            <Route path="/privacy-policy" element={<Shell><PrivacyPolicyPage /></Shell>} />
                            <Route path="/admin/*" element={<Navigate to="/auth/secure-gate" replace />} />
                            <Route path="/auth/secure-gate/*" element={<Shell hideChrome><AdminPanel /></Shell>} />
                        </Routes>
                    </BrowserRouter>
                    <Toaster richColors position="top-right" />
                </AuthProvider>
            </SettingsProvider>
        </div>
    );
}

export default App;
