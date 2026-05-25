import React from "react";

const PrivacyPolicyPage = () => (
    <section className="container-x py-10 max-w-3xl" data-testid="privacy-page">
        <span className="eyebrow">Legal</span>
        <h1 className="font-display font-bold text-4xl mt-3">Privacy Policy</h1>
        <p className="text-sm text-[#7a7a84] mt-2">Last updated: January 2025</p>

        <div className="mt-8 space-y-6 text-[#4a4a52] leading-relaxed text-sm">
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">1. Data we collect</h2>
                <p>When you interact with Servall Bikes (e.g. submitting a lead form, booking a test ride, or signing up), we may collect your name, phone number, email address, city, and the bike(s) you've shown interest in.</p>
            </div>
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">2. How we use your data</h2>
                <p>We use your data to (a) connect you with the right dealer or sales partner for follow-up, (b) send relevant offers, price drop alerts and product updates, and (c) improve our recommendations. We do not sell your personal data to third parties.</p>
            </div>
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">3. Cookies</h2>
                <p>Servall Bikes uses cookies and similar tracking technologies to remember your preferences, keep you signed in, and measure how visitors interact with the site. You can disable cookies in your browser settings.</p>
            </div>
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">4. Third-party links</h2>
                <p>Our site may link to manufacturer websites, news sources, video platforms (e.g. YouTube), and dealer locations on Google Maps. We are not responsible for the privacy practices of these external sites.</p>
            </div>
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">5. Your rights</h2>
                <p>As an Indian user, you have rights under the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023. You may request access to, correction of, or deletion of your personal data by writing to us.</p>
            </div>
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">6. Data retention</h2>
                <p>We retain your data only as long as necessary to fulfill the purposes outlined above, after which it is securely deleted.</p>
            </div>
            <div>
                <h2 className="font-display font-bold text-xl text-[#0f0f12] mb-2">7. Contact</h2>
                <p>For any privacy-related concerns, write to <a href="mailto:support@servallbikes.com" className="text-[#ED1C24] font-semibold">support@servallbikes.com</a>.</p>
            </div>
        </div>
    </section>
);

export default PrivacyPolicyPage;
