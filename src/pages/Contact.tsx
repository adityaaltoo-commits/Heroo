import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MapPin, Instagram, Twitter, Youtube, Send, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Contact = () => {
  const { storeSettings } = useCart();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen dark:bg-black/95">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-6 uppercase">GET IN TOUCH</p>
            <h1 className="font-orbitron text-5xl md:text-7xl font-black tracking-tighter uppercase mb-12 dark:text-white">
              CONTACT <br /><span className="text-transparent stroke-black dark:stroke-white stroke-1" style={{ WebkitTextStroke: '1px var(--color-black)' }}>US.</span>
            </h1>
            
            <div className="space-y-10">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-black dark:bg-white/10 text-white flex items-center justify-center shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 mb-1 uppercase">EMAIL US</p>
                  <p className="font-orbitron font-bold text-lg dark:text-white">{storeSettings.contactEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-black dark:bg-white/10 text-white flex items-center justify-center shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 mb-1 uppercase">CALL US</p>
                  <p className="font-orbitron font-bold text-lg dark:text-white">{storeSettings.contactPhone}</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-black dark:bg-white/10 text-white flex items-center justify-center shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 mb-1 uppercase">VISIT US</p>
                  <a 
                    href={storeSettings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-orbitron font-bold text-lg dark:text-white hover:text-neon-blue transition-colors"
                  >
                    {storeSettings.contactAddress}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-16 pt-16 border-t border-black/5 dark:border-white/5">
              <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 mb-6 uppercase">FOLLOW THE MOVEMENT</p>
              <div className="flex gap-6">
                <a href={storeSettings.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 border border-black/10 dark:border-white/10 flex items-center justify-center hover:bg-neon-blue hover:border-neon-blue transition-all dark:text-white"><Instagram size={18} /></a>
                <a href={storeSettings.twitterUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 border border-black/10 dark:border-white/10 flex items-center justify-center hover:bg-neon-blue hover:border-neon-blue transition-all dark:text-white"><Twitter size={18} /></a>
                <a href={storeSettings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 border border-black/10 dark:border-white/10 flex items-center justify-center hover:bg-neon-blue hover:border-neon-blue transition-all dark:text-white"><Youtube size={18} /></a>
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-white/5 p-8 md:p-12 border border-black/5 dark:border-white/5 shadow-2xl relative"
          >
            <div className="absolute top-0 left-0 w-2 h-full bg-neon-blue" />
            
            <AnimatePresence mode="wait">
              {isSubmitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-20 space-y-6"
                >
                  <div className="w-20 h-20 bg-neon-blue/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={40} className="text-neon-blue" />
                  </div>
                  <h3 className="font-orbitron text-2xl font-black tracking-tight uppercase dark:text-white">MESSAGE RECEIVED</h3>
                  <p className="text-sm text-black/40 dark:text-white/40 tracking-widest uppercase">OUR TEAM WILL RESPOND WITHIN 24 HOURS.</p>
                  <button 
                    onClick={() => setIsSubmitted(false)}
                    className="text-neon-blue text-[10px] font-bold tracking-widest hover:underline uppercase"
                  >
                    SEND ANOTHER MESSAGE
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form">
                  <h3 className="font-orbitron text-2xl font-black tracking-tight mb-8 uppercase dark:text-white">SEND A MESSAGE</h3>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">FULL NAME</label>
                        <input required type="text" className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-3 px-4 focus:outline-none focus:border-neon-blue transition-colors dark:text-white" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">EMAIL ADDRESS</label>
                        <input required type="email" className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-3 px-4 focus:outline-none focus:border-neon-blue transition-colors dark:text-white" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">SUBJECT</label>
                      <input required type="text" className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-3 px-4 focus:outline-none focus:border-neon-blue transition-colors dark:text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">MESSAGE</label>
                      <textarea required rows={5} className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-3 px-4 focus:outline-none focus:border-neon-blue transition-colors resize-none dark:text-white"></textarea>
                    </div>
                    <button 
                      disabled={isSubmitting}
                      className="w-full neon-button flex items-center justify-center gap-3 group disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          SEND MESSAGE <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
