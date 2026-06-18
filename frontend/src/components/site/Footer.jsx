import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Youtube, Phone, Mail, MessageCircle } from "lucide-react";
import { useSettings } from "@/contexts/SettingsContext";

const Footer = () => {
    const { settings } = useSettings();
    const s = settings || {};
    const wa = (s.social_whatsapp || "").replace(/\D/g, "");

    return (
        <footer className="bg-[#0f0f12] text-white mt-20" data-testid="site-footer">
            <div className="container-x py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
                <div className="md:col-span-1">
                    <div className="flex items-center gap-3 mb-3">
                        <img src="/assets/servall-logo.png" alt="Servall" className="h-12 w-auto" />
                        <div className="leading-tight">
                            <p className="font-display text-xl tracking-wider">SERVALL</p>
                            <p className="text-[8px] text-white/60 font-semibold uppercase tracking-[0.22em] mt-0.5">Two Wheeler Sales & Service</p>
                        </div>
                    </div>
                    <p className="text-sm text-[#a0a0a8] leading-relaxed">{s.site_tagline || "India's Smartest Bike Finder"}</p>
                </div>

                <div>
                    <h4 className="font-display font-bold uppercase text-sm mb-4 tracking-wider">Explore</h4>
                    <ul className="space-y-2 text-sm text-[#a0a0a8]">
                        <li><Link to="/bikes" className="hover:text-white" data-testid="footer-bikes">All Bikes</Link></li>
                        <li><Link to="/emi" className="hover:text-white" data-testid="footer-emi">EMI Calculator</Link></li>
                        <li><Link to="/compare" className="hover:text-white" data-testid="footer-compare">Compare Bikes</Link></li>
                        <li><Link to="/dealers" className="hover:text-white" data-testid="footer-dealers">Branch Locator</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-display font-bold uppercase text-sm mb-4 tracking-wider">Company</h4>
                    <ul className="space-y-2 text-sm text-[#a0a0a8]">
                        <li><Link to="/news" className="hover:text-white">News & Blogs</Link></li>
                        <li><Link to="/privacy-policy" className="hover:text-white" data-testid="footer-privacy">Privacy Policy</Link></li>
                        <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-display font-bold uppercase text-sm mb-4 tracking-wider">Get in Touch</h4>
                    <ul className="space-y-2 text-sm text-[#a0a0a8]">
                        <li><a href="https://wa.me/919005009500" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white" data-testid="footer-whatsapp"><Phone size={14} /> +91 90050 09500</a></li>
                        <li><a href="mailto:info@servall.in" className="flex items-center gap-2 hover:text-white" data-testid="footer-email"><Mail size={14} /> info@servall.in</a></li>
                    </ul>
                    <div className="flex items-center gap-3 mt-4">
                        {s.social_instagram && (
                            <a href={s.social_instagram} target="_blank" rel="noreferrer" aria-label="Instagram"
                                className="w-9 h-9 rounded-full border border-[#2a2a2e] flex items-center justify-center hover:bg-[#ED1C24] hover:border-[#ED1C24]" data-testid="footer-instagram">
                                <Instagram size={16} />
                            </a>
                        )}
                        {s.social_youtube && (
                            <a href={s.social_youtube} target="_blank" rel="noreferrer" aria-label="YouTube"
                                className="w-9 h-9 rounded-full border border-[#2a2a2e] flex items-center justify-center hover:bg-[#ED1C24] hover:border-[#ED1C24]" data-testid="footer-youtube">
                                <Youtube size={16} />
                            </a>
                        )}
                        {wa && (
                            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"
                                className="w-9 h-9 rounded-full border border-[#2a2a2e] flex items-center justify-center hover:bg-[#10B981] hover:border-[#10B981]" data-testid="footer-whatsapp">
                                <MessageCircle size={16} />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className="border-t border-[#2a2a2e]">
                <div className="container-x py-5 text-xs text-[#7a7a84] text-center">
                    {s.footer_text || "© 2025 Servall Bikes. All rights reserved."}
                </div>
            </div>
        </footer>
    );
};

export default Footer;
