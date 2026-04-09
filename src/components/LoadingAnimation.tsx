import React from 'react';
import { motion } from 'motion/react';

const LoadingAnimation = () => {
  return (
    <div className="fixed inset-0 bg-white z-[10000] flex flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <h1 className="font-orbitron text-4xl font-black tracking-tighter text-black">
          STYLELOOM666
        </h1>
        <motion.div 
          className="absolute -inset-4 border-2 border-neon-blue rounded-none"
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.8, 0.2],
            rotate: [0, 90, 180, 270, 360]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        />
      </motion.div>
      <motion.div 
        className="mt-12 w-48 h-1 bg-gray-100 relative overflow-hidden"
      >
        <motion.div 
          className="absolute top-0 left-0 h-full bg-neon-blue"
          animate={{ left: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
      <p className="mt-4 font-orbitron text-[10px] font-bold tracking-[0.5em] text-black/40">INITIALIZING SYSTEM...</p>
    </div>
  );
};

export default LoadingAnimation;
