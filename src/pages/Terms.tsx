import React from 'react';
import { motion } from 'motion/react';

const Terms = () => {
  const sections = [
    {
      title: "1. ACCEPTANCE OF TERMS",
      content: "BY ACCESSING AND USING STYLELOOM666, YOU AGREE TO BE BOUND BY THESE TERMS AND CONDITIONS. IF YOU DO NOT AGREE, PLEASE DISCONNECT FROM THE SYSTEM IMMEDIATELY."
    },
    {
      title: "2. CUSTOM PRINT POLICY",
      content: "ALL CUSTOM PRINTED ITEMS ARE FINAL SALE. ONCE A DESIGN IS APPLIED TO A CANVAS AND PROCESSED, IT CANNOT BE REVERSED OR REFUNDED UNLESS THERE IS A MANUFACTURING DEFECT."
    },
    {
      title: "3. INTELLECTUAL PROPERTY",
      content: "ALL DESIGNS, LOGOS, AND CONTENT ON THIS PLATFORM ARE THE EXCLUSIVE PROPERTY OF STYLELOOM666. UNAUTHORIZED REPRODUCTION OR DISTRIBUTION WILL BE MET WITH LEGAL ACTION."
    },
    {
      title: "4. SHIPPING & DELIVERY",
      content: "WE SHIP WORLDWIDE FROM OUR NEO-TOKYO HUB. ESTIMATED DELIVERY TIMES ARE PROJECTIONS AND NOT GUARANTEES. CUSTOMS DUTIES ARE THE RESPONSIBILITY OF THE REBEL (CUSTOMER)."
    },
    {
      title: "5. USER CONDUCT",
      content: "REBELS ARE EXPECTED TO MAINTAIN THE INTEGRITY OF THE STREET CULTURE. ANY ATTEMPT TO HACK, DISRUPT, OR EXPLOIT THE SYSTEM WILL RESULT IN A PERMANENT BAN."
    }
  ];

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-20">
          <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-4 uppercase neon-glow">LEGAL // V1.0</p>
          <h1 className="font-orbitron text-5xl md:text-7xl font-black tracking-tighter uppercase mb-8">
            TERMS OF <span className="text-neon-blue">SERVICE</span>
          </h1>
          <p className="text-black/40 dark:text-white/40 text-sm tracking-widest uppercase">LAST UPDATED: MARCH 30, 2026</p>
        </div>

        <div className="space-y-16">
          {sections.map((section, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="border-l-2 border-neon-blue pl-8"
            >
              <h3 className="font-orbitron text-xl font-black tracking-tight mb-4 uppercase">{section.title}</h3>
              <p className="text-black/60 dark:text-white/60 leading-relaxed tracking-wide text-sm">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-32 pt-12 border-t border-black/5 dark:border-white/5 text-center">
          <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
            FOR ANY QUESTIONS REGARDING THESE TERMS, CONTACT US AT SUPPORT@STYLELOOM666.STORE
          </p>
        </div>
      </div>
    </div>
  );
};

export default Terms;
