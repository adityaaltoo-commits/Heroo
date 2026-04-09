import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Truck, RefreshCw, HelpCircle, Mail, Phone, MapPin } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Support = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let elementId = '';
    
    if (path === '/shipping') elementId = 'shipping';
    if (path === '/privacy') elementId = 'privacy';
    if (path === '/faq') elementId = 'faq';

    if (elementId) {
      const element = document.getElementById(elementId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location]);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen dark:bg-black/95">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-20">
          <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-4 uppercase">COMMAND CENTER</p>
          <h1 className="font-orbitron text-5xl md:text-7xl font-black tracking-tighter uppercase mb-8 dark:text-white">
            SUPPORT & <span className="text-neon-blue">INTEL</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <div className="bg-white dark:bg-white/5 p-8 border border-black/5 dark:border-white/5">
            <Mail className="text-neon-blue mb-6" size={32} />
            <h3 className="font-orbitron text-xl font-black mb-4 dark:text-white uppercase">DIRECT COMMS</h3>
            <p className="text-sm text-black/60 dark:text-white/60 mb-6 leading-relaxed">
              FOR ORDER INQUIRIES, COLLABORATIONS, OR TECHNICAL SUPPORT, REACH OUT TO OUR TEAM.
            </p>
            <p className="font-bold text-neon-blue tracking-widest">SUPPORT@STYLELOOM666.STORE</p>
          </div>

          <div className="bg-white dark:bg-white/5 p-8 border border-black/5 dark:border-white/5">
            <Phone className="text-neon-blue mb-6" size={32} />
            <h3 className="font-orbitron text-xl font-black mb-4 dark:text-white uppercase">HOTLINE</h3>
            <p className="text-sm text-black/60 dark:text-white/60 mb-6 leading-relaxed">
              AVAILABLE MON-FRI, 10AM - 6PM EST. FOR URGENT MATTERS ONLY.
            </p>
            <p className="font-bold text-neon-blue tracking-widest">+1 (888) REBEL-666</p>
          </div>
        </div>

        <div className="space-y-12">
          <section id="shipping">
            <h2 className="font-orbitron text-2xl font-black mb-8 dark:text-white uppercase flex items-center gap-4">
              <Truck className="text-neon-blue" /> SHIPPING PROTOCOL
            </h2>
            <div className="prose prose-sm dark:prose-invert max-w-none text-black/60 dark:text-white/60 space-y-4">
              <p>WE SHIP GLOBALLY FROM OUR NEURAL HUBS. DOMESTIC ORDERS TYPICALLY ARRIVE WITHIN 3-5 BUSINESS DAYS. INTERNATIONAL SHIPPING MAY TAKE 7-14 DAYS DEPENDING ON YOUR SECTOR.</p>
              <p>ALL ORDERS ARE TRACKED AND INSURED. YOU WILL RECEIVE A TRACKING LINK VIA EMAIL ONCE YOUR PACKAGE HAS BEEN DISPATCHED.</p>
            </div>
          </section>

          <section id="faq">
            <h2 className="font-orbitron text-2xl font-black mb-8 dark:text-white uppercase flex items-center gap-4">
              <RefreshCw className="text-neon-blue" /> RETURNS & EXCHANGES
            </h2>
            <div className="prose prose-sm dark:prose-invert max-w-none text-black/60 dark:text-white/60 space-y-4">
              <p>NOT SATISFIED WITH YOUR IDENTITY? WE OFFER A 30-DAY RETURN POLICY ON ALL UNWORN AND UNWASHED ITEMS IN THEIR ORIGINAL PACKAGING.</p>
              <p>CUSTOM PRINTS ARE FINAL SALE UNLESS THERE IS A MANUFACTURING DEFECT. CONTACT SUPPORT TO INITIATE A RETURN.</p>
            </div>
          </section>

          <section id="privacy">
            <h2 className="font-orbitron text-2xl font-black mb-8 dark:text-white uppercase flex items-center gap-4">
              <Shield className="text-neon-blue" /> PRIVACY & SECURITY
            </h2>
            <div className="prose prose-sm dark:prose-invert max-w-none text-black/60 dark:text-white/60 space-y-4">
              <p>YOUR DATA IS ENCRYPTED AND SECURE. WE DO NOT SELL YOUR INFORMATION TO THIRD-PARTY CORPORATIONS. WE ONLY COLLECT DATA NECESSARY TO FULFILL YOUR ORDERS AND IMPROVE YOUR EXPERIENCE.</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Support;
