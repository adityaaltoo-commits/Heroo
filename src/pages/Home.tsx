import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Zap, Shield, Globe, TrendingUp, Loader2, CheckCircle2 } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { GENRES } from '../constants';
import { collection, query, where, limit, onSnapshot, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product } from '../types';
import { useCart } from '../context/CartContext';

const Home = () => {
  const { isAdmin, storeSettings } = useCart();
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubscribing(true);
    const path = 'newsletter';
    try {
      await addDoc(collection(db, path), {
        email: email.trim().toLowerCase(),
        createdAt: serverTimestamp()
      });
      setSubscribed(true);
      setEmail('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setIsSubscribing(false);
    }
  };

  useEffect(() => {
    const trendingQuery = query(collection(db, 'products'), where('isTrending', '==', true), limit(3));
    const newArrivalsQuery = query(collection(db, 'products'), where('isNew', '==', true), limit(3));

    const unsubTrending = onSnapshot(trendingQuery, (snapshot) => {
      setTrendingProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'products/trending', false);
    });

    const unsubNew = onSnapshot(newArrivalsQuery, (snapshot) => {
      setNewArrivals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'products/new', false);
      setLoading(false);
    });

    return () => {
      unsubTrending();
      unsubNew();
    };
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-black">
        {/* Background Video/Image Placeholder */}
        <div className="absolute inset-0 opacity-40">
          {storeSettings.heroVideoUrl?.endsWith('.mp4') ? (
            <video 
              autoPlay 
              muted 
              loop 
              playsInline
              className="w-full h-full object-cover"
              src={storeSettings.heroVideoUrl}
            />
          ) : (
            <img 
              src={storeSettings.heroVideoUrl} 
              alt="Hero Background" 
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-orbitron text-neon-blue text-xs md:text-sm font-bold tracking-[0.5em] mb-6 neon-glow"
          >
            EST. 2026 // NEO-STREETWEAR
          </motion.p>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="font-orbitron text-5xl md:text-8xl font-black text-white tracking-tighter mb-8 leading-none"
            dangerouslySetInnerHTML={{ __html: storeSettings.heroTitle }}
          />

          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-white/60 text-sm md:text-lg max-w-2xl mx-auto mb-12 tracking-widest font-medium uppercase"
          >
            {storeSettings.heroSubtitle}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col md:flex-row items-center justify-center gap-6"
          >
            <Link to="/shop" className="neon-button group">
              SHOP COLLECTION
              <ArrowRight className="inline-block ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/custom" className="px-8 py-3 border border-white/20 text-white font-bold tracking-widest hover:bg-white hover:text-black transition-all">
              CUSTOM PRINT
            </Link>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] text-white/40 font-bold tracking-widest uppercase">SCROLL</span>
          <div className="w-px h-12 bg-gradient-to-b from-neon-blue to-transparent" />
        </motion.div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 left-10 w-32 h-32 border border-neon-blue/10 rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-48 h-48 border border-neon-blue/5 rounded-full animate-pulse delay-1000" />
      </section>

      {/* Stats / Features */}
      <section className="py-20 border-b border-black/5 dark:border-white/5 dark:bg-black/95">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12">
          {[
            { icon: <Zap size={24} />, label: 'FAST SHIPPING', sub: 'WORLDWIDE' },
            { icon: <Shield size={24} />, label: 'PREMIUM QUALITY', sub: 'HAND-PICKED' },
            { icon: <Globe size={24} />, label: 'SUSTAINABLE', sub: 'ECO-FRIENDLY' },
            { icon: <TrendingUp size={24} />, label: 'EXCLUSIVE', sub: 'LIMITED DROPS' },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-4 group">
              <div className="text-neon-blue group-hover:scale-110 transition-transform">{item.icon}</div>
              <div>
                <p className="font-orbitron text-xs font-black tracking-widest dark:text-white">{item.label}</p>
                <p className="text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trending Section */}
      <section className="py-32 px-6 dark:bg-black/95">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <div>
              <p className="text-neon-blue font-bold tracking-[0.3em] text-[10px] mb-2 uppercase">HYPE CULTURE</p>
              <h2 className="font-orbitron text-4xl md:text-5xl font-black tracking-tighter dark:text-white">TRENDING <span className="text-transparent stroke-black dark:stroke-white stroke-1" style={{ WebkitTextStroke: '1px var(--color-black)' }}>NOW</span></h2>
            </div>
            <Link to="/shop" className="text-xs font-bold tracking-widest border-b-2 border-neon-blue pb-1 hover:text-neon-blue transition-colors dark:text-white">VIEW ALL</Link>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 size={32} className="text-neon-blue animate-spin" />
              <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">LOADING TRENDS...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {trendingProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Print Genres Highlight */}
      <section className="py-32 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] border-[40px] border-neon-blue/20 rounded-full rotate-45" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="font-orbitron text-4xl md:text-6xl font-black tracking-tighter mb-6">PRINT <span className="text-neon-blue neon-glow">GENRES</span></h2>
            <p className="text-white/40 text-sm tracking-widest max-w-2xl mx-auto">DISCOVER OUR CURATED DESIGN COLLECTIONS. FROM JDM CULTURE TO DARK AESTHETICS.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {GENRES.map((genre, i) => (
              <motion.div 
                key={genre}
                whileHover={{ y: -10 }}
                className="group cursor-pointer"
              >
                <Link to={`/shop?genre=${encodeURIComponent(genre)}`}>
                  <div className="aspect-[3/4] bg-white/5 border border-white/10 overflow-hidden relative mb-4">
                    <img 
                      src={`https://picsum.photos/seed/${genre}/400/600`} 
                      alt={genre} 
                      className="w-full h-full object-cover opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="font-orbitron text-[10px] font-black tracking-tighter leading-tight">{genre.toUpperCase()}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* New Drops */}
      <section className="py-32 px-6 bg-gray-50 dark:bg-black/90">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <div>
              <p className="text-neon-blue font-bold tracking-[0.3em] text-[10px] mb-2 uppercase">FRESH ARRIVALS</p>
              <h2 className="font-orbitron text-4xl md:text-5xl font-black tracking-tighter dark:text-white">NEW <span className="text-transparent stroke-black dark:stroke-white stroke-1" style={{ WebkitTextStroke: '1px var(--color-black)' }}>DROPS</span></h2>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">NEXT DROP IN:</p>
              <div className="flex gap-2 font-orbitron text-xl font-black dark:text-white">
                <span>02</span>:<span>14</span>:<span>55</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 size={32} className="text-neon-blue animate-spin" />
              <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">LOADING NEW DROPS...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {newArrivals.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-32 px-6 bg-black text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-neon-blue-glow)_0%,_transparent_70%)] opacity-20" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="font-orbitron text-4xl md:text-6xl font-black tracking-tighter mb-8">JOIN THE <br /><span className="text-neon-blue neon-glow">REBELLION</span></h2>
          <p className="text-white/60 text-sm tracking-widest mb-12 leading-relaxed">BE THE FIRST TO KNOW ABOUT LIMITED DROPS, EXCLUSIVE COLLABS, AND UNDERGROUND EVENTS.</p>
          
          {subscribed ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-neon-blue/10 border border-neon-blue/20 p-8 flex flex-col items-center gap-4"
            >
              <CheckCircle2 className="text-neon-blue" size={48} />
              <p className="font-orbitron text-xl font-black tracking-widest">WELCOME TO THE REBELLION</p>
              <p className="text-[10px] text-white/40 tracking-widest uppercase">YOU ARE NOW ON THE LIST.</p>
              <Link to={isAdmin ? "/admin" : "/account"} className="mt-4 text-neon-blue hover:underline text-[10px] font-bold tracking-widest uppercase">
                {isAdmin ? "GO TO COMMAND CENTER" : "VIEW YOUR ACCOUNT"}
              </Link>
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col md:flex-row gap-4">
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ENTER YOUR EMAIL" 
                className="flex-1 bg-white/5 border border-white/10 py-4 px-6 text-sm font-bold tracking-widest focus:outline-none focus:border-neon-blue transition-colors"
              />
              <button 
                type="submit" 
                disabled={isSubscribing}
                className="neon-button disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubscribing ? <Loader2 className="animate-spin" size={18} /> : 'SUBSCRIBE'}
              </button>
            </form>
          )}
          <p className="mt-6 text-[10px] text-white/20 tracking-widest uppercase">BY SUBSCRIBING, YOU AGREE TO OUR PRIVACY POLICY.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
