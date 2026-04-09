import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, User, Menu, X, Search, Shield, ArrowRight, Globe } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

import DarkModeToggle from './DarkModeToggle';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { cartCount, isAdmin, currency, setCurrency, storeSettings } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'HOME', path: '/' },
    { name: 'SHOP', path: '/shop' },
    { name: 'CUSTOM PRINT', path: '/custom' },
    { name: 'LOOKBOOK', path: '/lookbook' },
    { name: 'ABOUT', path: '/about' },
  ];

  const isHomePage = location.pathname === '/';

  return (
    <>
      {/* Announcement Bar */}
      {storeSettings.showAnnouncement && (
        <div className="fixed top-0 left-0 w-full z-[60] bg-neon-blue text-black py-2 overflow-hidden whitespace-nowrap">
          <div className="inline-block animate-marquee font-orbitron text-[10px] font-black tracking-[0.3em] uppercase">
            {storeSettings.announcementText} &nbsp;&nbsp;&nbsp;&nbsp; {storeSettings.announcementText} &nbsp;&nbsp;&nbsp;&nbsp; {storeSettings.announcementText} &nbsp;&nbsp;&nbsp;&nbsp; {storeSettings.announcementText} &nbsp;&nbsp;&nbsp;&nbsp; {storeSettings.announcementText} &nbsp;&nbsp;&nbsp;&nbsp; {storeSettings.announcementText}
          </div>
        </div>
      )}

      <nav className={cn(
        'fixed left-0 w-full z-50 transition-all duration-500 py-4 px-6 md:px-12 flex items-center justify-between',
        storeSettings.showAnnouncement ? 'top-8' : 'top-0',
        isScrolled ? 'bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-black/5 dark:border-white/5 py-3' : 'bg-transparent',
        (isHomePage && !isScrolled) ? 'text-white' : 'text-black dark:text-white'
      )}>
     {/* Logo */}
<Link to="/" className="group flex items-center gap-2">
  <img
    src="https://i.ibb.co/ds2HLhpd/your-image.png"
    alt="STYLELOOM666 Logo"
    className="h-10 w-auto transition-all duration-300 group-hover:scale-105"
  />
</Link>

      {/* Desktop Links */}
      <div className="hidden lg:flex items-center gap-8">
        {navLinks.map((link) => (
          <Link
            key={link.name}
            to={link.path}
            className={cn(
              'font-montserrat text-xs font-bold tracking-widest transition-all hover:text-neon-blue relative group',
              location.pathname === link.path ? 'text-neon-blue' : ''
            )}
          >
            {link.name}
            <span className={cn(
              'absolute -bottom-1 left-0 w-0 h-0.5 bg-neon-blue transition-all group-hover:w-full',
              location.pathname === link.path && 'w-full'
            )} />
          </Link>
        ))}
        {isAdmin && (
          <Link
            to="/admin"
            className={cn(
              'font-montserrat text-xs font-bold tracking-widest transition-all text-neon-blue hover:text-white flex items-center gap-1',
              location.pathname === '/admin' && 'neon-glow'
            )}
          >
            <Shield size={14} /> ADMIN
          </Link>
        )}
      </div>

      {/* Icons */}
      <div className="flex items-center gap-4 md:gap-6">
        <div className="hidden md:flex items-center bg-black/5 dark:bg-white/5 rounded-full p-1 border border-black/10 dark:border-white/10">
          <button 
            onClick={() => setCurrency('INR')}
            className={cn(
              "px-3 py-1 text-[10px] font-bold tracking-widest rounded-full transition-all",
              currency === 'INR' ? "bg-neon-blue text-black" : "text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white"
            )}
          >
            INR
          </button>
          <button 
            onClick={() => setCurrency('USD')}
            className={cn(
              "px-3 py-1 text-[10px] font-bold tracking-widest rounded-full transition-all",
              currency === 'USD' ? "bg-neon-blue text-black" : "text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white"
            )}
          >
            USD
          </button>
        </div>
        <DarkModeToggle />
        <button 
          onClick={() => setIsSearchOpen(true)}
          className="hover:text-neon-blue transition-colors hidden md:block"
        >
          <Search size={20} />
        </button>
        <Link to="/account" className="hover:text-neon-blue transition-colors">
          <User size={20} />
        </Link>
        <Link to="/wishlist" className="hover:text-neon-blue transition-colors relative">
          <Heart size={20} />
        </Link>
        <Link to="/cart" className="hover:text-neon-blue transition-colors relative">
          <ShoppingCart size={20} />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-neon-blue text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </Link>
        <button 
          className="lg:hidden hover:text-neon-blue transition-colors"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-[70] flex items-center justify-center p-6"
          >
            <button 
              onClick={() => setIsSearchOpen(false)}
              className="absolute top-10 right-10 text-white/40 hover:text-white transition-colors"
            >
              <X size={40} />
            </button>
            
            <div className="w-full max-w-4xl">
              <form onSubmit={handleSearch} className="relative">
                <input 
                  autoFocus
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH THE ARSENAL..." 
                  className="w-full bg-transparent border-b-4 border-white/10 py-8 text-4xl md:text-7xl font-orbitron font-black tracking-tighter text-white focus:outline-none focus:border-neon-blue transition-colors uppercase"
                />
                <button 
                  type="submit"
                  className="absolute right-0 bottom-8 text-neon-blue hover:scale-110 transition-transform"
                >
                  <ArrowRight size={48} />
                </button>
              </form>
              <p className="mt-8 text-[10px] font-bold tracking-[0.5em] text-white/40 uppercase">PRESS ENTER TO SEARCH</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-black text-white z-[60] flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="font-orbitron text-2xl font-black tracking-tighter text-neon-blue neon-glow">
                STYLELOOM666
              </span>
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X size={32} className="text-neon-blue" />
              </button>
            </div>
            
            <div className="flex flex-col gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="font-orbitron text-4xl font-black tracking-tighter hover:text-neon-blue transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="font-orbitron text-4xl font-black tracking-tighter text-neon-blue transition-colors flex items-center gap-4"
                >
                  <Shield size={32} /> ADMIN
                </Link>
              )}
            </div>

            <div className="mt-auto pt-12 border-t border-white/10 flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">CURRENCY</p>
                <div className="flex items-center bg-white/5 rounded-full p-1 border border-white/10">
                  <button 
                    onClick={() => setCurrency('INR')}
                    className={cn(
                      "px-4 py-2 text-[10px] font-bold tracking-widest rounded-full transition-all",
                      currency === 'INR' ? "bg-neon-blue text-black" : "text-white/40"
                    )}
                  >
                    INR
                  </button>
                  <button 
                    onClick={() => setCurrency('USD')}
                    className={cn(
                      "px-4 py-2 text-[10px] font-bold tracking-widest rounded-full transition-all",
                      currency === 'USD' ? "bg-neon-blue text-black" : "text-white/40"
                    )}
                  >
                    USD
                  </button>
                </div>
              </div>
              <div className="flex gap-6">
                <Link to="/account" className="text-sm font-bold tracking-widest">ACCOUNT</Link>
                <Link to="/wishlist" className="text-sm font-bold tracking-widest">WISHLIST</Link>
                <Link to="/contact" className="text-sm font-bold tracking-widest">CONTACT</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
    </>
  );
};

export default Navbar;
