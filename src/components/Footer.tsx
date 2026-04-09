import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Youtube, ArrowRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-black text-white pt-20 pb-10 px-6 md:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
        {/* Brand */}
        <div className="space-y-6">
          <Link to="/" className="font-orbitron text-3xl font-black tracking-tighter text-neon-blue neon-glow">
            STYLELOOM666
          </Link>
          <p className="text-white/60 text-sm leading-relaxed max-w-xs">
            WE DON'T FOLLOW TRENDS. WE CREATE THEM. PREMIUM FUTURISTIC STREETWEAR FOR THE BOLD AND REBELLIOUS.
          </p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-neon-blue transition-colors"><Instagram size={20} /></a>
            <a href="#" className="hover:text-neon-blue transition-colors"><Twitter size={20} /></a>
            <a href="#" className="hover:text-neon-blue transition-colors"><Facebook size={20} /></a>
            <a href="#" className="hover:text-neon-blue transition-colors"><Youtube size={20} /></a>
          </div>
        </div>

        {/* Links */}
        <div>
          <h4 className="font-orbitron text-sm font-bold tracking-widest mb-6 text-neon-blue">SHOP</h4>
          <ul className="space-y-4 text-sm text-white/60">
            <li><Link to="/shop?cat=Hoodies" className="hover:text-white transition-colors">HOODIES</Link></li>
            <li><Link to="/shop?cat=T-Shirts" className="hover:text-white transition-colors">T-SHIRTS</Link></li>
            <li><Link to="/shop?cat=Sweatshirts" className="hover:text-white transition-colors">SWEATSHIRTS</Link></li>
            <li><Link to="/shop?cat=Jeans" className="hover:text-white transition-colors">JEANS</Link></li>
            <li><Link to="/custom" className="hover:text-white transition-colors">CUSTOM PRINT</Link></li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="font-orbitron text-sm font-bold tracking-widest mb-6 text-neon-blue">SUPPORT</h4>
          <ul className="space-y-4 text-sm text-white/60">
            <li><Link to="/about" className="hover:text-white transition-colors">OUR STORY</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">CONTACT US</Link></li>
            <li><Link to="/shipping" className="hover:text-white transition-colors">SHIPPING & RETURNS</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition-colors">PRIVACY POLICY</Link></li>
            <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="font-orbitron text-sm font-bold tracking-widest mb-6 text-neon-blue">NEWSLETTER</h4>
          <p className="text-xs text-white/60 mb-4">JOIN THE REBELLION. GET EXCLUSIVE DROPS.</p>
          <div className="relative">
            <input 
              type="email" 
              placeholder="EMAIL ADDRESS" 
              className="w-full bg-white/5 border border-white/10 py-3 px-4 text-xs focus:outline-none focus:border-neon-blue transition-colors"
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 text-neon-blue hover:translate-x-1 transition-transform">
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[10px] text-white/40 tracking-widest">
          © 2026 STYLELOOM666. ALL RIGHTS RESERVED. DESIGNED FOR THE FUTURE.
        </p>
        <div className="flex gap-6">
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-4 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="Paypal" className="h-4 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
