import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Heart, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import ProductCard from '../components/ProductCard';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';

const Wishlist = () => {
  const { wishlist } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Firestore 'in' query is limited to 10 items. 
        // For a simple app, we can fetch all and filter, or chunk it.
        // Let's fetch all products and filter locally for simplicity if wishlist is small,
        // or use multiple queries if it's larger.
        // Given the scale, let's fetch by IDs.
        
        const q = query(collection(db, 'products'));
        const snapshot = await getDocs(q);
        const allProducts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        
        const wishlistedItems = allProducts.filter(p => wishlist.includes(p.id));
        setProducts(wishlistedItems);
      } catch (error) {
        console.error("Error fetching wishlist products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [wishlist]);

  if (loading) {
    return (
      <div className="pt-40 pb-20 flex flex-col items-center justify-center min-h-screen gap-4 dark:bg-black/95">
        <Loader2 size={40} className="text-neon-blue animate-spin" />
        <p className="text-[10px] font-bold tracking-[0.3em] text-black/40 dark:text-white/40 uppercase">SCANNING YOUR DESIRES...</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="pt-40 pb-20 px-6 text-center min-h-screen dark:bg-black/95">
        <div className="max-w-md mx-auto space-y-8">
          <div className="w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto">
            <Heart size={40} className="text-black/20 dark:text-white/20" />
          </div>
          <h1 className="font-orbitron text-4xl font-black tracking-tighter uppercase dark:text-white">WISHLIST IS EMPTY</h1>
          <p className="text-black/40 dark:text-white/40 text-sm tracking-widest leading-relaxed">YOUR HEART IS STILL WAITING FOR THE RIGHT PIECE. EXPLORE THE ARSENAL.</p>
          <Link to="/shop" className="neon-button inline-flex items-center gap-3">
            GO TO SHOP <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen dark:bg-black/95">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <p className="text-neon-blue font-bold tracking-[0.3em] text-[10px] mb-2 uppercase">COLLECTION</p>
            <h1 className="font-orbitron text-5xl md:text-7xl font-black tracking-tighter uppercase dark:text-white">
              YOUR <span className="text-neon-blue">WISHLIST</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
            <span>{wishlist.length} {wishlist.length === 1 ? 'ITEM' : 'ITEMS'} SAVED</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
