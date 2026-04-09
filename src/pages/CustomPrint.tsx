import React from 'react';
import Customizer from '../components/Customizer';
import { motion } from 'motion/react';

const CustomPrint = () => {
  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-4 uppercase neon-glow"
          >
            THE STUDIO // V1.0
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-orbitron text-5xl md:text-8xl font-black tracking-tighter uppercase mb-8"
          >
            CREATE YOUR <span className="text-transparent stroke-black stroke-1" style={{ WebkitTextStroke: '1px black' }}>IDENTITY</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-black/40 text-sm tracking-widest max-w-2xl mx-auto leading-relaxed"
          >
            SELECT A CANVAS, CHOOSE A DESIGN FROM OUR EXCLUSIVE COLLECTIONS, AND WATCH YOUR VISION COME TO LIFE IN REAL-TIME.
          </motion.p>
        </div>

        {/* Customizer Component */}
        <div className="bg-white p-6 md:p-12 border border-black/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-neon-blue/5 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-neon-blue/5 blur-3xl rounded-full" />
          <Customizer />
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-32">
          {[
            { title: 'PREMIUM CANVAS', desc: 'WE USE ONLY THE HIGHEST QUALITY 400GSM COTTON BLENDS FOR OUR APPAREL.' },
            { title: 'HD PRINTING', desc: 'OUR DIRECT-TO-GARMENT TECHNOLOGY ENSURES VIBRANT COLORS AND DURABILITY.' },
            { title: 'UNIQUE DESIGNS', desc: 'EVERY DESIGN IS CREATED BY OUR IN-HOUSE TEAM OF FUTURISTIC ARTISTS.' }
          ].map((item, i) => (
            <div key={i} className="space-y-4 border-l-2 border-neon-blue pl-8">
              <h3 className="font-orbitron text-lg font-black tracking-tight">{item.title}</h3>
              <p className="text-xs text-black/40 font-bold tracking-widest leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomPrint;
