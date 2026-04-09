import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DESIGNS, CATEGORIES } from '../constants';
import { Design, ClothingCategory, Product, PrintGenre } from '../types';
import { Check, ChevronRight, RefreshCw, Sparkles, Layout, Palette, ShoppingCart, ArrowRight, Shirt, ShoppingBag, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../context/CartContext';

const Customizer = () => {
  const { addToCart, formatPrice } = useCart();
  const [isStarted, setIsStarted] = useState(() => {
    const saved = localStorage.getItem('customizer_is_started');
    return saved ? JSON.parse(saved) : false;
  });
  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('customizer_step');
    return saved ? JSON.parse(saved) : 1;
  });
  const [selectedCategory, setSelectedCategory] = useState<ClothingCategory>(() => {
    const saved = localStorage.getItem('customizer_category');
    return (saved as ClothingCategory) || 'Hoodies';
  });
  const [selectedDesign, setSelectedDesign] = useState<Design>(() => {
    const saved = localStorage.getItem('customizer_design');
    return saved ? JSON.parse(saved) : DESIGNS[0];
  });
  const [activeGenre, setActiveGenre] = useState<PrintGenre | 'All'>('All');
  const [view, setView] = useState<'front' | 'back'>('front');
  const [isAdding, setIsAdding] = useState(false);

  const filteredDesigns = useMemo(() => {
    if (activeGenre === 'All') return DESIGNS;
    return DESIGNS.filter(d => d.genre === activeGenre);
  }, [activeGenre]);

  // Persistence effects
  useEffect(() => {
    localStorage.setItem('customizer_is_started', JSON.stringify(isStarted));
  }, [isStarted]);

  useEffect(() => {
    localStorage.setItem('customizer_step', JSON.stringify(step));
  }, [step]);

  useEffect(() => {
    localStorage.setItem('customizer_category', selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    localStorage.setItem('customizer_design', JSON.stringify(selectedDesign));
  }, [selectedDesign]);

  // Mock base images for clothing types
  const baseImages: Record<ClothingCategory, { front: string; back: string }> = {
    'Hoodies': {
      front: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800',
      back: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800&flip=h'
    },
    'T-Shirts': {
      front: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800',
      back: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800&flip=h'
    },
    'Sweatshirts': {
      front: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&q=80&w=800',
      back: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&q=80&w=800&flip=h'
    },
    'Shirts': {
      front: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=800',
      back: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=800&flip=h'
    },
    'Jeans': {
      front: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800',
      back: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800&flip=h'
    },
    'Sweatpants': {
      front: 'https://images.unsplash.com/photo-1580487212156-780a21544463?auto=format&fit=crop&q=80&w=800',
      back: 'https://images.unsplash.com/photo-1580487212156-780a21544463?auto=format&fit=crop&q=80&w=800&flip=h'
    }
  };

  const handleAddToCart = () => {
    setIsAdding(true);
    const customProduct: Product = {
      id: `custom-${Date.now()}`,
      name: `CUSTOM ${selectedCategory.toUpperCase()} - ${selectedDesign.name}`,
      price: 79.99,
      category: selectedCategory,
      genre: selectedDesign.genre,
      images: [baseImages[selectedCategory].front],
      description: `A custom designed ${selectedCategory} featuring ${selectedDesign.name} artwork from the ${selectedDesign.genre} collection.`,
      isNew: true,
      isTrending: false,
      sizes: ['S', 'M', 'L', 'XL'],
      genres: [selectedDesign.genre]
    };
    
    addToCart(customProduct, 1, 'M', selectedDesign);
    localStorage.removeItem('customizer_is_started');
    localStorage.removeItem('customizer_step');
    localStorage.removeItem('customizer_category');
    localStorage.removeItem('customizer_design');
    setTimeout(() => {
      setIsAdding(false);
      setStep(1);
      setIsStarted(false);
    }, 1500);
  };

  if (!isStarted) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/10 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-blue/5 blur-[120px] rounded-full animate-pulse delay-1000" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 dark:opacity-10" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center z-10 px-4"
        >
          <div className="inline-block mb-6 px-4 py-1 border border-neon-blue/30 bg-neon-blue/5 rounded-full">
            <span className="text-[10px] font-bold tracking-[0.3em] text-neon-blue uppercase">LABORATORY // v2.0</span>
          </div>
          <h1 className="font-orbitron text-5xl md:text-7xl font-black mb-6 tracking-tighter dark:text-white">
            DESIGN YOUR <br />
            <span className="text-neon-blue text-glow">IDENTITY</span>
          </h1>
          <p className="text-black/60 dark:text-white/60 max-w-xl mx-auto mb-12 text-sm md:text-base leading-relaxed tracking-wide">
            ENTER THE STYLELOOM666 CUSTOMIZER. SELECT YOUR CANVAS, CHOOSE YOUR GENRE, AND CREATE A PIECE THAT DEFINES THE FUTURE OF STREETWEAR.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsStarted(true)}
              className="neon-button px-12 py-4 text-lg group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-3">
                INITIALIZE CUSTOMIZER <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </motion.button>
            
            <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
              <div className="flex -space-x-2">
                {[1,2,3].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-black bg-gray-200 dark:bg-white/10" />
                ))}
              </div>
              <span>10k+ DESIGNS CREATED</span>
            </div>
          </div>
        </motion.div>

        {/* Decorative Lines */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-32 h-[1px] bg-gradient-to-r from-transparent to-neon-blue/30 hidden lg:block" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-32 h-[1px] bg-gradient-to-l from-transparent to-neon-blue/30 hidden lg:block" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center gap-4 md:gap-8">
            {[
              { id: 1, label: 'CANVAS' },
              { id: 2, label: 'DESIGN' },
              { id: 3, label: 'REVIEW' }
            ].map((s, i) => (
              <React.Fragment key={s.id}>
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                    step >= s.id ? 'bg-neon-blue text-black shadow-[0_0_15px_rgba(0,243,255,0.5)]' : 'bg-black/5 dark:bg-white/5 text-black/40 dark:text-white/40'
                  }`}>
                    {s.id}
                  </div>
                  <span className={`text-[10px] font-bold tracking-widest transition-colors duration-500 ${
                    step >= s.id ? 'text-neon-blue' : 'text-black/40 dark:text-white/40'
                  }`}>{s.label}</span>
                </div>
                {i < 2 && (
                  <div className={`w-12 md:w-24 h-[1px] -mt-6 transition-colors duration-500 ${
                    step > s.id ? 'bg-neon-blue' : 'bg-black/5 dark:bg-white/5'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Preview Section */}
          <div className="lg:col-span-7 sticky top-32">
            <div className="relative aspect-square bg-gray-50 dark:bg-white/5 rounded-3xl overflow-hidden border border-black/5 dark:border-white/5 group">
              {/* View Toggle */}
              <div className="absolute top-6 right-6 z-20 flex gap-2">
                {(['front', 'back'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-4 py-2 text-[10px] font-bold tracking-widest uppercase transition-all ${
                      view === v 
                        ? 'bg-black text-white dark:bg-white dark:text-black' 
                        : 'bg-white/80 dark:bg-black/80 text-black dark:text-white hover:bg-white dark:hover:bg-black'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>

              {/* Main Preview */}
              <div className="absolute inset-0 flex items-center justify-center p-12">
                <motion.div 
                  key={`${selectedCategory}-${view}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative w-full h-full"
                >
                  <img 
                    src={baseImages[selectedCategory][view]} 
                    alt="Canvas"
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:opacity-90"
                  />
                  
                  {/* Design Overlay */}
                  <motion.div 
                    key={selectedDesign.id}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                      "absolute left-1/2 -translate-x-1/2 w-1/3 aspect-square pointer-events-none",
                      selectedCategory === 'Jeans' || selectedCategory === 'Sweatpants' ? 'top-[40%]' : 'top-[30%]'
                    )}
                  >
                    <img 
                      src={selectedDesign.imageUrl} 
                      alt="Design"
                      className="w-full h-full object-contain drop-shadow-2xl"
                    />
                  </motion.div>
                </motion.div>
              </div>

              {/* Status Indicator */}
              <div className="absolute bottom-6 left-6 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-neon-blue animate-ping" />
                <span className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">LIVE PREVIEW // ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Controls Section */}
          <div className="lg:col-span-5 space-y-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h2 className="font-orbitron text-3xl font-black uppercase dark:text-white">SELECT CANVAS</h2>
                    <p className="text-black/40 dark:text-white/40 text-sm tracking-widest uppercase">CHOOSE YOUR BASE GARMENT</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`p-6 border-2 transition-all text-left group ${
                          selectedCategory === cat 
                            ? 'border-neon-blue bg-neon-blue/5' 
                            : 'border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20'
                        }`}
                      >
                        <div className="mb-4 opacity-40 group-hover:opacity-100 transition-opacity">
                          <Shirt size={32} className={selectedCategory === cat ? 'text-neon-blue' : 'dark:text-white'} />
                        </div>
                        <h3 className={`font-bold uppercase tracking-widest text-sm ${selectedCategory === cat ? 'text-neon-blue' : 'dark:text-white'}`}>
                          {cat}
                        </h3>
                        <p className="text-[10px] text-black/40 dark:text-white/40 mt-1 uppercase">
                          {cat === 'Hoodies' ? formatPrice(79.99) : formatPrice(59.99)}
                        </p>
                      </button>
                    ))}
                  </div>

                  <button 
                    onClick={() => setStep(2)}
                    className="w-full neon-button py-4 text-sm flex items-center justify-center gap-2"
                  >
                    NEXT STEP <ArrowRight size={18} />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h2 className="font-orbitron text-3xl font-black uppercase dark:text-white">CHOOSE DESIGN</h2>
                    <p className="text-black/40 dark:text-white/40 text-sm tracking-widest uppercase">SELECT YOUR ARTWORK STYLE</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {DESIGNS.map((design) => (
                      <button
                        key={design.id}
                        onClick={() => setSelectedDesign(design)}
                        className={`p-4 border-2 transition-all text-left ${
                          selectedDesign.id === design.id 
                            ? 'border-neon-blue bg-neon-blue/5' 
                            : 'border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20'
                        }`}
                      >
                        <div className="aspect-square bg-gray-100 dark:bg-white/5 mb-4 overflow-hidden">
                          <img src={design.imageUrl} alt={design.name} className="w-full h-full object-cover" />
                        </div>
                        <h3 className={`font-bold uppercase tracking-widest text-[10px] ${selectedDesign.id === design.id ? 'text-neon-blue' : 'dark:text-white'}`}>
                          {design.name}
                        </h3>
                        <p className="text-[8px] text-neon-blue font-bold tracking-widest uppercase mt-1">{design.genre}</p>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-4">
                    <button 
                      onClick={() => setStep(1)}
                      className="flex-1 py-4 border-2 border-black/5 dark:border-white/5 font-bold text-[10px] tracking-widest uppercase hover:bg-black/5 dark:hover:bg-white/5 dark:text-white"
                    >
                      BACK
                    </button>
                    <button 
                      onClick={() => setStep(3)}
                      className="flex-[2] neon-button py-4 text-sm flex items-center justify-center gap-2"
                    >
                      REVIEW DESIGN <ArrowRight size={18} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h2 className="font-orbitron text-3xl font-black uppercase dark:text-white">FINAL REVIEW</h2>
                    <p className="text-black/40 dark:text-white/40 text-sm tracking-widest uppercase">CONFIRM YOUR MASTERPIECE</p>
                  </div>

                  <div className="p-6 border border-black/5 dark:border-white/5 bg-gray-50 dark:bg-white/5 space-y-4">
                    <div className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/5">
                      <span className="text-[10px] font-bold text-black/40 dark:text-white/40 uppercase">CANVAS</span>
                      <span className="font-bold uppercase dark:text-white">{selectedCategory}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/5">
                      <span className="text-[10px] font-bold text-black/40 dark:text-white/40 uppercase">DESIGN</span>
                      <span className="font-bold uppercase dark:text-white">{selectedDesign.name}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/5">
                      <span className="text-[10px] font-bold text-black/40 dark:text-white/40 uppercase">GENRE</span>
                      <span className="font-bold uppercase dark:text-white">{selectedDesign.genre}</span>
                    </div>
                    <div className="flex justify-between items-center pt-4">
                      <span className="text-[10px] font-bold text-black/40 dark:text-white/40 uppercase">TOTAL</span>
                      <span className="font-orbitron text-2xl font-black text-neon-blue">
                        {formatPrice(79.99)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button 
                      onClick={() => setStep(2)}
                      className="flex-1 py-4 border-2 border-black/5 dark:border-white/5 font-bold text-[10px] tracking-widest uppercase hover:bg-black/5 dark:hover:bg-white/5 dark:text-white"
                    >
                      EDIT
                    </button>
                    <button 
                      onClick={handleAddToCart}
                      disabled={isAdding}
                      className="flex-[2] neon-button py-4 text-sm flex items-center justify-center gap-2 relative overflow-hidden"
                    >
                      {isAdding ? (
                        <motion.div 
                          initial={{ y: 20 }}
                          animate={{ y: 0 }}
                          className="flex items-center gap-2"
                        >
                          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          ADDING TO CART...
                        </motion.div>
                      ) : (
                        <>ADD TO CART <ShoppingBag size={18} /></>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 p-4 bg-neon-blue/5 border border-neon-blue/20 rounded-lg">
                    <Shield size={16} className="text-neon-blue" />
                    <p className="text-[10px] font-bold text-neon-blue tracking-widest uppercase">
                      QUALITY GUARANTEED // PREMIUM PRINTING
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Customizer;
