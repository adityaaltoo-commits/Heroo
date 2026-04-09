import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Lookbook = () => {
  const collections = [
    {
      title: "CYBERPUNK DREAMS",
      year: "2026",
      image: "https://images.unsplash.com/photo-1551488532-ee57fbd344d8?auto=format&fit=crop&q=80&w=1200",
      desc: "EXPLORING THE NEON LANDSCAPES OF THE FUTURE."
    },
    {
      title: "JDM NOSTALGIA",
      year: "2026",
      image: "https://images.unsplash.com/photo-1541890289-b86df5bafd81?auto=format&fit=crop&q=80&w=1200",
      desc: "THE SOUL OF THE STREETS, CAPTURED IN FABRIC."
    },
    {
      title: "DARK MINIMALISM",
      year: "2025",
      image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=1200",
      desc: "LESS IS MORE. BLACK IS EVERYTHING."
    }
  ];

  return (
    <div className="pt-32 pb-20">
      <div className="px-6 md:px-12 mb-20">
        <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-4 uppercase text-center">EDITORIAL</p>
        <h1 className="font-orbitron text-5xl md:text-8xl font-black tracking-tighter uppercase text-center">LOOK<span className="text-transparent stroke-black stroke-1" style={{ WebkitTextStroke: '1px black' }}>BOOK.</span></h1>
      </div>

      <div className="space-y-40">
        {collections.map((col, i) => (
          <section key={i} className="relative group overflow-hidden">
            <div className="h-[80vh] w-full relative overflow-hidden">
              <motion.img 
                initial={{ scale: 1.1 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 1.5 }}
                src={col.image} 
                alt={col.title} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-colors duration-700" />
              
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  className="font-orbitron text-sm font-bold tracking-[0.5em] mb-4"
                >
                  COLLECTION // {col.year}
                </motion.p>
                <motion.h2 
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="font-orbitron text-5xl md:text-8xl font-black tracking-tighter mb-6"
                >
                  {col.title}
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-sm tracking-[0.3em] font-bold max-w-xl"
                >
                  {col.desc}
                </motion.p>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-12"
                >
                  <Link to="/shop" className="px-10 py-4 bg-white text-black font-bold tracking-widest hover:bg-neon-blue transition-colors flex items-center gap-3">
                    EXPLORE <ArrowRight size={20} />
                  </Link>
                </motion.div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Lookbook;
