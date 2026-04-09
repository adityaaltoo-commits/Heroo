import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, X, ChevronDown, SlidersHorizontal, Loader2, Search } from 'lucide-react';
import { CATEGORIES, GENRES } from '../constants';
import ProductCard from '../components/ProductCard';
import { cn } from '../lib/utils';
import { collection, query, orderBy } from 'firebase/firestore';
import { db, onSnapshot, handleFirestoreError, OperationType } from '../firebase';
import { Product } from '../types';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const activeCategory = searchParams.get('cat') || 'All';
  const activeGenre = searchParams.get('genre') || 'All';
  const activeBrand = searchParams.get('brand') || 'All';
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedProducts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(fetchedProducts);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'products', false);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const brands = useMemo(() => {
    const uniqueBrands = new Set(products.map(p => p.brand).filter(Boolean));
    return ['All', ...Array.from(uniqueBrands)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query) || 
        p.genre.toLowerCase().includes(query) ||
        p.genres?.some(g => g.toLowerCase().includes(query)) ||
        p.brand?.toLowerCase().includes(query)
      );
    }

    if (activeCategory !== 'All') {
      result = result.filter(p => p.category === activeCategory);
    }
    if (activeGenre !== 'All') {
      result = result.filter(p => p.genre === activeGenre || p.genres?.includes(activeGenre));
    }
    if (activeBrand !== 'All') {
      result = result.filter(p => p.brand === activeBrand);
    }

    if (sortBy === 'price-low') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') result.sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') result.sort((a, b) => (a.isNew ? -1 : 1));

    return result;
  }, [products, activeCategory, activeGenre, activeBrand, sortBy]);

  const toggleFilter = (type: 'cat' | 'genre' | 'brand', value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'All') {
      newParams.delete(type);
    } else {
      newParams.set(type, value);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <p className="text-neon-blue font-bold tracking-[0.3em] text-[10px] mb-2 uppercase">CATALOGUE</p>
            <h1 className="font-orbitron text-5xl md:text-7xl font-black tracking-tighter uppercase">
              {activeCategory === 'All' ? 'ALL PRODUCTS' : activeCategory}
            </h1>
          </div>
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            {/* Search Bar */}
            <div className="relative w-full md:w-auto">
              <input 
                type="text"
                placeholder="SEARCH ARSENAL..."
                value={searchQuery}
                onChange={(e) => {
                  const newParams = new URLSearchParams(searchParams);
                  if (e.target.value) {
                    newParams.set('search', e.target.value);
                  } else {
                    newParams.delete('search');
                  }
                  setSearchParams(newParams);
                }}
                className="w-full md:w-64 bg-transparent border-b-2 border-black/10 py-2 pl-2 pr-10 text-[10px] font-bold tracking-widest focus:outline-none focus:border-neon-blue transition-all dark:text-white"
              />
              <Search size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-black/40 dark:text-white/40" />
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="relative group flex-1 md:flex-none">
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none bg-transparent border-b-2 border-black/10 py-2 pr-8 pl-2 text-[10px] font-bold tracking-widest focus:outline-none focus:border-neon-blue cursor-pointer uppercase dark:text-white"
                >
                  <option value="featured" className="dark:bg-black">FEATURED</option>
                  <option value="newest" className="dark:bg-black">NEWEST</option>
                  <option value="price-low" className="dark:bg-black">PRICE: LOW TO HIGH</option>
                  <option value="price-high" className="dark:bg-black">PRICE: HIGH TO LOW</option>
                </select>
                <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none dark:text-white" />
              </div>
              
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={cn(
                  "flex items-center gap-2 px-6 py-2 border-2 text-[10px] font-bold tracking-widest transition-all",
                  isFilterOpen ? "bg-black text-white border-black dark:bg-neon-blue dark:text-black dark:border-neon-blue" : "bg-white text-black border-black hover:border-neon-blue dark:bg-transparent dark:text-white dark:border-white/20 dark:hover:border-neon-blue"
                )}
              >
                <SlidersHorizontal size={14} />
                {isFilterOpen ? 'CLOSE' : 'FILTERS'}
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-b border-black/5 mb-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 py-10">
                {/* Category Filter */}
                <div>
                  <h4 className="font-orbitron text-xs font-black tracking-widest mb-6 text-black/40 dark:text-white/40">CATEGORY</h4>
                  <div className="flex flex-wrap gap-2">
                    {['All', ...CATEGORIES].map(cat => (
                      <button
                        key={cat}
                        onClick={() => toggleFilter('cat', cat)}
                        className={cn(
                          "px-4 py-2 text-[10px] font-bold tracking-widest border transition-all",
                          activeCategory === cat ? "bg-neon-blue text-black border-neon-blue" : "bg-white text-black border-black/10 hover:border-black dark:bg-transparent dark:text-white dark:border-white/10 dark:hover:border-neon-blue"
                        )}
                      >
                        {cat.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Genre Filter */}
                <div>
                  <h4 className="font-orbitron text-xs font-black tracking-widest mb-6 text-black/40 dark:text-white/40">GENRE</h4>
                  <div className="flex flex-wrap gap-2">
                    {['All', ...GENRES].map(genre => (
                      <button
                        key={genre}
                        onClick={() => toggleFilter('genre', genre)}
                        className={cn(
                          "px-4 py-2 text-[10px] font-bold tracking-widest border transition-all",
                          activeGenre === genre ? "bg-neon-blue text-black border-neon-blue" : "bg-white text-black border-black/10 hover:border-black dark:bg-transparent dark:text-white dark:border-white/10 dark:hover:border-neon-blue"
                        )}
                      >
                        {genre.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Brand Filter */}
                <div>
                  <h4 className="font-orbitron text-xs font-black tracking-widest mb-6 text-black/40 dark:text-white/40">BRAND</h4>
                  <div className="flex flex-wrap gap-2">
                    {brands.map(brand => (
                      <button
                        key={brand}
                        onClick={() => toggleFilter('brand', brand)}
                        className={cn(
                          "px-4 py-2 text-[10px] font-bold tracking-widest border transition-all",
                          activeBrand === brand ? "bg-neon-blue text-black border-neon-blue" : "bg-white text-black border-black/10 hover:border-black dark:bg-transparent dark:text-white dark:border-white/10 dark:hover:border-neon-blue"
                        )}
                      >
                        {brand.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filters Display */}
        {(activeCategory !== 'All' || activeGenre !== 'All' || activeBrand !== 'All' || searchQuery) && (
          <div className="flex flex-wrap gap-4 mb-12">
            {searchQuery && (
              <button 
                onClick={() => toggleFilter('search' as any, 'All')}
                className="flex items-center gap-2 bg-neon-blue text-black px-4 py-2 text-[10px] font-bold tracking-widest"
              >
                SEARCH: {searchQuery.toUpperCase()} <X size={12} />
              </button>
            )}
            {activeCategory !== 'All' && (
              <button 
                onClick={() => toggleFilter('cat', 'All')}
                className="flex items-center gap-2 bg-black text-white px-4 py-2 text-[10px] font-bold tracking-widest"
              >
                TYPE: {activeCategory.toUpperCase()} <X size={12} />
              </button>
            )}
            {activeGenre !== 'All' && (
              <button 
                onClick={() => toggleFilter('genre', 'All')}
                className="flex items-center gap-2 bg-black text-white px-4 py-2 text-[10px] font-bold tracking-widest"
              >
                GENRE: {activeGenre.toUpperCase()} <X size={12} />
              </button>
            )}
            {activeBrand !== 'All' && (
              <button 
                onClick={() => toggleFilter('brand', 'All')}
                className="flex items-center gap-2 bg-black text-white px-4 py-2 text-[10px] font-bold tracking-widest"
              >
                BRAND: {activeBrand.toUpperCase()} <X size={12} />
              </button>
            )}
            <button 
              onClick={() => {
                setSearchParams({});
              }}
              className="text-[10px] font-bold tracking-widest text-black/40 hover:text-black transition-colors underline underline-offset-4"
            >
              CLEAR ALL
            </button>
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 size={40} className="text-neon-blue animate-spin" />
            <p className="text-[10px] font-bold tracking-[0.3em] text-black/40 dark:text-white/40 uppercase">INITIALIZING ARSENAL...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
            {filteredProducts.length > 0 ? (
              filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <div className="col-span-full py-40 text-center">
                <h3 className="font-orbitron text-2xl font-black mb-4 dark:text-white">NO PRODUCTS FOUND</h3>
                <p className="text-black/40 dark:text-white/40 text-sm tracking-widest">TRY ADJUSTING YOUR FILTERS OR SEARCHING FOR SOMETHING ELSE.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
