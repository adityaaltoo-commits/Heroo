import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const About = () => {
  return (
    <div className="pt-32 pb-20 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-40">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-6 uppercase">OUR MANIFESTO</p>
            <h1 className="font-orbitron text-5xl md:text-8xl font-black tracking-tighter uppercase mb-8 leading-none">
              REBELLION <br />
              BY <span className="text-neon-blue">DESIGN.</span>
            </h1>
            <p className="text-black/60 text-lg leading-relaxed mb-10">
              STYLELOOM666 WAS BORN FROM THE UNDERGROUND STREET CULTURE OF THE FUTURE. WE DON'T JUST SELL CLOTHES; WE PROVIDE THE CANVAS FOR YOUR IDENTITY.
            </p>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="font-orbitron text-4xl font-black">2026</p>
                <p className="text-[10px] font-bold tracking-widest text-black/40">ESTABLISHED</p>
              </div>
              <div className="w-px h-12 bg-black/10" />
              <div className="text-center">
                <p className="font-orbitron text-4xl font-black">50K+</p>
                <p className="text-[10px] font-bold tracking-widest text-black/40">REBELS</p>
              </div>
              <div className="w-px h-12 bg-black/10" />
              <div className="text-center">
                <p className="font-orbitron text-4xl font-black">100%</p>
                <p className="text-[10px] font-bold tracking-widest text-black/40">ORIGINAL</p>
              </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="aspect-square bg-gray-100 relative overflow-hidden border border-black/5"
          >
            <img 
              src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&q=80&w=1000" 
              alt="About Brand" 
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
            <div className="absolute inset-0 border-8 border-white/20 m-8" />
          </motion.div>
        </div>

        {/* Dark Section */}
        <section className="bg-black text-white py-32 px-12 -mx-12 mb-40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-neon-blue/10 blur-[120px] rounded-full" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="font-orbitron text-4xl md:text-6xl font-black tracking-tighter mb-12 uppercase">
              THE <span className="text-neon-blue neon-glow">FUTURE</span> IS UNWRITTEN.
            </h2>
            <p className="text-white/60 text-lg leading-relaxed mb-12">
              IN A WORLD OF FAST FASHION AND TEMPORARY TRENDS, WE STAND FOR PERMANENCE AND PERSONAL EXPRESSION. EVERY PIECE WE CREATE IS A STATEMENT AGAINST THE ORDINARY.
            </p>
            <Link to="/custom" className="neon-button inline-flex items-center gap-3">
              JOIN THE FUTURE <ArrowRight size={20} />
            </Link>
          </div>
        </section>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
          {[
            { title: 'IDENTITY', desc: 'YOUR STYLE IS YOUR VOICE. WE PROVIDE THE TOOLS TO MAKE IT LOUD.' },
            { title: 'QUALITY', desc: 'NO COMPROMISES. PREMIUM FABRICS, DURABLE PRINTS, PERFECT FITS.' },
            { title: 'CULTURE', desc: 'ROOTED IN STREETWEAR, ANIME, AND TECH. WE ARE THE INTERSECTION.' }
          ].map((item, i) => (
            <div key={i} className="space-y-6">
              <div className="w-12 h-12 bg-neon-blue/10 flex items-center justify-center text-neon-blue font-orbitron font-black text-xl">
                0{i + 1}
              </div>
              <h3 className="font-orbitron text-2xl font-black tracking-tight uppercase">{item.title}</h3>
              <p className="text-black/60 leading-relaxed text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
